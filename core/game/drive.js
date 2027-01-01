/* core/game/drive.js – v7.95: a haladás fokozatainak szabályai (DRVC): felszíni sebességfokozat, föld alatti kanyarsugár, sávváltás.
   Tiszta, determinisztikus függvények: nincs DOM, rajz, hang; Node alatt is fut. SI. Számok: data/drive.js. Nem foglalnak a főhurokban. */
(function(W){
'use strict';
const D=W.DRIVEDATA,fin=Number.isFinite,Q=Math.PI/2,NG=D.GEAR.length-1,NT=D.TURN_R.length;
const DRVC={NG,NT,
 /* a következő fokozat, ha g fokozatban, act irányba haladva a d nyilat nyomják: azonos irány eggyel fel, ellentétes eggyel le (0 = megáll) */
 gear(g,act,d){g=g|0;if(!act||!(g>0))return 1;return act===d?Math.min(NG,g+1):Math.min(NG,g)-1},
 /* sebességszorzó; hv: a terep szerinti szorzó (0..1): ahol a motor vagy a tapadás már visszafogja a gépet, a gyors fokozat sem ad többet */
 speed(g,hv){const k=D.GEAR[g|0];if(!fin(k))return 1;if(k<=1)return k;return 1+(k-1)*(fin(hv)?Math.max(0,Math.min(1,hv)):1)},
 /* v8.10: a sebességszorzó dt mp múlva, ha most k és a cél to (a lépésköztől független, zárt képlet) */
 ramp(k,to,dt){const Z=D.START;if(!fin(to)||to<0)return 1;if(!(dt>=0)||dt>Z.UP_S)return to;k=fin(k)?Math.max(Z.V0,k):Z.V0;if(k>=to)return Math.max(to,k-Z.DEC*dt);const q=Z.A0/Z.A1;return Math.min(to,(k+q)*Math.exp(Z.A1*dt)-q)},
 /* v8.69: fékezés (ÁLL): a szorzó dt mp múlva, nulláig; hibás vagy hosszú lépésnél (felzárkózás) a gép már áll */
 brake(k,dt){if(!(dt>=0)||dt>D.START.UP_S||!fin(k)||!(k>0))return 0;return Math.max(0,k-D.BRAKE.DEC*dt)},
 // a méterenkénti fogyasztás szorzója a sebességszorzóból
 fuel(k){return fin(k)&&k>1?1+D.DRAG_K*(k*k-1):1},
 radius(s){return D.TURN_R[Math.max(0,Math.min(NT-1,s|0))]},
 // a lépcsők száma a ph (rad) nyílású, R sugarú ívben: a lépcső hossza LEG_M alatt marad
 legs(R,ph){if(!(R>0)||!fin(R)||!(ph>0)||!fin(ph))return 1;const u=Math.min(ph,Q);return Math.max(1,Math.ceil(D.LEG_MIN*u/Q-1e-9),Math.ceil(R*u/D.LEG_M-1e-9))},
 /* az ív maradéka p0 elfordulástól 90°-ig, R sugárral: [irány, hossz] párok a cur majd az s irányban (eseménykor hívódik) */
 rest(cur,s,R,p0){const out=[];if(!(R>0)||!fin(R))return out;p0=fin(p0)?Math.max(0,Math.min(Q,p0)):0;if(Q-p0<1e-9)return out;const n=DRVC.legs(R,Q-p0);
  for(let k=1;k<=n;k++){const a=p0+(Q-p0)*(k-1)/n,b=p0+(Q-p0)*k/n;out.push([cur,R*(Math.sin(b)-Math.sin(a))],[s,R*(Math.cos(a)-Math.cos(b))])}return out},
 // szűkíthető-e még a kanyar (s: a mostani fokozat, ph: az eddigi elfordulás)
 canTight(s,ph){return (s|0)<NT-1&&!(ph>D.TIGHT_MAX)},
 // S-kanyar p oldalirányú és R sugár mellett: a két ív nyílása, és az előrefelé megtett út
 sTh(p,R){p=Math.abs(p);if(!(R>0)||!(p>0)||!fin(p+R))return 0;return p>=2*R?Q:Math.acos(1-p/(2*R))},
 sLen(p,R){return R>0&&fin(R)?2*R*Math.sin(DRVC.sTh(p,R)):0},
 /* a sávváltás sugara: a legenyhébb, amely a rendelkezésre álló úton (a) elfér; ha a legszűkebb sem fér el, azzal, és a cél távolabb lesz */
 laneR(p,a){for(let i=0;i<NT;i++)if(DRVC.sLen(p,D.TURN_R[i])<=a+1e-6)return D.TURN_R[i];return D.TURN_R[NT-1]},
 // a koppintott oldaltávolság (m, előjeles) melyik sávot jelenti (0: egyiket sem)
 laneOf(q){if(!fin(q))return 0;const k=Math.round(q/D.LANE_M);return k&&Math.abs(k)<=D.LANES&&Math.abs(q-k*D.LANE_M)<=D.LANE_AIM_M?k:0}
};
W.DRVC=Object.freeze(DRVC);
})(typeof window!=='undefined'?window:globalThis);
