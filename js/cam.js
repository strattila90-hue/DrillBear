/* DrillUp Core Quest – kamera és minitérkép.
   • Alapfókusz: a jármű KÖZEPE van a kép közepén (nem a fúrófej csúcsa) – a kamera simán követi az irányt és a dőlést.
   • Távolabbi nézet: a minitérképre koppintva (vagy CAM.toggle()) a világ nagyobb területe látszik (0,55×), a kijelzők normál méretűek maradnak.
   • Minitérkép: a bázis, a felszín, a bejárt járatok, a felfedezett barlangok és a gép helye; ~4×/s frissül (olcsó).
   Beállítás: S.set.far (1 = távoli nézet), a [eye] menüből elrejthető ('map'). */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('cam');
const cl=(v,a,b)=>v<a?a:v>b?b:v;
// v5.99: közeli kamera föld alatt – fúrás közben 2× közelebb; nehéz fúrásnál, veszélynél, akadály előtt magától visszatávolít
const CLOSE_Z=2,CLOSE_MIN_D=8,CLOSE_HOLD_S=4,ALERT_HZ=4,LOOK_AHEAD_M=30,LOOK_STEP_M=5,HARD_R=.85,SLIP_A=.3,Z_IN=1.4,Z_OUT=6,Z_FAR=4;
const HEAD_BIAS=.4;
const DV={L:[-1,0],R:[1,0],U:[0,-1],D:[0,1]};
const CAM={z:1,ox:0,oy:0,t:0,hold:0,ack:0,why:'',
 // be van-e kapcsolva a közeli kamera (Beállítások, alapból BE)
 closeOn(){try{return S.set.ccam!==0}catch(e){return false}},
 // miért kell most távolítani ('' = nem kell); legfeljebb ALERT_HZ-szer másodpercenként hívódik
 alert(){try{
  if(W.NET&&NET.falling)return 'fall';if(W.WIN&&WIN.on())return 'winch';if(W.SFP&&SFP.on())return 'surf';if(W.ARC&&ARC.pl)return 'arc';if(W.HYD&&HYD.on&&HYD.on())return 'hyd';
  if(W.LAVA&&LAVA.in())return 'lava';
  const drill=S.mode==='drill';if(drill&&typeof HEAT!=='undefined'&&HEAT>=HARD_R)return 'hard';
  if(drill&&W.SSL&&SSL.last&&SSL.last.a>=SLIP_A)return 'slip';
  if(W.HZH&&HZH.last&&/(^|\|)[12]:/.test(HZH.last))return 'haz';
  const d=DV[S.st];if(!d)return '';
  const cap=W.BIT?BIT.cap():(typeof HD!=='undefined'?HD[S.u.f][1]:1e9),cs=W.CAV&&CAV.near?CAV.near(S.x-LOOK_AHEAD_M,S.x+LOOK_AHEAD_M,S.depth-LOOK_AHEAD_M,S.depth+LOOK_AHEAD_M):null;
  for(let k=LOOK_STEP_M;k<=LOOK_AHEAD_M;k+=LOOK_STEP_M){const px=S.x+d[0]*k,pd=S.depth+d[1]*k;if(pd<0)break;
   if(W.LAVA&&LAVA.where&&LAVA.where(px,pd))return 'lava';
   if(cs)for(let i=0;i<cs.length;i++)if(CAV.inside(cs[i],px,pd))return 'cave';
   if(drill&&W.NET&&NET.free(px,pd))return 'tunnel';
   if(drill&&d[1]!==0&&typeof layer==='function'&&typeof HR!=='undefined'){const Ln=layer(pd),h=HR[LY.indexOf(Ln)];if(h>cap*HARD_R)return 'rock'}}
  return ''}catch(e){return ''}},
 // a célnagyítás: távoli nézet 0,55; föld alatt, ha nincs veszély, CLOSE_Z; különben 1
 target(dt){if(CAM.far()&&!(W.CIN&&CIN.on))return .55;
  let deep=false;try{deep=CAM.closeOn()&&!(W.CIN&&CIN.on)&&(+S.depth||0)>CLOSE_MIN_D&&!(typeof base==='function'&&base())}catch(e){}
  if(!deep){CAM.hold=0;CAM.why='';return 1}
  CAM.ack+=dt;if(CAM.ack>=1/ALERT_HZ){CAM.ack=0;CAM.why=CAM.alert();if(CAM.why)CAM.hold=CLOSE_HOLD_S}
  CAM.hold=Math.max(0,CAM.hold-dt);return CAM.hold>0?1:CLOSE_Z},
 far(){try{return S.set&&S.set.far===1}catch(e){return false}},
 // a rajzoló ezt kérdezi: a világ kicsinyítése (1 = normál)
 zoom(){return CAM.z},
 toggle(){try{S.set.far=CAM.far()?0:1;if(W.FEEL)FEEL.hap(10);toast(CAM.far()?'{i:tele} Távoli nézet':'{i:target} Közeli nézet')}catch(e){}CAM.ui(true)},
 // képkockánként: a zoom simítása és a jármű közepének a kép közepére tolása (az előző képkocka szöge szerint)
 step(dt){const zt=CAM.target(dt),rate=zt<.9||CAM.z<.9?Z_FAR:zt<CAM.z?Z_OUT:Z_IN;CAM.z+=(zt-CAM.z)*Math.min(1,dt*rate);if(Math.abs(zt-CAM.z)<.002)CAM.z=zt;
  let a=0,sc=1;try{a=typeof ang!=='undefined'?ang:0;sc=typeof yaw!=='undefined'?Math.cos(yaw):1}catch(e){}
  const K=10,L=6.5*K*(1-HEAD_BIAS*Math.max(0,CAM.z-1)),/* v5.99: közelítéskor a kép közepe a fúrófej felé csúszik (több látszik a gép előtti kőzetből) */tx=L*sc*Math.cos(a),ty=L*sc*Math.sin(a)+CAM.sfy();CAM.fol(tx,ty,dt)},
 /* v6.13: kritikusan csillapított (másodrendű) követés az elsőrendű helyett: a kamera sebessége folytonos – finoman indul és áll meg,
    nincs túllövés (csörlő vége, lefektetés, fordulás). FOL_W ≈ a régi 3,5/s-os követés beállási ideje. Nagy ugrásnál (jelenetváltás) azonnal odaugrik. */
 vx:0,vy:0,FOL_W:5.5,FOL_H:1/120,FOL_JUMP:4000,
 fol(tx,ty,dt){if(!(dt>0)||!isFinite(tx)||!isFinite(ty))return;if(Math.abs(tx-CAM.ox)>CAM.FOL_JUMP||Math.abs(ty-CAM.oy)>CAM.FOL_JUMP||!isFinite(CAM.ox)||!isFinite(CAM.oy)){CAM.ox=tx;CAM.oy=ty;CAM.vx=CAM.vy=0;return}
  const w=CAM.FOL_W,n=Math.min(12,Math.ceil(dt/CAM.FOL_H)),h=dt/n;for(let i=0;i<n;i++){CAM.vx+=(w*w*(tx-CAM.ox)-2*w*CAM.vx)*h;CAM.vy+=(w*w*(ty-CAM.oy)-2*w*CAM.vy)*h;CAM.ox+=CAM.vx*h;CAM.oy+=CAM.vy*h}},
 // v5.85: a felszínen (és 20 m-ig fokozatosan) a gép a látható kép alsó részére kerül: több ég, bázis és épület látszik, kevesebb üres föld
 sf(){try{if(typeof S==='undefined'||(W.CIN&&CIN.on))return 0;return cl(1-Math.max(0,+S.depth||0)/20,0,1)}catch(e){return 0}},
 hv:0,hvT:0,
 sfy(){const f=CAM.sf();if(!f)return 0;const n=Date.now();if(n-CAM.hvT>1000){CAM.hvT=n;try{const c=document.getElementById('cv');CAM.hv=c&&c.clientHeight?Math.max(120,c.clientHeight-(W.HUDB||0)):0}catch(e){CAM.hv=0}}return CAM.hv*(W.THEME&&THEME.hd()&&W.THEMEDATA?THEMEDATA.HMACH.SURF_SFY:.17)*f*CAM.z},
 // ---- minitérkép ----
 /* v6.11: bal felül; ha ott a közeli nézet / páncél kártyája látszik, alájuk kerül (csak változáskor ír a stílusba) */
 place(c){let y=58;try{if(W.PN)for(let i=0;i<CAM.ABOVE.length;i++){const r=PN.rc(CAM.ABOVE[i]);if(r&&r.x<120&&r.y+r.h+6>y)y=r.y+r.h+6}}catch(e){}if(W.NET&&NET.falling)y+=24;if(c._py!==y){c._py=y;c.style.top=y+'px'}},ABOVE:['face','hull'],MH:64,
 el:null,
 ui(force){if(typeof document==='undefined'||!document.getElementById)return;const st=document.getElementById('stage');if(!st)return;let c=document.getElementById('mmap');
  if(!c){c=document.createElement('canvas');c.id='mmap';c.width=192;c.height=128;c.setAttribute('aria-label','Minitérkép – koppintásra távoli/közeli nézet');st.appendChild(c);
   c.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();CAM.toggle()})}
  CAM.el=c;const show=(typeof S!=='undefined')&&!(W.CIN&&CIN.on)&&!(W.PN&&!PN.vis('map'))&&!document.getElementById('mm');c.style.display=show?'':'none';c.classList.toggle('far',CAM.far());return show},
 draw(){const c=CAM.el;if(!c||c.style.display==='none')return;CAM.place(c);const x=c.getContext('2d'),w=c.width,h=c.height;if(!x)return;
  const d=Math.max(0,S.depth||0),span=Math.max(240,Math.min(9000,d*2.2+160)),s=w/span,mx=S.x,md=d,X=m=>w/2+(m-mx)*s,Y=m=>h*.42+(m-md)*s;
  x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,w,h);
  // ég + föld
  const ys=Y(0);x.fillStyle='#16202c';x.fillRect(0,0,w,cl(ys,0,h));const g=x.createLinearGradient(0,cl(ys,0,h),0,h);g.addColorStop(0,'#4a3420');g.addColorStop(1,'#1c120a');x.fillStyle=g;x.fillRect(0,cl(ys,0,h),w,h);
  if(ys>-2&&ys<h+2){x.fillStyle='#4f9a3c';x.fillRect(0,ys-1.5,w,2.5)}
  // bázis
  const bx=X(0);if(bx>-10&&bx<w+10&&ys>-10&&ys<h+10){x.fillStyle='#ffc65a';x.beginPath();x.moveTo(bx-6,ys-1);x.lineTo(bx,ys-8);x.lineTo(bx+6,ys-1);x.closePath();x.fill();x.fillRect(bx-4,ys-2,8,3)}
  // vulkánok (±1000 m)
  for(const vx of[-1000,1000]){const px=X(vx);if(px>-10&&px<w+10&&ys>-10&&ys<h+10){x.fillStyle='#ff6a2a';x.beginPath();x.moveTo(px-7,ys);x.lineTo(px,ys-9);x.lineTo(px+7,ys);x.closePath();x.fill()}}
  // járatok
  x.strokeStyle='rgba(255,190,90,.85)';x.lineWidth=Math.max(1.5,4.4*s);x.lineCap='round';x.beginPath();let n=0;
  for(const t of (S.tn||[])){const x1=X(t[0]),y1=Y(t[1]),x2=X(t[2]),y2=Y(t[3]);if(Math.max(x1,x2)<-4||Math.min(x1,x2)>w+4||Math.max(y1,y2)<-4||Math.min(y1,y2)>h+4)continue;x.moveTo(x1,y1);x.lineTo(x2,y2);if(++n>600)break}x.stroke();
  // felfedezett barlangok
  try{if(W.CAV){const F=CAV.found(),C={art:'#d9a36a',fun:'#50ffd2',lake:'#5ab0ff',cry:'#c08bff',ali:'#9fe8ff',hell:'#ff4a1a'};for(const cv of CAV.near(mx-span/2,mx+span/2,md-h/s*.5,md+h/s*.6)){if(!F[cv.id])continue;x.fillStyle=C[cv.t]||'#fff';x.beginPath();x.ellipse(X(cv.x),Y(cv.d),Math.max(2,cv.rx*s),Math.max(1.5,cv.ry*s),0,0,7);x.fill()}}}catch(e){}
  // a gép
  const px=X(mx),py=Y(md),bl=Math.floor(Date.now()/400)%2;x.fillStyle=bl?'#fff3c0':'#ffc65a';x.beginPath();x.arc(px,py,4,0,7);x.fill();x.strokeStyle='#1a1208';x.lineWidth=1.5;x.stroke();
  // lépték
  const m=span>3000?1000:span>800?200:50,lw=m*s;x.fillStyle='rgba(255,255,255,.85)';x.fillRect(6,h-7,lw,2);x.font='bold 15px "IBM Plex Sans",system-ui,sans-serif';x.fillText((m>=1000?m/1000+' km':m+' m'),8+lw,h-3)}
};
W.CAM=CAM;
if(W.on){let mt=0,ut=0;on('frame',dt=>{try{CAM.step(Math.min(dt||.016,.1));ut+=dt;if(ut>.5){ut=0;CAM.ui()}mt+=dt;if(mt>.25){mt=0;CAM.draw()}}catch(e){if(W.DBG)DBG.err='cam: '+(e.message||e)}})}
if(W.setTimeout)setTimeout(()=>{try{if(W.PN&&PN.NAMES&&!PN.NAMES.map)PN.NAMES.map=['{i:map}','Minitérkép']}catch(e){}},0);
})(typeof window!=='undefined'?window:globalThis);
