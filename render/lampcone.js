/* Drill Up – v7.32: lágy szélű fénykúp és nappali lámpafény. A két kúpkép (meleg fény, sötétség-oszlatás) egyszer készül el; képkockánként csak
   képrajzolás van, színátmenet és foglalás nélkül. Csak rajz. Adatok: data/lamp.js. Hívja: index.html (fény-ág, felszíni nappali ág). */
(function(W){
'use strict';
const D=W.LAMPDATA;if(!D)return;
const ss=u=>{u=u<0?0:u>1?1:u;return u*u*(3-2*u)};
let pool=null,warm=null,hole=null,gw=null,gr=null,bad=false;
function cv(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
function mk(r,g,b,a){const c=cv(D.W,D.H),x=c.getContext('2d');if(!x||!x.createImageData)return null;const m=x.createImageData(D.W,D.H);if(!m||!m.data)return null;const q=m.data;
 for(let j=0;j<D.H;j++)for(let i=0;i<D.W;i++){const o=(j*D.W+i)*4;q[o]=r;q[o+1]=g;q[o+2]=b;q[o+3]=Math.round(255*a*LCONE.shape((i+.5)/D.W,(j+.5)/D.H*2-1))}
 x.putImageData(m,0,0);return c}
function dot(r,g,b){const c=cv(64,64),x=c.getContext('2d'),q=x&&x.createRadialGradient&&x.createRadialGradient(32,32,0,32,32,32);if(!q)return null;
 q.addColorStop(0,'rgba(255,255,240,1)');q.addColorStop(.16,'rgba('+r+','+g+','+b+',.85)');q.addColorStop(.5,'rgba('+r+','+g+','+b+',.22)');q.addColorStop(1,'rgba('+r+','+g+','+b+',0)');x.fillStyle=q;x.fillRect(0,0,64,64);return c}
// a talajra vetett fény: a lámpa felőli végén keskeny és fényes, távolabb kiszélesedő, ívelt végű folt
function mkPool(){const q=D.SURF,c=cv(q.PW,q.PH),x=c.getContext('2d');if(!x||!x.createImageData)return null;const m=x.createImageData(q.PW,q.PH);if(!m||!m.data)return null;const o=m.data,w=D.WARM;
 for(let j=0;j<q.PH;j++)for(let i=0;i<q.PW;i++){const k=(j*q.PW+i)*4;o[k]=w[0];o[k+1]=w[1];o[k+2]=w[2];o[k+3]=Math.round(255*LCONE.pool((i+.5)/q.PW,(j+.5)/q.PH*2-1))}x.putImageData(m,0,0);return c}
const LCONE={
 /* a folt fénye: u 0..1 a haladás irányában, v −1..1 keresztben (0..1) */
 pool(u,v){if(!(u>0&&u<1)||!(Math.abs(v)<1))return 0;const h=.35+.65*Math.sqrt(u),e=Math.abs(v)/h,r=Math.hypot(u,v*.45);return e>=1||r>=1?0:ss((1-e)/.55)*ss((1-r)/.16)*ss(u/.12)*(1-.45*u)},
 /* a fény alakja: u 0..1 a kúp hossza mentén, v −1..1 keresztben (a kép széle a HALF szög a kúp végén) – 0..1 */
 shape(u,v){const T=Math.tan(D.HALF),r=Math.hypot(u,v*T);if(!(r<1)||!(u>0))return 0;const an=Math.abs(Math.atan2(v*T,u))/Math.atan(T);if(an>=1)return 0;
  return ss(r/D.R0)*Math.pow(1-r,D.DECAY)*ss((1-an)/Math.max(1e-3,D.EDGE))},
 ok(){if(warm)return true;if(bad||typeof document==='undefined')return false;try{const c=D.WARM;warm=mk(c[0],c[1],c[2],D.A);hole=mk(0,0,0,D.HOLE_A);gw=dot(255,214,130);gr=dot(255,60,40)}catch(e){warm=null}if(!warm||!hole){warm=null;bad=true}return !!warm},
 /* c: {x, y, dx, dy, len, s} (js/vlight.js); lit: 1 fény, 0 a sötétség oszlatása. Hamis: a hívó a régi, színátmenetes kúpot rajzolja */
 cone(x,c,lit){if(!LCONE.ok())return false;if(!(c.len>0)||!Number.isFinite(c.x+c.y+c.dx+c.dy))return true;const n=Math.hypot(c.dx,c.dy);if(!(n>1e-3))return true;
  const dx=c.dx/n,dy=c.dy/n,h=c.len*Math.tan(c.s*1.25);x.save();x.transform(dx,dy,-dy,dx,c.x,c.y);x.drawImage(lit?warm:hole,0,-h,c.len,2*h);x.restore();return true},
 /* v8.35: a felszínen: a fényszórók sugara a gép előtti talajig, és a fényfolt a terep dőlése szerint. Ys: a kamera szintjének y-a; day: 0 éj … 1 nappal */
 surf(x,lw,K,k,fc,Ys,cx,rx,day){if(!(k>.03)||!W.VL||!LCONE.ok()||W.DMG&&DMG.gone()||W.HYD&&HYD.on())return false;if(!pool&&!(pool=mkPool()))return false;
  const q=D.SURF,P=VL.P,c=LCONE._c,H=W.HILL,a=lw(P.front[0],P.front[1]),b=lw(P.frontLow[0],P.frontLow[1]),e0=H?H.e0||0:0,ml=rx+(a[0]-cx)/K,m0=ml+fc*(q.FWD-q.LEN/2),m1=m0+fc*q.LEN,y0=Ys-(H?H.V(m0)-e0:0)*K,y1=Ys-(H?H.V(m1)-e0:0)*K,X0=cx+(m0-rx)*K,X1=cx+(m1-rx)*K;
  if(!Number.isFinite(X0+X1+y0+y1+a[0]+b[0])||a[1]>Math.max(y0,y1)+2*K)return false;const ca=W.HWX&&HWX.cast?HWX.cast():0,dk=Math.max(0,Math.min(1,1-Math.max(0,Math.min(1,day))*(1-.6*ca))),g0=x.globalAlpha;
  x.save();x.globalCompositeOperation='lighter';
  // a folt: a gép haladási iránya felé nyúlik, a terepvonalra fektetve
  x.save();x.transform((X1-X0)/q.PW,(y1-y0)/q.PW,0,1,X0,y0);x.globalAlpha=g0*k*(q.POOL[0]+(q.POOL[1]-q.POOL[0])*dk);x.drawImage(pool,0,-q.HGT*.62*K,q.PW,q.HGT*K);x.restore();
  // a sugarak a talajvonalig
  x.beginPath();x.moveTo(a[0]-fc*4*K,-9999);x.lineTo(a[0]-fc*4*K,Ys-(H?H.V(ml-fc*4)-e0:0)*K+.5*K);x.lineTo(X0,y0+.5*K);x.lineTo(X1,y1+.5*K);const s=(y1-y0)/(X1-X0||1);x.lineTo(X1+fc*20*K,y1+s*fc*20*K+.5*K);x.lineTo(X1+fc*20*K,-9999);x.closePath();x.clip();
  const tx=X0+(X1-X0)*.72,ty=y0+(y1-y0)*.72;x.globalAlpha=g0*k*(q.BEAM[0]+(q.BEAM[1]-q.BEAM[0])*dk);
  for(let i=0;i<2;i++){c.x=i?b[0]:a[0];c.y=i?b[1]:a[1];c.dx=tx-c.x;c.dy=ty-c.y;c.len=Math.hypot(c.dx,c.dy)*1.5;c.s=q.S;if(i)x.globalAlpha*=.6;LCONE.cone(x,c,1)}
  x.restore();return true},
 _c:{x:0,y:0,dx:1,dy:0,len:1,s:.4},
 dot(x,s,p,r){if(s)x.drawImage(s,p[0]-r,p[1]-r,2*r,2*r)},
 /* nappal a felszínen, járó generátorral: a lámpatestek ragyognak, előre halvány fénykúp. k: a lámpák fénye 0..1 (VL.gl) */
 day(x,lw,K,k,hx,hy){if(!(k>.03)||!W.VL||!LCONE.ok())return false;const P=VL.P,c=LCONE._c,g0=x.globalAlpha,op=x.globalCompositeOperation;x.globalCompositeOperation='lighter';
  let p=lw(P.front[0],P.front[1]);c.x=p[0];c.y=p[1];c.dx=hx;c.dy=hy;x.globalAlpha=k*D.GLOW_A;LCONE.dot(x,gw,p,D.GLOW_R*K);
  p=lw(P.frontLow[0],P.frontLow[1]);LCONE.dot(x,gw,p,D.GLOW_R*K*.8);p=lw(P.sideTop[0],P.sideTop[1]);x.globalAlpha=k*D.GLOW_A*.6;LCONE.dot(x,gw,p,D.GLOW_R*K*.6);
  if(!(W.JKT&&JKT.sealed())){p=lw(P.rear[0],P.rear[1]);x.globalAlpha=k*D.REAR_A;LCONE.dot(x,gr,p,D.GLOW_R*K*.8)}x.globalAlpha=g0;x.globalCompositeOperation=op;return true}
};
W.LCONE=LCONE;
})(typeof window!=='undefined'?window:globalThis);
