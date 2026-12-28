/* DrillBear – a három réteghelyzet (LEV, v7.99): gőznyomás, rezgő kristályok, sodrás. Számok és szövegek: data/layerev.js, képletek: core/physics/layerev.js.
   Lefelé fúrva indul, a játék nem áll meg. Új gomb nincs: ÁLL, terhelés (WOB) és a bal / jobb nyíl; a teendő a figyelmeztető sávon (js/warn.js) olvasható.
   Mentés: S.le = a legmélyebb elintézett mélység (m). Csak az indulási oldalon; Sandboxban nem. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('layerev');
const D=W.LAYEREV,C=W.LEVC,A=D.STEAM,B=D.RESO,G=D.DRIFT;
const WR={k:'lev',lv:2,t:''};
const LEV={i:-1,k:'',t:0,w:0,acc:0,o:{p:0,q:1,a:0,y:0,u:0},r:1,dir:1,d0:0,x0:0,ld:0,m:0,len:0,ex:0,aut:false,push:0,burst:0,shard:0,z:null,S0:null,snd:0,
 live(){return !!W.SGN&&SGN.live()},
 on(){return LEV.i>=0},
 drill(){return S.mode==='drill'&&S.st!=='idle'&&S.st!=='H'},
 // a pillanatnyi terhelés aránya az optimumhoz; álló gépnél 0
 load(){if(!LEV.drill())return 0;const l=W.WOB&&WOB.last;return l?C.ratio(l.w,l.wOpt):1},
 say(n){SGN.say([0,D.SAY[LEV.k][n][0],D.SAY[LEV.k][n][1]])},
 start(i){const e=D.LIST[i],o=LEV.o;S.le=S.depth;LEV.i=i;LEV.k=e.k;LEV.t=LEV.w=LEV.acc=LEV.m=LEV.ex=LEV.snd=0;o.p=o.a=o.y=o.u=0;o.q=1;LEV.dir=i&1?-1:1;LEV.d0=LEV.ld=S.depth;LEV.x0=S.x;LEV.aut=!!W.WOB&&WOB.auto();
  if(e.k==='reso'){let v=0;try{v=PACE.here(calc())}catch(x){}LEV.len=C.passLen(v);LEV.z=[S.x,S.depth+SIGNS.AHEAD,LEV.len]}
  LEV.say(0);if(W.LEVS)LEVS.start(e.k);try{if(W.FEEL)FEEL.hap([40,60,40])}catch(x){}},
 stop(){LEV.i=-1;LEV.k='';LEV.o.y=LEV.o.u=LEV.o.p=LEV.o.a=0;
  // ha a játékos az esemény miatt vette kézbe a terhelést, utána visszaáll az automata
  if(LEV.aut&&W.WOB&&!WOB.auto())WOB.setAuto(true);LEV.aut=false},
 end(n){LEV.say(n);if(n===1&&W.LEVS)LEVS.ok();LEV.stop();try{save()}catch(e){}},
 hit(n){S.hp=C.hurt(S.hp,n);S.st='idle';S.mode='';if(W.JOY)JOY.dir=null;if(W.NET)NET.shake=Math.max(NET.shake||0,.5);try{if(W.FEEL)FEEL.hap([60,40,140])}catch(e){}},
 // a kitörés visszalöki a gépet: a járat friss vége beomlik, így nem marad alatta üreg
 room(){const g=S.tn[S.tn.length-1],r=S.tr[S.tr.length-1];if(!g||!r||r[0]!=='D'||g[0]!==g[2]||g[0]!==S.x||g[3]!==S.depth||W.ARC&&(ARC.pl||ARC.df)||W.GRN&&GRN.act)return 0;return Math.min(A.BACK_M,(g[3]-g[1])*.5,r[1]*.5)},
 back(dt){const g=S.tn[S.tn.length-1],r=S.tr[S.tr.length-1];if(!g||!r||r[0]!=='D'||g[3]!==S.depth||S.st!=='idle'){LEV.push=0;return}
  const s=Math.min(LEV.push,A.BACK_V*dt);LEV.push-=s;S.depth-=s;g[3]=S.depth;r[1]-=s;if(!(LEV.push>1e-6)){LEV.push=0;if(W.LKV)LKV.stop();if(W.TCH)TCH.flush();if(W.WCH)WCH.flush();try{save()}catch(e){}}},
 fail(){if(LEV.k==='steam'){LEV.push=LEV.room();LEV.burst=D.FX.BURST_S;LEV.hit(A.HURT)}else{LEV.shard=D.FX.SHARD_S;LEV.hit(B.HURT)}if(W.LEVS)LEVS.fail(LEV.k);LEV.end(2)},
 // egy fix lépés
 tick(h){const o=LEV.o,k=LEV.k;if(k==='steam'){C.steam(o,LEV.r,h);if(o.p>=A.PK)LEV.fail();else if(C.steamDone(o))LEV.end(1)}
  else if(k==='reso'){C.reso(o,LEV.r,h);if(o.a>=B.AK)LEV.fail();else if(LEV.m>=LEV.len)LEV.end(1)}
  else if(k==='drift'&&S.st==='D'&&S.mode==='drill'){LEV.t+=h;C.drift(o,LEV.t,LEV.dir,h,W.BCH?BCH.k('c'):1);if(LEV.t>=G.LEN)LEV.end(LEV.ex>G.GOOD*LEV.m?2:1)}},
 frame(dt){if(LEV.S0!==S){LEV.S0=S;LEV.z=null;LEV.push=LEV.burst=LEV.shard=0;LEV.aut=false;LEV.stop()}
  if(!LEV.live()){if(LEV.i>=0)LEV.stop();return}if(W.PAU&&PAU.held)return;
  if(LEV.burst>0)LEV.burst=Math.max(0,LEV.burst-dt);if(LEV.shard>0)LEV.shard=Math.max(0,LEV.shard-dt);if(LEV.push>0)LEV.back(dt);
  if(!(typeof S.le==='number'&&S.le>=0))S.le=C.fix(S.le,S.max);
  if(LEV.i<0){if(S.mode!=='drill'||S.st!=='D'){LEV.w=0;return}const i=C.due(S.le,S.depth);if(i<0){LEV.w=0;return}if(S.depth-D.LIST[i].at>D.LATE_M){S.le=S.depth;return}
   if(SGN.i>=0||SGN.due()>=0||SGN.busy()||W.EPI&&!EPI.calm()||W.LAVA&&LAVA.in()||W.BIT&&BIT.broken()||W.DMG&&DMG.busy()){LEV.w=0;return}if((LEV.w+=dt)>=D.CALM_S)LEV.start(i);return}
  if(S.st==='H'||S.st==='U'||S.hp<=0||W.WIN&&WIN.on()||W.NET&&NET.falling||Math.abs(S.x-LEV.x0)>D.AWAY_M||S.depth<LEV.d0-D.AWAY_M){LEV.stop();return}
  const dd=Math.max(0,S.depth-LEV.ld);LEV.ld=S.depth;LEV.m+=dd;if(LEV.k==='drift')LEV.ex+=dd*(C.way(LEV.o.y)-1);
  LEV.r=LEV.load();LEV.acc+=dt;while(LEV.acc>=D.DT&&LEV.i>=0){LEV.acc-=D.DT;LEV.tick(D.DT)}
  if(LEV.i>=0&&W.LEVS&&(LEV.snd-=dt)<=0)LEV.snd=LEVS.run(LEV.k,LEV.lv(),LEV.dir*C.flow(LEV.t,1));},
 // a veszély mértéke 0–1 (a sáv töltése, hang, rajz)
 lv(){const o=LEV.o;return PHX.clamp(LEV.k==='steam'?o.p/A.PK:LEV.k==='reso'?o.a/B.AK:LEV.k==='drift'?Math.abs(o.y)/G.Y:0,0,1)},
 // a haladás szorzója lefelé fúrva (index.html step)
 spd(){return LEV.k==='drift'?1/C.way(LEV.o.y):1},
 // bal / jobb nyíl sodrás közben: ellenkormányzás a kanyarodás helyett (js/joy.js, js/keys.js)
 steer(d){if(LEV.k!=='drift'||S.st!=='D'||d!=='L'&&d!=='R')return false;LEV.o.u=d==='L'?-G.U:G.U;if(W.LEVS)LEVS.steer();return true},
 // koppintás a sávra: gőznél és rezgésnél megáll
 tap(){if(LEV.k!=='drift'&&LEV.drill()){if(W.JOY&&JOY.halt)JOY.halt();else go('idle')}},
 warn(){if(LEV.i<0)return null;const T=D.BAR,k=LEV.k,o=LEV.o,p=LEV.lv();let s;
  if(k==='drift')s=o.y<-G.DEAD?'driftL':o.y>G.DEAD?'driftR':'driftG';
  else if(k==='steam')s=LEV.r>0?(A.P0*LEV.r*o.q<A.PK&&p<1?'steamG':'steam'):p>A.P_SAFE?'steamW':'steamR';
  else s=LEV.r>0?(C.level(LEV.r)<B.OK?'resoG':'reso'):'resoW';
  WR.t=W.I18N&&I18N.tr?I18N.tr(T[s]):T[s];WR.p=p;WR.lv=p>.75&&(s==='steam'||s==='reso')?3:2;WR.g=s==='steamG'||s==='resoG'||s==='driftG';return WR}
};
W.LEV=LEV;
if(W.on)on('frame',dt=>{try{LEV.frame(Math.min(dt>0?dt:0,.1))}catch(e){if(W.DBG)DBG.err='réteghelyzet: '+(e&&e.message||e)}});
})(typeof window!=='undefined'?window:globalThis);
