/* DrillBear – találkozás Gro'Morral fúrás közben, 5150 km-en (GMO, v7.86). Terv: docs/TERV_talalkozas.md. Számok: data/gromor.js MEET, szabályok: core/game/gromor.js (GMOC),
   rajz: render/gromor.js, jelző: ui/screens/gromor.js, hang: audio/gromor.js. Mentés: S.gr = {n, k, a}, elhagyható.
   Fúrva a határt átlépve indul: a gép megáll, a szem kinyílik. Nem támad: ha túl zajos a gép, megmozdul, és a járat omlik be. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('gromor');
const D=W.GROMOR.MEET,C=W.GMOC,DT=1/60,GIFT_W=20;
const O={t:0,a:0,p:0};
const err=e=>{if(W.DBG)DBG.err='gromor: '+(e&&e.message||e)};
const red=()=>!!(W.NAT&&NAT.reduced&&NAT.reduced());
const gift=()=>{const i=W.SCENES?SCENES.LIST.findIndex(e=>e.id==='gift'):-1;return i>=0?1<<i:0};
const GMO={O,on:false,off:false,full:true,dir:1,q:false,vis:0,oy:0,fall:0,cut:false,beatT:0,beatK:0,near:0,N:0,st0:'D',was:true,want:0,S0:null,pd:NaN,ac:0,
 st(){const q=S.gr;if(q&&q===GMO.ok)return q;return GMO.ok=S.gr=C.fix(q,!!(W.EPI&&EPI.st().m&gift())||S.depth>=D.AT_M||W.FAR&&FAR.side()===1)},
 live(){return !GMO.off&&typeof S!=='undefined'&&!!S&&S.sbx!==1},
 // a határon túl megtett út a haladás irányában, m
 s(){return(S.depth-D.AT_M)*GMO.dir},
 // a 6. jelenet (data/scenes.js) csak az átjutás után indulhat
 hold(){return GMO.live()&&!GMO.st().k},
 // a kristály hatása (js/geomech.js)
 k(){return typeof S!=='undefined'&&S&&S.gr&&S.gr.k?D.HEAT_K:0},
 // Csendes fúrás: a relatív terhelés, vagy -1 (js/wob.js); a játékos beállítását nem írja át
 wob(){return GMO.on&&GMO.q&&W.WOB?C.quiet(WOB.last.wOpt,S.rp):-1},
 code(){return(GMO.dir<0?2:1)+(W.FAR&&FAR.side()?2:0)},
 // fizikai lépés után: fúrva átlépte-e a határt
 step(){if(GMO.S0!==S||!GMO.live()){GMO.S0=S;GMO.pd=S.depth;if(GMO.on)GMO.end();return}const a=GMO.pd,b=S.depth;GMO.pd=b;if(GMO.on||S.mode!=='drill'||a===b)return;const A=D.AT_M;
  if(a<A&&b>=A)GMO.dir=1;else if(a>A&&b<=A)GMO.dir=-1;else return;GMO.st().a=GMO.code()},
 // félbemaradt vagy most esedékes találkozás; csak nyugodt pillanatban, fúrás közben indul
 due(){const q=GMO.st(),a=q.a,far=!!(W.FAR&&FAR.side());if(!a)return false;if((a>2)!==far){q.a=0;if(a===1)GMO.missed();return false}GMO.dir=a%2?1:-1;if(GMO.s()>D.SKIP_M){GMO.missed();return false}if(S.mode!=='drill'||S.st==='idle')return false;return GMO.s()>=0&&(!W.EPI||EPI.calm())},
 // távollétben átfutott rajta: továbbengedte
 missed(){const q=GMO.st();q.a=0;q.n++;if(!q.k){q.k=1;GMO.want=GIFT_W}},
 start(){const q=GMO.st();O.t=O.a=O.p=0;GMO.on=true;GMO.q=false;GMO.ac=0;GMO.N=0;GMO.fall=0;GMO.was=true;GMO.full=!q.n&&!q.k&&GMO.dir>0;GMO.st0=S.st;S.st='idle';S.mode='';
  try{if(W.STO)STO.close()}catch(e){}try{msg("{i:warn} Gro'Mor figyel. Állj meg, vagy fúrj csendesen!",1)}catch(e){}if(W.GMOS)GMOS.open();try{if(W.NAT&&NAT.hap)NAT.hap([60,120,60])}catch(e){}try{save()}catch(e){}},
 end(){GMO.on=false;GMO.q=false;GMO.fall=0;GMO.N=0},
 // megszakad: hazaút, csörlő, lift, zuhanás, pusztulás, visszafordulás; legközelebb elölről
 gone(){return S.st==='H'||!(S.depth>0)||(W.WIN&&WIN.on())||(W.LIFT&&LIFT.seq)||(W.NET&&NET.falling)||(W.DMG&&DMG.B)||(W.FLIP&&FLIP.on)||GMO.s()<-D.LEAVE_M},
 pass(){const q=GMO.st(),st=GMO.st0,first=!q.k;q.n++;q.a=0;q.k=1;GMO.end();GMO.beatK=0;if(S.st==='idle'&&S.fuel>0){S.st=st;S.mode=''}
  if(first)GMO.want=GIFT_W;try{msg("{i:check} Gro'Mor továbbengedett.")}catch(e){}if(W.GMOS)GMOS.pass();try{save()}catch(e){}},
 // ---- omlás ----
 drop(){GMO.fall=1e-6;GMO.cut=false;GMO.q=false;S.st='idle';S.mode='';if(W.GMOS)GMOS.fall();try{if(W.SHK)SHK.boom(S.x,S.depth-GMO.dir*4,.9)}catch(e){err(e)}try{if(!red()&&W.NAT&&NAT.hap)NAT.hap([40,40,90])}catch(e){}},
 falling(dt){GMO.fall+=dt;S.st='idle';S.mode='';if(!red()&&W.NET&&GMO.fall<D.FALL_CUT_S)NET.shake=Math.max(NET.shake||0,.5);
  if(!GMO.cut&&GMO.fall>=D.FALL_CUT_S){GMO.cut=true;GMO.slide(C.back(GMO.s()));S.hp=C.hurt(S.hp)}
  if(GMO.fall>=D.FALL_S){GMO.st().a=0;GMO.end();GMO.pd=S.depth;try{msg("{i:rock} Gro'Mor megmozdult, beomlott a járat. Most csendesebben!")}catch(e){}try{save()}catch(e){}}},
 // a gép a saját útján csúszik vissza; a mögötte maradó járat beomlik
 slide(L){const tr=S.tr;let left=L;try{if(W.ARC){ARC.pl=null;ARC.df=null}}catch(e){}
  while(left>1e-6&&tr.length){const t=tr[tr.length-1],u=Math.min(left,t[1]),m=t[0];S.x-=m==='R'?u:m==='L'?-u:0;S.depth-=m==='D'?u:m==='U'?-u:0;t[1]-=u;left-=u;if(t[1]<1e-6)tr.pop()}
  S.depth=Math.max(1,S.depth);GMO.fill(L-left);const t=tr[tr.length-1];if(t&&t[0]!=='x')S.ahd=t[0];try{if(W.FAR)FAR.eye()}catch(e){err(e)}},
 fill(L){const old=S.tn,out=new Set(),keep=old.slice();while(L>1e-6&&keep.length){const g=keep[keep.length-1],l=Math.hypot(g[2]-g[0],g[3]-g[1]);out.add(g);keep.pop();if(l>L){const k=1-L/l;keep.push([g[0],g[1],g[0]+(g[2]-g[0])*k,g[1]+(g[3]-g[1])*k,g[4]]);break}L-=l}
  if(!out.size)return;try{if(W.WCH&&WCH.drop)WCH.drop(old,keep,out)}catch(e){err(e)}S.tn=keep},
 // ---- képkocka ----
 frame(dt){if(!GMO.live()){if(GMO.on)GMO.end();GMO.vis=GMO.oy=GMO.near=0;return}const q=GMO.st(),run=!(W.PAU&&PAU.held)&&!(W.EPI&&EPI.on);
  if(run){if(GMO.fall>0)GMO.falling(dt);else if(GMO.on){if(GMO.gone())GMO.end();else GMO.tick(dt)}else if(GMO.due())GMO.start();GMO.gifts(dt)}
  const g=(GMO.on?1:-1)*dt/D.FADE_S;GMO.vis=PHX.clamp(GMO.vis+g,0,1);const v=GMO.vis;GMO.oy=-GMO.dir*D.LIFT_PX*v*v*(3-2*v);
  if(run)GMO.pulse(dt,q);if(W.GMOU)GMOU.frame(dt)},
 tick(dt){const dr=S.st!=='idle'&&S.mode==='drill'&&(typeof tab==='undefined'||tab===0),l=W.WOB?WOB.last:null;GMO.N=dr&&l?C.noise(l.w,l.wOpt,W.RPM?S.rp:D.RPM0):0;const f=dr&&l?l.fWob:0;
  GMO.ac=Math.min(.25,GMO.ac+dt);while(GMO.ac>=DT){GMO.ac-=DT;const r=C.step(O,DT,GMO.N,f,GMO.full);if(r===1)return GMO.pass();if(r===2)return GMO.drop()}
  const w=C.watch(O.t);if(w!==GMO.was){GMO.was=w;if(W.GMOS)w?GMOS.open():GMOS.slide()}},
 // szívdobbanás: közeledve erősödik
 pulse(dt,q){const up=W.FAR&&FAR.asc(),s=up?D.AT_M-S.depth:S.depth-D.AT_M,dr=S.st!=='idle'&&S.mode==='drill';GMO.near=GMO.on?1:dr&&(S.st==='D'||up)?C.near(s):0;GMO.beatK=Math.max(0,GMO.beatK-dt/.7);
  if(!(GMO.near>0)){GMO.beatT=0;return}if((GMO.beatT-=dt)>0)return;GMO.beatT=C.beat(GMO.near);GMO.beatK=1;if(W.GMOS)GMOS.beat(.25+.75*GMO.near)},
 // a kristály kártyája: a 7. jelenet után; ha az nem indul el, GIFT_W mp múlva magától
 gifts(dt){if(!(GMO.want>0))return;const seen=!W.EPI||EPI.off||!EPI.enabled()||EPI.st().m&gift();if(!seen&&(GMO.want-=dt)>0)return;GMO.want=0;try{ding()}catch(e){}try{msg("{i:crystal} Kristály a magból: a hő kevésbé lassítja és koptatja a fúrófejet.",1)}catch(e){}if(W.GMOU)GMOU.card()},
 // a jelző gombja: csendesen fúr, újra megnyomva megáll
 quiet(){if(!GMO.on||GMO.fall>0)return;GMO.q=!GMO.q;if(GMO.q&&S.st==='idle')go(GMO.st0);else if(!GMO.q&&S.st!=='idle')go('idle')}
};
W.GMO=GMO;
try{GMO.off=localStorage.getItem('du_ep')==='0'}catch(e){}// a képkészítő eszközök kikapcsolják (tools/)
if(W.on){on('step',()=>{try{GMO.step()}catch(e){err(e)}});on('frame',dt=>{try{GMO.frame(Math.min(dt>0?dt:0,.1))}catch(e){err(e)}})}
})(typeof window!=='undefined'?window:globalThis);
