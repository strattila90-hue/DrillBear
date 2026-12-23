/* DrillUp – a fúrt járat rajza a depó mozdulatlan rétegében (egyszer sül, képkockánként nincs költsége). Adat: BOREDATA (data/depottunnel.js).
   path(): letaposott föld és lánctalpnyom a gép placcáig (az épületek alatt); mound(): domb, homlokfal, szájgyűrű, lejtő járat. K = a dioráma rajzkészlete. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('depottunnel');
const D=W.BOREDATA;if(!D)return;
const hs=i=>{const v=Math.sin(i*127.1+311.7)*43758.5453;return v-Math.floor(v)},TAU=Math.PI*2;
// kör az x–z síkban, az y mélységben
const ring=(c,K,x,y,z,r)=>{for(let i=0;i<=40;i++){const a=i/40*TAU;(i?K.ln:K.mv)(c,x+Math.cos(a)*r,y,z+Math.sin(a)*r)}};
const B={
 // a kerítés kapuja: igaz, ha a kerítés x-ben itt nyitott
 gate(x){return x>D.GATE[0]-.01&&x<D.GATE[1]+.01},
 path(c,t,K){const E=D.EARTH,y0=D.Y,y1=D.PATH_Y,n=Math.round((y1-y0)/.6);
  for(let i=0;i<n;i++){const y=y0+(y1-y0)*i/n,f=Math.min(1,(n-i)/9);for(let j=0;j<3;j++){const w=D.PATH_W*(.55+hs(i*3+j)*.55),x=D.X+(hs(i*5+j*7)-.5)*.7;c.globalAlpha=(.5-.1*j)*f;c.fillStyle=E[(i+j)%3];K.PJ.p(x,y+.3,.01);c.beginPath();c.ellipse(K.PJ.X,K.PJ.Y,w*K.PJ.s*1.3,w*K.PJ.s*.6,0,0,TAU);c.fill()}}
  const T=D.TRK;for(let s=-1;s<=1;s+=2){const x=D.X+s*T[0],w=T[1]/2;for(let y=y0-1.5;y<y1-.2;y+=T[2]){c.globalAlpha=.62*Math.min(1,(y1-y)/4);K.quad(c,'#1f160e',x-w,y,.02,x+w,y,.02,x+w,y+T[2]*.5,.02,x-w,y+T[2]*.5,.02);c.globalAlpha*=.6;K.quad(c,E[3],x-w,y+T[2]*.5,.02,x+w,y+T[2]*.5,.02,x+w,y+T[2]*.68,.02,x-w,y+T[2]*.68,.02)}}
  c.globalAlpha=1},
 mound(c,t,K){const E=D.EARTH,H=D.HILL,G=t.GRASS,s=K.PJ.s,x0=D.X,yf=D.Y,N=22;
  // domb: szeletek hátulról előre, a teteje füves, elöl földes
  const prof=(y,w,h,k)=>{c.beginPath();for(let i=0;i<=N;i++){const a=Math.PI*(1-i/N),q=1+(hs(i*7.3)-.5)*.16;(i?K.ln:K.mv)(c,x0+Math.cos(a)*w*q,y,Math.max(0,Math.pow(Math.sin(a),.8)*h*q-k))}c.closePath()};
  const n=Math.round(H[0]/D.STEP);for(let j=0;j<=n;j++){const u=j/n,e=Math.sin(u*Math.PI/2),y=yf-H[0]*(1-u);prof(y,H[1]*(.35+.65*e),H[2]*Math.pow(e,1.1),0);const A=D.GRASS[0],Z=D.GRASS[1],q=u*u;c.fillStyle=u>.95?E[1]:'rgb('+(A[0]+(Z[0]-A[0])*q|0)+','+(A[1]+(Z[1]-A[1])*q|0)+','+(A[2]+(Z[2]-A[2])*q|0)+')';c.fill()}
  // fűcsomók a dombon
  for(let i=0;i<420;i++){const u=.12+hs(i*2.7)*.8,e=Math.sin(u*Math.PI/2),a=Math.PI*(.08+.84*hs(i*4.9)),w=H[1]*(.35+.65*e),h=H[2]*Math.pow(e,1.1);K.PJ.p(x0+Math.cos(a)*w,yf-H[0]*(1-u),Math.pow(Math.sin(a),.8)*h);c.globalAlpha=.55;c.fillStyle=G[i%3];c.fillRect(K.PJ.X,K.PJ.Y-s*.16,Math.max(1,s*.3),Math.max(1,s*.2))}c.globalAlpha=1;
  // homlokfal: rétegek és kövek, a domb profiljára vágva
  c.save();prof(yf,H[1],H[2],0);c.fillStyle=E[0];c.fill();c.clip();
  for(let z=.5;z<H[2];z+=.75){c.strokeStyle=z*4%2<1?E[2]:E[1];c.globalAlpha=.55;c.lineWidth=Math.max(1,s*.2);c.beginPath();for(let i=0;i<=16;i++)(i?K.ln:K.mv)(c,x0-H[1]+i/8*H[1],yf,z+(hs(i*3+z*9)-.5)*.35);c.stroke()}
  c.globalAlpha=1;for(let i=0;i<70;i++){const x=x0+(hs(i*1.7)-.5)*2*H[1],z=hs(i*2.9)*H[2],r=.1+hs(i*5.3)*.26,C=D.ROCK;K.quad(c,C[i%3],x-r,yf,z,x+r*.4,yf,z-r*.6,x+r,yf,z+r*.3,x-r*.2,yf,z+r*.8)}
  c.restore();
  // a járat: a száj síkjára vágva, lefelé lejtő, egyre sötétebb gyűrűk; alul a letaposott járószint
  c.save();c.beginPath();for(let i=0;i<=40;i++){const a=i/40*TAU;(i?K.ln:K.mv)(c,x0+Math.cos(a)*D.R,yf,Math.max(0,D.ZC+Math.sin(a)*D.R))}c.closePath();c.fillStyle='#3a2a1c';c.fill();c.clip();
  for(let j=0;j<D.DEEP;j++){const d=j*.75+.35,v=1-j/D.DEEP;c.beginPath();ring(c,K,x0,yf-d,D.ZC-d*D.DROP,D.R*.985);c.fillStyle='rgb('+(58*v*v+6|0)+','+(41*v*v+5|0)+','+(28*v*v+4|0)+')';c.fill();c.strokeStyle='rgba(196,138,85,'+(.5*v*v).toFixed(2)+')';c.lineWidth=Math.max(1,s*.13);c.stroke()}
  for(let q=-1;q<=1;q+=2)for(let j=0;j<7;j++){const d=j*.42,x=x0+q*D.TRK[0],w=D.TRK[1]/2,z=-d*D.DROP+.02;c.globalAlpha=.7*(1-j/8);K.quad(c,D.EARTH[3],x-w,yf-d,z,x+w,yf-d,z,x+w,yf-d-.2,z-.08,x-w,yf-d-.2,z-.08)}
  c.globalAlpha=1;c.restore();
  // szájgyűrű: réz szegmens-ív csavarokkal, a talajig
  const a0=-Math.asin(Math.min(1,D.ZC/(D.R+D.RIM/2))),a1=Math.PI-a0,arc=(r,f)=>{for(let i=0;i<=36;i++){const a=f?a1+(a0-a1)*i/36:a0+(a1-a0)*i/36;(i||f?K.ln:K.mv)(c,x0+Math.cos(a)*r,yf+.05,Math.max(0,D.ZC+Math.sin(a)*r))}};
  c.beginPath();arc(D.R+D.RIM,false);arc(D.R,true);c.closePath();c.fillStyle=D.STEEL[0];c.fill();c.strokeStyle=D.STEEL[2];c.lineWidth=Math.max(1,s*.1);c.stroke();c.beginPath();arc(D.R+D.RIM*.8,false);c.strokeStyle=D.STEEL[1];c.lineWidth=Math.max(1,s*.09);c.stroke();
  for(let i=0;i<D.BOLTS;i++){const a=a0+(a1-a0)*(i+.5)/D.BOLTS,r=D.R+D.RIM*.45;K.PJ.p(x0+Math.cos(a)*r,yf+.06,D.ZC+Math.sin(a)*r);c.fillStyle=D.STEEL[3];c.beginPath();c.arc(K.PJ.X,K.PJ.Y,Math.max(.8,s*.09),0,TAU);c.fill()}
  // kitermelt föld és kövek a száj két oldalán
  for(let i=0;i<46;i++){const q=i&1?1:-1,x=x0+q*(D.R+.7+hs(i*3.7)*2.3),y=yf+.2+hs(i*6.1)*2.2,r=.14+hs(i*8.3)*.34;K.PJ.p(x,y,0);const X=K.PJ.X,Y=K.PJ.Y,R=r*s;c.fillStyle='rgba(0,0,0,.28)';c.beginPath();c.ellipse(X+R*.3,Y+R*.15,R*1.4,R*.6,0,0,TAU);c.fill();
   const C=i%3?D.ROCK:E;c.fillStyle=C[i%3];c.beginPath();c.moveTo(X-R*1.2,Y);c.lineTo(X-R*.7,Y-R*1.1);c.lineTo(X+R*.3,Y-R*1.4);c.lineTo(X+R*1.2,Y-R*.4);c.lineTo(X+R*.8,Y+R*.3);c.closePath();c.fill();c.fillStyle='rgba(255,240,210,.2)';c.beginPath();c.moveTo(X-R*.7,Y-R*1.1);c.lineTo(X+R*.3,Y-R*1.4);c.lineTo(X,Y-R*.6);c.closePath();c.fill()}
  // két viharlámpa a gyűrű mellett
  for(let q=-1;q<=1;q+=2){const x=x0+q*(D.R+D.RIM+.45);K.box(c,x-.07,yf+.3,0,.14,.14,2.1,['#3a3d44','#26282d','#5a5e66']);K.PJ.p(x,yf+.37,2.35);c.fillStyle='rgba(255,200,110,.22)';c.beginPath();c.arc(K.PJ.X,K.PJ.Y,s*.75,0,TAU);c.fill();c.fillStyle=D.LAMP;c.beginPath();c.arc(K.PJ.X,K.PJ.Y,Math.max(1,s*.24),0,TAU);c.fill()}}
};
W.HBORE=B;
})(typeof window!=='undefined'?window:globalThis);
