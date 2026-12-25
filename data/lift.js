/* data/lift.js – a LIFT (a volt indítóállás) adatai: megállók, ár, méretek, a menet ideje. Távolság m, idő s, ár Ft. */
(function(W){
'use strict';
const F=Object.freeze;
W.LIFTDATA=F({
 STEP_M:2000,                    // egy megálló (egy bővítés) hossza
 MAX_N:3185,                     // a legmélyebb megálló sorszáma (6370 km; a Föld középpontja 6371 km)
 /* egy bővítés ára a szakasz közepén lévő réteg szerint (LY sorrendje, data/catalog.js): a 2 km kőzetéből kitermelhető érc értékének kb. 30%-a */
 PRICE:F([1e7,1e7,1e7,5e7,8e7,3e8,4e8,1.1e9,1.3e9,1.1e9,3.4e9]),
 FARE_K:.25,                     // a menetdíj lefelé: a saját üzemanyaggal, kész aknában megtett út árának hányada (felfelé ingyenes, mint a HAZA)
 // a felszíni talapzat (m): magasság, a vízszintes rész fél szélessége, a rámpa hossza
 DECK_H:.8,DECK_W:12.7,RAMP:3,
 // a gép helye a liftben: az orr távolsága a lift közepétől; a vonzás hatótávja az orrtól (m)
 NOSE:8.2,PULL:8.2,
 // a lenti kamra fél szélessége és fél magassága; a lift aknájának fél szélessége (m)
 HALL_W:10.8,HALL_H:3.1,NEAR_M:2.1,SHAFT_W:10.1,
 OLD:F([7,9.2]),                  // a v7.56-os csarnokok méretei (orr, fél szélesség): a régi mentésekben ezek állnak
 // a menet (s): behúzás, kapuzárás, indulás elsötétedéssel, érkezés kivilágosodással; a látható út (m)
 T_PULL:.8,T_GATE:.35,T_GO:.95,T_IN:1.05,TRAVEL_M:9,WAIT_S:.5,
 LAMPS:F([1,5,50]),              // ennyi megállótól ég az 1., 2., 3. szintlámpa a táblán
 C:F({STEEL:'#3d444c',HI:'#8d98a3',LO:'#1d2126',DECK:'#7c8188',EDGE:'#b4bac1',CON:'#5f646b',PIT:'#0b0c0f',RAIL:'#aeb7c0',COIL:'#b86a2c',COIL_HI:'#e79a52',MAG:'120,200,255',LAMP:'#ffd078',HAZ:'#f2b705',HAZ_D:'#1a1a1a'})
});
})(typeof window!=='undefined'?window:globalThis);
