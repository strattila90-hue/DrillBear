/* DrillUp – a fúrógép képe a depóban (js/depotrig.js: DRIG): a valódi gép térbeli modelljéből (js/jturn.js) sül, a szintek színeivel.
   A gép rendszere méterben: a előre, b lefelé, z a néző felé; a depóé: HDEP (x jobbra-le, y balra-le, z fel). */
(function(W){
'use strict';
const F=Object.freeze;
W.DRIGDATA=F({
 W:780,H:640,K:46,E:F([700,510]),// a sütött kép mérete, léptéke (képpont/m) és a gép origójának helye rajta
 M:.792,                 // a gép kicsinyítése a depó léptékéhez (a hossza így fér a placcra: HDEP.MACH)
 A0:-13.72,GROUND:2.08,  // a gép hátulja (a) és a lánctalp alja (b)
 DX:.78,DY:3,            // a gép hátuljának és tengelyének helye a HDEP.MACH sarkától (x, y)
 PUFF:F([2.93,3,6,3.76,3,5.5]),// a kazán és a kis kémények füstje a HDEP.MACH sarkától: x, y, z kétszer
 RETRY_MS:1000,          // sikertelen sütés után ennyivel később próbálja újra
 WARM_MS:1000,CALM_MS:1500, // előre sütés: ennyi időnként nézi meg, kell-e; az utolsó érintés után ennyit vár
 ICO:F([240,160])        // a „Gép” gomb képe (képpont)
});
})(typeof window!=='undefined'?window:globalThis);
