/* Drill Up – az izometrikus depó-dioráma PixiJS-rétegének adatai (v7.0, 7b kör).
   Vetítés: 2:1 izometria (26,565°), mint a Canvas2D depóban (js/hd2ddepot.js P()). A 10 saját kép @2x, 32 px/m (vízszintesen méterenként),
   az assets/gfx mappában; az előfeldolgozás módszere a docs/PixiJS_v7_MVP_grafikai_lista.md 7b részében.
   A dobozok [x, y, w, h] képpontban a kép bal felső sarkától; a talajlenyomatok méterben (a THEMEDATA.HDEP rendszerében).
   Egy sprite elhelyezése: a tartalom bal széle = a lenyomat legbaloldalibb vetülete, alja = a lenyomat legalsó vetülete (+ FOOT_PX). */
(function(W){
'use strict';
const F=Object.freeze;
W.GDDATA=F({
 DIR:'assets/gfx/',
 PPM:32,                       // a képek léptéke: vízszintesen ennyi képpont esik a vetítés egy méterére (s = 1 px/m-nél 1/PPM nagyítás)
 FILES:F({ground:'iso_ground.png',belt:'iso_belt.png',pile:'iso_pile.png',mach:'iso_mach.png',
  loco:'iso_loco.png',wagon:'iso_wagon.png',plant:'iso_plant.png',worker:'iso_worker.png',props:'iso_props.png',crate:'iso_crate.png',
  pine:'tree_pine.png',parts:'base_parts.png'}),
 REPEAT:F({belt:1}),
 // ---- talaj: iso_ground 4 cella (256²), cellánként GROUND_M méter; a területek a hd2ddepot ground() rajzáét követik ----
 GROUND_M:4,GROUND_PX:256,
 G_GRASS:0,G_DIRT:1,G_CONC:2,G_GRAVEL:3,
 BG_PAD:40,                    // a telken túli fű ennyi méterrel nyúlik túl minden irányban (a kamera széle)
 CONC:F([2,10,42,32]),         // betonudvar: x, y, szélesség, mélység (m)
 DIRT_X0:44,DIRT_X1_IN:0,/* v7.31: a telek széléig (mellékvágány) */      // földsáv: x-től a telek széle előtt ennyi méterig
 GRASS_TINT:0xe6ffff,BG_TINT:0xb6e0f9,// a fű a telken (HDEP.GRASS[0]) és a telken túl (HDEP.BG) – a csempe átlagából számolt szorzó
 PAD_TINT:0xb4b0a8,            // a gép placca a betonnál sötétebb (szorzó tint)
 RAIL_PAD:.5,RAIL_EXT:F([-60.5,60]),ROAD_TINT:0x5c5a56,/* v7.31: a bekötőút a telken túl (betoncsempe, aszfaltszürkére sötétítve) *//* v7.31: a kép teljes hosszán (GROUNDDATA.RAIL_Y) */// zúzottkő-ágy: a vágány két oldalán ennyivel szélesebb; y-ban a telken túl (eleje, vége)
 // a vágány a sütött területen kívül (a C2D rail() rajzát követi): talpfa-osztás, talpfa- és sínszélesség (m), a sín a tengelytől (a szélesség arányában)
 TIE_M:.9,TIE_W:.39,BAR_W:.16,BAR_OFF:.32,TRACK_PX:32,
 // ---- sütés (RenderTexture): a telek vetületének befoglalója, lépcsős léptékkel ----
 BAKE_PPM:F([8,12,16,24]),     // a sütés léptéke (képpont / m); a legkisebb, ami ≥ a kijelzett lépték
 BAKE_MAX:F([12,16,24]),       // a legnagyobb lépcső a minőség-szint (Gov.q 0..2) szerint (memória)
 BAKE_Y:F([-2,2]),             // a sütött terület y-ban a telken túl (eleje, vége, m)
 BAKE_ZTOP:17,                 // a sütött terület teteje (m): a daru tornya a forgóegységgel
 RELEASE_S:60,                 // a depó bezárása után ennyi mp-cel szabadulnak fel a képek és a sütés
 HOLD_MS:1500,                 // újranyitáskor legfeljebb ennyi ideig marad a vásznon a legutóbbi kép, amíg a képek újra betöltődnek
 // ---- sprite-ok ----
 FOOT_PX:2,                    // a tartalom alja ennyivel a lenyomat legalsó pontja alatt (a talp és a kerék a talajon)
 MACH:F([16,0,608,511]),       // iso_mach: tartalom
 MACH_K:.88,                   // a fúrógép a placc lenyomatához képest kisebb (az épületek és a vonat léptékéhez), a lenyomat közepére igazítva
 WHEEL_TINT:0xb4b0aa,          // a forgó kerekek a jármű-képek árnyalatához (szorzó)
 PLANT:F({hopper:F([64,42,192,276]),crusher:F([400,43,224,275]),drive:F([761,199,141,119])}),
 PILE:F([8,27,240,163]),PILE_R:3.6,// iso_pile: tartalom; a kép talpának sugara (m) a vetítésben
 CRATE:F({crates:F([4,16,120,110]),barrels:F([132,12,120,114])}),
 CRATE_AT:F([[18.6,14.6,2.3],[39.6,13.2,2.3]]),// ládarakás a műhely kapuja és az iroda mellett: x, y, lenyomat-szélesség (m)
 TREE:F([0,0,192,256]),TREE_H:6.4,// lombos fa: cella, magasság (m)
 PINE_H:7.2,                   // fenyő (tree_pine 256×512) magassága (m)
 LAMP:F([192,0,64,192]),LAMP_H:4.6,// lámpaoszlop: cella, magasság (m)
 WAGON:F([F([24,35,272,219]),F([344,38,272,216])]),// 0: acél garatos kocsi (piros és kék típus, szorzó tinttel), 1: fa
 WAGON_W:2.6,                  // a kocsi szélessége (m)
 WAG_WHEELS:F([.27,.42,.73,.42]),// a kocsi két tengelye: [a hossz arányában, sugár (m)]
 WAG_TINT:F([0xffffff,0xf0c8bc,0xc4d4ec]),// kocsitípus 0 fa, 1 piros, 2 kék (szorzó, ≥ 0xc0 csatornánként: nem sötétít el)
 // mozdonyok a LOCOT sorrendjében: a 8 cella 512×384, a tartalom doboza a cellán belül; null = nincs kép (C2D rajzolja)
 LOCO_CELL:F([512,384]),
 LOCO:F([F([86,83,339,299]),F([41,11,429,371]),F([22,2,467,380]),F([73,90,365,292]),F([38,36,435,346]),F([45,38,422,344]),F([22,66,467,316]),F([32,4,448,378])]),
 LOCO_W:3,                     // a mozdony szélessége (m)
 // forgó kerekek a mozdony +x oldalán (base_parts.wheel, a y–z síkba nyírva): [a hossz arányában, sugár (m)]; üres = nincs
 WHEELS:F([F([.3,.55,.48,.55,.66,.55]),F([.36,.7,.5,.7,.64,.7]),F([.34,.75,.49,.75,.64,.75]),F([.2,.45,.33,.45,.68,.45,.81,.45]),
  F([.16,.45,.29,.45,.71,.45,.84,.45]),F([.18,.5,.32,.5,.68,.5,.82,.5]),F([.17,.45,.3,.45,.7,.45,.83,.45]),F([])]),
 WHEEL_X:.08,                  // a kerék síkja a mozdony oldalán belül (m)
 // munkások: iso_worker 8 × 2 cella (64×128), talppont (32,120); 0. sor felénk (balra-le), 1. sor tőlünk (jobbra-fel), a másik két átló tükrözve
 WK_CELL:F([64,128]),WK_FOOT:F([32,120]),WK_H:1.9,WK_PX:64,WK_FR:8,WK_FPS:9,
 WK_SH_A:.26,WK_SH_K:.55,WK_SH_SKEW:-1.1,// vetett árnyék: átlátszóság, a hossz a figura magasságához, ferdeség (rad; a fény balról-felülről)
 // fények
 LAMP_GAIN:1.3,                // éjjel a lámpaoszlop-sprite (festett, nem világító lámpatest) fényét ennyivel erősebbre vesszük a C2D-s szinthez
 LAMP_HEAD:F([3.7,.9,.45]),    // a lámpatest saját derengése: magasság (m), sugár (m), erősség
  });
})(typeof window!=='undefined'?window:globalThis);
