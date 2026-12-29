/* js/depotlift.js – Depó 2.0: az ürítés és a vagontöltés menete (DLF). A képletek: core/game/depotlift.js (DLFC), core/game/depotyard.js (DYRD),
   számok: data/depot2.js. A készletet és a pénzt továbbra is egyedül a DEP kezeli (step, ship); itt csak az dől el, mikor és milyen ütemben.
   • press(k) / release(): a fő gomb és a lépések ('lift', 'tilt' nyomva tartva; 'load', 'ship' koppintásra).
   • Automata (S.set.da) vagy a Raktár lap Kirakodás gombja: run = 1, a hidraulika végigviszi. Nem kerül mentésbe: betöltéskor a tartály a gépben van.
   • Lapváltáskor a kézi ürítés félbeszakad (a tartály a maradékkal visszatér), az automata végigmegy. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('depotlift');
const D=W.DEPOT2,C=W.DLFC,Y=W.DYRD;if(!D||!C||!Y)return;
const T=D.TRAIN,SC=D.SCENE,cl=(v,a,b)=>v>a?(v<b?v:b):a,sum=o=>{let t=0;for(const n in o)t+=o[n];return t};
let off=null;const A={k:'none',step:0,dis:1,why:'',pr:0};
const DLF={L:C.make(),D:W.FLAP?FLAP.make():null/* a tartály hátsó ajtaja (core/physics/flap.js) */,F:Y.fillMake(),hold:false,run:0,load:false,full:false/* minden kocsi tele */,q:0,kg0:0,kg:0,arr:1,seen:false,
 n:0/* megtöltendő kocsik */,fr:0/* a vonat töltöttsége 0..1 */,cash:0,pkg:0,pT:0,w:new Float32Array(T.CARS),b0:1,b1:1,bp:0/* az anyag eleje, vége a szalagon; a szalag útja */,paid:0,paidT:0,tw0:0,dust:0/* az ajtó most csapódott be: a rajz egy porfelhőt ad hozzá */,
 on(){if(off===null)try{off=localStorage.getItem('du_dp2')==='0'}catch(e){off=false}return!!D.ON&&!off},
 // történik-e valami, amihez a teljes képfrissítés kell (js/mobfit.js)
 busy(){return DLF.on()&&typeof tab!=='undefined'&&tab==3&&(DLF.L.ph!==C.WAIT||DLF.arr<1||DLF.b0<1||DLF.load||DLF.D&&!DLF.D.on||DEP.trainAway()||!!W.D2Z&&D2Z.busy())},
 has(){return sum(S.cg)>1e-6||sum(S.fin)>0},
 stuffed(){return DEP.stock()>=DEP.val('s')-1e-6&&sum(S.cg)>1e-6},
 // a rakodási terv (ritkán számolva): hány kocsi telik meg és mennyire
 plan(){const p=DEP.plan(),v=DEP.val('v');DLF.cash=p.cash;DLF.pkg=p.out.length?p.kg:0;DLF.fr=p.out.length?cl(p.kg/Math.max(1e-9,v),.02,1):0;DLF.n=p.out.length?Math.max(1,Math.ceil(DLF.fr*T.CARS-1e-6)):0;return p},
 // az i. kocsi tervezett töltöttsége
 car(i){return cl(DLF.fr*T.CARS-i,0,1)},
 // a soron következő lépés (mindig ugyanaz az objektum)
 act(){const b=base(),ph=DLF.L.ph,aw=DEP.trainAway(),h=DLF.has();A.dis=0;A.why='';A.pr=0;
  if(!b){A.k='x';A.step=0;A.dis=1;A.why='{i:home} Menj a bázisra';return A}
  if(ph>=C.ROLL&&ph<=C.TILT){A.k=ph===C.TILT?'tilt':'lift';A.step=ph===C.TILT?1:0;A.pr=C.prog(DLF.L,DLF.kg,DLF.kg0);return A}
  if(ph===C.WAIT&&h&&!DLF.stuffed()){A.step=0;if(S.st!=='idle'){A.k='x';A.dis=1;A.why='{i:hold} Állítsd meg a gépet'}else A.k='lift';return A}
  if(!aw&&DLF.n>0){A.pr=DLF.done();if(DLF.full){A.k='ship';A.step=3;A.pr=1}else{A.k=DLF.load?'loading':'load';A.step=2;A.dis=DLF.load?1:0}return A}
  if(ph===C.BACK){A.k='back';A.step=1;A.dis=1;A.pr=1;return A}
  A.dis=1;if(aw){A.k='away';A.step=3;A.pr=cl((Date.now()-S.tw.t0)/Math.max(1,S.tw.t1-S.tw.t0),0,1)}else{A.k='none';A.step=0}return A},
 done(){return DLF.n>0?cl((DLF.F.k+DLF.F.f)/DLF.n,0,1):0},
 can(k){if(!base())return false;const ph=DLF.L.ph,aw=DEP.trainAway();
  return k==='lift'?ph===C.ROLL||ph===C.LIFT||ph===C.WAIT&&S.st==='idle'&&DLF.has()&&!DLF.stuffed():k==='tilt'?ph===C.TILT:k==='load'?!aw&&DLF.n>0&&!DLF.full&&!DLF.load:k==='ship'?!aw&&DLF.n>0&&DLF.full:false},
 // gombnyomás; igaz, ha történt valami
 press(k){if(!DLF.can(k))return false;
  if(k==='load'){DLF.load=true;DLF.snd('gate');return true}
  if(k==='ship'){DEP.ship();return true}
  if(DLF.L.ph===C.WAIT){DEP.start();if(!DEP.job)return false}
  DLF.hold=true;DLF.L.lk=false/* két képkocka között elengedett és újra lenyomott gomb is új lenyomás */;DLF.run=S.set.da?1:0;return true},
 release(){DLF.hold=false},
 auto(){S.set.da=S.set.da?0:1;if(DLF.L.ph>=C.ROLL&&DLF.L.ph<=C.TILT)DLF.run=S.set.da;try{save()}catch(e){}},
 // a DEP.start() hívja, ha a kirakodás elindult (a Raktár lapról és a végigjátszóból is)
 begin(){DLF.kg0=DLF.kg=sum(S.cg);if(typeof tab==='undefined'||tab!=3){DLF.run=1;DLF.arr=1}},
 snd(k){try{if(W.D2SND&&(typeof tab==='undefined'||tab==3))D2SND.one(k)}catch(e){}},
 reset(){C.reset(DLF.L);if(DLF.D)FLAP.reset(DLF.D);DLF.hold=false;DLF.run=0;DLF.q=0},
 sync(dt){dt=cl(+dt||0,0,1);const L=DLF.L,b=base(),ok=b&&S.st==='idle',here=typeof tab!=='undefined'&&tab==3;
  // a gép: ha elment, a tartály is vele ment; visszatérve betolat
  if(!b){if(L.ph!==C.WAIT)DLF.reset();DLF.seen=false}
  else if(!DLF.seen){if(ok){DLF.seen=true;DLF.arr=here?0:1}}
  if(!here)DLF.arr=1;else if(DLF.arr<1&&ok)DLF.arr=Math.min(1,DLF.arr+dt/SC.ARR[1]*(DLF.hold||DLF.run?2.5:1));
  const act=L.ph>=C.ROLL&&L.ph<=C.TILT;
  if(act&&(!DEP.job||!ok||!here&&!DLF.run)){C.cancel(L);DEP.job=false;DLF.run=0;DLF.hold=false}
  DLF.kg=sum(S.cg);const p0=L.ph,q=DLF.arr<1?0:C.step(L,dt,DLF.hold,!!DLF.run&&DEP.job,DLF.kg,DLF.stuffed());
  if(L.ph!==p0){if(L.ph!==C.LIFT&&L.ph!==C.ROLL)DLF.hold=false;/* a következő szakaszhoz új lenyomás kell; a letiltódó gomb felengedése el is maradhat */if(L.ph===C.TILT){DLF.kg0=DLF.kg;DLF.snd('lock')}else if(L.ph===C.ROLL)DLF.snd('door');else if(L.ph===C.LIFT)DLF.snd('roll');else if(L.ph===C.WAIT)DLF.snd('home');try{if(here&&W.FEEL&&FEEL.hap)FEEL.hap(18)}catch(e){}}
  DLF.q=0;if(q>0&&DEP.job){DLF.q=q;DEP.step(dt,q)}
  if(DLF.D){const d=DLF.D;FLAP.step(d,dt,L.ti,DLF.kg0>0?DLF.kg/DLF.kg0:0,DLF.q);if(d.ev&&here){if(d.ev&FLAP.BANG)DLF.snd('flapo');if(d.ev&FLAP.SHUT)DLF.snd('flapc');DLF.dust=d.ev&FLAP.SHUT?1:DLF.dust}}
  if(L.ph===C.WAIT&&DEP.job&&!DLF.hold&&!DLF.run&&DLF.arr>=1)DEP.job=false;
  if(L.ph===C.WAIT&&!DEP.job)DLF.run=0;
  // a szalagon utazó anyag
  if(DLF.q>0&&DLF.b0>=1)DLF.b0=DLF.b1=0;
  if(DLF.b0<1){const v=dt*SC.BELT_V/9.4;DLF.b1=Math.min(1,DLF.b1+v);if(!(DLF.q>0))DLF.b0=Math.min(1,DLF.b0+v);DLF.bp+=dt*SC.BELT_V}
  DLF.train(dt)},
 train(dt){const F=DLF.F,w=S.tw,aw=DEP.trainAway();if(DLF.paidT>0)DLF.paidT-=dt;DLF.pT-=dt;if(DLF.pT<=0){DLF.pT=.25;DLF.plan()}
  if(aw){DLF.load=false;if(w.t0!==DLF.tw0){DLF.tw0=w.t0;if(w.cash>0&&Date.now()-w.t0<2000){DLF.paid=w.cash;DLF.paidT=1.8}}
   DLF.full=false;if(Date.now()-w.t0>=(w.t1-w.t0)/2){F.k=0;F.x=F.v=F.g=F.f=0;DLF.w.fill(0)}return}
  if(F.k>T.CARS)F.k=T.CARS;
  if(DLF.n>0&&(DLF.load||F.k>0||F.g>0)){const g=F.g;DLF.full=Y.fill(F,dt,DLF.n,DLF.load);if(DLF.full&&DLF.load){DLF.load=false;DLF.snd('gate')}else if(DLF.load&&g<=0&&F.g>0)DLF.snd('gate')}
  else{DLF.full=false;if(!DLF.n){DLF.load=false;if(F.g>0)F.g=0}}
  for(let i=0;i<T.CARS;i++)DLF.w[i]=i<F.k?Math.max(.12,DLF.car(i)):i===F.k?F.f*DLF.car(i):0},
 // a szerelvény eltolása a rakodóhelytől (m); NaN: nincs a képen
 off(){const w=S.tw;return DLF.F.x+(DEP.trainAway()?Y.away((Date.now()-w.t0)/1e3,(w.t1-w.t0)/1e3):0)},
 // a siló látható töltöttsége: ami már a kocsikban van, onnan hiányzik
 silo(){return Math.max(0,DEP.stock()-DLF.loaded())/Math.max(1,DEP.val('s'))},
 loaded(){if(DEP.trainAway())return Date.now()-S.tw.t0<(S.tw.t1-S.tw.t0)/2?S.tw.kg:0;return DLF.pkg*DLF.done()}
};
W.DLF=DLF;
})(typeof window!=='undefined'?window:globalThis);
