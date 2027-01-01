/* js/gantry.js – v7.95: a műhely bakdaruja (GANT). v8.67: a műhely előtt áll, a gépet nem követi; a futómacska és a horog a műhelyállásban (js/shopbay.js WBAY)
   a gép fölé megy, megfogja és emeli. Mentésbe nem kerül. Számok: data/gantry.js, szabályok: core/game/gantry.js, rajz: render/gantry.js. Képkockánként nincs foglalás. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('gantry');
const D=W.GANTDATA,C=W.GANC;
const GANT={ok:false,hold:false,
 c:new Float64Array([D.PARK_X,0]), // a daru közepe (világ-m), áll
 t:new Float64Array(2),  // a futómacska eltérése a közepétől, sebessége
 z:0,                    // a horog magassága a talaj fölött
 // ezen az oldalon van-e daru (a túloldalon nincs bázis)
 here(){try{return !(W.FAR&&FAR.side&&FAR.side())}catch(e){return true}},
 work(){return !!(W.WBAY&&WBAY.at)},
 frame(dt){if(typeof S==='undefined'||!S||!(dt>0))return;if(dt>.1)dt=.1;
  if(!GANT.ok){GANT.ok=true;GANT.t[0]=0;GANT.z=C.hook(NaN)}
  const wk=GANT.work(),tt=wk?C.trol(WBAY.mid()):0,zt=C.hook(wk?WBAY.hz():NaN);
  if(GANT.hold&&wk){GANT.t[0]=tt;GANT.t[1]=0;GANT.z=zt;return}
  GANT.hold=false;C.axis(GANT.t,0,tt,D.TV,D.TA,dt);
  // a horog csak a gép fölé érve ereszkedik
  const to=wk&&Math.abs(GANT.t[0]-tt)>D.GRAB?C.hook(NaN):zt,dz=to-GANT.z,m=D.HV*dt;GANT.z+=dz>m?m:dz<-m?-m:dz;
  if(wk&&Math.abs(GANT.t[0]-tt)<D.GRAB&&Math.abs(GANT.z-zt)<D.GRAB)GANT.hold=true}
};
W.GANT=GANT;
if(W.on)on('frame',dt=>{try{GANT.frame(dt)}catch(e){if(W.DBG)DBG.err='gantry: '+(e.message||e)}});
})(typeof window!=='undefined'?window:globalThis);
