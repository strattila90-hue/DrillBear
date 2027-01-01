/* data/bay.js – v8.67: a felállító hengerek, a himba, a lánc, a futómacska, a horog, a műhelyállás kijelölése, a hátsó futómű kivilágított aknája és jelzőlámpái: renderelt képek egyetlen lapon (BAYD).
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
  bar:F([0,197,840,224,-6,-7.1,12,3.2]),
  chain:F([0,423,70,283,-0.5,-3.79,1,4.044]),
  trol:F([72,423,160,84,-1.25,-0.6,2.5,1.318]),
  hook:F([234,423,83,137,-0.65,-1.8,1.3,2.145]),
  rope:F([319,423,10,128,-0.08,-2,0.1636,2]),
  mark:F([331,423,192,19,-1.5,-0.3,3,0.3]),
  post:F([525,423,38,86,-0.3,-1.34,0.6,1.336]),
  lamb:F([565,423,48,48,-0.5,-0.5,1,1]),
  lamg:F([615,423,48,48,-0.5,-0.5,1,1]),
  akna:F([0,708,239,25,0,-0.53,4.982,0.5273])
 })});
})(typeof window!=='undefined'?window:globalThis);
