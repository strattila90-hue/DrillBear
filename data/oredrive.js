/* data/oredrive.js – v8.29: az odafúrás számai (ORGD). Útvonal: core/game/oreroute.js (ORRC), menete: js/oredrive.js (OREG). SI. */
(function(W){
'use strict';
const F=Object.freeze;
W.ORGD=F({
 R:F([18,9]),       // a kanyar sugara: az első, amelyik elfér (m); a második a csuklós gép határa
 TOL_K:.5,          // ennyi × fél vastagságon belül a gép már a telérben fut, nem kell sávot váltania
 EPS:.02,           // hely-tűrés a szakaszok végén (m)
 TOP_M:3,           // ennél sekélyebben a gép a felszínről indul (m)
 ROOM_KG:1,         // ennél kevesebb szabad helynél a raktár tele van (kg)
 CAVE_PAD:3,        // ekkora közelség egy üreghez már az út része (m)
 CAVE_M:42,         // ennyivel az üreg előtt áll meg: innen még két ívvel kikerülhető (m)
 CAVE_X:F([4,30,60,120]), // a kerülő próbált oldaltávolságai az üreg szélén túl (m)
 CAVE_N:24,         // legfeljebb ennyi oldaltávolságot próbál egy üregnél
 LAY_W:6,           // a rétegben oldalra fúrt sáv fél vastagsága az útvonalhoz (m)
 NEED_S:.25,        // réteges fúrásnál ennyi időnként nézi, megvan-e a hiányzó érc (s)
 DRIFT_M:3,         // ha ennyivel letért a tervről (visszacsúszás, esés), újratervez (m)
 RB:F([.66,.74]),    // kőzetütés-kockázat: a másodiknál megáll, az első alatt folytatja (a figyelmeztetés 0,75-nél jön, js/geomech.js)
 IDLE_S:.4,         // ennyi állás után átadja az irányítást (s)
 TOP_X:.3,          // a felszínen ennyire áll az akna fölé (m)
 ARC_N:6,STEPS:9    // az ív pontjai a térképen; a terv legtöbb szakasza
});
})(typeof window!=='undefined'?window:globalThis);
