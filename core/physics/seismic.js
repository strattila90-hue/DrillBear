/* core/physics/seismic.js – a szeizmikus szonár fizikája (v6.15 E). CLAUDE.md 2.1, 3.
   Tiszta, determinisztikus, allokációmentes; nincs DOM. Minden kimenet véges és korlátozott.
   Akusztikus impedancia:   Z = ρ·vp                                  (kg/(m²·s))
   Visszaverődési együttható: R = (Z₂ − Z₁)/(Z₂ + Z₁)                  (−1…1; üreg / levegő felé ≈ −1)
   Csillapítás (kétutas):    A_att = exp(−α·2r),  α = π·f/(Q·vp)        (1/m)
   Szóródás (2D, hengeres):  A_sp = √(r₀ / max(r, r₀))
   Vett amplitúdó:           A = min(1, |R| + spec) · (A_att·A_sp)^(1 − TVG)   (TVG: a vevő időfüggő erősítése)
   Futási idő (kétutas):     t = 2r/vp
   Hullámfrontok: gyűrűpuffer (Float32Array) az indítási időkkel; a front sugara a megjelenítési idővel arányos.
   Utánvilágítás: a visszhangpuffer helyben, exp(−dt/τ) szerint cseng le. */
(function(W){
'use strict';
const K=W.PHYSDATA,X=W.PHX;
const SEIS={
 imp(rho,vp){return Math.max(0,X.fin(rho,0))*Math.max(0,X.fin(vp,0))},
 refl(z1,z2){const a=Math.max(0,X.fin(z1,0)),b=Math.max(0,X.fin(z2,0));return X.clamp(X.fin((b-a)/Math.max(a+b,1e-6),0),-1,1)},
 alpha(vp){return Math.PI*K.SEIS_F_HZ/(Math.max(K.SEIS_Q,1e-6)*Math.max(X.fin(vp,0),1e-6))},
 att(r,vp){const d=Math.max(0,X.fin(r,0));return X.clamp(Math.exp(-SEIS.alpha(vp)*2*d),0,1)},
 spread(r,r0){const a=Math.max(X.fin(r0,1),1e-6);return Math.sqrt(a/Math.max(X.fin(r,0),a))},
 // a vett (kijelzett) amplitúdó 0…1
 amp(z1,z2,r,r0,vp,tvg){const R=Math.abs(SEIS.refl(z1,z2)),g=X.clamp(X.fin(tvg,K.SEIS_TVG),0,1),l=SEIS.att(r,vp)*SEIS.spread(r,r0);
  return X.clamp(X.fin(Math.min(1,R+K.SEIS_SPEC)*Math.pow(l,1-g),0),0,1)},
 twt(r,vp){return X.clamp(X.fin(2*Math.max(0,X.fin(r,0))/Math.max(X.fin(vp,0),1e-6),0),0,1e9)},
 // rétegenként (LY index): vp, ρ és Z
 vp(li){const a=K.SEIS_VP_MPS;return a[Math.max(0,Math.min(a.length-1,li|0))]},
 rho(li){const a=K.SEIS_RHO_KGM3;return a[Math.max(0,Math.min(a.length-1,li|0))]},
 zl(li){return SEIS.vp(li)*SEIS.rho(li)},
 // ---- hullámfrontok: F[i] = az i. impulzus indítási ideje (s); −1 = szabad ----
 clear(F){F.fill(-1)},
 ping(F,t){let k=0,o=Infinity;for(let i=0;i<F.length;i++){if(F[i]<0){k=i;break}if(F[i]<o){o=F[i];k=i}}F[k]=X.fin(t,0);return k},
 // az i. front sugara a hatótáv arányában (0…1), vagy −1, ha nem fut / már kifutott
 front(F,i,t,sweep){const t0=F[i];if(!(t0>=0))return -1;const u=(X.fin(t,0)-t0)/Math.max(X.fin(sweep,K.SEIS_SWEEP_S),1e-6);if(u<0||u>1){if(u>1)F[i]=-1;return -1}return u},
 // ---- utánvilágítás: G[0..n) helyben lecseng ----
 decay(G,n,dt,tau){const k=Math.exp(-Math.max(0,X.fin(dt,0))/Math.max(X.fin(tau,K.SEIS_GLOW_TAU_S),1e-6)),m=Math.min(n|0,G.length);for(let i=0;i<m;i++)G[i]*=k;return k},
 // a szonár hatótávja a mélységben, m
 range(d){const q=Math.max(1,X.fin(d,0)/K.VEIN_D0_M);return X.clamp(K.SON_RK*K.VEIN_CELL0_M*q,K.SON_RK*K.VEIN_CELL0_M,K.SON_RMAX_M)}
};
W.SEIS=SEIS;
})(typeof window!=='undefined'?window:globalThis);
