"""Makes the sticker celebration sound: bubble pops, a rising chime, then twinkles. Pure synthesis, no samples."""
import numpy as np, wave
SR=44100; T=3.2; n=int(SR*T); out=np.zeros(n)
def add(sig,start):
    i=int(start*SR); j=min(n,i+len(sig)); out[i:j]+=sig[:j-i]
rng=np.random.default_rng(7)
# bubble pops: quick upward pitch sweep with a soft click-free envelope
for st,f0,a in [(0,320,.55),(.11,420,.5),(.2,360,.45),(.31,520,.5)]:
    d=.11; t=np.arange(int(SR*d))/SR
    f=f0*(1+4*(t/d)**1.4); ph=2*np.pi*np.cumsum(f)/SR
    env=(1-np.exp(-t*900))*np.exp(-t*38)
    add(a*np.sin(ph)*env,st)
# bell: a few inharmonic partials, long gentle decay
def bell(f,d=1.4,a=.32):
    t=np.arange(int(SR*d))/SR
    s=sum(w*np.sin(2*np.pi*f*m*t)*np.exp(-t*(2.2+m*1.2)) for m,w in [(1,1),(2.0,.35),(2.76,.18),(5.4,.06)])
    return a*s*(1-np.exp(-t*600))
for k,f in enumerate([1046.5,1318.5,1568.0,2093.0,2637.0]):  # C6 E6 G6 C7 E7
    add(bell(f,1.6,.3 if k<4 else .26),.42+k*.1)
# twinkles: tiny high pings scattered after the chime
for _ in range(14):
    f=rng.uniform(2600,4200); add(bell(f,.35,.07),rng.uniform(.95,2.4))
# soft room echo
for dly,g in [(.09,.25),(.17,.14),(.29,.08)]:
    d=int(dly*SR); out[d:]+=g*out[:-d].copy()
out*=0.7/np.max(np.abs(out))
fade=int(.3*SR); out[-fade:]*=np.linspace(1,0,fade)
with wave.open('sticker.wav','wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out*32767).astype(np.int16).tobytes())
print('peak',np.max(np.abs(out)),'seconds',T,'- convert: ffmpeg -i sticker.wav -b:a 128k app/src/main/assets/sounds/sticker.mp3')
