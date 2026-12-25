/* DrillBear – határidő és kötbér (CTR). Számok: data/contract.js, képletek: core/game/contract.js.
   Mentés: S.pc = {t: eltelt projektidő (s), last: utolsó óraállás (ms), dl: határidő (nap), d: lezárt napok, inc: az utolsó napok bevétele (gyűrű)}.
   Kijelzés: a Depóban egyetlen sor; a fúrás képernyőjére nem kerül semmi. Sandboxban és a Föld középpontja után nem jár. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('contract');
const D=W.CTRDATA,C=W.CTRC,fin=Number.isFinite;
const CTR={
 on(){return typeof S!=='undefined'&&!!S&&S.sbx!==1&&!S.won},
 // a mentésbeli állapot; hiányzó vagy sérült adatnál az 1. napon, teljes határidővel indul
 st(){const q=S.pc;if(q&&typeof q==='object'&&!Array.isArray(q)&&fin(q.t)&&q.t>=0&&fin(q.last)&&q.last>=0&&fin(q.dl)&&q.dl>0&&Array.isArray(q.inc)&&q.inc.length===D.AVG_D){if(!(Number.isInteger(q.d)&&q.d>=0&&q.d<=C.day(q.t)))q.d=C.day(q.t);return q}
  return S.pc={t:0,last:Date.now(),dl:D.DEADLINE_D,d:0,inc:new Array(D.AVG_D).fill(0)}},
 // ennyi üzemanyag ára marad meg: teli tank, a nagy (D.TRIP_LV-től) tartályoknál egy teljes út a legmélyebb elért ponton
 fuel(){const T=tank();if(!(S.u.t>=D.TRIP_LV))return T;const d0=S.depth;S.depth=Math.max(d0,S.max||0);
  try{const c=calc(),a=c.L[5],cp=W.BIT?BIT.cap():HD[S.u.f][1],v=PACE.real(c,Math.min(1,HR[LY.indexOf(c.L)]/cp),1);let per=0;/* a túl kemény kőzetnél a fej határával számol */for(let i=0;i<a.length;i++)per+=a[i][1]*(a[i][2]<100?.05:1);return v>0?C.trip(cap(),per,c.fr*PACEDATA.T_SCALE/v,S.depth,c.fm*PHYSDATA.DESCEND_FUEL_K,T):T}finally{S.depth=d0}},
 // ennyi pénz mindig marad: üzemanyag (fuel) és egy teljes javítás (páncél, fúrófej)
 floor(){try{const f=calc().f,s=W.SRF;return CTR.fuel()*f.p*(s?s.disc('fu'):1)+100*2e3*ARMK()*(s?s.disc('ws'):1)+(W.BIT?BIT.full():0)}catch(e){return Infinity}},
 // eladás bevétele (js/depot.js ship)
 add(v){if(!CTR.on()||!(v>0)||!fin(v))return;const q=CTR.st();q.inc[q.d%D.AVG_D]+=v},
 // egy projektnap lezárása: késésben levonás
 close(q){const n=q.d+1-q.dl;if(n>=1){const k=C.charge(n,C.avg(q.inc,q.d+1),S.cash,CTR.floor());if(k>0)S.cash=Math.max(0,S.cash-k)}q.d++;q.inc[q.d%D.AVG_D]=0},
 tick(now){if(!CTR.on())return;const q=CTR.st();q.t+=C.adv(q.last,now);q.last=now;const e=C.day(q.t);if(e<=q.d)return;while(q.d<e)CTR.close(q);if(typeof tab!=='undefined'&&tab==3&&W.DEP)DEP.refresh()},
 // a Depó sora
 row(){if(!CTR.on())return'';const q=CTR.st(),n=q.d+1-q.dl,l=C.left(q.t,q.dl);
  const k=n>=1?C.charge(n,C.avg(q.inc,q.d+1),S.cash,CTR.floor()):0,t=n>=1?(q.d+1)+(k>=1?'. nap · kötbér: −'+ft(k)+' / nap':'. nap · a határidő lejárt'):(q.d+1)+'. nap · '+l+' nap a határidőig';
  return`<div class="dpDl${n>=1?' late':l<=D.SOON_D?' soon':''}" id="dpDl">${t}</div>`}
};
W.CTR=CTR;
if(W.on)on('tick',()=>{try{CTR.tick(Date.now())}catch(e){if(W.DBG)DBG.err='contract: '+(e.message||e)}});
})(typeof window!=='undefined'?window:globalThis);
