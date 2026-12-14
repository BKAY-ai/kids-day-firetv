"""Ribbon artwork in the Apple TV style: stepped vertical bands of colour falling into black.
One palette per part of the day. Pre-rendered so the TV only shows a picture."""
import numpy as np, cv2
W,H=1920,1080
PAL={ # top, middle, bottom of each band (RGB)
 'dawn':  [(255,154,213),(255,106,136),(255,179,107)],
 'day':   [(90,209,255),(58,123,255),(138,91,255)],
 'golden':[(255,211,107),(255,154,61),(255,90,90)],
 'maghrib':[(255,63,191),(255,45,85),(255,138,61)],
 'night': [(164,107,255),(75,59,255),(29,42,138)],
}
def lerp(a,b,t): return a+(b-a)*t
for name,(c1,c2,c3) in PAL.items():
    img=np.zeros((H,W,3),np.float32)
    c1,c2,c3=[np.array(c,np.float32)/255 for c in (c1,c2,c3)]
    bw=64; n=W//bw+2
    ys=np.arange(H,dtype=np.float32)[:,None]
    for i in range(n):
        x0=i*bw-bw//2
        top=60+300*(0.5+0.5*np.sin(i*0.33+0.6))+60*np.sin(i*0.9)
        length=430+160*(0.5+0.5*np.sin(i*0.21+2.0))
        t=np.clip((ys-top)/length,0,1)
        col=np.where(t<.5,lerp(c1,c2,t/.5),lerp(c2,c3,(t-.5)/.5))
        alpha=np.where(ys<top,0,(1-t)**1.6)
        band=col*alpha
        a0,a1=max(0,x0),min(W,x0+bw)
        if a1<=a0: continue
        xs=slice(a0,a1)
        shade=np.linspace(1.08,.72,bw,dtype=np.float32)[(a0-x0):(a1-x0)][None,:,None]
        img[:,xs,:]=np.maximum(img[:,xs,:],band[:,None,:]*shade)
    # keep the right-hand side and the bottom calm so cards and text read well
    xm=np.clip(1.25-np.arange(W)/W*1.1,0.12,1)[None,:,None]
    ym=np.clip(1.25-np.arange(H)/H*1.25,0,1)[:,None,None]
    img*=xm*ym
    img=cv2.GaussianBlur(img,(0,0),1.2)
    glow=cv2.GaussianBlur(img,(0,0),40)*.6
    img=np.clip(img+glow,0,1)
    cv2.imwrite(f'app/src/main/assets/art/{name}.jpg',(img[:,:,::-1]*255).astype(np.uint8),[cv2.IMWRITE_JPEG_QUALITY,84])
    print(name)
