/* DrillUp v7.31 – a depó ürítő színe és adagolószalagja (Straszi: „a gép tolatva ráálljon az épületre, és látszódjon, hogy kiürítik az anyagot”).
   static: a szín (hátfal, oldalfal, oszlopok, tető, veszélycsíkos homlokgerenda), alatta a garat, onnan a csatorna és az adagolószalag
           a műhely és a placc között a meglévő feladó garatig (a főszalag elejéig) – a mozdulatlan, gyorsítótárazott rétegbe kerül.
   dyn:    ércrögök az adagolószalagon (a szalag fázisával), kirakodáskor a gép nyitott hátsó ajtaja és a garatba hulló rakomány porral.
   A gép helyét és az ajtót a DOCK (js/depotdock.js) adja; a rajzeszközök és a vetítés a js/hd2ddepot.js-ből (K). Képkockánként nem foglal. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('hd2dshed');
const hs=i=>{const v=Math.sin(i*127.1+311.7)*43758.5453;return v-Math.floor(v)};
const TIN=['#6a6e74','#4c5056','#8a8f96'],ROOF=['#4e535a','#3a3e44','#666b73'],STL=['#5a6068','#3e434a','#767c85'],BELT=['#2a2826','#1c1a19','#3a3734'],HZ=['#f0b020','#1a1b1e'];
const HS={
 static(c,t,K){const D=W.DOCKDATA;if(!D||!K)return;const S=D.SHED,x=S[0],y=S[1],dx=S[2],dy=S[3],h=S[4],B=D.BUNKER,F=D.FEED;
  // padozat és garat
  K.quad(c,'#5c5850',x,y,0,x+dx,y,0,x+dx,y+dy,0,x,y+dy,0);
  K.box(c,B[0],B[1],0,B[2],B[3],B[4],STL);K.quad(c,'#141210',B[0]+.25,B[1]+.25,B[4],B[0]+B[2]-.25,B[1]+.25,B[4],B[0]+B[2]-.25,B[1]+B[3]-.25,B[4],B[0]+.25,B[1]+B[3]-.25,B[4]);
  // hátfal és a túlsó oldalfal (hullámlemez), a közeli oldalon csak oszlopok – a garat és a gép hátulja látszik
  K.box(c,x,y,0,.35,dy,h,TIN);K.box(c,x,y,0,dx,.3,h,TIN);
  c.strokeStyle='rgba(0,0,0,.22)';c.lineWidth=1;c.beginPath();for(let q=y+.5;q<y+dy;q+=.5){K.mv(c,x+.35,q,0);K.ln(c,x+.35,q,h)}c.stroke();
  K.box(c,x+.35,y+dy-.3,0,.3,.3,h,STL);K.box(c,x+dx-.3,y+dy-.3,0,.3,.3,h,STL);K.box(c,x+dx-.3,y+.3,0,.3,.3,h,STL);
  // tető kis túlnyúlással a gép felé, elöl veszélycsíkos homlokgerenda
  K.box(c,x-.2,y-.2,h,dx+.7,dy+.4,.3,ROOF);
  const n=10,w=(dy+.4)/n;for(let i=0;i<n;i++)K.quad(c,HZ[i&1],x+dx+.5,y-.2+i*w,h-.35,x+dx+.5,y-.2+(i+1)*w,h-.35,x+dx+.5,y-.2+(i+1)*w,h+.3,x+dx+.5,y-.2+i*w,h+.3);
  // csatorna a garattól az adagolószalag elejéig
  K.box(c,F[0]-.3,F[1]+F[3],0,1.3,B[1]-F[1]-F[3],1.1,STL);
  // adagolószalag: A ág x mentén, B ág a műhely sarkánál y mentén emelkedik a feladó garatig
  const z=F[4],x0=F[0],y0=F[1],x1=F[2],bw=F[3],y1=F[5],z1=F[6];
  for(let q=x0+.6;q<x1;q+=2.4)K.box(c,q,y0+.3,0,.2,.3,z-.25,STL);
  K.box(c,x0,y0,z-.3,x1-x0,bw,.3,BELT);
  for(let k=0;k<3;k++){const u=(k+.5)/3,yy=y0+(y1-y0)*u,zz=z+(z1-z)*u;K.box(c,x1+.3,yy,0,.3,.2,zz-.3,STL)}
  K.quad(c,STL[1],x1+bw,y0,z-.3,x1+bw,y1,z1-.3,x1+bw,y1,z1,x1+bw,y0,z);K.quad(c,BELT[2],x1,y0+bw,z,x1+bw,y0+bw,z,x1+bw,y1,z1,x1,y1,z1);
  c.strokeStyle='rgba(255,255,255,.12)';c.lineWidth=1;c.beginPath();for(let q=x0+.4;q<x1;q+=.8){K.mv(c,q,y0,z);K.ln(c,q,y0+bw,z)}c.stroke()},
 // képkocka: ph = a szalag fázisa (DG.bph), sp = szalagsebesség 0..1, mx = a gép hátulja (x, m), dr = ajtó 0..1, dump = ürít-e
 dyn(c,t,K,tt,ph,sp,m,mx,dr,dump){const D=W.DOCKDATA;if(!D||!K)return;const F=D.FEED,B=D.BUNKER,J=K.PJ,q=Math.max(1,J.s*.38),O=t.ORE;
  if(sp>.02){const x0=F[0],y0=F[1]+F[3]/2,x1=F[2]+F[3]/2,LA=x1-x0,LB=F[1]-F[5],L=LA+LB,n=D.FEED_N|0;c.globalAlpha=Math.min(1,sp*2);
   for(let i=0;i<n;i++){const d=((ph*.45+i/n)%1)*L;if(d<LA)J.p(x0+d,y0,F[4]+.12);else{const u=(d-LA)/LB;J.p(x1,F[1]-u*LB,F[4]+(F[6]-F[4])*u+.12)}c.fillStyle=O[i%3];c.fillRect(J.X-q/2,J.Y-q/2,q,q*.8)}c.globalAlpha=1}
  if(dr>0){// a hátsó ürítőajtó: a felső élén csuklós lap, kifelé (−x) és felfelé nyílik
   const y0=m[1]+1,y1=m[1]+m[3]-1,a=dr*1.2,zt=3.6,L=2.1,ex=mx-Math.sin(a)*L,ez=zt-Math.cos(a)*L,C=t.COP_D;
   K.quad(c,C[1],mx,y0,zt,mx,y1,zt,ex,y1,ez,ex,y0,ez);c.strokeStyle=t.BRS[1];c.lineWidth=Math.max(1,J.s*.12);c.beginPath();K.mv(c,ex,y0,ez);K.ln(c,ex,y1,ez);c.stroke()}
  if(dump){// a rakomány a gép hátuljából a garatba hullik, porral
   const n=D.POUR_N|0,bx=B[0]+B[2]*.55,ym=m[1]+m[3]*.5;for(let i=0;i<n;i++){const u=(tt*1.5+hs(i+11))%1,yy=ym+(hs(i+29)-.5)*(m[3]-2.6);
    J.p(mx-.2-(mx-.2-bx)*u,yy,3-(3-B[4]+.2)*u*u);c.fillStyle=O[i%3];const r=q*(.8+hs(i+3)*.7);c.fillRect(J.X-r/2,J.Y-r/2,r,r)}
   c.fillStyle='#b8a68a';for(let k=0;k<4;k++){const u=(tt*.6+k/4)%1;J.p(bx-.3*k,ym+(k-1.5)*.9,B[4]+u*2.2);c.globalAlpha=.28*(1-u);c.beginPath();c.arc(J.X,J.Y,J.s*(.6+u*1.6),0,6.2832);c.fill()}c.globalAlpha=1}}
};
W.HSHED=HS;
})(typeof window!=='undefined'?window:globalThis);
