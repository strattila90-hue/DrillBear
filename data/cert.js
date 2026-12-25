/* data/cert.js – az EGYETEMES OKLEVÉL (render/cert.js, ui/screens/cert.js). A helyek a lemez tervrajzának képpontjaiban (1500 × 2100). */
(function(W){
'use strict';
const F=Object.freeze;
W.CERTD=F({
 IMG:F(['assets/cert/plate.webp','assets/cert/lit.webp']),W:1500,H:2100,CROP:20, // a képek a tervrajz szélét CROP képponttal belül vágják
 NAME_MAX:24,
 INK:'#30190a',LIP:'rgba(255,238,184,.7)',
 CX:750,TW:1220,                    // középvonal és a legnagyobb szövegszélesség
 BRAND:F([200,33]),TITLE:F([322,112]),FOR:F([438,43]),NAME:F([1378,80,900]),DID:F([1458,34,1100]),
 BODY:F([1518,29,40,980,4]),        // első alapvonal, betűméret, sorköz, szélesség, legtöbb sor
 COL:F([F([300,250]),F([560,215]),F([790,195])]),COL_Y:F([1782,43,1817,23]),
 FOOT:F([1944,23]),CONT:F([375,360]),DATE:F([755,1898,31,280]),
 SEAL:F([1165,1832,91,22,108,19]),  // középpont; felső körív sugara és betűje; alsó körív sugara és betűje
 KM:12742,
 // a lemezen végigvonuló fény: hely, szélesség és erő három sávban; a tengely iránya
 BAND:F([F([0,.13,1]),F([.42,.22,.48]),F([-.38,.1,.24])]),DIR:F([.86,.5]),SWEEP_S:9,LIGHT:F([.1,1.15]),
 OPEN_S:2.6                         // a túloldali felszínre érés után ennyivel jelenik meg
});
})(typeof window!=='undefined'?window:globalThis);
