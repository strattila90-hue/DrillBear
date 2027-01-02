/* ui/screens/teszt.js – „Teszt és hibajelentés” ablak a főmenüben (TESZT): üzenet, közös jelentés, részletes mérések.
   Magától semmit nem küld: a levelet a játékos levelezője nyitja meg, és ő küldi el. Szabályok: core/game/teszt.js, stílus: ui/screens/teszt.css */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('teszt');
const D=W.TESZTDATA,C=W.TESZTC,L=(hu,en)=>W.I18N&&I18N.lang!=='hu'?en:hu,g=(f,v)=>{try{return f()}catch(e){return v}};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const btn=(f,t)=>`<button type="button" class="du-btn du-btn--secondary m3k sm pr" onclick="${f}">${t}</button>`;
const sw=(k,t)=>`<label class="mrw"><span class="mtx">${t}</span><input type="checkbox" ${S.set[k]?'checked':''} onchange="S.set.${k}=this.checked?1:0"><i class="msw"></i></label>`;
const ver=()=>(typeof VER!=='undefined'?VER:'?')+(W.NAPP&&NAPP.build?'.'+NAPP.build:'');
const TESZT={
 msg:'', // a piszkozat az ablak bezárása után is megmarad (mentésbe nem kerül)
 title:()=>L('Teszt és hibajelentés','Testing and bug report'),
 btn:()=>`<button class="du-btn du-btn--primary tsB pr" onclick="MM2.open('teszt')" aria-label="${TESZT.title()}" title="${TESZT.title()}">{i:speech}<span>${L('Teszt','Test')}</span></button>`,
 html(){if(TESZT.st===3)TESZT.msg='';TESZT.st=0;return`<div id="tsF">${TESZT.form()}</div>
<details class="m3ab" ontoggle="TESZT.peek(this)"><summary>${L('Mi van a jelentésben?','What is in the report?')}</summary><div><textarea class="tsR" readonly translate="no" dir="ltr" aria-label="${L('Mi van a jelentésben?','What is in the report?')}"></textarea></div></details>
<details class="m3ab"><summary>${L('Részletes mérés','Detailed measurements')}</summary><div class="tsD">${btn('DIAG.show()',L('Diagnosztika','Diagnostics'))}${btn('DLOG.show()',L('Napló','Log'))}${W.FXG?FXG.setHTML():''}${sw('fpsb',L('FPS-kijelző','FPS display'))}${sw('dbg',L('Hibakereső mód','Debug mode'))}</div></details>`},
 form(){return`<label class="tsL" for="tsM">${L('Írd le, mi történt, vagy mi a véleményed','Tell us what happened or what you think')}</label>
<textarea id="tsM" class="tsM" rows="4" maxlength="${D.MSG_MAX}" translate="no" oninput="TESZT.msg=this.value">${esc(TESZT.msg)}</textarea>
<div class="m3ac tsA"><a class="du-btn du-btn--primary m3k gd pr" href="mailto:${ABOUTDATA.MAIL}" onclick="this.href=TESZT.mail();TESZT.st=1">${L('Küldés e-mailben','Send by email')}</a><button type="button" class="du-btn du-btn--secondary m3k pr" onclick="TESZT.copy(this)">${L('Jelentés másolása','Copy report')}</button></div>
<p class="tsN">${L('A levelet te küldöd el, a játék magától semmit nem küld.','You send the email yourself; the game sends nothing on its own.')}</p>`},
 report(){const d=g(()=>DIAG.dev(),{}),en=L(false,true),s=g(()=>ST.ss(),{}),u=S.u||{},n=W.navigator||{},q=g(()=>D.DIAG_KEYS.filter(k=>DIAG.res[k]),[]);
  return C.report({head:'DrillBear™ '+ver()+' – '+L('jelentés','report'),msg:C.clean(TESZT.msg,D.MSG_MAX),rows:[
   [L('Eszköz','Device'),[d.model,d.os,d.br].filter(x=>x&&x!=='?').join(' · ')],
   [L('Változat','Edition'),W.DESKTOP?'Windows':W.NAT&&NAT.app?'app':'web'],
   [L('Nyelv','Language'),W.I18N?I18N.lang:'?'],
   [L('Képernyő','Screen'),(W.innerWidth||0)+'×'+(W.innerHeight||0)+' @'+(Math.round((W.devicePixelRatio||1)*100)/100)+(W.PHV&&PHV.inside()?' · '+L('asztali webhely mód','desktop site mode'):'')],
   [L('Mélység','Depth'),Math.round(+S.depth||0)+' m'+(S.far&&S.far.sd?' ('+L('túloldal','far side')+')':'')],
   [L('Rekord','Record'),Math.round(+S.max||0)+' m'],
   [L('Pénz','Money'),Math.round(+S.cash||0)+' Ft'+(S.sbx===1?' (Sandbox)':'')],
   [L('Játékidő','Play time'),C.time(+s.pt)],
   [L('Fejlesztések','Upgrades'),Object.keys(u).map(k=>k+(+u[k]||0)).join(' ')],
   ['FPS',(W.PF?PF.fps():'?')+' · '+(n.onLine===false?'offline':'online')],
   [L('Frissítés','Update'),W.UPDU?UPDU.report():'']],
   errH:L('Hibák','Errors')+':',errs:g(()=>ERRLOG.list().slice(-D.ERR_LINES),[]),
   diagH:L('Mérések','Measurements')+':',diag:q.map(k=>DIAG.mline(k,DIAG.res[k])),diagT:q.length?g(()=>DIAG.text(DIAG.report()),''):'',
   logH:L('Napló vége','End of log')+':',log:g(()=>C.tail(DLOG.text(en),D.LOG_LINES),'')})},
 mail(){const a=W.navigator&&navigator.userAgent||'',M=D.MAIL_ENC;
  return'mailto:'+ABOUTDATA.MAIL+'?subject='+encodeURIComponent('DrillBear '+ver()+' – '+L('jelentés','report'))+'&body='+encodeURIComponent(C.cut(TESZT.report(),/Windows/.test(a)?M.win:/Android|iPhone|iPad|iPod/.test(a)?M.phone:M.desk))},
 /* v7.78: köszönet küldés után. A levelet a levelező küldi, erről a játék nem kap visszajelzést: ha a játékos a küldés gomb után
    elhagyta a játékot, és visszatért, megjelenik a köszönet; ha mégsem ment el a levél, egy koppintás visszahozza az űrlapot a szöveggel.
    st: 0 űrlap, 1 megnyomta a küldést, 2 a levelezőben van, 3 köszönet */
 st:0,
 away(){if(TESZT.st===1)TESZT.st=2},
 back(){if(TESZT.st!==2)return false;const e=document.getElementById('tsF');if(!e){TESZT.st=0;return false}TESZT.st=3;e.innerHTML=TESZT.thanks();if(e.scrollIntoView)e.scrollIntoView({block:'nearest'});return true},
 thanks:()=>`<div class="tsK" role="status"><i class="tsKi" aria-hidden="true"></i><b>${L('E-mail elküldve','Email sent')}</b><p>${L('Köszönjük a visszajelzést!','Thank you for your feedback!')}</p><button type="button" class="du-btn du-btn--secondary m3k sm pr" onclick="TESZT.again()">${L('Nem ment el? Küldés újra','Not sent? Send again')}</button></div>`,
 again(){TESZT.st=0;const e=document.getElementById('tsF');if(e)e.innerHTML=TESZT.form()},
 peek(e){if(!e||!e.open)return;const p=e.querySelector('textarea');if(p)p.value=TESZT.report()},
 copy(b){const t=TESZT.report(),end=ok=>{if(b)b.textContent=ok?L('Másolva','Copied'):L('Nem másolható','Cannot copy')};
  // tartalék út: régi WebView-ban nincs vágólap-felület
  const old=()=>{let ok=false;try{const a=document.createElement('textarea');a.value=t;a.setAttribute('readonly','');a.style.cssText='position:fixed;left:-9999px;top:0';document.body.appendChild(a);a.select();ok=!!document.execCommand('copy');a.remove()}catch(e){}end(ok)};
  try{const c=navigator.clipboard;if(c&&c.writeText)c.writeText(t).then(()=>end(true),old);else old()}catch(e){old()}return t}
};
W.TESZT=TESZT;
if(typeof document!=='undefined'&&document.addEventListener)document.addEventListener('visibilitychange',()=>document.hidden?TESZT.away():TESZT.back());
if(W.addEventListener){W.addEventListener('blur',TESZT.away);W.addEventListener('focus',TESZT.back)} // asztali gépen a levelező külön ablak, a lap látható marad
})(typeof window!=='undefined'?window:globalThis);
