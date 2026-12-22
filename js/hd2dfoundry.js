/* DrillUp v7.31 – vas-öntöde a depóban, látványnak (Straszi: „a vasércet külön kemencében felhevítik és öntik”).
   static: téglacsarnok tetőfelülvilágítóval és izzó ablakokkal, magas kémény, álló kemence csapolócsőrrel, futódaru-pálya,
           formasor, kihűlt öntecsek halma – a mozdulatlan, gyorsítótárazott rétegbe kerül.
   dyn:    a kemence torka izzik (hevítéskor lüktet, csapoláskor felfénylik), a futódaru és az üst a formák fölé megy, megdől,
           izzó fémsugár ömlik a formába, szikrák; a formákban az öntecsek fehérsárgából vörösön át szürke vasig hűlnek (FDRY.heat),
           füst a kéményből. Ütem: FDRY (js/depotdock.js), adat: DOCKDATA (data/depotdock.js). Képkockánként nem foglal. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('hd2dfoundry');
const hs=i=>{const v=Math.sin(i*127.1+311.7)*43758.5453;return v-Math.floor(v)};
const STL=['#4a4f58','#33373e','#666c76'],IRN=['#3a3c40','#26282c','#55585e'],CON=['#6e6a62','#5a564e','#8a857a'],PIG=['#5e5a56','#46423f','#77726d'];
const HF={
 static(c,t,K){const D=W.DOCKDATA;if(!D||!K)return;const A=D.FDRY,x=A[0],y=A[1],dx=A[2],dy=A[3],h=A[4],BR=D.BRICK,R=D.ROOF,G=D.GANTRY,F=D.FURN,M0=D.MOLD0,MD=D.MOLD_D;
  // öntödeudvar betonja
  K.quad(c,'#6a665e',x-1,y-1,0,G[1]+.8,y-1,0,G[1]+.8,G[3]+.6,0,x-1,G[3]+.6,0);
  // csarnok: téglafal, fugák, nagy ívelt ablakok (belül izzik), lapos tető felülvilágítóval
  K.box(c,x,y,0,dx,dy,h,BR);c.strokeStyle='rgba(0,0,0,.18)';c.lineWidth=1;c.beginPath();for(let q=.45;q<h;q+=.45){K.mv(c,x,y+dy,q);K.ln(c,x+dx,y+dy,q);K.ln(c,x+dx,y,q)}c.stroke();
  for(let i=0;i<4;i++)K.winL(c,x+.8+i*2.1,y+dy,1.2,1.2,2.6,'#ff9a48');for(let i=0;i<3;i++)K.winR(c,x+dx,y+.8+i*2.5,1.2,1.4,2.6,'#ff9a48');
  K.quad(c,'#2a1a12',x+dx,y+dy*.5-1.2,0,x+dx,y+dy*.5+1.2,0,x+dx,y+dy*.5+1.2,3.4,x+dx,y+dy*.5-1.2,3.4);// kapu a formák felé
  K.box(c,x-.15,y-.15,h,dx+.3,dy+.3,.35,R);K.box(c,x+1.2,y+dy*.5-.9,h+.35,dx-2.4,1.8,1,R);
  for(let i=0;i<5;i++)K.quad(c,'#e8c27a',x+1.6+i*1.2,y+dy*.5+.9,h+.45,x+2.4+i*1.2,y+dy*.5+.9,h+.45,x+2.4+i*1.2,y+dy*.5+.9,h+1.2,x+1.6+i*1.2,y+dy*.5+.9,h+1.2);
  // kémény (korom a tetején)
  const S=D.STACK;K.box(c,S[0],S[1],0,S[2],S[2],S[3],BR);K.box(c,S[0]-.15,S[1]-.15,S[3],S[2]+.3,S[2]+.3,.4,['#3a2a22','#2a1c16','#4a362c']);
  c.fillStyle=D.SOOT;K.PJ.p(S[0]+S[2],S[1]+S[2],S[3]-1.6);c.fillRect(K.PJ.X-K.PJ.s*S[2]*1.4,K.PJ.Y,K.PJ.s*S[2]*1.4,K.PJ.s*1.6);
  // kemence: talapzat, acélköpeny abroncsokkal, kúpos sapka, csapolócsőr a formák felé
  K.box(c,F[0]-F[2]-.3,F[1]-F[2]-.3,0,2*F[2]+.6,2*F[2]+.6,.5,CON);K.cylV(c,F[0],F[1],.5,F[2],F[3],STL);
  for(let i=1;i<4;i++)K.cylV(c,F[0],F[1],.5+i*F[3]/4,F[2]+.06,.14,['#77808a','#4a4f58','#8a939e']);K.cylV(c,F[0],F[1],.5+F[3],F[2]*.55,1.4,IRN);
  K.box(c,F[0]+F[2]-.1,F[1]-.25,1.6,1,.5,.35,IRN);// csapolócsőr a +x oldalon (az üst fölött)
  // futódaru-pálya: négy oszlop, két hosszanti tartó
  for(let i=0;i<4;i++)K.box(c,(i&1?G[1]:G[0])-.15,(i&2?G[3]:G[2])-.15,0,.3,.3,G[4],STL);for(let i=0;i<2;i++)K.box(c,(i?G[1]:G[0])-.2,G[2]-.15,G[4],.4,G[3]-G[2]+.3,.35,['#c8a020','#8a6a10','#e0c040']);
  // formasor (öntöttvas kokillák), a végén kihűlt öntecsek halma
  for(let i=0;i<D.MOLDS;i++){const my=M0[1]+i*D.MOLD_STEP;K.box(c,M0[0],my,0,MD[0],MD[1],MD[2],IRN);K.quad(c,'#141312',M0[0]+.15,my+.12,MD[2],M0[0]+MD[0]-.15,my+.12,MD[2],M0[0]+MD[0]-.15,my+MD[1]-.12,MD[2],M0[0]+.15,my+MD[1]-.12,MD[2])}
  for(let k=0;k<3;k++)for(let i=0;i<3-k;i++)K.box(c,G[0]-1.9+i*.5+k*.25,G[3]-2.1,k*.3,.45,1.2,.3,PIG)},// a halom a csarnok és a formasor között (az út előtt)
 // képkocka: tt = játékidő (s)
 dyn(c,t,K,tt){const D=W.DOCKDATA,FD=W.FDRY;if(!D||!K||!FD)return;const J=K.PJ,F=D.FURN,M0=D.MOLD0,MD=D.MOLD_D,G=D.GANTRY,LA=D.LADLE,HOT=D.HOT,p=FD.at(tt);
  // öntecsek a formákban: hő szerinti szín (−1: üres forma)
  for(let i=0;i<D.MOLDS;i++){const hv=FD.heat(i,tt);if(hv<0)continue;const my=M0[1]+i*D.MOLD_STEP,ci=hv>.9?0:hv>.72?1:hv>.5?2:hv>.3?3:hv>.1?4:5;
   K.quad(c,HOT[ci],M0[0]+.15,my+.12,MD[2],M0[0]+MD[0]-.15,my+.12,MD[2],M0[0]+MD[0]-.15,my+MD[1]-.12,MD[2],M0[0]+.15,my+MD[1]-.12,MD[2])}
  // kemence torka: hevítéskor lüktet, csapoláskor fehérsárga
  const gl=p===1?1:p===0?.45+.25*Math.sin(tt*5.3)+.2*FD.k:.35;J.p(F[0],F[1]+F[2],2.2);c.globalAlpha=Math.min(1,gl);c.fillStyle=p===1?HOT[0]:D.FIRE;c.fillRect(J.X-J.s*.7,J.Y-J.s*.9,J.s*1.4,J.s*1);c.globalAlpha=1;
  // futódaru-híd, macska, lánc és üst
  const ly=FD.y,lx=M0[0]+MD[0]*.5,lz=LA[2];K.box(c,G[0]-.2,ly-.25,G[4]+.35,G[1]-G[0]+.4,.5,.3,['#d0a828','#8a6a10','#ecc848']);K.box(c,lx-.5,ly-.45,G[4]+.65,1,.9,.45,STL);
  c.strokeStyle=D.CHAIN;c.lineWidth=Math.max(1,J.s*.08);c.beginPath();K.mv(c,lx-.25,ly,G[4]+.65);K.ln(c,lx-.25,ly,lz+LA[1]);K.mv(c,lx+.25,ly,G[4]+.65);K.ln(c,lx+.25,ly,lz+LA[1]);c.stroke();
  const tl=FD.tilt*.5;K.cylV(c,lx-tl*.3,ly,lz,LA[0],LA[1],IRN);if(FD.full>.02){J.p(lx-tl*.3,ly,lz+LA[1]);c.fillStyle=HOT[1];c.beginPath();c.ellipse(J.X,J.Y,LA[0]*J.s*1.2,LA[0]*J.s*.55,0,0,6.2832);c.fill()}
  // fémsugár: csapoláskor a kemence csőréből az üstbe, öntéskor az üstből a formába; szikrák a becsapódásnál
  let sx=0,sy=0,sz0=0,sz1=0,on=false;if(p===1){sx=F[0]+F[2]+.75;sy=F[1];sz0=1.6;sz1=lz+LA[1];on=true}else if(FD.pour>=0){sx=lx-LA[0]-.15;sy=ly;sz0=lz+LA[1]*.9;sz1=MD[2];on=true}
  if(on){J.p(sx,sy,sz0);const X0=J.X,Y0=J.Y;J.p(sx,sy,sz1);c.strokeStyle=HOT[1];c.lineWidth=Math.max(1.5,J.s*.32);c.beginPath();c.moveTo(X0,Y0);c.lineTo(J.X,J.Y);c.stroke();
   c.strokeStyle=HOT[0];c.lineWidth=Math.max(1,J.s*.12);c.beginPath();c.moveTo(X0,Y0);c.lineTo(J.X,J.Y);c.stroke();
   c.fillStyle=D.SPARK;const q=Math.max(1,J.s*.16);for(let i=0;i<D.SPARKS;i++){const u=(tt*1.9+hs(i+7))%1,a=hs(i+17)*6.2832,v=.8+hs(i+31)*1.6;
    J.p(sx+Math.cos(a)*v*u,sy+Math.sin(a)*v*u,sz1+3.2*u-4.5*u*u);if(J.Y>0){c.globalAlpha=1-u;c.fillRect(J.X,J.Y,q,q)}}c.globalAlpha=1}
  // füst a kéményből
  const S=D.STACK,ph=(tt*.22)%1;for(let k=0;k<5;k++)K.puff(c,t,S[0]+S[2]*.5,S[1]+S[2]*.5,S[3]+.4,ph,k,4);c.globalAlpha=1},
 // éjjeli fények: a kemence és a csarnok ablakai (a hívó glow-függvényével)
 lights(gl,Z,a){const D=W.DOCKDATA,FD=W.FDRY;if(!D||!FD)return;const F=D.FURN,A=D.FDRY;gl(Z,F[0],F[1]+F[2],2.4,FD.p===1?5:3.4,.7*a);gl(Z,A[0]+A[2]*.5,A[1]+A[3],2,6,.45*a);gl(Z,A[0]+A[2],A[1]+A[3]*.5,2,5,.4*a)}
};
W.HFDRY=HF;
})(typeof window!=='undefined'?window:globalThis);
