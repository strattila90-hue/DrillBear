/* Drill Up – v6.04 Dioráma depó (D1): kamera. „Közeli / Alapnézet” gomb (v7.31: kijjebb, mint az alapnézet, nem lehet – csak nagyítani; Straszi), csippentés (két ujj), húzás (egy ujj / egér),
   görgő és dupla koppintás a depó izometrikus képén. Kirakodáskor a szalagra és a halomra, rakodáskor a darura, induláskor a vonatra
   közelít magától, ha a játékos IDLE_S másodperce nem mozgatta; utána visszaáll a játékos saját nézetére.
   Csak hd2d módban él (a klasszikus felülnézet nem változik). A vetítés: s = s0 · z, a képközép a (fx, fy, fz) világpont (m).
   A képkocka-lépés (frame) csak számokkal dolgozik, nem foglal memóriát; az eseménykezelők a ciklusonkívül futnak. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('hd2dcam');
const D=()=>W.THEMEDATA&&W.THEMEDATA.HDEP;
const L=(hu,en)=>{try{return W.I18N&&I18N.lang==='en'?en:hu}catch(e){return hu}};
const cl=(v,a,b)=>v<a?a:v>b?b:v;
const fin=(v,d)=>Number.isFinite(v)?v:d;
const ls=(k,v)=>{try{if(v===undefined)return W.localStorage?localStorage.getItem(k):null;localStorage.setItem(k,v)}catch(e){return null}};
const C={err:'',z:1,fx:26,fy:22,fz:2,// a pillanatnyi nézet
 uz:1,ufx:26,ufy:22,           // a játékos saját nézete (ide tér vissza a követés után)
 s0:1,k:1,bw:0,bh:0,PW:56,PH:46,ok:false,last:-1e9,sup:0,mode:'',IX:0,IY:0,
 hd(){return !!(W.THEME&&THEME.hd&&THEME.hd()&&D())},
 // képernyő-eltolás (puffer-képpont) -> világ-eltolás (m) a talaj síkjában: x−y = dx/s, x+y = 2dy/s
 inv(dx,dy,s){s=Math.max(1e-6,+s||0);const a=dx/s,b=2*dy/s;C.IX=fin((a+b)/2,0);C.IY=fin((b-a)/2,0)},
 clampF(){C.fx=cl(fin(C.fx,C.ufx),0,C.PW);C.fy=cl(fin(C.fy,C.ufy),0,C.PH);C.ufx=cl(fin(C.ufx,26),0,C.PW);C.ufy=cl(fin(C.ufy,22),0,C.PH)},
 // nagyítás egy képpont körül (CSS-képpont a vászon bal felső sarkától): a pont alatti világpont a helyén marad
 zoomAt(mx,my,f){const t=D();if(!t||!C.ok)return;const z1=cl(fin(C.z*f,C.z),t.ZMIN,t.ZMAX);if(z1===C.z)return;
  const dx=fin(mx,0)*C.k-C.bw/2,dy=fin(my,0)*C.k-C.bh/2;C.inv(dx,dy,C.s0*C.z);const wx=C.fx+C.IX,wy=C.fy+C.IY;C.inv(dx,dy,C.s0*z1);
  C.z=C.uz=z1;C.fx=C.ufx=wx-C.IX;C.fy=C.ufy=wy-C.IY;C.clampF();C.touch()},
 // húzás (CSS-képpont): a kép az ujjal mozog
 pan(dx,dy){if(!C.ok)return;C.inv(fin(dx,0)*C.k,fin(dy,0)*C.k,C.s0*C.z);C.fx=C.ufx=C.fx-C.IX;C.fy=C.ufy=C.fy-C.IY;C.clampF();C.touch()},
 touch(){C.last=Date.now();C.label()},
 near(){return C.uz>1.05},
 // a gomb: közeli <-> áttekintés
 toggle(){const t=D();if(!t)return;if(C.near()){C.uz=t.ZMIN;C.ufx=t.FOCUS[0];C.ufy=t.FOCUS[1]}else{C.uz=t.ZNEAR;C.ufx=C.fx;C.ufy=C.fy}ls('du_dcam',C.near()?'1':'0');C.last=Date.now();C.label()},
 btn(){if(!C.hd())return'';const n=C.near(),ic=W.ICN?ICN(n?'zout':'zin'):'';return`<button class="du-btn du-btn--secondary du-btn--compact dpZ" id="dpZ" onclick="HCAM.toggle()" aria-label="${n?L('Alapnézet','Base view'):L('Közeli','Close-up')}">${ic}<span>${n?L('Alapnézet','Base view'):L('Közeli','Close-up')}</span></button>`},
 label(){try{const b=document.getElementById('dpZ');if(!b)return;const n=C.near(),tx=n?L('Alapnézet','Base view'):L('Közeli','Close-up');if(b.dataset.n!==(n?'1':'0')){b.dataset.n=n?'1':'0';b.innerHTML=(W.ICN?ICN(n?'zout':'zin'):'')+'<span>'+tx+'</span>';b.setAttribute('aria-label',tx)}}catch(e){}},
 // képkockánként (js/hd2ddepot.js): a célnézet (követés vagy a játékos nézete) felé simít; ev: 0 semmi, 1 kirakodás, 2 rakodás, 3 induló vonat (ty: a mozdony y-ja)
 frame(dt,t,bw,bh,k,s0,ev,ty){C.ok=true;C.bw=bw;C.bh=bh;C.k=k>0?k:1;C.s0=s0>0?s0:1;C.PW=t.PW;C.PH=t.PH;C.fz=t.FOCUS[2];
  if(C.mode===''){C.mode='i';const n=ls('du_dcam')==='1';C.uz=n?t.ZNEAR:t.ZMIN;C.ufx=t.FOCUS[0];C.ufy=t.FOCUS[1];C.z=C.uz;C.fx=C.ufx;C.fy=C.ufy}
  dt=cl(fin(dt,0),0,.1);let tz=C.uz,tx=C.ufx,ty2=C.ufy;
  if(C.uz<=1.02){tx=t.FOCUS[0];ty2=t.FOCUS[1]}// áttekintésben a telek közepe
  const idle=Date.now()-C.last>t.IDLE_S*1e3;
  if(idle&&ev===1){tz=Math.max(tz,t.ZFOLLOW);const FU=W.DOCKDATA&&W.DOCKDATA.FOCUS_UNL;/* v7.31: kirakodáskor a gépre és a Műhely ürítőkapujára (a gép rátolat) */if(FU){tx=FU[0];ty2=FU[1]}else{tx=(t.BELT[0]+t.BELT[2])*.5+4;ty2=t.BELT[1]+1}}
  else if(idle&&ev===2){tz=Math.max(tz,t.ZFOLLOW);tx=(t.PILE[0]+t.RAIL_X)*.5;ty2=t.PILE[1]+4}
  else if(idle&&ev===3&&Number.isFinite(ty)){tz=Math.max(tz,t.ZFOLLOW);tx=t.RAIL_X-2;ty2=cl(ty+8,4,t.PH)}
  const e=1-Math.exp(-t.CAM_EASE*dt);C.z=cl(fin(C.z+(tz-C.z)*e,1),t.ZMIN,t.ZMAX);C.fx=fin(C.fx+(tx-C.fx)*e,tx);C.fy=fin(C.fy+(ty2-C.fy)*e,ty2);C.clampF();
  if(Math.abs(C.z-tz)<1e-3)C.z=tz;if(Math.abs(C.fx-tx)<2e-3)C.fx=tx;if(Math.abs(C.fy-ty2)<2e-3)C.fy=ty2;return C}
};
W.HCAM=C;
// ---- érintés, egér, görgő (csak a depó vásznán, hd2d módban) ----
if(typeof document==='undefined'||!document.addEventListener)return;
const PI=[-1,-1],PX=[0,0],PY=[0,0];let pn=0,sx=0,sy=0,moved=false,tap0=0,tx0=0,ty0=0,pd=0,pmx=0,pmy=0;
function pos(e,c){const r=c.getBoundingClientRect(),zx=(c.clientWidth||r.width)/(r.width||1),zy=(c.clientHeight||r.height)/(r.height||1);C._x=(e.clientX-r.left)*zx;C._y=(e.clientY-r.top)*zy}
const on=e=>{const c=e.target;return c&&c.id==='dpc'&&C.hd()};
document.addEventListener('pointerdown',e=>{if(!on(e))return;const c=e.target;try{c.setPointerCapture(e.pointerId)}catch(_){}
 const i=PI[0]<0?0:PI[1]<0?1:-1;if(i<0)return;PI[i]=e.pointerId;pos(e,c);PX[i]=C._x;PY[i]=C._y;pn++;
 if(pn===1){sx=C._x;sy=C._y;moved=false}else if(pn===2){moved=true;pd=Math.hypot(PX[0]-PX[1],PY[0]-PY[1]);pmx=(PX[0]+PX[1])/2;pmy=(PY[0]+PY[1])/2}},true);
document.addEventListener('pointermove',e=>{if(!on(e))return;const i=PI[0]===e.pointerId?0:PI[1]===e.pointerId?1:-1;if(i<0)return;const t=D();pos(e,e.target);
 if(pn===1){const dx=C._x-PX[i],dy=C._y-PY[i];PX[i]=C._x;PY[i]=C._y;if(!moved&&Math.hypot(C._x-sx,C._y-sy)>t.DRAG_PX)moved=true;if(moved)C.pan(dx,dy)}
 else if(pn===2){PX[i]=C._x;PY[i]=C._y;const d=Math.hypot(PX[0]-PX[1],PY[0]-PY[1]),mx=(PX[0]+PX[1])/2,my=(PY[0]+PY[1])/2;if(pd>4&&d>4)C.zoomAt(mx,my,d/pd);C.pan(mx-pmx,my-pmy);pd=d;pmx=mx;pmy=my}
 e.preventDefault()},true);
function up(e){const i=PI[0]===e.pointerId?0:PI[1]===e.pointerId?1:-1;if(i<0)return;PI[i]=-1;pn=Math.max(0,pn-1);
 if(moved){C.sup=Date.now()+350;if(pn===0)moved=false;return}
 // dupla koppintás: közelítés a pontra / vissza az áttekintésre
 if(pn===0&&e.type==='pointerup'){const n=Date.now(),t=D();if(n-tap0<t.TAP_MS&&Math.hypot(sx-tx0,sy-ty0)<24){tap0=0;C.sup=n+350;if(C.near())C.toggle();else C.zoomAt(sx,sy,t.ZNEAR/Math.max(1e-6,C.z))}else{tap0=n;tx0=sx;ty0=sy}}}
document.addEventListener('pointerup',up,true);document.addEventListener('pointercancel',up,true);
// húzás/csippentés után a felengedés ne nyisson meg épületet
document.addEventListener('click',e=>{const c=e.target;if(c&&c.id==='dpc'&&Date.now()<C.sup){e.stopPropagation();e.preventDefault()}},true);
document.addEventListener('wheel',e=>{if(!on(e))return;const t=D();pos(e,e.target);C.zoomAt(C._x,C._y,Math.exp(-cl(e.deltaY,-300,300)*t.WHEEL_K));e.preventDefault()},{capture:true,passive:false});
})(typeof window!=='undefined'?window:globalThis);
