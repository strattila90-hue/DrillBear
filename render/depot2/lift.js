/* render/depot2/lift.js – Depó 2.0: emelőbölcső, hengerek, tartály, zúduló kő, garat, szalag, siló (D2L). Csak olvas a DLF állapotából (js/depotlift.js). */
(function(W){
'use strict';
const D=W.DEPOT2,K=W.D2K;if(!D||!K)return;
const C=D.SCENE,L=D.LIFT,PX=C.CRADLE_X,HX=C.HOP_X,HY=C.HOP_Y,A=C.BELT_A,B=C.BELT_B,BA=Math.atan2(B[1]-A[1],B[0]-A[0]),BL=Math.hypot(B[0]-A[0],B[1]-A[1]),G=C.GRAIN,GX=C.SILO_X,{cl,sm,hs}=K,DOOR=.2;
let lvl=-1;
// teleszkópos henger képekből: rúd + hüvely
function ram(a,b,c,e,w){const x=K.x,l=Math.hypot(c-a,e-b),h=Math.min(l*.62,1.35);x.save();x.translate(a,b);x.rotate(Math.atan2(e-b,c-a)+Math.PI/2);K.im('rod',-w*.33,-l,w*.66,Math.max(.05,l-.3));K.im('barrel',-w/2,-h,w,h+.15);x.restore()}
W.D2L={
 door(s){return s.sl/DOOR},
 // a bölcső és a tartály; br: a gép rugózása
 box(br){const x=K.x,s=W.DLF.L,roll=sm((s.sl-DOOR)/(1-DOOR)),cz=C.DECK_Y-s.lf*L.H,cw=L.W,ch=L.HT;
  for(let i=-1;i<2;i+=2){K.im('rod',PX+i*1.25-.14,cz+.05,.28,-cz-2.35);K.im('rod',PX+i*1.25-.18,cz+.1,.36,-cz-2.1)}K.im('liftb',PX-2.1,-2.5,4.2,2.9);K.im('cradle',PX-1.8,cz-.3,3.6,.6);if(!(s.sl>DOOR*.5))return;
  const bx=C.BIN_IN+roll*(PX-cw/2-C.BIN_IN),bb=roll<1?C.BIN_Y+br*(1-roll)+(C.DECK_Y-C.BIN_Y)*roll:cz,t=s.ti;
  if(t>.02)ram(bx+cw+L.FOOT[0],bb-L.FOOT[1],bx+cw+L.PIN[0]*Math.cos(t),bb+L.PIN[0]*Math.sin(t),.42);
  x.save();x.translate(bx+cw,bb);x.rotate(t);x.translate(-cw,-ch);const k=W.DLF.kg0>0?cl(W.DLF.kg/W.DLF.kg0,0,1):0;if(k>0)for(let i=0;i<26;i++){const u=hs(i+9);K.ck(i,.2+u*2.35,.12-Math.sin(u*Math.PI)*.42*k+hs(i+60)*.15,.13)}
  if(W.D2G.bin)x.drawImage(W.D2G.bin,-.05,-.2,2.85,2);else K.im('cont',-.05,-.2,2.85,2);x.restore();
  const q=W.DLF.q;if(q>0){const lx=bx+cw+ch*Math.sin(t)*.95,ly=bb-ch*Math.cos(t)*.95,n=30+(C.CHUNKS-30)*q|0,ty=HY+.2;for(let i=0;i<n;i++){const u=(i*.618+K.T*1.5)%1,e=hs(i);K.ck(i+(e*7|0),lx-.1+u*(HX-lx)+(e-.5)*(.5+u),ly+u*u*(ty-ly+.1)-.05+hs(i+77)*.3,.09+(i%4)*.035)}if(Math.random()<.35)K.emit(HX-1+Math.random()*2,-4.65,(Math.random()-.5)*.8,-.7,1.5,.55,0)}},
 hopBack(){K.im('hop',HX-2.2,-4.1,4.4,4.8);const F=W.DLF;if(F.q>0||F.b0<.05)for(let i=0;i<34;i++){const e=hs(i)*K.TAU,q=Math.sqrt(hs(i+50));K.ck(i,HX+Math.cos(e)*q*1.4,HY+.2+Math.sin(e)*q*.3,.15)}},
 // a garat elülső fele: a szájnyílás fölötti anyagot nem takarja
 hopFront(){const x=K.x;x.save();x.beginPath();x.rect(HX-3,HY,6,9);x.ellipse(HX,HY,1.7,.44,0,0,Math.PI);x.clip('evenodd');K.im('hop',HX-2.2,-4.1,4.4,4.8);x.restore()},
 belt(){const x=K.x,F=W.DLF;x.save();x.translate(A[0],A[1]);x.rotate(BA);const st=.21,o=F.bp%st;if(F.b0<1)for(let a=o;a<BL-.1;a+=st){const u=a/BL,n=Math.round((a-F.bp)/st);if(F.b0<u&&u<F.b1){K.ck(n*3,a,-.13,.15);K.ck(n*5+1,a+.1,-.24-.06*(n&1),.12)}}
  for(let i=0;i<2;i++){x.save();x.translate(i?BL+.25:-.25,.17);x.rotate(F.bp/.3);K.im('pulley',-.27,-.27,.54,.54);x.restore()}x.restore()},
 grain(dt){const x=K.x,F=W.DLF,H=G[1]-G[0],w=G[2],a=GX-w/2,to=cl(F.silo(),0,1);lvl=lvl<0?to:lvl+(to-lvl)*Math.min(1,dt*3);const h=(H-.05)*lvl,y=G[1];x.drawImage(K.DARK,a,G[0],w,H);
  if(h>.05){const u=Math.min(1,h/8);x.drawImage(K.ORE,0,760*(1-u),180,760*u,a,y-h,w,h);for(let i=0;i<9;i++)K.ck(i,GX-.76+i*.19,y-h+.05-.12*Math.sin(i/8*Math.PI),.13)}
  if(F.b1>=1&&F.b0<1)for(let i=0;i<22;i++){const u=(hs(i)+K.T*1.3)%1;K.ck(i,GX-.35+hs(i+5)*.7,G[0]+u*(H-h),.12)}x.fillStyle='rgba(255,235,200,.08)';x.fillRect(GX-.62,G[0],.2,H)}
};
})(typeof window!=='undefined'?window:globalThis);
