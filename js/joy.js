/* Drill Up – szegecselt sárgaréz talpú, fekete gömbfejű irányváltókar (joystick-logika) a mozgáshoz (a négy iránygomb és az ÁLLJ helyett).
   Húzd a gombot: az uralkodó irányba (▲▼◀▶) indul a gép. Elengedve visszaugrik középre és megáll –
   kivéve, ha végállásba (ütközésig) tolod: ott marad (reteszel), a gép megy tovább. A gomb megérintése: állj, középre.
   Ha a gép magától megáll (üzemanyag, kemény kőzet, megtelt raktár…), a reteszelt gomb is visszaáll.
   Arányos (skálázható) sebesség: amíg húzod, a kitérés szabja a sebességet – kis kitérés = lassú, pontos haladás (12%),
   a végállás = teljes sebesség. A gombon a pillanatnyi fokozat (%) látszik. Billentyűzeten a Shift + irány = lassú menet (25%).
   v5.82: gyorsabb reagálás (kisebb holtjáték: 25%), irány-„ragadás” az átló közelében (nem ugrál ide-oda, nem áll meg–indul),
   rövid rezgés irányváltáskor, és a kar képe képkockánként legfeljebb egyszer frissül (az ujj 120–240 Hz-es mozgásjelei helyett).
   v6.10: véletlen indítás ellen – a kitérés az ujj leérkezési pontjától számít (puszta érintés nem indít), és a FELFELÉ irány
   biztonsági reteszes: legalább UP_F kitérés kell, és ott UP_MS ideig tartani (a ▲ körül töltődő gyűrű, lakat jelzi). */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('joy');
const DIRS={U:[0,-1],D:[0,1],L:[-1,0],R:[1,0]},COL={U:'#4fd0ff',D:'#ff9a1a',L:'#7cff6a',R:'#7cff6a'};
const JOY={ap:-1,dir:null,lat:false,drag:null,thr:1,MIN:.12,DZ:.25,HYS:1.35,UP_F:.6,UP_MS:400,pv:null,raf:0,ar:null,ad:undefined,
 // fokozat (0..1) a kitérésből: a holtjáték (DZ) fölött lineárisan MIN..1, a végállás közelében teljes
 thrOf(f){return f>=.92?1:Math.max(JOY.MIN,Math.min(1,JOY.MIN+(1-JOY.MIN)*(f-JOY.DZ)/(.92-JOY.DZ)))},
 // irány a kitérésből, „ragadással”: a másik tengelyre csak akkor vált, ha az egyértelműen (HYS-szer) erősebb
 dirOf(dx,dy,cur){const ax=Math.abs(dx),ay=Math.abs(dy);let h=ax>ay;if(cur){const ch=cur==='L'||cur==='R';if(ch&&ay<=ax*JOY.HYS)h=true;else if(!ch&&ax<=ay*JOY.HYS)h=false}return h?(dx>0?'R':'L'):(dy>0?'D':'U')},
 // a szimuláció sebesség-szorzója: csak a kar által húzott irányban (a ⌂ hazaút és a csörlő mindig teljes)
 k(){try{if(typeof S==='undefined'||S.st==='H'||S.st==='idle')return 1;if(JOY.drag&&JOY.drag.moved&&JOY.dir===S.st&&!JOY.lat)return JOY.thr;if(W.KB&&KB.slow&&KB.last&&KB.last.st===S.st)return KB.SLOW||.25}catch(e){}return 1},
 lbl(t){const v=t==null?'':String(t),k=JOY.el()&&document.getElementById('joyK'),s=k&&k.querySelector('span');if(s&&s.textContent!==v)s.textContent=v},
 // a kar képe képkockánként egyszer (a sok mozgásjel közül az utolsó számít)
 vis(dx,dy,lat){JOY.pv=[dx,dy,lat];if(JOY.raf)return;const rq=W.requestAnimationFrame;if(typeof rq!=='function'){JOY.flush();return}JOY.raf=rq(()=>{JOY.raf=0;JOY.flush()})},
 flush(){const p=JOY.pv;JOY.pv=null;if(p)JOY.put(p[0],p[1],p[2])},
 buzz(){try{if(W.navigator&&navigator.vibrate&&!(typeof S!=='undefined'&&S.set&&S.set.vib===false))navigator.vibrate(8)}catch(_){}},
 ui(){return`<div class="joy lev" id="joy" role="application" aria-label="Irányváltókar: húzd az irányba; a kitérés a sebesség, végállásban marad">
  <svg class="jS" viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="jRod" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe09a"/><stop offset=".45" stop-color="#b07f2c"/><stop offset="1" stop-color="#4a3208"/></linearGradient>
   <radialGradient id="jBoss" cx=".38" cy=".32" r=".7"><stop offset="0" stop-color="#ffe3a0"/><stop offset=".55" stop-color="#9c6e24"/><stop offset="1" stop-color="#3a2608"/></radialGradient></defs>
   <circle cx="50" cy="50" r="10" fill="url(#jBoss)" stroke="#170e07" stroke-width="1.5"/><circle cx="46" cy="46" r="2.2" fill="#fff4d0" opacity=".6"/>
   <line id="joyR" x1="50" y1="50" x2="50" y2="50" stroke="#120c07" stroke-width="10" stroke-linecap="round" opacity=".55" transform="translate(1.5,2)"/>
   <line id="joyRo" x1="50" y1="50" x2="50" y2="50" stroke="url(#jRod)" stroke-width="7" stroke-linecap="round"/><line id="joyRh" x1="50" y1="50" x2="50" y2="50" stroke="#fff0c0" stroke-width="1.8" stroke-linecap="round" opacity=".7" transform="translate(-1.2,-1.6)"/><circle cx="50" cy="50" r="4.2" fill="#2a1d13" stroke="#e0b860" stroke-width="1"/></svg>
  <i class="jA jU">▲</i><i class="jLk" aria-hidden="true"></i><i class="jA jD">▼</i><i class="jA jL">◀</i><i class="jA jR">▶</i><b class="jK" id="joyK"><span></span></b></div>`},
 el(){return typeof document!=='undefined'&&document.getElementById?document.getElementById('joy'):null},
 put(dx,dy,lat){JOY.pv=null;const j=JOY.el(),k=j&&document.getElementById('joyK');if(!k||!j)return;const tf=`translate(${dx.toFixed(1)}px,${dy.toFixed(1)}px)`;if(k.style.transform!==tf)k.style.transform=tf;if(j.classList.contains('lat')!==!!lat)j.classList.toggle('lat',!!lat);
  // a kar rúdja a középső csapágytól a fogantyúig (SVG, 0..100 egység)
  try{const w=JOY.w||(JOY.w=j.getBoundingClientRect().width)||126,ux=50+dx*100/w,uy=50+dy*100/w;for(const id of['joyR','joyRo','joyRh']){const l=document.getElementById(id);if(l){l.setAttribute('x2',ux.toFixed(1));l.setAttribute('y2',uy.toFixed(1))}}}catch(_){}
  if(JOY.ad!==JOY.dir||!JOY.ar||!JOY.ar.U||!JOY.ar.U.isConnected){JOY.ad=JOY.dir;if(!JOY.ar||!JOY.ar.U||!JOY.ar.U.isConnected){JOY.ar={};for(const d in DIRS)JOY.ar[d]=j.querySelector('.j'+d)}for(const d in DIRS){const a=JOY.ar[d];if(a)a.classList.toggle('on',JOY.dir===d)}}},
 center(){JOY.dir=null;JOY.lat=false;JOY.thr=1;JOY.arm(-1);JOY.put(0,0,false);JOY.lbl(null)},
 // a felfelé-retesz töltődése (0..1); -1 = nincs (a ▲ lakatja és gyűrűje)
 arm(p){const was=JOY.ap>=0;JOY.ap=p;if(p>=0)JOY.lbl('🔒');else if(was)JOY.lbl(null);const j=JOY.el();if(!j||!j.style)return;const on=p>=0;if(j.classList.contains('arm')!==on)j.classList.toggle('arm',on);if(on)j.style.setProperty('--arm',String(Math.min(1,p)));},
 go(d){if(d===JOY.dir)return;JOY.dir=d;if(d)JOY.buzz();try{if(d)go(d);else stp()}catch(e){}},
 down(e){const j=JOY.el();if(!j)return;e.preventDefault();e.stopPropagation();const r=j.getBoundingClientRect();
  JOY.w=r.width;JOY.drag={cx:r.left+r.width/2,cy:r.top+r.height/2,R:r.width*.34,id:e.pointerId,t:Date.now(),moved:false,was:JOY.lat,sx:e.clientX,sy:e.clientY,ox:JOY.lat?null:e.clientX,oy:JOY.lat?null:e.clientY,ua:0};try{j.setPointerCapture(e.pointerId)}catch(_){}
  // v6.10: a kitérés az ujj leérkezési pontjától számít – a puszta érintés (akár a gomb szélén) nem indítja a gépet
 },
 move(e){const g=JOY.drag;if(!g||e.pointerId!==g.id)return;if(!g.moved){if(Math.hypot(e.clientX-g.sx,e.clientY-g.sy)<7)return;g.moved=true}let dx=e.clientX-(g.ox!=null?g.ox:g.cx),dy=e.clientY-(g.oy!=null?g.oy:g.cy);const m=Math.hypot(dx,dy);if(m>g.R){dx*=g.R/m;dy*=g.R/m}
  const f=Math.min(1,m/g.R);
  if(f<JOY.DZ){JOY.vis(dx,dy,false);if(!g.was)JOY.go(null);return}
  const d=JOY.dirOf(dx,dy,JOY.dir);
  // felfelé biztonsági retesz: elég nagy kitérés és tartás kell (a ▲ gyűrűje töltődik); addig a gép áll
  if(d==='U'&&JOY.dir!=='U'){g.ux=dx;g.uy=dy;g.um=m;g.uf=f;if(f<JOY.UP_F){g.ua=0;JOY.arm(0);JOY.vis(0,Math.max(-g.R,dy),false);if(!g.was)JOY.go(null);return}
   if(!g.ua)g.ua=Date.now();const p=(Date.now()-g.ua)/JOY.UP_MS;if(p<1){JOY.arm(p);JOY.vis(0,Math.max(-g.R,dy),false);if(!g.was)JOY.go(null);return}}
  if(d!=='U'&&g.ua){g.ua=0;JOY.arm(0)}JOY.arm(-1);
  g.was=false;JOY.lat=false;
  // a gomb a választott tengelyre ugrik (egyértelmű irány)
  const v=DIRS[d],s=Math.min(g.R,m);JOY.thr=JOY.thrOf(f);JOY.go(d);JOY.vis(v[0]*s,v[1]*s,f>=.92);g.f=f;JOY.lbl(JOY.thr>=1?'':Math.round(JOY.thr*100)+'%')},
 up(e){const g=JOY.drag;if(!g||e.pointerId!==g.id)return;JOY.drag=null;JOY.pv=null;JOY.arm(-1);
  // érintés mozgás nélkül: állj
  if(!g.moved&&Date.now()-g.t<350){JOY.go(null);return JOY.center()}
  if(JOY.dir&&(g.f||0)>=.92){JOY.lat=true;JOY.thr=1;JOY.lbl(null);const v=DIRS[JOY.dir];JOY.put(v[0]*g.R,v[1]*g.R,true);try{beep(520,.04,.05,'square')}catch(_){}}
  else{JOY.go(null);JOY.center()}}};
W.JOY=JOY;
if(typeof document!=='undefined'&&document.addEventListener){
 document.addEventListener('pointerdown',e=>{if(e.target&&e.target.closest&&e.target.closest('#joy'))JOY.down(e)},true);
 document.addEventListener('pointermove',e=>{if(JOY.drag)JOY.move(e)},true);
 document.addEventListener('pointerup',e=>{if(JOY.drag)JOY.up(e)},true);
 document.addEventListener('pointercancel',e=>{if(JOY.drag)JOY.up(e)},true)}
// ha a gép magától megállt, a reteszelt joystick is középre áll; a nézet újrarajzolása után visszaáll a gomb helyzete
if(W.on)on('frame',()=>{try{const g=JOY.drag;if(g&&g.ua&&JOY.dir!=='U'){const p=(Date.now()-g.ua)/JOY.UP_MS;if(p>=1)JOY.move({pointerId:g.id,clientX:(g.ox!=null?g.ox:g.cx)+g.ux,clientY:(g.oy!=null?g.oy:g.cy)+g.uy});else JOY.arm(p)}if(typeof S==='undefined'||JOY.drag)return;if(JOY.dir&&S.st==='idle'&&!(W.HYD&&HYD.on())){JOY.center();return}
 if(JOY.lat&&JOY.dir){const k=document.getElementById('joyK');if(k&&!k.style.transform){const j=JOY.el(),R=j?j.getBoundingClientRect().width*.34:30,v=DIRS[JOY.dir];JOY.put(v[0]*R,v[1]*R,true)}}}catch(e){}});
})(typeof window!=='undefined'?window:globalThis);
