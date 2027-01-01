/* render/erector.js – v8.67: a gép önálló felállásának rajza (ERR): a talajon maradó hátsó lánctalp, a két láncsora közti fészekből kinyúló két teleszkópos munkahengerrel.
   v8.72 (tulajdonosi döntés): emelés közben a lánctalp a gép alá gurul, a végén a hengerekhez hajlik, végig a két henger húzza föl, és bicskaként csukódik a kivilágított aknájába; utána az ajtó zár, a jelzőlámpa zöld.
   A lánctalp ugyanaz a rajz, mint menet közben (render/undercarriage.js UCR.bogie); csak az látszik belőle, ami a testen kívül vagy az akna nyílásában van.
   A csapok helye a megrajzolt gépből jön (V.lw), a hengerek hossza a valódi távolság. Csak olvas (js/hyd.js HYD.seq); számok: data/erect.js, az út: core/physics/erect.js. Képkockánként nincs foglalás. */
(function(W){
'use strict';
const D=W.ERECTDATA,E=W.ERC,TAU=Math.PI*2,SC=D.SC,cl=(v,a,b)=>v>a?(v<b?v:b):a,ss=u=>u*u*(3-2*u);
// a hengerek helye a képen: talp x, y; csap x, y; a hosszirány egy gép-métere x, y; a test rendszere: nulla pont, két tengely; m, tükrözés, láthatóság
const P0=new Float64Array(15),I0=D.IMG;
// a hengerek talpcsapja a lánctalp közepétől; a kivágás sarkai: a has vonala, benne az akna nyílása
const HX=D.FOOT[0]-D.BOG.A,HY=D.BOG.R-D.FOOT[1],UB=W.UCDATA,BY=UB.U[0].bay,CL=new Float64Array([-60,UB.BELLY,BY[0],UB.BELLY,BY[0],UB.BAY_Y,BY[1],UB.BAY_Y,BY[1],UB.BELLY,60,UB.BELLY,60,60,-60,60]);
const px=(V,m)=>V.cx+(m-V.rx)*V.K;
const ERR={
 /* a lánctalp közepének távolsága az álló gép forgáspontjától (gép-m) a terephez: ahol a teljesen kitolt henger még eléri a felső csapot. Egyszer, induláskor */
 foot(x,sd){const H=W.HILL,m1=E.max(),k=Math.tan(D.SLOPE_MAX),f1=D.NEAR+HX;let best=f1,bd=1e9;for(let f=f1;f>=D.FT_MIN;f-=.1){let g=H?(H.E(x-sd*f*SC)-H.E(x))/SC:0;g=cl(g,-k*f,k*f);
   const L1=Math.hypot(f-HX-D.PIN[1],-D.PIN[0]-g-D.FOOT[1]),dl=Math.max(0,L1-m1);if(dl<bd-1e-9){bd=dl;best=f}}return best},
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
 m:{a:1,b:0,c:0,d:1,e:0,f:0},o:new Float64Array(3),/* a lánctalp rajzának fél hossza és fél magassága a távolabbi láncsorral együtt (data/undercarriage.js D3) */hl:(UB.U[0].xf-UB.U[0].xr)/2+D.BOG.R+(UB.D3.FAR+UB.D3.W)*UB.D3.KX,hh:D.BOG.R+(UB.D3.FAR+UB.D3.W)*UB.D3.KY,
 /* a képernyő átvált a test gép-métereire: a nulla pont és a két tengely a P0-ból */
 body(x){const p=P0;x.transform(p[8],p[9],p[10],p[11],p[6],p[7])},
 // ahol a lánctalp és a hengerek látszanak: a test alatt és az akna nyílásában (CL: a kivágás sarkai a test rendszerében)
 clip(x){const p=P0;x.beginPath();for(let i=0;i<CL.length;i+=2){const a=CL[i],b=CL[i+1],X=p[6]+p[8]*a+p[10]*b,Y=p[7]+p[9]*a+p[11]*b;if(i)x.lineTo(X,Y);else x.moveTo(X,Y)}x.closePath();x.clip()},
 // jelzőlámpa a testen: mozgás közben villogó borostyán, bezárt ajtónál zöld
 lamp(x,n,k){const I=W.BAYI;if(!I||!I.ok()||!(k>0))return;const a=x.globalAlpha;x.globalAlpha=a*k;I.put(x,n,D.LAMP.X,D.LAMP.Y,1);x.globalAlpha=a},
 // a test rendszere a képen; L: a test emelése. Hamis, ha nem használható
 frame(V){const lw=V.lw,L=W.TBM&&Number.isFinite(TBM.L)?TBM.L:0,p=P0;let q=lw(0,0);const ox=q[0],oy=q[1];q=lw(1,0);const ix=q[0]-ox,iy=q[1]-oy;q=lw(0,1);const jx=q[0]-ox,jy=q[1]-oy,det=ix*jy-iy*jx;if(!(Math.hypot(ix,iy)>1e-6)||!(Math.abs(det)>1e-6))return 0;
  p[6]=ox-jx*L;p[7]=oy-jy*L;p[8]=ix;p[9]=iy;p[10]=jx;p[11]=jy;return det},
 front(V){if(!V.lw||!(V.K>0))return;const q=W.HYD&&HYD.seq,x=V.x,p=P0;if(!q){const k=W.HYD&&HYD.okT>0?(Date.now()-HYD.okT)/1e3/D.LAMP.GREEN_S:1;if(k>=0&&k<1&&ERR.frame(V)){x.save();ERR.body(x);ERR.lamp(x,'lamg',Math.min(1,(1-k)*4));x.restore()}return}
  const det=ERR.frame(V);if(!det)return;const K=V.K,B=D.BOG,u=E.bay(q.p,q.dir),g=Math.min(1,(q.dir<0?1-q.p:q.p)/D.PH.LEG),m=Math.hypot(p[8],p[9]),s=det<0?-1:1;if(!(q.ft>0))q.ft=ERR.foot(+S.x,q.sd);
  // a talajon álló lánctalp közepe és dőlése: a gép szögével együtt gurul a fekvő gép alatti helyéről az álló gép mellé
  const f=-B.A+(q.ft+B.A)*E.roll(Math.abs(HYD.ang())),X1=px(V,+S.x)-q.sd*f*m,hw=2.2*m,ya=ERR.gy(V,X1-hw),yb=ERR.gy(V,X1+hw),rt=HYD.frameRot(ya,yb,2*hw,D.SLOPE_MAX),Y1=(ya+yb)/2-B.R*m*Math.cos(rt);
  // ugyanez a test rendszerében (a hengerek talpcsapja és a lánctalp szöge), onnan húzódik be
  const w0=s<0?Math.PI+rt:rt,h1=Math.atan2(p[9],p[8]),c0=Math.cos(w0)*m,n0=Math.sin(w0)*m,gx=X1+c0*HX-n0*s*HY-p[6],gy=Y1+n0*HX+c0*s*HY-p[7];let d=w0-h1;d-=Math.round(d/TAU)*TAU;
  E.bog(u,(gx*p[11]-gy*p[10])/det,(p[8]*gy-p[9]*gx)/det,s*d,ERR.o);const o=ERR.o,w=h1+s*o[2],c=Math.cos(w)*m,n=Math.sin(w)*m,X=p[6]+p[8]*o[0]+p[10]*o[1],Y=p[7]+p[9]*o[0]+p[11]*o[1],M=ERR.m;
  p[0]=X;p[1]=Y;p[2]=p[6]+p[8]*D.PIN[0]+p[10]*D.PIN[1];p[3]=p[7]+p[9]*D.PIN[0]+p[11]*D.PIN[1];p[4]=c;p[5]=n;p[12]=m;p[13]=-s;p[14]=g;
  const R=W.UCR,U=W.UCDATA,b0=U.U[0].bay,bw=b0[1]-b0[0],I=W.BAYI;if(!R||!R.ok())return;
  // a kivilágított akna
  if(I&&I.ok()&&u<1){x.save();ERR.body(x);x.globalAlpha*=g;I.put(x,'akna',b0[0],U.BELLY,1);x.restore()}
  // a lánctalp: a gép-méterek mátrixa úgy, hogy a talpcsap (X, Y)-ba kerüljön
  x.save();if(!E.free(o,b0[0],b0[1],U.BELLY,ERR.hl,ERR.hh))ERR.clip(x);/* a kivágás drága: csak ha a lánctalp a testhez ér */const t=x.getTransform?x.getTransform():null,dk=t?t.a:1,e0=t?t.e:0,f0=t?t.f:0,fa=D.FOOT[0],fb=B.CY+HY;M.a=c*dk;M.b=n*dk;M.c=-n*s*dk;M.d=c*s*dk;M.e=(X-c*fa+n*s*fb)*dk+e0;M.f=(Y-n*fa-c*s*fb)*dk+f0;R.bogie(x,M,ERR.nest);x.restore();
  // az akna ajtaja és kerete a lánctalp előtt; a jelzőlámpa
  x.save();ERR.body(x);const du=E.door(u),H=U.BELLY-U.BAY_Y;if(du>U.OPEN_A)R.door(x,0,b0[0],bw,H,du);R.rim(x,b0[0],bw,H);ERR.lamp(x,'lamb',g*(.35+.65*ss(Math.abs(Date.now()/D.LAMP.BLINK_MS%2-1))));x.restore()}
};
W.ERR=ERR;
if(W.on){on('world.front',V=>{try{ERR.front(V)}catch(e){if(W.DBG)DBG.err='erector: '+(e.message||e)}})}
})(typeof window!=='undefined'?window:globalThis);
