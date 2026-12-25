/* ui/screens/demo.js – a próbaverzió végének kártyája és a főmenü „Teljes játék” gombja (DEMOUI). Működés: js/demo.js, stílus: ui/screens/demo.css */
(function(W){
'use strict';
const L=(hu,en)=>W.I18N&&I18N.lang!=='hu'?en:hu,$=k=>document.getElementById(k);
const bt=(c,a,t)=>`<button class="du-btn du-btn--${c}" data-a="${a}">${t}</button>`;
const DEMOUI={
 isOpen:false,
 html(){const url=!!DEMODATA.URL;
  return `<div class="dmH"><b>${L('A próba itt véget ér','The demo ends here')}</b></div><div class="dmN">${DPT.fmt(DEMODATA.LIMIT_M)}</div>
<p>${L('Alattad gránit, magma, a földköpeny és a Föld magja vár. A teljes játékban egészen a középpontig fúrhatsz.','Below you lie granite, magma, the mantle and the Earth’s core. In the full game you can drill all the way to the centre.')}</p>
<p>${L('A mentésedet átviheted a teljes játékba: itt exportálod, ott importálod.','You can take your save to the full game: export it here, import it there.')}</p>
<div class="dmB">${url?bt('primary','buy',L('Teljes játék','Full game')):''}${bt('secondary','exp',L('Mentés exportálása','Export save'))}${bt(url?'secondary':'primary','x',L('Játszom tovább itt','Keep playing here'))}</div>`},
 open(){if(DEMOUI.isOpen||typeof document==='undefined'||!document.body||$('dmP'))return;const e=document.createElement('div');e.id='dmP';e.setAttribute&&e.setAttribute('role','dialog');e.setAttribute&&e.setAttribute('aria-label',L('Teljes játék','Full game'));e.innerHTML=DEMOUI.html();document.body.appendChild(e);DEMOUI.isOpen=true;
  if(e.addEventListener)e.addEventListener('click',q=>{q.stopPropagation();const b=q.target.closest&&q.target.closest('[data-a]');if(!b)return;const a=b.getAttribute('data-a');if(a==='buy')DEMO.buy();else if(a==='exp')expSave();else DEMOUI.close()})},
 close(){DEMOUI.isOpen=false;const e=$('dmP');if(e)e.remove()},
 // a főmenü sávja a jelmondat alatt (js/mm2.js)
 tag(){return W.DEMO&&DEMO.on?`<button class="du-btn du-btn--primary dmT pr" onclick="${DEMODATA.URL?'DEMO.buy()':'DEMOUI.open()'}">${L('PRÓBAVERZIÓ · Teljes játék','DEMO · Get the full game')}</button>`:''}
};
W.DEMOUI=DEMOUI;
})(typeof window!=='undefined'?window:globalThis);
