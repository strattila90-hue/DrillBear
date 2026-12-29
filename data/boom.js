/* data/boom.js – a robbanás látványának számai (core/physics/boom.js, render/boomfx.js). Idő s a robbanástól (JETS.T: a jelenet kezdetétől), távolság m.
   A képlap előállítása: tools/boom/ (sim.py, jet.py, atlas.py). */
(function(W){
'use strict';
const F=Object.freeze;
W.BOOMD=F({
 IMG:'assets/scene/boom.webp',
 SHEET:F({W:256,COLS:8,BALL:32,JH:80,JY:1024,JET:24}), // felül a tűzgolyó 32 kockája, alatta a szúróláng 24 kockája (256 × 80 képpont)
 // --- az üreg ---
 PIT_R:8.2,PIT_FLAT:.92,PIT_K:F([.72,1.45]), // sugár; magasság / szélesség; a motor robbanásánál a léptéke e határok közt
 PIT_PPM:34,PIT_HALF:15,   // a sütött üreg képpont/m; a kép félszélessége a repedésekkel, m
 CRACKS:34,STONES:70,COOL_S:3.4, // repedések, peremkövek; az izzás hűlési ideje
 // --- tűzgolyó ---
 BALL_S:.32,BALL_EXP:.4,   // a tágulás ideje; R ~ t^(2/5) (Taylor–Szedov)
 F0:3,F1:9,F2:27,T1:.3,T2:2.5,FPS:1.2, // képkocka a kezdetkor, T1-nél, T2-nél; utána ennyi füstkocka mp-enként
 BALL_K:1.9,BALL_K2:1.46,  // a két, eltérően forgatott tűzgolyó félmérete az üreg sugarához
 OUT_S:F([.45,.9]),        // ettől, ennyi idő alatt húzódik vissza a láng az üregbe
 SMOKE_S:F([2.3,2.4]),SMOKE_A:.97, // a füst oszlása: kezdete, hossza, mértéke
 // --- lökéshullám a kőzetben (lassítva) ---
 WAVES:2,WAVE_V:46,WAVE_R:60,WAVE_GAP:.12,
 // --- szétrepülő páncéldarabok ---
 PARTS:20,PART_V:F([11,28]),PART_S:F([.9,1.6]),G:9.81,REST:.35,FRIC:.6,SPIN:16, // sebesség m/s, méret, visszapattanás, súrlódás, forgás rad/s
 // --- szúróláng: L = JET_K·d·√(p/p0) (lendületvezérelt gázsugár lángja; d: a rés egyenértékű átmérője) ---
 JET_K:200,P0:101325,JET_MAX:46,JET_RISE_S:.16,JET_FPS:26,JET_W:.42, // legnagyobb hossz, kicsapás ideje, képkocka/mp, a kép magassága a hosszhoz
 // a robbanás előtt a gépből: T kezdet, X, Y hely és A irány a gép rendszerében (π = hátrafelé), D0-tól D1-ig a táguló rés, P nyomás (Pa)
 JETS:F([F({T:2.1,X:-11.2,Y:-.9,A:3.42,D0:.0035,D1:.0085,P:2.2e6}),
  F({T:2.65,X:-13.5,Y:.2,A:3.12,D0:.006,D1:.0165,P:2.4e6}),
  F({T:3.05,X:-5.3,Y:1.5,A:2.78,D0:.003,D1:.0075,P:2.2e6}),
  F({T:3.35,X:-8.4,Y:-1.5,A:-2.72,D0:.003,D1:.0075,P:2.2e6})]),
 // a robbanás után: a járaton végig, illetve a repedésekből
 SHAFT:F({D:.034,P:3e6,T0:.05,HOLD:1.15,FADE:1.5,W:7.4,N:12}), // rés, nyomás, kezdet, tart, elhal; a láng szélessége; szeletek az úton
 VEIN:F({N:7,D:.011,P:3e6,T0:.1,GAP:.08,HOLD:.5,FADE:.7})
});
})(typeof window!=='undefined'?window:globalThis);
