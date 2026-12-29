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
 /* v8.20: a páncélhüvely (render/jacket.js, számítás: core/gfx/jacket.js, kép: tools/machskin.py jacket()). Gép-méter a hajótest rendszerében.
    Fúrás közben három, egymásra csúszó hüvely zárja körbe a gépet: a far és a közép az S0 gyűrűtől indul hátra, illetve előre, az orr az S1 gyűrűtől előre. */
 JKT:{X0:-14.45,X1:-1.62,R:2.16,PPM:96,  // a hüvely két vége, a kép fél magassága, a kép felbontása (képpont/m)
  S0:-10.2,S1:-4.35,                     // a két gyűrű
  T:[[0,.5],[.12,.72],[.6,1]],           // a far, a közép és az orr mozgása a zárás (0…1) arányában
  LAM:[12.93,.8,1.94,6],                 // a csukló egy lamellája a képen: a kezdete a bal széltől, szélesség, fél magasság (m); a legyező lamelláinak száma
  /* v8.22 (tulajdonosi döntés: a páncél ne takarja el a gépet): nyílások a három hüvelyen – [bal, jobb, fél magasság] a hüvely saját helyén (m);
     alattuk zárva is a valódi gép látszik. WIN_R a sarok sugara, WIN_F a perem szélessége, WIN_SH a perem árnyéka a gépen (m) */
  WIN:[[-13.5,-10.46,1.36],[-9.96,-6,1.42],[-4.02,-2.16,1.5]],WIN_R:.26,WIN_F:.09,WIN_SH:.34,
  LIP:.09,                               // a csúszó él fél szélessége
  NECK:[-2.1,-1.66,1.5],                 // a fúrófej löketkor kilátszó nyaka: két vége (a második a lökettel együtt mozog), fél magassága
  LAMP_X:-1.79,                          // a két résfény helye a zárt orrgyűrűn
  PAD:{IN:.14,U:.2,CLIP:2,A:[-4.62,-2.28],LID:.07},// fékpofa: behúzva ennyivel beljebb ül; a fék ekkora állásánál (0…1) van teljesen kint; a hüvely széle; a rés két vége; a toló fedél vastagsága
  VENT:[-9.77,-1.9],FLUE:[-14.5,-.5],    // zárt páncélnál itt fúj ki a gáz és a kabin levegője; a motor füstje
  DOOR:.9,SNAP_M:60},                    // a hüvelyek csak ennyire zárt aknaajtónál indulnak; ennél mélyebben betöltött játékban azonnal zárva
 /* szintfény a képeken (a data/lvcol.js add színével): alap és lüktetés 0…1; ahol 0, ott nincs hozzáadott fény */
 GLOW:[0,0,0,0,0,0,.03,.1,.17,.24],PULSE:[0,0,0,0,0,0,0,.06,.1,.14],PULSE_HZ:.22,
 /* a C2D rátétek (ajtó, árboc, csiga, burkolat) színezése a szint fémjére a réz helyett (js/hd2dmach.js grade): szín, fátyol, erősségek */
 GRADE:[['#a85a2c','#d8a884',.45,.3],['#8a6a50','#c8b09a',.4,.3],['#7c7068','#cfc4b8',.4,.3],['#8a949e','#d4dce4',.5,.2],['#5c82ae','#c0d8f0',.4,.25],['#50555e','#aeb6c2',.4,.3],['#5a6068','#c8d4de',.35,.25],['#3e4854','#a0b4c2',.35,.3],['#38424e','#94a8b8',.35,.3],['#5c4c54','#dccac2',.25,.2]],
 // izzó udvar a gép körül (a pajzs fénye: a 8. szinten halvány, a 9.-en erős, a 10.-en izzó): szín (r,g,b), erősség; csak a hozzá tartozó páncélszinten
 AURA:[null,null,null,null,null,null,null,['37,214,240',.28],['37,224,255',.55],['255,90,16',.62]],
 AURA_PX:14,AURA_M:.75,       // az udvar képe: képpont/m, a ragyogás szélessége (m)
 // a motor fénye (r,g,b; erősség) az adott páncélszinten a motor saját színe helyett
 ENGINE:[null,null,null,null,null,null,null,null,null,['255,110,30',.45]],
 // a forró, izzó rétegekben az udvar halványul, hogy a gép körvonala tiszta maradjon: kezdet, vég (m), a maradék aránya
 HOT_M:[2.6e6,4.6e6],HOT_K:.35
});
})(typeof window!=='undefined'?window:globalThis);
