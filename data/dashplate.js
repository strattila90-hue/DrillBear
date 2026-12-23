/* DrillBear – v7.38: a kezelőpanel megrajzolt acéllapja (render/dashplate.js, js/dashplate.js): méretek (CSS px), színek, kopás.
   A rajz egyszer készül el, és csak akkor újra, ha a pult mérete vagy beosztása változik. */
(function(W){
'use strict';
W.DASHDATA=Object.freeze({
 DPR:2,CACHE:3,TILE:192,SEED:73,          // vászon felbontása, eltárolt beosztások száma, textúra-csempe mérete (px)
 PLATE:['#6d665a','#4e483f','#37322b','#272320'],   // a lap festése fentről lefelé
 TRIM_H:7,TRIM:['#f3d596','#c08a3e','#7a5020','#3a2408'], // felső sárgaréz léc
 WELL_R:9,RIM:2.5,RIM_C:['#e2bd78','#8f6328','#4b3110'],  // rekesz: lekerekítés, sárgaréz perem
 WELL:['#0c0a08','#1b1713','#26201a'],               // a rekesz alja (fent sötétebb: árnyékban van)
 WELL_SH:15,                                         // a perem árnyéka a rekeszben (px)
 TAG:['#f0d08c','#c59345','#8a5e24'],TAG_PX:6,TAG_H:15,  // névtábla
 SCREW:3.4,SCREW_C:['#fff1cf','#b08a4c','#4a3416'],
 SCRATCH:46,CHIPS:9,OIL:5,DRIPS:3,                   // karcok, lepattogzott festék peremenként, olajfoltok, lecsorgások száma
 DUST:'rgba(196,164,112,',GRIME:'rgba(16,10,4,',STEEL:'rgba(226,222,210,'
});
})(typeof window!=='undefined'?window:globalThis);
