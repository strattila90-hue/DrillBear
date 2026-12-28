/* core/terrain/groundline.js – v7.95: hol áll egy jármű kereke vagy lánctalpa a talajhoz képest (GLN). Tiszta, nem foglal. SI.
   A bázison a vágány teteje a futófelület, azon kívül maga a talaj; a két vége közt sima az átmenet. */
(function(W){
'use strict';
const D=W.GNDDATA,ss=u=>u<=0?0:u>=1?1:u*u*(3-2*u);
W.GLN=Object.freeze({
 // a futófelület a terep fölött (m) az x helyen
 rise(x){if(!Number.isFinite(x))return 0;return D.RAIL_TOP*Math.min(ss((x-D.RAIL_X[0])/D.EASE),ss((D.RAIL_X[1]-x)/D.EASE))}
});
})(typeof window!=='undefined'?window:globalThis);
