/* core/physics/gastank.js – nyomástartó gáztartály (v8.13). Tiszta, determinisztikus, allokációmentes; SI.
     töltés:     dp/dt = ṅ·R·T / V            ṅ = ṅ_kőzet + ṅ_zseb · c / c_ref   (c: a járat gáztartalma, ppm), p ≤ P_MAX
     lefúvatás:  p(t) = p · e^(−t/τ)          p: túlnyomás; P_EPS alatt üres */
(function(W){
'use strict';
const X=W.PHX,D=W.GTKDATA;
const p0=p=>X.clamp(X.fin(p,0),0,D.P_MAX),dt0=dt=>Math.max(0,X.fin(dt,0));
// nyomásnövekedés, Pa/s, adott anyagáramnál (mol/s), hőmérsékleten (K) és térfogaton (m³)
function dp(n,T,V){return Math.max(0,X.fin(X.div(X.fin(n,0)*D.R*Math.max(0,X.fin(T,D.T_K)),X.fin(V,0)),0))}
// anyagáram fúrás közben, mol/s
function flow(ppm){return D.N_ROCK+D.N_POCKET*X.clamp(X.fin(ppm,0),0,D.PPM_MAX)/D.PPM_REF}
function fill(p,dt,ppm){return p0(p0(p)+dp(flow(ppm),D.T_K,D.V_M3)*dt0(dt))}
function vent(p,dt,tau){const q=p0(p)*Math.exp(-X.div(dt0(dt),X.fin(tau,D.TAU_S)));return q<D.P_EPS?0:q}
const frac=p=>p0(p)/D.P_MAX;
// 0 rendben, 1 hamarosan megtelik, 2 tele
function stage(p){const f=frac(p);return f>=D.FULL?2:f>=D.WARN?1:0}
// a járatban maradó gáz, ppm: a tartály elszívja, amíg van benne hely
function gas(ppm,p){ppm=Math.max(0,X.fin(ppm,0));return stage(p)===2?ppm:Math.min(ppm,D.PPM_HOLD)}
const speed=p=>stage(p)===2?D.SPD_K:1;
W.GTKC=Object.freeze({dp,flow,fill,vent,frac,stage,gas,speed,fix:p0});
})(typeof window!=='undefined'?window:globalThis);
