/* data/bay.js – v8.65: a felállító hengerek, a heveder, a himba, a futómacska, a horog és a műhelyállás kijelölésének renderelt képei egyetlen lapon (BAYD).
   Az SPR sort a tools/bay/pack.py írja ki, kézzel ne írd: [x, y, szélesség, magasság a lapon (képpont), bal szél, tető a tárgy 0 pontjától, szélesség, magasság (m, illetve gép-m)]. Rajz: render/bay.js. */
(function(W){
'use strict';
const F=Object.freeze;
W.BAYD=F({IMG:'assets/scene/bay.webp',
 FAR_A:.42, // a túloldali alkatrészek sötétítése
 FAR_H:196, // a lap tetején ennyi képpont a hengereké: csak ennek van sötét mása
 SPR:F({
  cyl:F([0,0,330,84,-0.5,-0.55,4.345,1.1]),
  rod1:F([332,0,278,68,0,-0.45,3.655,0.9]),
  rod2:F([0,86,308,73,0,-0.48,4.055,0.9636]),
  brk:F([310,86,144,109,-0.95,-0.72,1.9,1.436]),
  bar:F([0,197,616,175,-4.4,-6.75,8.8,2.5]),
  strap:F([0,374,84,485,-0.6,-4.62,1.2,6.922]),
  trol:F([86,374,160,84,-1.25,-0.6,2.5,1.318]),
  hook:F([248,374,83,137,-0.65,-1.8,1.3,2.145]),
  rope:F([333,374,10,128,-0.08,-2,0.1636,2]),
  mark:F([345,374,192,19,-1.5,-0.3,3,0.3]),
  post:F([539,374,38,86,-0.3,-1.34,0.6,1.336])
 })});
})(typeof window!=='undefined'?window:globalThis);
