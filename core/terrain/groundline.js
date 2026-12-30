/* core/terrain/groundline.js – v7.95: hol áll egy jármű kereke vagy lánctalpa a talajhoz képest (GLN). Tiszta, nem foglal. SI.
   A bázison a vágány teteje a futófelület, azon kívül maga a talaj; a két vége közt sima az átmenet. */
(function(W){
'use strict';
const D=W.GNDDATA,ss=u=>u<=0?0:u>=1?1:u*u*(3-2*u);
W.GLN=Object.freeze({
 // a futófelület a terep fölött (m) az x helyen
 /* v8.34: mennyire fedi a talaj a d mélységű, r sugarú beágyazott rajzot (0..1); g = a helyi talajszint a kamera szintje alatt (m).
    Ahol a talaj nem alacsonyabb a kameránál, 1; ami kilógna a levegőbe, 0. */
 cover(d,r,g){if(!(g>.05))return 1;const u=(d-(r>0?r:0)-g)/D.COVER_M;return u>=1?1:u>0?u:0},
 rise(x){if(!Number.isFinite(x))return 0;return D.RAIL_TOP*Math.min(ss((x-D.RAIL_X[0])/D.EASE),ss((D.RAIL_X[1]-x)/D.EASE))}
});
})(typeof window!=='undefined'?window:globalThis);
