/* data/machbake.js – v7.89: a sütött, háromrétegű gép állandói (terv: docs/TERV_v789_sutott_gep.md). Csak adat, befagyasztva.
   A gép teste és feje egyszer sül a Pixi-jelenetből (állapotváltáskor), a lánctalpat a Canvas2D rajzolja láncszemenként:
   így normál játékban a gép miatt nincs képkockánkénti WebGL -> 2D másolás. */
(function(W){
'use strict';
W.MBKDATA=Object.freeze({
 ON:true,          // a sütött út be van kapcsolva (localStorage du_mbk=0: a régi, Pixi-másolós út – képi összevetéshez)
 SC_STEPS:8,       // a sütési lépték lépcsői oktávonként (2^(1/8) ≈ 9% – a nagyítás-animáció végén egy sütés)
 SC_MIN:2,         // px/m – ennél kisebb léptéken nincs sütés (a régi út fut)
 SC_MAX:400,       // px/m – ennél nagyobbon sincs (egy sütött test 18 m × 400 px/m szélesebb lenne a vászonkorlátnál)
 HEAD_SMAX:96,     // px/m: a fej képkockái (GMDATA.SPIN_N) ennél nagyobb léptékben nem sülnek (a forrásuk 96 px/m)
 BLUR_Q:2,         // a forgás-elmosódás fokai (0 = nincs, BLUR_Q = teljes)
 DIRT_Q:16,        // a kosz (HMUD.v 0…1) fokai
 SHEET:true,       // v8.23: a fej képkockái egyetlen lapon, Pixi-sütés nélkül (false: a régi, állásonkénti sütés)
 COPY:true,        // sütés a Pixi-vászonról másolva (visszaolvasás nélkül), ha elfér rajta (v8.08)
 HEAT_Q:8,         // a hőizzás színének fokai (a GLW / ironbow színtábla mentén)
 HYST:.75,        // lépcsőnyi hiszterézis (a lépték és a körvonal kerekítésén): a határon ingadozó érték nem süt újra
 STABLE:8,         // ennyi változatlan lépték-lépcsős képkocka után süt (addig a régi út; mint MLAY.STABLE)
 BUILD:1,          // képkockánként legfeljebb ennyi réteg sül
 MAX_MB:32,        // a sütött képek összes mérete (MB, 4 bájt/képpont); fölötte a legrégebben használt ürül
 MAX_PX:4096,      // egy sütött kép legnagyobb oldala (px)
 NSUB:6,          // íven (a hajtó- és a vezetőkerék körül) egy lánc-csempe ennyi szeletben, hogy a mesh hajlását kövesse
 CURV:.03,        // rad: ennél nagyobb szögeltérés a csempe két fele közt = íves csempe
 PAD_PX:3          // ráhagyás a sütött kép szélén (a körvonal és a simítás miatt), px
});
})(typeof window!=='undefined'?window:globalThis);
