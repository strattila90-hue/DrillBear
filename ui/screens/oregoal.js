/* ui/screens/oregoal.js – célsáv a Fúrás lapon (OREGB): a kiválasztott érc, a megvan / kell mennyiség, és a kereső fő gombja (Folytatás, Átveszem, HAZA …).
   Csak kiválasztott cél mellett látszik; figyelmeztetés és felnyitott kártya alatt elbújik. Koppintásra a kereső nyílik. Adat: js/orecat.js (OREC). Stílus: ui/screens/oregoal.css.
   Fél másodpercenként néz rá, és csak változáskor ír; az útvonalat állva és kézi vezetés közben ritkábban számolja újra (ORCD.BAR_*). */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('oregoal');
const D=W.ORCD,L=(hu,en)=>W.I18N&&I18N.lang!=='hu'?en:hu,TR=s=>W.I18N&&I18N.tr?I18N.tr(s):s,$i=id=>typeof document!=='undefined'&&document.getElementById?document.getElementById(id):null;
let t=0,tp=0,key='';
const shown=k=>{const e=$i(k);return !!(e&&e.style.display&&e.style.display!=='none')};
// ami miatt a keresést elölről kell kezdeni: más cél, közben fejlesztett gép, másik oldal
const sig=g=>g.k+g.l+'|'+S.u.f+'.'+S.u.h+'.'+S.hf+'|'+(W.FAR&&FAR.side()?1:0);
const OREGB={
 ok(){return typeof S!=='undefined'&&!!S&&!!S.og&&!!W.SMAP&&SMAP.own()&&(typeof tab==='undefined'||tab===0)&&!OREF.off()&&!SMAP.open_&&!$i('mm')&&!shown('wrnB')&&!(W.PAU&&PAU.held)&&!(W.TST&&TST.on)},
 // az útvonal frissítése, ha esedékes
 plan(g,dt){const k=sig(g);tp-=dt;if(OREG.act)return;if(k!==key||!OREF.res||OREF.res.k!==g.k||OREF.res.l!==g.l){key=k;tp=D.BAR_PLAN_S;OREC.look();return}
  if(tp>0||NET.falling)return;tp=D.BAR_PLAN_S;if(OREF.res.r==='ok'?OREF.need(g.k,g.l)>1e-6:OREF.res.r!=='dep'&&OREF.res.r!=='lay'||OREF.res.r==='dep'&&!OREF.mark())OREC.look();else OREG.look()},
 // a sáv tartalma, vagy null: később kellő ércnél és kész célnál nincs
 view(){const g=OREC.goal();if(!g||g.l!==(S.u[g.k]|0)+1)return null;const n=OREC.next(),q=UMTC.need(g.k,g.l),m=OREF.need(g.k,g.l),h=Math.max(0,q-m),lb=n.id==='go'&&S.depth>D.PAD_M?L('Folytatás','Resume'):n.id?ORECU.label(n.id):'';
  return{o:g.o,k:g.k,id:n.id,on:n.on,lb:lb?TR(lb):'',tx:m>1e-6?fk(h<1?0:h)+' / '+fk(q):TR(L('megvan','ready')),p:PHX.clamp(PHX.div(h,q),0,1)}},
 html(v){return`<button type="button" class="du-ctl ogI" data-o="i" aria-label="${L('Nyersanyag-kereső','Ore finder')}: ${TR(v.o)}">${W.ORB?ORB.icon(v.o,32):''}<span class="ogT"><b>${TR(v.o)}</b><small>${v.tx}</small></span><i class="ogP"><i style="width:${Math.round(v.p*100)}%"></i></i></button>${v.lb?`<button type="button" class="du-btn du-btn--${v.id==='halt'?'secondary':'primary'} ogG${v.on&&v.id!=='halt'?' ntf':''}" data-o="g" data-n="${v.id}" ${v.on?'':'disabled'}>${v.lb}</button>`:''}`},
 ui(){const st=$i('stage');let b=$i('oreG');if(!OREGB.ok()||!st){if(b&&!b.hidden)b.hidden=true;return}
  const v=OREGB.view();if(!v){if(b)b.hidden=true;return}
  if(!b){b=document.createElement('div');b.id='oreG';b.setAttribute('role','group');b.addEventListener('pointerdown',e=>e.stopPropagation());b.addEventListener('click',e=>{e.stopPropagation();const q=e.target.closest&&e.target.closest('[data-o]');if(q)OREGB.tap(q.dataset.o,q.dataset.n)});st.appendChild(b)}
  if(b.hidden)b.hidden=false;/* a felszínen a talaj elé kerül, hogy az épületek tábláit ne takarja */const c=S.depth<=.01?(shown('bldGo')?'sf up':'sf'):'';if(b.className!==c)b.className=c;const h=OREGB.html(v);if(b._h!==h){b._h=h;b.innerHTML=h}},
 tap(a,id){try{beep(1300,.015,.05,'square')}catch(e){}if(a==='i'){ORECU.open();return}
  // pénzbe kerülő lépés előtt a kereső nyílik: ott az ár is látszik
  if(OREC.next().c>0){ORECU.open();return}OREC.act(id);OREGB.ui()},
 frame(dt){t-=dt;if(t>0)return;t=D.BAR_S;if(typeof S==='undefined'||!S.og){const b=$i('oreG');if(b&&!b.hidden)b.hidden=true;return}if(OREGB.ok()){const g=OREC.goal();if(g&&g.l===(S.u[g.k]|0)+1)OREGB.plan(g,D.BAR_S)}OREGB.ui()}
};
W.OREGB=OREGB;
if(W.on)on('frame',dt=>{try{OREGB.frame(dt)}catch(e){if(W.DBG)DBG.err='célsáv: '+(e.message||e)}});
})(typeof window!=='undefined'?window:globalThis);
