/* DrillBear – találkozás Gro'Morral fúrás közben, 5150 km-en (GMO, v7.86; v7.87: lopakodás a lézerszkenneren). Terv: docs/TERV_lopakodas.md. Számok: data/gromor.js MEET, data/stealth.js;
   szabályok: core/game/gromor.js (GMOC), core/game/stealth.js (STLC); kép: render/scanner.js, kezelőfelület: ui/screens/scanner.js (GSC), hang: audio/gromor.js. Mentés: S.gr = {n, k, a, p, r}, elhagyható.
   Fúrva a határt átlépve a képernyő a szkennerre vált, a játék közben áll (js/pause.js cover). Nem támad: ahol hozzáér a géphez, ott omlik be a járat. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('gromor');
const D=W.GROMOR.MEET,T=W.STEALTH,C=W.GMOC,Q=W.STLC,DT=1/60,GIFT_W=20,WIN_S=1.5;
const err=e=>{if(W.DBG)DBG.err='gromor: '+(e&&e.message||e)};
const gift=()=>{const i=W.SCENES?SCENES.LIST.findIndex(e=>e.id==='gift'):-1;return i>=0?1<<i:0};
const hap=p=>{try{if(W.NAT&&NAT.hap)NAT.hap(p)}catch(e){}};
const GMO={on:false,off:false,full:true,dir:1,run:false,sim:null,beatT:0,beatK:0,near:0,st0:'D',want:0,S0:null,pd:NaN,ac:0,won:0,_g:0,_f:0,_m:0,
 st(){const q=S.gr;if(q&&q===GMO.ok)return q;return GMO.ok=S.gr=C.fix(q,!!(W.EPI&&EPI.st().m&gift())||S.depth>=D.AT_M||W.FAR&&FAR.side()===1)},
 live(){return !GMO.off&&typeof S!=='undefined'&&!!S&&S.sbx!==1},
 // a határon túl megtett út a haladás irányában, m
 s(){return(S.depth-D.AT_M)*GMO.dir},
 // a 6. jelenet (data/scenes.js) csak az átjutás után indulhat
 hold(){return GMO.live()&&!GMO.st().k},
 // a kristály hatása (js/geomech.js)
 k(){return typeof S!=='undefined'&&S&&S.gr&&S.gr.k?D.HEAT_K:0},
 code(){return(GMO.dir<0?2:1)+(W.FAR&&FAR.side()?2:0)},
 // fizikai lépés után: fúrva átlépte-e a határt
 step(){if(GMO.S0!==S||!GMO.live()){GMO.S0=S;GMO.pd=S.depth;if(GMO.on)GMO.end();return}const a=GMO.pd,b=S.depth;GMO.pd=b;if(GMO.on||S.mode!=='drill'||a===b)return;const A=D.AT_M;
  if(a<A&&b>=A)GMO.dir=1;else if(a>A&&b<=A)GMO.dir=-1;else return;GMO.st().a=GMO.code()},
 // félbemaradt vagy most esedékes találkozás; csak nyugodt pillanatban, fúrás közben indul
 due(){const q=GMO.st(),a=q.a,far=!!(W.FAR&&FAR.side());if(!a)return false;if((a>2)!==far){q.a=0;if(a===1)GMO.missed();return false}GMO.dir=a%2?1:-1;if(GMO.s()>D.SKIP_M){GMO.missed();return false}if(S.mode!=='drill'||S.st==='idle')return false;return GMO.s()>=0&&(!W.EPI||EPI.calm())},
 // távollétben átfutott rajta: továbbengedte
 missed(){const q=GMO.st();q.a=0;q.n++;if(!q.k){q.k=1;GMO.want=GIFT_W}},
 // az első, lefelé vezető találkozáson áll össze a pikkely; a többi rövidebb
 start(){const q=GMO.st();GMO.full=!q.r&&GMO.dir>0&&!(W.FAR&&FAR.side());GMO.st0=S.st;S.st='idle';S.mode='';GMO.sim=Q.make(Math.random()*2147483646,GMO.full?T.NEED:T.NEED_SHORT,GMO.full?q.p:0);
  GMO.on=true;GMO.run=false;GMO.ac=GMO.won=0;GMO._g=GMO.sim.got;GMO._f=GMO._m=0;try{if(W.STO)STO.close()}catch(e){}if(W.GMOS)GMOS.open();hap([60,120,60]);try{save()}catch(e){}if(W.GSC)GSC.open()},
 end(){GMO.on=GMO.run=false;GMO.sim=null;if(W.GSC)GSC.close();try{S.t=Date.now();if(W.PAU)PAU.hold()}catch(e){err(e)}},
 // HAZA: a felvett darabok megmaradnak, legközelebb innen folytatja
 leave(){if(!GMO.on)return;const q=GMO.st();if(GMO.full)q.p=GMO.sim.got;GMO.end();try{save()}catch(e){}if(S.st!=='H')try{lvH()}catch(e){err(e)}},
 pass(){if(!GMO.on)return;const q=GMO.st(),st=GMO.st0,first=!q.k,L=GMO.sim.y;if(GMO.full)q.r=1;q.n++;q.a=q.p=0;q.k=1;GMO.end();GMO.beatK=0;try{GMO.move(L)}catch(e){err(e)}if(S.st==='idle'&&S.fuel>0){S.st=st;S.mode=''}
  if(first)GMO.want=GIFT_W;try{msg("{i:check} Gro'Mor továbbengedett.")}catch(e){}if(W.GMOS)GMOS.pass();try{save()}catch(e){}},
 // a szkenneren megtett út valódi méter: ennyivel jutott tovább a gép
 move(L){L=Math.max(0,PHX.fin(L,0));if(!(L>0))return;const u=GMO.dir>0,d0=S.depth,m=u?'D':'U',t=S.tr[S.tr.length-1];S.depth=Math.max(1,d0+(u?L:-L));L=Math.abs(S.depth-d0);if(t&&t[0]===m)t[1]+=L;else S.tr.push([m,L]);
  const g=S.tn[S.tn.length-1];if(g&&g[0]===S.x&&g[2]===S.x&&g[3]===d0&&(g[3]>g[1])===u){g[3]=S.depth;g[4]=TNL.now()}else{S.tn.push([S.x,d0,S.x,S.depth,TNL.now()]);if(S.tn.length>PHYSDATA.TUN_MAX)S.tn.shift()}
  if(S.depth>S.max)S.max=S.depth;S.ahd=m;GMO.pd=S.depth;if(W.FAR)FAR.eye()},
 // ---- képkocka ----
 frame(dt){if(!GMO.live()){if(GMO.on)GMO.end();GMO.near=0;return}if(GMO.on){GMO.near=0;GMO.tick(dt);if(GMO.on&&W.GSC)GSC.frame(dt);return}
  if(W.PAU&&PAU.held||W.EPI&&EPI.on)return;if(GMO.due()){GMO.start();return}GMO.gifts(dt);GMO.pulse(dt)},
 tick(dt){const s=GMO.sim;if(!GMO.run)return;if(s.won){if((GMO.won+=dt)>=WIN_S){GMO.run=false;if(!W.GSC||!GSC.win())GMO.pass()}return}
  GMO.ac=Math.min(.1,GMO.ac+dt);while(GMO.ac>=DT){GMO.ac-=DT;Q.step(s,DT)}
  // események: darab, omlás, meghallotta, a szonda elcsalta
  if(s.got!==GMO._g){GMO._g=s.got;if(GMO.full)GMO.st().p=s.won?0:s.got;if(W.GMOS)GMOS.piece(s.got,s.need);hap([20])}
  const f=s.fall>0?1:0;if(f!==GMO._f){GMO._f=f;if(f){S.hp=C.hurt(S.hp);if(W.GMOS)GMOS.fall();hap([40,40,90])}}
  if(s.mood!==GMO._m){GMO._m=s.mood;if(s.mood&&W.GMOS)s.mood===1?GMOS.hear():GMOS.call()}},
 // szívdobbanás a határ előtt: közeledve erősödik
 pulse(dt){const up=W.FAR&&FAR.asc(),s=up?D.AT_M-S.depth:S.depth-D.AT_M,dr=S.st!=='idle'&&S.mode==='drill';GMO.near=dr&&(S.st==='D'||up)?C.near(s):0;GMO.beatK=Math.max(0,GMO.beatK-dt/.7);
  if(!(GMO.near>0)){GMO.beatT=0;return}if((GMO.beatT-=dt)>0)return;GMO.beatT=C.beat(GMO.near);GMO.beatK=1;if(W.GMOS)GMOS.beat(.25+.75*GMO.near)},
 // a kristály kártyája: a 7. jelenet után; ha az nem indul el, GIFT_W mp múlva magától
 gifts(dt){if(!(GMO.want>0))return;const seen=!W.EPI||EPI.off||!EPI.enabled()||EPI.st().m&gift();if(!seen&&(GMO.want-=dt)>0)return;GMO.want=0;try{ding()}catch(e){}try{msg("{i:crystal} Kristály a magból: a hő kevésbé lassítja és koptatja a fúrófejet.",1)}catch(e){}if(W.GMOU)GMOU.card()}
};
W.GMO=GMO;
try{GMO.off=localStorage.getItem('du_ep')==='0'}catch(e){}// a képkészítő eszközök kikapcsolják (tools/)
if(W.on){on('step',()=>{try{GMO.step()}catch(e){err(e)}});on('frame',dt=>{try{GMO.frame(Math.min(dt>0?dt:0,.1))}catch(e){err(e)}})}
})(typeof window!=='undefined'?window:globalThis);
