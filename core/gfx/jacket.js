/* DrillBear – v8.20: a páncélhüvely mozgásának tiszta számításai (JKTC, Node alatt is fut): hol tart a három hüvely, és mi látszik még ki alóla.
   Számok: data/machskin.js JKT, rajz: render/jacket.js. Gép-méter: x az orr felé nő (az orr 0, a far −14,45). Foglalás nincs, a hívó puffereibe ír. */
(function(W){
'use strict';
const cl=(v,a,b)=>v<a?a:v>b?b:v,num=v=>Number.isFinite(v)?v:0,ss=t=>{t=cl(t,0,1);return t*t*(3-2*t)};
W.JKTC={
 // egy hüvely útja 0…1 a k zárásnál (0 nyitva … 1 zárva)
 part(D,i,k){const q=D.T[i];return ss((num(k)-q[0])/Math.max(1e-6,q[1]-q[0]))},
 // a három csúszó él helye: O = [far (hátrafelé), közép (előre), orr (előre)]
 lead(D,k,O){O[0]=D.S0-(D.S0-D.X0)*W.JKTC.part(D,0,k);O[1]=D.S0+(D.S1-D.S0)*W.JKTC.part(D,1,k);O[2]=D.S1+(D.X1-D.S1)*W.JKTC.part(D,2,k);return O},
 /* az [a0, a1] szakasz fedetlen darabjai: O = [kezdet, vég, …] legfeljebb három pár; vissza: a darabok száma (0 = teljesen fedett) */
 open(D,L,a0,a1,O){let n=0;const E=1e-3,put=(a,b)=>{if(b-a>E){O[n*2]=a;O[n*2+1]=b;n++}};
  put(a0,Math.min(a1,L[0]));put(Math.max(a0,L[1]),Math.min(a1,D.S1));put(Math.max(a0,D.S1,L[2]),a1);return n},
 /* a zárás egy lépése: c a mostani állás, tg a cél (0 / 1), door az aknaajtó zártsága. A tartozékok behúzódása (0,4-ig) szabad, a hüvely csak zárt ajtónál indul */
 step(D,c,tg,door,dt){c=cl(num(c),0,1);dt=cl(num(dt),0,.1);if(tg){const n=Math.min(1,c+dt/2.4);return num(door)<D.DOOR&&n>.4?Math.max(Math.min(c,1),c>.4?c:.4):n}return Math.max(0,c-dt/2)},
 /* a fékpofa kitolása zárt páncélnál: behúzva (u = 0) a hüvely alatt ül, a fékezés elején kiemelkedik a résen; e a löket a falig, u a fék állása 0…1 */
 pad(D,e,u){return Math.max(0,num(e))-D.PAD.IN*(1-ss(num(u)/D.PAD.U))},
 /* a legyező i. lamellájának elfordulása: a hátsó tagtól (b) az elülsőig (0) */
 fan(b,i,n){return num(b)*(1-(i+.5)/Math.max(1,n))}
};
})(typeof window!=='undefined'?window:globalThis);
