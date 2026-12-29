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
 /* v8.21: a festett rétegképek nagyítása rétegenként (1 = 8 m-es csempe): nagyobb léptékben a kőzet szemcséje, padja látszik, és ritkábban ismétlődik */
 LAYER_K:[1.4,2,1.9,1.7,1.7,1.6,1.5,1.6,1.6,1,1.4],
 /* v8.21: lassú, foltos tónuseltérés a rétegek fölött (fekete, a zaj az átlátszatlansága), hogy a csempe ismétlődése ne látszódjon: a folt-csempe
    szélessége és magassága (m; nem a rétegcsempék többszöröse) és ereje */
 MACRO:{W:131,H:83,A:.42,PX:128},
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
 CAVE_TINT:{art:'#7a5638',fun:'#2f6a60',lake:'#2e5470',cry:'#5a3c86',ali:'#44525e',nuk:'#4a3226',wrk:'#4a3a2c',sak:'#6a5140',hell:'#9a3014'},
 CAVE_RIM_A:.16,
 // folyadékok: tó (víz), pokol-barlang (láva), külső mag (folyó fém) – közös zajtextúra (fx_noise)
 FLUID:{
  water:{top:.15,c0:'#3c8cbe',c1:'#081e32',hi:'#bee8ff',a0:.75,a1:.95,amp:2.5,speed:.06,scale:9,glow:0,mode:0},
  lava:{top:.45,c0:'#ffbe3c',c1:'#5a0a00',hi:'#fff0b4',a0:.95,a1:1,amp:3.5,speed:.025,scale:7,glow:.55,mode:0},
  core:{amp:5,speed:.012,scale:40,glow:.35,hi:'#ffd890',mode:1}
 },
  DT_MAX:.1,                          // egy képkocka legfeljebb ennyi időt léptet a shaderekben (háttérből visszatérve nincs ugrás)
 // a Pixi-kép beillesztési idejének mérése (Diagnosztika); v7.14: lassúság miatt nincs motorváltás – a Canvas2D játékmotor megszűnt
 SLOW_MS:8,                          // a beillesztés mozgóátlagának felső határa (ms; a 16,7 ms-os képkocka fele)
 SLOW_N:180,                         // ennyi képkocka után ad átlagot (≈3 s 60 FPS-en; az indulási tüskék nem számítanak)
 SLOW_K:.05,                         // a mozgóátlag súlya
 SLOW_CLAMP_MS:24,                   // egy képkocka mintája legfeljebb ennyi (ms) – egy 200 ms-os tüske alig mozdítja az átlagot
 SLOW_WARM:90,                       // textúra-csere, új kép betöltése, átméretezés után ennyi képkocka nem számít
});
})(typeof window!=='undefined'?window:globalThis);
