/* DrillBear – a játékbeli találkozás Gro'Morral (GMOC, v7.86): tiszta, determinisztikus, allokációmentes szabályok; SI. Számok: data/gromor.js MEET.
     zaj        N = (WOB / WOB_opt) · (fordulat / RPM0)            a fej rezgési teljesítménye (μ·WOB·D/3·ω) a teljes automata fúráshoz mérve; álló gép: 0
     figyelem   dA/dt = (N − N0)/FILL_S, ha figyel és N > N0; különben −1/DECAY_S
     átjutás    dp/dt = 1/WAIT_S + f/DRILL_S                       f: a fúrás tempója a teljeshez mérve
   A = 1: omlás; p = 1: átjutott. */
(function(W){
'use strict';
const X=W.PHX,D=W.GROMOR.MEET;
const C={
 noise(w,wOpt,rpm){return X.clamp(X.div(X.fin(w,0),Math.max(X.fin(wOpt,0),1e-6))*X.fin(rpm,0)/D.RPM0,0,D.NMAX)},
 // a terhelés, amelynél a zaj a csendes fúrásé – bármilyen fordulatnál
 quiet(wOpt,rpm){return X.clamp(X.fin(wOpt,.5)*D.QUIET*D.RPM0/Math.max(X.fin(rpm,D.RPM0),1),.02,1)},
 // a kör ideje; igaz, amíg figyel
 phase(t){return X.fin(t,0)%(D.WATCH_S+D.MOVE_S)},
 watch(t){return C.phase(t)<D.WATCH_S},
 // szemhéj: 0 nyitva … 1 csukva
 lid(t){const c=C.phase(t),q=D.WATCH_S,e=D.WATCH_S+D.MOVE_S;return c<D.LID_S?1-c/D.LID_S:c<q?0:c<q+D.LID_S?(c-q)/D.LID_S:c<e?1:1},
 // egy lépés: o = {t, a, p}; vissza: 0 folyamatban, 1 átjutott, 2 omlás
 step(o,dt,N,f,full){dt=X.clamp(X.fin(dt,0),0,.1);N=X.clamp(X.fin(N,0),0,D.NMAX);f=X.clamp(X.fin(f,0),0,D.NMAX);const c=C.phase(o.t),K=full?D.FULL:D.SHORT;
  o.a=X.clamp(X.fin(o.a,0)+(c>=D.GRACE_S&&c<D.WATCH_S&&N>D.N0?(N-D.N0)/D.FILL_S:-1/D.DECAY_S)*dt,0,1);
  o.p=X.clamp(X.fin(o.p,0)+(1/K.WAIT_S+f/K.DRILL_S)*dt,0,1);o.t=X.fin(o.t,0)+dt;return o.a>=1?2:o.p>=1-1e-9?1:0},
 // az épség omlás után, %: soha nem megy HP_MIN alá, és ami már alatta van, nem sérül
 hurt(hp){hp=X.fin(hp,0);return hp<=D.HP_MIN?hp:Math.max(D.HP_MIN,hp-D.HURT)},
 // ennyit csúszik vissza; s: a határon túl megtett út, m
 back(s){return Math.max(D.BACK_M,X.fin(s,0)+D.CLEAR_M)},
 // a határ előtti közelség 0…1; s negatív a határ előtt
 near(s){return Number.isFinite(s)&&s<=0?X.clamp(1+s/D.NEAR_M,0,1):0},
 beat(n){return D.BEAT_S[0]+(D.BEAT_S[1]-D.BEAT_S[0])*X.clamp(X.fin(n,0),0,1)},
 // a kristály hatása a vágóél hő okozta lassulására (spd ≤ 1) és kopására (wear ≥ 1)
 heatSpd(spd,k){return 1-(1-X.fin(spd,1))*(1-X.clamp(X.fin(k,0),0,1))},
 heatWear(w,k){return 1+(X.fin(w,1)-1)*(1-X.clamp(X.fin(k,0),0,1))},
 // mentés: n átjutások száma, k: megvan-e a kristály, a: félbemaradt találkozás (0 nincs; 1 lefelé, 2 fölfelé, +2 a túloldalon)
 fix(q,own){const o=q&&typeof q==='object'&&!Array.isArray(q)?q:{n:0,k:own?1:0,a:0};o.n=Number.isInteger(o.n)&&o.n>0?o.n:0;o.k=o.k?1:0;o.a=Number.isInteger(o.a)&&o.a>0&&o.a<5?o.a:0;return o}
};
W.GMOC=C;if(typeof module!=='undefined')module.exports=C;
})(typeof window!=='undefined'?window:globalThis);
