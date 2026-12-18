/* core/terrain/cavefloor.js – v7.13 C: a barlang (ellipszis {x,d,rx,ry}) fenekének és tavának tiszta geometriája. CLAUDE.md 2.1, 3.
   Nincs DOM és játékállapot; nem foglal (csak számot ad vissza). Mélység lefelé pozitív (m), x vízszintes (m).
     fenék(x)   = d + ry·√(1 − a²),  a = (x − x_c)/rx,  |a| < 1   (különben NaN)
     mennyezet(x)= d − ry·√(1 − a²)
     járható fenék: |dz/dx| = (ry/rx)·|a|/√(1 − a²) ≤ S  ->  |a| ≤ S·rx / √(ry² + S²·rx²)
     tó víztükre: d + K·ry;  süllyedés a vízben: v -> v + (v_t − v)·min(1, dt/τ) */
(function(W){
'use strict';
const X=W.PHX||{fin:(v,d)=>Number.isFinite(v)?v:d,clamp:(v,a,b)=>v<a?a:v>b?b:v};
function ok(c){return!!c&&c.rx>0&&c.ry>0&&Number.isFinite(c.x)&&Number.isFinite(c.d)}
function half(c,x){if(!ok(c))return NaN;const a=(x-c.x)/c.rx;if(!(a>-1&&a<1))return NaN;return c.ry*Math.sqrt(1-a*a)}
function floor(c,x){const h=half(c,x);return h===h?c.d+h:NaN}
function ceil(c,x){const h=half(c,x);return h===h?c.d-h:NaN}
// rés a gép (x, d) és a fenék közt; NaN, ha a pont nincs a barlang oszlopában vagy a mennyezet fölött van
function gap(c,x,d,tol){const h=half(c,x);if(h!==h||!Number.isFinite(d))return NaN;const t=tol>0?tol:0;if(d<c.d-h-t)return NaN;return c.d+h-d}
// a járható fenék széle: |a| legfeljebb ennyi
function walkA(c,S){if(!ok(c))return 0;const s=S>0?S:1;return X.clamp(s*c.rx/Math.sqrt(c.ry*c.ry+s*s*c.rx*c.rx),0,.999)}
// a fenéken dx irányban (±1) megtehető út az (x) ponttól a járható szélig, m (0, ha már ott van vagy kívül)
function walk(c,x,dx,S){if(!ok(c)||!(dx===1||dx===-1))return 0;const lim=c.x+dx*walkA(c,S)*c.rx;const r=(lim-x)*dx;return r>0?r:0}
function lakeTop(c,K){return ok(c)?c.d+X.fin(K,0)*c.ry:NaN}
// süllyedési sebesség a vízben (elsőrendű közelítés a végsebességhez); v, vt m/s, dt, tau s
function sink(v,dt,vt,tau){const v0=X.fin(v,0),t=tau>1e-6?tau:1e-6,k=X.clamp(X.fin(dt,0)/t,0,1),V=X.fin(vt,0);return Math.max(0,v0+(V-v0)*k)}
W.CFL=Object.freeze({floor,ceil,gap,walkA,walk,lakeTop,sink});
})(typeof window!=='undefined'?window:globalThis);
