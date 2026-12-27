/* DrillBear™ – a tervlapok nézője (v7.89): négy kézzel rajzolt tervlap a gépről a Tudás fülön.
   A kép felirat nélküli (assets/sheets/), csak megnyitáskor töltődik be; a szöveget a játék írja rá a választott nyelven (data/sheets.js).
   Koppintás: nagyítás oda / vissza; két ujj, görgő: nagyítás; húzás: mozgatás, teljes lapnál lapozás; nyilak, +, −, Esc. Stílus: ui/screens/sheets.css. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('sheets');
const D=W.SHEETD,N=D.L.length,cl=(v,a,b)=>v<a?a:v>b?b:v,FH='"DB Fej"',FB='"DB Kez"';
const err=e=>{try{DBG.err='tervlap: '+(e&&e.message||e)}catch(_){}};
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
// egy felirat a választott nyelven; a képletekben csak a tizedesjel változik
const txt=s=>{const I=W.I18N;if(!I||I.lang==='hu')return s;const t=/ = /.test(s)?s:I.tr(s);return I.dc==='.'?t.replace(/(\d),(\d{1,2})(?!\d)/g,'$1.$2'):t};
const row=t=>{const rot=t[8]?`;transform:rotate(${t[8]}deg)`:'';return`<div class="tlT${/[\u0600-\u06ff]/.test(txt(t[3]))?' a':''}${t[5]?' h':''}${t[6]?' o':''}${t[10]>1?' p':''}" style="font-size:${t[2]}px;line-height:${t[11]/t[2]};opacity:${t[7]}${rot}"><i></i>${esc(txt(t[3]))}</div>`};
const SHT={on:false,i:0,el:null,last:null,z:1,x:0,y:0,fit:1,P:new Map(),g:null,
 html(){return`<h3>Tervlapok</h3><div class="tlG">${D.L.map((l,i)=>`<button type="button" class="du-btn du-tile tlC" onclick="SHT.open(${i})"><b>${l[0][3]}</b><span>${i+1} / ${N}</span></button>`).join('')}</div>`},
 open(i){if(SHT.on||typeof document==='undefined'||!document.body)return false;const el=document.createElement('div'),b=(c,ic,n)=>`<button type="button" class="du-btn du-btn--secondary du-btn--icon du-btn--compact ${c}" aria-label="${n}">{i:${ic}}</button>`;
  el.id='tlOv';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','Tervlap');
  el.innerHTML=`<div class="tlV" tabindex="0"><div class="tlP" translate="no" style="width:${D.W}px;height:${D.H}px"></div></div><button type="button" class="du-btn du-btn--secondary tlE" hidden>A lap képe nem töltődött be. Ellenőrizd a hálózatot, és próbáld újra.</button>${b('tlX','close','Bezárás')}<div class="tlB">${b('tlL','left','Előző lap')}${b('tlO','zout','Kicsinyítés')}${b('tlI','zin','Nagyítás')}${b('tlR','right','Következő lap')}</div>`;
  try{SHT.last=document.activeElement}catch(e){}document.body.appendChild(el);SHT.el=el;SHT.on=true;SHT.P.clear();SHT.g=null;
  const q=s=>el.querySelector(s),v=q('.tlV'),on=(s,f)=>q(s).addEventListener('click',f);
  on('.tlX',SHT.close);on('.tlL',()=>SHT.go(-1));on('.tlR',()=>SHT.go(1));on('.tlI',()=>SHT.zoom(1.5));on('.tlO',()=>SHT.zoom(1/1.5));on('.tlE',()=>SHT.show(SHT.i));
  v.addEventListener('pointerdown',SHT.down);v.addEventListener('pointermove',SHT.move);v.addEventListener('pointerup',SHT.up);v.addEventListener('pointercancel',SHT.up);
  v.addEventListener('wheel',e=>{e.preventDefault();const r=v.getBoundingClientRect();SHT.zoom(Math.pow(D.WHEEL,-e.deltaY),e.clientX-r.left,e.clientY-r.top)},{passive:false});
  SHT.show(cl(i|0,0,N-1));try{v.focus({preventScroll:true,focusVisible:false})}catch(e){}return true},
 close(){if(!SHT.on)return;SHT.on=false;const el=SHT.el,l=SHT.last;SHT.el=SHT.last=SHT.g=null;SHT.P.clear();if(el)el.remove();try{if(l&&l.focus&&document.contains(l))l.focus({preventScroll:true})}catch(e){}},
 go(d){const i=SHT.i+d;if(!SHT.on||i<0||i>=N)return false;SHT.show(i);return true},
 show(i){SHT.i=i;const el=SHT.el,p=el.querySelector('.tlP'),E=el.querySelector('.tlE'),L=D.L[i];E.hidden=true;
  p.innerHTML=`<img alt="" draggable="false" width="${D.W}" height="${D.H}">`+L.map(row).join('');const im=p.firstChild;im.onerror=()=>{if(SHT.on&&SHT.i===i)E.hidden=false};im.src=D.DIR+'s'+(i+1)+'.webp';
  el.querySelector('.tlL').disabled=i===0;el.querySelector('.tlR').disabled=i===N-1;SHT.size();p.classList.add('w');
  // a betűk a szöveg jeleihez töltődnek be; utána kerül minden a helyére
  const s=L.map(t=>txt(t[3])).join(''),F=document.fonts,done=()=>{if(!SHT.on||SHT.i!==i||!p.isConnected)return;try{SHT.lay(p,L)}catch(e){err(e)}p.classList.remove('w')};
  if(F&&F.load)Promise.all([F.load('700 24px '+FH,s),F.load('400 17px '+FB,s)]).then(done,done);else done()},
 // a feliratok a helyükre: ami nem fér el, kisebb betűvel; az alapvonal a rajzé
 lay(p,L){const T=[...p.querySelectorAll('.tlT')],A=T.map((e,i)=>{const t=L[i];if(t[10]>1)e.style.width=t[9]+'px';return e});
  A.map(e=>e.offsetWidth).forEach((w,i)=>{const t=L[i];if(t[10]===1&&w>t[9])A[i].style.fontSize=t[2]*Math.max(D.FIT_MIN,t[9]/w)+'px'});
  A.forEach((e,i)=>{const t=L[i];if(t[10]<2)return;const h=t[10]*t[11]+2;for(let k=1;k>D.FIT_MIN&&(e.offsetHeight>h||e.scrollWidth>t[9]+1);){k-=D.FIT_STEP;e.style.fontSize=t[2]*k+'px'}});
  A.map(e=>[e.firstChild.offsetTop+e.firstChild.offsetHeight,e.offsetWidth]).forEach((m,i)=>{const t=L[i],s=A[i].style;s.top=t[1]-m[0]+'px';s.left=t[0]-m[1]*t[4]/2+'px';s.transformOrigin=t[4]*50+'% '+m[0]+'px'})},
 size(){const v=SHT.el.querySelector('.tlV');SHT.w=v.clientWidth;SHT.h=v.clientHeight;SHT.fit=Math.max(1e-3,Math.min(SHT.w/D.W,SHT.h/D.H));SHT.z=SHT.fit;SHT.put()},
 max(){return Math.max(SHT.fit*D.ZMAX,D.MAX)},
 put(){const z=SHT.z=cl(SHT.z,SHT.fit,SHT.max()),a=SHT.w-D.W*z,b=SHT.h-D.H*z;SHT.x=a>=0?a/2:cl(SHT.x,a,0);SHT.y=b>=0?b/2:cl(SHT.y,b,0);const e=SHT.el;e.querySelector('.tlP').style.transform=`translate(${SHT.x}px,${SHT.y}px) scale(${z})`;e.querySelector('.tlO').disabled=z<=SHT.fit*1.001;e.querySelector('.tlI').disabled=z>=SHT.max()*.999},
 zoom(k,x=SHT.w/2,y=SHT.h/2){if(!SHT.on||!(k>0))return;const o=SHT.z,z=cl(o*k,SHT.fit,SHT.max());SHT.x=x-(x-SHT.x)*z/o;SHT.y=y-(y-SHT.y)*z/o;SHT.z=z;SHT.put()},
 // ujjak: g = a mozdulat kezdete; két ujjnál a középpont és a távolság
 mid(){const a=[...SHT.P.values()],b=a[1]||a[0];return{x:(a[0].x+b.x)/2,y:(a[0].y+b.y)/2,d:Math.hypot(a[0].x-b.x,a[0].y-b.y),n:Math.min(2,a.length)}},
 at(e){const r=e.currentTarget.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}},
 down(e){if(e.button>0)return;try{e.currentTarget.setPointerCapture(e.pointerId)}catch(_){}SHT.P.set(e.pointerId,SHT.at(e));const m=SHT.mid();if(m.n===1)SHT.g={x:m.x,y:m.y,t:Date.now(),far:false,z:SHT.z};else if(SHT.g)SHT.g.far=SHT.g.two=true;SHT.m=m},
 move(e){if(!SHT.P.has(e.pointerId)||!SHT.g)return;SHT.P.set(e.pointerId,SHT.at(e));const m=SHT.mid(),o=SHT.m;if(Math.hypot(m.x-SHT.g.x,m.y-SHT.g.y)>D.TAP_PX)SHT.g.far=true;SHT.m=m;if(!SHT.g.far||m.n!==o.n)return;SHT.x+=m.x-o.x;SHT.y+=m.y-o.y;if(m.n===2&&o.d>1)SHT.zoom(m.d/o.d,m.x,m.y);else SHT.put()},
 up(e){if(!SHT.P.delete(e.pointerId))return;const g=SHT.g;if(SHT.P.size){SHT.m=SHT.mid();return}SHT.g=null;if(!g||e.type==='pointercancel')return;const p=SHT.at(e),dx=p.x-g.x,full=SHT.z<=SHT.fit*1.001;
  if(!g.far){if(Date.now()-g.t<=D.TAP_MS)SHT.zoom(full?Math.max(D.ZTAP,D.READ/SHT.z):SHT.fit/SHT.z,p.x,p.y);return}
  if(full&&!g.two&&Math.abs(dx)>SHT.w*D.SWIPE&&Math.abs(dx)>Math.abs(p.y-g.y)*1.5)SHT.go(dx<0?1:-1)},
 key(e){if(!SHT.on)return;const k=e.key,s=60;if(k==='Escape')SHT.close();else if(k==='+'||k==='=')SHT.zoom(1.5);else if(k==='-')SHT.zoom(1/1.5);else if(/^Arrow/.test(k)){const h=k==='ArrowLeft'?1:k==='ArrowRight'?-1:0,v=k==='ArrowUp'?1:k==='ArrowDown'?-1:0;if(SHT.z<=SHT.fit*1.001){if(h)SHT.go(-h)}else{SHT.x+=h*s;SHT.y+=v*s;SHT.put()}}
  else if(k==='Tab'){const f=[...SHT.el.querySelectorAll('button:not([disabled]):not([hidden]),.tlV')],i=f.indexOf(document.activeElement);f[(i+(e.shiftKey?-1:1)+f.length)%f.length].focus()}else{e.stopPropagation();return}e.preventDefault();e.stopPropagation()}
};
W.SHT=SHT;
if(typeof document!=='undefined'&&document.addEventListener)document.addEventListener('keydown',SHT.key,true);
if(W.addEventListener)W.addEventListener('resize',()=>{if(SHT.on)try{SHT.size()}catch(e){err(e)}});
})(typeof window!=='undefined'?window:globalThis);
