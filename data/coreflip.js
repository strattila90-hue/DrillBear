/* data/coreflip.js – az átfordulás jelenete a Föld középpontjában (render/coreflip.js). Idő s; a méretek a kép rövidebb oldalának hányadában. */
(function(W){
'use strict';
const F=Object.freeze;
W.FLIPDATA=F({
 T:12,T_SHORT:3.2,        // az első átfordulás és a visszatérés hossza
 IN:.9,OUT:1.1,           // áttűnés a játékból és vissza
 TURN:F([3.4,8.6]),       // az átfordulás eleje és vége
 RETRY_S:3,               // eddig próbálja újra a mai gép képét, ha a jelenet elején még nem volt kész
 GO:9.2,                  // innen dolgozik újra a fúrófej
 ROCKS:46,MOTES:90,       // lebegő kövek és izzó porszemek
 FACETS:420,              // a kristályos vasmag lapjai
 HOT:'#fff6dc',GOLD:'#ffc766',FIRE:'#f07a22',DEEP:'#7a2508',EDGE:'#1c0703',
 IRON:F(['#ffe2a6','#f0a94e','#c9702a','#8d3c14','#56200c'])
});
})(typeof window!=='undefined'?window:globalThis);
