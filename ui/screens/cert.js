/* DrillBear™ – az EGYETEMES OKLEVÉL (CERT): a túloldalra feljutó játékosé. Az áttörés után egyszer magától megjelenik, utána a Tudás fül tetejéről nyitható.
   Mentés: S.ct = {n: név, t: a feljutás ideje (ms), d: projektnap, f: ritka leletek, s: látta-e, v: a zárófilm elindult-e}. Rajz: render/cert.js, méretek: data/cert.js, stílus: ui/screens/cert.css. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('cert');
const D=W.CERTD,R=W.CERTR,L=(hu,en)=>{try{return W.I18N&&I18N.lang!=='hu'?I18N.tr(en):hu}catch(e){return hu}},fin=v=>typeof v==='number'&&isFinite(v);
const err=e=>{try{DBG.err='oklevél: '+(e&&e.message||e)}catch(_){}};
const CERT={on:false,el:null,V:null,t:0,w:0,px:null,
 // egy sor, vezérlőjelek és kettős szóköz nélkül, legfeljebb NAME_MAX betű
 clean(s){return[...String(s==null?'':s).replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069<>]/g,' ').replace(/\s+/g,' ').replace(/^ /,'')].slice(0,D.NAME_MAX).join('')},
 st(){const q=S.ct;if(!q||typeof q!=='object'||Array.isArray(q))return null;q.n=CERT.clean(q.n);if(!(fin(q.t)&&q.t>0&&q.t<8e15))q.t=Date.now();if(!(fin(q.d)&&q.d>=1))q.d=1;if(!(fin(q.f)&&q.f>=0))q.f=0;return q},
 finds(){let n=0;for(const f of[()=>Object.keys(S.disc||{}).length,()=>REL.count(),()=>CAV.count()])try{const v=f();if(fin(v))n+=v}catch(e){}return n},
 day(){try{const c=S.far&&S.far.c;let t=S.pc&&fin(S.pc.t)?S.pc.t:0;if(fin(c)&&c>0)t+=Math.max(0,Date.now()-c)/1e3;return Math.floor(t/86400)+1}catch(e){return 1}},
 // az áttörés pillanata: az adatok rögzülnek, az oklevél a gép kiérése után jelenik meg
 grant(){if(CERT.st())return false;S.ct={n:'',t:Date.now(),d:CERT.day(),f:CERT.finds(),s:0};CERT.w=0;return true},
 texts(){const q=CERT.st(),l=W.I18N&&I18N.lang||'hu',nf=v=>{try{return new Intl.NumberFormat(l==='ar'?'ar-u-nu-latn':l).format(v)}catch(e){return String(v)}},arc=!/^(ar|hi)$/.test(l);let dt='';try{dt=new Intl.DateTimeFormat(l==='ar'?'ar-u-nu-latn-ca-gregory':l,{year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(q.t))}catch(e){dt=new Date(q.t).toISOString().slice(0,10)}
  return{brand:'DRILLBEAR™',title:L('EGYETEMES OKLEVÉL','UNIVERSAL CERTIFICATE'),for:L('A Föld lakóinak nevében','On behalf of the people of Earth'),name:q.n.trim(),did:L('átszelte bolygónkat, és feljutott a túloldalra.','crossed our planet and came up on the far side.'),
   body:L('Tudományos eredményei hozzájárultak a Föld belső szerkezetének megismeréséhez. A mélyből felhozott ritka kincsek áttörést hoztak a tudományban és a mesterséges intelligenciában, egységes fizetési rendszert teremtettek, és elhozták az általános geopolitikai békét.','Their scientific achievements helped reveal the inner structure of the Earth. The rare treasures brought up from the deep led to breakthroughs in science and artificial intelligence, created a unified payment system and brought general geopolitical peace.'),
   cols:[[nf(D.KM)+' km',L('megtett mélység','depth travelled')],[nf(q.f),L('ritka lelet','rare finds')],[nf(q.d),L('projektnap','project day')]],cont:L('a Föld hét földrésze','the seven continents of the Earth'),date:dt,dated:L('kelt','dated'),sealA:arc?L('A FÖLD KÖZEPÉN ÁT','THROUGH THE EARTH\'S CENTRE'):'DRILLBEAR™',sealB:'6371 + 6371 KM',rtl:l==='ar'}},
 card(){return CERT.st()?`<button type="button" class="du-btn du-tile certC" onclick="CERT.open()"><img src="${D.IMG[0]}" alt=""><b>${L('Egyetemes oklevél','Universal certificate')}</b></button>`:''},
 open(){if(CERT.on||typeof document==='undefined'||!document.body)return false;const q=CERT.st();if(!q)return false;CERT.on=true;q.s=1;
  const el=CERT.el=document.createElement('div');el.id='certOv';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label',L('Egyetemes oklevél','Universal certificate'));
  el.innerHTML=`<canvas id="certCv" role="img"></canvas><button type="button" class="du-btn du-btn--secondary du-btn--icon du-btn--compact certX" aria-label="${L('Bezár','Close')}">{i:close}</button><div class="certB"><input id="certN" type="text" maxlength="${D.NAME_MAX}" autocomplete="off" spellcheck="false" enterkeyhint="done" placeholder="${L('Írd ide a neved','Write your name here')}" aria-label="${L('Írd ide a neved','Write your name here')}"><button type="button" class="du-btn du-btn--primary certS">{i:share} ${L('Mentés képként','Save as image')}</button></div>`;
  document.body.appendChild(el);const n=el.querySelector('#certN'),cv=el.querySelector('#certCv');n.value=q.n;
  n.addEventListener('input',()=>{q.n=CERT.clean(n.value);if(CERT.V)R.retext(CERT.V,CERT.texts())});n.addEventListener('change',()=>{n.value=q.n=CERT.clean(n.value).trim();if(CERT.V)R.retext(CERT.V,CERT.texts());try{save()}catch(e){}});n.addEventListener('keydown',e=>{if(e.key==='Enter')n.blur()});
  el.querySelector('.certX').addEventListener('click',CERT.close);el.querySelector('.certS').addEventListener('click',CERT.share);const mv=e=>{const r=cv.getBoundingClientRect();CERT.px=r.width?(e.clientX-r.left)/r.width:null};cv.addEventListener('pointermove',mv);cv.addEventListener('pointerdown',mv);
  CERT.t=0;CERT.V=null;const f=t=>document.fonts&&document.fonts.load?Promise.all(['700 40px "Zilla Slab"','600 40px "Zilla Slab"','400 30px "IBM Plex Sans"','600 30px "IBM Plex Sans"'].map(x=>document.fonts.load(x,t))).catch(()=>{}):Promise.resolve();
  const T=CERT.texts();Promise.all([R.load(),f(Object.values(T).flat(2).join('')+q.n)]).then(()=>{if(CERT.on){CERT.size();el.classList.add('in');CERT.snd();requestAnimationFrame(CERT.loop)}}).catch(e=>{err(e);CERT.close()});return true},
 snd(){try{if(W.MX&&MX.thud)MX.thud(.4,52);if(typeof ding==='function')ding();if(W.MX&&MX.hum)MX.hum(110,220,2.4,.05,.5,.1)}catch(e){}},
 close(){if(!CERT.on)return;CERT.on=false;const el=CERT.el;CERT.el=CERT.V=null;try{const n=el.querySelector('#certN');if(n&&S.ct)S.ct.n=CERT.clean(n.value).trim();save()}catch(e){}if(el){el.classList.remove('in');setTimeout(()=>el.remove(),260)}},
 size(){const c=CERT.el&&CERT.el.querySelector('#certCv');if(!c)return;const w=c.clientWidth,h=c.clientHeight,k=(D.W-2*D.CROP)/(D.H-2*D.CROP),cw=Math.min(w,h*k),dp=Math.min(2,W.devicePixelRatio||1),a=Math.min(D.W-2*D.CROP,Math.round(cw*dp));c.width=a;c.height=Math.round(a/k);CERT.V=R.view(c.width,c.height,CERT.texts())},
 loop(ts){if(!CERT.on||!CERT.V)return;const now=ts/1e3,dt=CERT.l?Math.min(.1,now-CERT.l):0;CERT.l=now;CERT.t+=dt;const still=W.NAT&&NAT.reduced&&NAT.reduced(),a=D.LIGHT[0],b=D.LIGHT[1],go=still?.45:a+(b-a)*(.5-.5*Math.cos(CERT.t/D.SWEEP_S*Math.PI*2)),to=CERT.px==null?go:a+(b-a)*CERT.px;CERT.u=CERT.u==null||still?to:CERT.u+(to-CERT.u)*Math.min(1,dt*4);
  try{R.paint(CERT.el.querySelector('#certCv').getContext('2d'),CERT.V,CERT.u)}catch(e){err(e);return CERT.close()}requestAnimationFrame(CERT.loop)},
 // teljes felbontású kép letöltése; az appban a megosztó ablak nyílik (mobile/shim/native-common.js)
 share(){try{const w=D.W-2*D.CROP,c=document.createElement('canvas');c.width=w;c.height=D.H-2*D.CROP;R.paint(c.getContext('2d'),R.view(c.width,c.height,CERT.texts()),.45);c.toBlob(b=>{if(!b)return;const a=document.createElement('a'),u=URL.createObjectURL(b);a.href=u;a.download='DrillBear-oklevel.png';a.click();setTimeout(()=>URL.revokeObjectURL(u),6e4)},'image/png')}catch(e){err(e)}},
 key(e){if(CERT.on&&e.key==='Escape'){e.preventDefault();e.stopPropagation();CERT.close()}},
 sim(){if(typeof S==='undefined'||!S||!S.ct||S.ct.s||CERT.on||S.depth>0||S.st!=='idle'||W.SFP&&SFP.on()||W.FLIP&&FLIP.on||W.WIN&&WIN.on())return;const n=Date.now();if(!CERT.w)CERT.w=n;else if(n-CERT.w>D.OPEN_S*1e3&&!(typeof tab!=='undefined'&&tab!==0)&&!(W.PAU&&PAU.held)){
  // előbb egyszer a teljes zárófilm (S.ct.v: már elindult), utána nyílik az oklevél; ha a film nem indul, egyből
  if(!S.ct.v){S.ct.v=1;try{save()}catch(e){}try{if(W.INTRO&&W.FILM&&FILM.FIN&&INTRO.start('fin')){CERT.w=0;return}}catch(e){err(e)}}CERT.open()}}
};
W.CERT=CERT;
if(typeof document!=='undefined'&&document.addEventListener)document.addEventListener('keydown',CERT.key,true);
if(W.addEventListener)W.addEventListener('resize',()=>{if(CERT.on&&CERT.V)try{CERT.size()}catch(e){err(e)}});
if(W.on){W.on('farside.out',()=>{try{CERT.grant()}catch(e){err(e)}});W.on('sim',()=>{try{CERT.sim()}catch(e){err(e)}})}
})(typeof window!=='undefined'?window:globalThis);
