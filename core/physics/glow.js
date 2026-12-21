/* core/physics/glow.js – v7.25.1: a gép szerkezeti elemeinek hőizzása. CLAUDE.md 2.1, 3. Tiszta, determinisztikus, allokációmentes;
   nincs DOM, hang vagy játékállapot (a hívó adja a környezeti hőmérsékletet). Hőmérséklet °C, idő s.
     elem-hőmérséklet (első rendű késleltetés, fix lépés):  T_e <- T_e + (T_env − T_e) · dt / (τ + dt)
     izzás:   g = clamp((T_e − T_D) / (T_W − T_D), 0, 1)        (T_D = Draper-pont 525 °C, T_W = 1300 °C)
     erősség: a = g^γ · AMT_MAX  (Nyugodt kép: × CALM_K)        szín: c = IR0 + g · (1 − IR0)  (a színskála helye 0…1)
   Minden kimenet véges és korlátozott (NaN -> T_AMB, felső korlát T_MAX). */
(function(W){
'use strict';
const K=W.GLOWDATA,X=W.PHX,TAU=2*Math.PI;
const GLOWP={
 // érvényes hőmérséklet (°C)
 T(t){return X.clamp(X.fin(t,K.T_AMB_C),-273,K.T_MAX_C)},
 // egy fix lépés késleltetése: az elem hőmérséklete a környezet felé
 lag(te,tenv,dt,tau){const a=GLOWP.T(te),d=X.clamp(X.fin(dt,0),0,60);if(!(d>0))return a;return GLOWP.T(a+(GLOWP.T(tenv)-a)*d/(Math.max(X.fin(tau,1),1e-3)+d))},
 // izzás-fok 0…1
 g(t){return X.clamp(X.fin((GLOWP.T(t)-K.T_DRAPER_C)/Math.max(K.T_WHITE_C-K.T_DRAPER_C,1e-6),0),0,1)},
 // rajzolt erősség 0…AMT_MAX (calm: tompítva)
 amt(t,calm){const g=GLOWP.g(t);return X.clamp(X.fin(Math.pow(g,K.GAMMA)*K.AMT_MAX*(calm?K.CALM_K:1),0),0,K.AMT_MAX)},
 // a színskála helye 0…1 (az ironbow felső fele)
 col(t){return X.clamp(K.IR0+GLOWP.g(t)*(1-K.IR0),0,1)},
 // lassú lüktetés-szorzó (Nyugodt képben 1); ts = idő (s), i = elem-index (fáziseltolás)
 shim(ts,i,calm){if(calm)return 1;return 1+K.SHIM_A*Math.sin(TAU*K.SHIM_HZ*X.fin(ts,0)+i*1.7)}
};
W.GLOWP=Object.freeze(GLOWP);
})(typeof window!=='undefined'?window:globalThis);
