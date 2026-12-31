/* DrillBear – v8.20, új szerkezet v8.55: a páncélhüvely mozgásának tiszta számításai (JKTC, Node alatt is fut): hol tart a három hüvely és a szeleteik, és mi látszik még ki alóluk.
   Számok: data/machskin.js JKT, rajz: render/jacket.js, medve/js/jacket.js. Gép-méter: x az orr felé nő (az orr 0, a far −14,45). Foglalás nincs, a hívó puffereibe ír. */
(function(W){
'use strict';
const cl=(v,a,b)=>v<a?a:v>b?b:v,num=v=>Number.isFinite(v)?v:0,ss=t=>{t=cl(t,0,1);return t*t*(3-2*t)};
W.JKTC={
 // egy hüvely útja 0…1 a k zárásnál (0 nyitva … 1 zárva)
 part(D,i,k){const q=D.T[i];return ss((num(k)-q[0])/Math.max(1e-6,q[1]-q[0]))},
 /* az i. hüvely j. szeletének elülső (a mozgás irányába eső) éle; j = 0 a tok melletti, a legkülső szelet. Az első szelet húzza a többit: mindegyik addig megy, amíg a saját útja engedi */
 edge(D,i,j,k){const s=D.SL[i];return s.FIX+s.DIR*Math.min(W.JKTC.part(D,i,k)*s.N*s.STEP,(j+1)*s.STEP)},
 // a j. szelet eltolása a zárt helyéhez képest (m)
 shift(D,i,j,k){const s=D.SL[i];return W.JKTC.edge(D,i,j,k)-s.FIX-s.DIR*(j+1)*s.STEP},
 // a három csúszó él helye: O = [far (előre), közép (hátra), orr (előre)]
 lead(D,k,O){for(let i=0;i<3;i++)O[i]=W.JKTC.edge(D,i,D.SL[i].N-1,k);return O},
 /* a tető fedetlen darabjai az [a0, a1] szakaszon: O = [kezdet, vég, …] legfeljebb két pár; vissza: a darabok száma (0 = teljesen fedett) */
 open(D,L,a0,a1,O){let n=0;const put=(a,b)=>{if(b-a>1e-3){O[n*2]=a;O[n*2+1]=b;n++}};
  put(Math.max(a0,L[0]),Math.min(a1,L[1],D.TOK[1][0]));put(Math.max(a0,L[2],D.TOK[2][1]),Math.min(a1,D.NOSE[0]));return n},
 /* a zárás egy lépése: c a mostani állás, tg a cél (0 / 1), door az aknaajtó zártsága. A tartozékok behúzódása (0,4-ig) szabad, a hüvely csak zárt ajtónál indul */
 step(D,c,tg,door,dt){c=cl(num(c),0,1);dt=cl(num(dt),0,.1);const v=.6/Math.max(.1,num(D.MOVE_S));if(tg){const n=Math.min(1,c+dt*(c<.4?1/2.4:v));return num(door)<D.DOOR&&n>.4?(c>.4?c:.4):n}return Math.max(0,c-dt*(c>.4?v:.5))},
 /* a fékpofa kitolása zárt páncélnál: behúzva (u = 0) a páncél alatt ül, a fékezés elején kiemelkedik a résen; e a löket a falig, u a fék állása 0…1 */
 pad(D,e,u){return Math.max(0,num(e))-D.PAD.IN*(1-ss(num(u)/D.PAD.U))},
 /* a legyező i. lamellájának elfordulása: a hátsó tagtól (b) az elülsőig (0) */
 fan(b,i,n){return num(b)*(1-(i+.5)/Math.max(1,n))}
};
})(typeof window!=='undefined'?window:globalThis);
