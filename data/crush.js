/* data/crush.js – v8.10: a fúrófej előtt örvénylő zúzalék (render/crush.js). Hosszak m-ben, a gép saját rendszerében. */
(function(W){
'use strict';
const F=Object.freeze;
W.CRUSH=F({
 // lágy szélű zúzalékpárna: foltok száma oldalanként, sugara (a csúcson és oldalt), távolsága a fej felületétől, fedése
 PAD:F({N:F([5,7,9]),R0:.62,R1:.4,OFF:.16,A:.62,S_MAX:1.35,V:.16}),
 // keringő szemek: darabszám minőségenként, méret (legkisebb, szórás), távolság a felülettől (legkisebb, szórás), a kör fordulata (rad/s: alap, tempóval)
 GRAIN:F({N:F([34,64,120]),R0:.06,R1:.19,D0:.03,D1:.42,OM0:2.2,OM1:5,V0:.16,V1:.34,S_MAX:1.9}),
 SHEET:F({PX:40,KIND:6,ROT:8,PAD:96,SPECK:90,CACHE:6,STEP:24}), // a sütött kövek mérete, fajtái, elforgatásai; STEP: ennyi színfokozatonként készül új
 DT:.1
});
})(typeof window!=='undefined'?window:globalThis);
