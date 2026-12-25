/* core/physics/shell.js – a pajzs elemeinek hőterhelése. Tiszta, determinisztikus, allokációmentes; SI, °C.
     egyensúly   T_e = T_kőzet + ΔT,   ΔT0 = (k_fej·Q_fej + k_mot·Q_mot)/(h·A),   ΔT = m·(1 − e^(−ΔT0/m)),  m = 0,95·(T_tűrés − T_kőzet)
                 (a hűtés szabályoz: a gép saját hője nem viszi az elemet a tűrés fölé, csak a kőzet hője)
     melegedés   T += (T_e − T)·(1 − e^(−dt/τ)) */
(function(W){
'use strict';
const K=W.SHELLDATA,X=W.PHX,pos=v=>Math.max(0,X.fin(v,0)),tc=v=>X.clamp(X.fin(v,15),K.T_MIN_C,K.T_MAX_C);
// o: 5 elemű tömb; tRock, tLim °C; qBit: a fúrásra fordított mechanikai teljesítmény, W; qEng: a motor hővesztesége, W
function target(o,tRock,tLim,qBit,qEng){tRock=tc(tRock);qBit=pos(qBit);qEng=pos(qEng)*K.ENG_WALL;const m=K.MARGIN*(tc(tLim)-tRock);
 for(let i=0;i<K.N;i++){const d=(K.BIT_K[i]*qBit+K.ENG_K[i]*qEng)/(K.H_WM2K[i]*K.AREA_M2[i]);o[i]=m>0&&d>0?tRock+m*(1-Math.exp(-d/m)):tRock}return o}
function relax(a,to,dt){dt=pos(dt);for(let i=0;i<K.N;i++){const g=tc(to[i]);a[i]=a[i]===a[i]?a[i]+(g-a[i])*(1-Math.exp(-dt/K.TAU_S[i])):g}return a}
W.SHELL=Object.freeze({target,relax});
})(typeof window!=='undefined'?window:globalThis);
