/* ui/screens/oregoal.js – célsáv a Fúrás lapon (OREGB): a kiválasztott érc, a megvan / kell mennyiség, és a kereső fő gombja (Folytatás, Átveszem, HAZA …).
   Csak kiválasztott cél mellett látszik; figyelmeztetés és felnyitott kártya alatt elbújik. Koppintásra a kereső nyílik. Adat: js/orecat.js (OREC). Stílus: ui/screens/oregoal.css.
   Fél másodpercenként néz rá, és csak változáskor ír; az útvonalat állva és kézi vezetés közben ritkábban számolja újra (ORCD.BAR_*). */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('oregoal');
const D=W.ORCD,L=(hu,en)=>W.I18N&&I18N.lang!=='hu'?en:hu,TR=s=>W.I18N&&I18N.tr?I18N.tr(s):s,$i=id=>typeof document!=='undefined'&&document.getElementById?document.getElementById(id):null;
let t=0,tp=0,key='',was=false;
const shown=k=>{const e=$i(k);return !!(e&&e.style.display&&e.style.display!=='none')};
// ami miatt a keresést elölről kell kezdeni: más cél, közben fejlesztett gép, másik oldal
const sig=g=>g.k+g.l+'|'+S.u.f+'.'+S.u.h+'.'+S.hf+'|'+(W.FAR&&FAR.side()?1:0);
const OREGB={
 ok(){return typeof S!=='undefined'&&!!S&&!!S.og&&!!W.SMAP&&SMAP.own()&&(typeof tab==='undefined'||tab===0)&&!OREF.off()&&!SMAP.open_&&!$i('mm')&&!shown('wrnB')&&!(W.TUB&&TUB.on&&shown('stoCard')&&(S.depth<=.01||innerHeight<=D.LOW_H))/* v8.41: a beszámoló kártyája itt ugyanoda kerül */&&!(W.PAU&&PAU.held)&&!(W.TST&&TST.on)},
 // az útvonal frissítése, ha esedékes
 plan(g,dt){const k=sig(g);tp-=dt;if(OREG.act)return;if(k!==key||!OREF.res||OREF.res.k!==g.k||OREF.res.l!==g.l){key=k;tp=D.BAR_PLAN_S;OREC.look();return}
  if(tp>0||NET.falling)return;tp=D.BAR_PLAN_S;if(OREF.res.r==='ok'?OREF.need(g.k,g.l)>1e-6:OREF.res.r!=='dep'&&OREF.res.r!=='lay'||OREF.res.r==='dep'&&!OREF.mark())OREC.look();else OREG.look()},
 // a sáv tartalma, vagy null: később kellő ércnél és kész célnál nincs
 view(){const g=OREC.goal();if(!g||g.l!==(S.u[g.k]|0)+1)return null;const n=OREC.next(),q=UMTC.need(g.k,g.l),m=OREF.need(g.k,g.l),h=Math.max(0,q-m),lb=n.id==='go'&&S.depth>D.PAD_M?L('Folytatás','Resume'):n.id?ORECU.label(n.id):'';
  const w=ORLN.left(),nw=w===0&&m>1e-6;
  return{o:g.o,k:g.k,nw,st:OREGB.say(n.id,m,w),id:n.id,on:n.on,lb:lb?TR(lb):'',tx:m>1e-6?OREGB.amt(fk(h<1?0:h),fk(q)):TR(L('megvan','ready')),p:PHX.clamp(PHX.div(h,q),0,1)}},
 // „38,6 / 50 kg”: azonos mértékegység csak egyszer
 amt(a,b){const u=b.replace(/^[\d\s.,]+/,'');return(u&&a.endsWith(u)?a.slice(0,-u.length).trim():a)+' / '+b},
 // mit csinálunk most; üres, ha a gomb mindent elmond
 say(id,m,w){if(!(S.depth>D.PAD_M)&&!OREG.act||S.st==='H'||NET.falling)return'';if(!(m>1e-6))return id==='home'?TR(L('Megvan, irány haza','Got it, head home')):'';if(w<0||id!=='halt'&&id!=='go')return'';
  if(w===0&&(OREG.act||S.mode==='drill'))return TR(L('Fúrom az ércet','Drilling the ore'));const s=w<10?1:w<1e3?5:100,t=DPT.fmt(Math.max(1,Math.round(w/s)*s));return TR(OREG.act?L('Odamegyek · még {0}','On my way · {0} to go'):L('Kövesd a vonalat · még {0}','Follow the line · {0} to go')).replace('{0}',t)},
 html(v){return`<button type="button" class="du-ctl ogI" data-o="i" aria-label="${L('Nyersanyag-kereső','Ore finder')}: ${TR(v.o)}">${W.ORB?ORB.icon(v.o,32):''}<span class="ogT"><b>${TR(v.o)}</b><small></small></span><i class="ogP"><i></i></i></button>${v.lb?`<button type="button" class="du-btn du-btn--${v.id==='halt'?'secondary':'primary'} ogG${v.on&&v.id!=='halt'?' ntf':''}" data-o="g" data-n="${v.id}" ${v.on?'':'disabled'}>${v.lb}</button>`:''}<button type="button" class="du-btn du-btn--secondary du-btn--icon ogX" data-o="x" aria-label="${L('Cél elvetése','Drop this goal')}">{i:close}</button><div class="ogS" data-o="i" role="status"></div>`},
 // a változó részek a gombok újraépítése nélkül, hogy a koppintás ne vesszen el
 put(b,v){if(!b.querySelector)return;const q=b.querySelector('.ogT small'),p=b.querySelector('.ogP i'),s=b.querySelector('.ogS'),w=Math.round(v.p*100)+'%';if(q&&q.textContent!==v.tx)q.textContent=v.tx;if(p&&p.style.width!==w)p.style.width=w;if(s){if(s.textContent!==v.st)s.textContent=v.st;s.hidden=!v.st}},
 ui(){const st=$i('stage');let b=$i('oreG');if(!OREGB.ok()||!st){if(b&&!b.hidden)b.hidden=true;OREGB.box(null);return}
  const v=OREGB.view();if(!v){if(b)b.hidden=true;OREGB.box(null);return}
  if(!b){b=document.createElement('div');b.id='oreG';b.setAttribute('role','group');b.addEventListener('pointerdown',e=>e.stopPropagation());b.addEventListener('click',e=>{e.stopPropagation();const q=e.target.closest&&e.target.closest('[data-o]');if(q)OREGB.tap(q.dataset.o,q.dataset.n)});st.appendChild(b)}
  if(b.hidden)b.hidden=false;/* a felszínen a talaj elé kerül, hogy az épületek tábláit ne takarja *//* v8.41: ha a HAZA gomb is kint van, fölé kerül; alacsony kijelzőn fölülre, a csövek közé */const hm=S.depth<=.01&&!!(W.TUB&&TUB.on&&W.DESK&&DESK.hb),lo=typeof innerHeight==='number'&&innerHeight<=D.LOW_H,c=S.depth<=.01&&!(hm&&lo)?(hm||shown('bldGo')?'sf up':'sf'):'';if(b.className!==c)b.className=c;const h=OREGB.html(v);if(b._h!==h){b._h=h;b.innerHTML=h}OREGB.put(b,v);OREGB.box(b,c);if(v.nw&&!was)ORLN.flash();was=v.nw},
 // a sáv helye a vásznon (a kijelzők képpontjában): top a felső sáv alja, low a felszíni sáv teteje; 0, ha nincs – a rajzolt feliratok ehhez igazodnak
 top:0,low:0,
 box(b,c){OREGB.top=OREGB.low=0;if(!b||b.hidden||!b.getBoundingClientRect)return;const v=$i('cv');if(!v||!v.getBoundingClientRect)return;const r=b.getBoundingClientRect(),q=v.getBoundingClientRect(),k=(q.width>0&&v.clientWidth>0?q.width/v.clientWidth:1)*(W.DESK&&DESK.s||1);if(!(r&&r.height>0))return;if(c)OREGB.low=(r.top-q.top)/k;else OREGB.top=(r.bottom-q.top)/k},
 tap(a,id){try{beep(1300,.015,.05,'square')}catch(e){}if(a==='i'){ORECU.open();return}
  // X: ezt most nem; a térképen másik érc választható
  if(a==='x'){OREC.drop();OREGB.ui();ORECU.ask();return}
  // pénzbe kerülő lépés előtt a kereső nyílik: ott az ár is látszik
  if(OREC.next().c>0){ORECU.open();return}OREC.act(id);OREGB.ui()},
 frame(dt){t-=dt;if(t>0)return;t=D.BAR_S;if(typeof S==='undefined'||!S.og){const b=$i('oreG');if(b&&!b.hidden)b.hidden=true;OREGB.box(null);return}if(OREGB.ok()){const g=OREC.goal();if(g&&g.l===(S.u[g.k]|0)+1)OREGB.plan(g,D.BAR_S)}OREGB.ui()}
};
W.OREGB=OREGB;
if(W.on)on('frame',dt=>{try{OREGB.frame(dt)}catch(e){if(W.DBG)DBG.err='célsáv: '+(e.message||e)}});
})(typeof window!=='undefined'?window:globalThis);
