/* DrillBear – „Az alkotóról” panel: lenyíló fejezetek a főmenüben (tartalom: data/about.js, stílus: ui/screens/mainmenu.css).
   A licencek teljes szövege a csomaggal érkező licenses.txt-ből, a panelen belül nyílik, így hálózat nélkül is olvasható. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('about');
const D=W.ABOUTDATA,L=p=>W.I18N&&I18N.lang!=='hu'?p[1]:p[0];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const part=b=>Array.isArray(b)?`<p>${esc(L(b))}</p>`:b.mail?`<p><a href="mailto:${D.MAIL}" translate="no">${D.MAIL}</a></p>`:
 b.link?`<p><a href="${b.link}" target="_blank" rel="noopener">${esc(L(b.l))}</a></p>`:
 b.parts?`<dl class="m3ap" translate="no">${D.PARTS.map(p=>`<div><dt>${esc(p[0])}</dt><dd>${esc(p[1])}</dd></div>`).join('')}</dl>`:
 `<button class="du-btn du-btn--secondary m3k sm pr" onclick="ABOUT.lic(this)">${esc(L(b.l))}</button><pre class="m3al" translate="no" dir="ltr" hidden></pre>`;
const ABOUT={
 title:()=>L(D.BTN),
 html:()=>D.SEC.map((s,i)=>`<details class="m3ab"${i?'':' open'}><summary>${esc(L(s.t))}</summary><div>${s.b.map(part).join('')}</div></details>`).join(''),
 // a licencszöveg megnyitása és becsukása
 async lic(btn){const p=btn&&btn.nextElementSibling;if(!p)return;if(!p.hidden){p.hidden=true;return}
  if(!p.textContent)try{const r=await fetch('licenses.txt');if(!r.ok)throw 0;p.textContent=await r.text()}catch(e){try{const m=L(D.ERR);if(W.FEEL&&FEEL.sys)FEEL.sys(m);else toast(m)}catch(_){}return}
  p.hidden=false}};
W.ABOUT=ABOUT;
})(typeof window!=='undefined'?window:globalThis);
