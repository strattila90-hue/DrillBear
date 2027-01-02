/* js/shopbay.js – v8.67: a műhelyállás (WBAY). A Műhely gombja innen nyílik: ha a gép nincs a daru alatti kijelölt szakaszon, magától odagurul (ingyen, üres tankkal is),
   ott a daru vízszintesen megemeli, és a Műhely lapja ezt a jelenetet mutatja. Más lapra váltva a daru leteszi; indulni csak letett géppel lehet, a közben kapott parancs megvárja.
   Bármelyik iránygomb megszakítja az odagurulást. Mentésbe nem kerül. Számok: data/shopbay.js, szabályok: core/game/shopbay.js, rajz: render/shopbay.js. Képkockánként nincs foglalás. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('shopbay');
const D=W.WBAYD,C=W.WBAYC,L=(hu,en)=>W.I18N&&I18N.lang!=='hu'?en:hu,q=s=>W.document&&W.document.querySelector?W.document.querySelector(s):null;
const M=new Float64Array(2);// az orr helye, sebessége az odaguruláskor
const WBAY={at:false,u:0,gr:0,/* a láncok fogása, 0…1 */act:0,to:0,vm:D.V,cb:null,next:'',own:null,sw:0,sh:0,off:false,
 // kell-e az állás: ahol nincs daru vagy a gép nem valódi (Tesztüzem, túloldal), a Műhely közvetlenül nyílik
 need(){return !WBAY.off&&!(W.TST&&TST.on)&&!!W.GANT&&GANT.here()},
 side(){return W.HYD?HYD.side():1},
 mid(){return C.mid(+S.x,WBAY.side())},
 // a horog helye emelés közben (a talaj fölött)
 hz(){return D.AXIS_Z+D.RING*D.GM+WBAY.dy()},
 dy(){return WBAY.at?C.up(WBAY.u):0},
 inside(){return S.depth<=.01&&C.inside(+S.x,WBAY.side())},
 busy(){return !!(W.NET&&NET.falling||W.WIN&&WIN.on()||W.LIFT&&LIFT.on()||W.SFP&&SFP.on()||W.DMG&&DMG.gone&&DMG.gone()||S.st==='H'&&S.depth>0)},
 say(t){try{toast(t)}catch(e){}},
 // a Műhely gombja; cb: mi nyíljon meg (alapból a lap, ahol legutóbb járt). Igaz: azonnal megnyílt
 ask(cb){const go_=cb||WBAY.page;if(typeof tab!=='undefined'&&tab===1||!WBAY.need()){go_();return true}
  if(WBAY.act){WBAY.cb=go_;return false}
  if(!(S.depth<=.01)||!(Math.abs(WBAY.mid()-D.X)<=D.FAR)){WBAY.out();WBAY.say(S.depth>.01?L('{i:wrench} A Műhely csak fent, a daru alatt nyílik. A HAZA gomb felhoz.','{i:wrench} The Workshop opens only on the surface, under the crane. The HOME button brings you up.'):L('{i:wrench} A Műhely messze van. A HAZA gomb a bázisra visz.','{i:wrench} The Workshop is far away. The HOME button takes you to the base.'));return false}
  if(WBAY.busy()){WBAY.out();WBAY.say(L('{i:wrench} Várd meg, míg a gép megáll.','{i:wrench} Wait until the machine stops.'));return false}
  const d=C.dir(+S.x,WBAY.side()),mv=!!(W.HYD&&(HYD.seq||HYD.pose>.5)||W.GRN&&GRN.piv)/* épp mozdul vagy áll: előbb megfordul, lefekszik, és a helyére gurul */;if(!d&&!mv){if(S.st!=='idle')go('idle');WBAY.park(go_);return true}
  WBAY.out();WBAY.start(d||WBAY.side(),go_);return false},
 page(){tab=1;if(W.BP){BP.sheet=null;BP.seg=0;if(BP.sub==='g')BP.all=true}view()},
 // másik lapról vissza a játékhoz, hogy az odagurulás látszódjon
 out(){if(typeof tab!=='undefined'&&tab!==0){tab=0;view()}if(W.SMAP&&SMAP.open_)SMAP.close()},
 start(d,cb){if(W.GRN&&GRN.act)GRN.cancel();if(W.OREG&&OREG.act)OREG.cancel();try{if(W.ARC)ARC.pl=null;if(W.JOY){JOY.snapX=null;JOY.gl=null}if(W.PAU&&PAU.user)PAU.set(0)}catch(e){}
  if(S.fuel<=0&&W.HYD&&HYD.pose>.5)HYD.reset()/* üres tankkal a hidraulika nem jár: a daru fekteti le */;else if(W.ENG&&S.fuel>0)ENG.start();
  WBAY.act=d;WBAY.to=C.nose(d);WBAY.cb=cb;WBAY.own=S;M[0]=+S.x;M[1]=0;WBAY.vm=C.vmax(Math.abs(WBAY.to-M[0]));S.st=d<0?'L':'R';S.mode='';S.t=Date.now();
  WBAY.say(L('{i:wrench} Irány a műhely! A gép magától a daru alá gurul.','{i:wrench} Off to the workshop! The machine rolls under the crane by itself.'));if(typeof live==='function')live()},
 cancel(){if(!WBAY.act)return;WBAY.act=0;WBAY.cb=null;WBAY.trail()},
 trail(){if(W.WIN&&S.depth<=.01)WIN.trail()},
 // az odagurulás pillanatnyi sebessége, m/s (js/joy.js brake)
 spd(){return WBAY.act?Math.abs(M[1]):0},
 /* a step() hívja a lefektetés után: igaz = az odagurulás viszi a gépet. dt: játékidő */
 step(dt){if(!WBAY.act)return false;const m=WBAY.act<0?'L':'R';if(WBAY.own!==S||S.depth>.01||S.st!==m){WBAY.cancel();return false}
  S.mode='';if(W.HYD&&HYD.pose>.5&&W.ENG&&!ENG.ready()){if(!(S.fuel>0))HYD.reset();return true}
  if(W.GRN&&GRN.wait(m)){M[0]=+S.x;return true}
  const r=dt/(typeof SIM_SC!=='undefined'&&SIM_SC>0?SIM_SC:1);S.mode='travel';if(Math.abs(M[0]-S.x)>.05)M[0]=+S.x;S.x=GANC.axis(M,0,WBAY.to,WBAY.vm,Math.max(D.A,WBAY.vm*.4),r);
  if(S.x===WBAY.to){const cb=WBAY.cb;WBAY.act=0;WBAY.cb=null;S.st='idle';S.mode='';WBAY.trail();WBAY.arr=cb||WBAY.page}return true},
 arr:null,// megérkezett: a képkocka-eseményben nyílik a lap (a szimuláción kívül)
 park(cb){const e=q('#cv');if(e&&e.clientWidth>0&&!(e.closest&&e.closest('.wbV'))){WBAY.sw=e.clientWidth;WBAY.sh=e.clientHeight}WBAY.at=true;WBAY.own=S;WBAY.next='';WBAY.hk=0;try{if(typeof clank==='function')clank(.4)}catch(e){}cb();if(W.OREGU&&OREGU.cur)OREGU.hide()},
 // irányparancs (go()): igaz = a gép még a darun van, a parancs a letevés után indul
 hold(s){if(WBAY.act)WBAY.cancel();if(!WBAY.at||s==='idle'){if(s==='idle')WBAY.next='';return false}WBAY.next=s;if(typeof tab!=='undefined'&&tab===1){tab=0;view()}return true},
 hk:0,
 reset(){WBAY.at=false;WBAY.u=WBAY.gr=0;WBAY.act=0;WBAY.cb=WBAY.arr=null;WBAY.next='';if(W.GANT)GANT.hold=false},
 frame(dt){if(typeof S==='undefined'||!S)return;if(WBAY.arr){const f=WBAY.arr;WBAY.arr=null;if(WBAY.need()&&WBAY.inside()&&tab===0)WBAY.park(f);return}
  WBAY.gr=C.grip(WBAY.gr,WBAY.at&&!!W.GANT&&GANT.hold,Math.min(.1,dt>0?dt:0));if(!WBAY.at)return;if(WBAY.own!==S||S.depth>.01||!WBAY.need()){WBAY.reset();return}
  const up=typeof tab!=='undefined'&&tab===1,u0=WBAY.u;if(up?GANT.hold&&WBAY.gr>=1:true)WBAY.u=C.lift(WBAY.u,up,Math.min(.1,dt>0?dt:0));
  if(up&&WBAY.u>0&&!u0)WBAY.snd(D.T_UP,1);else if(!up&&u0===1&&WBAY.u<1)WBAY.snd(D.T_DOWN,0);
  if(!up&&!(WBAY.u>0)){const n=WBAY.next;WBAY.at=false;WBAY.next='';GANT.hold=false;if(u0>0)try{if(typeof clank==='function')clank(.5)}catch(e){}if(n)go(n)}},
 snd(t,up){try{if(W.MX&&MX.hum)MX.hum(up?70:95,up?95:70,t,.07,9,.15);if(typeof hiss==='function')hiss(.2)}catch(e){}},
 // van-e élő jelenet a Műhely lapján
 live(){return WBAY.at&&WBAY.sw>0}
};
W.WBAY=WBAY;
if(W.on)on('frame',dt=>{try{WBAY.frame(dt)}catch(e){if(W.DBG)DBG.err='shopbay: '+(e.message||e)}});
})(typeof window!=='undefined'?window:globalThis);
