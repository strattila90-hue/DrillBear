/* Drill Up – v6.11: FORGÓ VÁLASZTÓKAPCSOLÓ a régi gömbfejű irányváltókar helyett (ipari vezérlőpult-kapcsoló).
   • Kapcsoló: nagy, bordázott forgatógomb mutatóval, négy reteszelő állással: fent ÁLL, jobbra ▶, lent ▼, balra ◀ (a mutató arra
     mutat, amerre a gép megy). Forgatás közben a gép NEM indul (az állásokon csak kattan/rezeg); elengedéskor a legközelebbi
     állásba ugrik, és csak akkor indul. Puszta érintés a gombon = ÁLL. Az állás-feliratokra (◀ ▼ ▶) koppintva is választható.
   • FEL: külön, sárga-fekete fedeles gomb – első koppintás felhajtja a fedelet (FEL_MS ideig), a második indítja. Véletlenül nem indul.
   • GÁZ: függőleges gázkar a kapcsoló mellett – a menetsebesség MIN..100% (S.set.gas, a mentés része; régi mentésben nincs → 100%).
     A ⌂ hazaút és a csörlő mindig teljes sebességű; billentyűzeten a Shift + irány továbbra is lassú menet (25%).
   • Ha a gép magától megáll, vagy más (billentyűzet, ⌂) vált irányt, a kapcsoló követi. Az API (JOY.go, center, k, put, dir, drag) megmaradt. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('joy');
const L=(hu,en)=>{try{return I18N.lang==='en'?en:hu}catch(e){return hu}};
const DIRS={U:[0,-1],D:[0,1],L:[-1,0],R:[1,0]},POS=[null,'R','D','L'],ANG={R:90,D:180,L:270};
const wrap=a=>{a=((a+180)%360+360)%360-180;return a};
const JOY={dir:null,lat:false,drag:null,thr:1,MIN:.12,DZ:.25,HYS:1.35,FEL_MS:3000,TAP_MS:350,TAP_PX:6,a:0,cov:0,pv:null,ap:-1,
 // a gázkar állása (0..1 helyett MIN..1)
 gas(){try{const g=+S.set.gas;return g>0&&isFinite(g)?Math.max(JOY.MIN,Math.min(1,g)):1}catch(e){return 1}},
 setGas(g){try{S.set.gas=Math.round(Math.max(JOY.MIN,Math.min(1,+g||1))*100)/100}catch(e){}JOY.gasVis()},
 // régi segédek (billentyűzet, tesztek): fokozat a kitérésből, irány a kitérésből
 thrOf(f){return f>=.92?1:Math.max(JOY.MIN,Math.min(1,JOY.MIN+(1-JOY.MIN)*(f-JOY.DZ)/(.92-JOY.DZ)))},
 dirOf(dx,dy,cur){const ax=Math.abs(dx),ay=Math.abs(dy);let h=ax>ay;if(cur){const ch=cur==='L'||cur==='R';if(ch&&ay<=ax*JOY.HYS)h=true;else if(!ch&&ax<=ay*JOY.HYS)h=false}return h?(dx>0?'R':'L'):(dy>0?'D':'U')},
 // a szimuláció sebesség-szorzója: a gázkar (a ⌂ hazaút és álló gép mindig 1; Shift = lassú)
 k(){try{if(typeof S==='undefined'||S.st==='H'||S.st==='idle')return 1;if(W.KB&&KB.slow&&KB.last&&KB.last.st===S.st)return KB.SLOW||.25;return JOY.gas()}catch(e){}return 1},
 buzz(ms){try{if(W.navigator&&navigator.vibrate&&!(typeof S!=='undefined'&&S.set&&S.set.vib===false))navigator.vibrate(ms||8)}catch(_){}},
 tick(f){try{if(typeof beep==='function')beep(f||900,.02,.035,'square')}catch(_){}},
 ui(){const g=JOY.gas();return`<div class="joy dial" id="joy" role="group" aria-label="${L('Választókapcsoló: forgasd az irányba, elengedve indul; a gomb érintése: állj','Selector switch: turn to a direction, it starts on release; tap the knob to stop')}">
  <div class="dlW"><svg class="dlS" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="47" class="dlB0"/><circle cx="50" cy="50" r="41" class="dlB1"/>
   <g class="dlT0"><rect x="48.6" y="4" width="2.8" height="8" rx="1"/><rect x="88" y="48.6" width="8" height="2.8" rx="1"/><rect x="48.6" y="88" width="2.8" height="8" rx="1"/><rect x="4" y="48.6" width="8" height="2.8" rx="1"/></g>
   <g class="dlT1"><rect x="80.4" y="17.4" width="1.6" height="4.6" rx=".8" transform="rotate(45 81.2 19.7)"/><rect x="80.4" y="78" width="1.6" height="4.6" rx=".8" transform="rotate(-45 81.2 80.3)"/><rect x="18" y="78" width="1.6" height="4.6" rx=".8" transform="rotate(45 18.8 80.3)"/><rect x="18" y="17.4" width="1.6" height="4.6" rx=".8" transform="rotate(-45 18.8 19.7)"/></g></svg>
   <i class="dlP d0" data-d="0">${L('ÁLL','STOP')}</i><i class="dlP dR" data-d="R">▶</i><i class="dlP dD" data-d="D">▼</i><i class="dlP dL" data-d="L">◀</i>
   <b class="dlK" id="joyK"></b><b class="dlC" id="dlC"><span></span></b></div>
  <div class="dlSide"><div class="dlG" id="dlG" title="${L('Gázkar: menetsebesség','Throttle: travel speed')}"><i class="dlGt"></i><i class="dlGf" style="height:${Math.round(g*100)}%"></i><b class="dlGh" style="bottom:${Math.round(g*100)}%"></b></div><i class="dlGl">${L('GÁZ','GAS')}</i>
   <button class="dlU" id="dlU" type="button" aria-label="${L('FEL – kétlépcsős: fedél fel, majd indítás','UP – two steps: lift the cover, then start')}"><span class="dlUc"></span><span class="dlUt">▲</span></button></div></div>`},
 el(){return typeof document!=='undefined'&&document.getElementById?document.getElementById('joy'):null},
 // a középső felirat (állapot / gáz %)
 lbl(t){const v=t==null?'':String(t),k=JOY.el()&&document.getElementById('dlC'),s=k&&k.querySelector('span');if(s&&s.textContent!==v)s.textContent=v},
 // a gomb szöge (fok; 0 = fent/ÁLL, 90 = jobbra, 180 = lent, 270 = balra); a legrövidebb úton forog
 rot(a,anim){JOY.a=a;const k=JOY.el()&&document.getElementById('joyK');if(!k||!k.style)return;const tf='rotate('+a.toFixed(1)+'deg)';if(k.classList)k.classList.toggle('anim',!!anim);if(k.style.transform!==tf)k.style.transform=tf},
 target(d){const t=d&&ANG[d]!=null?ANG[d]:0;return JOY.a+wrap(t-JOY.a)},
 // kompatibilitás: a billentyűzet (keys.js) vektorral jelzi az irányt → a kapcsoló arra áll
 put(dx,dy){const d=dx||dy?JOY.dirOf(dx,dy,null):null;JOY.rot(JOY.target(d==='U'?null:d),true);JOY.mark()},
 vis(dx,dy){JOY.put(dx,dy)},flush(){},arm(){},
 // az aktív állás-felirat és a FEL gomb jelzése
 mark(){const j=JOY.el();if(!j||!j.querySelectorAll)return;const st=typeof S!=='undefined'?S.st:null;const ps=j.querySelectorAll('.dlP');for(let i=0;i<ps.length;i++){const p=ps[i],d=p.getAttribute('data-d');p.classList.toggle('on',d==='0'?(!st||st==='idle'):d===st)}
  const u=document.getElementById('dlU');if(u){u.classList.toggle('on',st==='U');u.classList.toggle('open',st!=='U'&&Date.now()-JOY.cov<JOY.FEL_MS)}
  const c=st==='U'?'▲':st==='H'?'⌂':(st==='L'||st==='R'||st==='D')?(JOY.gas()<1?Math.round(JOY.gas()*100)+'%':''):'';JOY.lbl(c)},
 gasVis(){const G=typeof document!=='undefined'&&document.getElementById&&document.getElementById('dlG');if(!G)return;const g=JOY.gas(),f=G.querySelector('.dlGf'),h=G.querySelector('.dlGh'),p=Math.round(g*100)+'%';if(f&&f.style.height!==p)f.style.height=p;if(h&&h.style.bottom!==p)h.style.bottom=p;JOY.mark()},
 center(){JOY.dir=null;JOY.lat=false;JOY.thr=1;JOY.rot(JOY.target(null),true);JOY.mark()},
 go(d){if(d===JOY.dir)return;JOY.dir=d;if(d)JOY.buzz();try{if(d)go(d);else stp()}catch(e){}JOY.mark()},
 // a választott állás alkalmazása (elengedéskor / felirat-koppintáskor)
 pick(d){JOY.rot(JOY.target(d),true);if(d){JOY.cov=0;JOY.go(d)}else{JOY.go(null);JOY.dir=null}JOY.tick(d?1100:700);JOY.mark()},
 // FEL: kétlépcsős fedeles gomb
 up(){const st=typeof S!=='undefined'?S.st:null;if(st==='U'){JOY.pick(null);return}
  if(Date.now()-JOY.cov<JOY.FEL_MS){JOY.cov=0;JOY.rot(JOY.target(null),true);JOY.go('U');JOY.tick(1300)}else{JOY.cov=Date.now();JOY.tick(500);JOY.buzz(12)}JOY.mark()},
 // húzás a gombon: a gomb az ujjat követi (forog), elengedéskor kattan be
 down(e){const j=JOY.el();if(!j)return;const t=e.target;
  if(t&&t.closest&&t.closest('.dlU')){e.preventDefault();JOY.up();return}
  e.preventDefault();e.stopPropagation();
  const G=t&&t.closest&&t.closest('.dlG');if(G){const r=G.getBoundingClientRect();JOY.drag={gas:1,top:r.top,h:r.height,id:e.pointerId,moved:false};JOY.gmove(e);try{j.setPointerCapture(e.pointerId)}catch(_){}return}
  const P=t&&t.closest&&t.closest('.dlP');const w=j.querySelector('.dlW'),r=(w||j).getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
  JOY.drag={cx,cy,id:e.pointerId,t:Date.now(),moved:false,sx:e.clientX,sy:e.clientY,a0:JOY.a,f0:Math.atan2(e.clientX-cx,-(e.clientY-cy))*57.2958,pos:P?P.getAttribute('data-d'):null,det:Math.round(JOY.a/90)};
  try{j.setPointerCapture(e.pointerId)}catch(_){}},
 gmove(e){const g=JOY.drag;if(!g||!g.gas||e.pointerId!==g.id)return;g.moved=true;const f=1-(e.clientY-g.top)/Math.max(1,g.h);JOY.setGas(f)},
 move(e){const g=JOY.drag;if(!g||e.pointerId!==g.id)return;if(g.gas){JOY.gmove(e);return}
  if(!g.moved){if(Math.hypot(e.clientX-g.sx,e.clientY-g.sy)<JOY.TAP_PX)return;g.moved=true}
  // az ujj szögének lépésenkénti változását összegezzük (teljes fordulaton át sem ugrik vissza)
  const f=Math.atan2(e.clientX-g.cx,-(e.clientY-g.cy))*57.2958;g.last=(g.last==null?g.a0:g.last)+wrap(f-(g.fl==null?g.f0:g.fl));g.fl=f;JOY.rot(g.last,false);
  const det=Math.round(g.last/90);if(det!==g.det){g.det=det;JOY.tick(820);JOY.buzz(5)}},
 end(e){const g=JOY.drag;if(!g||e.pointerId!==g.id)return;JOY.drag=null;if(g.gas)return;
  // érintés mozgás nélkül: a feliraton = az az állás; a gombon = ÁLL
  if(!g.moved&&Date.now()-g.t<JOY.TAP_MS*3){if(g.pos){JOY.pick(g.pos==='0'?null:g.pos)}else JOY.pick(null);return}
  if(!g.moved){JOY.rot(JOY.target(JOY.dir),true);return}
  const i=((Math.round(JOY.a/90)%4)+4)%4;JOY.pick(POS[i])},
 // képkockánként: a kapcsoló kövesse a gép tényleges irányát (ha magától állt meg, vagy a billentyűzet / ⌂ váltott)
 sync(){if(JOY.drag)return;const st=typeof S!=='undefined'?S.st:null,d=(st==='L'||st==='R'||st==='D')?st:null;
  if(JOY.dir&&st==='idle'&&!(W.HYD&&HYD.on&&HYD.on()))JOY.dir=null;
  const t=JOY.target(d);if(Math.abs(t-JOY.a)>.5)JOY.rot(t,true);
  // a DOM csak állapotváltáskor frissül (irány, gáz, fedél)
  const op=Date.now()-JOY.cov<JOY.FEL_MS,g=JOY.gas();if(st!==JOY.sSt||g!==JOY.sG||op!==JOY.sO){JOY.sSt=st;JOY.sG=g;JOY.sO=op;JOY.mark()}}};
W.JOY=JOY;
if(typeof document!=='undefined'&&document.addEventListener){
 document.addEventListener('pointerdown',e=>{if(e.target&&e.target.closest&&e.target.closest('#joy'))JOY.down(e)},true);
 document.addEventListener('pointermove',e=>{if(JOY.drag)JOY.move(e)},true);
 document.addEventListener('pointerup',e=>{if(JOY.drag)JOY.end(e)},true);
 document.addEventListener('pointercancel',e=>{if(JOY.drag)JOY.end(e)},true)}
if(W.on)on('frame',()=>{try{if(typeof document!=='undefined'&&document.getElementById&&document.getElementById('joy'))JOY.sync()}catch(e){}});
})(typeof window!=='undefined'?window:globalThis);
