/* data/depot3.js – Depó 3: tartálycsere, körbuktató, gurulva töltött vonat, a fejlesztések kinézete. SI: m, kg, s, rad.
   Használja: core/game/depotswap.js (SWPC). Terv: docs/TERV_depo3.md. A közös méretek (bölcső, garat, siló, kocsiosztás): data/depot2.js. */
(function(W){
'use strict';
const F=Object.freeze,R=Math.PI/180;
W.DEPOT3=F({
 // kétszintes emelő: a felső szintre gördül a tele tartály, az alsón vár az üres; H a két szint távolsága
 SWAP:F({H:2.1,T_OUT:1.2,T_LIFT:F([1,1.5]),T_SET:1.1,T_UP:1,T_IN:1.1,T_DOWN:1.8,T_VALVE:.15,M0:3000,M1:3e7}),// kigördülés, emelés (könnyű és nehéz), a két tartály egyszerre a helyére, majd a géptől függetlenül: emelő a második szintre, az üres vissza, le; ez a két tömeg közt lassul
 // körbuktató: a gyűrű sugara, a tartály legnagyobb elfordulása; W: legnagyobb szögsebesség, A: gyorsulás könnyű és nehéz tartállyal
 RING:F({R:1.95,END:158*R,W:1.9,A:F([3.2,1.9]),T_HOLD:.5,PHI:35*R,ALL:128*R}),// a rézsűszögnél indul a kő, ALL dőlésnél minden kiömlött
 // gurulva töltés: a kocsi nyílása (m), a gurulás sebessége és gyorsulása, a zsilip ideje; a töltés ennyiszer gyorsabb, mint ahogy a kocsi elhalad; GRACE: ennyi késés még pontos (s)
 ROLL:F({OPEN:3.3,V:1.7,A:1.6,T_GATE:.18,K:1.22,GRACE:.35,DT:.02}),
 // a rakomány arányából a kocsik száma: legalább MIN, legfeljebb MAX
 CARS:F([2,5]),
 // a fejlesztések kinézete (s: siló, b: szalag és körbuktató): ettől a szinttől (0 = az alap) a következő fokozat
 LOOK:F({s:F([0,2,5,9,14]),b:F([0,2,5,9,14])})
});
})(typeof window!=='undefined'?window:globalThis);
