/* Drill Up – v7.32: a pult tudományos oldala (js/scipage.js): lapozás és frissítés adatai. */
(function(W){
'use strict';
W.SCIDATA=Object.freeze({
 SWIPE_PX:44,SWIPE_K:1.8,   // lapozás: legalább ennyi képpont oldalra, és ennyiszer nagyobb a függőleges elmozdulásnál
 H0:152,                    // az oldal magassága (px), amíg a vezérlő oldalt nem mértük meg
 DRAW_S:1/24,TEXT_S:.25,    // a görbe és a feliratok frissítési ideje (s)
 GAP:6,RIGHT:68             // a fül helye a KAZÁN gomb mellett (px)
});
})(typeof window!=='undefined'?window:globalThis);
