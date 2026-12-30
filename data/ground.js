/* data/ground.js – v7.95: a járművek közös talajvonala (core/terrain/groundline.js). Hosszak m-ben. */
(function(W){
'use strict';
W.GNDDATA=Object.freeze({
 RAIL_X:Object.freeze([10,800]), // a bázis vágánya e két hely között (data/gfxsurf.js RAIL_X)
 RAIL_TOP:.22,                   // a sín futófelülete a talaj fölött (a képen a világos csík; data/gfxsurf.js TRAIN.WHEEL_UP is ennyi)
 EASE:5,                         // a vágány végén ennyi hosszon simul a talajra
 COVER_M:1.2,                    // v8.34: domboldalon a kőzetbe ágyazott rajz ennyi méter alatt halványul el, ahogy a talajszint fölé kerülne
 TRACK_FIX:.15                   // a rajzolt lánctalp alja ennyivel nyúlik a gép számolt talpvonala alá
});
})(typeof window!=='undefined'?window:globalThis);
