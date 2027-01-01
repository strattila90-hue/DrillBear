/* DrillUp Core Quest – natív app-érzet (csak felület, a játékállapothoz nem nyúl).
   • Felugró üzenet (toast): finoman beúszik és kiúszik; az olvasási idő a szöveg hosszához igazodik; koppintásra eltűnik.
   • Gombnyomás: rövid tapintható visszajelzés (rezgés, ha a Beállításokban engedélyezett) és benyomódó gomb.
   • Fülváltás: a fül tartalma finoman beúszik (csak valódi váltáskor, frissítéskor nem).
   • Tiszteli a „kevesebb mozgás” rendszerbeállítást. */
(function(W){
'use strict';
if(typeof document==='undefined'||typeof document.getElementById!=='function'||typeof document.addEventListener!=='function')return;/* teszt-/nem böngészős környezet */
W.MODS=W.MODS||[];W.MODS.push('feel');
const FEEL={tt:0,lastHap:0,lastTab:null,
 // ---- toast ----
 // egyszerre egy üzenet: ha az előző még friss (1,2 s-nál fiatalabb), az új sorba áll (legfeljebb 3); azonos szöveg csak meghosszabbítja
 q:[],cur:'',st:0,
 /* v6.13: amíg a főmenü nyitva van, a játékbeli üzenetek szünetelnek (a legutolsó a bezárás után jelenik meg);
    a menüből indított rendszerüzenet (frissítés, megosztás, vásárlás) FEEL.sys-szel mégis látszik – a fejléc alatt (ui.css) */
 pend:'',sysOn:0,RESUME_MS:400,
 mm(){return !!document.getElementById('mm')},
 sys(t){if(typeof t==='function'){FEEL.sysOn++;try{return t()}finally{FEEL.sysOn--}}FEEL.sysOn++;try{FEEL.toast(t)}finally{FEEL.sysOn--}},
 // a főmenü megnyitásakor: az éppen látható üzenet azonnal eltűnik, a sor kiürül
 mmOpen(){FEEL.q.length=0;if(FEEL.qt){clearTimeout(FEEL.qt);FEEL.qt=0}if(FEEL.rt){clearTimeout(FEEL.rt);FEEL.rt=0}FEEL.hide()},
 // bezáráskor: a szüneteltetett (legutolsó) játékbeli üzenet rövid késleltetéssel megjelenik
 mmClose(){if(!FEEL.pend)return;const t=FEEL.pend;FEEL.pend='';if(FEEL.rt)clearTimeout(FEEL.rt);FEEL.rt=setTimeout(()=>{FEEL.rt=0;if(!FEEL.mm())FEEL.toast(t);else FEEL.pend=t},FEEL.RESUME_MS)},
 toast(t){t=String(t==null?'':t);const e=document.getElementById('toast');if(!e)return;if(!FEEL.sysOn&&FEEL.mm()){FEEL.pend=t;return}const on=e.classList.contains('tshow');
  if(on&&t===FEEL.cur){if(Date.now()-FEEL.st<6000)FEEL.arm(t);return}/* ismételt azonos szöveg legfeljebb 6 s-ig hosszabbít */
  const lf=FEEL.st+FEEL.need(FEEL.cur)-Date.now();if(on&&(lf>0||Date.now()<FEEL.lk)){if(FEEL.q[FEEL.q.length-1]!==t){FEEL.q.push(t);if(FEEL.q.length>3)FEEL.q.shift()}/* a kint lévőt végig el lehet olvasni, utána jön a következő */clearTimeout(FEEL.tt);FEEL.tt=setTimeout(FEEL.hide,Math.max(lf,FEEL.lk-Date.now(),50));return}
  FEEL.show(t)},
 // v7.98: rádióüzenet – azonnal megjelenik, és ms ideig más üzenet nem szorítja ki (az sorba áll)
 lk:0,radio(t,ms){if(FEEL.mm())return;FEEL.q.length=0;FEEL.now(t);FEEL.lk=Date.now()+ms},
 // azonnal: a kint lévő üzenet helyére lép, nem áll sorba (pl. a zuhanás kezdete)
 now(t){if(!FEEL.sysOn&&FEEL.mm()){FEEL.pend=t;return}FEEL.show(t)},
 /* v8.50 (tulajdonosi kérés: maradjon tovább kint): ennyi ideig látszik egy üzenet; ha másik vár, akkor is legalább az elolvasásához kellő ideig */
 TIME:{MIN:4200,MAX:11000,BASE:2600,CH:75,NEED_MIN:2600,NEED_MAX:6500,NEED_CH:50},
 need(t){const T=FEEL.TIME;return Math.max(T.NEED_MIN,Math.min(T.NEED_MAX,1000+String(t||'').length*T.NEED_CH))},
 life(t){const T=FEEL.TIME;return Math.max(T.MIN,Math.min(T.MAX,T.BASE+String(t||'').length*T.CH))},
 // a széles kijelző kivételével a hosszú üzenet két-három sorba törve, egészben látszik (ui/components/toast-long.css); a sáv magassága a --th
 wrap(e){try{if(document.documentElement.classList.contains('wide'))return false;const h=e.offsetHeight;if(h>0&&h!==FEEL.th){FEEL.th=h;e.style.setProperty('--th',h+'px')}return h>0}catch(x){return false}},th:0,
 // ha a szöveg nem fér ki egy sorba, végiggördül (nem vág le belőle); a kijelzés ideje a hosszával nő
 RUN:{WAIT_MS:60,MIN:3,PX_MS:16,ADD_MS:2600},
 run(e,t){const R=FEEL.RUN;clearTimeout(FEEL.rn);e.classList.remove('tlong');FEEL.rn=setTimeout(()=>{if(FEEL.cur!==t||!e.style||!e.style.setProperty||FEEL.wrap(e))return;const d=e.scrollWidth-e.clientWidth;if(!(d>=R.MIN)||(W.NAT&&NAT.reduced&&NAT.reduced()))return;
  const ms=Math.max(R.ADD_MS+d*R.PX_MS,FEEL.life(t));e.style.setProperty('--td',-(d+2)+'px');e.style.setProperty('--tt',ms+'ms');e.classList.add('tlong');clearTimeout(FEEL.tt);FEEL.tt=setTimeout(FEEL.hide,ms)},R.WAIT_MS)},
 show(t){const e=document.getElementById('toast');if(!e)return;if(FEEL.qt){clearTimeout(FEEL.qt);FEEL.qt=0;if(FEEL.q.length){FEEL.q.push(t);t=FEEL.q.shift()}}FEEL.cur=t;FEEL.st=Date.now();e.textContent=t;e.classList.add('tshow');e.setAttribute('aria-hidden','false');FEEL.arm(t);if(!FEEL.mm()){FEEL.wrap(e);Promise.resolve().then(()=>{if(FEEL.cur===t)FEEL.wrap(e)})}/* v8.59: azonnal (a képkocka rajza még ebben a feladatban jön), majd az ikonjelek ({i:…}) cseréje után is – késve mérve minden üzenet többször átméretezte a játékképet (vászon, videokártya) */FEEL.run(e,t)},
 arm(t){clearTimeout(FEEL.tt);FEEL.tt=setTimeout(FEEL.hide,FEEL.life(t))},
 hide(){FEEL.lk=0;const e=document.getElementById('toast');if(!e)return;e.classList.remove('tshow');e.setAttribute('aria-hidden','true');FEEL.cur='';clearTimeout(FEEL.tt);
  if(FEEL.q.length&&!FEEL.qt){FEEL.qt=setTimeout(()=>{FEEL.qt=0;const n=FEEL.q.shift();if(n!=null)FEEL.show(n)},260)}},/* a sorban álló időzítő külön mezőben: egy közben érkező üzenet nem törli */
 // ---- haptika ----
 hap(ms){const now=Date.now();if(now-FEEL.lastHap<70)return;FEEL.lastHap=now;try{if(W.NAT&&NAT.hap)NAT.hap(ms);else if(navigator.vibrate)navigator.vibrate(ms)}catch(e){}}
};
W.FEEL=FEEL;
// a régi toast() helyett (a többi modul változatlanul hívja)
try{W.toast=FEEL.toast}catch(e){}
const init=()=>{const e=document.getElementById('toast');if(e){e.setAttribute('role','status');e.setAttribute('aria-live','polite');e.setAttribute('aria-hidden','true');
  e.addEventListener('pointerdown',()=>FEEL.hide())}};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
// gombnyomás: tapintható visszajelzés minden kezelőelemen (a játékvászon és a kar kivételével – azoknak saját visszajelzése van)
document.addEventListener('pointerdown',e=>{try{const b=e.target&&e.target.closest&&e.target.closest('button,.b,.mb,.mt,.pb,.kzk,.pnr,select');if(b&&!b.disabled&&!b.closest('#joy'))FEEL.hap(7)}catch(_){}},{capture:true,passive:true});
// fülváltás: beúszó tartalom
const wrap=()=>{const ov=W.view;if(typeof ov!=='function'||ov._feel)return;const nv=function(){const r=ov.apply(this,arguments);try{const t=typeof tab!=='undefined'?tab:null;if(t!==FEEL.lastTab){const prev=FEEL.lastTab;FEEL.lastTab=t;if(prev!==null){const v=document.getElementById('v');if(v){v.classList.remove('tin');void v.offsetWidth;v.classList.add('tin')}}}}catch(e){}return r};nv._feel=1;W.view=nv};
wrap();setTimeout(wrap,0);
})(typeof window!=='undefined'?window:globalThis);
