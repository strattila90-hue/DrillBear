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
 LOOK:F({s:F([0,2,5,9,14]),b:F([0,2,5,9,14])}),
 // a képlapok beosztása (képpont): t0..t4 = egy fokozat részei, swap = az emelő és a törőhenger (tools/depot2/tier_pack.py)
 SHEET:F({silo:F([0,0,392,1070]),siloR:F([392,0,392,1070]),belt:F([784,0,684,534]),ring:F([784,534,484,484]),ringB:F([1770,534,352,352]),bar:F([1980,0,101,94]),stand:F([1268,534,502,448]),standB:F([1468,0,502,448]),
  mast:F([0,0,392,600]),mastB:F([392,0,392,600]),deck:F([784,0,378,284]),deckB:F([784,284,378,284]),crush:F([784,568,130,130]),contS:F([914,568,176,140]),contT:F([0,600,180,144])}),
 // v8.44: enyhén ferde nézet (tools/depot2/oblique.py KX, KD): egy méter mélység képe jobbra és felfelé; a tartály, illetve a két gyűrű távolsága a mélységben (m)
 OB:F({D:F([.3,-.268]),TANK:2.2,RING:2.24}),
 // a gyűrű közepe a jelenetben (m), a képe és az állványáé; a tartály helye a gyűrűben; a garat ennyi idő alatt fogy ki láthatóan (s); a vásárlás jelenete: ennyi idő múlva cserélődik a rész, ennyi a teljes (s)
 VIEW:F({X:6.8,Y:-6.6,R:2.2,BAR:1.95,BIN:.95,T_HOP:3.4,BUY:F([.8,2.6])})
});
})(typeof window!=='undefined'?window:globalThis);
