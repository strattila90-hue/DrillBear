/* DrillBear – a napi friss rengés és a visszatérő mondat (DQK, v8.00). Számok: data/dayquake.js, szabály: core/game/dayquake.js, rajz: render/dayquake.js.
   Naponta egyszer, fúrás közben: egy rengés üreget nyit a közelben, benne lelettel; a jel mutatja, merre. Ha elhagyod, később utórengés jön. Kihagyott nap nem von le semmit, sorozat nincs.
   Mentés: S.qk = {k nap, x, d, f oldal, g megvan, sn utoljára láttuk (ms)}, elhagyható. Sandboxban nincs. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('dayquake');
const D=W.DAYQ,C=W.DQKC;
const side=()=>W.FAR&&FAR.side()?1:0,tr=s=>W.I18N&&I18N.tr?I18N.tr(s):s;
const DQK={ok:null,S0:null,w:0,ld:0,n:0,hi:-1,sv:0,
 st(){const q=S.qk;if(q&&q===DQK.ok)return q;return DQK.ok=S.qk=C.fix(q)},
 live(){return !(W.SGN&&SGN.off)&&typeof S!=='undefined'&&!!S&&S.sbx!==1},
 menu(){return !!(typeof document!=='undefined'&&document.getElementById&&document.getElementById('mm'))},
 // az élő jel (vagy null)
 mark(){const q=S&&S.qk;return q&&q===DQK.ok&&!q.g&&q.d>0&&q.f===side()?q:null},
 busy(){return W.LEV&&LEV.i>=0||W.SGN&&(SGN.i>=0||SGN.live()&&SGN.busy())||W.EPI&&!EPI.calm()||W.LAVA&&LAVA.in()},
 spawn(){const q=DQK.st(),s=S.st==='U'?-1:1,n=DQK.n++;let v=0;try{v=PACE.here(calc())}catch(e){}const l=C.lead(v),dx=C.side(C.rnd(q.k,n*2),C.rnd(q.k,n*2+1),DRIVEDATA.LANE_M);
  const d=S.depth+s*l;if(!(d>D.MIN_D/2&&d<PHYSDATA.EARTH_R_M-1e3)){DQK.w=-D.AGAIN_S;return}q.x=S.x+dx;q.d=d;q.f=side();DQK.ld=S.depth;
  if(W.NET)NET.shake=Math.max(NET.shake||0,D.SHAKE);if(W.SZ)SZ.flash=1;if(W.SGNS)SGNS.beat(1);try{if(W.FEEL)FEEL.hap([60,40,90])}catch(e){}
  DQK.say(dx<0?'{i:globe} Friss rengés! Lelet a közelben, balra: kövesd a jelet!':'{i:globe} Friss rengés! Lelet a közelben, jobbra: kövesd a jelet!')},
 say(t){msg(t,1);if(W.FEEL&&FEEL.radio)FEEL.radio(tr(t),SIGNS.HOLD_MS);else toast(t)},
 clear(q){delete q.x;delete q.d;delete q.f},
 // a lelet: a mélységhez tartozó ismert lelet, különben a réteg legdrágább ásványa; mellé egy napi kihívásnyi jutalom
 give(){const q=DQK.st(),room=Math.max(0,W.DEP?DEP.room():cap()-cargoKg()),d=S.depth,o=[];for(const f of FD)if(d>=f[1]&&d<=f[2]&&f[4]<=room)o.push(f);
  const r=QS.reward(false);let n='';S.cash+=r;if(o.length){const f=o[Math.floor(C.rnd(q.k,99)*o.length)];n=f[0];S.fin[n]=(S.fin[n]||0)+1;S.disc[n]=1}
  else{let b=null;for(const x of layer(d)[5])if(!b||x[2]>b[2])b=x;const kg=Math.min(room,cap()*D.CARGO);if(b&&kg>0){n=b[0];if(W.DEP)DEP.add(n,kg);else S.cg[n]=(S.cg[n]||0)+kg}}
  q.g=1;DQK.clear(q);DQK.say('{i:lens} A mai rengés lelete: '+(n?n+' · ':'')+'+'+(W.GL?GL.fm(r):ft(r)));try{ding()}catch(e){}try{if(W.FEEL)FEEL.hap([20,40,60])}catch(e){}try{save()}catch(e){}},
 // visszatéréskor: hol tartunk, és mennyi van a következő jelig
 back(){if(!(S.max>D.MIN_D))return;let a='',m=0;const far=side();if(far){a='A felszínig még';m=S.depth}else{const i=SIGNS.LIST.findIndex((e,j)=>e.at>S.max&&!(SGN.st().m>>j&1));if(i>=0){a='A következő jelig még';m=SIGNS.LIST[i].at-S.max}else{a='A Föld közepéig még';m=PHYSDATA.EARTH_R_M-S.max}}
  if(!(m>0))return;DQK.say('{i:radio} '+tr('Eddig jutottunk')+': '+DPT.fmt(far?PHYSDATA.EARTH_R_M*2-S.depth:S.max)+' · '+tr(a)+': '+DPT.fmt(m))},
 frame(dt){if(!DQK.live())return;if(DQK.S0!==S){DQK.S0=S;DQK.w=0;DQK.n=0;DQK.sv=0;DQK.hi=-1}if(DQK.menu())return;const now=Date.now(),q=DQK.st();
  if((DQK.sv-=dt)<=0){DQK.sv=D.SEEN_S;if(C.away(now,q.sn))DQK.hi=1.5;q.sn=now}
  if(DQK.hi>=0&&(DQK.hi-=dt)<0){DQK.hi=-1;DQK.back()}
  if(W.PAU&&PAU.held)return;const m=DQK.mark();
  if(m){if(C.hit(S.x,DQK.ld,S.depth,m.x,m.d)&&S.st!=='H')DQK.give();else if(S.mode==='drill'&&(S.st==='D'||S.st==='U')&&C.miss(S.depth,m.d,S.st==='U'?-1:1)){DQK.clear(q);DQK.w=D.WAIT_S-D.AGAIN_S}DQK.ld=S.depth;return}
  if(S.mode!=='drill'||S.st!=='D'&&S.st!=='U'||!(S.depth>D.MIN_D))return;if(q.d)DQK.clear(q);
  if((DQK.w+=dt)<D.WAIT_S)return;const k=QS.keys().dk;if(q.k!==k){q.k=k;q.g=0;DQK.n=0}if(q.g){DQK.w=0;return}if(DQK.busy()){DQK.w=Math.min(DQK.w,D.WAIT_S-3);return}DQK.w=0;DQK.spawn()}
};
W.DQK=DQK;
if(W.on)on('frame',dt=>{try{DQK.frame(dt>0?dt:0)}catch(e){if(W.DBG)DBG.err='napi rengés: '+(e&&e.message||e)}});
})(typeof window!=='undefined'?window:globalThis);
