/* DrillUp – „Nyugodt kép” (villogás-csökkentés), v5.93.
   Beállítás: eszköz-szintű megjelenítési beállítás, mint a nyelv – a localStorage 'du_calm' kulcsa ('1' = be), nem a játékmentés része
   (a mentés-formátum változatlan; minden mentéssel / Sandboxszal ugyanígy viselkedik). Bekapcsolva:
   • a pulzáló / villogó CSS-animációk (riasztó-keretek, izzó gombok, menü-csillogás, rázkódás) állóképre váltanak:
     ugyanazzal a névvel üres @keyframes-t teszünk a lap végére (a későbbi definíció nyer) – a stílusok érintetlenek, a jelzés színe megmarad;
   • a „kevesebb mozgás” ágak (NAT.reduced) is bekapcsolnak: nincs áttűnés, nincs lélegző sötétség, a veszélylámpák nem villognak;
   • a főmenü vásznának izzása nem pulzál (MM2.draw olvassa a CALM.on()-t).
   Forgó / haladást jelző animációk (töltés, csík, belépő áttűnés) maradnak. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('calm');
const L=(hu,en)=>{try{return I18N.lang==='en'?en:hu}catch(e){return hu}};
// pulzáló, villogó, izzó, rázkódó animációk (a nevek a ui.css, az index.html és a modulok stílusaiból)
const PULSE=['bbP','bgcg','bgld','bgmo','dBcP','duiP','glow','pl','hbPulse','hglow','hzP','kzAl','kzBk','lvKk','mmGlow','mmPulse','mmSh','mmShine',
 'm3blip','m3sp','m3lava','m3pulse','m3shine','m3rum','m3upd','m3dot','swb','wrnP','dWbSh','bpdFl'];
const CSS=PULSE.map(n=>'@keyframes '+n+'{}').join('');
const CALM={
 KEY:'du_calm',
 v:(()=>{try{return W.localStorage.getItem('du_calm')==='1'}catch(e){return false}})(),
 on(){return CALM.v},
 st:null,_t:0,
 // a felülíró stíluslap a <head> végén legyen (a később beszúrt modul-stílusok elé ne kerüljön)
 apply(){if(typeof document==='undefined'||!document.head||!document.createElement)return;const on=CALM.on();
  try{if(document.documentElement&&document.documentElement.classList)document.documentElement.classList.toggle('calm',on)}catch(e){}
  if(!on){if(CALM.st&&CALM.st.parentNode)CALM.st.parentNode.removeChild(CALM.st);return}
  if(!CALM.st){CALM.st=document.createElement('style');CALM.st.id='calmCss';CALM.st.textContent=CSS}
  if(CALM.st.parentNode!==document.head||document.head.lastChild!==CALM.st)document.head.appendChild(typeof LAYER==='function'?LAYER(CALM.st):CALM.st)},
 set(v){CALM.v=!!v;try{W.localStorage.setItem(CALM.KEY,CALM.v?'1':'0')}catch(e){}CALM.apply()},
 frame(dt){CALM._t+=dt||0;if(CALM._t<1)return;CALM._t=0;if(CALM.on())CALM.apply()},
 setHTML(){const c=CALM.on();return`<label><input type="checkbox" ${c?'checked':''} onchange="CALM.set(this.checked)"> {i:candle} ${L('Nyugodt kép: villogó és pulzáló effektek kikapcsolása','Calm display: turn off flashing and pulsing effects')}</label>`}
};
W.CALM=CALM;
// a „kevesebb mozgás” ágak a kapcsolót is kövessék
function hookReduced(){const N=W.NAT;if(!N||N._calm||typeof N.reduced!=='function')return;N._calm=1;const r=N.reduced;N.reduced=function(){return CALM.on()||r.apply(N,arguments)}}
hookReduced();
if(typeof on==='function')on('frame',dt=>{hookReduced();CALM.frame(dt)});
try{CALM.apply()}catch(e){}
})(typeof window!=='undefined'?window:globalThis);
