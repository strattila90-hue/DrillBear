/* Drill Up – v7.32: a gép fényszórói (render/lampcone.js): lágy szélű fénykúp és nappali lámpafény. */
(function(W){
'use strict';
W.LAMPDATA=Object.freeze({
 W:256,H:192,           // a kész fénykúp-kép mérete (képpont)
 HALF:.5,               // a kép fél nyílásszöge (rad); más szögnél a szélesség arányosan nyúlik
 R0:.1,                 // a kúp hosszának ennyi részén erősödik fel (a gép saját rajzát nem mossa ki)
 DECAY:1.25,            // a fény csökkenése a távolsággal (hatványkitevő)
 EDGE:.95,              // a szél lágysága (0 kemény … 1 a tengelytől végig lágy)
 WARM:[255,220,146],A:.5,HOLE_A:1,// a fény színe és erőssége; a sötétség oszlatása
 DAY_CONE:.2,DAY_LEN:15,DAY_S:.36,// nappal: halvány kúp erőssége, hossza (m), fél nyílásszöge
 GLOW_R:1.15,GLOW_A:.85,REAR_A:.55 // nappal: a lámpatestek fényfoltja (m), erőssége; a hátsó piros lámpáé
});
})(typeof window!=='undefined'?window:globalThis);
