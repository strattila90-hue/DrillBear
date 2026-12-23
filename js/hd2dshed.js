/* DrillUp v7.31 – a Műhely ürítőkapuja (tulajdonos: „a fúrógép tolatva álljon rá a fő épületre, és látszódjon, hogy kiürítik az anyagot”).
   A gép hátával a Műhely jobb falához tolat (a meglévő szalagkapu mellé); a kapu mögött garat, onnan az érc a meglévő
   feladó garaton és törőn át a főszalagra megy.
   static: a kapunyílás (belül padló és ráccsal fedett garat), veszélycsíkos acél kapukeret, ütközők, előtető – a mozdulatlan rétegbe.
   dyn:    a redőnykapu (DOCK.gate: tolatáskor felhúzzák), a gép nyitott hátsó ajtaja, a garatba hulló rakomány porral.
   Adat: DOCKDATA (WGATE, PIT, CANOPY), a Műhely: HDEP.WS. Rajzeszközök: js/hd2ddepot.js (K). Képkockánként nem foglal. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('hd2dshed');
const hs=i=>{const v=Math.sin(i*127.1+311.7)*43758.5453;return v-Math.floor(v)};
const STL=['#5a6068','#3e434a','#767c85'],RUB=['#1c1c1e','#111112','#2c2c30'],HZ=['#f0b020','#1a1b1e'],DOOR=['#8a9098','#6a7078'];
// a kapu helye a Műhely falán: gx (x), g0..g1 (y), gh (magasság) – ide írja a geo()
const Q={gx:0,g0:0,g1:0,gh:0};
function geo(t,D){const w=t.WS,G=D.WGATE;Q.gx=w[0]+w[2];Q.g0=w[1]+G[0];Q.g1=w[1]+G[1];Q.gh=G[2]}
const HS={
 Q,
 static(c,t,K){const D=W.DOCKDATA;if(!D||!K||!t||!t.WS)return;geo(t,D);const gx=Q.gx,g0=Q.g0,g1=Q.g1,gh=Q.gh,P=D.PIT,J=K.PJ;
  // a nyílás: belül sötét padló, a hátsó fal, ráccsal fedett garat
  c.save();c.beginPath();K.mv(c,gx,g0,0);K.ln(c,gx,g1,0);K.ln(c,gx,g1,gh);K.ln(c,gx,g0,gh);c.closePath();c.clip();
  K.quad(c,t.INSIDE[0],gx-6,g0-1,0,gx,g0-1,0,gx,g1+1,0,gx-6,g1+1,0);K.quad(c,t.INSIDE[1],gx-6,g0-1,0,gx-6,g1+1,0,gx-6,g1+1,gh+1,gx-6,g0-1,gh+1);
  const px0=gx-P[0],px1=gx-.25,py0=g0+P[1],py1=g1-P[1];K.quad(c,'#0e0c0a',px0,py0,0,px1,py0,0,px1,py1,0,px0,py1,0);
  c.strokeStyle='rgba(150,150,156,.55)';c.lineWidth=Math.max(1,J.s*.06);c.beginPath();for(let x=px0+.35;x<px1;x+=.35){K.mv(c,x,py0,.02);K.ln(c,x,py1,.02)}c.stroke();
  K.quad(c,HZ[0],px0-.15,py0-.15,.01,px1,py0-.15,.01,px1,py0,.01,px0-.15,py0,.01);c.restore();
  // acél kapukeret veszélycsíkkal, ütközők
  for(let k=0;k<2;k++){const y=k?g1:g0-.3;K.box(c,gx,y,0,.3,.3,gh+.2,STL);for(let z=0;z<gh;z+=.6)K.quad(c,HZ[(z/.6|0)&1],gx+.3,y,z,gx+.3,y+.3,z,gx+.3,y+.3,z+.6,gx+.3,y,z+.6)}
  K.box(c,gx,g0-.3,gh,.35,g1-g0+.6,.35,STL);
  for(let k=0;k<2;k++)K.box(c,gx,k?g1-.9:g0+.3,.5,.35,.6,.7,RUB);
  // előtető: a gép hátulja fölé nyúlik, elöl veszélycsíkos szegély
  const ca=D.CANOPY,zc=gh+.55;K.box(c,gx,g0-.5,zc,ca,g1-g0+1,.22,STL);const n=8,w=(g1-g0+1)/n;
  for(let i=0;i<n;i++)K.quad(c,HZ[i&1],gx+ca,g0-.5+i*w,zc,gx+ca,g0-.5+(i+1)*w,zc,gx+ca,g0-.5+(i+1)*w,zc+.22,gx+ca,g0-.5+i*w,zc+.22);
  for(let k=0;k<2;k++){c.strokeStyle=STL[1];c.lineWidth=Math.max(1,J.s*.08);c.beginPath();K.mv(c,gx,k?g1+.4:g0-.4,gh-.4);K.ln(c,gx+ca,k?g1+.4:g0-.4,zc);c.stroke()}},
 // képkocka: mx = a gép hátulja (x, m), m = HDEP.MACH, dr = a gép hátsó ajtaja 0..1, dump = ürít-e, gate = a redőnykapu nyitottsága 0..1
 dyn(c,t,K,tt,m,mx,dr,dump,gate){const D=W.DOCKDATA;if(!D||!K||!t||!t.WS)return;geo(t,D);const gx=Q.gx,g0=Q.g0,g1=Q.g1,gh=Q.gh,J=K.PJ,q=Math.max(1,J.s*.38),O=t.ORE;
  // redőnykapu: felhúzva a nyílás teteje alá gördül
  const zb=gh*(gate>0?gate:0);if(zb<gh-.02){K.quad(c,DOOR[0],gx+.02,g0,zb,gx+.02,g1,zb,gx+.02,g1,gh,gx+.02,g0,gh);c.strokeStyle=DOOR[1];c.lineWidth=1;c.beginPath();for(let z=gh-.3;z>zb;z-=.3){K.mv(c,gx+.03,g0,z);K.ln(c,gx+.03,g1,z)}c.stroke();
   K.quad(c,RUB[0],gx+.03,g0,zb,gx+.03,g1,zb,gx+.03,g1,zb+.12,gx+.03,g0,zb+.12)}
  K.box(c,gx,g0-.1,gh-.25,.45,g1-g0+.2,.45,STL);// a feltekert redőny dobja
  if(dr>0){// a gép hátsó ürítőajtaja: a felső élén csuklós lap, hátra (−x) és felfelé nyílik
   const y0=m[1]+1,y1=m[1]+m[3]-1,a=dr*1.2,zt=3.6,L=2.1,ex=mx-Math.sin(a)*L,ez=zt-Math.cos(a)*L,C=t.COP_D;
   K.quad(c,C[1],mx,y0,zt,mx,y1,zt,ex,y1,ez,ex,y0,ez);c.strokeStyle=t.BRS[1];c.lineWidth=Math.max(1,J.s*.12);c.beginPath();K.mv(c,ex,y0,ez);K.ln(c,ex,y1,ez);c.stroke()}
  if(dump){// a rakomány a gép hátuljából a kapun át a garatba hullik, porral
   const n=D.POUR_N|0,P=D.PIT,bx=gx-P[0]*.5,ym=(g0+g1)*.5,sp=g1-g0-2*P[1];for(let i=0;i<n;i++){const u=(tt*1.5+hs(i+11))%1,yy=ym+(hs(i+29)-.5)*sp;
    J.p(mx-.2-(mx-.2-bx)*u,yy,3-(3+P[2]*.3)*u*u);c.fillStyle=O[i%3];const r=q*(.8+hs(i+3)*.7);c.fillRect(J.X-r/2,J.Y-r/2,r,r)}
   c.fillStyle='#b8a68a';for(let k=0;k<4;k++){const u=(tt*.6+k/4)%1;J.p(gx+.4,ym+(k-1.5)*.8,.3+u*2.4);c.globalAlpha=.3*(1-u);c.beginPath();c.arc(J.X,J.Y,J.s*(.6+u*1.6),0,6.2832);c.fill()}c.globalAlpha=1}}
};
W.HSHED=HS;
})(typeof window!=='undefined'?window:globalThis);
