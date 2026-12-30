/* ui/screens/orefind.js – az érckeresés felülete (OREFU, v8.27): a „Keresés” gomb a Műhelyben (ui/screens/wsparts.js), a szkenner helye a pult Tudomány
   oldalán (js/scipage.js), és a hiányzó ércek sora a nagy térképen (js/scimap.js). Szabály és mentés: js/orefind.js (OREF). Stílus: ui/screens/orefind.css. */
(function(W){
'use strict';
const D=W.ORFD,L=(hu,en)=>W.I18N&&I18N.lang!=='hu'?en:hu,TR=s=>W.I18N&&I18N.tr?I18N.tr(s):s,$i=id=>typeof document!=='undefined'&&document.getElementById?document.getElementById(id):null;
const PART={d:'Meghajtás',h:'Páncél',t:'Üzemanyagtartály',c:'Raktér',f:'Fúrófej',g:'Áramfejlesztő'};
let tu=0,wn=false,k0='';
const OREFU={
 // a szkenner ára és gombja: vétel, ha még nincs meg
 buyable(){return !SMAP.own()&&S.cash>=MAPDATA.COST&&base()},
 // a Műhely sorában: szkenner nélkül vétel, különben keresés; cls: gomb osztályai
 btn(k,l){if(OREF.off())return'';return SMAP.own()?`<button class="du-btn du-btn--secondary du-btn--compact orB" onclick="OREFU.go('${k}',${l})"><span>${L('Keresés','Search')}</span></button>`
  :`<button class="du-btn du-btn--secondary du-btn--compact orB${OREFU.buyable()?' ntf':''}" ${OREFU.buyable()?'':'disabled'} onclick="SMAP.buy()"><span>${L('Szkenner','Scanner')}</span><b>${WSP.price(MAPDATA.COST)}</b></button>`},
 // a nagy térkép megnyitása a k alkatrész ércével
 go(k,l){if(typeof tab!=='undefined'&&tab!==0){tab=0;view()}if(!SMAP.on())SMAP.toggle();SMAP.open();if(!k){const c=OREF.mark(),a=OREF.wants(c&&c.k||k0);const q=a.find(r=>c&&r.o===c.o)||a[0];if(!q){OREF.res=null;OREFU.chips();SMAP.info();return}k=q.k;l=q.l}OREFU.pick(k,l)},
 pick(k,l){k0=k;const R=OREF.find(k,l),q=OREF.mark(),v=SMAP.v;SMAP.sel=null;v.fol=false;if(W.OREG)OREG.look();OREFU.chips();SMAP.info();/* előbb a szöveg: a térkép magassága ettől függ */
  if(R.r==='dep'&&q){v.x=(S.x+OREFC.cx(q))/2;v.d=(Math.max(0,S.depth)+q.d)/2;const c=$i('sciBc'),as=c&&c.clientWidth?c.clientHeight/c.clientWidth:1;v.span=PHX.clamp(Math.max(Math.abs(OREFC.cx(q)-S.x)+q.s,Math.abs(q.d-Math.max(0,S.depth))/Math.max(.3,as))*1.35,MAPDATA.SPAN[0],MAPDATA.SPAN[1]);if(Math.abs(q.d-S.depth)>v.span*as){v.x=OREFC.cx(q);v.d=q.d;v.span=Math.min(v.span,Math.max(q.s*4,MAPDATA.SPAN_BIG))}}
  else if(R.d1>0){const c=PHX.clamp(S.depth,R.d0,R.d1);v.x=S.x;v.d=c}SMAP.lim();SMAP.big()},
 // a kijelölt réteg sávja a rajzhoz
 band(){const R=OREF.res;return SMAP.open_&&R&&R.d1>0&&R.r!=='ok'?R:null},bandKey(){const R=OREFU.band();return R?R.d0+R.d1:0},
 // a kijelölt érc mondata a térkép alatt
 say(){const R=OREF.res;if(!R||R.r==='ok')return OREF.off()||OREF.wants(k0).length?'':L('Minden érc megvan a következő fejlesztésekhez.','You have all the ore for the next upgrades.');const f=(s,...a)=>TR(s).replace(/\{(\d)\}/g,(m,i)=>a[i]),o=TR(R.o),n=TR(R.n.replace(/ \([^)]*\)$/,'')),at=n+', '+nf(R.d0/1e3,1)+'–'+nf(R.d1/1e3,1)+'\u00a0km';
  if(R.r==='dep'){const q=OREF.mark();if(!q)return'';const dx=OREFC.cx(q)-S.x,dd=q.d-S.depth;return f(L('{0}: {1}. Pont ennyi hiányzik ehhez: {2}, {3}. szint.','{0}: {1}. Exactly what you need for: {2}, level {3}.'),o,fk(OREFC.left(q)),TR(PART[q.k]),q.l+1)+(SMAP.way(dx,dd)?' '+SMAP.way(dx,dd)+'.':'')+OREFU.why()}
  if(R.r==='hard')return f(L('{0}: {1}. Ehhez a kőzethez erősebb fúrófej kell.','{0}: {1}. This rock needs a stronger bit.'),o,at);
  if(R.r==='heat')return f(L('{0}: {1}. Oda a mostani páncél nem ér le.','{0}: {1}. Your armor cannot go that deep yet.'),o,at);
  return f(L('{0}: {1}. Itt fúrva gyorsan összejön, külön telér nem kell.','{0}: {1}. Drilling here collects it quickly; no separate vein needed.'),o,at)},
 // miért nem indul az odafúrás; induláskor a LIFT ára
 why(){const s=W.OREG&&OREG.see;if(!s||OREG.act)return'';const f={bit:L('Az odafúráshoz előbb javítsd meg a fúrófejet.','Repair the bit before auto drilling.'),hard:L('Az úton lévő kőzethez erősebb fúrófej kell.','The rock on the way needs a stronger bit.'),room:L('Tele van a raktér: előbb rakodj ki.','The hold is full: unload first.'),fuel:L('Kevés az üzemanyag az úthoz: tankolj előbb.','Not enough fuel for the trip: refuel first.'),far:L('Innen túl messze van az odafúráshoz: menj közelebb, aknán vagy a LIFT-tel.','Too far for auto drilling from here: get closer through a shaft or by LIFT.'),cave:L('Üreg van az úton, ide neked kell vezetned.','There is a cave on the way; you have to drive this one yourself.')}[s.r];
  return f?' '+f:s.k?' '+L('A LIFT viszi le, a menetdíj: ','The LIFT takes it down, fare: ')+ft(LIFT.fare(s.k))+'.':''},
 // az odafúrás gombja a mondat mellett: csak kijelölt telérnél; menet közben leállítás
 act(){const e=$i('smD');if(!e||!W.OREG)return;const R=OREF.res,q=R&&R.r==='dep'&&!SMAP.sel?OREF.mark():null,s=OREG.see,h=!q?'':OREG.act?`<button type="button" class="du-btn du-btn--secondary" data-a="halt" data-k="${q.k}" data-l="${q.l}"><span>${L('Leállítás','Stop')}</span></button>`:s?`<button type="button" class="du-btn ${s.r?'du-btn--secondary':'du-btn--primary ntf'}" data-a="go" ${s.r?'disabled':''}><span>${L('Odafúrás','Drill there')}</span></button>`:'';if(e._h!==h){e._h=h;e.innerHTML=h}},
 // a hiányzó ércek gombjai a nagy térképen
 chips(){const e=$i('smO');if(!e)return;const R=OREF.res,A=OREF.wants(k0);e.innerHTML=A.map(q=>`<button type="button" class="du-ctl orC${R&&R.o===q.o?' on':''}" data-a="ore" data-k="${q.k}" data-l="${q.l}" aria-pressed="${!!(R&&R.o===q.o)}">${W.ORB?ORB.icon(q.o,34):''}<span>${TR(q.o)}<b>${fk(q.m)}</b></span></button>`).join('');e.hidden=!A.length},
 // ---- a pult Tudomány oldala: a minitérkép helye (js/scipage.js, js/scimap.js) ----
 // kell-e a szkenner helye a pulton: megvan, vagy már hiányzik érc a következő szinthez (fél mp-enként számol)
 want(){if(typeof S==='undefined')return false;/* v8.35: érintés betöltés közben */const t=Date.now();if(OREFU.S0!==S||Math.abs(t-tu)>D.UI_S*1e3){tu=t;OREFU.S0=S;wn=OREF.wants(k0).length>0}return wn},S0:null,
 // vétel a minitérkép helyén
 offer(){const c=OREFU.buyable();return`<div class="cGrp sciN orN" id="sciN"><h6 class="cH">${L('SZKENNER','SCANNER')}</h6><p>${L('Megmutatja, hol van a fejlesztéshez hiányzó érc.','Shows where to find the ore you need for upgrades.')}</p><button type="button" id="oreB" class="du-btn ${c?'du-btn--primary ntf':'du-btn--secondary'}" ${c?'':'disabled'} onclick="SMAP.buy()"><span>${L('Beszerzés','Buy')}</span><b>${WSP.price(MAPDATA.COST)}</b></button>${base()?'':`<small>${L('csak a bázison','only at base')}</small>`}</div>`},
 // a minitérkép sarkában: a telér és a kifúrt rész, különben a keresés
 badge(){const q=OREF.mark();return q?TR(q.o)+' '+Math.floor(q.g*100)+'%':OREFU.want()?L('Keresés','Search'):''},
 // a pult frissítése: a jelvény, és a vétel gombja, ha közben összejött az ára
 sync(){const e=$i('smQ');if(e){const t=OREFU.badge();if(e._t!==t){e._t=t;e.textContent=t;e.hidden=!t}}const b=$i('oreB');if(b){const c=OREFU.buyable();if(b.disabled===c){const n=$i('sciN');if(n)n.outerHTML=OREFU.offer()}}}
};
W.OREFU=OREFU;
})(typeof window!=='undefined'?window:globalThis);
