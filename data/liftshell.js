/* data/liftshell.js – a teherlift nyomásálló kabinjának adatai (SI: m, kg, Pa, N). A képletek: core/physics/liftshell.js, a rajz: render/lift.js. */
(function(W){
'use strict';
const F=Object.freeze;
W.LSHDATA=F({
 R_IN:3.3,LEN:19.4,          // a kabin belső sugara és hossza (henger, két véglappal)
 WALL_MAX:.5,              // ennél vastagabb fal helyett erősebb anyag jön
 WALL_MIN:.15,
 SF:1.5,                   // a fal méretezési biztonsági tényezője
 // anyagfokozatok: folyáshatár (Pa), sűrűség (kg/m³). Az 1. valódi nemesített acél; a 2–4. kitalált szuperanyag: ekkora nyomást (a magig ~364 GPa) valódi anyag nem bír.
 MAT:F([F({hu:'Nemesített acél',en:'Hardened steel',Y:1.5e9,RHO:7850}),F({hu:'Nanokristályos acél',en:'Nanocrystalline steel',Y:1.2e10,RHO:7900}),
  F({hu:'Gyémántszálas ötvözet',en:'Diamond-fibre alloy',Y:3e11,RHO:6200}),F({hu:'Magötvözet',en:'Core alloy',Y:4.8e12,RHO:9500})]),
 // kötelek: minden 2 km-es szakasznak saját emelőgépe van, így egy kötél hossza legfeljebb egy szakasz
 ROPE_D:.1,ROPE_KGM:42,ROPE_BREAK:8.2e6,ROPE_SF:6,ROPE_MIN:8,ROPE_EVEN:2,
 FRAME_KG:4e4,             // zsilipkapuk, görgők, fékpofák, kötélbekötés
 // rajz: a fal vastagsága a képen (m), bordák száma, színek fokozatonként [test, fény, árnyék, borda]
 DRAW_W:F([.34,.42,.5,.58]),RIBS:F([6,8,10,12]),
 COL:F([F(['#59626c','#9aa6b2','#2b3037','#74808c']),F(['#46586c','#8fb0cf','#222c38','#5f7a94']),F(['#6e5a40','#d9b27a','#33281a','#927650']),F(['#4a4354','#c39be0','#221d2a','#6d6080'])])
});
})(typeof window!=='undefined'?window:globalThis);
