/* data/gfxmach.js – a PixiJS fúrógép (5. lépés) állandói. CLAUDE.md 2.1 data/: csak adat, befagyasztva.
   A gép rendszere méterben (a mach() koordinátái): x előre (+, a fej felé), y lefelé. A test keretét a TBM-lift (TBM.L) nélkül adjuk
   meg („hajótest-rendszer”), a futómű a gép saját rendszerében marad – ugyanúgy, mint a Canvas2D rajzban (index.html mach()).
   A 9 végleges kép @2x, 64 px/m (assets/gfx). A geometria a Dioráma C2D rajzából (js/vart.js, js/tracks.js, data/theme.js) van mérve. */
(function(W){
'use strict';
const F=o=>{for(const k in o)if(o[k]&&typeof o[k]==='object')F(o[k]);return Object.freeze(o)};
W.GMDATA=F({
 DIR:'assets/gfx/',
 PPM:64,                     // a végleges képek felbontása, képpont/méter
 // a 9 végleges kép (mind kell az aktiváláshoz – addig a gép a régi Canvas2D rajz marad)
 FILES:{body:'mach_body.png',trim:'mach_trim.png',dirt:'mach_dirt.png',link:'track_link.png',
  road:'wheel_road.png',sprk:'wheel_sprocket.png',cone:'head_cone.png',flute:'head_flutes.png',spin:'head_spin.webp'},
 REPEAT:{link:true,flute:true},// csempézett (UV-görgetett) képek
 // képméretek (a helyettesítők is ekkorák; a teszt ezeket ellenőrzi a PNG-fejlécben)
 PH:{body:[1168,288],trim:[1168,288],dirt:[1168,288],link:[64,64],road:[80,80],sprk:[96,96],cone:[250,430],flute:[256,256],spin:[1250,1720]},
 PH_SEED:4242,
 // test, díszítés, kosz: a kép bal felső sarka a hajótest-rendszerben (m)
 BODY_X0:-14.6,BODY_Y0:-2.15,
 // páncélszintenkénti színezés (S.u.h 0..9): a Pixi a tint-et SZORZÓKÉNT alkalmazza -> fehér + 12% a szint színe (js/lvskin.js LVS.col);
 // a kép már a végleges sötét acél, ezért nem sötétítünk tovább (a korábbi sötét tint okozta a "sötét fátylat")
 BODY_TINT:[0xf3e9e4,0xf1eeec,0xf8f4e9,0xf6f7f8,0xf3f6f9,0xe9eaeb,0xf7fdfe,0xe6e7e8,0xf6efff,0xffefe4],
 DIRT_MAX:.9,                // a kosz-réteg (szürke, szorzó keverés; fehér = tiszta) erőssége teljesen sáros gépen (HMUD.v = 1)
 OUTL_TINT:0x0b0d10,         // a sötét körvonal (mint a C2D OUTL)
 OUTL_DIRS:4,                // átlós eltolások száma
 // lánctalp (js/vart.js track: r, cyT, láncszem-osztás; data/theme.js SUSPV)
 TRK_R:.45,TRK_CY:1.55,
 LINK_M:.868,                // egy csempe (2 láncszem) hossza a lánc mentén, m (2 × 0,434)
 LINK_TINT:0xd9b48c,          // lánctagok: enyhe bronz-réz szorzó (a Canvas2D réz-lánc árnyalata; szorzó, ezért világos)
 WHEEL_TINT:0xeee0cf,         // futó-, hajtó- és feszítőkerék: halványabb meleg réz, hogy a lánccal egy anyagnak hasson
 LINK_H_M:.868,              // a csempe magassága, m (a lánc sávja a csempe közepén)
 TRK_SEG:72,                 // a lánc hurokjának pontjai forgóvázanként
 TRK_SAG:.04,                // a felső szakasz belógása, m
 ROAD_PIV:[40,40.1],ROAD_R_PX:34.36,// futógörgő: a kerék közepe és sugara a képen
 ROAD_R_M:.34,                     // futógörgő sugara (a tényleges: data/undercarriage.js U[].r)
 SPRK_PIV:[48,48.2],SPRK_R_PX:46, // hajtókerék: közép, fogcsúcs-sugár a képen
 SPRK_R_M:.54,SPRK_ROT_M:.45,     // hajtókerék sugara, forgás: trk / 0,45 rad
 IDLER_R_M:.45,IDLER_ROT_M:.46,   // vezetőkerék (elöl): a lánc ívének sugara; forgás: trk / 0,46 rad
 // fej (js/vart.js head doboz; a löket a gép x tengelyén tolja)
 HEAD_X0:-1.84,HEAD_Y0:-2.24,HEAD_W:250/96,HEAD_H:430/96,
 // v8.02: előre sütött képkockák (tools/head3d.py, 96 px/m): NB penge körben, egy pengeosztásnyi forgás N kockában, a lapon COLS oszlopban
 SPIN_N:20,SPIN_COLS:5,SPIN_NB:6,SPIN_W:250,SPIN_H:430,
 SPIN_BLUR_A:0,              // nagy fordulaton a kockák átlagának átlátszatlansága × SPIN.blur; v8.07: 0 – az átlagkép sima kúppá mosta a domború fejet (kevés képkockánál mindig), a pengék mindig élesen látszanak
 // fúrófej-szintenkénti színezés (S.u.f 0..9): fehér + 30% a szint színe
 HEAD_TINT:[0xe1c9bd,0xdcd6cf,0xeee3c9,0xeaecee,0xe2eaf1,0xc9cacd,0xebfafc,0xc1c2c4,0xe7d8ff,0xffd7ba],
 // izzás: a vágóél hőmérséklete (S.gm.ct, °C) az ironbow skálán (data/bridge.js IRON), erőssége a hő (0..1)
 GLOW_LO_C:150,GLOW_HI_C:1100,GLOW_MIN:.02,GLOW_E0:.2,GLOW_E1:.6,GLOW_BASE:.35,GLOW_IR0:.5,GLOW_STEPS:16, // az ironbow-skála felső fele (vörös -> sárga -> fehér): izzó fém, nem hőkamera-lila

 // v7.13 B: a fordulási 3D modell (js/turn3d.js) a festett géphez igazodik: alapszín a festett acélból (mach_body 80./20. percentilis,
 // szorozva a páncélszint BODY_TINT-jével), hossz a festett test átlátszatlan szélessége (−14,52 … +0,70 m) / a 3D modellé (−12,2 … +0,65 m)
 T3_PAL:['#7c7e80','#323436'],T3_SX:1.184,
 // v7.16: a festett test (mach_body) teteje a hajótest-rendszerben (m); a felszíni motor erre ül (js/tbm.js engine)
 ROOF_Y:-1.73,
 ENG_RISE:1.83,              // a kiemelt motor emelése: a motor alja (0,1 − emelés) = a tető síkja
 ENG_BREATH:.05,             // a motor „lélegzése” (m), csak lefelé
 DOOR_OPEN:Math.PI,          // a tetőajtók nyitási szöge festett testen: laposan a tetőre fordulnak
 DOOR_L:.9,                  // a tetőajtó hossza festett testen (m): kinyitva sem nyúlik a test bal sarkán túl (−13,05)
 // a gép-réteg kivágása a nézetből: ráhagyás a körvonal körül, képpont
 PAD_PX:4,
 /* v7.25.1: a furat sugara (a behúzott gép burkolója, |y| ennyin belül) és a falnak feszülő tolólap legnagyobb kitolása:
    1,55 (henger) + 0,28 + 0,28 (lap) + 0,07 (a lap billegése) = 2,18 m < 2,2 m */
 BORE_R:2.2,PUSH_EXT_MAX:.28
});
})(typeof window!=='undefined'?window:globalThis);
