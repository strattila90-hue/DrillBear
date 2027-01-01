/* DrillBear – a lézerszkenner kezelőfelülete (GSC, v7.87): fejléc, kép, gombok, kártya. Működés: js/gromor.js, kép: render/scanner.js, stílus: ui/screens/scanner.css. A lapra csak változáskor ír. */
(function(W){
'use strict';
const D=W.STEALTH,G=W.GMO,A=D&&W.GROMOR.MEET.AT_M,UI_S=.1;
const TXT=['Nem hall','Hall téged!','A szondára figyel','Nagyon közel!','Omlás'],CLS=['','h','p','d','d'];
let el=null,E={},L=false,R=false,ac=0,idle=0,mode='',ls=-1,lm=-1,lp=-1,ld='',lb=-1,ln=-1,bad=0;
const red=()=>!!(W.NAT&&NAT.reduced&&NAT.reduced());
const err=e=>{if(W.DBG)DBG.err='szkenner: '+(e&&e.message||e)};
const U={
 make(){if(typeof document==='undefined'||!document.body||!document.createElement)return false;const o=document.createElement('div');o.id='gsOv';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label',"Gro'Mor közel");
  o.innerHTML=`<div class="gsT"><b class="gsN">Gro'Mor közel</b><span class="gsS" role="status"></span><span class="gsD" translate="no"></span><span class="gsQ"><span>Szonda</span> <b></b></span><button type="button" class="du-btn du-btn--secondary du-btn--compact gsH" aria-label="Szünet">{i:pause}</button></div>
<div class="gsV"><canvas class="gsC"></canvas><canvas class="gsP" width="168" height="208" aria-hidden="true"></canvas><div class="gsL"><span>500 km (Gro'Mor)</span><span>a gép jele nagyítva</span><i></i></div><div class="gsR"></div><div class="gsF" hidden><b>Megmozdult, beomlott a járat</b><span>A darabok megmaradnak, onnan folytatod.</span></div></div>
<div class="gsB"><button type="button" class="du-btn du-btn--primary gsX" data-s="-1"><i class="gsA" aria-hidden="true"></i><span>BALRA</span></button><div class="gsM"><button type="button" class="du-btn du-btn--secondary" data-m="2">TELJES</button><button type="button" class="du-btn du-btn--secondary" data-m="1">CSENDES</button><button type="button" class="du-btn du-btn--secondary" data-m="0">ÁLLJ</button></div><button type="button" class="du-btn du-btn--primary gsX" data-s="1"><i class="gsA gsA2" aria-hidden="true"></i><span>JOBBRA</span></button></div><div class="gsK" hidden></div>`;
  if(!o.querySelector||!o.querySelector('.gsC'))return false;el=o;document.body.appendChild(o);for(const k of['S','D','Q','V','C','P','L','R','F','K'])E[k]=o.querySelector('.gs'+k);E.Q=E.Q.lastElementChild;E.I=E.L.lastElementChild;E.M=[...o.querySelectorAll('[data-m]')];
  for(const b of o.querySelectorAll('[data-s]')){const l=b.dataset.s<0,f=v=>{if(l)L=v;else R=v;b.classList.toggle('is-on',v);U.touch()};b.addEventListener('pointerdown',e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch(_){}f(true)});for(const n of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,()=>f(false))}
  for(const b of E.M){const f=()=>U.mode(+b.dataset.m);b.addEventListener('pointerdown',f);b.addEventListener('click',f)}
  E.C.addEventListener('pointerdown',e=>{if(!G.run)return;const r=E.C.getBoundingClientRect(),k=r.width/(E.C.clientWidth||1)||1;U.probe(W.GSCAN.wx((e.clientX-r.left)/k),W.GSCAN.wy((e.clientY-r.top)/k))});
  o.querySelector('.gsH').addEventListener('click',()=>U.pause());o.addEventListener('contextmenu',e=>e.preventDefault());return true},
 open(){U.close();ls=lm=lp=lb=ln=-1;ld='';bad=0;L=R=false;if(!U.make())return false;W.GSCAN.open(E.C,G.dir);U.card(G.full?'start':'short');return true},
 close(){if(!el)return;try{el.remove()}catch(e){}el=null;E={};mode='';W.GSCAN.close()},
 touch(){idle=0},
 mode(m){if(!G.run||!G.sim)return;U.touch();G.sim.mode=m;U.put()},
 probe(x,y){U.touch();if(W.STLC.probe(G.sim,x,y)&&W.GMOS)GMOS.shot();U.put()},
 // ---- kártyák: start | short | pause | win ----
 card(k){mode=k;G.run=false;L=R=false;const B=(c,t,f)=>`<button type="button" class="du-btn ${c} du-btn--block" onclick="${f}">${t}</button>`,home=B('du-btn--secondary','HAZA','GMO.leave()');
  const rules='<ul><li><b>BALRA / JOBBRA</b> <span>Vedd fel a türkiz darabokat, de ne érj Gro\'Mor testéhez.</span></li><li><b>TELJES</b> <span>Gyors, de messziről meghallja.</span></li><li><b>CSENDES</b> <span>Lassú, és csak közelről hallja.</span></li><li><b>ÁLLJ</b> <span>Nem hall, és kikerül.</span></li><li><b>Koppints a képre</b> <span>Szondát lősz ki, a hangja elcsalja.</span></li></ul><p>A szkenner csak a körbeforduló sugár alatt frissít, közben ő tovább mozog.</p>';
  E.K.innerHTML='<div class="gsI">'+(k==='win'?`<h2>${G.full?'Összeállt a kristálylap!':"Gro'Mor továbbengedett"}</h2>${G.full?`<img src="${W.GMOU.SCL}" alt=""><p>A kristálylap a Dicsőségfalra került.</p>`:''}`+B('du-btn--primary','Tovább fúrok','GMO.pass()'):
   k==='pause'?'<h2>Szünet</h2>'+B('du-btn--primary','FOLYTATÁS','GSC.go()')+home:
   k==='short'?"<h2>Gro'Mor közel</h2><p>Szedj fel három kristálydarabot, és továbbenged.</p>"+B('du-btn--primary','INDULÁS','GSC.go()')+home:
   "<h2>Gyűjtsd össze a kristálylapot!</h2><p>Gro'Mor elhullatta egy kristálylapját, tíz darabra tört. Ha összeáll, továbbenged.</p>"+rules+B('du-btn--primary','INDULÁS','GSC.go()')+home)+'</div>';E.K.hidden=false;try{E.K.querySelector('button').focus({preventScroll:true})}catch(e){}},
 go(){if(!el||!G.on||mode==='win')return;try{aInit();if(AC.state!=='running'&&AC.resume)AC.resume()}catch(e){}mode='';E.K.hidden=true;U.touch();G.run=true;try{document.activeElement.blur()}catch(e){}},
 pause(){if(el&&G.run&&!G.sim.won)U.card('pause')},
 win(){if(!el)return false;U.card('win');return true},
 // Vissza gomb: szünet, onnan folytatás
 back(){if(!el){G.leave();return}if(G.run)U.pause();else if(mode==='pause')U.go()},
 // ---- képkocka ----
 frame(dt){if(!el)return;const s=G.sim;s.steer=(L?-1:0)+(R?1:0);if(L||R)idle=0;if(G.run&&(idle+=dt)>D.AFK_S)U.pause();
  try{if(W.GSCAN.frame(s,dt,G.run,red())&&W.GMOS)GMOS.ping(s.hear>0);W.GSCAN.plate(E.P,s,dt)}catch(e){err(e);if(++bad>120){G.pass();return}}
  if((ac+=dt)>=UI_S){ac=0;U.put()}},
 put(){if(!el)return;const s=G.sim,t=W.STLC.state(s);if(t!==ls){ls=t;E.S.textContent=TXT[t];E.S.className='gsS '+CLS[t];E.F.hidden=t!==4}
  if(s.mode!==lm){lm=s.mode;for(const b of E.M){const v=+b.dataset.m===lm;b.classList.toggle('is-on',v);b.setAttribute('aria-pressed',v?'true':'false')}}
  if(s.probes!==lp){lp=s.probes;E.Q.textContent=lp}const d=U.km((S.depth+G.dir*s.y)/1e3);if(d!==ld){ld=d;E.D.textContent=d}
  const b=Math.round(W.GSCAN.barPx());if(b!==lb){lb=b;E.I.style.width=b+'px'}const n=t===4||s.near>=48?0:Math.round((1-Math.max(0,s.near)/48)*10)/10;if(n!==ln){ln=n;E.R.style.opacity=n}},
 km(v){let l;try{l=W.I18N&&I18N.loc}catch(e){}try{return(U.nf||(U.nf=new Intl.NumberFormat(l||'hu-HU',{minimumFractionDigits:3,maximumFractionDigits:3}))).format(v)+' km'}catch(e){return v.toFixed(3)+' km'}},
 key(e,d){if(!G.on||!el)return;const k=e.code;e.stopImmediatePropagation();if(e.ctrlKey||e.metaKey||e.altKey)return;if(!d){if(k==='ArrowLeft'||k==='KeyA')L=false;else if(k==='ArrowRight'||k==='KeyD')R=false;return}
  if(k==='Escape'||k==='KeyP'){e.preventDefault();if(!e.repeat)U.back();return}if(!G.run)return;U.touch();
  if(k==='ArrowLeft'||k==='KeyA')L=true;else if(k==='ArrowRight'||k==='KeyD')R=true;else if(e.repeat){}else if(k==='ArrowUp'||k==='KeyW')U.mode(Math.max(0,G.sim.mode-1));else if(k==='ArrowDown'||k==='KeyS')U.mode(Math.min(2,G.sim.mode+1));else if(k==='Space'||k==='KeyX')U.mode(0);else return;e.preventDefault()}
};
W.GSC=U;
if(typeof document!=='undefined'&&document.addEventListener){document.addEventListener('keydown',e=>U.key(e,true),true);document.addEventListener('keyup',e=>U.key(e,false),true);document.addEventListener('visibilitychange',()=>{if(document.hidden&&G.on)U.pause()})}
})(typeof window!=='undefined'?window:globalThis);
