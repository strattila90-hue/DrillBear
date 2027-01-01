/* render/depot2/crew.js – a karbantartók munkája a gépen (D2C), v8.14: állvány, kopott / új lemezek, köszörülés, hegesztés, ócskavas-kocsi, lemezhordó, pihenő.
   Csak olvas a DCRW állapotából (core/game/depotcrew.js; js/depot2life.js DLV.C). Helyek: data/depotyard.js CREW. Képkockánként nem foglal. */
(function(W){
'use strict';
const K=W.D2K,D=W.DYDATA,C=W.DCRW,M=W.D2P;if(!K||!D||!C||!M)return;
const Q=D.CREW,P=C.PH,S=Q.SLOT,O=D.POST,e=new Float32Array(2),q=new Float32Array(2),{cl,sm}=K,GRIP=.4/* a köszörű korongja a markolattól */,TORCH=.36,NEW_T=25,NEW_F=35/* az új lemez ennyi ideig fényes, majd ennyi alatt simul a gép színéhez */,LEG=M.LEG;
let la=0,lb=0,da=1,db=1;
// lemez a megadott téglalapra: k plo kopott, plu új (a kép szélén keskeny üres sáv van)
const plate=(k,x,y,w,h,m)=>{const i=K.I[k],c=K.x;if(!i)return;if(m){c.save();c.translate(x+w,y);c.scale(-1,1);c.drawImage(i,5,6,102,74,0,0,w,h);c.restore()}else c.drawImage(i,5,6,102,74,x,y,w,h)};
// ember a jelenet koordinátáival megadott kezekkel
const at=(x,y,d,s,m,ph,le,wx,wy,vx,vy,nod,mask,tool,ta)=>M.man(x,y,d,s,m,ph,le,(wx-x)*d,y-wy,(vx-x)*d,y-vy,nod,mask,tool,ta);
// a lemez kerületének bal (A) vagy jobb (B) fele, t 0..1: a felső középtől az alsó középig
const half=(i,t,b,o)=>{const s=S[i],f=s[2]/4/(s[2]+s[3]);let u=.5+f+(b?-t:t)*.5;if(u>1)u-=1;return C.edge(i,u,o)};
const edgeLine=(i,t,b,w,c)=>{const x=K.x;x.strokeStyle=c;x.lineWidth=w;x.beginPath();for(let j=0;j<=8;j++){half(i,t*j/8,b,q);if(j)x.lineTo(q[0],q[1]);else x.moveTo(q[0],q[1])}x.stroke()};
W.D2C={
 // a gép oldalán: a gép képe után, vele együtt mozogva (render/depot2/rig.js)
 plates(br){const c=W.DLV&&W.DLV.C;if(!c||!c.on)return;const x=K.x;x.save();x.translate(0,br);
  for(let i=0;i<C.NS;i++){const s=S[i],t=c.st[i],a=c.age[i];if(t===1)plate('plo',s[0],s[1],s[2],s[3],i&1);
   else if(t===2){x.drawImage(K.DARK,s[0],s[1],s[2],s[3]);for(let j=1;j<4;j++)K.rect(s[0]+s[2]*j/4-.02,s[1]+.04,.04,s[3]-.08,'#3a2c20')}
   else if(t===3||a<NEW_T+NEW_F){x.globalAlpha=t===3?1:cl(1-(a-NEW_T)/NEW_F,0,1);plate('plu',s[0],s[1],s[2],s[3]);if(t===0&&a<7)edgeLine2(i,1-a/7);x.globalAlpha=1}}
  const k=c.k,p=c.ph;if(p===P.CUT){const t=cl(c.t/Q.T_CUT,0,1);edgeLine(k,t,0,.05,'#140c08');edgeLine(k,t,1,.05,'#140c08')}
  if(p===P.WELD){const t=cl(c.t/Q.T_WELD,0,1)*2;edgeLine(k,Math.min(1,t),0,.06,'#ff9a3c');if(t>1)edgeLine(k,t-1,1,.06,'#ff9a3c')}
  x.restore()},
 // a rakodón: mélységi sorrendben, hátulról előre
 draw(dt){const L=W.DLV;if(!L)return;const c=L.C,o=L.L;
  D2C.hatch(c,dt);if(K.on(Q.STACK,2))D2C.stack(o.stack);
  D2C.stage(c);D2C.men(c,dt);D2C.sack(c,o);D2C.cart(c,dt);D2C.rest(c)},
 // beöntőnyílás a kohó fölött: a kocsi érkezésére nyílik, a behulló ócskavasra láng csap ki
 hatch(c,dt){const a=Q.HATCH;if(!K.on(a,2))return;const op=c.cs===2||c.cs===1&&Math.abs(c.cx-Q.TIP_X)<1.4;K.pic(op?'hatch':'lid',a,1);if(!op)return;K.glow(a,.6,1.5,.65);
  if(c.cs===2){const t=c.ct/Q.T_TIP,b=sm((t-.42)/.12)*sm((1-t)/.35);if(b>.02){K.glow(a,-.1,2.6,.8*b);K.x.globalAlpha=.85;K.flame(a,.66,1.3,1.75*b,K.T);K.x.globalAlpha=1;if(Math.random()<dt*50*b)K.emit(a+(Math.random()-.5),.4,(Math.random()-.5)*2.4,-3-Math.random()*3,.8,.1,1)}}},
 // kész lemezek rakata: két oszlop
 stack(n){K.shade(Q.STACK-.9,.35,1.9,.7,.5);for(let i=0;i<n;i++)D2C.slab(Q.STACK,D2C.top(i),.76)},
 top(i){return .42+(i/Q.PER|0)*.46-(i%Q.PER)*.115},
 slab(a,b,k){const i=K.I.plf,r=D.PIC.plf;if(i)K.x.drawImage(i,a+r[0]*k,b+r[1]*k,r[2]*k,r[3]*k)},
 stage(c){if(!K.on(c.sx,2))return;K.shade(c.sx-1.7,Q.Y-.2,3.4,.5,.5);K.pic('stage',c.sx,Q.Y);K.pic('plat',c.sx,c.lv+.03)},
 // A és B
 men(c,dt){const p=c.ph,T=K.T,k=c.k,y0=1.12,u=sm(c.up),Y=y0+(c.lv-y0)*u,dx=c.ax-la,ex=c.bx-lb;la=c.ax;lb=c.bx;if(Math.abs(dx)>1e-4&&Math.abs(dx)<.5)da=dx>0?1:-1;if(Math.abs(ex)>1e-4&&Math.abs(ex)<.5)db=ex>0?1:-1;
  const wa=c.mv&1,wb=c.mv&2,up=c.up>0&&c.up<1;
  if(up){const g=T*7;for(let i=0;i<2;i++){const s=i?-1:1,m=Math.sin(g+i*2)*.22;M.man(i?c.bx:c.ax,Y,s,0,LEG.WALK,g+i*2,0,.32,1.55+m,.32,1.55-m,-.1,0,'',0)}return}
  if(c.up<=0){if(p===P.REST||p===P.BACK&&!wa||p===P.OIL&&!wa){}else if(wa)M.walk(c.ax,y0,da,0,c.ax*4.5);else if(p===P.GO)M.idle(c.ax,y0,1,0);
   if(p===P.OIL&&!wa){const a=Q.OIL[Math.min(c.oil,Q.OIL.length-1)];at(c.ax,y0-.1,1,0,LEG.KNEEL,0,.3,a-.12,-.1+.05*Math.sin(T*3),c.ax+.4,.3,.1,0,'oil',.1)}
   if(wb)M.walk(c.bx,y0,db,0,c.bx*4.5);else if(p===P.GO)M.idle(c.bx,y0,-1,0);return}
  // az állványon
  const s=S[k],A=c.ax,B=c.bx,y=c.lv,fl=K.calm?1:.9+.1*Math.sin(T*9);
  if(c.pause){M.man(A,y,1,0,0,0,0,.25,1.02,NaN,0,.05,0,'',0);M.man(B,y,1,0,0,0,0,NaN,0,NaN,0,.08*Math.sin(T*.7),0,'',0)}
  else if(p===P.MOVE||p===P.GO){const w=c.mv&16?c.sx*5:0,wx=c.sx-1.2,wy=y-1.02;K.x.save();K.x.translate(wx,wy);K.x.rotate(w);K.im('pulley',-.2,-.2,.4,.4);K.x.restore();at(A,y,-1,0,0,0,.12,wx+Math.cos(w)*.16,wy+Math.sin(w)*.16,NaN,0,0,0,'',0);M.idle(B,y,1,0)}
  else if(p===P.CUT){const t=cl(c.t/Q.T_CUT,0,1);for(let i=0;i<2;i++){half(k,t,i,e);D2C.grind(i?B:A,y,i?-1:1,e[0],e[1],t<1,dt)}}
  else if(p===P.LOWER){const t=sm(c.t/Q.T_LOWER),a=s[0]+(c.cx-.45-s[0])*sm(t*1.25),b=s[1]+(Q.Y2-1.32-s[1])*t*t;M.man(A,y,1,0,0,0,.05,.4,1.1,NaN,0,0,0,'',0);at(B,y,1,0,0,0,.18,a,Math.max(b,y-1.5),NaN,0,.12,0,'',0);D2C.hung(c,a,b,s,'plo')}
  else if(p===P.FIT){if(c.hand<1){M.man(A,y,-1,0,0,0,0,.5,1.35+.1*Math.sin(T*4),NaN,0,0,0,'',0);M.idle(B,y,-1,0)}
   else{const t=sm(c.t/Q.T_FIT),a=c.hx+.1+(s[0]-c.hx-.1)*sm(t*1.15),b=.1+(s[1]-.1)*t;at(A,y,t<.6?-1:1,0,0,0,.12,a+.1,Math.max(b+s[3]*.6,y-1.5),NaN,0,.08,0,'',0);M.man(B,y,-1,0,0,0,.05,.4,1.1,NaN,0,0,0,'',0);D2C.hung(c,a,b,s,'plu')}}
  else if(p===P.WELD){const t=cl(c.t/Q.T_WELD,0,1)*2,r=t<1?0:1;half(k,r?t-1:t,r,e);const d=r?-1:1,X=r?B:A;at(X,y,d,0,0,0,.14,e[0]-d*TORCH,e[1]-.08,NaN,0,.12,1,'torch',.2);
   {const Z=r?A:B,g=-d;at(Z,y,g,0,0,0,.05,s[0]+(r?.06:s[2]-.06),s[1]+s[3]*.75,s[0]+(r?.1:s[2]-.1),s[1]+s[3]*.35,-.12,0,'',0)}
   K.glow(e[0],e[1],1.5,.85*fl,K.BL);K.glow(e[0],e[1],.4,1,K.BL);K.glow(e[0],e[1]+.2,2.6,.22*fl,K.BL);if(Math.random()<dt*16)K.emit(e[0],e[1],(Math.random()-.5)*2.4,-Math.random()*1.6,.55,.1,1);if(Math.random()<dt*2)K.emit(e[0],e[1]-.2,0,-.7,1.3,.16,0)}
  else if(p===P.GRIND){const t=cl(c.t/Q.T_GRIND,0,1);D2C.grind(A,y,1,s[0]+s[2]*t,s[1]+.03,true,dt);M.man(B,y,-1,0,0,0,0,.35,1.15,NaN,0,.05,0,'',0)}
  else{M.idle(A,y,1,0);M.idle(B,y,-1,0)}},
 // köszörű: a korong a (tx, ty) ponton
 grind(X,y,d,tx,ty,on,dt){const w=cl((ty-(y-1.2))*.5,-.35,.35);at(X,y,d,0,0,0,.14,tx-d*GRIP*Math.cos(w),ty-GRIP*Math.sin(w),tx-d*.62,ty+.1,.1,0,'grind',w);if(!on)return;K.glow(tx,ty,.75,.9);if(K.calm)return;
  for(let i=0;i<3;i++)if(Math.random()<dt*34)K.emit(tx,ty,-d*(1.2+Math.random()*2.6),-1+Math.random()*2.2,.5,.1,1)},
 // kötélen lógó lemez az állvány felső rúdjáról
 hung(c,a,b,s,k){const w=s[2],h=s[3];K.line(cl(a+w/2,c.sx-1.2,c.sx+1.2),Q.Y-3.9,a+w/2,b+.05,.035,'#d8c9a8');plate(k,a,b,w,h)},
 cart(c,dt){const a=c.cx,y=Q.Y2,x=K.x;if(!K.on(a,3))return;const t=c.cs===2?sm(c.ct/Q.T_TIP*3)*sm((1-c.ct/Q.T_TIP)*4):0,ro=-.85*t;K.shade(a-1,y-.2,2,.4,.55);x.save();x.translate(a-.55,y);x.rotate(ro);x.translate(.55,0);
  for(let i=0;i<Math.min(4,c.scrap);i++){const g=K.I.plo;if(g)x.drawImage(g,5,6,102,74,-.52+(i&1)*.08,-1.02-i*.085,.95,.17)}K.pic2('scart');x.restore();
  if(c.cs===2){const u=c.ct/Q.T_TIP;if(u>.32&&u<.62)for(let i=0;i<4;i++){const v=cl((u-.32-i*.05)/.14,0,1),g=K.I.plo;if(v>0&&v<1&&g)x.drawImage(g,5,6,102,74,a-1-v*.6-.3,-.1+v*v*.9,.7,.3)}}
  const mv=c.mv&4,hx=a+1.28+ro*-.1,hy=y-1.14-t*.55,X=a+1.72,d=c.cs===3&&mv?1:c.cs===0&&mv&&c.cd>0?1:-1;if(d>0)at(X,y+.1,1,3,mv?LEG.WALK:0,X*4.5,-.02,hx,hy,NaN,0,0,0,'',0);else at(X,y+.1,-1,3,mv?LEG.WALK:0,-X*4.5,.1,hx,hy,hx+.05,hy,mv||t>0?0:.06*Math.sin(K.T*.8),0,'',0)},
 // lemezhordó: a kézikocsi lapja menetirányban elöl
 sack(c,o){const a=c.hx,y=Q.Y2,x=K.x;if(!K.on(a,3))return;const mv=c.mv&8,d=c.hs===2||c.hs===3?1:-1,le=mv?.12:0;K.shade(a-.6,y-.2,1.2,.4,.5);x.save();x.translate(a,y);x.scale(d,1);x.rotate(-le);K.pic2('sack');if(c.hl>0){const u=c.hs===1?sm(c.ht/Q.T_LOAD):1,g=K.I.plu;if(g&&u>=1)x.drawImage(g,5,6,102,74,.02,-.86,.6,.74)}x.restore();
  if(c.hs===1){const u=sm(c.ht/Q.T_LOAD),b=D2C.top(o.stack);D2C.slab(Q.STACK+(a-.4-Q.STACK)*u,b+(.3-b)*u-.5*Math.sin(u*Math.PI),.76*(1-.35*u));at(a-.1,y+.08,-1,3,0,0,.2,Q.STACK+.6+(a-.5-Q.STACK-.6)*u,b-.1,NaN,0,.1,0,'',0);return}
  const X=a-d*.78;at(X,y+.08,d,3,mv?LEG.WALK:0,X*4.5*d,.06,a-d*.48,y-1.42,a-d*.44,y-1.38,mv?0:.05*Math.sin(K.T*.6),0,'',0)},
 // pihenő: két láda, sakktábla, uzsonna; csak munka nélkül ülnek itt
 rest(c){const y=Q.Y3;if(!K.on(Q.CHESS,3))return;const a=c.up<=0&&(c.ph===P.REST||c.ph===P.BACK&&!(c.mv&1)),b=c.up<=0&&(c.ph===P.REST||(c.ph===P.BACK||c.ph===P.OIL)&&!(c.mv&2)),T=K.T;
  for(let i=0;i<3;i++)K.shade((i<2?Q.SEAT[i]:Q.CHESS)-.55,y-.2,1.2,.36,.7);K.pic('seat',Q.SEAT[0]-.12,y);K.pic('seat',Q.SEAT[1]+.12,y);K.pic('chess',Q.CHESS,y+.02);
  if(a){const u=T%9,m=u<1.6?sm(u/.5)*sm((1.6-u)/.4):0;M.man(Q.SEAT[0],y+.06,1,0,LEG.SIT,0,.1+.06*m,.32+.3*m,.78+.12*m,.3,.72,.16,0,'',0)}
  if(b){const u=(T+4.5)%9,m=u<1.6?sm(u/.5)*sm((1.6-u)/.4):0,g=(T%23)<2.4;M.man(Q.SEAT[1],y+.06,-1,0,LEG.SIT,0,.1+.06*m,g?.16:.32+.3*m,g?1.12:.78+.12*m,.3,.72,g?-.12:.16,0,'',0)}
  K.pic('lunch',Q.SEAT[1]+.55,y+.02)}
};
const D2C=W.D2C;
// a friss varrat hűlő fénye
function edgeLine2(i,k){const x=K.x,a=x.globalAlpha;x.globalAlpha=a*k;edgeLine(i,1,0,.05,'#ff8a30');edgeLine(i,1,1,.05,'#ff8a30');x.globalAlpha=a}
})(typeof window!=='undefined'?window:globalThis);
