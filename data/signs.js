/* data/signs.js – Gro'Mor korai jelei (v7.98). Terv: docs/TERV_v797_tempo.md 4. Működés: js/signs.js (SGN), szabály: core/game/signs.js (SGNC), rajz: render/signs.js, hang: audio/signs.js.
   Hossz m, idő s. Új jel csak a LIST végére kerülhet: a mentés (S.sg.m) bitjei ezt a sorrendet követik. Gro'Mor alakja egyik jelben sem látszik, a nevét senki sem mondja ki. A mondatok a tulajdonoséi (csak a helyesírás igazított); egy üzenet kb. 45 betű, hogy a szalagra kiférjen. */
(function(W){
'use strict';
const F=Object.freeze;
W.SIGNS=F({
 // id; at: mélység; LEN: a jel hossza; BT: dobbanások [mikor, erő 0–1]; CP: rádióüzenetek [mikor, ki (1 Max, 2 Lina), szöveg]; Q: ettől eddig néma minden hang; ST: a nyom hossza ennyi másodpercnyi fúrás
 LIST:F([
  F({id:'beat',at:425e3,LEN:14,BT:F([F([.4,.55])]),CP:F([F([1.2,2,'Ezt nézd! Ez nem a motor csinálja!']),F([5,2,'Állítsd le gyorsan, hallgassuk meg!']),F([8.8,2,'Írd be a naplóba!'])])}),
  F({id:'claw',at:1200e3,LEN:13.5,ST:10,BT:F([]),CP:F([F([1.8,1,'Beszarás! Mik ezek a friss karmolások?']),F([5.6,1,'Vagy súrlódások a kőzeten?']),F([9.4,1,'Mintát kéne venni. Hát ilyet még nem láttam!'])])}),
  F({id:'hush',at:2200e3,LEN:18.5,ST:13,Q:F([1,5.2]),BT:F([F([5.4,.9])]),CP:F([F([7,2,'Wao! Na neee, ezt tényleg Ő csinálja?']),F([10.8,1,'Lehetetlen, hogy létezzen!']),F([14.6,2,'Szerinted felvette a műszer?'])])}),
  F({id:'wind',at:3500e3,LEN:14.5,BT:F([]),CP:F([F([3,1,'Valamiféle áramlat lehet! Rángatja a gépet!']),F([6.8,2,'Ez nem lesz így jó! Nem erre terveztük!']),F([10.6,1,'Óvatosan!'])])}),
  F({id:'heart',at:4400e3,LEN:24,BT:F([F([1,.7]),F([11,.8]),F([21,.9])]),CP:F([F([2.6,2,'Leírhatatlan! Érzem, ahogy dobog a szíve!']),F([6.4,1,'Minden gép remeg!']),F([10.2,1,'Először azt hittem, a telefonom rezeg xD']),F([14,2,'Ez nagyon durva! Félelmetes ez a Lény!']),F([17.8,1,'És még ott sem vagyunk!'])])})
 ]),
 OLD_M:30,          // ennél mélyebb rekordú, jelek nélküli mentés régi: a túlhaladott jelek látottnak számítanak
 CALM_S:1.5,        // ennyi nyugodt másodperc kell előtte
 AFTER_S:8,         // átvezető után ennyit vár
 BEAT_S:.9,         // egy dobbanás lecsengése
 SHAKE:.16,         // a dobbanás lökése (NET.shake), 1-es erőnél
 RING:F({R0:9,V:34,GAP:2.4,N:3,W:.32}), // a dobbanás hullámfrontja a gép alól: kezdő sugár (m), sebesség (m/s), a gyűrűk távolsága, darab, vastagság
 STR:F([60,480]),   // a barázdák és a kristályos szakasz hossza legalább, legfeljebb
 HOLD_MS:3600,      // ennyi ideig nem szoríthatja ki más értesítés a rádióüzenetet
 AHEAD:16,          // ennyivel a gép előtt kezdődik
 CLAW:F({N:4,GAP:.95,W:.4,X:2.95,AMP:.85,WAVE:17,TAPER:9,STEP:.45,SIDE:1}), // barázdák: darab, távolság, szélesség, a legbelső helye a gép tengelyétől, kanyargás, hullámhossz, elvékonyodás, mintavétel
 CRYS:F({STEP:1.7,X:F([2.7,6.4]),SZ:F([1.5,3.2]),TW:.5}),  // kristályok: egymástól, a tengelytől, méret; csillogás (1/s)
 WIND:F({N:64,PER:2.6,V:15,L:.3,W:.13,FADE:1.6}) // áramlat: csíkok, egy oda-vissza ütem, legnagyobb sebesség (m/s), a csík hossza (s) és vastagsága, be- és kiúszás
});
})(typeof window!=='undefined'?window:globalThis);
