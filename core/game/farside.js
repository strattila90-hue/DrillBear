/* core/game/farside.js – a túloldal tiszta számításai (FARC): tempó, súly, a mentés oldalai. Node alatt is fut; UI, DOM és S nélkül. */
(function(W){
'use strict';
const D=W.FARDATA,num=v=>Number.isFinite(+v)?+v:0,c1=v=>v>0?(v<1?v:1):0,isO=o=>!!o&&typeof o==='object'&&!Array.isArray(o);
const FARC={
 // a felfelé út tempószorzója d mélységben (R: a Föld sugara, m); a két végén lágyan 1
 pace(d,R){d=num(d);const u=c1(Math.min(d,num(R)-d)/D.EASE_M);return 1+(D.K_UP-1)*u*u*(3-2*u)},
 // a súly hányada a felszínihez képest: a köpenyben közel állandó, a magban a középpontig lineárisan nulla
 weight(d,R){return c1((num(R)-num(d))/D.CORE_M)},
 // a mentés állapota; hiányzó vagy sérült adatnál az innenső oldal
 fix(q,R){if(!isO(q))return{sd:0,d:0,x:0,brk:0,w:null};q.sd=q.sd===1?1:0;q.brk=q.brk?1:0;q.d=Math.min(R,Math.max(0,num(q.d)));q.x=num(q.x);if(!isO(q.w))q.w=null;return q},
 // a másik világ magja
 seed(s){return(Math.imul((num(s)|0)^0x2545f491,D.SEED)>>>1)||1}
};
W.FARC=FARC;
})(typeof window!=='undefined'?window:globalThis);
