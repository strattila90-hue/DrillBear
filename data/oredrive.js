/* data/oredrive.js – v8.29: az odafúrás számai (ORGD). Útvonal: core/game/oreroute.js (ORRC), menete: js/oredrive.js (OREG). SI. */
(function(W){
'use strict';
const F=Object.freeze;
W.ORGD=F({
 R:F([18,9]),       // a kanyar sugara: az első, amelyik elfér (m); a második a csuklós gép határa
 TOL_K:.5,          // ennyi × fél vastagságon belül a gép már a telérben fut, nem kell sávot váltania
 EPS:.02,           // hely-tűrés a szakaszok végén (m)
 TOP_M:3,           // ennél sekélyebben a gép a felszínről indul (m)
 T_MAX:240,         // ennél hosszabb friss fúrásra nem indul el magától (s)
 FUEL_K:1.15,       // az üzemanyag tartaléka az úthoz
 WEAR_MAX:97,       // az út végén legfeljebb ennyire kopott lehet a fej (%)
 ROOM_KG:1,         // ennél kevesebb szabad helynél a raktár tele van (kg)
 CAVE_PAD:3,        // ekkora közelség egy üreghez már az út része (m)
 DRIFT_M:3,         // ha ennyivel letért a tervről (visszacsúszás, esés), újratervez (m)
 RB:F([.66,.74]),    // kőzetütés-kockázat: a másodiknál megáll, az első alatt folytatja (a figyelmeztetés 0,75-nél jön, js/geomech.js)
 IDLE_S:.4,         // ennyi állás után átadja az irányítást (s)
 TOP_X:.3,          // a felszínen ennyire áll az akna fölé (m)
 ARC_N:6,STEPS:9    // az ív pontjai a térképen; a terv legtöbb szakasza
});
})(typeof window!=='undefined'?window:globalThis);
