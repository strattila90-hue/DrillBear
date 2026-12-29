/* DrillBear – v7.53: a tempó bekötése (PACE). scale(): valós másodpercenként hány játékmásodperc telik – normál játékban állandó,
   csak Sandboxban választható gyorsabb (S.set.sc; a régi mentések értéke normál játékban hatástalan).
   mul(c, RO, k): (k: motor, kopás, geomechanika) a fizikai fúrási sebesség (RO.v, játékidő) szorzója, hogy a képernyőn a fejhez tartozó tempó legyen. */
(function(W){
'use strict';
const T=W.PACEDATA;
const PACE={
 scale(){return S.sbx===1?Math.max(T.T_SCALE,+(S.set&&S.set.sc)||0):T.T_SCALE},
 real(c,r,mod){const f=S.u.f;return PACEP.vis(PACEP.speed(f,HD.length,r,c.d[1],ref(f),mod)*PACEP.deep(S.depth))*(W.BCH?BCH.k('v'):1)/* v8.00: a Műhely döntései a látható határ után hatnak (js/build.js) */*(W.GTK?GTK.k():1)/* v8.13: tele gáztartállyal lassabb (js/gastank.js) */},
 mul(c,RO,k){if(!(RO.v>1e-12))return 0;return PHX.fin(PACE.real(c,RO.r,RO.fWob*k)/T.T_SCALE/RO.v,0)},
 // kijelzés: a várható tempó itt, automata terheléssel, m/s
 here(c){const cp=W.BIT?BIT.cap():HD[S.u.f][1],r=HR[LY.indexOf(c.L)]/cp;return r>1?0:PACE.real(c,r,W.BIT?BIT.spd():1)},
 opts(){const s=PACE.scale();return T.SBX.map(k=>`<option ${k*T.T_SCALE===s?'selected':''} value="${k*T.T_SCALE}">×${k}</option>`).join('')}
};
const ref=f=>D[Math.min(f,D.length-1)][1]; // a fejjel egy szinten lévő meghajtás, MW
W.PACE=PACE;
})(typeof window!=='undefined'?window:globalThis);
