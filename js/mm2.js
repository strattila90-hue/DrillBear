/* DrillUp Core Quest – főmenü v3 (v5.88), v7.32-től DrillBear logóval.
   Szegecselt, csiszolt sötét acél panelek borostyán/arany fényekkel; háttérben a M.E.D.V.E. (assets/medve_hero.jpg),
   mögötte rajzolt barlang izzó magmarepedésekkel, lebegő porral, parázzsal és a fúrófejnél pattogó szikrákkal.
   Minden adat a valódi játékállapotból jön (S): mélység, réteg, egyenleg, rekord, felszerelés, verzió.
   Logó és reteszes indítógomb: js/mmlogo.js. Gombok: FOLYTATÁS (nyomva tartva; hideMM), ÚJ JÁTÉK (üres helyre), MENTÉSEIM (js/slots.js),
   KÜLDETÉSEK (QS: napi és heti kihívások), BEÁLLÍTÁSOK (a meglévő showMM('set')), profil (statisztika, alkalmazás-linkek).
   A háttér a főciklusból, a heroTick-en át rajzolódik (~30 fps), csak amíg a menü látszik; a minőség-szabályzót (Gov) követi. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('mm2');
const cl=(v,a,b)=>v<a?a:v>b?b:v;
const EN=()=>!!(W.I18N&&I18N.lang!=='hu'),L=(hu,en)=>EN()?en:hu;
const tr=s=>{try{return W.I18N&&I18N.tr&&EN()?I18N.tr(s):s}catch(e){return s}};
// számformátum: magyarul nem törő szóköz + tizedesvessző (4 694,2), angolul vessző + pont (4,694.2)
const num=(n,d=0)=>{const v=Number(n)||0,[i,f]=Math.abs(v).toFixed(d).split('.'),sep=W.I18N?I18N.th:' ';return(v<0?'−':'')+i.replace(/\B(?=(\d{3})+(?!\d))/g,sep)+(f?(W.I18N?I18N.dc:',')+f:'')};
const dist=m=>m<1e4?num(m,1)+' m':num(m/1e3,1)+' km';
const pct=p=>num(p,p<1?3:p<10?2:1)+'%';
const money=n=>num(Math.round(n))+' Ft';
const nm=s=>tr(String(s||'').split(' (')[0]);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const g=(f,d)=>{try{return f()}catch(e){return d}};
const RK=()=>typeof R!=='undefined'?R:6371e3;

/* ---------- ikonok (narancs vektor) ---------- */
const GEAR='M13.7 2l.5 2.6a8 8 0 0 1 2 1.2l2.5-.9 1.7 2.9-2 1.7a8 8 0 0 1 0 2.3l2 1.8-1.7 2.9-2.5-.9a8 8 0 0 1-2 1.2l-.5 2.6h-3.4l-.5-2.6a8 8 0 0 1-2-1.2l-2.5.9-1.7-2.9 2-1.8a8 8 0 0 1 0-2.3l-2-1.7 1.7-2.9 2.5.9a8 8 0 0 1 2-1.2l.5-2.6zM12 8.6a3.4 3.4 0 1 0 0 6.8 3.4 3.4 0 0 0 0-6.8z';
const IC={
 play:'<svg viewBox="0 0 24 24"><defs><linearGradient id="m3pg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe7a0"/><stop offset="1" stop-color="#f29a1c"/></linearGradient></defs><path d="M5 3.5v17L20.5 12z" fill="url(#m3pg)" stroke="#4a2d06" stroke-width="1.2" stroke-linejoin="round"/></svg>',
 newg:'<svg viewBox="0 0 24 24"><path fill="#f3a531" d="M10 2.5l1.6 4.9 4.9 1.6-4.9 1.6L10 15.5l-1.6-4.9L3.5 9l4.9-1.6zM18 13l.9 2.6 2.6.9-2.6.9L18 20l-.9-2.6-2.6-.9 2.6-.9zM18.5 2l.6 1.6 1.6.6-1.6.6-.6 1.6-.6-1.6-1.6-.6 1.6-.6z"/></svg>',
 sav:'<svg viewBox="0 0 24 24"><path fill="#f3a531" d="M3 5a2 2 0 0 1 2-2h11.5L21 7.500V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path fill="#2a1a08" d="M7 3h8.500v5.500H7zM6.500 12.500h11V21h-11z"/><path d="M12.800 4.300v2.900M9 15.300h6M9 18h6" stroke="#ffd27a" stroke-width="1.500" stroke-linecap="round"/></svg>',
 back:'<svg viewBox="0 0 24 24"><path d="M9.500 5.500L4 11l5.500 5.500M4.800 11H15a5 5 0 0 1 0 10h-3" fill="none" stroke="#f3a531" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
 miss:'<svg viewBox="0 0 24 24"><rect x="4" y="3.5" width="16" height="18" rx="2.2" fill="#f3a531"/><rect x="8.5" y="2" width="7" height="3.6" rx="1.2" fill="#ffd27a" stroke="#2a1a08" stroke-width=".8"/><path d="M7.3 10.2l1.4 1.4 2.3-2.6M7.3 15.7l1.4 1.4 2.3-2.6" stroke="#2a1a08" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M13 10.5h4M13 16h4" stroke="#2a1a08" stroke-width="1.6" stroke-linecap="round"/></svg>',
 set:'<svg viewBox="0 0 24 24"><path fill="#f3a531" fill-rule="evenodd" d="'+GEAR+'"/></svg>',
 prof:'<svg viewBox="0 0 24 24" fill="none" stroke="#f3a531" stroke-width="1.8"><circle cx="12" cy="12" r="9.2"/><circle cx="12" cy="9.6" r="3.3"/><path d="M5.8 18.4c1.4-2.4 3.6-3.6 6.2-3.6s4.8 1.2 6.2 3.6" stroke-linecap="round"/></svg>',
 share:'<svg viewBox="0 0 24 24"><path d="M8.6 10.7l6.8-3.6M8.6 13.3l6.8 3.6" stroke="#f3a531" stroke-width="1.9"/><circle cx="6.3" cy="12" r="2.9" fill="#f3a531"/><circle cx="17.8" cy="5.8" r="2.9" fill="#f3a531"/><circle cx="17.8" cy="18.2" r="2.9" fill="#f3a531"/></svg>',
 chip:'<svg viewBox="0 0 24 24" fill="none" stroke="#f3a531" stroke-width="1.5"><rect x="6.5" y="6.5" width="11" height="11" rx="1.5"/><rect x="9.5" y="9.5" width="5" height="5" fill="#f3a531" stroke="none" opacity=".75"/><path d="M9 3v3.5M12 3v3.5M15 3v3.5M9 17.5V21M12 17.5V21M15 17.5V21M3 9h3.5M3 12h3.5M3 15h3.5M17.5 9H21M17.5 12H21M17.5 15H21" stroke-linecap="round"/></svg>',
 coins:'<svg viewBox="0 0 32 32"><defs><linearGradient id="m3cg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff1b8"/><stop offset=".5" stop-color="#f2b53a"/><stop offset="1" stop-color="#9a5e0e"/></linearGradient></defs><ellipse cx="12" cy="24" rx="9" ry="3.4" fill="#7a4a0a"/><rect x="3" y="18" width="18" height="6" fill="url(#m3cg)"/><ellipse cx="12" cy="18" rx="9" ry="3.4" fill="#ffe08a" stroke="#a8670f" stroke-width=".8"/><ellipse cx="21" cy="19" rx="8" ry="3" fill="#7a4a0a"/><rect x="13" y="12" width="16" height="7" fill="url(#m3cg)"/><ellipse cx="21" cy="12" rx="8" ry="3" fill="#ffe08a" stroke="#a8670f" stroke-width=".8"/><ellipse cx="14" cy="10" rx="7.5" ry="2.8" fill="#7a4a0a"/><rect x="6.5" y="5" width="15" height="5" fill="url(#m3cg)"/><ellipse cx="14" cy="5" rx="7.5" ry="2.8" fill="#fff0b0" stroke="#a8670f" stroke-width=".8"/></svg>',
 ok:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#8a8378"/><path d="M7 12.4l3.2 3.1L17.2 8.6" stroke="#1a1714" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
 upd:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#f3a531"/><path d="M12 17V8M8 11.5l4-4 4 4" stroke="#2a1a08" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
 f:'<svg viewBox="0 0 24 24"><path fill="#f3a531" d="M3 9h7l2-2h3l7 5-7 5h-3l-2-2H3z"/><path d="M13 9.5l2 5M16 9.8l1.4 3.6" stroke="#2a1a08" stroke-width="1.2"/></svg>',
 d:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5" fill="none" stroke="#f3a531" stroke-width="2"/><g fill="#f3a531">'+[0,1,2,3,4,5].map(i=>'<path transform="rotate('+i*60+' 12 12)" d="M12 12c0-4 1.5-6 3.5-6.5-.3 2.5-1.3 4.6-3.5 6.5z"/>').join('')+'</g><circle cx="12" cy="12" r="1.8" fill="#2a1a08" stroke="#f3a531"/></svg>',
 h:'<svg viewBox="0 0 24 24"><path fill="#f3a531" d="M12 2.5l8 3v6c0 5-3.4 8.6-8 10-4.6-1.4-8-5-8-10v-6z"/><path d="M12 5.5v13M7 9h10" stroke="#2a1a08" stroke-width="1.2"/></svg>',
 t:'<svg viewBox="0 0 24 24"><rect x="5" y="5" width="14" height="16" rx="3" fill="#f3a531"/><rect x="9" y="2.5" width="6" height="3.5" rx="1" fill="#ffd27a"/><path d="M8 12h8M8 16h8" stroke="#2a1a08" stroke-width="1.4"/></svg>',
 c:'<svg viewBox="0 0 24 24"><path fill="#f3a531" d="M3 8l9-4.5L21 8v9l-9 4.5L3 17z"/><path d="M3 8l9 4.5L21 8M12 12.5v9" stroke="#2a1a08" stroke-width="1.3" fill="none"/></svg>',
 g:'<svg viewBox="0 0 24 24"><path fill="#f3a531" d="M13.5 2L5 13.5h6L9.5 22 19 9.5h-6.2z"/></svg>',
 /* v6.13: apró fúrógép a haladási csíkon, frissítés-nyíl, profil-jelvény */
 rig:'<svg viewBox="0 0 44 22"><rect x="2" y="15" width="24" height="5" rx="2.5" fill="#3a2a1a" stroke="#1a1006"/><circle cx="6" cy="17.5" r="1.6" fill="#D4A359"/><circle cx="14" cy="17.5" r="1.6" fill="#D4A359"/><circle cx="22" cy="17.5" r="1.6" fill="#D4A359"/><rect x="3" y="6" width="25" height="9" rx="2" fill="#a8742c" stroke="#2a1a06"/><rect x="6" y="8" width="7" height="4" rx="1" fill="#ffd27a"/><rect x="9" y="2" width="3" height="5" fill="#5a3a14"/><path d="M28 5.5h4l10 5.5-10 5.5h-4z" fill="#cfcac0" stroke="#2a1a06"/><path d="M32 7.5l2 7M35.5 9l1.2 4" stroke="#6a5a48" stroke-width="1.1"/></svg>',
 ref:'<svg viewBox="0 0 24 24"><path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><path d="M20.5 3.5v5.2h-5.2z" fill="currentColor"/></svg>',
 pb:'<svg viewBox="0 0 24 24"><circle cx="12" cy="8.6" r="4" fill="#2a1a06"/><path d="M4.5 20.5c1.3-4 4.2-6 7.5-6s6.2 2 7.5 6z" fill="#2a1a06"/></svg>'};

/* stílus: ui/screens/mainmenu.css */

/* ---------- adatok a játékállapotból ---------- */
function data(){
 const d=+S.depth||0,mx=Math.max(+S.max||0,d),Ly=g(()=>layer(d),null),lp=Ly?cl((d-Ly[1])/Math.max(1,Ly[2]-Ly[1]),0,1):0;
 return{d,mx,ground:Ly?nm(Ly[0]).toUpperCase():'–',lp,cash:+S.cash||0,core:cl(mx/RK()*100,0,100),
  has:(S.max>0||S.cash!=25e4),
  eq:[g(()=>nm(HD[S.u.f][0]),''),g(()=>nm(D[S.u.d][0]),''),g(()=>nm(H[S.u.h][0]),'')]}}
const ver=()=>'v'+(typeof VER!=='undefined'?VER:'')+(W.NAPP&&NAPP.build?'.'+NAPP.build:'');

function html(){if(W.LATCH)LATCH.reset();const o=data(),sb=SLOTS.act()==='x',N=10,on=Math.max(1,Math.round(o.lp*N));
 const seg=Array.from({length:N},(_,i)=>`<span class="${i<on?'on':''}${i===on-1?' sc':''}"></span>`).join('');
 const up=MM2.upd;
 return`<canvas id="mc"></canvas><div class="m3" style="${LOGO.vars()}"><img class="m3hero" id="m3hero" alt="" src="${LOGO.hero()}" onload="MM2.place()"><div class="m3vig"></div>
<div class="m3s">
 <div class="m3hud"><div class="m3hl" role="button" tabindex="0" onclick="MM2.open('prof')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();MM2.open('prof')}" aria-label="${L('Profil és statisztika','Profile and statistics')}"><div class="m3rw"><div class="m3rad" role="img" aria-label="${L('Szonár','Sonar')}"><i></i><b style="left:64%;top:30%;animation-delay:.25s"></b><b style="left:28%;top:62%;animation-delay:1.55s"></b><u></u></div><span class="m3pb" aria-hidden="true">${IC.pb}</span></div>
  <div class="st m3dp"><span class="m3dl" id="m3d1">${L('MÉLYSÉG','DEPTH')}: <b>${dist(o.d)}</b></span><span class="m3dl l2" id="m3d2">${L('TALAJ','GROUND')}: <b>${esc(o.ground)}</b></span><div class="m3seg" aria-hidden="true">${seg}</div></div></div>
  <div class="m3hr"><div class="st ge m3co" aria-label="${L('Egyenleg','Balance')}">${IC.coins}<b>${money(o.cash)}</b></div>${W.LANGUI?LANGUI.btn("MM2.open('lang')"):''}</div></div>
 <div class="m3t">${LOGO.html()}<div class="m3plq"><div class="m3tag${sb?' sb':''}">${sb?'SANDBOX':L('FÚRJ LE A FÖLD MAGJÁIG','DRILL DOWN TO THE EARTH’S CORE')+': '+num(RK()/1e3)+' km'}</div></div></div>
 <div class="m3sp" id="m3sp"></div>
 <div class="m3c">
  <button class="du-btn du-btn--primary m3go" id="m3go"><span class="m3gi"><span class="t">${IC.play}${o.has?L('FOLYTATÁS','CONTINUE'):L('INDULÁS','START')}</span><span class="s">${L('Rekord','Record')}: ${dist(o.mx)} • ${L('Út a magig','Way to the core')}: ${pct(o.core)}</span></span>${LOGO.latch(L('Tartsd nyomva','Press and hold'))}</button>
  <div class="m3g">
   ${sb?`<button class="du-btn du-btn--secondary st m3b pr" onclick="SLOTS.go(SLOTS.last())">${IC.back}<span>${L('Rendes játék','Normal game')}</span></button>`:`<button class="du-btn du-btn--secondary st m3b pr" onclick="MM2.open('new')">${IC.newg}<span>${L('Új játék','New game')}</span></button>`}
   <button class="du-btn du-btn--secondary st m3b pr" onclick="MM2.open('sav')">${IC.sav}<span>${L('Mentéseim','My saves')}</span></button>
   <button class="du-btn du-btn--secondary st m3b pr" onclick="MM2.open('mis')">${IC.miss}<span>${L('Küldetések','Missions')}</span></button>
   <button class="du-btn du-btn--secondary st m3b pr" onclick="showMM('set')">${IC.set}<span>${L('Beállítások','Settings')}</span></button></div>
  <!-- v7.16: az „Út a magig” doboz és a fúrófej-sáv kikerült (a rekord és a % a Folytatás gombon, a felszerelés a Műhelyben) – kevesebb egymásra torlódó doboz -->
  <div class="m3f">${W.PLAYBUILD?'':`<button class="du-btn du-btn--secondary du-btn--compact m3fb m3fu pr${up?' up':''}" onclick="upd()" title="${up?L('Új verzió érhető el – frissítés most','A new version is available – update now'):L('Frissítés keresése','Check for updates')}">${IC.ref}<span>${L('Frissítés','Update')}</span>${up?'<i class="m3dot" aria-hidden="true"></i>':''}</button>`}
   <button class="du-btn du-btn--secondary du-btn--compact m3fb m3fa pr${W.PLAYBUILD?' solo':''}" onclick="MM2.open('about')">${IC.prof}<span>${ABOUT.title()}</span></button>
   <div class="m3fv" aria-label="${L('Verzió','Version')}">${L('VERZIÓ','VERSION')}:<b translate="no">${ver()} • DrillBear™</b><span class="m3wm">${L('Fejlesztő: MedveApp Studio™ · © 2026','Developer: MedveApp Studio™ · © 2026')}</span></div></div>
 </div>
</div>
<div id="m3w"></div></div>`}

/* ---------- modálok ---------- */
function modal(title,icon,body,center){return`<div class="m3w${center?' ce':''}" onclick="if(event.target===this)MM2.close()"><div class="st m3m" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="m3mh">${icon}<h2>${title}</h2><button class="du-btn du-btn--secondary du-btn--icon du-btn--compact m3x pr" onclick="MM2.close()" aria-label="${L('Bezárás','Close')}">{i:close}</button></div><div class="m3mb" id="m3mb">${body}</div></div></div>`}
/* mentéshelyek (js/slots.js): kártyánként név, rekord, pénz, gépszint, utolsó játék; törlés két lépésben (dl = a megerősítésre váró hely) */
let dl=null;
const when=t=>{try{const o=W.LANGDATA&&LANGDATA.LIST.find(l=>l.k===I18N.lang);return new Date(t).toLocaleString(o?o.loc:undefined,{dateStyle:'medium',timeStyle:'short'})}catch(e){return''}};
function slot(k){const x=k==='x',i=SLOTS.info(k),on=!!(i&&i.on),b=(c,f,t)=>`<button class="du-btn du-btn--${c} m3k sm pr" onclick="${f}">${t}</button>`,q=x?`'x'`:k;
 const head=!i||x?`<h3 class="m3sn">${x?'Sandbox':SLOTS.name(k)}</h3>`:`<input class="m3sn" translate="no" maxlength="${SLOTDATA.NAME_MAX}" value="${esc(tr(SLOTS.name(k)))}" aria-label="${L('A mentés neve','Save name')}" onchange="SLOTS.rename(${k},this.value)">`;
 const body=i&&i.bad?`<div class="sx">${L('Ez a mentés sérült, nem tölthető be.','This save is damaged and cannot be opened.')}</div>`:i?`<div class="nm">${L('Rekord','Record')}: ${dist(i.mx)}</div>${x?'':`<div class="sx">${money(i.cash)} • ${L('Gépszint','Machine level')}: ${i.lv}</div>`}${!on&&i.at?`<div class="sx">${L('Utoljára','Last played')}: <span translate="no">${esc(when(i.at))}</span></div>`:''}`:`<div class="sx">${x?L('Szabad játék: minden fejlesztés a csúcson, korlátlan pénz és üzemanyag. A rendes játékaidat nem érinti.','Free play: every upgrade maxed, unlimited money and fuel. Your normal games are not affected.'):L('Üres hely','Empty slot')}</div>`;
 const act=on?`<span class="m3on">${L('Most fut','Running now')}</span>`:dl===k?b('danger',`MM2.del(${q})`,L('Végleg törlöm','Delete for good'))+b('secondary','MM2.ask(null)',L('Mégse','Cancel')):(i&&i.bad?'':b('primary',`SLOTS.go(${q})`,i?L('Megnyitás','Open'):x?L('Kipróbálom','Try it'):L('Új játék','New game')))+(i?b('secondary',`MM2.ask(${q})`,L('Törlés','Delete')):'');
 return`<div class="m3pt m3sv${on?' on':i?' two':''}">${head}<div class="m3sa">${act}</div><div class="m3sd">${body}</div></div>`}
function saves(note){return`${note?`<p class="m3nt">${note}</p>`:''}${Array.from({length:SLOTDATA.N},(_,i)=>slot(i+1)).join('')}${slot('x')}`}
function missions(){const q=W.QS&&QS.html?g(()=>QS.html(),''):'';return q?`<div class="m3qs">${q}</div>`:`<p>${L('A küldetések a bázis Irányítóközpontjában is láthatók.','Missions are also shown in the base Control Centre.')}</p>`}
function profile(){const o=data(),ss=W.ST&&ST.ss?g(()=>ST.ss(),{}):{},pt=+ss.pt||0,hh=Math.floor(pt/3600),mm=Math.floor(pt%3600/60);
 const inst=W.NAT&&NAT.app?'':(typeof ip!=='undefined'&&ip?`<button class="du-btn du-btn--secondary m3k pr" onclick="ip.prompt()">{i:arrD} ${L('Telepítés','Install')}</button>`:'');
 return`<div class="m3pf"><div class="m3av">${IC.prof}</div><div><div style="font:700 calc(var(--u)*6)/1 var(--font-display);color:var(--text-1)">M.E.D.V.E.</div><div style="color:var(--text-2);margin-top:.3em">${L('Fúrógép-kezelő','Drill operator')}</div></div></div>
 <div class="m3sg"><div><small>${L('Rekord','Record')}</small><b>${dist(o.mx)}</b></div><div><small>${L('Út a magig','Way to the core')}</small><b>${pct(o.core)}</b></div>
  <div><small>${L('Összes fúrás','Total drilled')}</small><b>${dist(+ss.dm||0)}</b></div><div><small>${L('Összes bevétel','Total income')}</small><b>${money(+ss.ce||0)}</b></div>
  <div><small>${L('Hazatérések','Returns home')}</small><b>${num(+ss.tr||0)}</b></div><div><small>${L('Játékidő','Play time')}</small><b>${hh} ${L('ó','h')} ${mm} ${L('p','min')}</b></div></div>
 <div class="m3ln">${W.PLAYBUILD?'':`<button class="du-btn du-btn--secondary m3k pr" onclick="upd()">{i:refresh} ${L('Frissítés','Update')}</button>`}${inst}<a class="m3k" href="privacy.html" target="_blank" rel="noopener">{i:lock} ${L('Adatvédelem','Privacy')}</a>${W.PLAYBUILD?'':`<button class="du-btn du-btn--secondary m3k pr" onclick="window.open('https://github.com/strattila90-hue/DrillBear','_blank','noopener')">{i:starF} GitHub</button>`}</div>`}
function confirmNew(){return`<p>${L('Az új játék külön helyre kerül. A mostani játékod megmarad, a Mentéseim alatt bármikor folytathatod.','The new game gets its own slot. Your current game is kept; you can continue it any time under My saves.')}</p>
 <div class="m3ac"><button class="du-btn du-btn--secondary m3k pr" onclick="MM2.close()">${L('Mégse','Cancel')}</button><button class="du-btn du-btn--primary m3k gd pr" onclick="SLOTS.go(SLOTS.free())">${L('Új játék','New game')}</button></div>`}

const MM2={upd:false,tip:null,cur:null,
 on(){try{const m=document.querySelector('#mm');return!!(m&&m.classList&&m.classList.contains('v3'))}catch(e){return false}},
 html,
 // a menü kirajzolása után: szövegek illesztése, a gép-kép elhelyezése, frissítés-ellenőrzés
 after(){try{const hm=W.THEMEDATA&&THEMEDATA.HMM;if(hm&&document.documentElement)document.documentElement.style.setProperty('--mmToastTop',hm.TOAST_TOP+'px');MM2.fitAll();MM2.place();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{MM2.fitAll();MM2.place()});/* a fordítás és a később betöltött betű is változtat a szélességen */const re=()=>{if(MM2.on())MM2.fitAll()};setTimeout(re,80);setTimeout(re,600);if(document.fonts&&document.fonts.addEventListener&&!MM2.fl){MM2.fl=1;document.fonts.addEventListener('loadingdone',re)}MM2.chk()}catch(e){}},
 // a menü feliratai minden nyelven kiférnek: előbb tördelés (CSS), ha egy hosszú szó így sem fér, a betű kisebb (legalább 12 px)
 fitAll(){MM2.fit('m3d1');MM2.fit('m3d2');for(const e of document.querySelectorAll('#mm .m3b span,#mm .m3fb span,#mm .m3go .t,#mm .m3go .s,#mm .m3hd,#mm .m3tag,#mm .m3k'))MM2.fit(e)},
 fit(id){const el=typeof id==='string'?document.getElementById(id):id;if(!el)return;el.style.fontSize='';const b=parseFloat(getComputedStyle(el).fontSize);let f=b;while(el.scrollWidth>el.clientWidth+1&&f>b*.7&&f>12.25){f-=.25;el.style.fontSize=f+'px'}},
 place(){try{const sp=document.getElementById('m3sp'),h=document.getElementById('m3hero'),m=document.querySelector('#mm .m3');if(!sp||!h||!m)return;const s=sp.getBoundingClientRect(),r=m.getBoundingClientRect(),A=900/638;
  const hh=cl(s.height*1.9,r.width*.55,r.width*1.1/A),w=hh*A,top=s.top-r.top+s.height/2-hh*.52,left=(r.width-w)/2;
  Object.assign(h.style,{width:Math.round(w)+'px',left:Math.round(left)+'px',top:Math.round(top)+'px'});
  // a fúrófej csúcsa a képen (~88,5% / 72%) – innen pattognak a szikrák (a #mm-hez képest)
  const mm=document.getElementById('mm').getBoundingClientRect();MM2.tip=[r.left-mm.left+left+w*.885,r.top-mm.top+top+hh*.72]}catch(e){}},
 chk(){try{if(W.Capacitor||!navigator.serviceWorker||!navigator.serviceWorker.getRegistration)return;navigator.serviceWorker.getRegistration().then(r=>{const u=!!(r&&r.waiting);if(u!==MM2.upd){MM2.upd=u;if(MM2.on()&&!MM2.cur)showMM()}}).catch(()=>{})}catch(e){}},
 go(){MM2.cur=null;hideMM()},
 open(k){MM2.cur=k;const w=document.getElementById('m3w');if(!w)return;
  /* új játék: ha nincs üres hely, a mentések nyílnak meg – semmi nem íródik felül */const full=k==='new'&&!SLOTS.free();if(k!=='sav'&&!full)dl=null;
  w.innerHTML=k==='sav'||full?modal(L('Mentéseim','My saves'),IC.sav,saves(full?L('Nincs üres hely. Új játékhoz előbb törölj egy mentést.','There is no empty slot. Delete a save first to start a new game.'):'')):k==='mis'?modal(L('Küldetések','Missions'),IC.miss,missions()):k==='about'?modal(ABOUT.title(),IC.prof,ABOUT.html()):k==='prof'?modal(L('Profil','Profile'),IC.prof,profile()):k==='lang'?modal(LANGUI.title(),'{i:globe}',LANGUI.grid()):modal(L('Új játék','New game'),IC.newg,confirmNew(),true);},
 // törlés: az első koppintás rákérdez, a második töröl
 ask(k){dl=k;MM2.open('sav')},
 del(k){dl=null;SLOTS.del(k);MM2.open('sav')},
 close(){MM2.cur=null;dl=null;const w=document.getElementById('m3w');if(w)w.innerHTML=''},
 // ---------- háttér: barlang, magmarepedések, por, parázs, szikrák ----------
 bg:{key:'',rock:null,glow:null,parts:[],t0:0,last:0},
 draw(c,ts){const w=c.clientWidth,h=c.clientHeight;if(w<10||h<10)return;const dp=Math.min(1.5,typeof DPR==='function'?DPR():(W.devicePixelRatio||1));
  const cw=Math.round(w*dp),ch=Math.round(h*dp),B=MM2.bg;if(c.width!==cw||c.height!==ch){c.width=cw;c.height=ch}
  const hi=!(W.Gov&&Gov.dust&&!Gov.dust()),key=cw+'x'+ch;if(B.key!==key){B.key=key;build(cw,ch,dp);B.parts=[];if(W.MMHD)MMHD.seed(cw,ch,dp,hi);else seedP(cw,ch,dp,hi)}
  const x=c.getContext('2d'),t=ts/1000,dt=B.last?Math.min(.05,(ts-B.last)/1000):.03;B.last=ts;
  x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.globalCompositeOperation='source-over';x.drawImage(B.rock,0,0);
  x.globalCompositeOperation='lighter';/* v5.93: a teljes képernyős izzás lassan és alig pulzál (laptopon villogásnak hatott); */const cm=1;x.globalAlpha=.8+.05*cm*Math.sin(t*.6);x.drawImage(B.glow,0,0);x.globalAlpha=.24+.03*cm*Math.sin(t*.45+2);x.drawImage(B.glow,0,0);x.globalAlpha=1;
  /* v6.13: Float32Array-részecsketár (por, parázs, gőz, szikra) – képkockánként foglalás nélkül */
  if(W.MMHD){MMHD.draw(x,cw,ch,dp,t,dt,MM2.tip,hi);x.globalCompositeOperation='source-over';return}
  // szikrák a fúrófejnél (tartalék út)
  const tp=MM2.tip;if(tp&&Math.random()<(hi?.9:.35))for(let i=0;i<2;i++){const a=-Math.PI*(.15+Math.random()*.75),s=(60+Math.random()*160)*dp;B.parts.push({k:2,x:tp[0]*dp,y:tp[1]*dp,vx:Math.cos(a)*s*(Math.random()<.3?-.4:1),vy:Math.sin(a)*(60+Math.random()*150)*dp,r:(.7+Math.random()*1.1)*dp,l:0,m:.35+Math.random()*.6})}
  const P=B.parts;for(let i=P.length-1;i>=0;i--){const p=P[i];
   if(p.k===0){p.x+=(p.vx+Math.sin(t*.7+p.ph)*4*dp)*dt;p.y+=p.vy*dt;if(p.y<-10){p.y=ch+10;p.x=Math.random()*cw}x.fillStyle=`rgba(210,190,165,${(p.a*(.6+.4*Math.sin(t*2+p.ph))).toFixed(3)})`;x.fillRect(p.x-p.r,p.y-p.r,p.r*2,p.r*2)}
   else if(p.k===1){p.l+=dt;p.x+=(p.vx+Math.sin(t*2.2+p.ph)*10*dp)*dt;p.y+=p.vy*dt;const k=1-p.l/p.m;if(k<=0||p.y<-10){Object.assign(p,ember(cw,ch,dp,false));continue}
    x.fillStyle=`rgba(255,${150+80*k|0},60,${(k*(.6+.4*Math.sin(t*13+p.ph))).toFixed(3)})`;x.beginPath();x.arc(p.x,p.y,p.r,0,6.283);x.fill()}
   else{p.l+=dt;p.vy+=260*dp*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;const k=1-p.l/p.m;if(k<=0){P.splice(i,1);continue}x.strokeStyle=`rgba(255,${190+60*k|0},90,${k.toFixed(3)})`;x.lineWidth=p.r;x.beginPath();x.moveTo(p.x,p.y);x.lineTo(p.x-p.vx*.025,p.y-p.vy*.025);x.stroke()}}
  if(P.length>400)P.splice(0,P.length-400);
  x.globalCompositeOperation='source-over'}};
// egyszer előre rajzolt réteg: sziklák, gerendák, kábelek, sötét repedés-árkok (rock) + a repedések izzása (glow)
function build(W2,H2,R){const B=MM2.bg;let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return(seed-1)/2147483646};
 const mk=()=>{const c=document.createElement('canvas');c.width=W2;c.height=H2;return c};B.rock=mk();B.glow=mk();const x=B.rock.getContext('2d'),gx=B.glow.getContext('2d');
 let q=x.createLinearGradient(0,0,0,H2);q.addColorStop(0,'#120d0a');q.addColorStop(.45,'#241911');q.addColorStop(.75,'#1a120c');q.addColorStop(1,'#0a0605');x.fillStyle=q;x.fillRect(0,0,W2,H2);
 q=x.createRadialGradient(W2*.55,H2*.45,0,W2*.55,H2*.45,Math.max(W2,H2*.6)*.8);q.addColorStop(0,'rgba(150,110,70,.35)');q.addColorStop(.5,'rgba(70,45,25,.15)');q.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=q;x.fillRect(0,0,W2,H2);
 const slab=(cx,cy,r,c1,c2)=>{x.beginPath();const n=7+(rnd()*5|0);for(let i=0;i<n;i++){const a=i/n*6.283,rr=r*(.65+rnd()*.45);x[i?'lineTo':'moveTo'](cx+Math.cos(a)*rr,cy+Math.sin(a)*rr*.8)}x.closePath();
  const gg=x.createLinearGradient(cx-r,cy-r,cx+r,cy+r);gg.addColorStop(0,c1);gg.addColorStop(1,c2);x.fillStyle=gg;x.fill();x.strokeStyle='rgba(0,0,0,.5)';x.lineWidth=1.5*R;x.stroke()};
 const side=Math.min(W2,H2*.6);
 for(let Lr=0;Lr<3;Lr++){const k=1-Lr*.25,c1=['#3a2c21','#4b392a','#5a4532'][Lr],c2=['#100b08','#1a120d','#22180f'][Lr];
  for(let y=-H2*.05;y<H2*1.1;y+=(40+rnd()*50)*R){slab(-side*.05+rnd()*side*.22*k,y,(60+rnd()*80)*R*k,c1,c2);slab(W2+side*.05-rnd()*side*.22*k,y+rnd()*30*R,(60+rnd()*80)*R*k,c1,c2)}
  for(let xx=0;xx<W2;xx+=(50+rnd()*50)*R)slab(xx,-20*R+rnd()*H2*.06*k,(50+rnd()*60)*R*k,c1,c2)}
 for(let i=0;i<Math.round(70*W2/(400*R));i++)slab(rnd()*W2,H2*(.72+rnd()*.3),(8+rnd()*26)*R,'#3b2d22','#0d0907');
 x.strokeStyle='rgba(8,6,5,.9)';x.lineWidth=2.2*R;for(let i=0;i<6;i++){const a=rnd()*W2,b=rnd()*W2;x.beginPath();x.moveTo(a,-5);x.bezierCurveTo(a+(b-a)*.3,H2*(.18+rnd()*.14),a+(b-a)*.7,H2*(.18+rnd()*.14),b,-5);x.stroke()}
 const cr=[];const crack=(px,py,ang,len,dep)=>{const pts=[[px,py]];let a=ang;for(let i=0;i<len;i++){a+=(rnd()-.5)*.9;px+=Math.cos(a)*(8+rnd()*14)*R;py+=Math.sin(a)*(6+rnd()*10)*R;pts.push([px,py])}
  cr.push({pts,w:(dep?1.4:3.2)*R*(.7+rnd()*.6)});if(dep<2)for(let i=2;i<pts.length-2;i+=3)if(rnd()<.55)crack(pts[i][0],pts[i][1],a+(rnd()<.5?-1:1)*(.6+rnd()*.8),3+(rnd()*5|0),dep+1)};
 crack(0,H2*.74,.5,14,0);crack(W2*.02,H2*.9,-.1,12,0);crack(W2,H2*.79,2.7,13,0);crack(W2,H2*.93,3.2,10,0);crack(W2*.25,H2,-1.2,9,0);crack(W2*.7,H2,-1.9,8,0);
 const path=(c,o)=>{c.beginPath();o.pts.forEach((p,i)=>c[i?'lineTo':'moveTo'](p[0],p[1]))};
 x.lineJoin=gx.lineJoin='round';x.lineCap=gx.lineCap='round';
 cr.forEach(o=>{x.strokeStyle='#0a0503';x.lineWidth=o.w*2.4;path(x,o);x.stroke()});
 cr.forEach(o=>{path(gx,o);gx.strokeStyle='rgba(255,70,10,.22)';gx.lineWidth=o.w*5;gx.stroke();gx.strokeStyle='rgba(255,120,25,.75)';gx.lineWidth=o.w*1.6;gx.stroke();gx.strokeStyle='rgba(255,225,140,.85)';gx.lineWidth=o.w*.5;gx.stroke()});
 [[.1,.9,.5],[.95,.85,.45]].forEach(([fx,fy,r])=>{const q2=gx.createRadialGradient(W2*fx,H2*fy,0,W2*fx,H2*fy,side*r*1.6);q2.addColorStop(0,'rgba(255,90,20,.2)');q2.addColorStop(1,'rgba(255,60,0,0)');gx.fillStyle=q2;gx.fillRect(0,0,W2,H2)});
 if(W.MMHD)MMHD.lamps(gx,W2,H2,side)}
function ember(cw,ch,R,init){return{k:1,x:(Math.random()<.5?Math.random()*.3:.7+Math.random()*.3)*cw,y:init?ch*(.4+Math.random()*.6):ch*(.8+Math.random()*.25),vx:(Math.random()-.5)*14*R,vy:-(14+Math.random()*30)*R,r:(.8+Math.random()*1.6)*R,l:0,m:2.5+Math.random()*4,ph:Math.random()*6.28}}
function seedP(cw,ch,R,hi){const P=MM2.bg.parts,nd=hi?50:14,ne=hi?40:10;for(let i=0;i<nd;i++)P.push({k:0,x:Math.random()*cw,y:Math.random()*ch,vx:(Math.random()-.5)*6*R,vy:-(2+Math.random()*6)*R,r:(.6+Math.random()*1.6)*R,a:.15+Math.random()*.35,ph:Math.random()*6.28});for(let i=0;i<ne;i++)P.push(ember(cw,ch,R,true))}
if(typeof addEventListener==='function')addEventListener('resize',()=>{if(MM2.on()){MM2.fit('m3d1');MM2.fit('m3d2');MM2.place()}});
W.MM2=MM2;
})(typeof window!=='undefined'?window:globalThis);
