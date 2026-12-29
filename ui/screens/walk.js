/* DrillBear™ – a gép körbejárása 3D-ben (v8.05): kártya a Tudás fülön, a tervlapok mellett, és a teljes képernyős ablak.
   Az ablakban a weboldal csúszkás oldala fut (medve/index.html), külön keretben: csak nyitáskor töltődik be, záráskor a videokártya memóriája is felszabadul.
   Az oldal a nyelvet és a szótárat a játéktól veszi (window.T, medve/js/app.js); az Esc a keretből is ide jut. Stílus: ui/screens/walk.css. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('walk');
const PAGE='medve/index.html',NAME='Körbejárás 3D-ben';
const WLK={on:false,el:null,last:null,
 html(){return`<button type="button" class="du-btn du-tile wlkC" onclick="WLK.open()"><b>${NAME}</b><span>Nézd meg a gépet minden oldaláról</span></button>`},
 open(){if(WLK.on||typeof document==='undefined'||!document.body)return false;const el=document.createElement('div');
  el.id='wlkOv';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label',NAME);
  el.innerHTML=`<button type="button" class="du-btn du-btn--secondary du-btn--icon du-btn--compact wlkX" aria-label="Bezárás">{i:close}</button><iframe title="${NAME}"></iframe><div class="wlkE" role="alert" hidden><p>A letöltés megszakadt.</p><button type="button" class="du-btn du-btn--primary">Újra</button></div><i class="wlkF" tabindex="0"></i>`;
  try{WLK.last=document.activeElement}catch(e){}const q=s=>el.querySelector(s),x=q('.wlkX'),f=q('iframe');
  x.addEventListener('click',WLK.close);q('.wlkE button').addEventListener('click',WLK.load);f.addEventListener('load',WLK.check);
  q('.wlkF').addEventListener('focus',()=>x.focus());/* a Tab a keret végéről a bezárógombra ér vissza, nem a mögötte lévő lapra */
  WLK.el=el;WLK.on=true;WLK.load();document.body.appendChild(el);try{x.focus({preventScroll:true,focusVisible:false})}catch(e){}return true},
 load(){if(!WLK.on)return;WLK.el.querySelector('.wlkE').hidden=true;WLK.el.querySelector('iframe').src=PAGE},
 // hálózati hibánál a keretben a böngésző hibalapja áll, amelybe a játék nem lát bele
 check(){if(!WLK.on)return;let ok=false;try{ok=!!WLK.el.querySelector('iframe').contentDocument.getElementById('stage')}catch(e){}WLK.el.querySelector('.wlkE').hidden=ok},
 close(){if(!WLK.on)return;WLK.on=false;const el=WLK.el,l=WLK.last;WLK.el=WLK.last=null;
  try{const m=el.querySelector('iframe').contentWindow.MEDVE;if(m&&W.DLOG)DLOG.walk(m.fr,m.renderer.getPixelRatio())}catch(e){}/* a hibajelentéshez: mennyire futott simán */
  try{const m=el.querySelector('iframe').contentWindow.MEDVE;if(m)m.free()}catch(e){}el.remove();
  try{if(l&&l.focus&&document.contains(l))l.focus({preventScroll:true})}catch(e){}},
 key(e){if(!WLK.on)return;if(e.key==='Escape'){WLK.close();e.preventDefault()}else if(e.key==='Tab'&&e.shiftKey&&WLK.el.contains(document.activeElement)){WLK.el.querySelector('iframe').focus();e.preventDefault()}e.stopPropagation()}
};
W.WLK=WLK;
if(typeof document!=='undefined'&&document.addEventListener)document.addEventListener('keydown',WLK.key,true);
})(typeof window!=='undefined'?window:globalThis);
