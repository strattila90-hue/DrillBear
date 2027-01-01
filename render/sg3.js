/* render/sg3.js – az SG-3 rajza a világban: a fúrószál a valódi mélységig, az olajkitörés, a szivattyú, a tartály és a teherautók.
   A torony és a csarnok a js/gfxsite.js sütött képe; ha az nincs, egyszerű torony készül itt. A gép mögött rajzolódik, ütközés nincs.
   Az álló részek egyszer sülnek; képkockánként nincs foglalás, a mozgás csak az időtől függ. Hosszak m-ben. */
(function(W){
'use strict';
const D=W.SG3DATA,R=D.R,TAU=Math.PI*2,Q=32,RND=new Float32Array(R.GUSH_N*4);
{let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<RND.length;i++)RND[i]=r()}
const OIL='#0d0906',OILH='#5a3a1c',B={};
// egyszer sütött kép: w × h m, az origó a bal alsó sarok, y felfelé
function bake(k,w,h,f){let b=B[k];if(b)return b;const c=document.createElement('canvas');c.width=Math.ceil(w*Q);c.height=Math.ceil(h*Q);const x=c.getContext('2d');if(!x)return null;x.setTransform(Q,0,0,Q,0,h*Q);f(x);b=B[k]={c,w,h};return b}
const box=(x,a,b,w,h,c)=>{x.fillStyle=c;x.fillRect(a,-b-h,w,h)};
const lg=(x,y0,y1,...c)=>{const g=x.createLinearGradient(0,-y0,0,-y1);for(let i=0;i<c.length;i++)g.addColorStop(i/(c.length-1),c[i]);return g};
const wheel=(x,a,r)=>{x.fillStyle='#14110e';x.beginPath();x.arc(a,-r,r,0,TAU);x.fill();x.fillStyle='#8d8578';x.beginPath();x.arc(a,-r,r*.5,0,TAU);x.fill();x.fillStyle='#3a342c';x.beginPath();x.arc(a,-r,r*.2,0,TAU);x.fill()};
// tartálykocsi, orral jobbra
const truck=()=>bake('truck',9.6,3.6,x=>{box(x,.3,.75,8.9,.3,'#26211b');
 x.fillStyle=lg(x,3.2,1.05,'#6f6a60','#e9e2d0','#b0a894','#5b554a');x.beginPath();x.roundRect(.2,-3.15,6.3,2.1,1);x.fill();x.strokeStyle='rgba(30,24,16,.7)';x.lineWidth=.07;x.stroke();for(const a of[1.7,3.35,5]){x.beginPath();x.moveTo(a,-3.12);x.lineTo(a,-1.08);x.stroke()}
 box(x,2.9,3.1,.9,.25,'#4a443a');box(x,.35,1.95,6,.28,'#b3261e');
 x.fillStyle=lg(x,3.3,.8,'#e0a53a','#b3741c','#7a4a10');x.beginPath();x.moveTo(6.9,-.8);x.lineTo(6.9,-3.25);x.lineTo(8.5,-3.25);x.lineTo(9.2,-2);x.lineTo(9.3,-.8);x.fill();x.fillStyle='#22313a';x.beginPath();x.moveTo(7.7,-2.05);x.lineTo(7.7,-2.95);x.lineTo(8.4,-2.95);x.lineTo(8.9,-2.05);x.fill();x.fillStyle='rgba(190,225,240,.4)';x.beginPath();x.moveTo(7.9,-2.15);x.lineTo(8.2,-2.85);x.lineTo(8.4,-2.85);x.lineTo(8.15,-2.15);x.fill();
 box(x,9.1,1,.25,.4,'#ffe9a8');box(x,.15,1,.15,.35,'#ff4a30');for(const a of[1.1,2.2,5,8])wheel(x,a,.55)});
const tank=()=>bake('tank',3.2,4.6,x=>{x.fillStyle='#4a443a';x.fillRect(.05,-.3,3.1,.3);const g=x.createLinearGradient(.2,0,3,0);g.addColorStop(0,'#5d564a');g.addColorStop(.3,'#e6dfcd');g.addColorStop(.6,'#a39b88');g.addColorStop(1,'#4c463c');x.fillStyle=g;x.fillRect(.2,-3.9,2.8,3.6);x.beginPath();x.ellipse(1.6,-3.9,1.4,.5,0,Math.PI,TAU);x.fill();
 x.strokeStyle='rgba(30,24,16,.5)';x.lineWidth=.06;for(const y of[1.5,2.7]){x.beginPath();x.moveTo(.2,-y);x.lineTo(3,-y);x.stroke()}box(x,.2,3.2,2.8,.3,'#b3261e');x.strokeStyle='#2a241c';x.beginPath();x.moveTo(2.5,-.3);x.lineTo(2.5,-3.9);x.moveTo(2.8,-.3);x.lineTo(2.8,-3.9);for(let y=.5;y<3.9;y+=.4){x.moveTo(2.5,-y);x.lineTo(2.8,-y)}x.stroke()});
const put=(x,b,V,X,Y,flip)=>{if(!b)return;const w=b.w*V.K,h=b.h*V.K,a=V.SX(X);if(flip){x.save();x.translate(a,0);x.scale(-1,1);x.drawImage(b.c,-w/2,Y-h,w,h);x.restore()}else x.drawImage(b.c,a-w/2,Y-h,w,h)};
const SG3R={
 // teherautó a t időpontban: hely (m), irány, átlátszóság; bejön, tölt, visszamegy
 T:{x:0,back:false,a:0},
 truckAt(t,i){const o=SG3R.T,u=((t/R.LOOP_S+i/R.TRUCKS)%1+1)%1*R.LOOP_S,m=(R.LOOP_S-R.LOAD_S)/2,X0=R.ROAD_X,X1=R.FAR_X;
  if(u<m){o.x=X1+(X0-X1)*(1-(1-u/m)*(1-u/m));o.back=true}else if(u<m+R.LOAD_S){o.x=X0;o.back=true}else{const k=(u-m-R.LOAD_S)/m;o.x=X0+(X1-X0)*k*k;o.back=false}
  o.a=Math.max(0,Math.min(1,(X1-o.x)/R.FADE_M));return o},
 // a fúrószál a föld alatt: a kút, a szárak a kötésekkel, alul a fúrófej
 string(V,g,run){const x=V.x,K=V.K,X=W.YBK?YBK.X(V,D.X):V.SX(D.X)/* v8.60: a torony alatt marad */,y0=V.Ys,y1=V.SY(g.d);if(!(g.d>0)||y1<-40||y0>V.h+40||X<-40*K||X>V.w+40*K)return;const a=Math.max(y0,-20),b=Math.min(y1,V.h+20);
  if(g.oil&&y1<V.h+R.POOL[1]*K){x.globalAlpha=.88;x.fillStyle=OIL;x.beginPath();x.ellipse(X,y1,R.POOL[0]*K,R.POOL[1]*K,0,0,TAU);x.fill();x.globalAlpha=.5;x.strokeStyle=OILH;x.lineWidth=.35*K;x.stroke();x.globalAlpha=.28;x.fillStyle=OILH;x.beginPath();x.ellipse(X-R.POOL[0]*.3*K,y1-R.POOL[1]*.45*K,R.POOL[0]*.35*K,R.POOL[1]*.16*K,0,0,TAU);x.fill();x.globalAlpha=1}
  const hw=R.HOLE_W*K,w=R.PIPE_W*K;x.fillStyle='#0c0805';x.fillRect(X-hw/2,a,hw,b-a);x.fillStyle='#4d535b';x.fillRect(X-w/2,a,w,b-a);x.fillStyle='#aeb6bf';x.fillRect(X-w*.28,a,w*.3,b-a);x.fillStyle='#e6ebf0';x.fillRect(X-w*.2,a,w*.1,b-a);
  // kötések: a szárral együtt süllyednek
  const jw=R.JOINT_W*K,jh=R.JOINT_H*K,st=D.PIPE_M*K;let y=y1-Math.floor((y1-a)/st)*st;for(;y<b;y+=st){const t=y-jh/2;if(t<y0)continue;x.fillStyle='#3b4047';x.fillRect(X-jw/2,t,jw,jh);x.fillStyle='#8b939c';x.fillRect(X-jw*.3,t,jw*.3,jh);x.fillStyle='#b98440';x.fillRect(X-jw/2,t+jh*.42,jw,jh*.16)}
  if(y1<V.h+3*K){const bw=R.BIT_W*K,bh=R.BIT_H*K,p=run?(V.ts*.004)%1:0;x.fillStyle='#8a5a26';x.beginPath();x.moveTo(X-bw/2,y1-bh);x.lineTo(X+bw/2,y1-bh);x.lineTo(X+bw*.42,y1-bh*.3);x.lineTo(X,y1);x.lineTo(X-bw*.42,y1-bh*.3);x.fill();x.fillStyle='#e2b25c';for(let i=0;i<3;i++){const q=(i/3+p/3)*bw;x.fillRect(X-bw/2+q,y1-bh*.85,bw*.1,bh*.5)}}},
 // olajkitörés: sugár a toronyból, szétszóródó cseppek, tócsa
 gush(V,H,calm){const x=V.x,K=V.K,X=V.SX(D.X),Y=V.Ys,t=calm?1.7:V.ts/1e3,h=(R.GUSH_H+(calm?0:Math.sin(t*2.3)*.8+Math.sin(t*5.1)*.4))*K;
  x.fillStyle=OIL;x.beginPath();x.ellipse(X,Y+.1*K,9*K,.55*K,0,0,TAU);x.fill();x.fillStyle=OILH;x.globalAlpha=.5;x.beginPath();x.ellipse(X-2*K,Y,3.2*K,.16*K,0,0,TAU);x.fill();x.globalAlpha=1;
  const s=calm?0:Math.sin(t*9)*.12*K;x.fillStyle=OIL;x.beginPath();x.moveTo(X-.42*K,Y);x.quadraticCurveTo(X-.5*K+s,Y-h*.6,X-1.7*K,Y-h);x.quadraticCurveTo(X,Y-h-1.5*K,X+1.7*K,Y-h);x.quadraticCurveTo(X+.5*K+s,Y-h*.6,X+.42*K,Y);x.fill();x.fillStyle=OILH;x.globalAlpha=.7;x.fillRect(X-.16*K+s*.4,Y-h*.86,.14*K,h*.86);x.globalAlpha=1;
  const g=2*R.GUSH_H/(R.GUSH_S*R.GUSH_S)*1.15;for(let i=0;i<R.GUSH_N;i++){const a=i*4,u=((t/R.GUSH_S*(.8+RND[a+3]*.4)+RND[a])%1)*R.GUSH_S,vx=(RND[a+1]-.5)*2*R.GUSH_V,vz=2.6+RND[a+2]*3.4,z=R.GUSH_H-.6+vz*u-g*u*u/2;if(z<0)continue;const r=(.2+RND[a+3]*.34)*K,px=X+vx*u*K,py=Y-z*K,l=1+Math.abs(vz-g*u)*.07;x.fillStyle=OIL;x.beginPath();x.ellipse(px,py,r,r*l,0,0,TAU);x.fill();x.fillStyle=OILH;x.fillRect(px-r*.35,py-r*.5,r*.3,r*.5)}},
 // himbás szivattyú
 pump(V,calm){const x=V.x,K=V.K,X=V.SX(R.PUMP_X),Y=V.Ys,s=R.PUMP_S,a=calm?.12:Math.sin(V.ts/1e3*TAU/4)*.24,c=Math.cos(a),n=Math.sin(a);
  x.save();x.translate(X,Y);x.scale(K,K);x.lineCap='round';x.fillStyle='#4a443a';x.fillRect(-2.6,-.3,5,.3);
  x.strokeStyle='#7a2018';x.lineWidth=.3;x.beginPath();x.moveTo(-.9,-.3);x.lineTo(0,-s);x.lineTo(.9,-.3);x.moveTo(-.5,-1.6);x.lineTo(.5,-1.6);x.stroke();
  const bx=2.1*c,by=-s+2.1*n;x.strokeStyle='#2a251e';x.lineWidth=.16;x.beginPath();x.moveTo(bx,by);x.lineTo(1.75+Math.cos(a*6)*.3,-1.15);x.stroke();x.fillStyle='#3a342c';x.beginPath();x.arc(1.75,-1.05,.62,0,TAU);x.fill();x.fillStyle='#b98440';x.beginPath();x.arc(1.75,-1.05,.24,0,TAU);x.fill();
  const hx=-2.35*c,hy=-s-2.35*n;x.strokeStyle='#cfd4d9';x.lineWidth=.08;x.beginPath();x.moveTo(-2.3,hy+.3);x.lineTo(-2.3,-.3);x.stroke();x.strokeStyle='#d2912c';x.lineWidth=.42;x.beginPath();x.moveTo(hx,hy);x.lineTo(bx,by);x.stroke();x.fillStyle='#a86a18';x.beginPath();x.arc(hx,hy+.12,.5,0,TAU);x.fill();x.fillStyle='#5a1712';x.beginPath();x.arc(0,-s,.26,0,TAU);x.fill();x.restore()},
 logi(V,calm){const x=V.x,K=V.K,Y=V.Ys;SG3R.pump(V,calm);x.strokeStyle='#5d564a';x.lineWidth=.28*K;x.beginPath();x.moveTo(V.SX(D.X+.6),Y-.35*K);x.lineTo(V.SX(R.TANK_X),Y-.35*K);x.stroke();put(x,tank(),V,R.TANK_X,Y);
  for(let i=0;i<R.TRUCKS;i++){const o=SG3R.truckAt(calm?R.LOOP_S*.5:V.ts/1e3,i),w=o.x*K;if(!(o.a>0)||V.SX(o.x)<-6*K||V.SX(o.x)>V.w+6*K||!Number.isFinite(w))continue;x.globalAlpha=o.a;put(x,truck(),V,o.x,Y-W.GLN.rise(o.x)*K,o.back);x.globalAlpha=1}},
 // tartalék torony WebGL nélkül
 tower(V,H){const x=V.x,K=V.K,X=V.SX(D.X),Y=V.Ys;x.fillStyle='#c73a2c';x.fillRect(X-3*K,Y-2.6*K,6*K,2.6*K);x.strokeStyle='#d8dde2';x.lineWidth=.2*K;x.beginPath();x.moveTo(X-1.5*K,Y-2.6*K);x.lineTo(X-.3*K,Y-H*K);x.moveTo(X+1.5*K,Y-2.6*K);x.lineTo(X+.3*K,Y-H*K);for(let i=0;i<8;i++){const a=2.6+(H-2.6)*i/8,b=2.6+(H-2.6)*(i+1)/8,p=1.5-1.2*i/8,q=1.5-1.2*(i+1)/8;x.moveTo(X-p*K,Y-a*K);x.lineTo(X+q*K,Y-b*K);x.moveTo(X+p*K,Y-a*K);x.lineTo(X-q*K,Y-b*K)}x.stroke();
  x.fillStyle='#ffe28a';x.font='bold '+Math.round(1.1*K)+'px "Zilla Slab",Georgia,serif';x.textAlign='center';x.fillText('SG-3',X,Y-(H+.8)*K);x.textAlign='left'},
 draw(V){if(W.YBK&&YBK.on&&typeof S!=='undefined'&&RIG.here()){const g=RIG.st();SG3R.string(V,g,RIG.phase(g)==='drill');const q=YBK.in(V);try{SG3R.site(q,true)}finally{YBK.out(V)}const H=RIG.hit,f=YBK.f;if(H){H.x*=f;H.y*=f;H.w*=f;H.h*=f}return}SG3R.site(V,false)},
 // bk: a hátsó síkban; a szár akkor már megvan
 site(V,bk){RIG.hit=null;RIG.vis=false;if(typeof S==='undefined'||!RIG.here())return;const g=RIG.st(),x=V.x,K=V.K,X=V.SX(D.X),A=W.GTDATA.RIG,H=A.TOWER_Z+A.H0+A.HK*g.lv,calm=!!(W.NAT&&NAT.reduced&&NAT.reduced());
  if(!bk)SG3R.string(V,g,RIG.phase(g)==='drill');const Y=V.Ys;if(!(Y>-30*K&&Y<V.h+30*K))return;
  if(X>-30*K&&X<V.w+30*K){RIG.vis=true;if(!(W.GSITE&&GSITE.drew('rig')))SG3R.tower(V,H);
   x.fillStyle=(W.BLK?BLK(V.ts,500):Math.floor(V.ts/500)%2)?'#ff3b30':'#7a1a14';x.beginPath();x.arc(X,Y-(H+.7)*K,.26*K,0,TAU);x.fill();
   if(V.day<.55&&V.lit!==false){V.lamp(X,Y-4*K,14*K,.8);V.GL.push({x:X,y:Y-(H+.7)*K,r:2.6*K,c:'255,60,40',i:.5})}
   if(g.oil&&!g.lg)SG3R.gush(V,H,calm);RIG.hit={x:X-5*K,y:Y-(H+4)*K,w:(g.lg?17:10)*K,h:(H+4)*K}}
  if(g.lg)SG3R.logi(V,calm)}
};
W.SG3R=SG3R;
// a szomszédos épületek (js/complex.js) után rajzol, ezért ez a fájl azok után töltődik be
if(W.on)on('world.back',V=>{try{SG3R.draw(V)}catch(e){if(W.DBG)DBG.err='sg3: '+(e.message||e)}});
})(typeof window!=='undefined'?window:globalThis);
