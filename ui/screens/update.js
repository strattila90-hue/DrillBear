/* ui/screens/update.js – frissítési sáv a főmenü alján (UPDU): letöltés százalékban, a hiba oka és az Újra gomb.
   Az appban az állapotot a mobile/shim/native-app.js adja (NAPP.ust), a weben ez a fájl figyeli a service workert (sw.js), és nyugodt pillanatban vált át.
   Az állapot: {k:'find'|'dl'|'inst'|'app'|'appok'|'ready'|'ok'|'err', p: százalék, code: hibaok, det: részlet}. Stílus: ui/screens/update.css */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('update');
const L=(hu,en)=>W.I18N&&I18N.lang!=='hu'?en:hu,OK_MS=4e3,CALM_MS=1500,POLL_MS=5e3,WAIT_MS=15e3,CHK_MS=30*60e3;
const p=s=>s.p>0?Math.min(100,Math.round(s.p)):0;
const ERR={
 net:()=>L('Nincs internetkapcsolat.','There is no internet connection.'),
 limit:()=>L('A GitHub most korlátozza a kéréseket. Próbáld újra pár perc múlva.','GitHub is limiting requests right now. Try again in a few minutes.'),
 time:()=>L('A szerver nem válaszolt időben.','The server did not answer in time.'),
 http:()=>L('A szerver hibát jelzett.','The server reported an error.'),
 space:()=>L('Kevés a szabad hely az eszközön.','There is not enough free space on the device.'),
 sum:()=>L('A letöltött fájl megsérült.','The downloaded file is damaged.'),
 dl:()=>L('A letöltés megszakadt, vagy a fájl megsérült.','The download was interrupted or the file is damaged.'),
 zip:()=>L('A letöltött csomagot nem sikerült kibontani.','The downloaded package could not be unpacked.'),
 stall:()=>L('Áll a letöltés, gyenge a hálózat. Magától folytatódik.','The download has stalled on a weak network. It will resume by itself.'),
 back:()=>L('Az új verzió nem indult el rendben, ezért az előző fut.','The new version did not start properly, so the previous one is running.'),
 inst:()=>L('Az új verzióra váltás nem sikerült.','Switching to the new version failed.'),
 unk:()=>L('Ismeretlen hiba.','Unknown error.')};
const TXT={
 find:()=>L('Frissítés keresése…','Looking for an update…'),
 dl:s=>s.p==null?L('Új verzió letöltése…','Downloading the new version…'):L('Letöltés: '+p(s)+'%','Downloading: '+p(s)+'%'),
 inst:s=>L('Telepítés: '+p(s)+'%','Installing: '+p(s)+'%'),
 app:s=>L('Új app letöltése: '+p(s)+'%','Downloading the new app: '+p(s)+'%'),
 appok:()=>L('Az új app kész. Akkor települ, amikor kilépsz a játékból.','The new app is ready. It installs when you leave the game.'),
 ready:()=>L('Kész az új verzió, indítás…','The new version is ready, starting…'),
 ok:()=>L('Ez a legfrissebb verzió.','You have the latest version.'),
 err:s=>(ERR[s.code]||ERR.unk)()};
const text=s=>s&&TXT[s.k]?TXT[s.k](s):'';
const UPDU={st:null,shut:'',t:0,ERR,text,
 // a menü HTML-jébe kerül (js/mm2.js); üres állapotban nem foglal helyet
 html:()=>`<div id="duUpB" class="duUpB" role="status"${UPDU.vis()?'':' hidden'}>${UPDU.body()}</div>`,
 vis:()=>!!text(UPDU.st)&&UPDU.shut!==UPDU.key(UPDU.st),
 key:s=>s?s.k+(s.code||''):'',
 body(){const s=UPDU.st;if(!UPDU.vis())return'';const bar=s.k==='dl'||s.k==='inst'||s.k==='app',e=s.k==='err',b=(c,f,t,a)=>`<button type="button" class="du-btn du-btn--${c} duUpK pr" onclick="${f}"${a?` aria-label="${a}"`:''}>${t}</button>`;
  return`<span class="duUpT">${text(s)}</span>${e&&s.code!=='stall'?b('primary','upd()',L('Újra','Retry')):''}${e||s.k==='appok'?b('secondary','UPDU.hide()','{i:close}',L('Bezárás','Close')):''}${bar?`<i class="duUpP"><b style="width:${p(s)}%"></b></i>`:''}`},
 // új állapot; ask: a játékos kérte, ezért a menün kívül (vagy nyitott ablak fölött) üzenetben is megjelenik
 show(s,ask){const k0=UPDU.key(UPDU.st),k=UPDU.key(s);UPDU.st=s||null;if(k!==k0||ask&&k!=='errstall')UPDU.shut='';clearTimeout(UPDU.t);
  if(s&&s.k==='ok')UPDU.t=setTimeout(()=>UPDU.show(null),OK_MS);
  const e=document.getElementById&&document.getElementById('duUpB');if(e){
   const q=e.querySelector&&k===k0&&!e.hidden?e.querySelector('.duUpP b'):null;/* ugyanaz a szakasz: csak a szám és a csík változik */
   if(q){e.querySelector('.duUpT').textContent=text(s);q.style.width=p(s)+'%'}else if(k!==k0||e.hidden===UPDU.vis()){e.hidden=!UPDU.vis();e.innerHTML=UPDU.body()}}
  if(ask&&s&&k!==k0&&(!e||W.MM2&&MM2.cur))try{if(W.FEEL&&FEEL.sys)FEEL.sys(text(s));else toast(text(s))}catch(x){}},
 hide(){UPDU.shut=UPDU.key(UPDU.st);const e=document.getElementById&&document.getElementById('duUpB');if(e){e.hidden=true;e.innerHTML=''}},
 // a tesztjelentés sora: az utolsó hiba ideje és oka
 report(){try{const a=String(localStorage.getItem('cq-upd-msg')||'').split('|');return+a[0]>0?new Date(+a[0]).toISOString().slice(0,16).replace('T',' ')+' '+a.slice(1).join('|'):''}catch(e){return''}},

 // ---- web (PWA): az új service worker a háttérben letölti az új változatot, a váltás nyugodt pillanatban jön ----
 reg:null,want:false,going:false,
 fail(code,det){try{localStorage.setItem('cq-upd-msg',Date.now()+'|'+code+(det?' – '+String(det).slice(0,120):''))}catch(e){}UPDU.show({k:'err',code},UPDU.want);UPDU.want=false},
 web(r){if(!r||UPDU.reg)return;UPDU.reg=r;const sw=navigator.serviceWorker;
  sw.addEventListener('controllerchange',()=>{if(UPDU.going){UPDU.going=false;location.reload()}});
  sw.addEventListener('message',e=>{const d=e.data;if(d&&d.du==='upd'&&sw.controller&&r.installing)UPDU.show({k:'dl',p:d.p},UPDU.want)});
  const see=()=>{const n=r.installing;if(!n||!sw.controller)return;/* az első látogatásnál nincs mire váltani */UPDU.show({k:'dl',p:0},UPDU.want);
   n.addEventListener('statechange',()=>{if(n.state==='installed')UPDU.swap();else if(n.state==='redundant'&&!r.waiting&&!r.installing)UPDU.fail(navigator.onLine===false?'net':'dl')})};
  r.addEventListener('updatefound',see);see();if(r.waiting&&sw.controller)UPDU.swap();
  setInterval(()=>{if(!document.hidden&&navigator.onLine!==false)r.update().catch(()=>{})},CHK_MS);
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&r.waiting&&sw.controller&&!UPDU.test())UPDU.go()})},
 // mérés vagy üzenetírás közben a háttérben sem vált: elveszne
 test:()=>!!(W.DIAG&&DIAG.busy||W.MM2&&MM2.cur==='teszt'),
 calm(){try{return MM2.on()&&!MM2.cur&&!(W.MMD&&MMD.mode)&&!(W.INTRO&&INTRO.on)&&(S.st==='idle'||S.st==='dead')&&!(W.DEP&&DEP.job)&&!UPDU.test()}catch(e){return false}},
 swap(){if(UPDU.going||!UPDU.reg||!UPDU.reg.waiting)return;if(UPDU.want||UPDU.calm()){UPDU.show({k:'ready'},UPDU.want);setTimeout(()=>{if(UPDU.want||UPDU.calm())UPDU.go();else UPDU.swap()},CALM_MS)}else{if(UPDU.st)UPDU.show(null);setTimeout(UPDU.swap,POLL_MS)}},
 go(){const w=UPDU.reg&&UPDU.reg.waiting;if(!w||UPDU.going)return;UPDU.going=true;try{save()}catch(e){}w.postMessage('skip')},
 // a Frissítés gomb a weben
 async check(){const r=UPDU.reg;if(!r)return UPDU.show({k:'err',code:navigator.onLine===false?'net':'unk'},true);UPDU.want=true;UPDU.show({k:'find'},true);let h;
  try{await Promise.race([r.update(),new Promise((_,no)=>{h=setTimeout(()=>no(new Error('timeout')),WAIT_MS)})])}
  catch(e){return UPDU.fail(navigator.onLine===false?'net':/timeout/.test(e&&e.message)?'time':'http',e&&e.message)}finally{clearTimeout(h)}
  if(r.waiting)return UPDU.swap();if(r.installing)return;UPDU.want=false;UPDU.show({k:'ok'},true)}
};
W.UPDU=UPDU;
if(W.NAPP&&NAPP.ust)UPDU.st=NAPP.ust;/* az app már a játék betöltése előtt jelezhetett */
})(typeof window!=='undefined'?window:globalThis);
