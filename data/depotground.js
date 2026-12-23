/* DrillUp v7.31 – a depó talaja és az épületek kapcsolatai (tulajdonos: „a vasúti pálya teljesen szelje keresztül a képernyőt,
   legyen még egy vágány, és a talaj is és épületek közti kapcsolat megrajzolva”). Rajz: js/hd2dyard.js. Méterben, a telek
   koordinátáiban (x: jobbra le, y: balra le; a nagyobb x+y van elöl). */
(function(W){
'use strict';
const F=Object.freeze;
W.GROUNDDATA=F({
 // ---- második vágány (mellékvágány) a fővágány mellett; a két vágányt váltópár köti össze ----
 RAIL_X2:52.4,           // a mellékvágány tengelye (x)
 RAIL_Y:F([-60.5,86]),   // a vágányok y-ban ettől eddig futnak (−60,5 = −2 − 65 talpfa: a Pixi-csempe és a sütött sáv talpfái egy ütemben) (a telken túl, az alapnézet képének széléig és tovább)
 XOVER:F([3,13]),        // a váltópár (átkötés a két vágány között) y-tartománya
 TIE_M:.9,               // talpfa-osztás
 // ---- bekötőút: az öntöde elől a két vágányon át (átjáró) ki a telekről; és rámpa a gép placcához ----
 ROAD:F([10,44.3,96,1.6]),// x0, y, x1, szélesség (y irányban)
 RAMP:F([12.5,41,3.2]),   // a placcról lefutó rámpa: x, y-tól az útig, szélesség (x)
 ROAD_C:F(['#4a4844','#3a3834','#5e5b55']),// aszfalt: alap, nyom, folt
 LANE:'#d8d2c0',          // felfestés
 XING:'#6a4e32',          // az átjáró pallói
 // ---- gyalogjárók: (x0, y0) -> (x1, y1) tengelyirányú szakaszok, szélesség ----
 WALKS:F([
  F([38,12,38,33.6,1.3]),    // iroda -> öntöde (a szalag alatt, a lámpa mellett)
  F([17.5,28.5,38,28.5,1.3]) // a Műhely eleje -> az iroda–öntöde járda
 ]),
 WALK_C:F(['#c6bfae','#958f80']),// kőlap, fuga
 // ---- érckötés: fedett szalaghíd a főszalagtól az öntödéig (az érc egy része a kemencébe megy); ferdén felfut, a gyalogjáró fölött át.
 //      A főszalag elé esik: a mozgó szalag így nem rajzolódhat rá. ----
 GALLERY:F([33.4,25.7,1.5,27.6,2.6,34,1.1,.9]),// tengely x, y0 (a szalag széle), z0, y1 (a felfutás vége), z1, y2 (az öntöde fala), szélesség, a fedél magassága
 GAL_STEP:3,              // a bakok távolsága
 GAL_C:F(['#7a8088','#5a6068','#9aa0a8']),
 // ---- talaj: keréknyomok a földsávon, aknafedlapok, vízelvezető ----
 RUTS:F([44.5,45.5]),     // keréknyomok x-e a vágány melletti földsávon
 MANHOLES:F([F([24,16]),F([27,28]),F([6,28.5]),F([28,36])]),
 GUTTER_Y:42.2,           // a betonudvar alsó szélén vízelvezető árok …
 GUTTER_X1:30.5           // … eddig (utána az öntöde formasora)
});
})(typeof window!=='undefined'?window:globalThis);
