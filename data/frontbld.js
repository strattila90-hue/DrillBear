/* DrillBear v8.28 – a gépek síkjában álló építmények távlati részei: a LIFT betonlapja és feljárói, a műhely és a csarnok teteje és oldalfala, a vetett árnyékok, a rácsos daru.
   Csak adat, fagyasztva. Képlet: core/gfx/sitebld.js (SBLC.fit, SBLC.plane); rajz: render/frontbld.js (FRB); a képeket a tools/yard/front.py és front_pack.py készíti. */
(function(W){
'use strict';
const F=Object.freeze;
W.FRBD=F({PPM:32,SP:16,
 // a kép kivágásai: x, y, szélesség, magasság (képpont), a szem helye, bal, jobb, alsó, felső szél (m): homlokfalak lf, sf, daru cr, síkok, árnyékok hs, hc, hm
 SPR:F({cr:F([0,0,896,730,0,-14,14,0,22.8]),
  sf:F([900,0,397,248,27.5,21.3,33.7,-0.1,7.65]),
  wl:F([0,734,74,298,-71,-47.2,-44.9,-0.1,9.2]),
  wr:F([78,734,109,261,1.8,-24.3,-20.9,-0.1,8.05]),
  sr:F([191,734,102,234,59,32.9,36.1,-0.1,7.2]),
  sl:F([297,734,102,234,-4,18.9,22.1,-0.1,7.2]),
  wd:F([403,734,160,134,-28.5,-28.6,-23.6,6.4,10.6]),
  we:F([567,734,160,134,-28.5,-33.4,-28.4,6.4,10.6]),
  sd:F([731,734,205,109,27.5,27.4,33.8,5.3,8.7]),
  se:F([940,734,205,109,27.5,21.2,27.6,5.3,8.7]),
  hc:F([1149,734,704,82,0,-30,14,0,5.1]),
  lr:F([1857,734,139,75,0,11.4,15.75,-0.05,2.3]),
  ll:F([0,1036,139,75,0,-15.75,-11.4,-0.05,2.3]),
  lf:F([143,1036,1024,64,0,-16,16,-1.05,0.95]),
  hs:F([0,1115,1856,58,6,-52,64,0,3.6]),
  lt:F([0,1177,816,49,0,-12.75,12.75,0.78,2.3]),
  hm:F([820,1177,368,40,-7,-22,1,0,2.5])}),
 // egy sík lap három pontja (x, y hátrafelé, z) a világban – hátulról előre rajzolva
 P:F([F(['wl',-45,0,0,-45,0,6,-45,6,0]),F(['we',-28.5,0,9.4,-33.25,0,6.6,-28.5,10,9.4]),F(['wd',-28.5,0,9.4,-23.75,0,6.6,-28.5,10,9.4]),F(['wr',-24.2,0,0,-24.2,0,6,-24.2,10,0]),
  F(['se',27.5,0,7.4,21.4,0,5.5,27.5,9,7.4]),F(['sd',27.5,0,7.4,33.6,0,5.5,27.5,9,7.4]),F(['sl',22,0,0,22,0,5,22,9,0]),F(['sr',33,0,0,33,0,5,33,9,0]),
  F(['lt',-12.7,0,.8,12.7,0,.8,0,7,.8]),F(['ll',-12.7,0,.8,-15.7,0,0,-12.7,7,.8]),F(['lr',12.7,0,.8,15.7,0,0,12.7,7,.8])]),
 BN:8,                                               // v8.61: az első ennyi lap a műhelyé és a csarnoké (a hátsó síkban, render/yardback.js), a többi a LIFT betonlapja
 // a daru képének rajzolt darabjai (m, a daru közepétől): bal, jobb, alsó, felső szél – a lábak közti üres rész kimarad
 CR:F([F([-14,14,16.4,22.8]),F([-14,-9.4,0,16.4]),F([9.4,14,0,16.4])]),
 // a talajsík (az árnyékoknak)
 G:F([0,0,0,10,0,0,0,10,0]),
 SNOW:F(['wd','we','sd','se','lt','ll','lr']),         // a hó befedi: tetők, betonlap, feljárók
 SH_A:.6,SH_Y:20,                                     // az árnyék ereje nappal; ennél közelebbi tárgyak már rákerülnek
 CONT:F([15,1.8,.55]),                                 // a lánctalp alatti sötét folt: szélesség, magasság (gép-m), erő
  FONT:'px "Zilla Slab",Georgia,serif'
});
})(typeof window!=='undefined'?window:globalThis);
