/* Drill Up – a Tudományos központ PixiJS-rajza (adatok: data/scicenter.js). A js/gfxsite.js egyszer süti képpé (szint, lámpa szerint),
   képkockánként 1 kép. Szintek: 0 = előkészített telek, 1 = téglaépület és csillagvizsgáló, 2 = üvegtetős labor és napelemek,
   3 = nyitott kupola távcsővel, rádiótávcső. SCC.c2d: egyszerűsített rajz ugyanezekkel a méretekkel, ha a Pixi nem fut. */
(function(W){
'use strict';
const D=W.SCCDATA;if(!D)return;
const mix=(a,b,t)=>{let v=0;for(let i=0;i<3;i++)v=v*256+Math.round(a[i]+(b[i]-a[i])*t);return v};
const SCC={
 // a sütő-függvény (c: tároló, m0: a kép bal széle, top: a teteje méterben)
 fill(l,lit){return(c,P,m0,top)=>{const G=W.GBASE,T=W.GSITE,S=W.GSURF,LX=W.GTDATA.LAB,SD=W.GSDATA,h=S.hx,X=m=>LX.X+m-m0,Y=z=>top-z,R=(x,z,w,hh,col)=>G.rect(c,P,X(x),Y(z+hh),w,hh,h(col));
  const poly=(pts,col,a)=>{const g=new P.Graphics();g.beginFill(typeof col==='number'?col:h(col),a==null?1:a);g.drawPolygon(pts);g.endFill();c.addChild(g);return g};
  const circ=(x,z,r,col)=>T.circ(c,P,X(x),Y(z),r,col);
  const rivets=(x,z,w,n,col)=>{for(let i=0;i<n;i++)circ(x+w*(i+.5)/n,z,.07,col)};
  // alaplemez
  const B=LX.BASE;R(B[0],0,B[1],B[2],D.PAD_C);R(B[0],B[2]-.08,B[1],.08,D.PAD_HI);
  if(l<1){SCC.plot(c,P,X,Y,R,poly);return}
  const H=D.HALL,hh=H.Z1-H.Z0;
  if(l>=2)SCC.lab2(c,P,X,Y,R,poly,lit);
  if(l>=3)SCC.mast(c,P,X,Y,R,poly,circ);
  // főépület
  G.tile(c,P,'brick',X(H.X),Y(H.Z1),H.W,hh,H.BRICK_M,h(H.BRICK_C));
  R(H.X-.12,H.Z0,H.W+.24,H.PLINTH,H.PLINTH_C);R(H.X-.12,H.Z0+H.PLINTH-.1,H.W+.24,.1,D.PAD_HI);
  const sh=R(H.X,H.Z1-.5,H.W,.5,'#000000');sh.alpha=.28;
  for(let i=0;i<H.POST.length;i++){const px=H.POST[i];T.skin(c,P,'panel',X(px),Y(H.Z1),H.POST_W,hh,SD.PANEL_M,H.POST_C,SD.GAIN.panel);R(px,H.Z0,.06,hh,'#a7b0ba');for(let k=0;k<6;k++)circ(px+H.POST_W/2,H.Z0+.5+k*1.12,.07,'#c3cad1')}
  R(H.X-.3,H.Z1,H.W+.6,H.CORN,H.CORN_C);R(H.X-.3,H.Z1+H.CORN-.12,H.W+.6,.12,H.CORN_HI);rivets(H.X-.3,H.Z1+.2,H.W+.6,20,'#9aa3ad');
  // ajtó üveggel, réz előtető, falilámpa
  const O=D.DOOR;R(O.X-.18,O.Z,O.W+.36,O.H+.2,'#2b3138');for(let i=0;i<2;i++){const dx=O.X+i*O.W/2+.05,dw=O.W/2-.1;R(dx,O.Z,dw,O.H,O.C);R(dx,O.Z,.07,O.H,O.HI);R(dx+.2,O.Z+1.35,dw-.4,1.35,lit?D.LIT:O.GLASS);R(dx+.2,O.Z+.3,dw-.4,.75,'#33595f');R(dx+(i?.12:dw-.2),O.Z+1.05,.09,.45,'#e7c27a')}
  const A=O.AWN;poly([X(A[0]),Y(A[2]),X(A[0]+A[1]),Y(A[2]),X(A[0]+A[1]-.3),Y(A[2]+A[3]*.6),X(A[0]+.3),Y(A[2]+A[3]*.6)],O.AWN_C);R(A[0],A[2]-.1,A[1],.12,'#7c4f1e');for(let i=1;i<6;i++)R(A[0]+i*A[1]/6,A[2],.05,.5,'#8f5d25');
  // íves ablakok, a középsőben oszcilloszkóp fénye
  for(let i=0;i<D.ARCH.X.length;i++)G.pt(c,P,'arch',X(D.ARCH.X[i]),Y(D.ARCH.Z),D.ARCH.K,lit?h(D.LIT):null);
  const sc=D.SCOPE;circ(sc.X,sc.Z,sc.R+.09,'#20262c');circ(sc.X,sc.Z,sc.R,'#0c2a1e');{const g=new P.Graphics();g.lineStyle(.09,h(sc.C),1);for(let i=0;i<=12;i++){const u=i/12*2-1,y=Math.sin(u*9)*.22*(1-u*u),x=X(sc.X+u*sc.R*.86),yy=Y(sc.Z+y);if(i)g.lineTo(x,yy);else g.moveTo(x,yy)}c.addChild(g)}
  if(l<2)G.pt(c,P,'vent',X(H.X+H.W-1),Y(H.Z1+H.CORN),1);
  // obszervatórium-torony: hengeres árnyalás
  const Q=D.TOWER,th=Q.Z1-B[2];T.skin(c,P,'panel',X(Q.X),Y(Q.Z1),Q.W,th,SD.PANEL_M,Q.C,SD.GAIN.panel);
  for(let i=0;i<10;i++){const u=(i+.5)/5-1,s=G.rect(c,P,X(Q.X+i*Q.W/10),Y(Q.Z1),Q.W/10+.01,th,u<-.3?0xffffff:0x000000);s.alpha=u<-.3?.1*(1-Math.abs(u+.55)/.45):Math.max(0,.34*(u+.3)/1.3)}
  R(Q.X-.15,B[2],Q.W+.3,.7,H.PLINTH_C);for(let i=0;i<Q.BANDS.length;i++){R(Q.X-.08,Q.BANDS[i],Q.W+.16,.3,Q.BAND_C);R(Q.X-.08,Q.BANDS[i]+.22,Q.W+.16,.08,'#f0bf7a');rivets(Q.X,Q.BANDS[i]+.12,Q.W,10,'#6e4415')}
  // nagy kerek ablak rézkerettel (csillagtérkép)
  const p=Q.PORT;circ(p[0],p[1],p[2]+.24,'#5c3a14');circ(p[0],p[1],p[2]+.17,Q.PORT_C);circ(p[0],p[1],p[2],lit?D.LIT:Q.GLASS);circ(p[0]-.25,p[1]+.3,p[2]*.55,lit?'#fff0c2':'#b5ecf7');
  {const g=new P.Graphics();g.lineStyle(.09,h('#5c3a14'),1);for(let i=0;i<4;i++){const a=i*Math.PI/4,dx=Math.cos(a)*p[2],dz=Math.sin(a)*p[2];g.moveTo(X(p[0]-dx),Y(p[1]-dz));g.lineTo(X(p[0]+dx),Y(p[1]+dz))}c.addChild(g)}for(let i=0;i<12;i++){const a=i*Math.PI/6;circ(p[0]+Math.cos(a)*(p[2]+.18),p[1]+Math.sin(a)*(p[2]+.18),.06,'#ffe2ae')}circ(p[0],p[1],.2,Q.PORT_C);
  // rézcsövek a torony két oldalán
  for(let i=0;i<D.PIPE.X.length;i++){const x=D.PIPE.X[i];R(x,B[2],D.PIPE.W,Q.Z1-1-B[2],D.PIPE.C);R(x+.04,B[2],.05,Q.Z1-1-B[2],D.PIPE.HI);for(let z=1.6;z<Q.Z1-1;z+=1.8)R(x-.08,z,D.PIPE.W+.16,.16,'#7c4f1e')}
  SCC.dome(c,P,X,Y,R,poly,l>=3);
  // erkély korláttal
  R(Q.X-Q.RIM[0],Q.Z1,Q.W+2*Q.RIM[0],Q.RIM[1],Q.RIM_C);R(Q.X-Q.RIM[0],Q.Z1+Q.RIM[1]-.08,Q.W+2*Q.RIM[0],.08,H.CORN_HI);const rz=Q.Z1+Q.RIM[1];R(Q.X-Q.RIM[0],rz+Q.RAIL,Q.W+2*Q.RIM[0],.08,'#c3cad1');for(let i=0;i<=8;i++)R(Q.X-Q.RIM[0]+i*(Q.W+2*Q.RIM[0]-.07)/8,rz,.07,Q.RAIL,'#8f99a3')}},
 // kupola: meridián-szeletek balról világítva; nyitva résszel és kinéző távcsővel
 dome(c,P,X,Y,R,poly,open){const K=D.DOME,n=K.N,H=W.GSURF.hx;
  const M=10;for(let i=0;i<n;i++){const u0=i/n*2-1,u1=(i+1)/n*2-1,a0=Math.asin(u0),a1=Math.asin(u1),pts=[];for(let k=0;k<=M;k++){const e=k/M*Math.PI/2;pts.push(X(K.X+Math.sin(a0)*K.R*Math.cos(e)),Y(K.Z+K.R*Math.sin(e)))}for(let k=M;k>=0;k--){const e=k/M*Math.PI/2;pts.push(X(K.X+Math.sin(a1)*K.R*Math.cos(e)),Y(K.Z+K.R*Math.sin(e)))}
   const u=(u0+u1)/2,t=Math.max(0,1-Math.abs(u+.38)/1.25);poly(pts,mix(K.C0,K.C1,t*t))}
  // rés: két meridián között (zárva csak vékony varrat)
  const s=open?K.SLIT:[-.27,-.21],pts=[];for(let k=0;k<=M;k++){const e=.12+k/M*(Math.PI/2-.12);pts.push(X(K.X+s[0]*K.R*Math.cos(e)),Y(K.Z+K.R*Math.sin(e)))}for(let k=M;k>=0;k--){const e=.12+k/M*(Math.PI/2-.12);pts.push(X(K.X+s[1]*K.R*Math.cos(e)),Y(K.Z+K.R*Math.sin(e)))}
  poly(pts,open?K.SLIT_C:'#2c4f4b');
  // a távcső a résből néz ki: árnyékos cső, világos él, réz gyűrűk
  if(open){const a=K.SCOPE[0],ca=Math.cos(a),sa=Math.sin(a),x0=K.X+K.SCOPE[3],z0=K.Z+K.SCOPE[4],q=(t0,t1,w0,w1,col)=>poly([X(x0+ca*t0-sa*w0),Y(z0+sa*t0+ca*w0),X(x0+ca*t0-sa*w1),Y(z0+sa*t0+ca*w1),X(x0+ca*t1-sa*w1),Y(z0+sa*t1+ca*w1),X(x0+ca*t1-sa*w0),Y(z0+sa*t1+ca*w0)],col),L=K.SCOPE[1],w=K.SCOPE[2]/2;
   q(0,L,-w,w,'#8b6a34');q(0,L,-w*.1,w*.8,K.SCOPE_C);q(0,L,-w*.62,-w*.3,'#f6deb0');for(const t of[.25,.62,.97])q(L*t-.13,L*t+.13,-w*1.25,w*1.25,'#6e4415');q(L,L+.12,-w*.85,w*.85,'#8fdcf0')}
  const g=new P.Graphics();g.lineStyle(.09,H(K.RIB_C),.9);for(const z of[.32,.66]){const r=K.R*Math.sqrt(1-z*z);g.moveTo(X(K.X-r),Y(K.Z+K.R*z));g.lineTo(X(K.X+r),Y(K.Z+K.R*z))}c.addChild(g);
  R(K.X-.16,K.Z+K.R-.06,.32,.35,K.RIB_C);R(K.X-.03,K.Z+K.R+.25,.06,.7,'#c3cad1')},
 // 2. szint: acélvázas üvegemelet, mögötte műszerek; mellette dőlt napelemek
 lab2(c,P,X,Y,R,poly,lit){const A=D.LAB2,x1=A.X+A.W,zt=A.Z+A.H;
  poly([X(A.X-.2),Y(zt),X(A.X+A.W*.16),Y(zt+A.ROOF),X(x1-A.W*.16),Y(zt+A.ROOF),X(x1+.2),Y(zt)],A.C);poly([X(A.X+.35),Y(zt+.12),X(A.X+A.W*.18),Y(zt+A.ROOF-.14),X(x1-A.W*.18),Y(zt+A.ROOF-.14),X(x1-.35),Y(zt+.12)],lit?D.LIT:A.GLASS);
  R(A.X,A.Z,A.W,A.H,lit?D.LIT:A.GLASS);
  // bent: polc, lombikok, műszer
  R(A.X+.3,A.Z+.75,A.W-.6,.1,'#56636c');const fl=['#4fc3a1','#e0894a','#8a7be0','#e6cf5c'];for(let i=0;i<6;i++){R(A.X+.7+i*1.1,A.Z+.85,.36,.4+.2*(i%3),fl[i%4]);R(A.X+.8+i*1.1,A.Z+1.25+.2*(i%3),.16,.2,'#eef6f8')}R(A.X+.5,A.Z,1,.75,'#6b7780');R(x1-2.2,A.Z,1.6,.75,'#6b7780');
  const g=R(A.X,A.Z+A.H*.55,A.W,A.H*.45,'#ffffff');g.alpha=.22;
  for(let i=0;i<=A.N;i++)R(A.X+i*(A.W-.14)/A.N,A.Z,.14,A.H,A.C);R(A.X-.2,zt-.08,A.W+.4,.2,A.C);R(A.X-.1,A.Z,A.W+.2,.22,A.C);R(A.X-.2,zt+.08,A.W+.4,.05,'#a7b4bd');for(let i=1;i<5;i++)R(A.X+A.W*(.16+.136*i),zt+.1,.08,A.ROOF-.14,A.C);
  const s=A.SOLAR;for(let i=0;i<2;i++){const x=s[0]+i*1.75;if(x+1.5>D.HALL.X+D.HALL.W)break;poly([X(x),Y(A.Z+.25),X(x+1.5),Y(A.Z+.25),X(x+1.75),Y(A.Z+1.3),X(x+.25),Y(A.Z+1.3)],A.SOLAR_C);const q=new P.Graphics();q.lineStyle(.05,W.GSURF.hx(A.SOLAR_HI),1);for(let k=1;k<4;k++){q.moveTo(X(x+k*.375),Y(A.Z+.25));q.lineTo(X(x+.25+k*.375),Y(A.Z+1.3))}q.moveTo(X(x+.12),Y(A.Z+.78));q.lineTo(X(x+1.62),Y(A.Z+.78));c.addChild(q)}},
 // 3. szint: rácsos árboc és rádiótávcső
 mast(c,P,X,Y,R,poly,circ){const A=D.MAST,g=new P.Graphics(),n=7,h=W.GSURF.hx;g.lineStyle(.13,h(A.C),1);for(const s of[-1,1]){g.moveTo(X(A.X+s*A.W0/2),Y(A.Z));g.lineTo(X(A.X+s*A.W1/2),Y(A.Z+A.H))}g.lineStyle(.07,h(A.C),.9);
  for(let i=0;i<n;i++){const t0=i/n,t1=(i+1)/n,a0=(A.W0+(A.W1-A.W0)*t0)/2,a1=(A.W0+(A.W1-A.W0)*t1)/2;g.moveTo(X(A.X-a0),Y(A.Z+A.H*t0));g.lineTo(X(A.X+a1),Y(A.Z+A.H*t1));g.lineTo(X(A.X-a1),Y(A.Z+A.H*t1))}c.addChild(g);
  // tányér balra fölfelé néz
  const d=A.DISH,a=2.45,ux=Math.cos(a),uz=Math.sin(a),px=-uz,pz=ux,N=14,rim=[],back=[];for(let i=0;i<=N;i++){const u=i/N*2-1,b=(1-u*u)*.62;rim.push(X(d[0]+px*u*d[2]),Y(d[1]+pz*u*d[2]));back.push([X(d[0]+px*u*d[2]-ux*b),Y(d[1]+pz*u*d[2]-uz*b)])}
  R(A.X-.5,d[1]-.55,1,.3,'#59606a');poly([X(A.X-.15),Y(d[1]-.4),X(A.X+.15),Y(d[1]-.4),X(d[0]-ux*.55+.15),Y(d[1]-uz*.55),X(d[0]-ux*.55-.15),Y(d[1]-uz*.55-.1)],'#59606a');
  const pts=rim.slice();for(let i=N;i>=0;i--)pts.push(back[i][0],back[i][1]);poly(pts,A.DISH_SH);const el=[];for(let i=0;i<24;i++){const t=i/24*Math.PI*2,u=Math.cos(t)*d[2],v=Math.sin(t)*.42;el.push(X(d[0]+px*u+ux*v),Y(d[1]+pz*u+uz*v))}poly(el,A.DISH_C);
  const f=new P.Graphics();f.lineStyle(.08,h('#59606a'),1);for(const u of[-.8,0,.8]){f.moveTo(X(d[0]+px*u*d[2]),Y(d[1]+pz*u*d[2]));f.lineTo(X(d[0]+ux*1.5),Y(d[1]+uz*1.5))}c.addChild(f);circ(d[0]+ux*1.5,d[1]+uz*1.5,.17,'#c0823a')},
 // 0. szint: kiszintezett telek – falcsonk, állvány, téglarakás, láda; a táblát a render/bldsign.js állítja a lábakra
 plot(c,P,X,Y,R,poly){const Q=D.PLOT,G=W.GBASE,T=W.GSITE,w=Q.WALL,s=Q.SCAF,z0=W.GTDATA.LAB.BASE[2];
  G.tile(c,P,'brick',X(w[0]),Y(z0+w[2]),w[1],w[2],D.HALL.BRICK_M,W.GSURF.hx(D.HALL.BRICK_C));for(let i=0;i<9;i++)if(i%3)G.tile(c,P,'brick',X(w[0]+i*1.33),Y(z0+w[2]+.3),1.33,.3,D.HALL.BRICK_M,W.GSURF.hx(D.HALL.BRICK_C));
  for(let i=0;i<4;i++)R(s[0]+i*s[1]/3-.06,z0,.12,s[2],'#8f99a3');for(let k=1;k<=2;k++){T.tex(c,P,'wood',X(s[0]-.3),Y(z0+k*2),s[1]+.6,.2,2);R(s[0]-.1,z0+k*2+.9,s[1]+.2,.07,'#8f99a3')}
  const g=new P.Graphics();g.lineStyle(.07,W.GSURF.hx('#8f99a3'),1);for(let i=0;i<3;i++){g.moveTo(X(s[0]+i*s[1]/3),Y(z0));g.lineTo(X(s[0]+(i+1)*s[1]/3),Y(z0+2))}c.addChild(g);
  const b=Q.BRICKS;G.tile(c,P,'brick',X(b[0]),Y(z0+w[2]+b[2]),b[1],b[2],1.4);G.pt(c,P,'crate',X(Q.CRATE),Y(z0+w[2]),1);G.pt(c,P,'barrel',X(Q.BARREL+.9),Y(z0+2.2),1)},
 // ---- Pixi nélkül: egyszerűsített Canvas2D-rajz ugyanezekkel a méretekkel (sx: az épület bal széle, K: px/m) ----
 c2d(x,sx,Y0,K,l,lit){const r=(a,z,w,h,c)=>{x.fillStyle=c;x.fillRect(sx+a*K,Y0-(z+h)*K,w*K,h*K)},H=D.HALL,Q=D.TOWER,M=D.DOME,B=W.GTDATA?W.GTDATA.LAB.BASE:[-.6,19.6,.4];r(B[0],0,B[1],B[2],D.PAD_C);
  if(l<1){const w=D.PLOT.WALL,s=D.PLOT.SCAF;r(w[0],B[2],w[1],w[2],'#8d5a42');for(let i=0;i<4;i++)r(s[0]+i*s[1]/3,B[2],.12,s[2],'#8f99a3');for(let k=1;k<3;k++)r(s[0]-.3,B[2]+k*2,s[1]+.6,.2,'#8a6a3a');return}
  if(l>=2){const A=D.LAB2;r(A.X,A.Z,A.W,A.H,lit?D.LIT:A.GLASS);for(let i=0;i<=A.N;i++)r(A.X+i*(A.W-.14)/A.N,A.Z,.14,A.H,A.C);r(A.X-.2,A.Z+A.H,A.W+.4,.3,A.C)}
  if(l>=3){const A=D.MAST;r(A.X-.1,A.Z,.2,A.H,A.C);x.fillStyle=A.DISH_C;x.beginPath();x.ellipse(sx+A.DISH[0]*K,Y0-A.DISH[1]*K,A.DISH[2]*K,.5*K,.9,0,7);x.fill()}
  r(H.X,H.Z0,H.W,H.Z1-H.Z0,'#93604a');r(H.X-.12,H.Z0,H.W+.24,H.PLINTH,H.PLINTH_C);for(let i=0;i<H.POST.length;i++)r(H.POST[i],H.Z0,H.POST_W,H.Z1-H.Z0,H.POST_C);r(H.X-.3,H.Z1,H.W+.6,H.CORN,H.CORN_C);r(D.DOOR.X,D.DOOR.Z,D.DOOR.W,D.DOOR.H,D.DOOR.C);
  for(let i=0;i<D.ARCH.X.length;i++)r(D.ARCH.X[i]-.8,D.ARCH.Z,1.6,2.3,lit?D.LIT:'#9ccbd8');r(Q.X,B[2],Q.W,Q.Z1-B[2],Q.C);r(Q.X-Q.RIM[0],Q.Z1,Q.W+2*Q.RIM[0],Q.RIM[1],Q.RIM_C);
  x.fillStyle=lit?D.LIT:Q.GLASS;x.beginPath();x.arc(sx+Q.PORT[0]*K,Y0-Q.PORT[1]*K,Q.PORT[2]*K,0,7);x.fill();x.strokeStyle=Q.PORT_C;x.lineWidth=.2*K;x.stroke();x.fillStyle='#6fa89c';x.beginPath();x.arc(sx+M.X*K,Y0-M.Z*K,M.R*K,Math.PI,0);x.fill()}
};
W.SCC=SCC;
})(typeof window!=='undefined'?window:globalThis);
