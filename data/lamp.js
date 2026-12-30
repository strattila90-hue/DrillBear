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
 /* v8.35: a felszínen a két fényszóró sugara lefelé hajlik, és ívelt szélű fényfoltot vet a talajra: a folt közepe a lámpa előtt, hossza, magassága a képen (m), nyílásszög; erősség nappal és sötétben (borús ég félúton) */
 SURF:{FWD:8.5,LEN:13,HGT:3,S:.2,BEAM:[.38,.72],POOL:[.5,.7],PW:256,PH:64},
 GLOW_R:1.15,GLOW_A:.85,REAR_A:.55 // nappal: a lámpatestek fényfoltja (m), erőssége; a hátsó piros lámpáé
});
})(typeof window!=='undefined'?window:globalThis);
