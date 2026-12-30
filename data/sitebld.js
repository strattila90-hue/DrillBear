/* DrillBear v8.25 – a bázis tetős épületei: helyük az udvaron, méreteik, a képek kivágásai, a táblák feliratai. Csak adat, fagyasztva.
   Képletek: core/gfx/sitebld.js (SBLC); rajz: render/sitebld.js (SITEB); a képeket a tools/yard/site.py és site_pack.py készíti (a B, SPR, SMALL számai azonosak).
   Az épületen belüli méretek a régi rajzéi, ezért a mozgó részek (monitorfal, futódaru, targonca, emberek, füst) a helyükön maradnak. */
(function(W){
'use strict';
const F=Object.freeze;
W.SITEBD=F({PPM:32,SIDE:26,
 // hátulról előre. X: a homlokzat közepe a világban, W, H: méret, Y: ennyivel hátrébb, K: nagyítás, DP: mélység, RISE: a tető emelkedése, RF: a tető első éle,
 // OL, OR, OB: a homlokzat képének túlnyúlása balra, jobbra, lefelé, FT: a homlokzat fölé nyúló rész (korlát), TH: a tetőtárgyak sávja
 B:F([F({id:'cc',X:73,W:16,H:13.6,Y:33,K:1.22,DP:11,RISE:1.5,RF:.9,OL:.5,OR:1.9,OB:.5,FT:0,TH:3.4}),
  F({id:'wh',X:107,W:30,H:11,Y:33,K:1.22,DP:13,RISE:2.4,RF:-.5,OL:.6,OR:.6,OB:.5,FT:0,TH:4.4}),
  F({id:'st',X:150.5,W:15,H:8.6,Y:31,K:1.22,DP:12.2,RISE:2.1,RF:.3,OL:.6,OR:.6,OB:.5,FT:1.08,TH:4.4}),
  F({id:'en',X:174.5,W:22,H:10.5,Y:27,K:1.22,DP:13,RISE:1.9,RF:-.5,OL:.6,OR:.6,OB:.5,FT:0,TH:6.6})]),
 // a kép kivágásai: AT a lapon (x, y, szélesség, magasság képpontban); benne F homlokzat, R tető, L / Q bal / jobb oldalfal, B csőhíd, T a tetőtárgyak (+ bal szél, alj, mélység méterben)
 SPR:F({
  wh:F({AT:F([0,0,1024,908]),F:F([0,0,998,368]),R:F([0,372,1024,90]),L:F([0,466,112,442]),Q:F([116,466,112,442]),T:F([F([232,466,46,73,3.781,11.869,4]),F([282,466,47,73,7.594,11.869,4]),F([333,466,47,73,19.031,11.869,4])])}),
  cc:F({AT:F([1028,0,589,1003]),F:F([0,0,589,451]),R:F([0,455,576,55]),L:F([0,514,97,489]),Q:F([101,514,97,489]),B:F([471,514,109,282]),T:F([F([202,514,67,40,1.531,13.562,0.9]),F([273,514,38,35,3.656,13.562,0.9]),F([315,514,27,60,7.469,13.688,1]),F([346,514,121,52,10.656,13.562,0.9])])}),
  en:F({AT:F([0,1007,768,853]),F:F([0,0,742,352]),R:F([0,356,768,79]),L:F([0,439,118,414]),Q:F([122,439,118,414]),T:F([F([244,439,51,84,2.062,11.225,4]),F([299,439,51,115,6.344,11.225,4]),F([354,439,64,30,10.969,11.163,2.85]),F([422,439,51,96,15.438,11.225,4])])}),
  st:F({AT:F([772,1007,544,792]),F:F([0,0,518,326]),R:F([0,330,544,92]),L:F([0,426,107,366]),Q:F([111,426,107,366]),T:F([F([222,426,42,78,1.500,9.062,1.92]),F([268,426,65,53,6.000,9.312,3]),F([337,426,45,19,12.031,8.781,0.6])])})}),
 SMALL:F({yd:F([1320,1007,685,186,-0.6,21.4,5.6]),car:F([0,1864,230,112,-0.4,7.2,3.3])}),
 // önálló tárgyak: [kép, bal szél (m), ennyivel hátrébb (m)] – hátulról előre
 THINGS:F([F(['car',158,24]),F(['yd',121,16])]),
 BRIDGE:17.7,                                          // a csőhíd kezdete az irányítóközpont méterében
 // a tetőtárgyak közül a mozgó részek helye: [x, mélység, magasság]
 PTS:F({wh:F([4,4,13.95,8,4,13.95]),en:F([2.45,4,13.8,6.95,4,14.8])}),
 // feliratok: szöveg, közép x, z, betűméret, legnagyobb szélesség (m), szín, éjjeli szín, félkövér
 TXT:F({cc:F([F(['IRÁNYÍTÓKÖZPONT',9.8,3.92,.54,9.8,'#f2efe4','#fff6d8',1]),F(['ДИСПЕТЧЕРСКАЯ',2.5,4.02,.27,3.6,'#bfe1ff','#ffe8b0',0])]),
  wh:F([F(['ALKATRÉSZRAKTÁR',6,9.76,.66,9.8,'#16120e','#fff6d8',1]),F(['СКЛАД ЗАПЧАСТЕЙ',6,9.22,.26,9.8,'#2a1606','#ffe0b0',0])]),
  st:F([F(['SZEMÉLYZETI ÉPÜLET',7.5,8.17,.46,9.7,'#f2efe4','#fff6d8',1]),F(['ÉTKEZŐ',11.5,3.39,.34,4.4,'#f0dcb0','#ffe2a8',1])]),
  en:F([F(['ENERGETIKAI KÖZPONT',5.1,9.66,.52,8.4,'#f6ecd8','#fff6d8',1]),F(['ЭНЕРГОБЛОК',5.1,9.22,.24,8.4,'#ffe0c8','#ffe0c8',0])]),
  yd:F([F(['МЕДВЕ',9.7,1.3,.5,4,'#f0e8dc','#c8ccd4',1]),F(['M.E.D.V.E.',16,1.3,.5,4,'#f0e8dc','#c8ccd4',1]),F(['СГ-3',12.1,3.9,.5,4,'#f0e8dc','#c8ccd4',1])]),
  car:F([F(['P',5.6,2.75,.44,.7,'#f6f6f2','#d8dce4',1])])}),
 FONT:'px "Zilla Slab",Georgia,serif',
 SHADOW:F({SX:-.85,SY:.75,A:.3,C:'#2a1a0c'}),          // a nap iránya: 1 m magasság árnyéka ennyit esik balra és hátra
 LIT:.55                                               // ennél kisebb nappalnál égnek a lámpák
});
})(typeof window!=='undefined'?window:globalThis);
