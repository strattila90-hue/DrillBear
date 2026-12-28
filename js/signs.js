/* DrillBear – Gro'Mor korai jelei (SGN, v7.98). Terv: docs/TERV_v797_tempo.md 4. Számok és szövegek: data/signs.js, szabály: core/game/signs.js, rajz: render/signs.js, hang: audio/signs.js.
   Fúrás közben, a játék megállítása nélkül: rövid esemény és két rádióüzenet a meglévő üzenetszalagon. Mentés: S.sg = {m, c, z}, elhagyható.
   Csak az indulási oldalon, Sandboxban nem. Egyszerre átlépett határoknál csak a legmélyebb szólal meg. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('signs');
const D=W.SIGNS,L=D.LIST,C=W.SGNC,Q=W.SCNC;
const err=e=>{if(W.DBG)DBG.err='jelek: '+(e&&e.message||e)};
const SGN={off:false,i:-1,t:0,w:0,cp:0,bt:0,wd:0,q:0,k:0,kp:1,vx:0,S0:null,ok:null,
 st(){const q=S.sg;if(q&&q===SGN.ok)return q;return SGN.ok=S.sg=C.fix(q,L.length,Q.old(L,+S.max||0,D.OLD_M,PHYSDATA.EARTH_R_M))},
 live(){return !SGN.off&&typeof S!=='undefined'&&!!S&&S.sbx!==1&&!(W.FAR&&FAR.side())},
 // átvezető vagy találkozás esedékes: az megy előbb
 busy(){if(W.EPI&&(EPI.on||!EPI.off&&Q.due(SCENES.LIST,EPI.st().m,S.max,S.depth,SCENES.NEAR)>=0))return true;return !!(W.GMO&&GMO.on)},
 due(){return Q.due(L,SGN.st().m,S.max,S.depth,1)},
 say(c){const tr=W.I18N&&I18N.tr||(s=>s),n=SCENES.NAME[W.I18N&&I18N.lang]||SCENES.NAME.hu;const q='{i:radio} '+n[c[1]-1]+': '+tr(c[2]);msg(q,1);if(W.FEEL&&FEEL.radio)FEEL.radio(q,D.HOLD_MS);else toast(q)},
 start(i){const e=L[i],q=SGN.st();q.m=Q.pass(L,q.m,i);SGN.i=i;SGN.t=SGN.w=0;SGN.cp=SGN.bt=SGN.wd=SGN.q=0;SGN.k=SGN.vx=0;
  if(e.ST){let v=0;try{v=PACE.here(calc())}catch(x){}const s=C.len(v,e.ST,D.STR);q[e.id==='claw'?'c':'z']=[S.x,S.depth+D.AHEAD,s]}
  if(e.id==='claw'&&W.SGNS)SGNS.claw();try{save()}catch(x){}},
 stop(){SGN.i=-1;SGN.t=SGN.k=SGN.vx=0},
 beat(k){SGN.kp=k;if(W.SGNS)SGNS.beat(k);if(W.NET)NET.shake=Math.max(NET.shake||0,D.SHAKE*k);try{if(W.FEEL)FEEL.hap(Math.round(30+40*k))}catch(e){}},
 frame(dt){if(!SGN.live()){if(SGN.i>=0)SGN.stop();return}if(SGN.S0!==S){SGN.S0=S;SGN.stop()}if(W.PAU&&PAU.held)return;
  if(SGN.i<0){if(S.mode!=='drill'||S.st!=='D'){SGN.w=0;return}const i=SGN.due();if(i<0){SGN.w=0;return}if(SGN.busy()){SGN.w=-D.AFTER_S;return}if(W.EPI&&!EPI.calm()){SGN.w=Math.min(SGN.w,0);return}if((SGN.w+=dt)>=D.CALM_S)SGN.start(i);return}
  const e=L[SGN.i];if(S.st==='H'||S.hp<=0){SGN.stop();return}const t=SGN.t+=dt;
  if(e.Q&&!SGN.q&&t>=e.Q[0]){SGN.q=1;if(W.SGNS)SGNS.hush(e.Q[1]-e.Q[0])}
  while(SGN.bt<e.BT.length&&t>=e.BT[SGN.bt][0])SGN.beat(e.BT[SGN.bt++][1]);SGN.k=C.beat(e.BT,t,D.BEAT_S);
  if(e.id==='wind'){SGN.vx=C.wind(t,e.LEN,D.WIND);const n=Math.floor(2*t/D.WIND.PER)+1;if(n!==SGN.wd&&t<e.LEN-D.WIND.PER/2){SGN.wd=n;if(W.SGNS)SGNS.wind(n&1)}}
  while(SGN.cp<e.CP.length&&t>=e.CP[SGN.cp][0])SGN.say(e.CP[SGN.cp++]);
  if(t>=e.LEN)SGN.stop()},
 // a szeizmográf görbéjéhez (js/seismo.js): éles ütés, gyors lecsengés
 wave(){return SGN.k>0?SGN.k*Math.cos(SGN.t*34):0}
};
W.SGN=SGN;
try{SGN.off=localStorage.getItem('du_ep')==='0'}catch(e){}// a képkészítő eszközök kikapcsolják (tools/)
if(W.on)on('frame',dt=>{try{SGN.frame(Math.min(dt>0?dt:0,.1))}catch(e){err(e)}});
})(typeof window!=='undefined'?window:globalThis);
