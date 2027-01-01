/* Drill Up – v7.32: tudományos oldal a pulton. Ha van szeizmográf vagy geológiai labor, a pult két oldalas: 1. vezérlés, 2. tudomány
   (szeizmográf élő görbével, mintamonitor mintavétellel, szonda, felderítő térkép – js/scimap.js). Lapozás: a játéktér jobb szélén lévő füllel (#sciTb) vagy a pulton oldalra húzással. A ZUHANÓFÉK mindkét oldalon
   a helyén marad, a tudományos oldalon külön ÁLL gomb van. Csak kijelzés: a műveletek a SZ / LAB / SP / JOY meglévő függvényei. Kinézet: ui/screens/science.css. */
(function(W){
'use strict';
const D=W.SCIDATA;if(!D)return;
W.MODS=W.MODS||[];W.MODS.push('scipage');
const L=(hu,en)=>W.I18N&&I18N.lang!=='hu'?en:hu,TR=s=>W.I18N&&I18N.tr?I18N.tr(s):s,$i=id=>typeof document!=='undefined'&&document.getElementById?document.getElementById(id):null;
const set=(id,s)=>{const e=$i(id);if(e&&e._sci!==s){e._sci=s;e.textContent=s}};
let ta=0,tb=0,tm=0,seen=-1,sw=null,eat=0;
const SCI={pg:0,hh:0,
 sz(){try{return GEO.ens().sz.lv|0}catch(e){return 0}},
 lab(){try{return GEO.ens().lab.lv|0}catch(e){return 0}},
 map(){return !!W.SMAP&&SMAP.own()},
 has(){return SCI.sz()>0||SCI.lab()>0||SCI.map()||!!W.OREFU&&OREFU.want()},
 // ---------- sablon (js/drillui.js dock) ----------
 probe(){return`<div class="hbFn cGrp cOps"><h6 class="cH">${L('SZONDA','PROBE')}</h6><div class="fP">${W.SP?SP.btn():''}</div></div>`},
 // a fül a játéktér jobb szélén, közvetlenül a műszerfal fölött; a pultból nem vesz el helyet
 tab(){const st=$i('stage');if(!st||!st.appendChild)return null;let b=$i('sciTb');const on=SCI.has()&&!!$i('sciP')&&!(W.CIN&&CIN.on);if(!b){if(!on||!(W.HUDB>0))return null;/* új játéktér: a pult ismert magassága azonnal érvényes, a fül egy képkockára sem kerül a pultra */if(st._hb===undefined&&st.style&&st.style.setProperty){st._hb=W.HUDB;st.style.setProperty('--hb',W.HUDB+'px')}b=document.createElement('button');b.id='sciTb';b.type='button';b.className='du-ctl sciTb';b.innerHTML='<span class="sciAr" id="sciTi" aria-hidden="true">'+D.ART.micro+'</span>';
   b.addEventListener('pointerdown',e=>e.stopPropagation());b.addEventListener('click',e=>{e.stopPropagation();SCI.go()});st.appendChild(b);b._new=1}const d=on?'':'none';if(b.style.display!==d||b._new===1){b.style.display=d;b._new=2;/* a kártyák a fül mellett keskenyebbek (hud.css) */const B=document.body;if(B&&B.classList)B.classList.toggle('sciOn',on)}return on?b:null},
 page(){if(!SCI.has()){SCI.pg=0;return''}const z=SCI.sz()>0,l=SCI.lab()>0,own=SCI.map(),m=own||!!W.OREFU&&OREFU.want();
  return`<div class="sciP" id="sciP" hidden><div class="sciR${m?' map':''}">${own?SMAP.tile():m?OREFU.offer():''}<div class="sciD">`
  +(z?`<div class="cGrp sciZ"><h6 class="cH">${L('SZEIZMOGRÁF','SEISMOGRAPH')}</h6><i class="sciC"><canvas id="sciZc"></canvas></i><div class="sciT"><b id="sciZr"></b><span id="sciZe"></span></div></div>`:'')
  +(l?`<div class="cGrp sciL"><h6 class="cH">${L('MINTA','SAMPLE')}</h6><div class="sciM"><i class="sciC"><canvas id="sciLc"></canvas></i><div class="sciT"><b id="sciLn"></b><span id="sciLd"></span><span id="sciLm"></span></div></div></div>`:'')
  +`</div></div><div class="sciB"><button type="button" class="du-btn du-btn--danger sciS" id="sciS" onclick="JOY.stop()">{i:stop} ${L('ÁLL','STOP')}</button>`
  +(l?`<button type="button" class="du-btn du-btn--primary sciK" id="sciK" onclick="LAB.take()" aria-label="${L('Mintavétel itt','Take a sample here')}">{i:micro} <span id="sciKv"></span></button>`:'')+SCI.probe()+'</div></div>'},
 // ---------- lapozás ----------
 go(p){if(!SCI.has())p=0;SCI.pg=p==null?1-SCI.pg:p?1:0;SCI.apply(true);try{if(W.FEEL)FEEL.hap(8)}catch(e){}},
 apply(anim){const P=$i('sciP');if(!P||!P.parentNode||!P.parentNode.querySelectorAll)return;const on=SCI.pg===1,row=P.parentNode;
  if(on&&P.hidden){const h=row.offsetHeight|0;if(h>60)SCI.hh=h}
  if(P.style)P.style.minHeight=(SCI.hh||D.H0)+'px';
  const A=row.querySelectorAll('.cMov,.hbSide');for(let i=0;i<A.length;i++){const s=A[i].style;if(!s||!s.setProperty)continue;if(on)s.setProperty('display','none','important');else s.removeProperty('display')}
  P.hidden=!on;if(P.classList)P.classList.toggle('in',!!(on&&anim));
  const b=$i('sciTb');const ic=$i('sciTi');if(ic&&ic._sci!==on){ic._sci=on;ic.innerHTML=on?D.ART.drill:D.ART.micro}
  if(b&&b.setAttribute){b.setAttribute('aria-label',on?L('Vissza a vezérléshez','Back to the controls'):L('Tudományos oldal: szeizmográf, mintamonitor, szonda','Science page: seismograph, sample monitor, probe'));b.setAttribute('aria-pressed',String(on));if(b.classList)b.classList.toggle('on',on)}
  ta=tb=tm=0},
 // húzás értelmezése: dx, dy (px); eredmény: −1 előre, 1 vissza, 0 nem lapozás
 swipe(dx,dy){if(!(Math.abs(dx)>=D.SWIPE_PX)||!(Math.abs(dx)>=D.SWIPE_K*Math.abs(dy)))return 0;return dx<0?-1:1},
 // ---------- kijelzők ----------
 cv(id){const c=$i(id);if(!c||!c.getContext)return null;const w=c.clientWidth|0,h=c.clientHeight|0;if(w<20||h<12)return null;const d=Math.min(2,W.devicePixelRatio||1),W1=Math.round(w*d),H1=Math.round(h*d);if(c.width!==W1||c.height!==H1){c.width=W1;c.height=H1;c._ok=0}const x=c.getContext('2d');if(!x)return null;x.setTransform(d,0,0,d,0,0);c._w=w;c._h=h;c._x=x;return c},
 wave(){const c=SCI.cv('sciZc');if(!c)return;const x=c._x,w=c._w,h=c._h,B=SZ.buf,n=B.length,cy=h/2,am=h/2-3;
  x.fillStyle='#07100b';x.fillRect(0,0,w,h);x.strokeStyle='#17422c';x.lineWidth=1;x.beginPath();for(let i=1;i<8;i++){const X=i*w/8;x.moveTo(X,0);x.lineTo(X,h)}for(let i=1;i<4;i++){const Y=i*h/4;x.moveTo(0,Y);x.lineTo(w,Y)}x.stroke();
  x.strokeStyle=SZ.flash>.05?'#ff7a5a':'#4df09a';x.lineWidth=1.6;x.beginPath();for(let i=0;i<n;i++){const X=i*w/(n-1),Y=cy-B[i]*am;if(i)x.lineTo(X,Y);else x.moveTo(X,Y)}x.stroke()},
 rock(){const c=SCI.cv('sciLc');if(!c)return;const s=GEO.ens().lab.last,k=s?s.t:0;if(!(LAB.busy>0)&&c._ok&&c._k===k)return;LAB.paintSample(c._x,c._w,c._h,s,LAB.busy);c._k=k;c._ok=LAB.busy>0?0:1},
 text(){const E=GEO.ens();
  if(E.sz.lv){set('sciZr',({1:'2 km',2:'4 km',3:'6 km'})[E.sz.lv]||'');const e=SZ.eta(),l=E.sz.log[0],u=L(' mp',' s');
   set('sciZe',e.p!==null?'P '+e.p.toFixed(1)+u:e.s!==null?'S '+e.s.toFixed(1)+u:l?'M'+l.M.toFixed(1)+' · '+nf(l.r/1000,1)+' km':L('nincs rengés','no quake'))}
  if(E.lab.lv){const s=E.lab.last;set('sciLn',s&&LY[s.li]?TR(LY[s.li][0]).split(' (')[0]:TR('Nincs minta'));set('sciLd',s?DPT.fmt(Math.round(s.d))+' · '+nf(s.T)+' °C':'');
   set('sciLm',s&&s.comp?s.comp.slice(0,2).map(c=>TR(c.n)).join(', '):s?nf(s.hr)+' MPa':'');set('sciKv',TR(ft(LAB.SAMPLE)));const k=$i('sciK');if(k&&k.classList)k.classList.toggle('dim',!(S.depth>=1&&S.cash>=LAB.SAMPLE)||LAB.busy>0)}
  const m=$i('sciS');if(m&&m.classList)m.classList.toggle('dim',!JOY.moving())},
 // a fül kiemelése, ha a szeizmográf közeledő rengést jelez
 place(){const b=SCI.tab();if(!b)return;if(b._new){b._new=0;SCI.apply(false)}
  const nt=!SCI.pg&&!!W.OREFU&&OREFU.buyable()&&OREFU.want();if(b._nt!==nt){b._nt=nt;if(b.classList)b.classList.toggle('ntf',nt)}
  let q=false;try{const e=SZ.eta();q=SCI.sz()>0&&(e.p!==null||e.s!==null)}catch(e){}if(b._q!==q){b._q=q;if(b.classList)b.classList.toggle('q',q)}},
 frame(dt){if(typeof tab==='undefined'||tab!==0)return;const P=$i('sciP');if(!P){if(seen){seen=0;SCI.tab()}return}
  if(P._sci!==1){P._sci=1;seen=1;SCI.apply(false)}
  tb-=dt;if(tb<=0){tb=D.TEXT_S;SCI.place();if(SCI.pg)SCI.text()}
  if(!SCI.pg)return;ta-=dt;if(ta<=0){ta=D.DRAW_S;if(SCI.sz())SCI.wave();if(SCI.lab())SCI.rock()}
  if(W.OREFU&&ta===D.DRAW_S)OREFU.sync();
  if(SCI.map()){tm-=dt;if(tm<=0){tm=W.MAPDATA.DRAW_S;SMAP.sync();if(SMAP.on()&&!SMAP.open_)SMAP.mini()}}}
};
W.SCI=SCI;
if(W.on)on('frame',dt=>{try{SCI.frame(dt)}catch(e){if(W.DBG)DBG.err='scipage: '+(e.message||e)}});
if(typeof document!=='undefined'&&document.addEventListener){
 const start=e=>{sw=null;if(!SCI.has()||!e.target||!e.target.closest||!e.target.closest('.cdk'))return;if(e.target.closest('#joy,.c-brk,input,#bSP'))return;sw={id:e.pointerId,x:e.clientX,y:e.clientY}};
 /* már húzás közben lapoz (lassú eszközön sem vész el); a húzás végén a gomb, amin az ujj felengedett, nem kapcsol */
 const mv=e=>{if(!sw||sw===1||sw.id!==e.pointerId)return;const d=SCI.swipe(e.clientX-sw.x,e.clientY-sw.y);if(!d)return;sw=1;const p=d<0?1:0;if(p!==SCI.pg)SCI.go(p)};
 const end=e=>{mv(e);eat=sw===1?Date.now():0;sw=null};
 document.addEventListener('pointerdown',start,true);document.addEventListener('pointermove',mv,true);document.addEventListener('pointerup',end,true);document.addEventListener('pointercancel',()=>{sw=null},true);
 document.addEventListener('click',e=>{if(eat&&Date.now()-eat<350&&e.target&&e.target.closest&&e.target.closest('.cdk')){e.preventDefault();e.stopPropagation()}eat=0},true);
}
})(typeof window!=='undefined'?window:globalThis);
