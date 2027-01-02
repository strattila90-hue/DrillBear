/* DrillBear™ – v7.83: a Műhely alkatrész-kártyáinak adatai (ui/screens/wsparts.js). A rajzok: assets/ws/<modul><szint>.webp, előállításuk tools/ws_parts.py.
   Minden szint más anyagból van (data/lvcol.js MAT, a lánctalpnál TRK sora). */
(function(W){
'use strict';
const F=Object.freeze;
W.WSPART=F({
 DIR:'assets/ws/',EXT:'.webp',
 LV:F({d:10,h:10,f:10,t:10,c:10,g:10,l:5}), // hány szintrajz van modulonként
 // a hét kis gomb egyszerűsített képei egyetlen lapon (tools/ws_icons.py): oszlop a szint, sor az alkatrész
 ICON:F({N:10,ROW:'dhftcgl'}),
 SC0:.84,                 // az első szint rajzának mérete a legfelsőhöz képest (szintről szintre nő)
 WARN:F({h:99.5,f:50,l:50}), // figyelmeztetés: páncél ez alatt, élesség ez alatt, lánctalpkopás e fölött (%)
 SHORT_FT:1e6,             // ettől az ártól rövid alak („1,5 M Ft”, „300 Mrd Ft”)
 SWIPE_PX:36,TAP_PX:9,    // ekkora vízszintes húzás már lapozás; ennél kisebb elmozdulás koppintás
 FIT:F([16,11.5]),        // a Működése és a Története betűmérete: legfeljebb, legalább (képpont)
 TREE:F({TAP_PX:6,FLING:.18}), // fúrófej-sor: ennél kisebb elmozdulás koppintás; a lendület szorzója (fej per fej/mp)
 FX_MS:1100,              // a fejlesztés átalakulásának ideje
 // szikrák: [x, y, repülés x, y (px), késés (s)] – a rajz százalékában
 SPARK:F([F([18,40,-46,-38,0]),F([30,66,-34,30,.08]),F([44,28,-10,-52,.03]),F([52,70,8,44,.12]),F([62,34,26,-46,.06]),F([72,58,44,18,.02]),F([80,42,52,-22,.1]),F([38,48,-28,-20,.15]),F([58,50,30,-14,.18]),F([26,54,-50,8,.05])])
});
})(typeof window!=='undefined'?window:globalThis);
