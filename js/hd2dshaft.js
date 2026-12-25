/* Drill Up – v6.09 Dioráma: az akna szerelvényei. A függőleges járatokban (index.html tunV után) fa ácsolat (merevítő keretek,
   falmenti oszlopok, keresztmerevítés), létra, két acélsodrony és egy karimás cső; ahol az akna a felszínre ér, sárga-fekete
   csíkos betongallér kötélcsigás gerendával. Minden a világhoz rögzített (nem ugrál görgetéskor). Csak Dioráma módban (wbx).
   Képkockánként nincs foglalás. Paraméterek: data/theme.js (THEMEDATA.HSHAFT). */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('hd2dshaft');
const D=()=>W.THEMEDATA&&W.THEMEDATA.HSHAFT;
const hs=i=>{const v=Math.sin(i*127.1+311.7)*43758.5453;return v-Math.floor(v)};
const ok=(a,b,X,oy,K)=>Number.isFinite(a)&&Number.isFinite(b)&&b>a&&Number.isFinite(X)&&Number.isFinite(oy)&&K>0&&Number.isFinite(K);
function beam(x,t,X0,X1,y,hh){x.fillStyle=t.WOOD[0];x.fillRect(X0,y,X1-X0,hh);x.fillStyle=t.WOOD[1];x.fillRect(X0,y,X1-X0,1);x.fillStyle=t.WOODS;x.fillRect(X0,y+hh,X1-X0,1.5)}
const H={
 // függőleges aknaszakasz: a..b a képernyő-y tartomány, X az akna közepe, oy a világ y origója képpontban, K képpont/m
 seg(x,a,b,X,oy,K){const t=D();if(!t||!ok(a,b,X,oy,K))return;const I=t.IN,lo=a,hi=b;
  // falmenti oszlopok (hátul)
  x.fillStyle=t.WOOD[0];x.fillRect(X-I,lo,3,hi-lo);x.fillRect(X+I-3,lo,3,hi-lo);x.fillStyle=t.WOODS;x.fillRect(X-I+3,lo,1,hi-lo);x.fillRect(X+I-4,lo,1,hi-lo);
  // keretek és keresztmerevítés
  const sp=t.SET_M*K,j0=Math.floor((lo-oy)/sp)-1;
  if(sp>=4)for(let j=j0;oy+j*sp<hi+sp;j++){const y=oy+j*sp;if(hs(j*3.1)<t.BRACE){
     // csak a szakaszon belüli rész: a járat vége alatt a kifúratlan kőzetben „X” látszott
     const y0=y+3,q=sp-3,ya=Math.max(y0,lo),yb=Math.min(y+sp,hi);if(q>0&&yb>ya){const w=2*(I-2),u=(ya-y0)/q*w,v=(yb-y0)/q*w,L=X-I+2,R=X+I-2;
      x.strokeStyle=t.WOOD[0];x.lineWidth=2;x.beginPath();x.moveTo(L+u,ya);x.lineTo(L+v,yb);x.moveTo(R-u,ya);x.lineTo(R-v,yb);x.stroke()}}
   if(y>lo-8&&y+4<=hi)beam(x,t,X-I-2,X+I+2,y,4)}
  // létra (bal oldalon)
  const L0=X+t.LAD[0],L1=X+t.LAD[1];x.fillStyle=t.LADC;x.fillRect(L0,lo,1.5,hi-lo);x.fillRect(L1,lo,1.5,hi-lo);
  if(K*t.RUNG_M>=3){const rs=t.RUNG_M*K,r0=Math.floor((lo-oy)/rs);for(let r=r0;oy+r*rs<hi;r++){const y=oy+r*rs;if(y>=lo)x.fillRect(L0,y,L1-L0+1.5,1.2)}}
  // sodronyok
  for(let i=0;i<t.CAB.length;i++){x.fillStyle=t.CABC;x.fillRect(X+t.CAB[i],lo,1,hi-lo);x.fillStyle=t.CABH;x.fillRect(X+t.CAB[i]+1,lo,.6,hi-lo)}
  // karimás cső
  const P=X+t.PIPE;x.fillStyle=t.PIPEC[0];x.fillRect(P,lo,3,hi-lo);x.fillStyle=t.PIPEC[1];x.fillRect(P,lo,1,hi-lo);x.fillStyle=t.WOODS;x.fillRect(P+3,lo,1,hi-lo);
  const fs=t.FLANGE_M*K,f0=Math.floor((lo-oy)/fs);if(fs>=4)for(let f=f0;oy+f*fs<hi+3;f++){const y=oy+f*fs;if(y<lo-3)continue;x.fillStyle=t.PIPEC[0];x.fillRect(P-1.5,y,6,3);x.fillStyle=t.PIPEC[1];x.fillRect(P-1.5,y,6,1)}},
 // gallér a felszínen: X az akna közepe, Ys a felszín képernyő-y-ja
 collar(x,X,Ys){const t=D();if(!t||!Number.isFinite(X)||!Number.isFinite(Ys))return;const I=t.IN+2,C=t.COL,hh=t.COL_H;
  for(let s=0;s<2;s++){const x0=s?X+I:X-I-C;x.fillStyle=t.CONC[0];x.fillRect(x0,Ys-2,C,hh);x.fillStyle=t.CONC[1];x.fillRect(x0,Ys-2,C,1);x.fillStyle=t.WOODS;x.fillRect(x0,Ys-2+hh,C,2);
   // sárga-fekete csíkok a gallér homlokán
   x.save();x.beginPath();x.rect(x0,Ys,C,t.HZ);x.clip();x.fillStyle=t.HAZ[0];x.fillRect(x0,Ys,C,t.HZ);x.fillStyle=t.HAZ[1];for(let k=-1;k*6<C+6;k++){const q=x0+k*6;x.beginPath();x.moveTo(q,Ys+t.HZ);x.lineTo(q+3,Ys+t.HZ);x.lineTo(q+6,Ys);x.lineTo(q+3,Ys);x.closePath();x.fill()}x.restore()}
  // kötélcsigás gerenda az akna fölött, a sodronyok a csigáról futnak le
  x.fillStyle=t.PIPEC[0];x.fillRect(X-I-2,Ys-7,2*I+4,3);x.fillStyle=t.PIPEC[1];x.fillRect(X-I-2,Ys-7,2*I+4,1);
  const cx=X+(t.CAB[0]+t.CAB[t.CAB.length-1])/2;x.fillStyle=t.CABC;x.beginPath();x.arc(cx,Ys-8,3.2,0,6.2832);x.fill();x.fillStyle=t.PIPEC[1];x.beginPath();x.arc(cx,Ys-8,1.2,0,6.2832);x.fill();
  for(let i=0;i<t.CAB.length;i++){x.fillStyle=t.CABC;x.fillRect(X+t.CAB[i],Ys-6,1,8)}}
};
W.HSHAFT=H;
})(typeof window!=='undefined'?window:globalThis);
