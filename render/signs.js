/* render/signs.js – a korai jelek képe (SGNR, v7.98): négy barázda a járat falán, kristályos szakasz, ide-oda sodródó áramlat, lentről felderengő dobbanás.
   Csak olvas az állapotból (SGN, S.sg). A kristály és a fény egyszer sül; képkockánként nincs új objektum. */
(function(W){
'use strict';
const D=W.SIGNS,C=W.SGNC,G=D.CLAW,Y=D.CRYS,N=D.WIND.N,PX=96;
const h=n=>{const s=Math.sin(n*12.9898+4.1)*43758.5453;return s-Math.floor(s)};
const wx=new Float32Array(N),wy=new Float32Array(N);for(let i=0;i<N;i++){wx[i]=h(i+3);wy[i]=h(i*1.7+90)}
let cr=null,gl=null;
const mk=(w,hh)=>{const c=document.createElement('canvas');c.width=w;c.height=hh;return c};
// három kristálycsokor egymás mellett: egy nagy, hatszögű oszlop és 2–3 kisebb, hegyes végűek, a tövük a kőzetbe vész
const PR=[[-.42,.52,.075,-9],[.5,.44,.07,10],[.2,.66,.085,5],[-.1,.94,.12,-2]];
function prism(x,l,w){const sh=l-w*1.9;x.beginPath();x.moveTo(-w,0);x.lineTo(-w,-sh);x.lineTo(-w*.15,-l);x.lineTo(w,-sh*.96);x.lineTo(w,0);x.closePath();x.shadowColor='rgba(8,3,2,.95)';x.shadowBlur=8;x.fillStyle='#8fc7cf';x.fill();x.shadowBlur=0;
 x.fillStyle='#e9fbfa';x.beginPath();x.moveTo(-w,0);x.lineTo(-w,-sh);x.lineTo(-w*.15,-l);x.lineTo(-w*.3,-sh*.93);x.lineTo(-w*.3,0);x.closePath();x.fill();
 x.fillStyle='#2f6675';x.beginPath();x.moveTo(w*.45,0);x.lineTo(w*.45,-sh*.9);x.lineTo(-w*.15,-l);x.lineTo(w,-sh*.96);x.lineTo(w,0);x.closePath();x.fill()}
function crystals(){const c=mk(PX*3,PX),x=c.getContext('2d');for(let k=0;k<3;k++){for(let i=k===1?1:0;i<PR.length;i++){const q=PR[i];x.save();x.translate(PX*(k+.5)+q[3]*(k===2?-1:1),PX-3);x.rotate((k===2?-1:1)*q[0]+(h(k*9+i)-.5)*.16);prism(x,PX*q[1]*(.85+.13*h(k*7+i)),PX*q[2]);x.restore()}
  const g=x.createLinearGradient(0,PX*.72,0,PX);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,1)');x.globalCompositeOperation='destination-out';x.fillStyle=g;x.fillRect(PX*k,PX*.72,PX,PX*.28);x.globalCompositeOperation='source-over'}
 return c}
function glow(){const c=mk(128,128),x=c.getContext('2d'),g=x.createRadialGradient(64,64,2,64,64,64);g.addColorStop(0,'rgba(255,150,70,.95)');g.addColorStop(.45,'rgba(220,70,30,.4)');g.addColorStop(1,'rgba(160,30,10,0)');x.fillStyle=g;x.fillRect(0,0,128,128);return c}
// egy barázda képernyőn látszó része: sötét árok; e: csak a megvilágított perem
function groove(x,j,a,s0,s1,X0,K,sy,e){const n=Math.max(2,Math.ceil((s1-s0)/G.STEP)),o=G.X+j*G.GAP;x.beginPath();
 for(let p=e?1:0;p<2;p++)for(let i=0;i<=n;i++){const u=p?n-i:i,q=Math.floor(s0/G.STEP)+u,s=q*G.STEP,w=G.W*.5*C.taper(s-j*1.6,a[2]-3.2*(j&1),G)*(.72+.5*h(q*1.3+j*31+p*17)),X=X0+(o+C.sway(s,G)+(p?w:-w))*G.SIDE*K,yy=sy+s*K;(p===(e?1:0)&&!i)?x.moveTo(X,yy):x.lineTo(X,yy)}
 if(e)x.stroke();else{x.closePath();x.fill()}}
const R={
 sprite(){return cr||(cr=crystals())},
 claw(V,a){const K=V.K,sy=V.SY(a[1]),s0=Math.max(0,-20-sy)/K,s1=Math.min(a[2],(V.h+20-sy)/K);if(!(s1>s0))return;const X0=V.SX(a[0]);if(X0<-9*K||X0>V.w+9*K)return;const x=V.x;x.save();x.lineJoin='round';
  x.fillStyle='rgba(12,5,3,.86)';for(let j=0;j<G.N;j++)groove(x,j,a,s0,s1,X0,K,sy,false);x.strokeStyle='rgba(255,176,104,.62)';x.lineWidth=Math.max(1,.06*K);for(let j=0;j<G.N;j++)groove(x,j,a,s0,s1,X0,K,sy,true);x.restore()},
 crys(V,a){const K=V.K,sy=V.SY(a[1]),i0=Math.max(0,Math.floor((-40-sy)/K/Y.STEP)),i1=Math.min(Math.floor(a[2]/Y.STEP),Math.ceil((V.h+40-sy)/K/Y.STEP));if(!(i1>=i0))return;const X0=V.SX(a[0]);if(X0<-9*K||X0>V.w+9*K)return;if(!cr)cr=crystals();const x=V.x;x.save();
  const T=V.ts/1000;for(let i=i0;i<=i1;i++)for(let s=-1;s<2;s+=2){const n=i*2+(s>0?1:0);if(h(n+500)<.18)continue;const z=(Y.SZ[0]+(Y.SZ[1]-Y.SZ[0])*h(n+10))*K,px=X0+s*(Y.X[0]+(Y.X[1]-Y.X[0])*h(n+20))*K,py=sy+(i+h(n+30))*Y.STEP*K,e=C.taper(i*Y.STEP+.5,a[2],G);
   x.save();x.translate(px,py);x.rotate(-s*(1.05+.5*h(n+60)));x.globalAlpha=e*(.8+.2*Math.sin(6.283*(T*Y.TW+h(n+80)))*h(n+81));x.drawImage(cr,PX*(n%3),0,PX,PX,-z/2,-z,z,z);x.restore()}x.restore()},
 wind(V,v,dt){const x=V.x,k=Math.min(1,Math.abs(v)/D.WIND.V);if(k<.02)return;x.save();x.lineCap='round';
  for(let i=0;i<N;i++){const z=.5+h(i+7);wx[i]+=v*V.K*z*dt/V.w;wx[i]-=Math.floor(wx[i]);const px=wx[i]*(V.w+80)-40,py=wy[i]*V.h+6*Math.sin(px*.02+i);x.strokeStyle=i&1?'#4a1405':'#fff0c8';x.lineWidth=Math.max(1,D.WIND.W*V.K*z);x.globalAlpha=k*(.35+.45*h(i+50));x.beginPath();x.moveTo(px,py);x.lineTo(px-v*D.WIND.L*z*V.K,py);x.stroke()}x.restore()},
 pulse(V,k){if(!gl)gl=glow();const x=V.x,r=V.w*(1.1+.3*(1-k));x.save();x.globalCompositeOperation='lighter';x.globalAlpha=Math.min(.6,k*.75)*(W.NAT&&NAT.reduced&&NAT.reduced()?.4:1);x.drawImage(gl,V.cx-r,V.h-r*.75,2*r,r*1.5);
  // hullámfront: világos ív, mögötte sötét, lentről fölfelé
  const G2=D.RING,K=V.K,t=1-Math.sqrt(Math.min(1,k/(SGN.kp||1))),cy=V.SY(V.ry+G2.R0+6);x.globalCompositeOperation='source-over';
  for(let i=0;i<G2.N;i++){const q=(G2.R0*.7+G2.V*t*D.BEAT_S-i*G2.GAP)*K;if(q<=0)continue;const a=Math.min(1,(1-t)*1.35)*(.45+.55*SGN.kp)*(1-i*.28);x.lineWidth=G2.W*K*(1-i*.2);x.globalAlpha=a*.5;x.strokeStyle='#2a0a03';x.beginPath();x.arc(V.cx,cy,q-x.lineWidth,3.3,6.12);x.stroke();x.globalAlpha=a*.8;x.strokeStyle='#fff2d2';x.beginPath();x.arc(V.cx,cy,q,3.3,6.12);x.stroke()}x.restore()},
 back(V){if(!V||!(V.K>0)||!W.SGN||!SGN.live()||!S.sg||V.ry<1)return;const q=S.sg;if(q.z)R.crys(V,q.z);if(q.c)R.claw(V,q.c)},
 front(V){if(!V||!(V.K>0)||!W.SGN||SGN.i<0)return;if(SGN.vx)R.wind(V,SGN.vx,V.dt||0);if(SGN.k>.01)R.pulse(V,SGN.k)}
};
W.SGNR=R;
if(W.on){on('world.back',V=>{try{R.back(V)}catch(e){if(W.DBG)DBG.err='jelek rajz: '+(e.message||e)}});on('world.front',V=>{try{R.front(V)}catch(e){if(W.DBG)DBG.err='jelek rajz: '+(e.message||e)}})}
})(typeof window!=='undefined'?window:globalThis);
