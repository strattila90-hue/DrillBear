/* ui/screens/orefind.js – az érckeresés felülete (OREFU, v8.27): a „Keresés” gomb a Műhelyben (ui/screens/wsparts.js), a szkenner helye a pult Tudomány
   oldalán (js/scipage.js), és az okok mondatai. A nagy térkép alatti kereső: ui/screens/orecat.js (ORECU). Szabály és mentés: js/orefind.js (OREF). Stílus: ui/screens/orefind.css. */
(function(W){
'use strict';
const D=W.ORFD,L=(hu,en)=>W.I18N&&I18N.lang!=='hu'?en:hu,TR=s=>W.I18N&&I18N.tr?I18N.tr(s):s,$i=id=>typeof document!=='undefined'&&document.getElementById?document.getElementById(id):null;
const PART={d:'Meghajtás',h:'Páncél',t:'Üzemanyagtartály',c:'Raktér',f:'Fúrófej',g:'Áramfejlesztő'};
let tu=0,wn=false;
const OREFU={
 // a szkenner ára és gombja: vétel, ha még nincs meg
 buyable(){return !SMAP.own()&&S.cash>=MAPDATA.COST&&base()},
 // a Műhely sorában: szkenner nélkül vétel, különben keresés; cls: gomb osztályai
 btn(k,l){if(OREF.off())return'';return SMAP.own()?`<button class="du-btn du-btn--secondary du-btn--compact orB" onclick="OREFU.go('${k}',${l})"><span>${L('Keresés','Search')}</span></button>`
  :`<button class="du-btn du-btn--secondary du-btn--compact orB${OREFU.buyable()?' ntf':''}" ${OREFU.buyable()?'':'disabled'} onclick="SMAP.buy()"><span>${L('Szkenner','Scanner')}</span><b>${WSP.price(MAPDATA.COST)}</b></button>`},
 // a kereső megnyitása (ui/screens/orecat.js) a k alkatrész l. szintjéhez
 go(k,l){ORECU.open(k,l)},PART,
 // a kijelölt réteg sávja a rajzhoz
 band(){const R=OREF.res;return SMAP.open_&&R&&R.d1>0&&R.r!=='ok'?R:null},bandKey(){const R=OREFU.band();return R?R.d0+R.d1:0},
 // miért nem indul az odafúrás; induláskor a LIFT ára
 why(){const s=W.OREG&&OREG.see;if(!s||OREG.act)return'';const f={bit:L('Az odafúráshoz előbb javítsd meg a fúrófejet.','Repair the bit before auto drilling.'),hard:L('Az úton lévő kőzethez erősebb fúrófej kell.','The rock on the way needs a stronger bit.'),room:L('Tele van a raktér: előbb rakodj ki.','The hold is full: unload first.'),fuel:L('Kevés az üzemanyag az úthoz: tankolj előbb.','Not enough fuel for the trip: refuel first.'),hull:L('Sérült a páncél, odalent nem bírná: előbb javítsd meg.','The armor is damaged and would not hold down there: repair it first.'),heat:L('Ehhez a mélységhez erősebb páncél kell.','This depth needs stronger armor.'),cave:L('Üreg van az úton, ide neked kell vezetned.','There is a cave on the way; you have to drive this one yourself.')}[s.r];
  return f?' '+f:s.k?' '+L('A LIFT viszi le, a menetdíj: ','The LIFT takes it down, fare: ')+ft(LIFT.fare(s.k))+'.':''},
 // ---- a pult Tudomány oldala: a minitérkép helye (js/scipage.js, js/scimap.js) ----
 // kell-e a szkenner helye a pulton: megvan, vagy már hiányzik érc a következő szinthez (fél mp-enként számol)
 want(){if(typeof S==='undefined')return false;/* v8.35: érintés betöltés közben */const t=Date.now();if(OREFU.S0!==S||Math.abs(t-tu)>D.UI_S*1e3){tu=t;OREFU.S0=S;wn=OREF.wants().length>0}return wn},S0:null,
 // vétel a minitérkép helyén
 offer(){const c=OREFU.buyable();return`<div class="cGrp sciN orN" id="sciN"><h6 class="cH">${L('SZKENNER','SCANNER')}</h6><p>${L('Megmutatja, hol van a fejlesztéshez hiányzó érc.','Shows where to find the ore you need for upgrades.')}</p><button type="button" id="oreB" class="du-btn ${c?'du-btn--primary ntf':'du-btn--secondary'}" ${c?'':'disabled'} onclick="SMAP.buy()"><span>${L('Beszerzés','Buy')}</span><b>${WSP.price(MAPDATA.COST)}</b></button>${base()?'':`<small>${L('csak a bázison','only at base')}</small>`}</div>`},
 // a minitérkép sarkában: a telér és a kifúrt rész, különben a keresés
 badge(){const q=OREF.mark();return q?TR(q.o)+' '+Math.floor(q.g*100)+'%':OREFU.want()?L('Keresés','Search'):''},
 // a pult frissítése: a jelvény, és a vétel gombja, ha közben összejött az ára
 sync(){const e=$i('smQ');if(e){const t=OREFU.badge();if(e._t!==t){e._t=t;e.textContent=t;e.hidden=!t}}const b=$i('oreB');if(b){const c=OREFU.buyable();if(b.disabled===c){const n=$i('sciN');if(n)n.outerHTML=OREFU.offer()}}}
};
W.OREFU=OREFU;
})(typeof window!=='undefined'?window:globalThis);
