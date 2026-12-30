/* DrillBear v8.25 – a bázis homokos udvara a távlattal: méretek, képek, tárgyak helye. Csak adat, fagyasztva.
   Képletek: core/gfx/yard.js (YRDC); rajz: render/yard.js (SYARD); a képeket a tools/yard/yard.py készíti (a H, D, TILE, ZT, FM, FZ, SPR számai azonosak).
   Távlat: a szem H magasan, D távol van a gépek síkjától; ami y méterrel hátrébb áll, az a képen z = H·y/(D+y) magasan, D/(D+y) méretben látszik. */
(function(W){
'use strict';
const F=Object.freeze;
W.YARDDATA=F({H:17,D:70,
 TILE:48,ZT:11.2,GW:1536,TW:128,GH:352,TM:4,LAP:.12,   // homokcsempe: szélesség (m), felső széle a képen (m), képméret (a csempe, a vágánycsík, a magasság képpontban), a vágánycsík szélessége (m), átfedés (m)
 EDGE:F({D:.95,CELL:.4,MIN:.55,LIP:.12,DARK:.62}),     // a kiálló homokperem a vágott falon: legnagyobb mélysége, a csipkézés lépése (m), a legkisebb mélység aránya, a világos él (m), az alja sötétítése
 FM:300,FZ:9,FF:.22,FB:11.7,                            // gyársor: egy periódus (m), a kép alsó széle ennyivel van a talaja alatt (m), méretaránya, a talaja ilyen magasan van a képen (m)
 // a láthatóság: a kamera helye szerint áttűnik a rétbe [kezd, teljes, teljes vége, vége] (m); a jobb szélen a domb előtt (HILL) és HILL_PAD-del korábban ér véget
 ZONE:F([-95,-70,250,285]),FADE:25,HILL_X:330,HILL_PAD:4,
 NIGHT:'#46526e',CAST:'#8d949b',DQ:15,CQ:5,             // éjszakai és borult árnyalat (szorzó szín), napszak- és borultság-lépcsők
 K_MAX:3.5,K_TOL:.08,                                   // a sütés legnagyobb képpontsűrűsége, ennyi eltérésnél sül újra
 TRACKS:F([-62,17,50,88,133,171,203,254]),              // a hátrafutó vágányok helye (m)
 // a tárgyak a lapon: x, y, szélesség, magasság (képpont), bal szél, szélesség, magasság (m); a talaj a kép aljától 1 m-re
 GND:1,
 SPR:F({tower:F([0,0,182,494,-7,14,38]),cont:F([186,0,520,220,-12,26,11]),hall:F([0,498,495,218,-16,33,14.5]),trail:F([499,498,374,110,-8,17,5]),crate:F([0,720,340,100,-8,17,5]),pipe:F([344,720,260,68,-6,13,3.4])}),
 // [tárgy, hely (m), ennyivel hátrébb (m)] – hátulról előre
 PROPS:F([F(['hall',140,62]),F(['tower',95,54]),F(['hall',208,50]),F(['cont',133,50]),F(['hall',34,46]),F(['tower',-8,44]),F(['hall',-44,40]),F(['tower',196,40]),F(['hall',228,39]),F(['tower',262,38]),
  F(['cont',204,34]),F(['trail',46,30]),F(['cont',6,28]),F(['trail',205,27]),F(['cont',-78,26]),F(['cont',236,25]),F(['cont',44,22]),F(['trail',-38,20]),
  F(['pipe',38,17]),F(['pipe',150,14]),F(['crate',-17,13]),F(['crate',100,12]),F(['pipe',240,12]),F(['crate',184,10]),F(['pipe',4,9])])
});
})(typeof window!=='undefined'?window:globalThis);
