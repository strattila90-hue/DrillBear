/* DrillUp – v7.15: a világhoz rögzített, előre sütött darabok (js/wchunk.js) állandói. */
(function(W){
'use strict';
W.WCHDATA=Object.freeze({
 SZ:512,          // egy darab oldala (világpuffer-képpont)
 MAX_A:14,        // A-készlet (rétegzettség, kőtömbök): legfeljebb ennyi darab a memóriában (1 darab = SZ² × 4 bájt ≈ 1 MB)
 MAX_B:14,        // B-készlet (párkány, zsebek, beágyazott részletek, járatok)
 STABLE:6,        // ennyi azonos léptékű képkocka után kezd sütni (nagyítás-animáció alatt a közvetlen rajz fut)
 BUILD_MS:4,      // képkockánkénti közös sütési keret (ms, a két készletre), ha látható darab hiányzik (legalább egy mindig elkészül); előre sütés csak sütés nélküli képkockában, egy darab
 MARGIN:256,      // az előre sütött sáv szélessége (világpuffer-képpont)
 SURF_PX:-240,    // csak ha a felszín ennyivel a kép teteje fölött van (CSS-képpont) – a felszíni rajz sorrendje változatlan
 TUN_PAD:80,      // egy járatszakasz változásakor ekkora ráhagyással (CSS-képpont) sül újra a környező darab (fal, homlokfal, törmelék)
 LASTN:4,         // a legutóbbi ennyi járatszakaszt képkockánként összeveti (a fúrás a végét nyújtja)
 SCAN_MS:2000,    // ennyi időnként a teljes járatlista ellenőrzőösszege és az öregedés (TNL.fade) lépcsője
 FADE_Q:32        // az öregedő járat átlátszóságának lépcsői (újrasütés csak lépcsőváltáskor)
});
})(typeof window!=='undefined'?window:globalThis);
