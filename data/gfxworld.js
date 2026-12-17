/* Drill Up – a PixiJS föld alatti réteg (3–4. lépés) állandói: textúrák, léptékek, folyadék-shaderek, készletméretek.
   Csak adat, fagyasztva. A betöltő: js/gfxtex.js (GTX), a rajz: js/gfxworld.js (GW), a shader: js/gfxfluid.js (GFL). */
(function(W){
'use strict';
const deep=o=>{Object.values(o).forEach(v=>{if(v&&typeof v==='object')deep(v)});return Object.freeze(o)};
W.GWDATA=deep({
 DIR:'assets/gfx/',                  // ide kerülnek a végleges @2x PNG-k; ha egy fájl megvan, a helyettesítő helyett az töltődik be
 PPM:64,                             // a végleges képek léptéke: 64 képpont / méter (@2x)
 // a 3–4. lépés képei (docs/PixiJS_v7_MVP_grafikai_lista.md 9–23.)
 LAYER_FILES:['layer_00_talaj.png','layer_01_uledek.png','layer_02_uledekes_kozet.png','layer_03_granit.png','layer_04_bazalt.png',
  'layer_05_peridotit.png','layer_06_ringwoodit.png','layer_07_bridgmanit.png','layer_08_d2.png','layer_09_kulso_mag.png','layer_10_belso_mag.png'],
 FILES:{wall:'wall_cut.png',cave:'cave_rock.png',vein:'vein_ore.png',noise:'fx_noise.png'},
 // helyettesítő (procedurális) képek mérete képpontban – kettő hatványa, csempézhető
 PH:{wall:[128,256],cave:[256,256],vein:[128,128],noise:[256,256]},
 PH_SEED:7919,
 CORE_LI:9,                          // a külső mag rétege (folyó fém shaderrel)
 // vágott járatfal-sáv a járat két oldalán (világ-képpontban, K = 10 px/m mellett; a járat fél szélessége 22)
 TUN_HALF:22, WALL_IN:4, WALL_W:7, WALL_A:.85, WALL_DARK:.62,
 WALL_HALF:true,                     // a wall_cut.png a teljes kőoszlop: a sáv a jobb felét használja (közép -> szakadozott külső perem)
 TUN_MAX:48,                         // egyszerre látható járatszakaszok legfeljebb (sávkészlet: 2 / szakasz)
 // ércerek a világban (core/terrain/veins.js szakaszai)
 VEIN_MAX:64, VEIN_A:[.35,.9],       // átlátszóság a fokozat (g) szerint
 VEIN_TINT:['#ffd24a','#e8915a','#bcd8ff','#62e6a8'],
 // barlangok (js/caves.js alakja és fajtái)
 CAVE_MAX:12, CAVE_N:28, CAVE_HALO:1.06, CAVE_HALO_A:.35, CAVE_MS:250,
 CAVE_TINT:{art:'#7a5638',fun:'#2f6a60',lake:'#2e5470',cry:'#5a3c86',ali:'#44525e',hell:'#9a3014'},
 CAVE_RIM_A:.16,
 // folyadékok: tó (víz), pokol-barlang (láva), külső mag (folyó fém) – közös zajtextúra (fx_noise)
 FLUID:{
  water:{top:.15,c0:'#3c8cbe',c1:'#081e32',hi:'#bee8ff',a0:.75,a1:.95,amp:2.5,speed:.06,scale:9,glow:0,mode:0},
  lava:{top:.45,c0:'#ffbe3c',c1:'#5a0a00',hi:'#fff0b4',a0:.95,a1:1,amp:3.5,speed:.025,scale:7,glow:.55,mode:0},
  core:{amp:5,speed:.012,scale:40,glow:.35,hi:'#ffd890',mode:1}
 },
 CALM_RATE:0,                        // Nyugodt kép: a shaderek ideje áll (0) – nincs hullámzás és lüktetés
 DT_MAX:.1,                          // egy képkocka legfeljebb ennyi időt léptet a shaderekben (háttérből visszatérve nincs ugrás)
 // önvédelem: ha a WebGL->Canvas2D beillesztés tartósan lassú (szoftveres 2D vászon, CPU-s visszaolvasás), visszaváltás Canvas2D-re
 SLOW_MS:8,                          // a beillesztés mozgóátlagának felső határa (ms; a 16,7 ms-os képkocka fele)
 SLOW_N:180,                         // ennyi képkocka után dönt (≈3 s 60 FPS-en; az indulási tüskék nem számítanak)
 SLOW_K:.05,                         // a mozgóátlag súlya
 // hiszterézis (5. lépés): egy rövid GC- vagy betöltési akadás ne kapcsolja vissza a játékot Canvas2D-re
 SLOW_CLAMP_MS:24,                   // egy képkocka mintája legfeljebb ennyi (ms) – egy 200 ms-os tüske alig mozdítja az átlagot
 SLOW_WARM:90,                       // textúra-csere, új kép betöltése, átméretezés után ennyi képkocka nem számít
 SLOW_HOLD:240,                      // ennyi egymást követő képkockán kell az átlagnak a határ fölött lennie (≈4 s)
 SLOW_LO:.75,                        // a tartási számláló csak a határ 75%-a alatt nullázódik (sáv: nem villog a döntés)
 // v7.04 automatikus motorválasztás a teljes képkockaidő alapján (js/gfxauto.js): a beillesztés ideje valódi GPU-n nem mutatja a
 // képkocka végi várakozást, ezért játék közben a Pixi- és a Canvas2D-képkockák idejét össze is mérjük (a Pixi közben életben marad)
 FT_N:60,                            // egy mérési ablak ennyi világ-képkocka (v7.05: 120 -> 60, hogy egy zuhanáson belül is döntsön)
 FT_FPS:60,                          // v7.05: a cél képfrissítés (a 30 fps-es automatikus tartalék NEM emeli a küszöböt; csak a kézi 30 fps)
 FT_TRIG:1.2,                        // gyanús: a Pixi-ablak átlaga a célperiódus (1000/FT_FPS, kézi 30 fps-nél 33,3 ms) 1,2-szerese fölött
 FT_HOLD:2,                          // ennyi egymást követő gyanús ablak után indul az összevető mérés
 FT_WARM:60,                         // az indulás / visszatérés utáni képkockák nem számítanak (textúra-feltöltés, sütés)
 FT_PWARM:30,                        // az összevető (Canvas2D) mérés eleje nem számít (a C2D csempék első elkészítése)
 FT_GAIN:.8,                         // Canvas2D-re vált, ha annak átlaga legfeljebb a Pixi-átlag 80%-a (legalább 20% nyereség)
 FT_CLAMP_MS:100,                    // egy minta legfeljebb ennyi (egy óriás tüske nem dönt)
 FT_GAP_MS:250,                      // ennél hosszabb szünet (menü, háttér, depó) nem minta, csak újrakezdi az időzítést
 FT_COOL:1800,                       // sikertelen (nem gyorsabb) összevetés után ennyi világ-képkockáig nincs újabb
 FT_TRIES:2,                         // egy indításon belül legfeljebb ennyi összevetés
 FT_PMAX:900                         // v7.05: az összevető mérés legfeljebb ennyi világ-képkockáig vár ugyanarra a helyzetre (zuhanás / egyéb), utána megszakad
});
})(typeof window!=='undefined'?window:globalThis);
