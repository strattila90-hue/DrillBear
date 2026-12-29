/* Drill Up – v7.32: lágy szélű fénykúp és nappali lámpafény. A két kúpkép (meleg fény, sötétség-oszlatás) egyszer készül el; képkockánként csak
   képrajzolás van, színátmenet és foglalás nélkül. Csak rajz. Adatok: data/lamp.js. Hívja: index.html (fény-ág, felszíni nappali ág). */
(function(W){
'use strict';
const D=W.LAMPDATA;if(!D)return;
const ss=u=>{u=u<0?0:u>1?1:u;return u*u*(3-2*u)};
let warm=null,hole=null,gw=null,gr=null,bad=false;
function cv(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
function mk(r,g,b,a){const c=cv(D.W,D.H),x=c.getContext('2d');if(!x||!x.createImageData)return null;const m=x.createImageData(D.W,D.H);if(!m||!m.data)return null;const q=m.data;
 for(let j=0;j<D.H;j++)for(let i=0;i<D.W;i++){const o=(j*D.W+i)*4;q[o]=r;q[o+1]=g;q[o+2]=b;q[o+3]=Math.round(255*a*LCONE.shape((i+.5)/D.W,(j+.5)/D.H*2-1))}
 x.putImageData(m,0,0);return c}
function dot(r,g,b){const c=cv(64,64),x=c.getContext('2d'),q=x&&x.createRadialGradient&&x.createRadialGradient(32,32,0,32,32,32);if(!q)return null;
 q.addColorStop(0,'rgba(255,255,240,1)');q.addColorStop(.16,'rgba('+r+','+g+','+b+',.85)');q.addColorStop(.5,'rgba('+r+','+g+','+b+',.22)');q.addColorStop(1,'rgba('+r+','+g+','+b+',0)');x.fillStyle=q;x.fillRect(0,0,64,64);return c}
const LCONE={
 /* a fény alakja: u 0..1 a kúp hossza mentén, v −1..1 keresztben (a kép széle a HALF szög a kúp végén) – 0..1 */
 shape(u,v){const T=Math.tan(D.HALF),r=Math.hypot(u,v*T);if(!(r<1)||!(u>0))return 0;const an=Math.abs(Math.atan2(v*T,u))/Math.atan(T);if(an>=1)return 0;
  return ss(r/D.R0)*Math.pow(1-r,D.DECAY)*ss((1-an)/Math.max(1e-3,D.EDGE))},
 ok(){if(warm)return true;if(bad||typeof document==='undefined')return false;try{const c=D.WARM;warm=mk(c[0],c[1],c[2],D.A);hole=mk(0,0,0,D.HOLE_A);gw=dot(255,214,130);gr=dot(255,60,40)}catch(e){warm=null}if(!warm||!hole){warm=null;bad=true}return !!warm},
 /* c: {x, y, dx, dy, len, s} (js/vlight.js); lit: 1 fény, 0 a sötétség oszlatása. Hamis: a hívó a régi, színátmenetes kúpot rajzolja */
 cone(x,c,lit){if(!LCONE.ok())return false;if(!(c.len>0)||!Number.isFinite(c.x+c.y+c.dx+c.dy))return true;const n=Math.hypot(c.dx,c.dy);if(!(n>1e-3))return true;
  const dx=c.dx/n,dy=c.dy/n,h=c.len*Math.tan(c.s*1.25);x.save();x.transform(dx,dy,-dy,dx,c.x,c.y);x.drawImage(lit?warm:hole,0,-h,c.len,2*h);x.restore();return true},
 _c:{x:0,y:0,dx:1,dy:0,len:1,s:.4},
 dot(x,s,p,r){if(s)x.drawImage(s,p[0]-r,p[1]-r,2*r,2*r)},
 /* nappal a felszínen, járó generátorral: a lámpatestek ragyognak, előre halvány fénykúp. k: a lámpák fénye 0..1 (VL.gl) */
 day(x,lw,K,k,hx,hy){if(!(k>.03)||!W.VL||!LCONE.ok())return false;const P=VL.P,c=LCONE._c,g0=x.globalAlpha,op=x.globalCompositeOperation;x.globalCompositeOperation='lighter';
  let p=lw(P.front[0],P.front[1]);c.x=p[0];c.y=p[1];c.dx=hx;c.dy=hy;c.len=D.DAY_LEN*K;c.s=D.DAY_S;x.globalAlpha=k*D.DAY_CONE;LCONE.cone(x,c,1);x.globalAlpha=k*D.GLOW_A;LCONE.dot(x,gw,p,D.GLOW_R*K);
  p=lw(P.frontLow[0],P.frontLow[1]);LCONE.dot(x,gw,p,D.GLOW_R*K*.8);p=lw(P.sideTop[0],P.sideTop[1]);x.globalAlpha=k*D.GLOW_A*.6;LCONE.dot(x,gw,p,D.GLOW_R*K*.6);
  if(!(W.JKT&&JKT.sealed())){p=lw(P.rear[0],P.rear[1]);x.globalAlpha=k*D.REAR_A;LCONE.dot(x,gr,p,D.GLOW_R*K*.8)}x.globalAlpha=g0;x.globalCompositeOperation=op;return true}
};
W.LCONE=LCONE;
})(typeof window!=='undefined'?window:globalThis);
