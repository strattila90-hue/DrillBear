/* data/dayquake.js – a napi friss rengés és a visszatérő mondat számai (v8.00). Terv: docs/TERV_v797_tempo.md 7. Szabály: core/game/dayquake.js (DQKC), működés: js/dayquake.js (DQK), rajz: render/dayquake.js. SI. */
(function(W){
'use strict';
const F=Object.freeze;
W.DAYQ=F({
 MIN_D:100,        // ennél sekélyebben nincs
 WAIT_S:40,        // ennyi fúrás után jön az aznapi rengés
 LEAD_S:16,LEAD:F([90,520]), // a lelet ennyi másodpercnyi útra van előttünk, korlátok közt (m)
 LANES:F([1,2,3]), // oldalra ennyi sávnyira (data/drive.js LANE_M)
 R_M:4.5,          // ennyire kell megközelíteni
 MISS_M:40,        // ennyivel elhagyva elveszett; AGAIN_S fúrás múlva utórengés jön, új hellyel
 AGAIN_S:90,
 FAR_M:3000,       // ennél távolabb (pl. hazaút után, más járatban) új hely kell
 CARGO:.02,        // ahol nincs ismert lelet, a réteg legdrágább ásványából ennyi rész raktérnyi
 SHAKE:.35,        // a rengés lökése
 AWAY_S:14400,     // ennyi távollét után szól a visszatérő mondat (4 óra)
 SEEN_S:5,         // ennyi időnként jegyzi fel, mikor láttuk utoljára
 MARK:F({R:1.5,PER:1.4,EDGE:28,AT:.42}) // a jel sugara (m), lüktetése (s); a képernyő szélén a nyíl távolsága (képpont) és magassága (a látható kép arányában)
});
})(typeof window!=='undefined'?window:globalThis);
