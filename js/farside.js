/* DrillBear – a Föld közepe és a túloldal (FAR). Számok: data/farside.js, képletek: core/game/farside.js.
   S.far = {sd: 0 innenső / 1 túloldal, d: a felfelé akna tetejének mélysége a túloldalról (0: még nincs), x: helye, brk: kiért-e a túloldalra, w: a másik oldal adatai}.
   S.depth mindkét oldalon az adott oldal felszínétől számít; a középpontban vált az oldal, ezért a rétegek, a hő és a nyomás képletei változatlanok.
   A pénz, a gép, a gyűjtemény és a depó épületszintjei közösek; a járatok, a depó készlete, a LIFT és a barlangok oldalanként külön (D.KEYS). */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('farside');
const D=W.FARDATA,C=W.FARC,Re=()=>PHYSDATA.EARTH_R_M,/* a fizikai adatok később töltődnek be */isO=o=>!!o&&typeof o==='object'&&!Array.isArray(o);
const num=v=>typeof v==='number'&&isFinite(v);
const FAR={cur:-1,
 st(){const q=S.far;if(q&&q===FAR.ok)return q;return FAR.ok=S.far=C.fix(q,Re())},
 side(){return typeof S!=='undefined'&&S&&S.far?FAR.st().sd:0},
 // felfelé úton van: a középponton túl, a túloldali áttörés előtt
 asc(){if(typeof S==='undefined'||!S||!S.far)return false;const q=FAR.st();return q.sd===1&&!q.brk},
 // a step() szorzói: tempó, kopás; a gép súlya (js/uturn.js)
 k(){return FAR.asc()&&S.st==='U'?C.pace(S.depth,Re()):1},
 wear(){return FAR.asc()?D.WEAR_K:1},
 weight(){return FAR.side()?C.weight(S.depth,Re()):1},
 // ---- oldalváltás: a másik oldal adatai a helyükre kerülnek
 swap(sd){const q=FAR.st();if(q.sd===sd)return;const o={},w=q.w||{};
  try{if(W.LK&&LK.kill)LK.kill()}catch(e){}try{if(typeof EV==='function')EV('save',S)}catch(e){}
  for(const k of D.KEYS)if(S[k]!==undefined)o[k]=S[k];
  const g=W.GEO?GEO.ens():null;if(g)o.geo={seed:g.seed,sens:g.sz.sens,hy:g.hy,f:g.mp.f};
  const f=init();for(const k of D.KEYS){const v=w[k];if(v!==undefined)S[k]=v;else if(k in f)S[k]=f[k];else delete S[k]}
  FAR.clean();
  if(g){const n=isO(w.geo)?w.geo:{};g.seed=Number.isInteger(n.seed)?n.seed:C.seed(g.seed);g.sz.sens=Array.isArray(n.sens)?n.sens:[];g.hy=isO(n.hy)?n.hy:{};g.mp.f=isO(n.f)?n.f:{};GEO.ens()}
  q.w=o;q.sd=sd;FAR.apply()},
 // a betöltött mezők ellenőrzése (sérült mentés), mint a sanitizeSave
 clean(){if(!Array.isArray(S.tn)||S.tn.some(t=>!Array.isArray(t)||t.length<4||!t.slice(0,4).every(num)))S.tn=[];
  if(!Array.isArray(S.tr)||S.tr.some(t=>!Array.isArray(t)||!'UDLR'.includes(t[0])||!(t[1]>=0)||!isFinite(t[1])))S.tr=[];
  if(!(S.tw===null||isO(S.tw)))S.tw=null;if(!num(S.dT))S.dT=0;if(!num(S.e0))S.e0=0;try{if(W.DEP)DEP.sanitize(S)}catch(e){}},
 // a rajz és a keresők gyorsítótárai az új oldalhoz (betöltéskor is)
 apply(){const sd=FAR.side();FAR.cur=sd;if(W.VOL&&VOL.side)VOL.side(sd);
  for(const f of[()=>{LIFT.seq=null},()=>NET.idx=null,()=>{NET.falling=false;NET.vz=0},()=>CAVG.reset(),()=>{VEINB.sdT=-1e9},()=>{ORB.sdT=-1e9;ORB.ref=null},()=>ORB.sync(),()=>PK.flush(),()=>{LK.S0=null},()=>WCH.flush(),()=>TCH.flush(),()=>{HILL.e0=S.e0||0;HILL._fz=false},()=>{ARC.pl=null;ARC.df=null},()=>GRN.cancel(),()=>{if(tab==3)DEP.refresh()}])try{f()}catch(e){}},
 // a gép a felfelé akna tetejére (vagy a középpontba) kerül, orral felfelé
 place(){const q=FAR.st(),d=q.d>0?q.d:Re();S.x=q.d>0?q.x:D.X0;S.depth=d;S.tr=d<Re()?[['U',Re()-d]]:[];S.st='idle';S.mode='';S.ahd='U';S.bkh=0;S.win=0;
  try{if(W.HYD){HYD.seq=null;HYD.pose=1}}catch(e){}FAR.eye()},
 eye(){try{rx=S.x;ry=S.depth;pSX=S.x;pSY=S.depth;lastD=S.ahd||'D';const q=W.RPOSE&&S.depth>1?RPOSE.of({depth:S.depth,tr:[[S.ahd||'D',20]]}):null;if(q){ang=q.ang;yaw=q.yaw;hf=q.hf}else{ang=0;yaw=0;hf=1}}catch(e){}try{LK.S0=null}catch(e){}},
 // ---- a középpont: a step() és a go() hívja; igaz = elintézte
 core(){if(!(S.depth>=Re()))return false;const q=FAR.st();S.st='idle';S.mode='';if(q.brk){FAR.cross();if(W.FLIP)FLIP.start(false);return true}/* a kész aknán át a másik oldal bázisára */
  if(q.sd===1)return true;
  const first=!S.won;S.won=1;S.max=Re();if(first)q.c=Date.now();if(first)try{msg('{i:globe} ELÉRTED A FÖLD KÖZEPÉT!')}catch(e){}
  FAR.swap(1);FAR.place();try{save()}catch(e){}const go=()=>{if(W.FLIP)FLIP.start(!(q.d>0))};if(!(W.EPI&&EPI.core(go)))go();/* v7.85: előbb a Föld közepének jelenete */return true},
 // a felfelé fúrt akna teteje megjegyezve
 note(){const q=FAR.st();if(S.depth<Re()-1&&(!(q.d>0)||S.depth<q.d)){q.d=Math.max(.5,S.depth);q.x=S.x}},
 // HAZA a felfelé útról: az innenső bázisra (js/winch.js hívja, amikor a kép sötét); igaz = oldalt váltott
 home(){if(!FAR.asc())return false;FAR.swap(0);S.x=0;S.depth=0;S.tr=[];return true},
 // a LIFT legmélyebb megállójából egyből a felfelé akna tetejére (js/lift.js)
 lift(){const q=FAR.st();if(q.sd||q.brk||!(q.d>0))return false;FAR.swap(1);FAR.place();return true},
 // a túloldali áttörés
 out(){const q=FAR.st();q.brk=1;q.d=0;S.lf={n:Math.max(1,(S.lf&&S.lf.n)|0),s:0,k:0};
  try{msg('{i:globe} FELJUTOTTÁL A TÚLOLDALRA!')}catch(e){}try{save()}catch(e){}try{if(typeof EV==='function')EV('farside.out')}catch(e){}},
 // átjárás a két felszín között (a LIFT kártyájáról vagy a középponton át)
 cross(){const q=FAR.st();if(!q.brk)return false;FAR.swap(q.sd?0:1);S.x=W.LIFTDATA?LIFTDATA.NOSE:0;S.depth=0;S.tr=[];S.st='idle';S.mode='';S.ahd='R';S.bkh=0;try{HYD.seq=null;HYD.pose=0;HILL.e0=HILL.E(S.x);S.e0=+HILL.e0.toFixed(3)}catch(e){}FAR.eye();try{save()}catch(e){}return true},
 // a LIFT kártyájának gombja: csak a bázisról
 ride(){if(typeof base==='function'&&!base()||S.st!=='idle'||W.LIFT&&LIFT.seq||!FAR.cross())return false;if(W.SRF)SRF.close();if(W.FLIP)FLIP.start(false);return true},
 sim(){if(typeof S==='undefined'||!S)return;if(FAR.cur<0||FAR.S0!==S){FAR.S0=S;if(FAR.side()||FAR.cur>0)FAR.apply();else FAR.cur=0}
  if(S.depth>=Re()&&S.st==='idle'&&!FAR.asc()&&!(W.LIFT&&LIFT.seq)&&!(W.NET&&NET.falling))FAR.core();
  if(!FAR.asc())return;if(S.depth<=.01&&!(W.SFP&&SFP.on())&&!(W.WIN&&WIN.on()))FAR.out();else if(S.depth>.01&&(S.st==='U'||!(FAR.st().d>0))&&!(W.WIN&&WIN.on()))FAR.note()}
};
W.FAR=FAR;
if(W.on)on('sim',()=>{try{FAR.sim()}catch(e){if(W.DBG)DBG.err='farside: '+(e.message||e)}});
})(typeof window!=='undefined'?window:globalThis);
