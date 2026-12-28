/* DrillBear – az eltelt projektidő számlálója (DAYS), v7.97. Számok: data/days.js, képlet: core/game/days.js.
   Mentés: S.pc = {t: eltelt projektidő (s), last: utolsó óraállás (ms)}; a régi mentés többi mezője (határidő, bevételek) törlődik.
   Nincs saját kijelzése és semmilyen következménye: csak az oklevél (ui/screens/cert.js) olvassa. Sandboxban és a Föld középpontja után áll. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('days');
const fin=Number.isFinite;
const DAYS={
 on(){return typeof S!=='undefined'&&!!S&&S.sbx!==1&&!S.won},
 st(){const q=S.pc;if(q&&typeof q==='object'&&!Array.isArray(q)&&fin(q.t)&&q.t>=0&&fin(q.last)&&q.last>=0){if('dl'in q){delete q.dl;delete q.d;delete q.inc}return q}return S.pc={t:0,last:Date.now()}},
 tick(now){if(!DAYS.on())return;const q=DAYS.st();q.t+=W.DAYC.adv(q.last,now);q.last=now}
};
W.DAYS=DAYS;
if(W.on)on('tick',()=>{try{DAYS.tick(Date.now())}catch(e){if(W.DBG)DBG.err='days: '+(e.message||e)}});
})(typeof window!=='undefined'?window:globalThis);
