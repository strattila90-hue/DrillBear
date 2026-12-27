/* DrillBear – a találkozás jelzője és a kristály kártyája (GMOU, v7.86). Működés: js/gromor.js, stílus: ui/screens/gromor.css. A lapra csak változáskor ír. */
(function(W){
'use strict';
const G=W.GMO,C=W.GMOC,STEP_S=.1,IMG='assets/relics/kristaly.webp';
let el=null,A=null,P=null,T=null,B=null,ac=0,la=-1,lp=-1,lt='',lq=null,lh='';
const U={
 make(){if(el||typeof document==='undefined'||!document.body||!document.createElement)return el;el=document.createElement('div');el.id='grmC';el.hidden=true;el.setAttribute('role','status');
  el.innerHTML='<div class="gH"><b translate="no">Gro\'Mor</b><span class="gT"></span></div><div class="gB gA"><small>Éberség</small><i><i></i></i></div><div class="gB gP"><small>Átjutás</small><i><i></i></i></div><button type="button" class="du-btn du-btn--primary du-btn--compact gQ" aria-pressed="false">Csendes fúrás</button>';
  document.body.appendChild(el);if(!el.querySelector||!(T=el.querySelector('.gT'))||!T.classList){el=null;return null}A=el.querySelector('.gA i i');P=el.querySelector('.gP i i');B=el.querySelector('.gQ');B.addEventListener('click',e=>{e.stopPropagation();G.quiet();U.put()});return el},
 frame(dt){if((ac+=dt)<STEP_S)return;ac=0;if(!G.on&&(!el||el.hidden))return;U.put()},
 put(){if(!U.make())return;const v=G.on&&!(G.fall>0)&&(typeof tab==='undefined'||tab===0)&&!(W.PAU&&PAU.held);if(el.hidden===v){el.hidden=!v;if(v)U.place()}if(!v)return;
  const a=Math.round(G.O.a*50)/50,p=Math.round(G.O.p*50)/50,w=C.watch(G.O.t),t=w?'Figyel':'Mozdul',c=(w?'w':'m')+(a>.6?' hot':'');
  if(a!==la){la=a;A.style.transform='scaleX('+a+')'}if(p!==lp){lp=p;P.style.transform='scaleX('+p+')'};if(t!==lt){lt=t;T.textContent=t}if(c!==lh){lh=c;el.className=c}if(G.q!==lq){lq=G.q;B.setAttribute('aria-pressed',G.q?'true':'false')}},
 // a kép teteje alá, fölfelé menet a HAZA gomb fölé
 place(){try{const c=document.getElementById('cv').getBoundingClientRect(),y=W.DESK&&DESK.hb?c.top+DESK.hb.y:c.bottom-60;if(G.dir<0){el.style.top='auto';el.style.bottom=Math.round(W.innerHeight-y+8)+'px'}else{el.style.bottom='auto';el.style.top=Math.round(c.top+6)+'px'}}catch(e){}},
 // a kristály: a relikviák kártyáján
 card(){try{if(typeof document==='undefined'||!document.body)return;let c=document.getElementById('relCard');if(!c){c=document.createElement('div');c.id='relCard';document.body.appendChild(c)}
  c.innerHTML=`<div class="rcIn"><div class="rcK">{i:crystal} Ajándék a mélyből</div><img src="${IMG}" alt=""><b>Gro'Mor kristálya</b><p>A mag kristálya elvezeti a hőt: a forróság negyedével kevésbé lassítja és koptatja a fúrófejet.</p><div class="rcB"><button class="du-btn du-btn--primary b" onclick="REL.close()">Tovább fúrok</button></div></div>`;c.style.display='flex'}catch(e){}},
 // Dicsőségfal: a 12 filmes relikviától külön
 tile(){return G.live()&&G.st().k?`<button class="du-tile relFr" onclick="GMOU.card()"><img src="${IMG}" alt=""><b>Gro'Mor kristálya</b><small>5150 km</small></button>`:''}
};
W.GMOU=U;
})(typeof window!=='undefined'?window:globalThis);
