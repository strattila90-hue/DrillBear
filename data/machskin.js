/* DrillUp – v8.03: a gép szintenkénti anyagképei a játékban (test, zárt burkolat, forgó fej). Képek: tools/machskin.py -> assets/skin/.
   Az anyagok sora a data/lvcol.js MAT-é. Csak adat, befagyasztva. */
(function(W){
'use strict';
const F=o=>{for(const k in o)if(o[k]&&typeof o[k]==='object')F(o[k]);return Object.freeze(o)};
W.MSKDATA=F({
 DIR:'assets/skin/',
 // van-e képe a szintnek (0…9)
 HAS:[1,1,1,1,1,1,1,1,1,1],
 // a részek képei: b test, s burkolat (páncélszint); h fej-képkockák, c a fej átlaga, f kiterített palást (fúrófej-szint)
 HULL:['b','s'],HEAD:['h','c','f'],
 KEEP:3,                      // ennyi szint képei maradnak a tárban részenként (váltásnál a legrégebbi felszabadul)
 // a burkolat helye (js/bitgfx.js BG.shell), m: x, y, szélesség, magasság; a két lemez közös éle
 SHELL:[-12.55,-2,7.2,3.28],SHELL_YM:-.15,
 /* szintfény a képeken (a data/lvcol.js add színével): alap és lüktetés 0…1; ahol 0, ott nincs hozzáadott fény */
 GLOW:[0,0,0,0,0,0,.04,.16,.1,.24],PULSE:[0,0,0,0,0,0,0,.1,.06,.14],PULSE_HZ:.22,
 /* a C2D rátétek (ajtó, árboc, csiga, burkolat) színezése a szint fémjére a réz helyett (js/hd2dmach.js grade): szín, fátyol, erősségek */
 GRADE:[['#a85a2c','#d8a884',.45,.3],['#8c7a62','#cfc2ae',.35,.3],['#c8932e','#f0d890',.45,.25],['#8a949e','#d4dce4',.5,.2],['#4a84c4','#c4dcf4',.4,.25],['#59616e','#b4bcc8',.35,.3],['#7fd0e0','#e4faff',.35,.15],['#38465a','#9aa8bc',.35,.35],['#8a5ad8','#d8c4f4',.3,.2],['#5c4c54','#dccac2',.25,.2]],
 // izzó udvar a gép körül: szín (r,g,b), erősség; csak a hozzá tartozó páncélszinten
 AURA:[null,null,null,null,null,null,null,['37,224,255',.34],['176,107,255',.3],['255,90,16',.62]],
 AURA_PX:14,AURA_M:.75,       // az udvar képe: képpont/m, a ragyogás szélessége (m)
 // a motor fénye (r,g,b; erősség) az adott páncélszinten a motor saját színe helyett
 ENGINE:[null,null,null,null,null,null,null,null,null,['255,110,30',.45]],
 // a forró, izzó rétegekben az udvar halványul, hogy a gép körvonala tiszta maradjon: kezdet, vég (m), a maradék aránya
 HOT_M:[2.6e6,4.6e6],HOT_K:.35
});
})(typeof window!=='undefined'?window:globalThis);
