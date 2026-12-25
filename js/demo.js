/* js/demo.js – a próbaverzió működése (DEMO): mélységhatár, betöltés-szűrés, zárt Sandbox. Kártya: ui/screens/demo.js, szabályok: core/game/demo.js. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('demo');
const D=W.DEMODATA,C=W.DEMOC,L=(hu,en)=>W.I18N&&I18N.lang!=='hu'?en:hu;
const get=k=>{try{return W.localStorage.getItem(k)}catch(e){return null}};
// a játék első mentése előtt dől el, ezért itt, betöltéskor
const M=C.mode({build:!!W.DEMOBUILD,live:D.LIVE,full:!!W.FULLBUILD,app:!!W.Capacitor,mark:get(D.KEY),save:get('drillup1')!==null});
if(M.mark!==null)try{W.localStorage.setItem(D.KEY,M.mark)}catch(e){}
let wait=-1;
const DEMO={
 on:M.on,
 lim:M.on?D.LIMIT_M:Infinity,
 hard:M.on?D.LIMIT_M+D.TURN_M:Infinity,/* ennél lejjebb semmi nem viheti a gépet */
 // a határon áll (vagy alatta): innen nincs lejjebb
 at(d){return DEMO.on&&d>=DEMO.hard-1e-6},
 // index.html step(): a lefelé megtehető út; a határnál a gép megáll és jön a kártya
 cap(dist){const q=C.cap(S.depth,dist,W.ARC&&(ARC.pl||ARC.df)?DEMO.hard:DEMO.lim);if(q<dist)DEMO.hit();return q},
 hit(){try{if(W.ARC){ARC.pl=null;ARC.df=null}}catch(e){}S.st='idle';S.mode='';wait=D.HOLD_S},
 // js/tunnels.js: a szabadesés legalja
 floor(f){return DEMO.on&&f>DEMO.hard?DEMO.hard:f},
 // tartalék: ha bármi mégis a határ alá vinné a gépet
 guard(){if(!DEMO.on||!(S.depth>DEMO.hard))return;const x=S.depth-DEMO.hard;S.depth=DEMO.hard;if(S.max>DEMO.hard)S.max=DEMO.hard;const t=S.tr&&S.tr.length?S.tr[S.tr.length-1]:null;if(t&&t[0]==='D')t[1]=Math.max(0,t[1]-x);if(W.NET){NET.falling=false;NET.vz=0}DEMO.hit()},
 // importálás előtt: hibaüzenet, vagy null
 refuse(str){if(!DEMO.on)return null;let o;try{o=JSON.parse(str)}catch(e){return null}if(o&&o.app==='drillup')o=o.data;
  return C.saveOk(o,DEMO.hard)?null:L('Ez a mentés a teljes játékból való, a próbaverzió nem tudja betölteni.','This save is from the full game; the demo cannot load it.')},
 locked(){try{toast('{i:lock} '+L('A Sandbox a teljes játékban érhető el.','Sandbox is available in the full game.'))}catch(e){}return false},
 buy(){if(D.URL)try{W.open(D.URL,'_blank','noopener')}catch(e){}},
 frame(dt){if(wait<0)return;wait-=dt;if(wait<0&&W.DEMOUI)DEMOUI.open()}
};
W.DEMO=DEMO;
if(W.on&&DEMO.on){on('step',()=>DEMO.guard());on('frame',dt=>DEMO.frame(dt>0?dt:0));
 on('sim',()=>{if(S.sbx===1&&W.SLOTS&&!W.SAVE_LOCK)SBX.exit()})}
})(typeof window!=='undefined'?window:globalThis);
