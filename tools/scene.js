// Storybook masjid scenes: one per time of day. scene(kind, tile) returns an <svg> string.
// tile=true crops to the masjid (portrait posters); otherwise the full 16:9 backdrop.
const P={
 dawn:   {sky:['#2b3a78','#8f6fa8','#f2a98a','#ffd9a8'],b:['sun',1390,640,'#ffe2b0'],wall:'#f1e2d2',shade:'#b49aa8',dome:['#6cc596','#1f6b4a'],cl:['#ffe0cc','#c98fa5'],haze:'#ffc9a0',floor:['#ead6ca','#a88f9c'],near:'#3a3152',glow:.55,st:18},
 morning:{sky:['#3d8be0','#79b8f0','#bfe1f7','#f2f7f2'],b:['sun',1210,150,'#fff6d8'],wall:'#fbf5ea',shade:'#c4c4cf',dome:['#5fd194','#16804e'],cl:['#ffffff','#c9dcee'],haze:'#eaf4f4',floor:['#f3efe8','#c9d2da'],near:'#2f6b55',glow:.12,birds:1},
 noon:   {sky:['#1f74d6','#4ea4ee','#a9d7f7','#e6f5fb'],b:['sun',980,110,'#fffef0'],wall:'#fffaf0',shade:'#c6cbd6',dome:['#62d69a','#138a52'],cl:['#ffffff','#d2e3f2'],haze:'#e6f5fb',floor:['#f6f2ea','#cdd5dd'],near:'#2e7a58',glow:.08,birds:1},
 golden: {sky:['#3f5fb0','#c9926c','#f4bf7c','#ffe4a8'],b:['sun',640,300,'#ffe9b0'],wall:'#f8e2c2',shade:'#c49a80',dome:['#6cc48e','#22704b'],cl:['#fff2da','#dc9c7a'],haze:'#ffdca2',floor:['#f3dbc0','#c39f84'],near:'#4a3a2c',glow:.35},
 sunset: {sky:['#2a2366','#8a3f7a','#e8676a','#ffb070'],b:['sun',1390,700,'#ffc07a'],wall:'#ebc8b6',shade:'#8a6888',dome:['#4fa07c','#1b5240'],cl:['#ffbb9e','#9c4f7c'],haze:'#ffa27c',floor:['#dcb0a8','#76577a'],near:'#2a1836',glow:.85,st:8},
 dusk:   {sky:['#101a48','#2d3a86','#6a5aa8','#b48ab8'],b:['moon',1225,125,'#fbefc4'],wall:'#cfcbe2',shade:'#5a5a8c',dome:['#4fa88a','#164a3c'],cl:['#7f7ab6','#3a3a74'],haze:'#8f7ab8',floor:['#8e8cb8','#36366a'],near:'#141434',glow:1,st:60},
 night:  {sky:['#040822','#0b1848','#18306e','#2a4486'],b:['moon',1215,112,'#f6e8b8'],wall:'#c3cdea',shade:'#3a4878',dome:['#55c497','#12543e'],haze:'#2a4486',floor:['#6c7cab','#1a2246'],near:'#070b22',glow:1,st:130}
};
let _u=0;
function rng(seed){return()=>{seed=(seed*16807)%2147483647;return seed/2147483647}}
function scene(k,tile){
 const p=P[k]||P.noon,u='z'+(_u++),r=rng(k.length*977+31),[bk,bx,by,bc]=p.b,G=p.glow;
 const lg=(id,stops,x2=0,y2=1)=>`<linearGradient id="${u}${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map((c,i)=>`<stop offset="${i/(stops.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
 // stars (twinkle via CSS class .tw)
 let stars='';for(let i=0;i<(p.st||0);i++){const x=r()*1600,y=r()*460,s=r()*1.7+.5;stars+=`<circle class="${i%3?'':'tw'}" style="animation-delay:${(r()*4).toFixed(1)}s" cx="${x|0}" cy="${y|0}" r="${s.toFixed(1)}" fill="#fff" opacity="${(r()*.5+.4).toFixed(2)}"/>`}
 const body=bk==='sun'
  ?`<circle cx="${bx}" cy="${by}" r="330" fill="url(#${u}g)"/><circle cx="${bx}" cy="${by}" r="74" fill="${bc}"/><circle cx="${bx-18}" cy="${by-20}" r="44" fill="#fff" opacity=".35"/>`
  :`<circle cx="${bx}" cy="${by}" r="230" fill="url(#${u}g)"/><mask id="${u}m"><rect width="1600" height="900" fill="#fff"/><circle cx="${bx+30}" cy="${by-18}" r="56" fill="#000"/></mask><circle cx="${bx}" cy="${by}" r="62" fill="${bc}" mask="url(#${u}m)"/>`;
 const cloud=(x,y,s,o=1)=>`<g transform="translate(${x} ${y}) scale(${s})" opacity="${o}"><path d="M-150 40C-170 0-120-30-80-20C-70-70 0-80 30-45C60-90 140-70 140-20C190-25 210 30 170 45Z" fill="url(#${u}c)"/><path d="M-150 40C-120 25 120 28 170 45L170 52L-150 52Z" fill="${p.cl[1]}" opacity=".5"/></g>`;
 const clouds=p.cl?cloud(300,170,1.1)+cloud(760,95,.8,.9)+cloud(1480,270,.7,.85)+cloud(520,330,.55,.7):'';
 const birds=p.birds?[[420,240],[455,225],[490,250],[700,190]].map(([x,y])=>`<path d="M${x} ${y}q9-9 18 0q9-9 18 0" stroke="#24415e" stroke-width="3" fill="none" stroke-linecap="round" opacity=".6"/>`).join(''):'';
 // a minaret: x centre, top y, width
 const minaret=(x,top,w,lit)=>{const h=700-top,b1=top+h*.42,b2=top+h*.2;return `<g>
  <rect x="${x-w/2}" y="${top+40}" width="${w}" height="${h-40}" fill="url(#${u}w)"/>
  <rect x="${x-w/2}" y="${top+40}" width="${w*.28}" height="${h-40}" fill="${p.shade}" opacity=".35"/>
  <rect x="${x-w*.85}" y="${b1}" width="${w*1.7}" height="12" rx="3" fill="${p.wall}"/><rect x="${x-w*.85}" y="${b1+12}" width="${w*1.7}" height="6" fill="${p.shade}" opacity=".6"/>
  <rect x="${x-w*.75}" y="${b2}" width="${w*1.5}" height="10" rx="3" fill="${p.wall}"/><rect x="${x-w*.75}" y="${b2+10}" width="${w*1.5}" height="5" fill="${p.shade}" opacity=".6"/>
  <rect x="${x-w*.42}" y="${b2+15}" width="${w*.84}" height="${(b1-b2)*.55}" rx="${w*.4}" fill="${p.shade}" opacity=".45"/>
  ${lit?`<rect x="${x-w/2}" y="${top+22}" width="${w}" height="20" fill="#7dffc0" opacity="${.55*G+.1}"/>`:''}
  <path d="M${x-w*.5} ${top+40}L${x} ${top-34}L${x+w*.5} ${top+40}Z" fill="url(#${u}w)"/>
  <path d="M${x} ${top-34}L${x+w*.5} ${top+40}L${x+w*.12} ${top+40}Z" fill="${p.shade}" opacity=".35"/>
  <rect x="${x-1.5}" y="${top-60}" width="3" height="28" fill="#d9b25a"/><circle cx="${x}" cy="${top-62}" r="5" fill="#f2cd6b"/></g>`};
 // arches row
 const arches=(x0,x1,y,h,n,wid)=>{let s='';const step=(x1-x0)/n;for(let i=0;i<n;i++){const cx=x0+step*(i+.5),aw=step*wid;
  s+=`<path d="M${cx-aw/2} ${y+h}V${y+aw/2}A${aw/2} ${aw/2} 0 0 1 ${cx+aw/2} ${y+aw/2}V${y+h}Z" fill="url(#${u}a)"/><path d="M${cx-aw/2-4} ${y+aw/2}A${aw/2+4} ${aw/2+4} 0 0 1 ${cx+aw/2+4} ${y+aw/2}" stroke="${p.shade}" stroke-width="3" fill="none" opacity=".6"/>`}return s};
 const crenel=(x0,x1,y)=>{let s='';for(let x=x0;x<x1;x+=22)s+=`<rect x="${x}" y="${y-9}" width="12" height="10" rx="2" fill="${p.wall}"/>`;return s};
 const building=`
  ${minaret(1240,300,30,1)}${minaret(960,300,30,1)}
  <rect x="760" y="575" width="680" height="125" fill="url(#${u}w)"/>${crenel(762,1440,576)}
  <rect x="760" y="575" width="680" height="14" fill="${p.shade}" opacity=".25"/>
  ${arches(770,975,605,95,4,.62)}${arches(1225,1430,605,95,4,.62)}
  <rect x="975" y="505" width="250" height="195" fill="url(#${u}w)"/>${crenel(977,1225,506)}
  <rect x="975" y="505" width="40" height="195" fill="${p.shade}" opacity=".22"/>
  <path d="M1060 700V615A40 40 0 0 1 1140 615V700Z" fill="url(#${u}a)"/><path d="M1052 615A48 48 0 0 1 1148 615" stroke="#d9b25a" stroke-width="5" fill="none"/>
  ${arches(985,1055,560,140,1,.55)}${arches(1145,1215,560,140,1,.55)}
  <ellipse cx="905" cy="575" rx="52" ry="8" fill="${p.shade}" opacity=".4"/>
  <path d="M855 575C855 528 880 512 905 488C930 512 955 528 955 575Z" fill="url(#${u}s)"/>
  <rect x="992" y="486" width="216" height="22" rx="4" fill="${p.wall}"/><rect x="992" y="500" width="216" height="8" fill="${p.shade}" opacity=".5"/>
  <path d="M1005 488C1005 410 1050 384 1100 330C1150 384 1195 410 1195 488Z" fill="url(#${u}d)"/>
  <path d="M1040 470C1036 420 1062 392 1092 360" stroke="#fff" stroke-width="10" stroke-linecap="round" fill="none" opacity=".28"/>
  <rect x="1098" y="290" width="4" height="44" fill="#d9b25a"/><circle cx="1100" cy="300" r="6" fill="#f2cd6b"/>
  <path d="M1100 262a20 20 0 1 0 17 30a16 16 0 1 1 -17 -30z" fill="#f2cd6b"/>
  ${minaret(820,240,36,1)}${minaret(1380,240,36,1)}
  <rect x="760" y="690" width="680" height="10" fill="${p.shade}" opacity=".45"/>`;
 const skyline=(()=>{let s='';const c=p.shade;[[180,.7],[620,1],[1060,.8],[1480,.65]].forEach(([x,sc])=>{s+=`<g transform="translate(${x} 700) scale(${sc})" fill="${c}" opacity=".55"><rect x="-120" y="-70" width="240" height="70"/><path d="M-55-70C-55-120-25-135 0-165C25-135 55-120 55-70Z"/><rect x="-150" y="-190" width="14" height="190"/><path d="M-154-190L-143-225L-132-190Z"/><rect x="136" y="-190" width="14" height="190"/><path d="M132-190L143-225L154-190Z"/><circle cx="0" cy="-172" r="5" fill="#d9b25a" opacity=".8"/></g>`});return s})();
 const lamp=x=>`<g><circle cx="${x}" cy="702" r="${40+30*G}" fill="url(#${u}l)"/><rect x="${x-3}" y="705" width="6" height="85" fill="${p.near}"/><path d="M${x-12} 705h24l-4-26h-16z" fill="#d9b25a"/><rect x="${x-8}" y="682" width="16" height="20" rx="3" fill="#fff3c4" opacity="${.35+.65*G}"/></g>`;
 const palm=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-6 120Q-2 20 10-110L18-110Q8 20 6 120Z" fill="${p.near}"/><path d="M14-112C-30-150-90-140-140-90C-80-120-40-118 14-104Z" fill="url(#${u}p)"/><path d="M14-112C60-155 120-140 160-84C110-118 70-118 14-104Z" fill="url(#${u}p)"/><path d="M14-112C-10-170-60-185-95-170C-50-160-20-140 12-106Z" fill="url(#${u}p)"/><path d="M14-112C40-175 95-185 125-160C80-160 45-140 16-106Z" fill="url(#${u}p)"/><path d="M14-112C0-120-50-80-60-30C-30-70 0-95 14-104Z" fill="url(#${u}p)"/></g>`;
 const tiles=[0,1,2,3,4,5].map(i=>`<path d="M${800-i*40} 700L${(i-2.5)*700+800} 900" stroke="${p.floor[1]}" stroke-width="2" opacity=".25"/>`).join('')+[730,770,830].map(y=>`<path d="M0 ${y}H1600" stroke="${p.floor[1]}" stroke-width="2" opacity=".2"/>`).join('');
 const vb=tile?'740 0 720 900':'0 0 1600 900';
 return `<svg viewBox="${vb}" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>
 ${lg('k',p.sky)}${lg('w',[p.wall,p.wall,p.shade],0,1)}${lg('f',p.floor)}${lg('p',[p.near,p.dome[1]],1,1)}
 ${lg('c',[p.cl?p.cl[0]:'#fff',p.cl?p.cl[1]:'#ccc'])}
 <linearGradient id="${u}a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd27a" stop-opacity="${.15+.85*G}"/><stop offset="1" stop-color="${p.shade}" stop-opacity="${1-.4*G}"/></linearGradient>
 <radialGradient id="${u}d" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="${p.dome[0]}"/><stop offset="1" stop-color="${p.dome[1]}"/></radialGradient>
 <radialGradient id="${u}s" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#eef2f8"/><stop offset="1" stop-color="${p.shade}"/></radialGradient>
 <radialGradient id="${u}g"><stop offset="0" stop-color="${bc}" stop-opacity=".6"/><stop offset=".35" stop-color="${bc}" stop-opacity=".22"/><stop offset="1" stop-color="${bc}" stop-opacity="0"/></radialGradient>
 <radialGradient id="${u}l"><stop offset="0" stop-color="#ffe7a0" stop-opacity="${.15+.6*G}"/><stop offset="1" stop-color="#ffe7a0" stop-opacity="0"/></radialGradient>
 <radialGradient id="${u}n" cx=".5" cy="1" r=".7"><stop offset="0" stop-color="#ffd890" stop-opacity="${.45*G}"/><stop offset="1" stop-color="#ffd890" stop-opacity="0"/></radialGradient>
 <linearGradient id="${u}h" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.haze}" stop-opacity="0"/><stop offset="1" stop-color="${p.haze}" stop-opacity=".7"/></linearGradient>
 <linearGradient id="${u}rf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/></linearGradient>
 <mask id="${u}rm"><rect x="0" y="700" width="1600" height="200" fill="url(#${u}rf)"/></mask>
 </defs>
 <rect width="1600" height="900" fill="url(#${u}k)"/>${stars}${body}
 <g class="l1">${clouds}${birds}
  <path d="M-100 640C150 600 330 625 520 600C720 575 880 615 1100 595C1320 575 1460 610 1700 590V710H-100Z" fill="${p.shade}" opacity=".55"/>
  <rect x="-100" y="520" width="1800" height="190" fill="url(#${u}h)"/></g>
 <g class="l2">${tile?`<ellipse cx="1100" cy="640" rx="520" ry="200" fill="url(#${u}n)"/>${building}`:skyline}</g>
 <g class="l3"><rect x="-100" y="700" width="1800" height="200" fill="url(#${u}f)"/>${tiles}
  ${tile?`<g mask="url(#${u}rm)" opacity=".55"><g transform="translate(0 1400) scale(1 -1)">${building}</g></g>`:''}
  ${lamp(700)}${lamp(1500)}${palm(560,790,1.1)}${palm(1600,800,1)}${palm(80,815,.85)}</g></svg>`;
}
if(typeof module!=='undefined')module.exports={scene,P};
