/* DrillUp Core Quest – SANDBOX mód (szabad játék, külön mentéssel).
   • Belépés (főmenü: Mentéseim, vagy Beállítások): a rendes játék félrekerül a saját helyére, és a sandbox-világ indul vagy folytatódik.
     Kilépéskor a legutóbbi rendes játék pontosan ott folytatódik, ahol hagytad (js/slots.js).
   • A sandboxban: minden fejlesztés a legmagasabb szinten, korlátlan pénz, mindig tele tank, a páncél nem sérül –
     szabadon bejárható a teljes nyitott világ (vulkánok, mély rétegek), bárhol lehet fúrni.
   • A sandbox-állapotot a játék jelzi (S.sbx = 1); a normál mentést nem érinti. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('sandbox');
const KEY='drillup1';
const ls={set(k,v){try{W.localStorage.setItem(k,v);return true}catch(e){return false}}};
const SBX={
 on(){try{return typeof S!=='undefined'&&!!S&&S.sbx===1}catch(e){return false}},
 // a sandbox-világ kiinduló állapota: minden fejlesztés a csúcson
 fresh(){const n=init();n.sbx=1;/* v7.25.2: a mentés-verzió is beíródik – nélküle betöltéskor minden régi migráció lefutott (v5.88: a gép 1. szintre esett, „Új, 10 szintes fejlesztési ágak!” sáv) */try{n.v=W.Save?Save.VER:n.v}catch(e){}try{for(const k in U){const a=U[k][1];if(Array.isArray(a))n.u[k]=a.length-1}}catch(e){}n.cash=1e12;n.hp=100;n.en=1;
  try{n.fuel=T[n.u.t][1]}catch(e){n.fuel=1e6}n.kz={p:.8,f:.8,lk:0,au:1};return n},
 // belépés és kilépés: a mentéshelyek közös, ellenőrzött váltásával (js/slots.js)
 enter(){if(W.DEMO&&DEMO.on)return DEMO.locked();if(!SBX.on())SLOTS.go('x')},
 exit(){if(SBX.on())SLOTS.go(SLOTS.last())},
 reset(){if(!SBX.on())return;const n=SBX.fresh();try{n.set=JSON.parse(JSON.stringify(S.set))}catch(e){}W.SAVE_LOCK=1;ls.set(KEY,JSON.stringify(n));try{location.reload()}catch(e){}},
 // minden szimulációs lépésben: korlátlan erőforrások
 sim(){if(!SBX.on())return;try{if(S.cash<1e11)S.cash=1e12;const tk=T[S.u.t][1];if(S.fuel<tk)S.fuel=tk;S.hp=100}catch(e){}},
 card(){const on=SBX.on();return `<div class="card" style="border-color:${on?'var(--ok)':'var(--edge-bronze)'}">{i:flask} <b>Sandbox mód</b> ${on?'<span style="color:var(--ok)">· BEKAPCSOLVA</span>':''}<div class="mu">Szabad játék külön mentéssel: minden fejlesztés a csúcson, korlátlan pénz és üzemanyag, a páncél nem sérül. Bárhol fúrhatsz, a teljes világ (vulkánok, mély rétegek) bejárható. A normál játékod félrekerül, és kilépéskor pontosan ott folytatódik.</div>`+
  (on?`<div class="row"><button class="du-btn du-btn--secondary b g" onclick="SBX.exit()">{i:eject} Vissza a normál játékba</button><button class="du-btn du-btn--primary b" onclick="NAT.ask('Újrakezded a sandbox-világot?','Újrakezdés',()=>SBX.reset())">{i:undo} Sandbox újrakezdése</button></div>`
     :`<button class="du-btn du-btn--secondary b g" style="width:100%" onclick="NAT.ask('Átlépsz a sandbox módba? A normál játékod mentése megmarad, és a kilépéskor onnan folytatod.','Sandbox',()=>SBX.enter())">{i:flask} Sandbox mód indítása</button>`)+`</div>`},
 badge(){if(typeof document==='undefined'||!document.getElementById)return;let b=document.getElementById('sbxB');const on=SBX.on();
  if(on&&!b){const t=document.getElementById('top');if(!t)return;b=document.createElement('span');b.id='sbxB';b.textContent='{i:flask} SANDBOX';b.style.cssText='margin-left:8px;padding:2px 7px;border-radius:8px;background:#1f4a2a;color:#9dffb0;font:bold 10px var(--hd-font);letter-spacing:.05em;border:1px solid #6dff8a;align-self:center';const br=t.querySelector('.brand');(br||t).after?br.after(b):t.appendChild(b)}
  else if(!on&&b)b.remove()}
};
W.SBX=SBX;
if(W.on){on('sim',()=>SBX.sim());let bt=0;on('frame',dt=>{bt+=dt;if(bt>1){bt=0;try{SBX.badge()}catch(e){}}})}
})(typeof window!=='undefined'?window:globalThis);
