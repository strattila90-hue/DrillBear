/* ui/screens/install.js – v8.78 (tulajdonosi kérés): „Telepítés appként” gomb a webes főmenüben, a logó alatt, és az ablaka (INST).
   Androidon az APK-t adja, iPhone-on és iPaden megmutatja a kezdőképernyőre tétel lépéseit, számítógépen a böngésző saját telepítőjét nyitja (ha van).
   Az appban, a bolti, az asztali csomagban és a próbaverzióban nem látszik. Szabály: core/game/install.js; link: data/install.js; stílus: ui/screens/install.css. Az ablakot a js/mm2.js nyitja: MM2.open('inst'). */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('install');
const D=W.INSTD,L=(hu,en)=>W.I18N&&I18N.lang!=='hu'?en:hu;
const ask=()=>{try{return typeof ip!=='undefined'&&ip||null}catch(e){return null}};
const INST={
 way(){const n=W.navigator||{};return W.INSTC.way({app:!!(W.NAT&&NAT.app||n.standalone||W.Capacitor),pack:!!(W.PLAYBUILD||W.FULLBUILD),demo:!!(W.DEMO&&DEMO.on||W.DEMOBUILD),ua:n.userAgent,pf:n.platform,tp:n.maxTouchPoints,tel:!!(W.PHV&&PHV.inside&&PHV.inside()),ask:!!ask()})},
 title:()=>L('Telepítés appként','Install as an app'),
 btn:()=>INST.way()?`<button type="button" class="du-btn du-btn--primary inT pr" onclick="INST.go()">{i:install} ${INST.title()}</button>`:'',
 // számítógépen egyből a böngésző kérdez; az esemény egyszer használható, utána a böngésző küldhet újat
 go(){if(INST.way()!=='ask')return MM2.open('inst');const e=ask();try{ip=null;const r=e.prompt();if(r&&r.catch)r.catch(()=>{})}catch(x){}INST.sync()},
 html(){const a=INST.way()==='apk',li=s=>`<li>${s}</li>`,sv=(()=>{try{return S.max>0}catch(e){return false}})();
  return`<div class="inP"><p>${L('Saját ikonnal, a böngésző nélkül indul, internet nélkül is.','It starts from its own icon, without the browser, even offline.')}</p><ol class="inL">${a?
   li(L('Töltsd le az appot (kb. '+D.APK_MB+' MB).','Download the app (about '+D.APK_MB+' MB).'))+li(L('Nyisd meg a letöltött DrillBear.apk fájlt.','Open the downloaded DrillBear.apk file.'))+li(L('Ha a telefon rákérdez, engedélyezd a telepítést a böngészőből.','If the phone asks, allow installing from your browser.')):
   li(L('Nyisd meg ezt az oldalt a Safariban.','Open this page in Safari.'))+li(L('Koppints a Megosztás gombra: {i:share}','Tap the Share button: {i:share}'))+li(L('Válaszd ezt: Főképernyőhöz adás, majd Hozzáadás.','Choose Add to Home Screen, then Add.'))}</ol>${
   a?`<a class="du-btn du-btn--primary inB pr" href="${D.APK}" target="_blank" rel="noopener">{i:install} ${L('APK letöltése','Download APK')}</a>`:''}${
   sv?`<p class="inS">${L('A mostani játékod a böngészőben marad. Exportáld itt, az appban pedig töltsd be: Beállítások, Beillesztés.','Your current game stays in the browser. Export it here, then load it in the app: Settings, Paste.')}</p><button type="button" class="du-btn du-btn--secondary inB pr" onclick="expSave()">{i:disk} ${L('Mentés exportálása','Export save')}</button>`:''}</div>`},
 // a böngésző később jelzi, hogy tud telepíteni: a nyugodt főmenü újrarajzolódik
 sync(){try{if(W.MM2&&MM2.on()&&!MM2.cur&&!(W.MMD&&MMD.mode)&&!!document.querySelector('#mm .inT')!==!!INST.way()){showMM();MM2.bg.key=''/* más magas a fejléc: a szem a gép új helyére kerül */}}catch(e){}}
};
W.INST=INST;
if(W.addEventListener)for(const k of['beforeinstallprompt','appinstalled'])W.addEventListener(k,()=>setTimeout(INST.sync,0));
})(typeof window!=='undefined'?window:globalThis);
