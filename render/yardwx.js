/* DrillBear v8.28 – eső és hó nyoma az udvaron (YWX): nedves, sötétebb homok sekély tócsákkal; hótakaró a homokon és a tetőkön, hósapka a tárgyak felső élein.
   Csak a lapok sütésekor fut (SYARD.shade, SITEB.bake, FRB.bake), képkockánként semmibe nem kerül. Lépcsők: YRDC.wx, számok: data/yard.js WX. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('yardwx');
const D=W.YARDDATA,X=D.WX;let tc=null;
function tmp(w,h){if(!tc){const d=W.document;if(!d||!d.createElement)return null;const c=d.createElement('canvas'),g=c.getContext&&c.getContext('2d');if(!g)return null;tc={c,g}}tc.c.width=w;tc.c.height=h;return tc}
const rnd=i=>{const v=Math.sin(i*91.7+17.3)*43758.5453;return v-Math.floor(v)};
const YWX={
 code(){const H=W.HWX;return H?W.YRDC.wx(H.damp,H.snow):0},
 // a hó ereje (0..1) és a nedvesség (0..1) egy lépcsőhöz
 snow(c){return c>X.WET_N?(c-X.WET_N)/X.SNOW_N:0},
 wet(c){return c>0&&c<=X.WET_N?c/X.WET_N:0},
 // hótakaró a rajzolt képpontokon; a rajzolat halványan átüt
 cover(g,x,y,w,h,a){if(!(a>0)||!(w>0)||!(h>0))return;g.globalCompositeOperation='source-atop';g.globalAlpha=a;g.fillStyle=X.SNOW_C;g.fillRect(x,y,w,h);g.globalAlpha=1;g.globalCompositeOperation='source-over'},
 // hósapka: a rajz felső széle n képpont vastagon
 caps(o,n,a){const w=o.c.width,h=o.c.height,t=a>0&&n>=1?tmp(w,h):null;if(!t)return;const g=t.g;g.globalCompositeOperation='source-over';g.drawImage(o.c,0,0);g.globalCompositeOperation='destination-out';g.drawImage(o.c,0,Math.round(n));g.globalCompositeOperation='source-in';g.fillStyle=X.SNOW_C;g.fillRect(0,0,w,h);
  o.g.globalAlpha=a;o.g.drawImage(t.c,0,0);o.g.globalAlpha=1;t.c.width=t.c.height=1},
 // egy talajlap: i 0 homokcsempe, 1 vágánycsík, 4 elülső csík; K képpont/m
 ground(o,i,c,K){const s=YWX.snow(c),q=YWX.wet(c),g=o.g,w=o.c.width,h=o.c.height;if(s>0){YWX.cover(g,0,0,w,i===4?h*X.LIP:h,X.SAND[i===4?1:0]*s);if(i!==1)YWX.drift(g,w,h,i,s,K);return}
  if(q>0&&i!==1)YWX.pools(g,w,h,i,q,K)},
 // tócsák: lapos, az eget tükröző foltok; a csempe szélétől távol, hogy ne legyen varrat
 pools(g,w,h,i,q,K){for(let n=0;n<X.POOLS;n++){const z=i===4?X.PZ[0]+rnd(n+40)*X.PZ[1]:Math.pow(rnd(n),1.5)*D.ZT*.8,f=i===4?1:W.YRDC.fz(z),m=4+rnd(n+9)*(D.TILE-8),x=m*K*f,y=i===4?(D.STRIP.Z1-z)*K:h-z*K,a=(.8+rnd(n+5)*1.8)*K*f,b=a*X.FLAT*f;
   g.globalCompositeOperation='source-atop';for(let k=0;k<3;k++){const p=n*3+k,u=(rnd(p+70)-.5)*a*1.3,v=(rnd(p+90)-.5)*b;g.globalAlpha=q*.22;g.fillStyle=X.WET_C;g.beginPath();g.ellipse(x+u,y+v,a*1.12,b*1.3,0,0,6.2832);g.fill()}
   for(let k=0;k<3;k++){const p=n*3+k,u=(rnd(p+70)-.5)*a*1.3,v=(rnd(p+90)-.5)*b;g.globalAlpha=q*.34;g.fillStyle=X.POOL_C;g.beginPath();g.ellipse(x+u,y+v,a*.9,b*.85,0,0,6.2832);g.fill()}}
  g.globalAlpha=1;g.globalCompositeOperation='source-over'},
 // hófúvások: enyhén világosabb, lapos hullámok, hogy a takaró ne legyen egyszínű
 drift(g,w,h,i,s,K){g.globalCompositeOperation='source-atop';for(let n=0;n<X.DRIFTS;n++){const z=i===4?rnd(n)*1.2:rnd(n)*D.ZT,f=i===4?1:W.YRDC.fz(z),a=(1.5+rnd(n+3)*3)*K*f,x=(5+rnd(n+7)*(D.TILE-10))*K*f,y=i===4?(D.STRIP.Z1-z)*K:h-z*K;g.globalAlpha=s*.16;g.fillStyle=n&1?X.DRIFT_D:X.DRIFT_L;g.beginPath();g.ellipse(x,y,a,a*X.FLAT*f,0,0,6.2832);g.fill()}
  g.globalAlpha=1;g.globalCompositeOperation='source-over'}
};
W.YWX=YWX;
})(typeof window!=='undefined'?window:globalThis);
