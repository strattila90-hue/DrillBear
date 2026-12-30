/* render/depot2/train.js – Depó 2.0: a szerelvény a siló alatt (D2T). A kerék fordulata a megtett útból jön (DYRD.roll), a gőzösök hajtórúdja vele jár.
   A mozdony a szintjével, a kocsi (fa / acél) a Vagonok szintjével változik. Méretek: data/depot2.js TRAIN. */
(function(W){
'use strict';
const D=W.DEPOT2,K=W.D2K,Y=W.DYRD;if(!D||!K||!Y)return;
const T=D.TRAIN,C=D.SCENE,G=D.VIEW.RAIL_Y,NW=T.GAUGE/2*Y.K,HW=T.WAGON_L,STACK=[[5.25,3.15],[6.85,3.15],[7.75,3.15],[2.6,2.75],[2.4,3]],LN=[],LU=[];for(let i=0;i<8;i++){LN.push('l'+i);LU.push('l'+i+'u')}
let last=NaN;
function wheel(k,a,y,r,s){const x=K.x;x.save();x.translate(a,y);x.rotate(Y.roll(s,r));K.im(k,-r*1.02,-r*1.02,r*2.04,r*2.04);x.restore()}
function rod(a,b,c,e){const x=K.x;x.save();x.translate(a,b);x.rotate(Math.atan2(e-b,c-a));K.im('crod',-.14,-.14,Math.hypot(c-a,e-b)+.28,.28);x.restore()}
W.D2T={
 tier(){return W.HLOCO?Math.min(7,HLOCO.tier(DEP.lvl('m'))):0},
 car(){return DEP.lvl('v')<2?'wb':'wa'},
 draw(dt){const x=K.x,F=W.DLF,s=F.off(),gt=F.F.g;if(Number.isFinite(s)){const k=W.D2T.tier(),l=T.LOCO[k],w=W.D2T.car(),wu=w==='wa'?'wau':'wbu',lx=Y.loco(C.SILO_X,s),mv=Number.isFinite(last)&&dt>0?Math.min(14,Math.abs(s-last)/dt):0;last=s;
   K.shade(Y.wagon(C.SILO_X,s,T.CARS-1)-.6,G-.32,T.CARS*T.PITCH+l.L+1,.95,.75);
   for(let i=0;i<T.CARS;i++){const a=Y.wagon(C.SILO_X,s,i),q=F.w[i];K.im(wu,a-.3,G-2.75,4.35,3.15);wheel('wd',a+.85,G-.36+NW,.36,s);wheel('wd',a+2.9,G-.36+NW,.36,s);K.im(w,a-.3,G-2.75,4.35,3.15);
    if(q>0){x.save();x.beginPath();x.rect(a+.16,G-4.2,HW-.32,2.22);x.clip();K.im('load',a+.175,G-1.95-.8*q,3.4,1.2);x.restore()}}
   K.im(LU[k],lx-.35,G-3.5,l.L+.75,3.9);let f=null,e=null;for(let i=0;i<l.W.length;i++){const q=l.W[i];wheel(q[2]?'ws':'wd',lx+q[0],G-q[1]+NW,q[1],s);if(q[2]){f=f||q;e=q}}
   if(l.C&&f){const a=Y.roll(s,f[1]),cx=Math.cos(a)*l.C,cy=Math.sin(a)*l.C,y=G-f[1]+NW+.03;rod(lx+e[0]+cx,y+cy,lx+l.P-.75+cx,G-.5);rod(lx+f[0]+cx,y+cy,lx+e[0]+cx,y+cy)}
   K.im(LN[k],lx-.35,G-3.5,l.L+.75,3.9);const p=STACK[k];if(p&&Math.random()<dt*(3+mv*4))K.emit(lx+p[0],G-p[1],-mv*.3,-1.2,2.2,.42,0);if(k<3&&Math.random()<dt*(1+mv*3))K.emit(lx+l.P+.4,G-.4,.6,-.1,1,.25,0);{const q=l.L-.1,h=G-(k<3?2.9:1.45);W.D2Q.beam(lx+q,h,W.D2S.night?1:.45);if(k<6)K.glow(lx+(k<3?1.1:l.L*.5),G-2.35,.9,W.D2S.night?.55:.28)}W.D2Q.tail(Y.wagon(C.SILO_X,s,T.CARS-1));if(k===7)K.glow(lx+4,G-1.95,1.9,.35+.12*Math.sin(K.T*7))}else last=NaN;
  // a siló kiömlője és az ömlő anyag
  K.im('spout',C.SILO_X-.7,6.6+.78*gt,1.4,1.1);if(gt>.6&&F.F.f<1)for(let i=0;i<60;i++){const u=(i*.618+K.T*2.2)%1;K.ck(i,C.SILO_X+(K.hs(i)-.5)*.8,7.45+.78*gt+u*.75,.11)}}
};
})(typeof window!=='undefined'?window:globalThis);
