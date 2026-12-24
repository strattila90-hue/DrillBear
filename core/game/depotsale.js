/* core/game/depotsale.js – v7.54: a tehervonat rakodási terve (SALE). Tiszta, determinisztikus számítás, Node alatt is fut; tömeg kg, pénz Ft.
   Tétel: {k: 'm' ásvány | 'f' lelet, n: név, c: mennyiség (kg, illetve db), m: egy egység tömege (kg), p: egységár (Ft), pre: már kifizetett mennyiség}.
   A vonat a legnagyobb értékű (Ft/kg) tételt viszi előre a vagonok kapacitásáig; leletből csak egész darabot. A már kifizetett rész nem ér pénzt még egyszer.
   Hibás (nem véges, nem pozitív mennyiségű vagy tömegű, negatív árú) tétel kimarad. */
(function(W){
'use strict';
const fin=Number.isFinite,EPS=1e-9;
const SALE={
 ok(e){return!!e&&fin(e.c)&&e.c>0&&fin(e.m)&&e.m>0&&fin(e.p)&&e.p>=0},
 plan(items,cap){const it=items.filter(SALE.ok).sort((a,b)=>b.p/b.m-a.p/a.m),out=[];let left=fin(cap)&&cap>0?cap:0,cash=0,kg=0;
  for(const e of it){if(left<=EPS)break;const take=e.k==='f'?Math.min(e.c,Math.floor(left/e.m)):Math.min(e.c,left/e.m);if(!(take>0))continue;
   const pre=Math.min(take,fin(e.pre)&&e.pre>0?e.pre:0);out.push({k:e.k,n:e.n,take,pre});cash+=(take-pre)*e.p;kg+=take*e.m;left-=take*e.m}
  return{out,cash:fin(cash)?cash:0,kg}},
 // a teljes készlet értéke (a már kifizetett rész nélkül)
 worth(items){let v=0;for(const e of items)if(SALE.ok(e))v+=(e.c-Math.min(e.c,fin(e.pre)&&e.pre>0?e.pre:0))*e.p;return fin(v)?v:0}
};
W.SALE=SALE;
if(typeof module!=='undefined'&&module.exports)module.exports=SALE;
})(typeof window!=='undefined'?window:globalThis);
