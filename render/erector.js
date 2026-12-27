/* render/erector.js – v7.95: a hidraulikus felállító rajza (ERR): talpkeret kitámasztókkal, a gépet a fúrófej mögött átfogó bölcső a csúszó
   csapágykocsin, két külön teleszkópos munkahenger (az egyik a gép előtt, a másik mögötte), tápegység valódi nyomást mutató órával.
   A csapok helye a megrajzolt gépből jön (V.lw), a hengerek hossza a valódi távolság: a rúd sosem hosszabb, mint amennyire kitolható.
   Csak olvas (js/hyd.js HYD.seq). Számok: data/erect.js. Képkockánként nincs foglalás. */
(function(W){
'use strict';
const D=W.ERECTDATA,E=W.ERC,TAU=Math.PI*2,SC=D.SC,cl=(v,a,b)=>v>a?(v<b?v:b):a,ss=u=>u*u*(3-2*u);
const C={BLK:'#14171a',LO:'#262b31',MD:'#3f4750',ST:'#59636e',HI:'#8c97a2',Y:'#e2a92a',BR:'#a8662c',BRH:'#d99a55',CH:'#dfe4ea',CHD:'#8e979f',RED:'#c8321f'};
// a túloldali henger két vége a világban (x, magasság-y képpont nélkül: mélység m), 1 ha érvényes, és a kitolt állapot
const far=new Float64Array(6);
const px=(V,m)=>V.cx+(m-V.rx)*V.K;
const line=(x,a,b,c,d,w,s)=>{x.strokeStyle=s;x.lineWidth=w;x.beginPath();x.moveTo(a,b);x.lineTo(c,d);x.stroke()};
const pinD=(x,a,b,r)=>{x.fillStyle=C.BLK;x.beginPath();x.arc(a,b,r,0,TAU);x.fill();x.fillStyle=C.BRH;x.beginPath();x.arc(a,b,r*.72,0,TAU);x.fill();x.fillStyle=C.BLK;x.beginPath();x.arc(a,b,r*.3,0,TAU);x.fill()};
const ERR={
 /* a hengertalp távolsága a forgásponttól (gép-m) a terephez: amelynél a fekvő gépnél a cső elfér, állónál a rúd elér a csapig. Egyszer, induláskor */
 foot(x,sd){const H=W.HILL,m1=E.max(),k=Math.tan(D.SLOPE_MAX);let best=-D.FOOT[0],bd=1e9;for(let f=-D.FOOT[0]+2;f>=4;f-=.25){let g=H?(H.E(x-sd*f*SC)-H.E(x))/SC:0;g=cl(g,-k*f,k*f);
   const L1=Math.hypot(f-D.PIN[1]*-1,-D.PIN[0]-g-D.FOOT[1]),dl=Math.max(0,L1-m1)+Math.abs(f+D.FOOT[0])*.02;if(dl<bd-1e-9){bd=dl;best=f}}return best},
 // egy teleszkópos henger a (ax, ay) talpcsaptól a (bx, by) felső csapig; m: képpont / gép-m; dim: a túloldali sötétebb
 cyl(x,ax,ay,bx,by,m,dim){const dx=bx-ax,dy=by-ay,Lp=Math.hypot(dx,dy)||1,ux=dx/Lp,uy=dy/Lp,nx=-uy,ny=ux,L=Lp/m,b=Math.min(D.BARREL,L)*m;x.lineCap='butt';
  let a=b;for(let i=0;i<D.STAGES;i++){const s=E.stage(L,i)*m;if(!(s>.5))break;const e=i===D.STAGES-1?Lp:Math.min(Lp,a+s),w=(.5-.15*i)*m;line(x,ax+ux*(a-2),ay+uy*(a-2),ax+ux*e,ay+uy*e,w+2,C.BLK);line(x,ax+ux*(a-2),ay+uy*(a-2),ax+ux*e,ay+uy*e,w,dim?C.CHD:C.CH);
   line(x,ax+ux*a+nx*w*.26,ay+uy*a+ny*w*.26,ax+ux*e+nx*w*.26,ay+uy*e+ny*w*.26,w*.2,dim?C.ST:C.CHD);if(e<Lp-1)line(x,ax+ux*(e-.16*m),ay+uy*(e-.16*m),ax+ux*(e+.1*m),ay+uy*(e+.1*m),w+.14*m,dim?C.MD:C.BR);a=e}
  line(x,ax,ay,ax+ux*b,ay+uy*b,.86*m,C.BLK);line(x,ax,ay,ax+ux*b,ay+uy*b,.72*m,dim?C.MD:C.ST);line(x,ax+nx*.18*m,ay+ny*.18*m,ax+ux*b+nx*.18*m,ay+uy*b+ny*.18*m,.12*m,dim?C.LO:C.MD);line(x,ax-nx*.2*m,ay-ny*.2*m,ax+ux*b-nx*.2*m,ay+uy*b-ny*.2*m,.1*m,dim?C.ST:C.HI);
  for(let i=0;i<3;i++){const q=(i===0?.1:i===1?.52:.95)*b;line(x,ax+ux*(q-.12*m),ay+uy*(q-.12*m),ax+ux*(q+.12*m),ay+uy*(q+.12*m),.94*m,C.BLK);line(x,ax+ux*(q-.08*m),ay+uy*(q-.08*m),ax+ux*(q+.08*m),ay+uy*(q+.08*m),.86*m,i===2?C.Y:dim?C.LO:C.BR)}
  pinD(x,ax,ay,.36*m);pinD(x,bx,by,.34*m)},
 // a gép mögött: a túloldali henger (az előző képkocka csapjaival)
 back(V){if(!W.HYD||!HYD.seq){far[4]=0;return}if(!far[4]||!(V.K>0))return;const K=V.K;V.x.save();ERR.cyl(V.x,px(V,far[0]),V.cy+(far[1]-V.ry)*K,px(V,far[2]),V.cy+(far[3]-V.ry)*K,far[5]*K,1);V.x.restore()},
 front(V){const q=W.HYD&&HYD.seq;if(!q||!V.lw||!(V.K>0))return;const x=V.x,lw=V.lw,K=V.K,m=SC*K,bk=-q.sd,u=ss(E.legs(q.p)),g=ss(E.clamp(q.p));if(!(u>.02))return;
  if(!(q.ft>0))q.ft=ERR.foot(+S.x,q.sd);
  const X0=px(V,+S.x),Y0=HYD.gy(V,X0),fx=X0+bk*q.ft*m,ex=X0+bk*(q.ft+2.7)*m,rot=HYD.frameRot(Y0,HYD.gy(V,fx),fx-X0,D.SLOPE_MAX),c=Math.cos(rot),s=Math.sin(rot);
  // a felső csapok és a bölcső a megrajzolt gépen (képernyő)
  let p=lw(D.PIN[0],D.PIN[1]);const bx=p[0],by=p[1];p=lw(D.PIN[0]-D.FAR_DX,D.PIN[1]-.3);const qx=p[0],qy=p[1];p=lw(D.CLAMP_A,0);const tx=p[0],ty=p[1];
  // a talpcsapok a dőlt kereten
  const h0=D.FOOT[1]*m,ax=X0+(fx-X0)*c+s*h0,ay=Y0+(fx-X0)*s-h0*c,sx=bk*D.FAR_DX*m,a2=ax+sx*c,b2=ay+sx*s;
  // a henger vége: letámasztáskor a kereten fekszik, a bölcső zárásakor áll rá a csapra
  const rx=-bk*D.BARREL*m*c,ry=-bk*D.BARREL*m*s,e1x=ax+rx+(bx-ax-rx)*g,e1y=ay+ry+(by-ay-ry)*g,e2x=a2+rx+(qx-a2-rx)*g,e2y=b2+ry+(qy-b2-ry)*g;
  far[0]=V.rx+(a2-V.cx)/K;far[1]=V.ry+(b2-V.cy)/K;far[2]=V.rx+(e2x-V.cx)/K;far[3]=V.ry+(e2y-V.cy)/K;far[4]=u>.98?1:0;far[5]=SC;
  x.save();x.lineJoin='round';
  // ---- talpkeret (a lejtővel együtt dől), a gép orrától hátrafelé tolódik ki ----
  x.save();x.translate(X0,Y0);x.rotate(rot);const f0=-bk*1.1*m,f1=f0+(ex-X0-f0)*u,l=Math.min(f0,f1),w=Math.abs(f1-f0),t=.34*m;
  x.fillStyle=C.BLK;x.fillRect(l-1,-t-1,w+2,t+1);x.fillStyle=C.MD;x.fillRect(l,-t,w,t-1);x.fillStyle=C.HI;x.fillRect(l,-t,w,Math.max(1,.07*m));x.fillStyle=C.LO;x.fillRect(l,-.09*m,w,.09*m);
  x.fillStyle=C.BLK;for(let a=l+.5*m;a<l+w-.2*m;a+=.9*m)x.fillRect(a,-t+.1*m,.07*m,t-.18*m);
  // kitámasztó talpak a keret két végén
  for(let i=0;i<2;i++){const a=i?f1-bk*.4*m:f0+bk*.3*m,d=(1-u)*.9*m;x.fillStyle=C.BLK;x.fillRect(a-.32*m,-1.25*m,.64*m,1.05*m);x.fillStyle=C.Y;x.fillRect(a-.25*m,-1.18*m,.5*m,.9*m);x.fillStyle=C.BLK;x.fillRect(a-.25*m,-.8*m,.5*m,.14*m);x.fillStyle=C.CH;x.fillRect(a-.11*m,-.3*m-d,.22*m,.22*m);x.fillStyle=C.BLK;x.fillRect(a-.62*m,-.17*m-d,1.24*m,.17*m);x.fillStyle=C.HI;x.fillRect(a-.58*m,-.15*m-d,1.16*m,.05*m)}
  // tápegység a keret hátsó végén: tartály, hűtőrács, nyomásmérő
  if(u>.6){x.globalAlpha=cl((u-.6)*3,0,1);const a=f1-bk*2.6*m,o=bk>0?a:a-1.8*m;x.fillStyle=C.BLK;x.fillRect(o-1,-1.72*m,1.8*m+2,1.4*m);x.fillStyle=C.ST;x.fillRect(o,-1.66*m,1.8*m,1.3*m);x.fillStyle=C.HI;x.fillRect(o,-1.66*m,1.8*m,.09*m);x.fillStyle=C.BLK;for(let i=0;i<4;i++)x.fillRect(o+.12*m,(-1.42+i*.22)*m,.62*m,.11*m);
   const gx=o+1.27*m,gy=-1.02*m,r=.4*m,pr=cl(HYD.press()/D.P_MAX,0,1),an=Math.PI*(.75+1.5*pr);x.fillStyle=C.BLK;x.beginPath();x.arc(gx,gy,r*1.16,0,TAU);x.fill();x.fillStyle=C.BRH;x.beginPath();x.arc(gx,gy,r*1.05,0,TAU);x.fill();x.fillStyle='#f3ead2';x.beginPath();x.arc(gx,gy,r*.86,0,TAU);x.fill();
   x.strokeStyle=C.RED;x.lineWidth=.1*m;x.beginPath();x.arc(gx,gy,r*.68,Math.PI*1.95,Math.PI*2.25);x.stroke();x.strokeStyle=C.BLK;x.lineWidth=Math.max(1,.07*m);x.beginPath();x.moveTo(gx,gy);x.lineTo(gx+Math.cos(an)*r*.74,gy+Math.sin(an)*r*.74);x.stroke();
   // tömlő a tápegységtől a henger talpáig
   const hx=fx-X0+bk*.1*m,mx=bk>0?o:o+1.8*m;x.strokeStyle=C.BLK;x.lineWidth=.15*m;x.beginPath();x.moveTo(mx,-.8*m);x.bezierCurveTo(mx-bk*.7*m,-1.5*m,hx+bk*.5*m,-1.3*m,hx,-.7*m);x.stroke();x.globalAlpha=1}
  x.restore();
  // ---- csapágykocsi: a kereten csúszik, a bölcső csapja benne fordul ----
  const by0=Y0+(tx-X0)*Math.tan(rot)-t/c;if(u>.5){const k=cl((u-.5)*2,0,1),yt=by0+(ty-by0)*k;x.fillStyle=C.BLK;x.beginPath();x.moveTo(tx-1.15*m,by0+1);x.lineTo(tx-.42*m,yt);x.lineTo(tx+.42*m,yt);x.lineTo(tx+1.15*m,by0+1);x.fill();x.fillStyle=C.MD;x.beginPath();x.moveTo(tx-.98*m,by0-1);x.lineTo(tx-.32*m,yt+1);x.lineTo(tx+.32*m,yt+1);x.lineTo(tx+.98*m,by0-1);x.fill();
   line(x,tx-.7*m,by0-1,tx-.12*m,yt,.09*m,C.HI);x.fillStyle=C.Y;x.fillRect(tx-1.15*m,by0-.2*m,2.3*m,.2*m);x.fillStyle=C.BLK;for(let i=0;i<4;i++)x.fillRect(tx+(-1+i*.6)*m,by0-.2*m,.26*m,.2*m)}
  // ---- bölcső: két pofa zárul a géptestre a fúrófej mögött ----
  if(u>.5){const op=(1-g)*1.3,w2=.42;for(let sg=-1;sg<=1;sg+=2){for(let i=0;i<2;i++){const e=i?0:.1,b0=sg*(op+.05),b1=sg*(2.12+op+e),a0=D.CLAMP_A-w2-e,a1=D.CLAMP_A+w2+e;x.fillStyle=i?C.ST:C.BLK;x.globalAlpha=cl(g*2+.2,0,1);x.beginPath();p=lw(a0,b0);x.moveTo(p[0],p[1]);p=lw(a1,b0);x.lineTo(p[0],p[1]);p=lw(a1,b1);x.lineTo(p[0],p[1]);p=lw(a0,b1);x.lineTo(p[0],p[1]);x.fill()}
    x.fillStyle=C.Y;x.beginPath();p=lw(D.CLAMP_A-w2,sg*(1.75+op));x.moveTo(p[0],p[1]);p=lw(D.CLAMP_A+w2,sg*(1.75+op));x.lineTo(p[0],p[1]);p=lw(D.CLAMP_A+w2,sg*(2.05+op));x.lineTo(p[0],p[1]);p=lw(D.CLAMP_A-w2,sg*(2.05+op));x.lineTo(p[0],p[1]);x.fill();
    for(let i=0;i<3;i++){p=lw(D.CLAMP_A,sg*(.75+i*.38+op));x.fillStyle=C.BLK;x.beginPath();x.arc(p[0],p[1],.1*m,0,TAU);x.fill()}}x.globalAlpha=1;pinD(x,tx,ty,.5*m)}
  // ---- a közelebbi munkahenger, nyereg a gép vázán ----
  if(u>.98)ERR.cyl(x,ax,ay,e1x,e1y,m,0);
  x.restore()}
};
W.ERR=ERR;
if(W.on){on('world.back',V=>{try{ERR.back(V)}catch(e){if(W.DBG)DBG.err='erector: '+(e.message||e)}});on('world.front',V=>{try{ERR.front(V)}catch(e){if(W.DBG)DBG.err='erector2: '+(e.message||e)}})}
})(typeof window!=='undefined'?window:globalThis);
