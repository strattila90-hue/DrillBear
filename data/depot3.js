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
 // a kiömlő kő: ennyi sebességgel hagyja el a peremet teljes ömlésnél (m/s), a mozgó perem sebességének ennyi részét viszi magával (a kövek megcsúsznak rajta), ennyi ideig követjük (s); a siló ablakában ekkora sebességgel jelenik meg (a surrantóból esik)
 POUR:F({V:.4,LIP:.7,T:.85,V_SILO:5.5}),
 // a törőház ablaka: közepe (y), mérete, a két henger távolsága a tengelytől, a henger képének mérete; az átadófej a szalag végén: a kép helye, a hajtókerék tengelye és sugara (m)
 CRUSH:F({Y:-1.45,W:1.5,H:.74,DX:.35,S:.84}),HEAD:F({BOX:F([14.9,-8.2,3,2.9]),AX:F([16.14,-6.5]),R:.3}),
 // a gép hátsó ajtaja: a nyílás síkja (x), a tartály homloklapja ennyivel van a gép oldalánál beljebb (m), a kép helye és mérete, a nyílás alja és magassága a közeli élen, a kép alaptónusa
 PORT:F({X:.3,IN:.62,BOX:F([-.9,-6.75,2.35,3.75]),Y:-3.32,H:2.2,TONE:'#a08e7c'}),
 // gurulva töltés: a kocsi nyílása (m), a gurulás sebessége és gyorsulása, a zsilip ideje; a töltés ennyiszer gyorsabb, mint ahogy a kocsi elhalad; GRACE: ennyi késés még pontos (s)
 ROLL:F({OPEN:3.3,V:1.7,A:1.6,T_GATE:.18,K:1.22,GRACE:.35,DT:.02}),
 // a rakomány arányából a kocsik száma: legalább MIN, legfeljebb MAX
 CARS:F([2,5]),
 // a fejlesztések kinézete (s: siló, b: szalag és körbuktató): ettől a szinttől (0 = az alap) a következő fokozat
 LOOK:F({s:F([0,2,5,9,14]),b:F([0,2,5,9,14])}),
 // a képlapok beosztása (képpont): t0..t4 = a siló fokozatai, w0..w4 = a szalag, a gyűrű, a garat, az átadófej és az emelő egy fokozata, swap = a tartály és a gép hátsó ajtaja (tools/depot2/oblique_pack.py)
 SHEET:F({silo:F([0,0,504,1375]),siloR:F([504,0,504,1375]),
  belt:F([0,0,912,712]),mast:F([912,0,392,600]),mastB:F([1304,0,392,600]),crush:F([1700,0,130,130]),bar:F([1700,140,101,94]),stand:F([0,712,502,509]),standB:F([502,712,502,509]),ring:F([1004,712,484,484]),hop:F([1488,712,374,408]),deck:F([0,1221,378,284]),deckB:F([378,1221,378,284]),ringB:F([1004,1200,352,352]),head:F([1488,1124,255,246]),
  contS:F([0,0,176,140]),contT:F([180,0,180,144]),portO:F([0,152,260,300]),portC:F([268,152,260,300])}),
 // v8.45: enyhén ferde nézet (tools/depot2/oblique.py KX, KD): egy méter mélység képe jobbra és felfelé; a tartály, illetve a két gyűrű távolsága a mélységben (m)
 OB:F({D:F([.3,-.268]),TANK:2.2,RING:2.24}),
 // a gépek talpai a tetőn, hátulról előre: közép x, y, szélesség (m)
 FEET:F([1.14,-0.59,0.7,5.11,-0.64,1,5.58,-0.58,0.55,4.58,-0.59,0.7,9.91,-0.64,1,8.64,-0.58,0.55,7.7,-0.32,0.45,9.3,-0.32,0.45,0.51,-0.03,0.75,4.44,-0.03,1.05,4.96,0,0.6,3.95,-0.03,0.75,9.24,-0.03,1.05,8.02,0,0.6,7.6,0,0.45,9.2,0,0.45]),
 // a gyűrű közepe a jelenetben (m), a képe és az állványáé; a tartály helye a gyűrűben; a garat ennyi idő alatt fogy ki láthatóan (s); a vásárlás jelenete: ennyi idő múlva cserélődik a rész, ennyi a teljes (s)
 VIEW:F({X:6.8,Y:-6.6,R:2.2,BAR:1.95,BIN:.95,T_HOP:3.4,BUY:F([.8,2.6])})
});
})(typeof window!=='undefined'?window:globalThis);
