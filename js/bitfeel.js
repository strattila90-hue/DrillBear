/* DrillBear – fúrás közbeni véletlen szikrák és a telefon rezgése (BITF, v8.48). Valódi időben jár, a játékállapothoz és a mentéshez nem nyúl.
   Rezgés: rövid, rendszertelen koppanás (kemény kőben sűrűbb, erősebb), szikránál és megálláskor erős. Hallgat szünetben, háttérben, meleg telefonnál,
   és ha a játékos rég nem nyúlt a képernyőhöz. Számok: data/bitfeel.js, szabály: core/gfx/bitfeel.js, rajz: render/bitfeel.js. */
(function(W){'use strict';
const D=W.BITFD,C=W.BITFC;if(!D||!C)return;
const BITF={ts:1,th:1,was:false,age:9,seed:0,n:0,o:new Float64Array(2),
 hard(){try{return W.FACE?FACE.hard():0}catch(e){return 0}},
 drill(){return typeof S!=='undefined'&&!!S&&S.st!=='idle'&&S.mode==='drill'&&!(W.NET&&NET.falling)},
 quiet(){return !!(W.PAU&&(PAU.held||PAU.hidden())||W.HEAT&&W.HEAT.hot||W.MOB&&MOB.sv>0||W.DOOM&&DOOM.on&&DOOM.on())},
 tap(k){if(BITF.quiet())return false;try{if(W.NAT&&NAT.tap)NAT.tap(k)}catch(e){}return true},
 step(dt){if(!(dt>0))return;dt=Math.min(dt,.1);BITF.age+=dt;if(W.PAU&&PAU.held)return;const dr=BITF.drill();
  if(!dr){if(BITF.was&&S.st==='idle')BITF.tap(3);BITF.was=false;return}
  const h=BITF.hard(),H=D.HAP;if(!BITF.was){BITF.was=true;BITF.ts=C.wait(D.SPARK.EVERY,D.SPARK.VAR,h,Math.random());BITF.th=C.wait(H.EVERY,H.VAR,h,Math.random())}
  if((BITF.ts-=dt)<=0){BITF.ts=C.wait(D.SPARK.EVERY,D.SPARK.VAR,h,Math.random());BITF.age=0;BITF.seed=Math.random()*1e3;BITF.n++;BITF.tap(3);BITF.th=Math.max(BITF.th,H.EVERY[1]);return}
  if((BITF.th-=dt)<=0){BITF.th=C.wait(H.EVERY,H.VAR,h,Math.random());BITF.tap(h>H.HARD?2:1)}},
 // álló gép, járó motor: alig látható remegés (képpont); „kevesebb mozgás” mellett nincs
 trem(ts,still){const e=!still&&typeof S!=='undefined'&&S.st==='idle'&&W.ENG&&!(W.PAU&&PAU.held)?ENG.rpm:0;return C.trem(BITF.o,ts/1e3,e,(W.LOOK&&LOOK.zo>0?LOOK.zo:1)*(W.ZM&&ZM.az>0?ZM.az:1))}
};
W.BITF=BITF;
if(W.on)W.on('frame',dt=>{try{BITF.step(dt)}catch(e){if(W.DBG)DBG.err='bitfeel: '+(e.message||e)}});
})(typeof window!=='undefined'?window:globalThis);
