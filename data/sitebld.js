/* DrillBear v8.26 – a bázis tetős épületei: helyük az udvaron, méreteik, a képek kivágásai, a táblák feliratai. Csak adat, fagyasztva.
   Képletek: core/gfx/sitebld.js (SBLC); rajz: render/sitebld.js (SITEB); a képeket a tools/yard/site.py és site_pack.py készíti (a B, SPR, SMALL számai azonosak).
   Az épületen belüli méretek a régi rajzéi, ezért a mozgó részek (monitorfal, futódaru, targonca, emberek, füst) a helyükön maradnak. */
(function(W){
'use strict';
const F=Object.freeze;
W.SITEBD=F({PPM:32,SIDE:26,
 // hátulról előre. X: a homlokzat közepe a világban, W, H: méret, Y: ennyivel hátrébb, K: nagyítás, DP: mélység, RISE: a tető emelkedése, RF: a tető első éle,
 // OL, OR, OB: a homlokzat képének túlnyúlása balra, jobbra, lefelé, FT: a homlokzat fölé nyúló rész (korlát), TH: a tetőtárgyak sávja
 B:F([F({id:'cc',X:33,W:16,H:13.6,Y:72,K:1.5,DP:11,RISE:3.2,RF:.9,OL:.5,OR:1.9,OB:.5,FT:0,TH:3.4}),
  F({id:'wh',X:69,W:30,H:11,Y:72,K:1.4,DP:13,RISE:4.2,RF:-.5,OL:.6,OR:.6,OB:.5,FT:0,TH:4.4}),
  F({id:'st',X:143,W:15,H:8.6,Y:70,K:1.76,DP:12,RISE:4.2,RF:.3,OL:.6,OR:.6,OB:.5,FT:1.08,TH:4.4}),
  F({id:'en',X:182.7,W:22,H:10.5,Y:68,K:1.7,DP:13,RISE:4.4,RF:-.5,OL:.6,OR:.6,OB:.5,FT:0,TH:6.6})]),
 // a kép kivágásai: AT a lapon (x, y, szélesség, magasság képpontban); benne F homlokzat, R tető, L / Q bal / jobb oldalfal, B csőhíd, T a tetőtárgyak (+ bal szél, alj, mélység méterben)
 SPR:F({
  wh:F({AT:F([0,0,1024,996]),F:F([0,0,998,368]),R:F([0,372,1024,134]),L:F([0,510,96,486]),Q:F([100,510,96,486]),T:F([F([200,510,46,73,3.781,11.869,4]),F([250,510,47,73,7.594,11.869,4]),F([301,510,47,73,19.031,11.869,4])])}),
  cc:F({AT:F([1028,0,589,1084]),F:F([0,0,589,451]),R:F([0,455,576,95]),L:F([0,554,88,530]),Q:F([92,554,88,530]),B:F([453,554,109,282]),T:F([F([184,554,67,40,1.531,13.562,0.9]),F([255,554,38,35,3.656,13.562,0.9]),F([297,554,27,60,7.469,13.688,1]),F([328,554,121,52,10.656,13.562,0.9])])}),
  en:F({AT:F([0,1088,768,955]),F:F([0,0,742,352]),R:F([0,356,768,130]),L:F([0,490,116,465]),Q:F([120,490,116,465]),T:F([F([240,490,52,117,1.624,11.874,4]),F([296,490,52,117,6.124,11.874,4]),F([352,490,52,117,14.574,11.874,4])])}),
  st:F({AT:F([772,1088,544,873]),F:F([0,0,518,326]),R:F([0,330,544,132]),L:F([0,466,111,407]),Q:F([115,466,111,407]),T:F([F([230,466,32,58,1.394,8.861,1]),F([266,466,80,38,5.335,10.250,5])])})}),
 SMALL:F({yd:F([1320,1088,685,186,-0.6,21.4,5.6]),car:F([0,2047,230,112,-0.4,7.2,3.3])}),
 // önálló tárgyak: [kép, bal szél (m), ennyivel hátrébb (m)] – hátulról előre
 THINGS:F([F(['car',196,40]),F(['yd',78,28])]),
 BRIDGE:17.7,                                          // a csőhíd kezdete az irányítóközpont méterében
 // a tetőtárgyak közül a mozgó részek helye: [x, mélység, magasság]
 PTS:F({wh:F([4,4,13.95,8,4,13.95]),en:F([2.45,4,15.6,6.95,4,15.6])}),
 // feliratok: szöveg, közép x, z, betűméret, legnagyobb szélesség (m), szín, éjjeli szín, félkövér
 TXT:F({cc:F([F(['IRÁNYÍTÓKÖZPONT',9.8,3.92,.54,9.8,'#f2efe4','#fff6d8',1]),F(['ДИСПЕТЧЕРСКАЯ',2.5,4.02,.27,3.6,'#bfe1ff','#ffe8b0',0])]),
  wh:F([F(['ALKATRÉSZRAKTÁR',6,9.76,.66,9.8,'#16120e','#fff6d8',1]),F(['СКЛАД ЗАПЧАСТЕЙ',6,9.22,.26,9.8,'#2a1606','#ffe0b0',0])]),
  st:F([F(['SZEMÉLYZETI ÉPÜLET',7.35,7.92,.46,9.7,'#f2efe4','#fff6d8',1]),F(['ÉTKEZŐ',11.4,3.98,.34,4.4,'#f0dcb0','#ffe2a8',1])]),
  en:F([F(['ENERGETIKAI KÖZPONT',3.9,9.2,.52,6,'#f6ecd8','#fff6d8',1]),F(['ЭНЕРГОБЛОК',3.9,8.55,.24,6,'#ffe0c8','#ffe0c8',0])]),
  yd:F([F(['МЕДВЕ',9.7,1.3,.5,4,'#f0e8dc','#c8ccd4',1]),F(['M.E.D.V.E.',16,1.3,.5,4,'#f0e8dc','#c8ccd4',1]),F(['СГ-3',12.1,3.9,.5,4,'#f0e8dc','#c8ccd4',1])]),
  car:F([F(['P',5.6,2.75,.44,.7,'#f6f6f2','#d8dce4',1])])}),
 FONT:'px "Zilla Slab",Georgia,serif',
 SHADOW:F({SX:-.85,SY:1.3,A:.36,C:'#2a1a0c'}),          // a nap iránya: 1 m magasság árnyéka ennyit esik balra és hátra
 LIT:.55                                               // ennél kisebb nappalnál égnek a lámpák
});
})(typeof window!=='undefined'?window:globalThis);
