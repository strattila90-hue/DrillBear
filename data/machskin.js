/* DrillUp – v8.03: a gép szintenkénti anyagképei a játékban (test, zárt burkolat, forgó fej). Képek: tools/machskin.py -> assets/skin/.
   Az anyagok sora a data/lvcol.js MAT-é. Csak adat, befagyasztva. */
(function(W){
'use strict';
const F=o=>{for(const k in o)if(o[k]&&typeof o[k]==='object')F(o[k]);return Object.freeze(o)};
W.MSKDATA=F({
 DIR:'assets/skin/',
 // van-e képe a szintnek (0…9)
 HAS:[1,1,1,1,1,1,1,1,1,1],
 // a részek képei: b test, z páncélhüvely (páncélszint); h fej-képkockák, c a fej átlaga, f kiterített palást (fúrófej-szint)
 HULL:['b','z'],HEAD:['h','c','f'],
 KEEP:3,                      // ennyi szint képei maradnak a tárban részenként (váltásnál a legrégebbi felszabadul)
 /* v8.55: a páncélhüvely (render/jacket.js, medve/js/jacket.js; számítás: core/gfx/jacket.js; kép: tools/machskin.py jacket(); terv: docs/TERV_huvely.md).
    Gép-méter a hajótest rendszerében, x az orr felé nő. Három álló tokból íves tetőszeletek csúsznak ki, egymásból; oldalt végig nyitott, alul a zárt aknaajtók védenek. */
 JKT:{X0:-14.45,X1:-1.62,R:2.16,PPM:96,  // a páncél két vége, a kép fél magassága, a kép felbontása (képpont/m)
  S0:-10.2,                              // itt ér össze a far- és a középső hüvely (a zárógyűrű helye)
  // a három hüvely: az álló vég, a mozgás iránya, a szeletek száma, egy szelet útja és hossza (far, középső, orr)
  SL:[{FIX:-13.5,DIR:1,N:4,STEP:.825,LEN:.905},{FIX:-6.64,DIR:-1,N:4,STEP:.89,LEN:.97},{FIX:-3.63,DIR:1,N:3,STEP:.67,LEN:.72}],
  T:[[0,1],[0,1],[0,1]],                 // a három hüvely mozgása a zárás (0…1) arányában
  MOVE_S:2.4,                            // a csúszás ideje (s)
  TOK:[[-14.45,-13.5],[-6.68,-5.75],[-4.35,-3.6]], // a tokok: far (teljes gyűrű), nyak és orr (csak a tetőn)
  COL:[-5.75,-4.35],NOSE:[-1.86,-1.62],  // a mindig a helyén álló gallér és orrgyűrű
  LOCK:[-.26,.1],                        // a zárógyűrű a farhüvely élén: ennyivel mögötte kezdődik, ennyivel előtte ér véget
  ANG:43,EDGE:1.47,                      // a tető széle: szög a vízszintestől (fok), magasság a tengelytől (m)
  RAIL:.12,                              // a vezetősín szélessége (m)
  LAM:[12.93,.8,1.94,6],                 // a csukló egy lamellája a képen: a kezdete a bal széltől, szélesség, fél magasság (m); a legyező lamelláinak száma
  WIN:[[-13.5,-5.75,-1.47,1.86],[-4.35,-1.86,-1.47,1.86]], // a nyitott oldalak [bal, jobb, felső, alsó] (m): zárva is a valódi gép látszik
  NECK:[-2.1,-1.66,1.5],                 // a fúrófej löketkor kilátszó nyaka: két vége (a második a lökettel együtt mozog), fél magassága
  PAD:{IN:.27,U:.2,CLIP:[2,1.82],A:[-4.62,-2.28],LID:.07},// fékpofa: behúzva ennyivel beljebb ül; a fék ekkora állásánál (0…1) van teljesen kint; a páncél széle fent, lent; a rés két vége; a toló fedél vastagsága
  VENT:[-9.77,-1.9],FLUE:[-14.5,-.5],    // zárt páncélnál itt fúj ki a gáz és a kabin levegője; a motor füstje
  DOOR:.9,SNAP_M:60},                    // a hüvelyek csak ennyire zárt aknaajtónál indulnak; ennél mélyebben betöltött játékban azonnal zárva
 /* szintfény a képeken (a data/lvcol.js add színével): alap és lüktetés 0…1; ahol 0, ott nincs hozzáadott fény */
 GLOW:[0,0,0,0,0,0,.03,.1,.17,.24],PULSE:[0,0,0,0,0,0,0,.06,.1,.14],PULSE_HZ:.22,
 /* a C2D rátétek (ajtó, árboc, csiga, burkolat) színezése a szint fémjére a réz helyett (js/hd2dmach.js grade): szín, fátyol, erősségek */
 GRADE:[['#594338','#776b61',.5,.3],['#5b4f47','#827a71',.45,.3],['#5b5753','#908c86',.45,.3],['#72787e','#a3a8ae',.5,.2],['#4f667e','#93a1af',.45,.25],['#42454b','#858a91',.45,.3],['#4b4f55','#979ea4',.4,.25],['#363e46','#7e8b94',.4,.3],['#313941','#76828b',.4,.3],['#4c4246','#a49894',.3,.2]],
 // izzó udvar a gép körül (a pajzs fénye: a 8. szinten halvány, a 9.-en erős, a 10.-en izzó): szín (r,g,b), erősség; csak a hozzá tartozó páncélszinten
 AURA:[null,null,null,null,null,null,null,['37,214,240',.28],['37,224,255',.55],['255,90,16',.62]],
 AURA_PX:14,AURA_M:.75,       // az udvar képe: képpont/m, a ragyogás szélessége (m)
 // a motor fénye (r,g,b; erősség) az adott páncélszinten a motor saját színe helyett
 ENGINE:[null,null,null,null,null,null,null,null,null,['255,110,30',.45]],
 // a forró, izzó rétegekben az udvar halványul, hogy a gép körvonala tiszta maradjon: kezdet, vég (m), a maradék aránya
 HOT_M:[2.6e6,4.6e6],HOT_K:.35
});
})(typeof window!=='undefined'?window:globalThis);
