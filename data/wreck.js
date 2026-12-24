/* data/wreck.js – a gép végzetes sérülésének állandói (core/physics/implode.js, core/physics/blast.js). SI, ahol más nincs jelölve. */
(function(W){
'use strict';
const F=Object.freeze;
W.WRECK=F({
 P0_PA:101325,GAMMA:1.4,T0_K:293,C_AIR_MPS:340,
 CD_S:10,                     // kopott fejnél ennyi idő van a motor leállítására (js/coredown.js), s
 // --- összeroppanás ---
 HULL_R_M:1.75,HULL_L_M:12,   // a géptest egyenértékű hengere (data/jturn.js: REAR, FRONT)
 SHELL_KGM2:30,               // a pajzs felületi tömege (4 t / a henger palástja), kg/m²
 CAP_SF:3,                    // az ép pajzs törőnyomása / a katalógus névleges határa
 CAP_T1:2,CAP_T_MIN:.3,       // hőlágyulás: a hőhatárig 1, a hőhatár CAP_T1-szeresénél CAP_T_MIN
 CRUSH_MIN:.3,                // ennél jobban nem lapul (motorblokk, váz)
 IMP_N:128,IMP_STEPS:8192,IMP_TCH:4, // a sugár-görbe mintái; a számítás lépései; vizsgált idő a jellemző idő szorzójaként
 CR_WARN:.8,CR_ALARM:.95,CR_LIM:1.01,CR_NOW:1.2, // terhelés / teherbírás: recsegés, horpadás, visszaszámlálás, azonnali összeroppanás
 CR_S:5,CR_BACK_S:30,CR_HOLD:.94,  // haladék, mp; haladék visszatérés után; távollétben eddig megy le magától
 DENT_RATE:.004,DENT_MAX:.3,DENT_HIT:.4,DENT_HP:.3, // horpadás 1/s a határon; legnagyobb; becsapódás: a sérülés ekkora része; a pajzs vesztesége a horpadás arányában
 ROCK_RHO:2700,CR_SPAN_M:9.5, // a gépet nyomó kőzet, kg/m³; a behorpadás leghosszabb útja a csuklótól, m
 CR_PRE_S:.8,CR_SHOW_S:1.5,CR_END_S:6.4, // a jelenet: előjáték, a lassított összeroppanás hossza, vége, s
 // --- nukleáris jellegű robbanás ---
 YIELD_KT:F([.2,.3,.5,.8,1.2,2,4,7,12,20]), // hatóerő a fúrófej szintje szerint, kt TNT (játékegyensúly, nem mért adat)
 KG_PER_KT:1e6,J_PER_KT:4.184e12,
 RHO_AIR:1.225,SEDOV:1.033,   // R = SEDOV·(E·t²/ρ)^(1/5) (Taylor–Sedov, γ = 1,4)
 FB_MAX_M:67,FB_EXP:.4,FB_JOIN:4, // a tűzgömb végső sugara 1 kt-nál, m; ~ W^0,4; a két szakasz simítása
 TMIN_S:.0025,TMIN_EXP:.42,TMAX_S:.0417,TMAX_EXP:.44, // a kettős villanás minimuma és 2. csúcsa (Glasstone–Dolan 1977)
 CAV_C:59,                    // üregsugár: R = C·W^(1/3)/(ρ·h)^(1/4) (kt, g/cm³, m); gránit, Hardhat
 CAV_H_MIN:10,CAV_GROW_S:.09, // a képlet legkisebb mélysége, m; az üreg tágulásának ideje 1 kt-nál (~ W^(1/3)), s
 CRACK_K:3.5,DOB_M:120,       // repedezett zóna / üregsugár; 120·W^(1/3) m alatt a robbanás bent marad
 NK_PRE_S:1.6,NK_GAP_S:.14,NK_FLASH_S:1.9,NK_GROW_S:1.3, // a jelenet: túltöltődés, csend előtte; a kettős villanás és a tágulás lassított hossza, s
 NK_FALL_S:2.4,NK_HUD_S:7,NK_END_S:11.5, // a mennyezet omlása (a detonáció után), a felirat, a jelenet vége, s
 NK_R0:.02,NK_R1:12,NK_COOL_S:2.6, // a lassított idő kezdete (a minimumhoz) és vége (a 2. csúcshoz képest); az izzás hűlési ideje, s
 NK_ZOOM:.7,NK_CAM_M:60, // sekély robbanás: a kamera távolítása; ennél kisebb mélységben emelkedik fel a felszínhez, m
 CAV_R_MIN:3,CAV_R_MAX:16,CAV_ROOF_M:4,CAV_FLAT:.85, // a megmaradó üreg sugarának határai, legkisebb fedőkőzet, m; magasság / szélesség
 MB_A:4.45,MB_B:.75           // testhullám-magnitúdó kemény kőzetben: A + B·lg(W)
});
})(typeof window!=='undefined'?window:globalThis);
