/* Drill Up – v7.24 B: a járatrajz vége a MEGJELENÍTETT fúrófejnél.
   A gép rajza és a kamera a simított helyet követi (index.html drawF: rx, ry – 18/s-os exponenciális követés), a járat viszont a
   szimulációs helyig (S.x, S.depth) ér. Állandó v sebességnél a különbség v/18 m (200 m/s-nál ≈ 11 m): nagy sebességű fúrásnál
   a kiürült „kocka” a fúrófej előtt látszott. Itt képkockánként egyszer kiszámoljuk, hol ér véget a járat a képen: a sokszögvonal
   végéről L = |(S.x, S.depth) − (rx, ry)| hosszt visszavágunk (szakaszokon át is, így az ív apró lépcsőinél is).
   • Csak akkor vág, ha a legújabb szakasz a gépnél végződik (fúrás vagy éppen megállt fúrás); régi járatban haladva nincs vágás.
   • Csak megjelenítés: S.tn, az ütközés (NET), a gyűjtés, a mentés és a fordulás nem változik.
   • Felhasználók: tunLoop (élő rajz és a sütött darabok – js/wchunk.js), WCH.track (érvénytelenítés), GW.walls (Pixi falsáv).
   • Nincs képkockánkénti foglalás: csak számok. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('tntrim');
const C=Object.freeze({
 MIN_M:.02,   // ennél kisebb eltérés nem látszik – nincs vágás
 EPS:1e-6,    // végpont-egyezés (m)
 Z_M:.05      // a vágott szakasz látható hossza ez alatt „üres”: az előző szakasz végére kerül a homlokfal
});
const TNT={C,on:false,k:-1,ex:0,ey:0,n:0,L:0,z:false,
 /* drawF, a simított hely (rx, ry) frissítése után; S_ = a játékállapot */
 upd(S_,rx,ry){TNT.on=false;TNT.k=-1;TNT.z=false;TNT.L=0;const tn=S_&&S_.tn;if(!tn||!tn.length||!Number.isFinite(rx)||!Number.isFinite(ry))return;
  const n=tn.length,t=tn[n-1],sx=+S_.x,sy=+S_.depth;if(!t||!Number.isFinite(sx)||!Number.isFinite(sy))return;
  if(Math.abs(t[2]-sx)>C.EPS||Math.abs(t[3]-sy)>C.EPS)return;
  let L=Math.hypot(sx-rx,sy-ry);if(!(L>C.MIN_M)||!Number.isFinite(L))return;TNT.L=L;
  for(let k=n-1;k>=0;k--){const g=tn[k];if(!g)return;const sl=Math.hypot(g[2]-g[0],g[3]-g[1]);
   if(sl>=L||k===0){const f=sl>0?Math.max(0,(sl-L)/sl):0;TNT.ex=g[0]+(g[2]-g[0])*f;TNT.ey=g[1]+(g[3]-g[1])*f;TNT.z=sl*f<C.Z_M;TNT.k=k;TNT.n=n;TNT.on=true;return}
   let j=k-1;while(j>0&&tn[j]&&tn[j][5]===1)j--;/* v7.24 C: a kimart sáv-szakaszokon (t[5]===1) átlépünk */const p=tn[j];if(!p||p[5]===1||Math.abs(p[2]-g[0])>C.EPS||Math.abs(p[3]-g[1])>C.EPS){/* a lánc itt megszakad: ez a szakasz teljesen rejtett */TNT.ex=g[0];TNT.ey=g[1];TNT.z=true;TNT.k=k;TNT.n=n;TNT.on=true;return}
   L-=sl;k=j+1}},
 /* a k. szakasz látszik-e (a vágott szakasz igen, utána egyik sem) */
 vis(k){return !TNT.on||k<=TNT.k}
};
W.TNT=TNT;
})(typeof window!=='undefined'?window:globalThis);
