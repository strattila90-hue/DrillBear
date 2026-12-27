/* js/gantry.js – v7.95: a bázis állandó bakdaruja (GANT). A gépet követi a bázison; felállításkor és lefektetéskor a horog a gép farkát tartja.
   Csak látvány: a gépet a hidraulika emeli (js/hyd.js), ha a daru nem ér oda időben, a munka nélküle is megy. Mentésbe nem kerül.
   Számok: data/gantry.js, szabályok: core/game/gantry.js, rajz: render/gantry.js. Képkockánként nincs foglalás. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('gantry');
const D=W.GANTDATA,C=W.GANC;
const GANT={ok:false,go:false,hold:false,
 c:new Float64Array(2),  // a daru közepe, sebessége (világ-m)
 t:new Float64Array(2),  // a futómacska eltérése a közepétől, sebessége
 z:0,                    // a horog magassága a talaj fölött
 lug:new Float64Array(3),// a farki emelőfül világhelye (x, magasság) és 1, ha ebben a képkockában érvényes (render/gantry.js írja)
 // ezen az oldalon van-e daru (a túloldalon nincs bázis)
 here(){try{return !(W.FAR&&FAR.side&&FAR.side())}catch(e){return true}},
 work(){return !!(W.HYD&&HYD.seq)&&S.depth<=1},
 frame(dt){if(typeof S==='undefined'||!S||!(dt>0))return;if(dt>.1)dt=.1;const sd=W.HYD?HYD.side():1,surf=S.depth<=1,to=surf||!GANT.ok?C.goal(+S.x,sd):GANT.c[0];// föld alatt lévő gépnél ott marad, ahol van
  if(!GANT.ok){GANT.ok=true;GANT.c[0]=to;GANT.t[0]=-sd*D.LEAD;GANT.z=C.hook(NaN)}
  const wk=GANT.work(),L=GANT.lug;
  // munka közben a daruhíd áll, csak a futómacska jár
  if(wk)GANT.go=false;else{const q=Math.abs(to-GANT.c[0]);if(q>D.DEAD)GANT.go=true;else if(!q)GANT.go=false}
  C.axis(GANT.c,0,GANT.go?to:GANT.c[0],D.V,D.A,dt);
  const can=wk&&L[2]>0&&C.reach(GANT.c[0],L[0]),tt=can?L[0]-GANT.c[0]:-sd*D.LEAD;
  if(GANT.hold&&can){GANT.t[0]=tt;GANT.t[1]=0;GANT.z=C.hook(L[1])}
  else{GANT.hold=false;C.axis(GANT.t,0,tt,D.TV,D.TA,dt);const zt=can?C.hook(L[1]):C.hook(NaN),dz=zt-GANT.z,m=D.HV*dt;GANT.z+=dz>m?m:dz<-m?-m:dz;
   if(can&&Math.abs(GANT.t[0]-tt)<D.GRAB&&Math.abs(GANT.z-zt)<D.GRAB)GANT.hold=true}
  L[2]=0}
};
W.GANT=GANT;
if(W.on)on('frame',dt=>{try{GANT.frame(dt)}catch(e){if(W.DBG)DBG.err='gantry: '+(e.message||e)}});
})(typeof window!=='undefined'?window:globalThis);
