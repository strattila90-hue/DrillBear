/* data/glow.js – v7.25.1: a gép szerkezeti elemeinek hőizzása. CLAUDE.md 2.1 data/: csak adat, befagyasztva. Hőmérséklet °C-ban
   (a TEMP műszer értéke, calc().Tm), idő s-ban. A képletek: core/physics/glow.js. */
(function(W){
'use strict';
const F=o=>{for(const k in o)if(o[k]&&typeof o[k]==='object')F(o[k]);return Object.freeze(o)};
W.GLOWDATA=F({
 T_DRAPER_C:525,      // a látható vörös izzás kezdete (Draper-pont)
 T_WHITE_C:1300,      // sárgásfehér izzás – ettől teljes erősség
 T_MAX_C:6000,        // felső korlát (a Föld magja ~5400 °C)
 T_AMB_C:20,          // hibás / hiányzó bemenet helyett
 // elemek: 0 fej, 1 test és páncél, 2 lánctalp, 3 futómű-váz; hőtehetetlenség (időállandó, s)
 KEYS:['f','h','l','r'],
 TAU_S:[2,25,12,12],
 GAMMA:1.5,           // a = g^γ · AMT_MAX
 AMT_MAX:.85,
 MIN:.02,             // ez alatt nincs izzó réteg (nincs GPU-költség)
 CALM_K:.5,           // Nyugodt kép: erősség-szorzó, lüktetés nélkül
 SHIM_A:.06,SHIM_HZ:.7,// lassú lüktetés (nem villog)
 IR0:.5               // a színskála (ironbow) felső felétől: vörös -> sárga -> fehér
});
})(typeof window!=='undefined'?window:globalThis);
