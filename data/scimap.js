/* Drill Up – a felderítő térkép (js/scimap.js) és a Tudományos központ boltjának (js/scishop.js) adatai. Hossz: méter, idő: másodperc, ár: Ft. */
(function(W){
'use strict';
const F=Object.freeze;
W.MAPDATA=F({
 COST:1.5e6,R_MACH:300,R_SONDE:F([1000,1000,1500,2000]), // felderített sugár: gép és járat; szonda a labor 0–3. szintjén
 F_MAX:600,SCAN_S:1,DRAW_S:.25,                          // legfeljebb ennyi megjegyzett üreg; keresés és rajz ütemezése
 SPAN0:900,SPAN_BIG:2400,SPAN:F([200,16000]),ZOOM:1.6,   // a kép szélessége (m): kicsiben, nagyban, határok; gomb-lépés
 TAP_PX:26,TN_MAX:1500,
 C:F({FOG:'#0b0f13',FOG2:'#11171d',SKY:'#1b2d40',GRASS:'#5aa646',TUN:'#ffbe5a',SONDE:'#3ee08a',MACH:'#ffffff',MACH2:'#e0802a',OIL:'#2a1c10',OIL2:'#e8b84a',GAS:'#1d4f5e',GAS2:'#6fe0f2',TXT:'#f2e6cc',GRID:'rgba(255,255,255,.07)'}),
 CAVE:F({art:'#d9a066',fun:'#4fe0a0',lake:'#4aa8ff',cry:'#b98aff',ali:'#d5e0e8',hell:'#ff5a2a'}),
 OBJ_PX:F([3.5,5])                                       // egy jel legkisebb fél mérete (px): kicsiben, nagyban
});
W.SHOPDATA=F({OPEN_MS:45000});
})(typeof window!=='undefined'?window:globalThis);
