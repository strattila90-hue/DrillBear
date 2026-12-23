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
 GR_MAX:128, PF_MAX:8, SP_MAX:160,   // v7.24 D: a szikra-pool a vágóél (≤ 55) és a fékbetétek (BK.N) szikráit együtt is fedi
 GR_K:1.7,                   // a szemcse-sprite mérete a C2D négyzet oldalához képest (a képen kis keret van a kő körül)
 PF_K:1.15,                  // a porfázis-sprite mérete a C2D porfolt átmérőjéhez képest
 SP_W:4,                     // a szikracsík szélessége a C2D vonalvastagsághoz képest
 SP_LK:3,                    // a csík hossza a C2D szakaszhoz képest (a kép csíkja elvékonyodik, a fénye a fejnél van)
 SP_LMIN:12,                 // a csík legkisebb hossza (a vonalvastagság többszöröse)
 SP_HEAD:.92,                // a csík fényes feje a kép magasságának ennyiedénél (horgony)
 PAD_PX:6,                   // a kivágás ráhagyása (képpont)
 /* v7.24 D: fékbetét-szikrák (js/brakefx.js). A súrlódási teljesítmény P = m · a_fék · v (W) adja az erősséget:
    k = clamp(log10(P / P0_W) / DEC, 0, 1). A szikrák a fal (világ) rendszerében repülnek, méterben és másodpercben. */
 BK:{
  N:96,                      // a fékszikra-pool mérete (előre lefoglalva)
  P0_W:1e5,                  // ez alatt a súrlódási teljesítmény alatt nincs szikra (W)
  DEC:2.5,                   // ennyi nagyságrend a teljes erősségig (1e5 W -> ~3e7 W)
  RATE:220,                  // szikra/s teljes erősségnél, az összes betét együtt
  GLOW0:.35,                 // v7.32: a féklap izzása a szikrázás kezdetén (0..1), teljes súrlódásnál 1
  GLOW_UP:3, GLOW_DN:.6,     // a felizzás és a kihűlés sebessége (1/s)
  E_MIN:.6,                  // a kitámasztó nyitottsága, amelytől a betét a falon van
  V_MIN:1,                   // ennél lassabb zuhanásnál nincs szikra (m/s)
  LIFE0:.25, LIFE1:.75,      // élettartam (s)
  VREL0:.2, VREL1:.65,       // a szikra a zuhanási sebesség ennyied részét viszi tovább lefelé
  VOUT0:1, VOUT1:4.5,        // a faltól befelé (m/s)
  VAX:2.2,                   // a betét mentén szóródás (m/s)
  DRAG:2.5,                  // légellenállás (1/s)
  W_M:.045,                  // a szikracsík vastagsága (m)
  TRAIL_S:.035,              // a csík hossza: a képernyőhöz mért sebesség ennyi másodpercnyi útja
  EMB:.55,                   // az élet ennyied részétől kihűlő parázs
  FLK:.35,                   // villódzás mélysége („kevesebb mozgás” beállításnál 0)
  RAMP:16                    // a C2D színlépcsők száma
 }
});
})(typeof window!=='undefined'?window:globalThis);
