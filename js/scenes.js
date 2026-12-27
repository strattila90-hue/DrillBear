/* DrillBear™ – a játékbeli átvezetők lejátszója (EPI, v7.85). Terv: docs/TERV_atvezetok.md. Adat: data/scenes.js, szabály: core/game/scenes.js (SCNC), rajz: render/scene/, zene és zörej: audio/scenes.js,
   stílus: ui/screens/scene.css. A színpadot (FSTG) és a hangsáv lejátszóját (FSCORE) a kisfilmmel közösen használja.
   Mentés: S.ep = {m: a látott jelenetek bitjei}; elhagyható mező, a régi mentésben a rekordmélységből áll elő. A jelenet alatt a játék áll (js/pause.js, index.html draw). */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('scenes');
const D=W.SCENES,C=W.SCNC,L=D.LIST,RES=172,CAP=2;
const err=e=>{try{DBG.err='jelenet: '+(e&&e.message||e)}catch(_){}};
const free=()=>{if(!EPI.on&&!(W.INTRO&&INTRO.on))try{FSCORE.free();FSTG.free()}catch(e){err(e)}};
const EPI={on:false,run:false,off:false,el:null,cv:null,e:null,i:-1,q:-1,t:0,ts:0,c:-1,w:0,cb:null,
 st(){const q=S.ep;if(q&&typeof q==='object'&&!Array.isArray(q)){q.m=C.mask(q.m,L.length);return q}return S.ep={m:C.old(L,+S.max||0,D.OLD_M,PHYSDATA.EARTH_R_M)}},
 enabled(){return S.set.ep!==0},
 // nyugodt pillanat: nincs riasztás, forduló, zuhanás, vontatás, omlás, pusztulás, nyitott ablak
 calm(){return S.st!=='H'&&!(S.hp<=0)&&(S.sbx===1||S.fuel>0)&&!S.bkh&&!(W.PAU&&(PAU.held||PAU.want()))&&!(W.WRN&&WRN.cur)&&!(W.TUT&&TUT.on)&&!(W.NET&&NET.falling)&&!(W.WIN&&WIN.on())&&!(W.SFP&&SFP.on())&&!(W.HYD&&HYD.seq)&&!(W.LIFT&&LIFT.seq)
  &&!(W.ARC&&ARC.pl)&&!(W.CLP&&CLP.pend)&&!(W.DMG&&DMG.B)&&!(W.FLIP&&FLIP.on)&&!(W.INTRO&&INTRO.on)&&!(W.CUT&&CUT.on)},
 // a képek betöltése a háttérben, még a fúrás alatt: a jelenet így fekete várakozás nélkül indul. Ha egy kép hiányzik, a jelenet kimarad, a játék megy tovább
 pi:-1,rdy:false,
 pre(i){if(EPI.pi===i)return;EPI.pi=i;EPI.rdy=false;const e=L[i];if(typeof Image==='undefined'){EPI.off=true;return}FSTG.load().then(ok=>ok?FSTG.more(EPI.pack(e)):ok).then(ok=>{if(EPI.pi===i){EPI.rdy=!!ok;if(!ok)EPI.off=true}},()=>{EPI.off=true})},
 pack(e){return e.P||(e.P={IMG:e.IMG,DIR:D.DIR,DUR:e.DUR,NT:()=>W.SCNOTES.list(e.id)})},
 // képkockánként: esedékes-e valami
 frame(dt){if(EPI.on||EPI.off||typeof S==='undefined'||!S||S.sbx===1||!W.FSTG||W.FAR&&FAR.side())return;const q=EPI.st(),i=C.due(L,q.m,S.max,S.depth,D.NEAR);if(i<0||L[i].st&&S.st!==L[i].st){EPI.w=0;return}
  if(!EPI.enabled()){q.m=C.pass(L,q.m,i);return}
  EPI.pre(i);if(L[i].id==='meet'&&W.GMO&&GMO.hold()){EPI.w=0;return}/* v7.86: előbb a találkozás (js/gromor.js) */if(!EPI.rdy||!EPI.calm()){EPI.w=0;return}if((EPI.w+=dt)<D.CALM_S)return;EPI.w=0;EPI.start(i,null,true)},
 // a Föld közepe (js/farside.js): igaz, ha a jelenet elindult, és utána hívja a cb-t
 core(cb){if(S.sbx===1||EPI.off)return false;const q=EPI.st(),i=L.findIndex(e=>e.at===null);if(i<0||q.m&(1<<i))return false;if(!EPI.enabled()){q.m=C.pass(L,q.m,i);return false}return EPI.start(i,cb,true)},
 // újranézés a Tudás fülről
 view(i){if(!L[i]||!(EPI.st().m&(1<<i)))return false;return EPI.start(i,null,false)},
 start(i,cb,auto){if(EPI.on||W.INTRO&&INTRO.on||typeof Image==='undefined'||typeof document==='undefined'||!document.body||!W.FSTG||!W.EPS||!L[i])return false;
  EPI.on=true;EPI.run=false;EPI.cb=cb||null;EPI.auto=!!auto;try{aInit();if(AC.state!=='running'&&AC.resume)AC.resume()}catch(e){}try{INTRO.mute(1)}catch(e){}
  const el=EPI.el=document.createElement('div');el.id='epOv';el.className='wait';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label',L[i].n);
  el.innerHTML='<canvas id="epCv" aria-hidden="true"></canvas><div class="epCap" aria-live="polite" hidden><b translate="no"></b><span></span></div><button type="button" class="du-btn du-btn--secondary du-btn--compact" id="epSkip">{i:skip}<span>Kihagyás</span></button>';
  document.body.appendChild(el);EPI.cv=el.querySelector('canvas');el.querySelector('#epSkip').addEventListener('click',e=>{e.stopPropagation();EPI.end()});
  try{if(W.PAU)PAU.hold()}catch(e){err(e)}FSTG.calm=!!(W.NAT&&NAT.reduced&&NAT.reduced());FSTG.res=RES;FSTG.cap=CAP;EPI.load(i);return true},
 load(i){const el=EPI.el,e=L[i];EPI.i=i;EPI.e=e;EPI.t=EPI.ts=0;EPI.c=EPI.q=-1;EPI.cap(-1);
  // a közös lapkészletű jelenetek (IMG ugyanaz a lista) egyszer töltődnek be
  const P=EPI.pack(e),K=EPI.K&&EPI.K.IMG===e.IMG?EPI.K:EPI.K=P;
  FSTG.load().then(ok=>ok?FSTG.more(K):ok).then(ok=>{if(!EPI.on||EPI.el!==el||EPI.i!==i)return;if(!ok)return EPI.fail();
   if(EPI.auto){const q=EPI.st();q.m=C.pass(L,q.m,i);try{save()}catch(x){}}
   try{EPI.paint(EPI.cv,0)}catch(x){err(x);return EPI.fail()}el.classList.remove('wait');try{FSCORE.use(P);FSCORE.start(typeof AC!=='undefined'&&AC||null,0)}catch(x){err(x)}if(!EPI.run){EPI.run=true;requestAnimationFrame(EPI.loop)}},()=>EPI.fail());
  setTimeout(()=>{if(EPI.on&&EPI.el===el&&!EPI.run)EPI.fail()},D.WAIT_MS)},
 // nem jött le minden kép: ebben a munkamenetben kimarad, és nem számít látottnak
 fail(){EPI.off=true;EPI.end()},
 end(){if(!EPI.on)return;EPI.on=EPI.run=false;const el=EPI.el,cb=EPI.cb;EPI.el=EPI.cv=EPI.e=EPI.cb=EPI.K=null;EPI.w=0;EPI.pi=-1;EPI.rdy=false;if(W.EPS)EPS.say=0;try{FSCORE.stop(.5)}catch(e){}try{INTRO.mute(0)}catch(e){}
  try{S.t=Date.now()}catch(e){}try{if(W.PAU)PAU.hold()}catch(e){err(e)}if(el){el.classList.add('out');setTimeout(()=>{try{el.remove()}catch(e){}free()},600)}if(cb)try{cb()}catch(e){err(e)}},
 loop(ts){if(!EPI.on||!EPI.run)return;requestAnimationFrame(EPI.loop);if(W.MOB&&MOB.due&&!MOB.due(ts))return;
  const d=EPI.ts?ts-EPI.ts:0;EPI.ts=ts;try{S.t=Date.now()}catch(e){}if(document.hidden)return;EPI.t+=d<0?0:d>100?.1:d/1000;
  try{const a=FSCORE.tick(EPI.t);EPI.t+=a>.05?.006:a<-.05?-.004:a*.1;if(EPI.t>=EPI.e.DUR){const n=C.next(L,EPI.i);if(n>=0&&EPI.auto){EPI.load(n);return}EPI.end();return}EPI.paint(EPI.cv,EPI.t);EPI.cap(EPI.c)}catch(e){err(e);EPI.end()}},
 // a jelenet egy pillanata adott vászonra (a videó és a tesztek is ezt hívják)
 paint(cv,t){const e=EPI.e,k=C.shot(e,t),s=e.SH[k],c=EPI.c=C.cap(e,t),G=FSTG;EPS.say=c<0?0:e.CP[c][2];G.bar=D.BAR;G.lk=null;G.rs=1;G.begin(cv,t);EPS.A[s[0]](t-s[1]);G.nor();G.vign(.45);G.grain(.09);G.fill('#000',FTL.ss(t,e.DUR-D.OUT_S,e.DUR));G.bars()},
 // felirat: csak váltáskor ír a lapra
 cap(c){if(c===EPI.q)return;EPI.q=c;const b=EPI.el&&EPI.el.querySelector('.epCap');if(!b)return;if(c<0){b.hidden=true;return}const q=EPI.e.CP[c],n=D.NAME[W.I18N&&I18N.lang]||D.NAME.hu;b.firstChild.textContent=n[q[2]-1];b.lastChild.textContent=q[3];b.className='epCap '+(q[2]===2?'lina':'max');b.hidden=false},
 // Tudás fül: a gyűjtemény
 html(){const m=EPI.st().m;return`<h3>{i:film} Jelenetek (${C.count(m)}/${L.length})</h3><div class="epG">${L.map((e,i)=>m&(1<<i)?`<button type="button" class="du-btn du-btn--secondary" onclick="EPI.view(${i})">{i:play}<span>${e.n}</span></button>`:'<button type="button" class="du-btn du-btn--secondary" disabled>???</button>').join('')}</div>`},
 // Esc: kihagyás; más billentyű nem jut el a játékhoz, a gomb Enterrel és szóközzel is működik
 key(e){if(!EPI.on)return;if(e.key==='Escape'){e.preventDefault();EPI.end()}e.stopImmediatePropagation()}
};
W.EPI=EPI;
try{EPI.off=localStorage.getItem('du_ep')==='0'}catch(e){}// a képkészítő eszközök kikapcsolják (tools/)
if(typeof document!=='undefined'&&document.addEventListener){document.addEventListener('keydown',EPI.key,true);document.addEventListener('visibilitychange',()=>{try{if(EPI.on&&!document.hidden&&AC&&AC.state!=='running'&&AC.resume)AC.resume()}catch(e){}})}
if(W.on)on('frame',dt=>{try{EPI.frame(dt>0?dt:0)}catch(e){err(e)}});
})(typeof window!=='undefined'?window:globalThis);
