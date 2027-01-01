/* DrillBear v8.28 – a bázis homokos udvara a távlattal: méretek, képek, tárgyak helye. Csak adat, fagyasztva.
   Képletek: core/gfx/yard.js (YRDC); rajz: render/yard.js (SYARD); a képeket a tools/yard/ref.py készíti a tulajdonos mintaképéből (a H, D, TILE, ZT, STRIP számai azonosak).
   Távlat: a szem H magasan, D távol van a gépek síkjától; ami y méterrel hátrébb áll, az a képen z = H·y/(D+y) magasan, D/(D+y) méretben látszik. */
(function(W){
'use strict';
const F=Object.freeze;
W.YARDDATA=F({H:17,D:70,
 TILE:48,ZT:11.2,GW:1536,TW:128,GH:352,TM:4,LAP:.12,   // homokcsempe: szélesség (m), felső széle a képen (m), képméret (a csempe, a vágánycsík, a magasság képpontban), a vágánycsík szélessége (m), átfedés (m)
 STRIP:F({Z0:-1.3,Z1:1.45,H:88}),                       // az elülső csík: alja, teteje (m), képsorai a homokcsempe alatt (keresztben futó sín, kövek, perem)
 FM:300,FZ:5/.22,FF:.22,FB:15.6,FP:.09,                            // gyársor: egy periódus (m), a kép alsó széle ennyivel van a talaja alatt (m), méretaránya, a talaja ilyen magasan van a képen (m), ennyire mozdul a kamerával
 // a láthatóság: a kamera helye szerint [kezd, teljes, teljes vége, vége] (m)
 ZONE:F([-1400,-1375,1375,1400]),                     // v8.33: a teljes pálya (a széle ±1150 m)
 SLICE:F({N:6,D_MIN:.03,E0:.5,FILL:11.8,CROP:30}),       // domboldal: egy homokcsempe ennyi szeletben követi a terepet; legkisebb függőleges méret; ennél magasabban álló kamera mellett az épületek nem rajzolódnak (m); a távoli kitöltés teteje (m); a gyársor képének áttűnő alsó sorai (képpont)
 VOLC:9.6,                                              // a vulkán sziluettjének talpa ennyivel a talajvonal fölött van (m)
 NIGHT:'#727885',NIGHT_FAR:'#2c2e38',DEEP:F([.38,3.2]),CAST:'#8d949b',DQ:15,CQ:5,             // éjszakai és borult árnyalat (szorzó szín), napszak- és borultság-lépcsők
 LIGHT:F({DARK:.35,HALO:.3,GLOW:.45,CONE:.45}),                   // éjjel az udvaron a sötétítő réteg, a lámpák fénypárája és a fényszóró kúpja ennyivel szorzódik (a képek már éjszakai színűek)
 // eső és hó nyoma (render/yardwx.js): lépcsők száma, a borultság mellé jövő sötétítés (nedves), a hó színe, a takaró ereje (homok, elülső csík), a homokperem a csíkon belül, sapka (képpont a 22 képpont/m-es lapon), tócsák
 WX:F({WET_N:2,SNOW_N:3,WET:'#d6d6da',SNOW_C:'#dfe6ee',SAND:F([.80,.74]),LIP:.93,ROOF:.86,CAP:5,CAP_A:.95,FAR:.55,
  POOLS:9,PZ:F([-.75,1.7]),FLAT:.13,WET_C:'#3a2f24',POOL_C:'#aab6c4',DRIFTS:26,DRIFT_D:'#9fb0c4',DRIFT_L:'#ffffff',UP:1/12,DN:1/150}),
 K_MAX:3.5,GAP:2,/* egy meglévő lap legfeljebb ennyi képkockánként sül újra */PRE_M:160,/* fölfelé haladva ettől a mélységtől készülnek előre (m) */K_TOL:.08,                                   // a sütés legnagyobb képpontsűrűsége, ennyi eltérésnél sül újra
 TRACKS:F([-262,-207,-152,-105,-62,17,50,88,133,171,203,254,305,352]),              // a hátrafutó vágányok helye (m)
 // a tárgyak a lapon: x, y, szélesség, magasság (képpont), bal szél, szélesség, magasság (m); a talaj a kép aljától 1 m-re
 GND:1,
 SPR:F({tower:F([0,0,182,494,-7,14,38]),stack:F([186,0,280,235,-6.5,13,10.91]),cont:F([470,0,520,220,-12,26,11]),hall:F([0,498,495,218,-16,33,14.53]),flat:F([0,720,535,210,0,12.62,4.95]),trail:F([539,720,374,110,-8,17,5]),crate:F([0,934,340,100,-8,17,5]),fence:F([344,934,629,74,-20.5,41,4.82]),pipe:F([0,1038,260,68,-6,13,3.4])}),
 // v8.35: villanyvezeték a pálya mögött: az első oszlop helye, darab, oszlopköz (m), ennyivel hátrébb (m); a vezeték képe a lapon [x, y, szélesség, magasság], a legalsó és a legfelső pont magassága, a kar hossza (m); lejtőn a talp fél szélessége (m)
 LINE:F({X0:-970,N:21,D:95,Y:112,S:F([0,1110,1024,165]),Z0:20.2,Z1:37.2,ARM:4.6,FOOT:3.6}),
 /* v8.61: a bázis építményei és a vonat ennyivel állnak a gép vonala mögött (render/yardback.js YBK): a gép sínje szabad; RAIL: a vonat vágányának két vége (m),
    RAIL_DN: ennyivel van a sín teteje lejjebb a festett képnél (a kerekek alja 0,22 m); SIGN: a DEPÓ tábla üres képe a kapu lapján (képpont), szélessége, magassága a talajtól, eltolása (m) */
 BACK:F({Y:9,RAIL:F([204,900]),RAIL_DN:.28,SIGN:F({SRC:F([258,33,216,32]),W:10,Z:8.2,DX:0})}),
 // [tárgy, hely (m), ennyivel hátrébb (m), 1: rajta a DEPÓ tábla] – hátulról előre; ami közelebb van BACK.Y-nál, a gép elé lógna
 // v8.33: a bázison kívüli tárgyak, hátulról előre; a lejtőn csak keskeny oszlop áll
 FAR_PROPS:F([F(['hall',-330,126]),F(['hall',-180,126]),  F(['stack',-290,108]),F(['stack',-140,108]),F(['cont',-222,104]),F(['hall',318,104]),F(['stack',378,100]),F(['fence',-300,88]),F(['fence',-170,86]),F(['trail',-118,76]),F(['cont',300,74]),F(['fence',345,70]),F(['cont',-252,50]),F(['pipe',-196,34]),F(['pipe',290,30]),F(['crate',-128,28]),F(['crate',336,24]),F(['trail',-276,20]),F(['flat',312,13]),F(['crate',-228,12]),F(['pipe',-160,11])]),
 PROPS:F([F(['hall',228,128]),F(['hall',-92,124]),F(['fence',109,119]),F(['fence',-14,118]),F(['cont',214,112]),F(['stack',119.5,108]),F(['stack',14,104]),F(['cont',-66,100]),
  F(['hall',-46,84]),F(['trail',214,80]),F(['hall',240,70,1]),F(['cont',-158,52]),F(['cont',222,46]),F(['pipe',62,34]),F(['crate',97,30]),F(['pipe',214,26]),
  F(['stack',248,21]),F(['crate',-18,20]),F(['pipe',236,19]),F(['cont',219,17]),F(['flat',157.3,13]),F(['flat',82,13]),F(['pipe',176,13])])
});
})(typeof window!=='undefined'?window:globalThis);
