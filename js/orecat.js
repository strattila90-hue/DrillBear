/* DrillBear – a nyersanyag-kereső bekötése a játékba (OREC). Szabályok: core/game/orecat.js (ORCC), számok: data/orecat.js (ORCD), a telér: js/orefind.js (OREF),
   az út: js/oredrive.js (OREG), felület: ui/screens/orecat.js (ORECU). Csak nyitott keresőnél és gombnyomásra számol, képkockánként nem.
   Mentés: S.og = {k alkatrész, l szint, o érc}: a kiválasztott cél, oldalanként (FARDATA.KEYS). */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('orecat');
const C=W.ORCC;let B=null,CO=null;
// a raktárba kerülő anyag méterenként (kg/m), mint az index.html step()-jében; felfelé úton semmi
const PER=l=>{if(W.FAR&&FAR.asc())return 0;let s=0;for(const x of l[5])s+=x[1]*(x[2]<100?.05:1);return s};
const need=(k,l)=>OREF.need(k,l),bad=(k,l)=>need(k,l)>1e-6?need(k,l):0;
const OREC={
 // a kiválasztott cél, vagy null; ami közben megépült, már nem cél
 goal(){if(!S.og)return null;const q=C.fix(S.og);if(!q||q.l<=(S.u[q.k]|0)){S.og=null;return null}return q},
 set(k,l){const o=UMTC.mat(l);S.og=o?{k,l,o}:null;return OREC.goal()},
 // a cél elvetése: az automata megáll, a vonal és a nyíl eltűnik; a kifúrt érc és a telér megmarad
 drop(){if(W.OREG){OREG.halt();OREG.see=OREG.pts=null}S.og=null;OREF.res=null;try{save()}catch(e){}},
 state(o){return C.state(o,S.u,bad)},
 // az érchez tartozó alkatrészek: a következő szintek, hiányzók elöl; ha csak később kell: az első ilyen alkatrész
 uses(o){return C.uses(o,S.u,bad)},
 // amelyik érccel érdemes kezdeni
 first(){return C.pick(S.u,bad)||C.ORES.find(o=>OREC.state(o)==='have')||C.ORES.find(o=>OREC.state(o)==='later')||''},
 // tempó, kopás, fogyasztás a d mélységben, w kopott fejjel (a trip számára); a játék saját képletei, az állapot visszaáll
 at(d,w,o){const d0=S.depth,h0=S.hw,f0=S.fuel;CO=CO||mkCalc();try{S.depth=d;S.hw=w;S.fuel=Math.max(f0,1);const c=calc(CO),i=LY.indexOf(c.L),r=Math.min(1.2,PHX.div(HR[i],HD[S.u.f][1])),m=FRNG.m();
   o.h=HR[i];o.v=PACE.here(c);o.q=PHX.div(S.fuel,m);o.c=PER(c.L);o.w=100/BIT.life(S.u.f)*(.12+1.6*r*r)/.264/PACEP.deep(d)*(W.BCH?BCH.k('w'):1)*GM.wearMul()}finally{S.depth=d0;S.hw=h0;S.fuel=f0}},
 // a terv friss szakaszai a trip-nek: [d kezdet, d vég, hossz, …]; a már kifúrt eleje és a visszaút kimarad
 segs(p){const A=[];let d=p.d,back=0,L=0;const M=p.M;for(let i=0;i<M.length;i++){const s=ORRC.len([M[i]]);if(M[i].bk)back+=s;L+=s}let skip=Math.max(0,L-back-p.fr);
  for(const m of M){const s=ORRC.len([m]),a=d;d=m.d;if(m.bk||!(s>0))continue;const u=Math.min(skip,s);skip-=u;if(s-u>1e-6)A.push(a+(m.d-a)*u/s,m.d,s-u)}return A},
 trip(p){if(!p)return null;B=B||LY.map(l=>l[1]).sort((a,b)=>a-b);return C.trip(OREC.segs(p),B,S.hw,OREC.at)},
 // keresés a célhoz; később kellő ércnél csak a réteg, telér nem készül
 look(){const g=OREC.goal();if(W.OREG&&!OREG.act)OREG.see=null;if(!g){OREF.res=null;return null}
  if(g.l>(S.u[g.k]|0)+1){const q=UMTC.lay(LY,g.o);OREF.res={r:'later',o:g.o,k:g.k,l:g.l,m:0,n:q?q[0]:'',d0:q?q[1]:0,d1:q?q[2]:0,t:0};return OREF.res}
  const R=OREF.find(g.k,g.l);if((R.r==='dep'||R.r==='lay')&&!OREG.act)OREG.look();return R},
 // miért nem indul: az ORCC.next akadály-kulcsa; a kopás miatt gyenge fejnek javítás kell, nem fejlesztés
 stop(){const R=OREF.res;if(!R)return'none';if(R.r==='hard'){const i=LY.findIndex(l=>l[0]===R.n);return HR[i]<=HD[S.u.f][1]?'bit':'hard'}if(R.r==='heat')return'heat';if(R.r!=='dep'&&R.r!=='lay')return R.r;const s=OREG.see;return s?s.r:'none'},
 // az üzemanyag, amit a gomb tölt (kg): előbb az üzemi töltet, ha az sem elég, a teli tank
 fuelAdd(){const m=FRNG.full()-S.fuel;return Math.max(0,m>tank()*.005&&!S.set.auto?m:tank()-S.fuel)},
 fuelCost(){return Math.round(OREC.fuelAdd()*calc().f.p*(W.SRF?SRF.disc('fu'):1))},
 price(k,l){const t=BP.part(k).t()[l];return t?t.at(-1):0},
 // a fő gomb: {id, c ár (Ft) vagy 0, on megnyomható}
 next(){const g=OREC.goal();if(!g)return{id:'',c:0,on:false};const up=g.l===(S.u[g.k]|0)+1,p=OREC.price(g.k,g.l),
   id=C.next({st:!up?'later':bad(g.k,g.l)?'miss':'have',own:SMAP.own(),act:!!(W.OREG&&OREG.act),base:!!base(),r:OREC.stop(),shelf:UMT.ok(g.k,g.l),cash:S.cash>=p}),
   c=id==='fix'?BIT.rc():id==='mend'?BP.armC():id==='fuel'?OREC.fuelCost():id==='buy'?MAPDATA.COST:id==='up'?p:0;return{id,c,on:id==='fuel'?S.cash>0:id==='go'?OREG.ready():S.cash>=c}},
 /* a fő gomb megnyomva; igaz, ha a kereső bezárható (máshová visz) */
 act(id){const g=OREC.goal();if(!g)return false;const part=k=>{const f=()=>{tab=1;BP.sheet=null;BP.sub='g';BP.seg=0;BP.pick(k)};if(W.WBAY)WBAY.ask(f)/* v8.67: a Műhely a daru alatt nyílik */;else f();return true};
  if(id==='buy')SMAP.buy();else if(id==='fuel'){const a=OREC.fuelAdd();if(a>0)fill(a/tank())}else if(id==='fix')BIT.repair(-1);else if(id==='mend')repair();
  else if(id==='home'){go('H');return true}else if(id==='unload'){tab=3;view();return true}
  else if(id==='bit')return part('f');else if(id==='armor')return part('h');else if(id==='up')return part(g.k);
  else if(id==='go')return OREG.start();else if(id==='halt')OREG.halt();return false}
};
W.OREC=OREC;
})(typeof window!=='undefined'?window:globalThis);
