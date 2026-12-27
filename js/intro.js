/* DrillBear™ – a kisfilm lejátszója (v7.42). Szöveg nélküli mozifilm: csak kép, zene és hang.
   A képsort a render/film/ rajzolja (színpad: stage.js, felvonások: act_*.js), az ütemterv és a kameraút a data/film.js-ben,
   a zene az audio/filmnotes.js-ben van. Itt csak az indulás, az óra, a szüneteltetés és a kihagyás él.
   Új játékosnál a főmenü után egyszer indul (localStorage du_intro); a Beállításokból és a könyvből bármikor újranézhető.
   A film alatt a játék áll (index.html draw/tick, S.t), a játék hangjai elnémulnak. Ha a képek nem töltődnek be, a film kimarad, a játék megy tovább. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('intro');
const KEY='du_intro',WAIT=7000,RES=[172,140,116],CAP=[2,1.5,1.2];
const err=e=>{try{DBG.err='film: '+(e&&e.message||e)}catch(_){}};
const vis=()=>!(document.hidden);
const INTRO={on:false,run:false,t:0,ts:0,k:-1,off:false,seen:false,cv:null,el:null,P:null,h:0,q:0,n:0,ms:0,
 // ---- mikor indul ----
 done(){if(INTRO.off||INTRO.seen)return true;try{return INTRO.seen=localStorage.getItem(KEY)==='1'}catch(e){return true}},
 mark(){INTRO.seen=true;try{localStorage.setItem(KEY,'1')}catch(e){}},
 // régi játékos (már van haladása / látta az oktatót): ne kapja meg automatikusan
 old(){try{return(typeof S!=='undefined'&&(S.max>30||S.depth>5))||localStorage.getItem('du_tut')==='1'}catch(e){return false}},
 auto(){if(INTRO.on||typeof document==='undefined'||!document.getElementById||INTRO.done())return;if(INTRO.old()){INTRO.mark();return}
  if(document.getElementById('mm')){INTRO.prep();return}if(document.getElementById('cv'))INTRO.start()},
 // a főmenü alatt előre betöltődnek a képek és elkészülnek a hangsáv első darabjai
 prep(){if(INTRO.pr||!W.FSTG||!W.FSCORE)return;INTRO.pr=true;try{FSTG.load().then(ok=>{if(!ok)INTRO.pr=false});FSCORE.prep(typeof AC!=='undefined'&&AC||null)}catch(e){err(e)}},
 // ---- indítás; nm: 'fin' = teljes zárófilm (túloldali feltörés), 'mid' = csak az eleje (középpont) ----
 start(nm){if(INTRO.on||typeof document==='undefined'||!document.body||!W.FSTG||!W.FILM)return false;
  const P=INTRO.P=nm==='fin'&&FILM.FIN||nm==='mid'&&FILM.MID||FILM;INTRO.on=true;INTRO.run=false;INTRO.t=INTRO.ts=INTRO.h=INTRO.n=INTRO.ms=0;INTRO.k=-1;
  try{aInit();if(AC.state!=='running'&&AC.resume)AC.resume()}catch(e){}INTRO.mute(1);
  const el=document.createElement('div');el.id='introOv';el.className=P===FILM?'wait':'wait fin';el.innerHTML='<canvas id="introCv"></canvas><button class="du-btn du-btn--secondary du-btn--icon du-btn--compact" id="introSkip" aria-label="Kihagyás">{i:skip}</button>';document.body.appendChild(el);INTRO.el=el;INTRO.cv=el.querySelector('canvas');
  el.querySelector('#introSkip').addEventListener('click',e=>{e.stopPropagation();INTRO.end()});
  FSTG.calm=!!(W.NAT&&NAT.reduced&&NAT.reduced());FSTG.res=RES[INTRO.q];FSTG.cap=CAP[INTRO.q];
  FSTG.load().then(ok=>ok&&P!==FILM?FSTG.more(P):ok).then(ok=>{if(!INTRO.on||INTRO.el!==el)return;if(!ok){INTRO.fail();return}if(P===FILM&&W.BK3)try{for(let i=0;i<9&&!BK3.warm();i++);}catch(e){err(e)}el.classList.remove('wait','fin');INTRO.pk=-1;try{INTRO.paint(INTRO.cv,0)}catch(e){err(e)}INTRO.run=true;try{FSCORE.use(P);FSCORE.start(typeof AC!=='undefined'&&AC||null,0)}catch(e){err(e)}requestAnimationFrame(INTRO.loop)},INTRO.fail);
  setTimeout(()=>{if(INTRO.on&&INTRO.el===el&&!INTRO.run)INTRO.fail()},WAIT);return true},
 // nem jött le minden kép: a film ebben a munkamenetben kimarad, de nem számít látottnak
 fail(){INTRO.off=true;INTRO.end(true)},
 end(bad){if(!INTRO.on)return;const fin=!!INTRO.P&&INTRO.P!==FILM;INTRO.on=INTRO.run=false;INTRO.pr=false;if(bad!==true&&!fin)INTRO.mark();try{FSCORE.stop(.5)}catch(e){}INTRO.mute(0);try{S.t=Date.now()}catch(e){}
  const el=INTRO.el;INTRO.el=INTRO.cv=null;if(el){el.classList.add('out');setTimeout(()=>{try{el.remove()}catch(e){}if(!INTRO.on)try{FSCORE.free();FSTG.free()}catch(e){err(e)}},600)}
  if(fin&&bad!==true&&W.BOOK&&BOOK.fin)BOOK.fin()},
 // a játék hangjai a közös kimeneten (AC.out, index.html aInit) halkulnak el; a film a hangszóróra (AC.hw) szól
 mute(on){try{if(on&&W.MUS)MUS.stop();if(AC&&AC.out)AC.out.gain.setTargetAtTime(on?0:1,AC.currentTime,on?.08:.35)}catch(e){}},
 // ---- képkockák: a film órája a képernyőé, és lassan a hangsávhoz igazodik ----
 loop(ts){if(!INTRO.on||!INTRO.run)return;requestAnimationFrame(INTRO.loop);if(W.MOB&&MOB.due&&!MOB.due(ts))return;
  const d=INTRO.ts?ts-INTRO.ts:0;INTRO.ts=ts;try{S.t=Date.now()}catch(e){}if(!vis())return;INTRO.t+=d<0?0:d>100?.1:d/1000;if(d>0&&d<200){INTRO.n++;INTRO.ms+=d}
  try{const a=FSCORE.tick(INTRO.t);INTRO.t+=a>.05?.006:a<-.05?-.004:a*.1;if(INTRO.t>=INTRO.P.DUR){INTRO.end();return}INTRO.paint(INTRO.cv,INTRO.t);INTRO.buzz()}catch(e){err(e);INTRO.end()}},
 // a film egy pillanata adott vászonra (a videó és a tesztek is ezt hívják)
 paint(cv,t){const P=INTRO.P||FILM,k=FTL.scene(P.SC,t),id=P.ID[k];if(k!==INTRO.k){INTRO.k=k;INTRO.tune()}FSTG.bar=P.BAR;FSTG.lk=P.LOOK&&P.LOOK[id]||null;FSTG.rs=P.HD&&P.HD[id]||1;FSTG.begin(cv,t);if(k!==INTRO.pk){INTRO.pk=k;if(FSC.prep)FSC.prep(P.ID.length-1-k,P.ID[P.ID.length-1])}FSC[id](t-P.SC[k]+(id==='lamp'?P.LAMP0:0),P.SC[k+1]-P.SC[k]);FSTG.end()},
 // akadozó telefonon a következő vágásnál durvább rajzfelbontás (vágás közben nem vált)
 tune(){if(INTRO.n>20&&INTRO.ms/INTRO.n>25&&INTRO.q<2){INTRO.q++;FSTG.res=RES[INTRO.q];FSTG.cap=CAP[INTRO.q]}INTRO.n=INTRO.ms=0},
 // a rengés, a csapás és az indítás a kézben is érződik
 buzz(){const H=INTRO.P.HAP;if(!H)return;while(INTRO.h<H.length&&H[INTRO.h]<=INTRO.t){if(INTRO.t-H[INTRO.h]<.3&&W.NAT&&NAT.hap&&!FSTG.calm)NAT.hap(H[INTRO.h+1]);INTRO.h+=2}},
 // vissza gomb, Esc, szóköz, Enter: kihagyás; más billentyű nem jut el a játékhoz (és a film alatt nyitva lévő könyvhöz sem)
 key(e){if(!INTRO.on)return;const k=e.key;if(k==='Escape'||k===' '||k==='Enter'||k==='Backspace'){e.preventDefault();INTRO.end()}e.stopImmediatePropagation()}
};
W.INTRO=INTRO;
if(typeof document!=='undefined'&&document.addEventListener)document.addEventListener('keydown',INTRO.key,true);
if(W.on)on('frame',()=>{if(!INTRO.on&&!INTRO.seen)try{INTRO.auto()}catch(e){err(e)}});
})(typeof window!=='undefined'?window:globalThis);
