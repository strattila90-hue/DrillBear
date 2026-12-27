/* DrillBear – a játékbeli találkozás Gro'Morral (GMOC, v7.86; v7.87-től a lopakodás szabályai: core/game/stealth.js): tiszta, allokációmentes képletek; SI. Számok: data/gromor.js MEET. */
(function(W){
'use strict';
const X=W.PHX,D=W.GROMOR.MEET,int=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b?v:0;
const C={
 // az épség omlás után, %: soha nem megy HP_MIN alá, és ami már alatta van, nem sérül
 hurt(hp){hp=X.fin(hp,0);return hp<=D.HP_MIN?hp:Math.max(D.HP_MIN,hp-D.HURT)},
 // a határ előtti közelség 0…1; s negatív a határ előtt
 near(s){return Number.isFinite(s)&&s<=0?X.clamp(1+s/D.NEAR_M,0,1):0},
 beat(n){return D.BEAT_S[0]+(D.BEAT_S[1]-D.BEAT_S[0])*X.clamp(X.fin(n,0),0,1)},
 // a kristály hatása a vágóél hő okozta lassulására (spd ≤ 1) és kopására (wear ≥ 1)
 heatSpd(spd,k){return 1-(1-X.fin(spd,1))*(1-X.clamp(X.fin(k,0),0,1))},
 heatWear(w,k){return 1+(X.fin(w,1)-1)*(1-X.clamp(X.fin(k,0),0,1))},
 // mentés: n átjutások száma, k: megvan-e a kristály, a: félbemaradt találkozás (0 nincs; 1 lefelé, 2 fölfelé, +2 a túloldalon), p: eddig felvett pikkelydarabok, r: összeállt-e a pikkely
 fix(q,own){const o=q&&typeof q==='object'&&!Array.isArray(q)?q:{n:0,k:own?1:0,a:0};o.n=int(o.n,1,1e9);o.k=o.k?1:0;o.a=int(o.a,1,4);o.p=int(o.p,1,9);o.r=o.r?1:0;return o}
};
W.GMOC=C;if(typeof module!=='undefined')module.exports=C;
})(typeof window!=='undefined'?window:globalThis);
