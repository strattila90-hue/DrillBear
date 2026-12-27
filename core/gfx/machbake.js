/* core/gfx/machbake.js – v7.87: a sütött gép tiszta számításai (MBKC). Nincs DOM, Canvas, Pixi: Node alatt is fut, tesztelhető.
   • scq: a képernyő-lépték (px/m) lépcsőzése – a sütött kép ehhez a léptékhez készül;
   • phase / blur / q: a fej fázisa, az elmosódás, a kosz és az izzás fokozatai;
   • loop: a láncszalag pontja ívhossz szerint (js/gfxmach.js GMACH.loop azonos képlete, a rugóút-táblával);
   • links: a láncszem-csempék helye és szöge a szalagon (a mesh UV-ja szerint: a csempe határa s = trk + k·lm);
   • lru: a legrégebben használt bejegyzés; mb: egy kép mérete MB-ban.
   Zero-GC: a kimenetek a hívó előre lefoglalt típusos tömbjeibe íródnak. */
(function(W){
'use strict';
const TAU=2*Math.PI,cl=(v,a,b)=>v<a?a:v>b?b:v,fin=(v,d)=>Number.isFinite(v)?v:d;
const MBKC={
 // lépték-lépcső: 2^(round(log2(sc)·N)/N), a [SC_MIN, SC_MAX] tartományon kívül 0 (= nincs sütés)
 scq(sc,D){sc=+sc;if(!(sc>0)||!Number.isFinite(sc)||sc<D.SC_MIN||sc>D.SC_MAX)return 0;const n=Math.max(1,D.SC_STEPS|0);return Math.pow(2,Math.round(Math.log2(sc)*n)/n)},
 // a horony-minta fázisa 0…1: a csempe tilePosition.x = ph/2π · REV_PX · ts, a minta periódusa 2·HALF_PX csempe-képpont
 frac(ph,rev,half){const p=fin(+ph,0)/TAU*rev/Math.max(2*half,1e-6),f=p-Math.floor(p);return Number.isFinite(f)?cl(f,0,1):0},
 phase(ph,rev,half,n){n=Math.max(1,n|0);return Math.round(MBKC.frac(ph,rev,half)*n)%n},
 // fokozat 0…n (a 0…1 érték kerekítve); hibás értékre 0
 q(v,n){n=Math.max(1,n|0);return Math.round(cl(fin(+v,0),0,1)*n)},
 // a fokozat vissza 0…1-re
 uq(i,n){n=Math.max(1,n|0);return cl((i|0)/n,0,1)},
 // a rugóút: a futómű-pontok (X, Z, n) közti lineáris érték (GMACH.off)
 off(lx,X,Z,n){if(n<2||lx<=X[0]||lx>=X[n-1])return 0;for(let i=1;i<n;i++)if(lx<=X[i]){const a=X[i-1],b=X[i];return b>a?Z[i-1]+(Z[i]-Z[i-1])*(lx-a)/(b-a):Z[i]}return 0},
 // a szalag pontja: s ívhossz -> Q[0] x, Q[1] y, Q[2] érintőszög (GMACH.loop)
 loop(Q,s0,xr,xf,L2,Pm,r,cy,sag,X,Z,n){let q=((s0%Pm)+Pm)%Pm;
  if(q<L2){Q[0]=xr+q;Q[1]=cy-r+sag*Math.sin(Math.PI*q/L2);Q[2]=0;return}q-=L2;
  if(q<Math.PI*r){const a=-Math.PI/2+q/r;Q[0]=xf+r*Math.cos(a);Q[1]=cy+r*Math.sin(a);Q[2]=a+Math.PI/2;return}q-=Math.PI*r;
  if(q<L2){Q[0]=xf-q;Q[1]=cy+r-MBKC.off(Q[0],X,Z,n);Q[2]=Math.PI;return}q-=L2;const a=Math.PI/2+q/r;Q[0]=xr+r*Math.cos(a);Q[1]=cy+r*Math.sin(a);Q[2]=a+Math.PI/2},
 // a hurok hossza és a csempe hossza (a mesh-sel azonosan: egész számú csempe a hurkon)
 per(xr,xf,r){const L2=Math.max(0,fin(xf-xr,0));return 2*L2+2*Math.PI*Math.max(0,fin(r,0))},
 lm(Pm,link){return Pm/Math.max(1,Math.round(Pm/Math.max(link,1e-6)))},
 /* a láncszem-csempék: O[k*3] x, O[k*3+1] y, O[k*3+2] szög – a k. csempe közepe s = trk + (k+½)·lm; a visszaadott érték a darabszám
    (legfeljebb max). A szög a csempe két végpontját összekötő húr iránya (íven is a mesh-hez legközelebbi merev elhelyezés). */
 links(O,max,Q,trk,xr,xf,r,cy,sag,link,X,Z,n){const L2=xf-xr;if(!(L2>0)||!(r>0))return 0;const Pm=MBKC.per(xr,xf,r),lm=MBKC.lm(Pm,link),N=Math.min(max|0,Math.round(Pm/lm));
  const t0=fin(+trk,0)%lm;let c=0;
  for(let k=0;k<N;k++){const s=t0+k*lm;MBKC.loop(Q,s,xr,xf,L2,Pm,r,cy,sag,X,Z,n);const ax=Q[0],ay=Q[1];MBKC.loop(Q,s+lm,xr,xf,L2,Pm,r,cy,sag,X,Z,n);const bx=Q[0],by=Q[1];
   MBKC.loop(Q,s+lm/2,xr,xf,L2,Pm,r,cy,sag,X,Z,n);const o=c*3;O[o]=Q[0];O[o+1]=Q[1];O[o+2]=Math.atan2(by-ay,bx-ax);c++}
  return c},
 // egy szalagszakasz [s, s+len]: O[o] x, O[o+1] y a közepén, O[o+2] a húr szöge; visszaadja a két félszakasz szögeltérését (rad, a görbület jele)
 seg(O,o,Q,s,len,xr,xf,r,cy,sag,X,Z,n){const L2=xf-xr,Pm=MBKC.per(xr,xf,r);MBKC.loop(Q,s,xr,xf,L2,Pm,r,cy,sag,X,Z,n);const ax=Q[0],ay=Q[1];MBKC.loop(Q,s+len/2,xr,xf,L2,Pm,r,cy,sag,X,Z,n);const mx=Q[0],my=Q[1];
  MBKC.loop(Q,s+len,xr,xf,L2,Pm,r,cy,sag,X,Z,n);const a1=Math.atan2(my-ay,mx-ax),a2=Math.atan2(Q[1]-my,Q[0]-mx);O[o]=mx;O[o+1]=my;O[o+2]=Math.atan2(Q[1]-ay,Q[0]-ax);let d=a2-a1;d-=Math.round(d/(2*Math.PI))*2*Math.PI;return Math.abs(d)},
 // a legrégebben használt (legkisebb u) foglalt bejegyzés indexe; -1, ha nincs
 lru(U,used,n){let j=-1,m=Infinity;for(let i=0;i<n;i++)if(used[i]&&U[i]<m){m=U[i];j=i}return j},
 mb(w,h){return Math.max(0,fin(w,0))*Math.max(0,fin(h,0))*4/1e6},
 // a sütött kép oldala px-ben: m méter × sc px/m + 2·ráhagyás, a [1, MAX_PX] tartományban (0, ha nem fér bele)
 side(m,sc,D){const v=Math.ceil(fin(m,0)*fin(sc,0))+2*D.PAD_PX;return v>=1&&v<=D.MAX_PX?v:0}
};
W.MBKC=MBKC;
})(typeof window!=='undefined'?window:globalThis);
