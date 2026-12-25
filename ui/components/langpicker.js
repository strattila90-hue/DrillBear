/* DrillUp – nyelvválasztó komponens (v7.32; v7.69: zászló helyett betűjel). LANGUI.btn(): a főmenü betűjeles gombja; LANGUI.grid(): a nyelvek rácsa (főmenü-ablak és Beállítások).
   Csak HTML-t ad és a választást továbbítja (I18N.set – menti a nyelvet és újratölt). Nyelvlista, saját nevek: data/langs.js;
   kinézet: ui/components/langpicker.css. A nyelvek neve a saját nyelvén áll, ezért a fordító nem nyúl hozzá (translate="no"). */
(function(W){'use strict';
W.MODS=W.MODS||[];W.MODS.push('langui');
const D=()=>W.LANGDATA,cur=()=>{const d=D();return d.get(W.I18N?I18N.lang:d.DEF)||d.LIST[0]};
const LANGUI={
 badge:l=>`<span class="lngBd" translate="no" dir="ltr" aria-hidden="true">${l.k.toUpperCase()}</span>`,
 title:()=>W.I18N&&I18N.lang==='hu'?'Válassz nyelvet':'Choose a language',
 btn(open){const l=cur();return`<button class="du-btn du-btn--secondary lngBtn" onclick="${open}" aria-haspopup="dialog" aria-label="${LANGUI.title()} (${l.n})">${LANGUI.badge(l)}{i:globe}</button>`},
 grid(){const c=cur().k;return`<div class="lngGrid" role="group" aria-label="${LANGUI.title()}">${D().LIST.map(l=>`<button class="du-btn du-btn--secondary lngIt" translate="no" lang="${l.k}" aria-pressed="${l.k===c}" onclick="LANGUI.pick('${l.k}')">${LANGUI.badge(l)}<b>${l.n}</b></button>`).join('')}</div>`},
 // ugyanarra a nyelvre koppintva nincs újratöltés
 pick(k){if(!D().get(k))return false;if(W.I18N&&I18N.lang===k){try{if(W.MM2&&MM2.cur==='lang')MM2.close()}catch(e){}return false}I18N.set(k);return true}};
W.LANGUI=LANGUI;
})(typeof window!=='undefined'?window:globalThis);
