/* Drill Up – v7.24 A2: a pálya felszíni oldalhatára (docs/TERV_v724.md A, tulajdonos döntése: A2).
   A határ csak a felszínen érvényes (x ±X_M); föld alatt nincs határ és nincs megállító mechanika
   (a későbbi „Föld közepe” tervhez a föld alatti út szabad marad). */
(function(W){
'use strict';
W.EDGEDATA=Object.freeze({
 X_M:1150,      // a határ |x| értéke (m) – a js/volcano.js EDGE is ebből jön
 SURF_M:3,      // ennél sekélyebben felszínnek számít (ugyanaz, mint a volcano.js szél-korlátja)
 WARN_M:150,    // borostyán jelzés ettől a távolságtól (m)
 RED_M:50,      // vörös jelzés ettől a távolságtól (m)
 STEP_M:10,     // a kijelzett távolság lépése (a felirat csak ekkor épül újra)
 POST_W_M:.3,   // a határoszlop szélessége (m)
 POST_H_M:3.2,  // a határoszlop magassága (m)
 BAR_L_M:4.5,   // a sorompó hossza a pálya felé (m)
 BAR_Y_M:1.1,   // a sorompó magassága a talaj fölött (m)
 BAR_T_M:.22,   // a sorompó vastagsága (m)
 BANDS:4,       // az oszlop vörös-fehér sávjai
 STRIPES:6,     // a sorompó vörös-fehér csíkjai
 MSG_S:4        // a határ-üzenet legkisebb ismétlési ideje (s)
});
})(typeof window!=='undefined'?window:globalThis);
