/* DrillUp – a főmenü DrillBear logója és reteszes indítógombja (adatok: data/mmlogo.js, képek: tools/logo.js; kimenet: assets/logo/, stílus: ui/screens/mainmenu.css).
   A gombot HOLD_S ideig nyomva kell tartani: a két acélretesz szétcsúszik, a fogaskerekek forognak, a logó csuklója (LL) izzik.
   Kattanáskor a gép az LL-nél behajlik, a fúrófeje forog, és RUN_S múlva indul a játék. Elengedve a retesz visszaugrik.
   Billentyűzet: Enter vagy Szóköz nyomva tartva. Képernyőolvasó egyszerű aktiválása (mutató és billentyű nélküli kattintás) azonnal nyit. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('mmlogo');
const D=W.LOGODATA,V=D.VIEW,C=D.CONE,pc=(a,b)=>(a/b*100).toFixed(3)+'%';
const EN=()=>!!(W.I18N&&I18N.lang!=='hu');
const im=(f,c)=>`<img class="${c||''}" src="assets/logo/${f}.webp" alt="" draggable="false">`;
// tizenkét fogú kerék; a küllők miatt a forgás kis méretben is látszik
const GEAR=(()=>{let d='';for(let i=0;i<48;i++){const a=i/48*2*Math.PI,r=i%4<2?48:39;d+=(i?'L':'M')+(50+r*Math.cos(a)).toFixed(1)+' '+(50+r*Math.sin(a)).toFixed(1)}
 return d+'ZM50 24a26 26 0 1 0 0 52a26 26 0 0 0 0-52Z'})();
const gear=k=>`<svg class="m3gr ${k}" viewBox="0 0 100 100"><path d="${GEAR}" fill-rule="evenodd"/><path d="M50 20V80M24 35L76 65M24 65L76 35" class="sp"/><circle cx="50" cy="50" r="11"/></svg>`;
const LATCH={p:0,held:false,on:false,run:0,last:0,tick:0,raf:0,
 // tiszta léptetés: a retesz új állása (0 zárva … 1 nyitva)
 step(p,dt,held){const d=dt>0&&dt<1?dt:0,q=Number.isFinite(p)?p:0;return Math.max(0,Math.min(1,held?q+d/D.HOLD_S:q-d/D.BACK_S))},
 calm(){return!!(W.NAT&&NAT.reduced&&NAT.reduced())},
 snd(k){try{if(typeof aInit==='function')aInit();if(typeof AC!=='undefined'&&AC&&AC.state==='suspended')AC.resume();if(!W.MX)return;
  if(k==='tick'){MX.tone('square',240+260*LATCH.p,150,.045,.05,1400);MX.noise(2400,1100,.05,.05,1.2)}
  else if(k==='open'){MX.thud(.5,72);MX.noise(6500,2600,.5,.1,1.1,.08);MX.hum(46,170,D.RUN_S,.16,15,.1);MX.noise(380,900,D.RUN_S,.1,.8,.15,true)}
  else MX.thud(.16,120)}catch(e){}},
 hap(p){if(W.NAT&&NAT.hap)NAT.hap(p)},
 root(){return document.querySelector('#mm .m3')},
 press(){if(LATCH.run||LATCH.held)return;LATCH.held=true;LATCH.snd('tick');LATCH.hap(12);LATCH.wake()},
 release(){if(!LATCH.held)return;LATCH.held=false;if(!LATCH.run&&LATCH.p>.15)LATCH.snd('back')},
 wake(){if(LATCH.on)return;LATCH.on=true;LATCH.last=0;LATCH.raf=requestAnimationFrame(LATCH.frame)},
 reset(){LATCH.p=0;LATCH.held=false;LATCH.run=0;LATCH.tick=0},
 open(){if(LATCH.run)return;const c=LATCH.calm(),r=LATCH.root();LATCH.p=1;LATCH.run=c?D.RUN_CALM_S:D.RUN_S;LATCH.snd('open');LATCH.hap(c?30:[40,30,90]);if(r){r.style.setProperty('--p',1);if(!c)r.classList.add('run')}LATCH.wake()},
 // csak addig fut, amíg a retesz mozog
 frame(ts){const L=LATCH,r=L.root();if(!r||!W.MM2||!MM2.on()){L.reset();L.on=false;return}
  const dt=L.last?Math.min(.1,(ts-L.last)/1000):0;L.last=ts;
  if(L.run){L.run-=dt;if(L.run<=0){L.reset();L.on=false;MM2.go();return}}
  else{L.p=L.step(L.p,dt,L.held);const k=Math.floor(L.p*D.TICKS);if(k>L.tick&&L.p<1){L.snd('tick');L.hap(8)}L.tick=k;r.style.setProperty('--p',L.p);
   if(L.p>=1)L.open();else if(!L.held&&L.p<=0){L.on=false;return}}
  L.raf=requestAnimationFrame(L.frame)},
 btn(e){const t=e&&e.target;return t&&t.closest?t.closest('#m3go'):null}};
const LOGO={
 // a főmenü képe a nyelv szerinti géptáblával
 hero(){return EN()?'assets/medve_hero_en.jpg':'assets/medve_hero.jpg'},
 html(){return`<h1 class="m3lo" aria-label="DrillBear™" translate="no"><span class="m3lb" aria-hidden="true">${im('joint')}${im(EN()?'rear-en':'rear-hu')}${im('heat-rear','ht')}<span class="fr">${im('front')}<i class="cn"></i>${im('heat-front','ht')}</span>${im('pin')}</span><span class="m3tm" aria-hidden="true">™</span></h1>`},
 vars(){return`--lr:${V[2]}/${V[3]};--px:${pc(D.PIN[0]-V[0],V[2])};--py:${pc(D.PIN[1]-V[1],V[3])};--cx:${pc(C[0]-V[0],V[2])};--cy:${pc(C[1]-V[1],V[3])};--cw:${pc(C[2],V[2])};--ch:${pc(C[3],V[3])};--bend:${D.BEND_DEG}deg;--trn:${D.TURNS*360}deg`},
 latch(txt){return`<span class="m3lt" aria-hidden="true"><span class="m3sl"><span class="m3lk l"></span><span class="m3lk r"></span></span><span class="m3hd">${txt}</span>${gear('l')}${gear('r')}</span>`}};
if(typeof document!=='undefined'&&document.addEventListener){const on=(t,f,o)=>document.addEventListener(t,f,o),act=e=>e.key==='Enter'||e.key===' ';
 on('pointerdown',e=>{if(LATCH.btn(e)&&!(e.button>0))LATCH.press()});
 on('pointerup',LATCH.release);on('pointercancel',LATCH.release);on('visibilitychange',LATCH.release);
 on('contextmenu',e=>{if(LATCH.btn(e))e.preventDefault()});
 on('keydown',e=>{if(!act(e)||!LATCH.btn(e))return;e.preventDefault();e.stopPropagation();if(!e.repeat)LATCH.press()},true);
 on('keyup',e=>{if(!act(e))return;if(LATCH.btn(e))e.preventDefault();LATCH.release()},true);
 on('click',e=>{if(LATCH.btn(e)&&e.detail===0)LATCH.open()});
 if(W.addEventListener)W.addEventListener('blur',LATCH.release)}
W.LATCH=LATCH;W.LOGO=LOGO;
})(typeof window!=='undefined'?window:globalThis);
