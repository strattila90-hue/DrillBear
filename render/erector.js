/* render/erector.js – v8.65: a gép önálló felállásának rajza (ERR): a talajon maradó hátsó lánctalp, a két láncsora közti fészekből kinyúló két teleszkópos munkahenger
   (a közelebbi láncsor és a gép oldala mögött), végül a lánctalp behúzása az aknájába. A lánctalp ugyanaz a rajz, mint menet közben (render/undercarriage.js UCR.bogie).
   A csapok helye a megrajzolt gépből jön (V.lw), a hengerek hossza a valódi távolság. Csak olvas (js/hyd.js HYD.seq); számok: data/erect.js. Képkockánként nincs foglalás. */
(function(W){
'use strict';
const D=W.ERECTDATA,E=W.ERC,TAU=Math.PI*2,SC=D.SC,cl=(v,a,b)=>v>a?(v<b?v:b):a,ss=u=>u*u*(3-2*u);
// a hengerek helye a képen: talp x, y; csap x, y; a hosszirány egy gép-métere x, y; a test rendszere: nulla pont, két tengely; m, tükrözés, láthatóság
const P0=new Float64Array(15),I0=D.IMG;
const px=(V,m)=>V.cx+(m-V.rx)*V.K;
const ERR={
 /* a lánctalp közepének távolsága a forgásponttól (gép-m) a terephez: amelynél a fekvő gépnél a cső elfér, állónál a rúd elér a csapig. Egyszer, induláskor */
 foot(x,sd){const H=W.HILL,m1=E.max(),k=Math.tan(D.SLOPE_MAX);let best=-D.BOG.A,bd=1e9;for(let f=-D.BOG.A+2;f>=D.FT_MIN;f-=.2){let g=H?(H.E(x-sd*f*SC)-H.E(x))/SC:0;g=cl(g,-k*f,k*f);
   const L1=Math.hypot(f+D.FOOT[0]-D.BOG.A-D.PIN[1],-D.PIN[0]-g-D.FOOT[1]),dl=Math.max(0,L1-m1)+Math.abs(f+D.BOG.A)*.02;if(dl<bd-1e-9){bd=dl;best=f}}return best},
 /* egy teleszkópos henger az (ax, ay) talpcsaptól a (bx, by) felső csapig; m: képpont / gép-m; dim: a hátrébb álló, sötétebb; f: 1 vagy −1 (tükrözött gép, hogy az olajcső mindig alul legyen).
    Renderelt darabok (data/bay.js): a fokozatok egymásban csúsznak, ezért a legvékonyabb rajzolódik először */
 cyl(x,ax,ay,bx,by,m,dim,f){const B=W.BAYI;if(!B||!B.ok())return;const dx=bx-ax,dy=by-ay,P=Math.hypot(dx,dy);if(!(P>1)||!(m>0))return;const l0=P/m/I0.K,k=Math.min(1,l0/I0.LMIN)*I0.K,l=l0*I0.K/k,c=dx/P*m,n=dy/P*m;
  x.save();x.transform(c*k,n*k,-n*f*k,c*f*k,ax,ay);ERR.rod(x,'rod2',l-I0.EYE2,I0.W2,dim);let s=I0.B;for(let i=0;i<D.STAGES-1;i++)s+=E.stage(l0*I0.K,i)/I0.K;
  for(let i=D.STAGES-2;i>=0;i--){ERR.rod(x,'rod1',Math.min(s,l-I0.NECK)-I0.ROD1,I0.W[i],dim);s-=E.stage(l0*I0.K,i)/I0.K}B.put(x,'cyl',0,0,1,dim);x.restore()},
 rod(x,n,X,w,dim){x.save();x.transform(1,0,0,w,X,0);BAYI.put(x,n,0,0,1,dim);x.restore()},
 /* a fészekben: a túlsó láncsor után, a közelebbi előtt rajzolódik (UCR.bogie hívja). Az akna teteje fölé nem lóghat: ott a gép oldala takarja */
 nest(x){const p=P0,m=p[12],f=p[13],I=W.BAYI;if(!(p[14]>0)||!I||!I.ok())return;x.save();x.globalAlpha*=p[14];x.beginPath();for(let i=0;i<4;i++){const a=i===1||i===2?30:-30,b=i<2?D.MOUTH:40,X=p[6]+p[8]*a+p[10]*b,Y=p[7]+p[9]*a+p[11]*b;if(i)x.lineTo(X,Y);else x.moveTo(X,Y)}x.closePath();x.clip();
  const q=D.FAR,dx=p[4]*q[0]+p[10]*q[1],dy=p[5]*q[0]+p[11]*q[1];x.save();x.transform(p[8],p[9],p[10],p[11],p[2],p[3]);I.put(x,'brk',0,0,I0.LUG,1);x.restore();ERR.cyl(x,p[0]+dx,p[1]+dy,p[2]+dx,p[3]+dy,m,1,f);ERR.cyl(x,p[0],p[1],p[2],p[3],m,0,f);x.restore()},
 // a talaj (a bázison a sín teteje) magassága a képen
 gy(V,X){const y=HYD.gy(V,X);if(!W.HILL||!HILL.V)return y;const m=V.rx+(X-V.cx)/V.K,d=HILL.V(m)-HILL.E(m);return Number.isFinite(d)?y-d*V.K:y},
 m:{a:1,b:0,c:0,d:1,e:0,f:0},o:new Float64Array(3),
 front(V){const q=W.HYD&&HYD.seq;if(!q||!V.lw||!(V.K>0))return;const x=V.x,lw=V.lw,K=V.K,B=D.BOG,u=E.bay(q.p,q.dir),g=Math.min(1,(q.dir<0?1-q.p:q.p)/D.PH.LEG),L=W.TBM&&Number.isFinite(TBM.L)?TBM.L:0;
  if(!(q.ft>0))q.ft=ERR.foot(+S.x,q.sd);
  // a test rendszere a képen: nulla pont, két tengely
  let p=lw(0,0);const ox=p[0],oy=p[1];p=lw(1,0);const ix=p[0]-ox,iy=p[1]-oy;p=lw(0,1);const jx=p[0]-ox,jy=p[1]-oy,det=ix*jy-iy*jx,m=Math.hypot(ix,iy);if(!(m>1e-6)||!(Math.abs(det)>1e-6))return;
  // a talajon álló lánctalp helye, dőlése; lejtőn az oldás alatt gurul a kiszámolt helyre
  const X0=px(V,+S.x),bk=-q.sd,t=q.dir<0?1:Math.min(1,q.p/(D.PH.LEG+D.PH.CLAMP)),X1=X0+bk*(-B.A+(q.ft+B.A)*t)*m,hw=2.2*m,ya=ERR.gy(V,X1-hw),yb=ERR.gy(V,X1+hw),rt=HYD.frameRot(ya,yb,2*hw,D.SLOPE_MAX),Y1=(ya+yb)/2-B.R*m*Math.cos(rt);
  // ugyanez a test rendszerében, onnan húzódik be az aknába
  const gx=X1-ox,gy=Y1-oy;E.bog(u,(gx*jy-gy*jx)/det,(ix*gy-iy*gx)/det+L,ERR.o);const a=ERR.o[0],b=ERR.o[1]-L,X=ox+ix*a+jx*b,Y=oy+iy*a+jy*b;
  const s=det<0?-1:1,h1=Math.atan2(iy,ix);let d=(s<0?Math.PI+rt:rt)-h1;d-=Math.round(d/(2*Math.PI))*2*Math.PI;const w=h1+d*ERR.o[2],c=Math.cos(w)*m,n=Math.sin(w)*m,M=ERR.m;
  // a hengerek talpa a két láncsor közti kereszttartón, a felső csap az aknában
  const hy=B.R-D.FOOT[1],hx=D.FOOT[0]-B.A;p=lw(D.PIN[0],D.PIN[1]-L);P0[0]=X+c*hx-n*s*hy;P0[1]=Y+n*hx+c*s*hy;P0[2]=p[0];P0[3]=p[1];P0[4]=c;P0[5]=n;P0[6]=ox-jx*L;P0[7]=oy-jy*L;P0[8]=ix;P0[9]=iy;P0[10]=jx;P0[11]=jy;P0[12]=m;P0[13]=-s;P0[14]=g;
  x.save();
  // a lánctalp: a gép-méterek mátrixa úgy, hogy az (A, CY) pont (X, Y)-ba kerüljön
  const f=x.getTransform?x.getTransform():null,dk=f?f.a:1,e0=f?f.e:0,f0=f?f.f:0;M.a=c*dk;M.b=n*dk;M.c=-n*s*dk;M.d=c*s*dk;M.e=(X-c*B.A+n*s*B.CY)*dk+e0;M.f=(Y-n*B.A-c*s*B.CY)*dk+f0;
  if(W.UCR&&UCR.bogie)UCR.bogie(x,M,ERR.nest);x.restore()}
};
W.ERR=ERR;
if(W.on){on('world.front',V=>{try{ERR.front(V)}catch(e){if(W.DBG)DBG.err='erector: '+(e.message||e)}})}
})(typeof window!=='undefined'?window:globalThis);
