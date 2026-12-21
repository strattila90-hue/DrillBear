/* data/grindmech.js – v7.25.1: a darálás mechanikája (fej -> daráló hengerek -> csiga -> kihordás). CLAUDE.md 2.1 data/: csak adat.
   Hosszak m-ben a gép hajótest-rendszerében (x előre, y lefelé, a TBM-kiemelés nélkül), idő s, szög rad. A képletek: core/physics/grindmech.js. */
(function(W){
'use strict';
const F=o=>{for(const k in o)if(o[k]&&typeof o[k]==='object')F(o[k]);return Object.freeze(o)};
W.GRMDATA=F({
 // áttételek a fej szögsebességéhez (ω_fej = SPIN.om): a daráló hengerek gyorsabban, a csiga lassabban forog
 RATIO_CR:1.6,
 RATIO_AUG:.8,
 PITCH_M:.45,          // a csigamenet emelkedése: egy csiga-fordulat ennyivel viszi hátra a törmeléket
 // daráló: betekintő nyílás a pajzs mögött [x, y, w, h], két ellentétesen forgó fogas henger (közép x, y; sugár; fogszám)
 CR_WIN:[-3.85,-.62,1.6,1.24],
 CR_ROLL:[[-3.41,-.05],[-2.69,-.05]],CR_R:.32,CR_N:10,
 CR_DMAX:.4,CR_DMAX_CALM:.25,// a kirajzolt fázislépés korlátja (fogperiódus / képkocka) – nincs kocsikerék-hatás
 // a törmelék útja (sokszögvonal): daráló rés -> lejtő -> csiga-csatorna eleje -> csiga vége -> farok-garat
 PATH:[[-3.05,.22],[-3.05,.72],[-5.6,.91],[-13.0,.91],[-13.45,1.0]],
 CH:[-13.0,.66,7.3,.5],// a csiga-csatorna (a festett test alsó sávja) [x, y, w, h]
 FLIGHT_W:.07,         // a csigamenet vonalvastagsága
 FALL_T:1.1,           // a garatból kihulló darab ennyi ideig látszik
 FALL_G:4.5,           // a kihullás gyorsulása a rajzon (m/s²)
 FALL_VX:-.9,          // a kihullás kezdeti sebessége hátrafelé (m/s)
 N_CHIP:24,            // előre lefoglalt törmelék-darabok
 RATE_K:8,             // darab / s egységnyi kifúrt térfogatáramra (m³/s): Ṅ = ROP · A_homlok · RATE_K
 RATE_MIN:.6,          // fúrás közben legalább ennyi darab / s (lassú kőzetben is látszik az út)
 RATE_MAX:6,
 OMEGA_MIN:.3,         // ez alatti fej-ω-nál (rad/s) nem keletkezik új darab
 CHIP_S:[.07,.15],     // a darabok mérete (m)
 CALM_K:.5             // Nyugodt kép: darabszám-szorzó
});
})(typeof window!=='undefined'?window:globalThis);
