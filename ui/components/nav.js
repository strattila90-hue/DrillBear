/* ui/components/nav.js – v8.10: a játék fő menüsora (NAVU): öt gomb saját képpel, névvel és élő állapotsorral. Telefonon alul, széles kijelzőn bal oldali oszlop
   (ui/screens/wide.css). Kinézet: ui/components/nav.css, képek: tools/nav_icons.py. A gombok HTML-je fülváltáskor készül, utána csak a megváltozott szöveg íródik. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('nav');
const T=[['Fúrás','furas'],['Műhely','muhely'],['Raktár','raktar'],['Depó','depo'],['Tudás','tudas']],EVERY=.5/* mp: ennyi időnként frissül az állapot */,NARROW=400/* képpont: keskeny telefonon csak a szám */,EDGE=2,MIN_F=.7/* a felirat legfeljebb ennyire kicsinyül */,LONG=12/* ennél hosszabb mélység-felirat helyett csak a szám */;
const tr=s=>W.I18N&&I18N.tr?I18N.tr(s):s,q=f=>{try{return f()}catch(e){return null}},out={t:'',n:0,c:'',p:-1};
const put=(t,n,c,p)=>{out.t=t;out.n=n||0;out.c=c||'';out.p=p==null?-1:p;return out};
const up=n=>n>0?tr(n+' fejlesztés'):'';
const ST=[
 ()=>{const d=+S.depth||0;if(!(d>.5))return put(tr('Felszín'));const v=W.DPT.live(Math.floor(d)),l=tr(v+' mélyen');return put(l.length>LONG||W.innerWidth<NARROW?v:l)},
 ()=>{const n=base()&&W.BP&&BP.canN?BP.canN():0;if(n)return put(up(n),n,'can');return S.hp<60||S.hw>60?put(tr('Szerviz'),0,'bad'):put(tr('Rendben'))},
 ()=>{const k=Math.max(0,Math.min(1,(W.DEP?DEP.used():cargoKg())/Math.max(1,cap())))||0;return put(tr(Math.round(k*100)+'% tele'),0,k>=W.HUDDATA.FULL_K?'bad':'',k)},
 ()=>{const a=base()&&W.DLF&&DLF.on()?DLF.act().k:'';if(W.DEP&&DEP.trainAway())return put(tr('Úton'));if(a==='ship')return put(tr('Vonat kész'),0,'can');const n=W.D2U&&base()?D2U.can():0;return n?put(up(n),n,'can'):put(fk(DEP.stock()).replace(/ /g,'\u00a0'))},
 ()=>{if(W.BOOK&&BOOK.news())return put(tr('Új lap'),0,'new');const m=W.EPI&&S.ep?S.ep.m|0:0;let n=0;for(let b=m;b;b&=b-1)n++;return n?put(tr(n+' jelenet')):put(tr('Könyv'))}];
const FIT=()=>{const e=nv();if(e&&e.children.length===T.length){NAVU.fit(e);NAVU.fitS(e)}};
const nv=()=>typeof document!=='undefined'&&document.querySelector?document.querySelector('#nv'):null;
let ac=0,key='';
const NAVU={N:T.length,names:T.map(n=>n[0]),
 // egy gomb állapota: {t felirat, n szám, c osztály, p telítettség 0..1 vagy −1}; újrahasznosított eredmény
 st(i){return q(ST[i])||put('')},
 html(){return T.map((n,i)=>`<button type="button" aria-label="${n[0]}" title="${n[0]}" class="du-btn du-btn--nav${i==tab?' on':''}"${i==tab?' aria-current="page"':''} onclick="${i===1&&W.WBAY?'WBAY.ask()':`tab=${i};view()`}"><i class="ni"><img src="assets/nav/${n[1]}.webp" alt="" draggable="false"></i><span class="nl">${n[0]}</span><small class="ns"></small><i class="nb"><u></u></i><em class="nc"></em></button>`).join('')},
 draw(){const e=nv();if(!e)return;e.innerHTML=NAVU.html();key='';NAVU.tick()},
 /* hosszú név (pl. orosz, német): mind az öt felirat együtt kisebb, hogy kiférjen; csak nyelv-, méret- vagy betűváltáskor mér */
 fit(e){let r=1,s='';for(let i=0;i<T.length;i++){const l=e.children[i].children[1];s+=l.textContent}const b=e.children[0],k=s+b.clientWidth+'|'+b.clientHeight+'|'+(W.document.fonts?document.fonts.status:'');if(k===key||!(b.clientWidth>0))return;key=k;e.style.setProperty('--nf','1');for(let i=0;i<T.length;i++){const l=e.children[i].children[1],w=l.scrollWidth;if(w>l.clientWidth-EDGE)r=Math.min(r,(l.clientWidth-EDGE)/w)}e.style.setProperty('--nf',(Math.max(MIN_F,r)).toFixed(3))},
 fitS(e){for(let i=0;i<T.length;i++){const s=e.children[i].children[2];if(!s||!s.classList.contains('ns'))continue;s.style.fontSize='';const w=s.scrollWidth,v=s.clientWidth;if(v>0&&w>v)s.style.fontSize=(parseFloat(getComputedStyle(s).fontSize)*Math.max(MIN_F,v/w*.97)).toFixed(1)+'px'}},
 tick(){const e=nv();if(!e||!e.children||e.children.length!==T.length)return;let ch=!key;for(let i=0;i<T.length;i++){const b=e.children[i],o=NAVU.st(i),k=o.t+'|'+o.n+'|'+o.c+'|'+(o.p<0?'':Math.round(o.p*50));if(b._k===k||!b.querySelector)continue;b._k=k;
  const s=b.querySelector('.ns'),c=b.querySelector('.nc'),u=b.querySelector('.nb u');if(s){s.textContent=o.t;s.className='ns '+o.c;ch=1}b.classList.toggle('ntf',i!==tab&&(o.c==='can'||o.c==='new'));if(c)c.textContent=o.n?String(o.n):o.c==='can'||o.c==='new'?'!':'';if(u){u.parentNode.className='nb'+(o.p<0?'':' show');u.style.width=Math.max(0,o.p*100).toFixed(0)+'%'}}if(ch&&W.requestAnimationFrame)W.requestAnimationFrame(FIT)/* a fordítás után mér, még kirajzolás előtt */}
};
W.NAVU=NAVU;
// ablakméret- és betűváltás után újramér
if(W.addEventListener&&W.requestAnimationFrame)W.addEventListener('resize',()=>W.requestAnimationFrame(FIT));
if(typeof document!=='undefined'&&document.fonts&&document.fonts.ready&&document.fonts.ready.then)document.fonts.ready.then(FIT);
if(W.on)on('frame',dt=>{ac+=dt||0;if(ac<EVERY)return;ac=0;try{NAVU.tick()}catch(e){if(W.DBG)DBG.err='nav: '+(e.message||e)}});
})(typeof window!=='undefined'?window:globalThis);
