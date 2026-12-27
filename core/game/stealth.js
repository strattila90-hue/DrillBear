/* DrillBear – a lopakodás szabályai (STLC, v7.87): tiszta, determinisztikus, a make() után allokációmentes. Számok: data/stealth.js.
   Helyi koordináta: x oldalra, y a haladás irányában (m); szög 0 = előre. Gro'Mor teste pontosan a feje útját követi, ezért nem söpör oldalra.
   Nem támad: ha hall valamit, odanéz; ahol hozzáér a géphez, ott omlik be a járat. Az álló gépet mindig kikerüli. */
(function(W){
'use strict';
const X=W.PHX,D=W.STEALTH,N=D.N,SEG=D.SEG,TS=D.TRAIL,TN=N*SEG/TS+2,TR=160,PI=Math.PI;
const rnd=s=>(s.seed=s.seed*16807%2147483647)/2147483647;
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const TH=new Float32Array(N);for(let i=0;i<N;i++)TH[i]=i<3?D.NECK+i*4:i<D.TAPER[0]?D.THICK:D.THICK*Math.max(D.TAPER[2],1-(i-D.TAPER[0])/D.TAPER[1]);
// a következő pikkelydarab mindig előrébb van; ha a gép elmegy mellette, előrébb kerül egy másik
function shard(s){const d=s.x>s.cx+120?-1:s.x<s.cx-120?1:rnd(s)<.5?-1:1;s.sx=s.x+d*(35+rnd(s)*95);s.sy=s.y+85+rnd(s)*40}
// vándorlás: fordulók a gép előtt, oldalról oldalra; minden harmadik messzire visz, ilyenkor nyílik út
function next(s){s.leg++;s.wt=0;const e=s.gx>s.x?-1:1;if(s.leg%3===0){s.wx=s.x+e*620;s.wy=s.y-620}else{s.wx=s.x+e*(380+rnd(s)*340);s.wy=s.y+110+rnd(s)*400}}
function lay(s,x,y,d){s.gx=x;s.gy=y;s.ga=d<0?-1.57:1.57;for(let i=0;i<N;i++){s.bx[i]=x-d*i*SEG;s.by[i]=y+Math.sin(i*.42)*80+i*5}
 for(let j=0;j<TN;j++){const i=Math.min(N-1.001,j*TS/SEG),k=i|0,f=i-k;s.px[j]=s.bx[k]+(s.bx[k+1]-s.bx[k])*f;s.py[j]=s.by[k]+(s.by[k+1]-s.by[k])*f}
 s.p0=0;s.pd=0;s.hear=0;s.mood=0;s.leg=0;next(s)}
function dig(s,x,y){const k=s.tn%TR;s.tx[k]=x;s.ty[k]=y;s.tn++}
function dist(s){const sx=Math.sin(s.h),cx=Math.cos(s.h),hx=s.gx+Math.sin(s.ga)*D.HEAD_AHEAD,hy=s.gy+Math.cos(s.ga)*D.HEAD_AHEAD;let m=1e9;
 for(let k=0;k<3;k++){const px=s.x-sx*k*D.MACH_L/2,py=s.y-cx*k*D.MACH_L/2;
  for(let i=0;i<N-1;i++){const ax=s.bx[i],ay=s.by[i],dx=s.bx[i+1]-ax,dy=s.by[i+1]-ay,u=X.clamp(((px-ax)*dx+(py-ay)*dy)/(dx*dx+dy*dy+1e-6),0,1),a=px-ax-u*dx,b=py-ay-u*dy,q=Math.sqrt(a*a+b*b)-TH[i];if(q<m)m=q}
  const a=px-hx,b=py-hy,q=Math.sqrt(a*a+b*b)-D.HEAD_R;if(q<m)m=q}return m-D.MACH_R}
const C={TR,TH,
 // o.need: ennyi darab kell; o.got: ennyi már megvan
 make(seed,need,got){seed=Math.floor(Math.abs(X.fin(seed,1)))%2147483646+1;need=X.clamp(Math.round(X.fin(need,D.NEED)),1,D.NEED);
  const s={seed,need,x:0,y:0,h:0,mode:1,steer:0,t:0,cx:0,cy:0,got:X.clamp(Math.floor(X.fin(got,0)),0,need-1),fall:0,won:false,falls:0,probes:D.PROBES,near:999,sx:0,sy:0,
   pr:{on:false,x:0,y:0,t:0,sx:0,sy:0},gx:0,gy:0,ga:0,hear:0,mood:0,leg:0,wt:0,wx:0,wy:0,lx:0,ly:0,p0:0,pd:0,
   bx:new Float32Array(N),by:new Float32Array(N),px:new Float32Array(TN),py:new Float32Array(TN),tx:new Float32Array(TR),ty:new Float32Array(TR),tn:0};
  dig(s,0,-300);dig(s,0,0);lay(s,D.START[0],D.START[1],-1);shard(s);return s},
 hearR(s){return D.MODE[s.mode].r*(s.falls>=D.EASY_AT?D.EASY_K:1)},
 // az omlás után a gép az utolsó felvett darabnál folytatja, a darabok megmaradnak
 back(s){s.fall=0;s.y=s.cy;s.x=s.cx;s.h=0;s.mode=1;shard(s);s.tn=0;dig(s,s.x,s.y-300);dig(s,s.x,s.y);const d=rnd(s)<.5?-1:1;lay(s,s.x-d*D.START[0],s.y+D.START[1],d);s.probes=Math.max(s.probes,s.falls%2?1:D.PROBES)},
 step(s,dt){if(s.won)return;dt=X.clamp(X.fin(dt,0),0,.05);if(!(dt>0))return;const M=D.MODE[s.mode]||D.MODE[s.mode=0];s.t+=dt;if(s.fall>0){s.fall-=dt;if(s.fall<=0)C.back(s);return}
  if(M.v){const st=X.clamp(X.fin(s.steer,0),-1,1);s.h=X.clamp(s.h+st*D.TURN*dt*(s.mode===1?D.TURN_Q:1),-D.TURN_MAX,D.TURN_MAX);if(!st)s.h*=1-.25*dt;s.x+=Math.sin(s.h)*M.v*dt;s.y+=Math.cos(s.h)*M.v*dt;const k=(s.tn-1)%TR;if(Math.hypot(s.x-s.tx[k],s.y-s.ty[k])>6)dig(s,s.x,s.y)}
  if(Math.hypot(s.x-s.sx,s.y-s.sy)<D.PICK){s.got++;s.cy=s.y;s.cx=s.x;if(s.got%D.PROBE_EVERY===0)s.probes=Math.min(D.PROBES,s.probes+1);if(s.got>=s.need){s.won=true;return}shard(s)}else if(s.y>s.sy+22)shard(s);
  const p=s.pr;if(p.on&&(p.t+=dt)>D.PROBE_S)p.on=false;
  const dx=s.x-s.gx,dy=s.y-s.gy,d=Math.hypot(dx,dy),call=p.on&&p.t>=D.PROBE_FLY_S,R=C.hearR(s);let tx,ty,v=D.V_WANDER,w=D.W_WANDER;
  if(call){tx=p.x;ty=p.y;v=D.V_PROBE;w=D.W_PROBE;s.mood=2;s.hear=0}
  else{if(R&&s.near+D.MACH_R<R&&d<R+D.HEAR_PAD){s.hear=D.HEAR_S;s.lx=s.x;s.ly=s.y}else s.hear=Math.max(0,s.hear-dt);
   if(s.hear>0){tx=s.lx;ty=s.ly;v=D.V_HEAR;s.mood=1}else{s.mood=0;if(Math.hypot(s.wx-s.gx,s.wy-s.gy)<150||(s.wy<s.y-60&&s.leg%3)||(s.wt+=dt)>14)next(s);tx=s.wx;ty=s.wy}}
  let a=Math.atan2(tx-s.gx,ty-s.gy);
  if(!s.hear&&!call&&d<D.AVOID_R){const b=Math.atan2(dx,dy),e=wrap(s.ga-b);if(Math.abs(e)<1.45){a=b+(e<0?-1.7:1.7);w=D.W_AVOID}}
  s.ga=wrap(s.ga+X.clamp(wrap(a-s.ga),-w*dt,w*dt)+(w>1?0:Math.sin(s.t*1.3)*.22*dt));
  const sa=Math.sin(s.ga),ca=Math.cos(s.ga);s.gx+=sa*v*dt;s.gy+=ca*v*dt;s.bx[0]=s.gx;s.by[0]=s.gy;
  s.pd+=v*dt;while(s.pd>=TS){s.pd-=TS;s.p0=(s.p0+TN-1)%TN;s.px[s.p0]=s.gx-sa*s.pd;s.py[s.p0]=s.gy-ca*s.pd}
  for(let i=1;i<N;i++){const j=(i*SEG-s.pd)/TS,k=j|0,f=j-k,m=(s.p0+Math.min(k,TN-1))%TN,n=(s.p0+Math.min(k+1,TN-1))%TN;s.bx[i]=s.px[m]+(s.px[n]-s.px[m])*f;s.by[i]=s.py[m]+(s.py[n]-s.py[m])*f}
  s.near=dist(s);if(s.near<0){s.fall=D.FALL_S;s.falls++;p.on=false}},
 // szonda: a hangja odacsalja; a távolabbi koppintás a hatótávolság széléig viszi
 probe(s,x,y){const p=s.pr;if(s.probes<1||p.on||s.fall>0||s.won||!Number.isFinite(x)||!Number.isFinite(y))return false;const dx=x-s.x,dy=y-s.y,k=Math.min(1,D.PROBE_MAX/Math.max(Math.hypot(dx,dy),1e-6));s.probes--;p.on=true;p.t=0;p.sx=s.x;p.sy=s.y;p.x=s.x+dx*k;p.y=s.y+dy*k;return true},
 // 0 nem hall, 1 hall, 2 a szondára figyel, 3 nagyon közel, 4 omlás
 state(s){return s.fall>0?4:s.mood===2?2:s.hear>0?1:s.near<D.CLOSE?3:0}
};
W.STLC=C;if(typeof module!=='undefined')module.exports=C;
})(typeof window!=='undefined'?window:globalThis);
