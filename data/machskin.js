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
 GLOW:[0,0,0,0,0,0,.03,.1,.17,.24],PULSE:[0,0,0,0,0,0,0,.06,.1,.14],PULSE_HZ:.22,
 /* a C2D rátétek (ajtó, árboc, csiga, burkolat) színezése a szint fémjére a réz helyett (js/hd2dmach.js grade): szín, fátyol, erősségek */
 GRADE:[['#a85a2c','#d8a884',.45,.3],['#8a6a50','#c8b09a',.4,.3],['#7c7068','#cfc4b8',.4,.3],['#8a949e','#d4dce4',.5,.2],['#5c82ae','#c0d8f0',.4,.25],['#50555e','#aeb6c2',.4,.3],['#5a6068','#c8d4de',.35,.25],['#3e4854','#a0b4c2',.35,.3],['#38424e','#94a8b8',.35,.3],['#5c4c54','#dccac2',.25,.2]],
 // izzó udvar a gép körül (a pajzs fénye: a 8. szinten halvány, a 9.-en erős, a 10.-en izzó): szín (r,g,b), erősség; csak a hozzá tartozó páncélszinten
 AURA:[null,null,null,null,null,null,null,['37,214,240',.28],['37,224,255',.55],['255,90,16',.62]],
 AURA_PX:14,AURA_M:.75,       // az udvar képe: képpont/m, a ragyogás szélessége (m)
 // a motor fénye (r,g,b; erősség) az adott páncélszinten a motor saját színe helyett
 ENGINE:[null,null,null,null,null,null,null,null,null,['255,110,30',.45]],
 // a forró, izzó rétegekben az udvar halványul, hogy a gép körvonala tiszta maradjon: kezdet, vég (m), a maradék aránya
 HOT_M:[2.6e6,4.6e6],HOT_K:.35
});
})(typeof window!=='undefined'?window:globalThis);
