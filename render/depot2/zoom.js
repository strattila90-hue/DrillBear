/* render/depot2/zoom.js – Depó, nézelődés (D2Z), v8.14: két ujj, egérgörgő vagy dupla koppintás 1x és 2x között; nagyítva egy ujjal minden irányba húzható.
   Nagyítva a kamera nem követi a munkát; elhúzás után néhány másodpercig vár (v8.20: egyébként magától közelít és követi az anyagot, D2S.follow). Fő gomb, Vissza, Esc: vissza az alapnézetbe. Számítás: core/game/depotzoom.js (DZMC), számok: data/depotyard.js ZOOM. */
(function(W){
'use strict';
const S=W.D2S,Z=W.DZMC,D=W.DYDATA;if(!S||!Z||!D)return;
const Q=D.ZOOM,A={z:1,x:0,y:0},B={z:1,x:0,y:0},P=[{id:-1,x:0,y:0},{id:-1,x:0,y:0}],cl=(v,a,b)=>v>a?(v<b?v:b):a,el=i=>{try{return document.getElementById?document.getElementById(i):null}catch(e){return null}};
let tw=-1/* átúszás 0..1; -1: áll */,still=0,sx=0,sy=0,sz=1,moved=false,pd=0,tap=0,tx=0,ty=0,tm=0,cls=false,box=null,hint=-1,seen=null;
const lone=()=>P[0].id>=0&&P[1].id<0,two=()=>P[0].id>=0&&P[1].id>=0;
const Z2={
 man:false/* a játékos nagyított (v8.20: a magától közelítő kamera nem számít nézelődésnek) */,
 on(){return Z2.man&&S.v.z>1},
 touch(){return P[0].id>=0},
 going(){return tw>=0},
 busy(){return P[0].id>=0||tw>=0||S.auto||S.v.z>1&&still<Q.T_SHARP},
 // a látható rész indulásakor az alapnézetből
 sync(){const v=S.v;if(v.z<=1){v.z=1;v.x=S.cx+S.cam;v.y=-S.cy}},
 // azonnali nagyítás a kép (u, v) pontja körül (0..1)
 to(z,u,v){Z2.sync();tw=-1;Z.at(S.v,z,u,v,S.b);Z2.man=S.v.z>1;if(!Z2.man)S.settle(S.v.x,true);Z2.used()},
 // sima átmenet: k = 2 közelebb az (u, v) ponthoz, k = 1 vissza az alapnézetbe
 glide(z,u,v,keep){Z2.sync();const s=S.v;A.z=s.z;A.x=s.x;A.y=s.y;B.z=s.z;B.x=s.x;B.y=s.y;Z.at(B,z,u,v,S.b);if(z<=1){B.x=cl(s.x+S.b.w/s.z/2-S.b.w/2,S.b.l,Math.max(S.b.l,S.b.r-S.b.w));B.y=S.b.t}tw=0;Z2.man=z>1;Z2.keep=keep!==false;Z2.used()},
 keep:true,
 home(follow){if(!Z2.man&&tw<0||S.v.z<=1&&tw<0||tw>=0&&B.z<=1)return false;Z2.glide(1,.5,.5,!follow);return true},
 // egyszer-egyszer mutatott útmutató
 used(){if(seen!==true){seen=true;try{localStorage.setItem('du_d2z','1')}catch(e){}}const h=el('d2h');if(h)h.hidden=true;hint=-2},
 step(dt){const v=S.v;if(tw>=0){tw=Math.min(1,tw+dt/Q.T_SNAP);Z.mix(v,A,B,tw,S.b);if(tw>=1){tw=-1;if(v.z<=1){v.z=1;S.settle(v.x,Z2.keep)}}}
  if(v.z>1){if(v.x===sx&&v.y===sy&&v.z===sz)still+=dt;else{still=0;sx=v.x;sy=v.y;sz=v.z}if(still>=Q.T_SHARP&&tw<0&&P[1].id<0&&Z2.man)S.sharp()}
  const c=v.z>1.01&&Z2.man,e=el('dp2');if(c!==cls||e!==box){cls=c;box=e;/* a lap újraépülhet nagyítás közben */const b=e&&e.closest&&e.closest('.d2W');if(b)b.classList.toggle('zm',c)}
  if(seen===null)try{seen=localStorage.getItem('du_d2z')==='1'}catch(e){seen=true}
  if(!seen&&hint>-2){hint=hint<0?0:hint+dt;const h=el('d2h');if(h){const s=hint>Q.HINT&&hint<Q.HINT+7;if(h.hidden===s)h.hidden=!s}if(hint>Q.HINT+7)Z2.used()}}
};
W.D2Z=Z2;
// másik lapról visszatérve mindig az alapnézet fogad
if(W.on)W.on('frame',()=>{if((S.v.z>1||tw>=0)&&typeof tab!=='undefined'&&tab!=3){S.v.z=1;tw=-1;Z2.man=S.auto=false;P[0].id=P[1].id=-1;S.drop()}});
if(typeof document==='undefined'||!document.addEventListener)return;
const on=(n,f,c)=>document.addEventListener(n,f,c||false),me=e=>e.target&&e.target.id==='dp2';
// a mutató helye a vászon CSS-képpontjaiban (a nagy kijelző CSS-nagyításával is)
const at=(e,o)=>{const t=e.target,r=t.getBoundingClientRect();o.x=(e.clientX-r.left)*((t.clientWidth||r.width)/(r.width||1));o.y=(e.clientY-r.top)*((t.clientHeight||r.height)/(r.height||1));return o},H={x:0,y:0},w=()=>S.b.w*S.s,h=()=>S.b.h*S.s;
on('pointerdown',e=>{if(!me(e)||e.button>0)return;const i=P[0].id<0?0:P[1].id<0?1:-1;if(i<0)return;at(e,P[i]);P[i].id=e.pointerId;try{e.target.setPointerCapture(e.pointerId)}catch(_){}
 if(i===0){moved=false;tw=-1;tx=P[0].x;ty=P[0].y;S.grab(P[0].x)}else{Z2.sync();moved=true;S.drop();pd=Math.hypot(P[0].x-P[1].x,P[0].y-P[1].y)}});
on('pointermove',e=>{if(!me(e))return;const i=e.pointerId===P[0].id?0:e.pointerId===P[1].id?1:-1;if(i<0)return;at(e,H);const q=P[i];
 if(two()){const mx=(P[0].x+P[1].x)/2,my=(P[0].y+P[1].y)/2;q.x=H.x;q.y=H.y;const d=Math.hypot(P[0].x-P[1].x,P[0].y-P[1].y),nx=(P[0].x+P[1].x)/2,ny=(P[0].y+P[1].y)/2;if(S.v.z>1)Z.pan(S.v,(nx-mx)/w(),(ny-my)/h(),S.b);if(pd>8&&d>8)Z2.to(S.v.z*d/pd,nx/w(),ny/h());pd=d;return}
 if(S.v.z>1){if(moved||Math.hypot(H.x-tx,H.y-ty)>=8){if(moved)Z.pan(S.v,(H.x-q.x)/w(),(H.y-q.y)/h(),S.b);moved=true;q.x=H.x;q.y=H.y}}else S.drag(H.x)});
for(const n of['pointerup','pointercancel'])on(n,e=>{const i=e.pointerId===P[0].id?0:e.pointerId===P[1].id?1:-1;if(i<0)return;if(two()){const k=P[1-i];if(i===0){P[0].id=k.id;P[0].x=k.x;P[0].y=k.y}P[1].id=-1;tx=P[0].x;ty=P[0].y}else{P[0].id=-1;S.drop()}});
on('wheel',e=>{if(!me(e)||e.ctrlKey&&e.deltaY===0)return;const d=cl(e.deltaY*(e.deltaMode===1?33:e.deltaMode===2?400:1),-Q.WHEEL_MAX,Q.WHEEL_MAX);if(!d)return;e.preventDefault();at(e,H);Z2.sync();const z=S.v.z*Math.exp(-d*Q.WHEEL);if(z<=1&&S.v.z<=1)return;Z2.to(z,H.x/w(),H.y/h())},{passive:false});
// koppintás: húzás után semmi; két gyors koppintás nagyít vagy visszatér; egy koppintás a szokásos ablakot nyitja (kis várakozással, ha épületre esett)
let pass=false;
on('click',e=>{if(!me(e)||pass)return;if(moved||S.dragged()){moved=false;S.drop();S.untap();e.stopPropagation();e.preventDefault();return}
 const n=Date.now();at(e,H);if(n-tap<Q.DBL_MS&&Math.hypot(H.x-tm,H.y-Z2.ty)<Q.DBL_PX){tap=0;clearTimeout(Z2.t);e.stopPropagation();if(S.v.z>1)Z2.home();else Z2.glide(Q.MAX,H.x/w(),H.y/h());return}
 tap=n;tm=H.x;Z2.ty=H.y;if(!W.DX||!DX.hit||!DX.hit(H.x,H.y))return;e.stopPropagation();const k=DX.hit(H.x,H.y);clearTimeout(Z2.t);Z2.t=setTimeout(()=>{if(tap&&DX.open)DX.open(k)},Q.DBL_MS)},true);
on('keydown',e=>{if(typeof tab==='undefined'||tab!=3||!W.DLF.on()||e.ctrlKey||e.metaKey||e.altKey)return;if(e.key==='Escape'){if(!(W.D2U&&D2U.open)&&Z2.home()){e.stopPropagation();e.preventDefault()}}else if(e.key==='+')Z2.glide(Math.min(Q.MAX,S.v.z*1.35),.5,.5);else if(e.key==='-'&&S.v.z>1){if(S.v.z/1.35<1.1)Z2.home();else Z2.glide(S.v.z/1.35,.5,.5)}},true);
})(typeof window!=='undefined'?window:globalThis);
