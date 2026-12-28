/* data/signs.js – Gro'Mor korai jelei (v7.98). Terv: docs/TERV_v797_tempo.md 4. Működés: js/signs.js (SGN), szabály: core/game/signs.js (SGNC), rajz: render/signs.js, hang: audio/signs.js.
   Hossz m, idő s. Új jel csak a LIST végére kerülhet: a mentés (S.sg.m) bitjei ezt a sorrendet követik. Gro'Mor alakja egyik jelben sem látszik, a nevét senki sem mondja ki. */
(function(W){
'use strict';
const F=Object.freeze;
W.SIGNS=F({
 // id; at: mélység; LEN: a jel hossza; BT: dobbanások [mikor, erő 0–1]; CP: rádióüzenetek [mikor, ki (1 Max, 2 Lina), szöveg]; Q: ettől eddig néma minden hang; ST: a nyom hossza ennyi másodpercnyi fúrás
 LIST:F([
  F({id:'beat',at:425e3,LEN:9,BT:F([F([.4,.55])]),CP:F([F([1.2,2,'Ez az ütés nem a mi motorunk volt.']),F([5.2,1,'És nem is rengés. Írd fel az időt.'])])}),
  F({id:'claw',at:1200e3,LEN:10,ST:7,BT:F([]),CP:F([F([1.8,1,'Négy barázda a falon. Ezt nem fúró vágta.']),F([5.8,2,'Frissek. A kőzet még meleg bennük.'])])}),
  F({id:'hush',at:2200e3,LEN:13,ST:9,Q:F([1,5.2]),BT:F([F([5.4,.9])]),CP:F([F([7,2,'Ezt te is hallottad?']),F([10,1,'Nem hallottam. Éreztem.'])])}),
  F({id:'wind',at:3500e3,LEN:13,BT:F([]),CP:F([F([3,1,'Az áramlat megfordult. Aztán vissza. Ütemre.']),F([7.4,2,'Mintha lélegezne.'])])}),
  F({id:'heart',at:4400e3,LEN:24,BT:F([F([1,.7]),F([11,.8]),F([21,.9])]),CP:F([F([2.6,2,'Megint. Mint egy szívverés.']),F([12.6,1,'A gép is átvette. Az egész váz vele remeg.'])])})
 ]),
 OLD_M:30,          // ennél mélyebb rekordú, jelek nélküli mentés régi: a túlhaladott jelek látottnak számítanak
 CALM_S:1.5,        // ennyi nyugodt másodperc kell előtte
 AFTER_S:8,         // átvezető után ennyit vár
 BEAT_S:.9,         // egy dobbanás lecsengése
 SHAKE:.16,         // a dobbanás lökése (NET.shake), 1-es erőnél
 RING:F({R0:9,V:34,GAP:2.4,N:3,W:.32}), // a dobbanás hullámfrontja a gép alól: kezdő sugár (m), sebesség (m/s), a gyűrűk távolsága, darab, vastagság
 STR:F([60,360]),   // a barázdák és a kristályos szakasz hossza legalább, legfeljebb
 HOLD_MS:3600,      // ennyi ideig nem szoríthatja ki más értesítés a rádióüzenetet
 AHEAD:16,          // ennyivel a gép előtt kezdődik
 CLAW:F({N:4,GAP:.95,W:.4,X:2.95,AMP:.85,WAVE:17,TAPER:9,STEP:.45,SIDE:1}), // barázdák: darab, távolság, szélesség, a legbelső helye a gép tengelyétől, kanyargás, hullámhossz, elvékonyodás, mintavétel
 CRYS:F({STEP:1.7,X:F([2.7,6.4]),SZ:F([1.5,3.2]),TW:.5}),  // kristályok: egymástól, a tengelytől, méret; csillogás (1/s)
 WIND:F({N:64,PER:2.6,V:15,L:.3,W:.13,FADE:1.6}) // áramlat: csíkok, egy oda-vissza ütem, legnagyobb sebesség (m/s), a csík hossza (s) és vastagsága, be- és kiúszás
});
})(typeof window!=='undefined'?window:globalThis);
