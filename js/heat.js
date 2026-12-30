/* DrillUp – v7.20 H1 (docs/TERV_asvany_meleg_mentes.md 2.): a melegedés mérése. A telefonos appban (Android) a ThermalProbe natív
   bővítmény (mobile/android/…/ThermalProbe.java) percenként adja az akkumulátor hőmérsékletét (0,1 °C), töltöttségét, a töltést és az
   Android hőállapotát; böngészőben és régi appban nem mérhető (HEAT.av = 0). A napló (js/dlog.js DLOG.snap) a legutóbbi mérést írja ki.
   Képkockánként csak egy időösszehasonlítás; a natív kérés percenként egyszer (a Promise-visszahívás ritka, nem a forró ciklusban). */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('heat');
const HEAT={MS:60000,t:-1e9,busy:false,pl:null,av:0,ok:0,temp:NaN,lvl:-1,plug:0,st:-1,at:0,n:0,
 /* v8.34: meleg a telefon: HOT_C °C-tól, vagy ha az Android legalább közepes hőterhelést jelez (2); COOL_C alatt múlik el. A képfrissítés ilyenkor 60 fps (MOB.fps) */
 HOT_C:40,COOL_C:37.5,hot:false,
 // a natív bővítmény (egyszer keresi; nincs -> false)
 plugin(){if(HEAT.pl!==null)return HEAT.pl;let p=false;try{const C=W.Capacitor;if(C&&C.registerPlugin&&(!C.isPluginAvailable||C.isPluginAvailable('ThermalProbe')))p=C.registerPlugin('ThermalProbe')}catch(e){p=false}
  HEAT.pl=p||false;HEAT.av=p?1:0;return HEAT.pl},
 // a mért értékek ellenőrzése: csak véges, ésszerű tartományú szám marad
 set(r,t){if(!r||typeof r!=='object'){HEAT.ok=0;return false}const tp=+r.temp,lv=+r.level,st=+r.status;
  HEAT.temp=isFinite(tp)&&tp>-40&&tp<120?Math.round(tp*10)/10:NaN;HEAT.lvl=isFinite(lv)&&lv>=0&&lv<=100?Math.round(lv):-1;HEAT.plug=r.plugged?1:0;
  HEAT.st=Number.isInteger(st)&&st>=-1&&st<=6?st:-1;HEAT.ok=HEAT.temp===HEAT.temp?1:0;if(HEAT.st>=2||HEAT.temp>=HEAT.HOT_C)HEAT.hot=true;else if(HEAT.temp<HEAT.COOL_C)HEAT.hot=false;HEAT.at=+t||0;HEAT.n++;return HEAT.ok===1},
 poll(t){if(HEAT.busy||!(t-HEAT.t>=HEAT.MS))return;HEAT.t=t;const p=HEAT.plugin();if(!p||!p.read)return;HEAT.busy=true;
  try{p.read().then(r=>{HEAT.busy=false;HEAT.set(r,t)},()=>{HEAT.busy=false;HEAT.ok=0})}catch(e){HEAT.busy=false;HEAT.ok=0}}};
W.HEAT=HEAT;
const now=()=>{try{return W.performance&&performance.now?performance.now():Date.now()}catch(e){return Date.now()}};
if(W.on)on('frame',()=>{try{HEAT.poll(now())}catch(e){}});
})(typeof window!=='undefined'?window:globalThis);
