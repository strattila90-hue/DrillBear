/* data/gfxfx.js – a PixiJS részecskeréteg (6. lépés) állandói. CLAUDE.md 2.1 data/: csak adat, befagyasztva.
   Az atlasz (assets/gfx/fx_atlas.png, 256×256) a beküldött fx-lapból készült; a cellák képpontban (x, y, w, h). */
(function(W){
'use strict';
const F=o=>{for(const k in o)if(o[k]&&typeof o[k]==='object')F(o[k]);return Object.freeze(o)};
W.FXDATA=F({
 FILE:'assets/gfx/fx_atlas.png',
 SIZE:[256,256],
 FR:{spark:[0,0,16,64],grain:[[16,0,16,16],[32,0,16,16],[16,16,16,16],[32,16,16,16]],glow:[48,0,64,64],
  dust:[[0,64,64,64],[64,64,64,64],[128,64,64,64],[192,64,64,64]],smoke:[0,128,128,128]},
 // előre lefoglalt spritek (a DFX és a szikrák pool-mérete szerint: N_GR 128, N_PF 6, szikra ≤ 34 × 1,6)
 GR_MAX:128, PF_MAX:8, SP_MAX:64,
 GR_K:1.7,                   // a szemcse-sprite mérete a C2D négyzet oldalához képest (a képen kis keret van a kő körül)
 PF_K:1.15,                  // a porfázis-sprite mérete a C2D porfolt átmérőjéhez képest
 SP_W:4,                     // a szikracsík szélessége a C2D vonalvastagsághoz képest
 SP_LK:3,                    // a csík hossza a C2D szakaszhoz képest (a kép csíkja elvékonyodik, a fénye a fejnél van)
 SP_LMIN:12,                 // a csík legkisebb hossza (a vonalvastagság többszöröse)
 SP_HEAD:.92,                // a csík fényes feje a kép magasságának ennyiedénél (horgony)
 PAD_PX:6                    // a kivágás ráhagyása (képpont)
});
})(typeof window!=='undefined'?window:globalThis);
