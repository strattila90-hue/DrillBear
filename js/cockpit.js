/* DrillUp Core Quest – a VEZÉRLŐHÍD ki/be kapcsolója (v6.15 E; korábban v5.72 fülke-nézet két háttal ülő kezelővel).
   A rajzot a js/bridge.js (BRG) adja: ívelt szeizmikus szonár (js/sonar.js), hőkamera-periszkóp (js/periscope.js) és
   a sárgaréz-acél vezérlőpult. Ez a modul csak a vásznat, a gombot ([compass], a bal oldali gombsorban) és a C billentyűt kezeli.
   A kezelőpult (kar, RPM) közben is használható. A rajz külön vásznon, ~30 fps-sel (BRIDGEDATA.FPS_MS).
   v6.15 E javítás: ha a #stage újraépül, a vászon visszakerül rá (korábban a nézet ilyenkor üres maradt).
   v6.15 E: a régi CK.dat() képkockánként új objektumot és tömböket hozott létre – megszűnt (a híd allokációmentes). */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('cockpit');
const tr=s=>{try{return W.I18N&&I18N.tr?I18N.tr(s):s}catch(e){return s}};
const CK={on:false,cv:null,lt:0,day:1,hinted:0,
 // ---- ki/be ----
 toggle(v){const on=(v==null?!CK.on:!!v)&&!(W.PN&&PN.CLEAN)/* v7.16: tiszta vezérlőhíd – a vezérlőhíd (szonár, periszkóp) nem kapcsolható be */;if(on===CK.on)return;CK.on=on;try{document.body.classList.toggle('ckon',on)}catch(e){}
  if(on){CK.mk();CK.lt=0;try{if(typeof toast==='function'&&!CK.hinted){CK.hinted=1;toast(tr('{i:compass} Vezérlőhíd – a kezelőpult közben is működik · C vagy a gomb: vissza'))}}catch(e){}}
  else if(CK.cv)CK.cv.style.display='none';try{if(W.clk)clk(on?620:420)}catch(e){}},
 mk(){const st=document.getElementById('stage');if(!st)return;let c=CK.cv;if(!c){c=document.createElement('canvas');c.id='ckv';CK.cv=c}if(c.parentNode!==st||!c.isConnected)st.appendChild(c);c.style.display='block'},
 btn(){if(typeof document==='undefined'||!document.getElementById)return;const st=document.getElementById('stage');if(!st)return;let b=document.getElementById('ckBtn');
  if(!b){b=document.createElement('button');b.id='ckBtn';b.className='du-btn du-btn--secondary du-btn--round';b.setAttribute('aria-label',tr('Vezérlőhíd'));b.title=tr('Vezérlőhíd (C)');b.onpointerdown=e=>{e.preventDefault();e.stopPropagation()};b.onclick=e=>{e.preventDefault();e.stopPropagation();CK.toggle()};st.appendChild(b)}
  const show=typeof tab!=='undefined'&&tab===0&&!(W.CIN&&CIN.on);b.style.display=show?'':'none';b.classList.toggle('on',CK.on)},
 // ---- képkocka ----
 frame(dt){if(!CK.on)return;if(typeof tab!=='undefined'&&tab!==0){CK.toggle(false);return}const c=CK.cv;if(!c)return;
  if(!c.isConnected||c.style.display!=='block')CK.mk();
  const now=typeof performance!=='undefined'?performance.now():Date.now(),B=W.BRIDGEDATA;if(now-CK.lt<(B?B.FPS_MS:30))return;const ddt=Math.min(.1,(now-(CK.lt||now))/1000)||.03;CK.lt=now;
  if(W.BRG)BRG.frame(c,ddt,now)}};
W.CK=CK;
if(W.on){on('frame',dt=>{try{CK.btn();CK.frame(dt)}catch(e){if(W.DBG)DBG.err='híd: '+(e.message||e)}});on('world.back',V=>{if(V&&V.day!=null)CK.day=V.day})}
if(typeof document!=='undefined'&&document.addEventListener)document.addEventListener('keydown',e=>{try{if(e.code!=='KeyC'||e.ctrlKey||e.metaKey||e.altKey||e.repeat)return;const t=e.target;if(t&&(t.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName||'')))return;if(typeof tab!=='undefined'&&tab!==0)return;if(document.getElementById('mm'))return;e.preventDefault();CK.toggle()}catch(_){}});
})(typeof window!=='undefined'?window:globalThis);
