/* js/depotlift.js – Depó 3: a tartálycsere, a körbuktató és a guruló vonat menete (DLF). A mozgás képletei: core/game/depotswap.js (SWPC), számok: data/depot3.js.
   A készletet és a pénzt továbbra is egyedül a DEP kezeli (drain, ship); itt csak az dől el, mikor.
   • press(k) / release(): a fő gomb és a lépések ('lift' = csere és 'load' nyomva tartva, 'ship' koppintásra).
   • Csere után a rakomány az S.dh-ba kerül (mentve), a gép azonnal mehet; a buktató és a szalag magától végzi a dolgát, akkor is, ha a gép már fúr.
   • Automata (S.set.da) vagy a Raktár lap Kirakodás gombja: run = 1, a csere végigmegy; töltéskor la = 1, a vonat magától telik.
   • Lapváltáskor a kézi csere félbeszakad: a tartály a rakománnyal a gépben marad. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('depotlift');
const D=W.DEPOT2,Q=W.DEPOT3,C=W.SWPC,Y=W.DYRD;if(!D||!Q||!C||!Y)return;
const T=D.TRAIN,SC=D.SCENE,V=C.EV,R=C.REV,cl=(v,a,b)=>v>a?(v<b?v:b):a,sum=o=>{let t=0;for(const n in o)t+=o[n];return t};
let off=null;const A={k:'none',step:0,dis:1,why:'',pr:0};
const DLF={L:C.make(),F:C.rollMake(),hold:false,run:0,la:0,load:false,full:false/* minden kocsi tele */,arr:1,seen:false,
 WHY:'A garat még tele: a szalag előbb elhordja.',
 kg0:0/* a kicserélt tartály rakománya */,hv:0/* a garat látható töltöttsége 0..1 */,q:0/* éppen zúdul-e a kő */,stall:false/* a teli siló miatt áll a szalag */,dT:0/* az utolsó átrakás óta eltelt idő */,
 n:0/* megtöltendő kocsik */,fr:0/* a vonat töltöttsége 0..1 */,cash:0,pkg:0,pT:0,w:new Float32Array(T.CARS),b0:1,b1:1,bp:0/* az anyag vége, eleje a szalagon; a szalag útja */,paid:0,paidT:0,okT:0/* a „Pontos!” felirat ideje */,ok:0,tw0:0,
 on(){if(off===null)try{off=localStorage.getItem('du_dp2')==='0'}catch(e){off=false}return!!D.ON&&!off},
 // történik-e valami, amihez a teljes képfrissítés kell (js/mobfit.js)
 busy(){return DLF.on()&&typeof tab!=='undefined'&&tab==3&&(C.busy(DLF.L)||DLF.arr<1||DLF.b0<1||DLF.load||DEP.trainAway()||!!W.D2Z&&D2Z.busy()||!!W.D2L&&D2L.buying())},
 has(){return sum(S.cg)>1e-6||sum(S.fin)>0},
 // jöhet-e új tartály: a buktató készen áll, a garat üres
 free(){return C.ready(DLF.L)&&!S.dh},
 // a rakodási terv (ritkán számolva): hány kocsi telik meg
 plan(){const p=DEP.plan(),v=DEP.val('v');DLF.cash=p.cash;DLF.pkg=p.out.length?p.kg:0;DLF.fr=p.out.length?cl(p.kg/Math.max(1e-9,v),1e-6,1):0;DLF.n=C.cars(DLF.fr);return p},
 // tölthető-e a vonat: minden a silóban van, vagy úgyis tele lesz, vagy a teli siló miatt áll minden
 can2(){return!DEP.trainAway()&&DLF.n>0&&(!S.dh||DLF.stall||DLF.fr>=.999)},
 // a soron következő lépés (mindig ugyanaz az objektum)
 act(){const L=DLF.L,aw=DEP.trainAway(),h=DLF.has();A.dis=0;A.why='';A.pr=0;
  if(!base()){A.k='x';A.step=0;A.dis=1;A.why='{i:home} Menj a bázisra';return A}
  if(L.ph!==C.WAIT){A.k='lift';A.step=0;A.pr=L.sl*.35+cl(L.lf,0,1)*.35+L.st*.3;return A}
  if(h&&DLF.free()){A.step=0;if(S.st!=='idle'){A.k='x';A.dis=1;A.why='{i:hold} Állítsd meg a gépet'}else A.k='lift';return A}
  if(DLF.can2()){A.pr=DLF.done();if(DLF.full){A.k='ship';A.step=3;A.pr=1}else{A.k=DLF.la?'loading':'load';A.step=2;A.dis=DLF.la?1:0}return A}
  A.dis=1;if(S.dh&&!DLF.stall||h){A.k='dump';A.step=1;A.pr=S.dh?DLF.out():1;return A}
  if(aw){A.k='away';A.step=3;A.pr=cl((Date.now()-S.tw.t0)/Math.max(1,S.tw.t1-S.tw.t0),0,1)}else{A.k='none';A.step=0}return A},
 // a kicserélt rakományból ennyi van már a silóban (0..1)
 out(){return S.dh&&DLF.kg0>0?cl(1-sum(S.dh.cg)/DLF.kg0,0,1):0},
 done(){return DLF.n>0?cl((DLF.F.k+DLF.F.f)/DLF.n,0,1):0},
 can(k){if(!base())return false;return k==='lift'?DLF.L.ph!==C.WAIT||S.st==='idle'&&DLF.has()&&DLF.free():k==='load'?DLF.can2()&&!DLF.full&&!DLF.la:k==='ship'?!DEP.trainAway()&&DLF.n>0&&DLF.full:false},
 // gombnyomás; igaz, ha történt valami
 press(k){if(!DLF.can(k))return false;
  if(k==='ship'){DEP.ship();return true}
  if(k==='load'){DLF.load=true;DLF.la=S.set.da?1:0;DLF.hold=true;return true}
  if(DLF.L.ph===C.WAIT){DEP.start();if(!DEP.job)return false}
  DLF.hold=true;DLF.run=S.set.da?1:0;return true},
 release(){DLF.hold=false},
 // egyetlen kattintás nyomva tartás nélkül (képernyőolvasó): a megkezdett lépés magától végigmegy
 all(){if(DLF.L.ph!==C.WAIT)DLF.run=1;else if(DLF.load)DLF.la=1},
 auto(){S.set.da=S.set.da?0:1;if(DLF.L.ph!==C.WAIT)DLF.run=S.set.da;if(DLF.load)DLF.la=S.set.da;try{save()}catch(e){}},
 // a DEP.start() hívja, ha a kirakodás elindult (a Raktár lapról is)
 begin(){C.start(DLF.L,sum(S.cg));DLF.snd('door');if(typeof tab==='undefined'||tab!=3){DLF.run=1;DLF.arr=1}},
 snd(k){try{if(W.D2SND&&(typeof tab==='undefined'||tab==3))D2SND.one(k)}catch(e){}},
 // félbeszakadt csere: a rakomány a gépben marad
 cancel(){C.reset(DLF.L);DEP.job=false;DLF.hold=false;DLF.run=0},
 // a csere kész: a rakomány a buktatóé, a gép mehet
 give(){S.dh={cg:S.cg,cq:S.cq,fin:S.fin};S.cg={};S.cq={};S.fin={};DLF.kg0=sum(S.dh.cg);DEP.job=false;DLF.hold=false;DLF.run=0;DEP.refresh()},
 sync(dt){dt=cl(+dt||0,0,1);const L=DLF.L,b=base(),ok=b&&S.st==='idle',here=typeof tab!=='undefined'&&tab==3;
  // a gép: visszatérve betolat
  if(!b)DLF.seen=false;else if(!DLF.seen){if(ok){DLF.seen=true;DLF.arr=here?0:1}}
  if(!here)DLF.arr=1;else if(DLF.arr<1&&ok)DLF.arr=Math.min(1,DLF.arr+dt/SC.ARR[1]*(DLF.hold||DLF.run?2.5:1));
  if(L.ph!==C.WAIT&&(!DEP.job||!ok||!here&&!DLF.run))DLF.cancel();
  if(L.ph===C.WAIT)DEP.job=false;
  const p0=L.p,w0=L.rp,p=C.step(L,dt,DLF.arr>=1&&(DLF.hold||!!DLF.run)),e=L.ev;
  if(e&V.FREE)DLF.give();
  if(e){if(here)DLF.events(e)}else if(w0!==L.rp&&L.rp===C.RET)DLF.snd('ret');
  DLF.belt(dt,Math.max(0,p-p0));DLF.train(dt)},
 events(e){if(e&V.LOCK)DLF.snd('lock');if(e&V.TOP)DLF.snd('top');if(e&V.FREE)DLF.snd('free');if(e&V.POUR)DLF.snd('pour');if(e&V.BACK)DLF.snd('back');if(e&V.HOME)DLF.snd('home');try{if(e&(V.LOCK|V.FREE|V.POUR)&&W.FEEL&&FEEL.hap)FEEL.hap(e&V.POUR?40:18)}catch(x){}},
 // a garat és a szalag: dp az éppen kiömlött rész
 belt(dt,dp){const L=DLF.L;let left=0;DLF.q=dp>0?1:0;
  if(S.dh){let k=sum(S.dh.cg);if(!(DLF.kg0>=k))DLF.kg0=k;let st=DLF.stall;DLF.dT+=dt;/* fúrás közben és teli silónál elég ritkábban: a készlet számítása foglal */if(!(DLF.stall||typeof tab==='undefined'||tab!=3)||DLF.dT>=.25){st=DEP.drain(DLF.dT,k-DLF.kg0*(1-L.p),L.p>=1);DLF.dT=0}if(st&&!DLF.stall)msg('{i:crane} A siló megtelt: a kő a garatban megvárja a vonatot.');DLF.stall=st;left=S.dh&&DLF.kg0>0?Math.max(0,sum(S.dh.cg)/DLF.kg0-(1-L.p)):0}else DLF.stall=false;
  DLF.hv=cl(DLF.hv+dp,0,1);if(DLF.stall){DLF.hv=Math.max(DLF.hv,left);return}
  DLF.hv=Math.max(left,DLF.hv-dt/Q.VIEW.T_HOP);if(DLF.hv>0&&DLF.b0>=1)DLF.b0=DLF.b1=0;
  if(DLF.b0<1){const v=dt*SC.BELT_V/9.4;DLF.b1=Math.min(1,DLF.b1+v);if(!(DLF.hv>0))DLF.b0=Math.min(1,DLF.b0+v);DLF.bp+=dt*SC.BELT_V}},
 train(dt){const F=DLF.F,w=S.tw,aw=DEP.trainAway();if(DLF.paidT>0)DLF.paidT-=dt;if(DLF.okT>0)DLF.okT-=dt;DLF.pT-=dt;if(DLF.pT<=0){DLF.pT=.25;DLF.plan()}
  if(aw){DLF.load=false;DLF.la=0;if(w.t0!==DLF.tw0){DLF.tw0=w.t0;if(w.cash>0&&Date.now()-w.t0<2000){DLF.paid=w.cash;DLF.paidT=1.8}}
   DLF.full=false;if(Date.now()-w.t0>=(w.t1-w.t0)/2){C.rollReset(F);DLF.w.fill(0)}return}
  if(F.k>T.CARS)F.k=T.CARS;
  if(DLF.n>0&&(DLF.load||F.k>0||F.g>0||F.v>0)){const my=!DLF.la;DLF.full=C.roll(F,dt,DLF.n,DLF.load&&DLF.hold,DLF.load&&!!DLF.la);
   if(F.ev&R.OPEN)DLF.snd('gate');if(F.ev&R.GOOD&&my&&DLF.load){DLF.okT=1.1;DLF.ok=F.ok>=DLF.n?2:1;try{if(W.FEEL&&FEEL.hap)FEEL.hap(14)}catch(e){}}
   if(DLF.full&&DLF.load){DLF.load=false;DLF.la=0;DLF.hold=false}}
  else{DLF.full=false;if(!DLF.n){DLF.load=false;DLF.la=0;if(F.k||F.f||F.g)C.rollReset(F)}}
  for(let i=0;i<T.CARS;i++)DLF.w[i]=i<F.k?1:i===F.k?F.f:0},
 // a szerelvény eltolása a rakodóhelytől (m); NaN: nincs a képen
 off(){const w=S.tw;return DLF.F.x+(DEP.trainAway()?Y.away((Date.now()-w.t0)/1e3,(w.t1-w.t0)/1e3):0)},
 // a siló látható töltöttsége: ami már a kocsikban van, onnan hiányzik
 silo(){return Math.max(0,DEP.stock()-DLF.loaded())/Math.max(1,DEP.val('s'))},
 loaded(){if(DEP.trainAway())return Date.now()-S.tw.t0<(S.tw.t1-S.tw.t0)/2?S.tw.kg:0;return DLF.pkg*DLF.done()}
};
W.DLF=DLF;
})(typeof window!=='undefined'?window:globalThis);
