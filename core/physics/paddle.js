/* Drill Up – v7.24 C: oldalmaró lapát – tiszta geometria és sebességtényező (Node alatt is fut, UI/DOM nélkül). Adatok: data/paddle.js.
   Koordináták: x (m, jobbra +), y = mélység (m, lefelé +). A pálya a fúrt tengely sokszögvonala (P: [x0,y0,x1,y1,…], Lc: halmozott hossz).
   • húrhelyzet: az orr a pályán (s ívhossznál), a farok a pálya azon pontja mögötte, amely pontosan L távolságra van (húr), a test a kettő között egyenes;
   • a kimarandó pontok: a test körvonalának azon mintapontjai, amelyek a járaton (a tengely-szakaszok ±hw sávján) kívül esnek;
   • a kimart sáv: a pontok tengely-irányú (vízszintes / függőleges) szakaszokkal fedve, legfeljebb MAX_SEG darabban;
   • sebesség: k = clamp(lapát-határ / kőzetszilárdság, MIN_K, 1). Minden kimenet véges; hibás bemenetre semleges érték. */
(function(W){
'use strict';
const fin=Number.isFinite,cl=(v,a,b)=>v<a?a:v>b?b:v;
const VX={L:-1,R:1,U:0,D:0},VY={L:0,R:0,U:-1,D:1};
const PDLG={
 /* a pálya a tervezett lábakból ([irány, hossz]…): ext méter a kezdet előtt (az első láb irányával szemben) és a vég után. Visszaad: pontszám. */
 build(P,Lc,x0,y0,legs,ext){const cap=Math.min(P.length>>1,Lc.length);if(!legs||!legs.length||!fin(x0)||!fin(y0)||cap<4)return 0;
  let n=0;const d0=legs[0][0],dl=legs[legs.length-1][0];
  P[0]=x0-VX[d0]*ext;P[1]=y0-VY[d0]*ext;P[2]=x0;P[3]=y0;n=2;let x=x0,y=y0;
  for(let i=0;i<legs.length&&n<cap-1;i++){const l=+legs[i][1],d=legs[i][0];if(!(l>0)||VX[d]===undefined)continue;x+=VX[d]*l;y+=VY[d]*l;P[n*2]=x;P[n*2+1]=y;n++}
  P[n*2]=x+VX[dl]*ext;P[n*2+1]=y+VY[dl]*ext;n++;
  Lc[0]=0;for(let i=1;i<n;i++)Lc[i]=Lc[i-1]+Math.hypot(P[i*2]-P[i*2-2],P[i*2+1]-P[i*2-1]);return n},
 /* a pálya legközelebbi pontja: out[0] = ívhossz, out[1] = távolság */
 locate(P,Lc,n,x,y,out){let bs=0,bd=Infinity;for(let i=0;i+1<n;i++){const ax=P[i*2],ay=P[i*2+1],dx=P[i*2+2]-ax,dy=P[i*2+3]-ay,l2=dx*dx+dy*dy;
   const t=l2>1e-12?cl(((x-ax)*dx+(y-ay)*dy)/l2,0,1):0,qx=ax+dx*t,qy=ay+dy*t,d=Math.hypot(x-qx,y-qy);if(d<bd){bd=d;bs=Lc[i]+t*(Lc[i+1]-Lc[i])}}
  out[0]=bs;out[1]=bd;return out},
 /* pont az s ívhossznál (a végeken túl a végső irányban folytatva) */
 at(P,Lc,n,s,out){if(n<2){out[0]=P[0]||0;out[1]=P[1]||0;return out}let i=0;if(s<=0)i=0;else if(s>=Lc[n-1])i=n-2;else while(i<n-2&&Lc[i+1]<s)i++;
  const l=Math.max(1e-9,Lc[i+1]-Lc[i]),t=(s-Lc[i])/l;out[0]=P[i*2]+(P[i*2+2]-P[i*2])*t;out[1]=P[i*2+1]+(P[i*2+3]-P[i*2+1])*t;return out},
 /* a farok a húrhelyzetben: a pálya s mögötti pontja, amely L távolságra van az orrtól (nx, ny) – visszafelé az első metszés; ha nincs, a pálya elején túl folytatva */
 tail(P,Lc,n,s,nx,ny,L,out){let i=0;while(i<n-2&&Lc[i+1]<s)i++;
  for(let j=i;j>=0;j--){const bx=j===i?nx:P[j*2+2],by=j===i?ny:P[j*2+3],ax=P[j*2],ay=P[j*2+1];// a szakasz (a, b) – b az orr felőli vég
   if(Math.hypot(ax-nx,ay-ny)>=L){// metszés a szakaszon: |b + (a-b)t - n| = L, t ∈ [0,1]
    const dx=ax-bx,dy=ay-by,fx=bx-nx,fy=by-ny,A=dx*dx+dy*dy,B=2*(fx*dx+fy*dy),C=fx*fx+fy*fy-L*L,D=B*B-4*A*C;
    const t=A>1e-12&&D>=0?cl((-B+Math.sqrt(D))/(2*A),0,1):1;out[0]=bx+dx*t;out[1]=by+dy*t;return out}}
  // a pálya eleje is L-en belül van: egyenesen hátrafelé folytatva az első szakasz irányában
  const dx=P[0]-P[2],dy=P[1]-P[3],l=Math.hypot(dx,dy)||1,ux=dx/l,uy=dy/l,fx=P[0]-nx,fy=P[1]-ny,B=2*(fx*ux+fy*uy),C=fx*fx+fy*fy-L*L,D=B*B-4*C,t=D>=0?(-B+Math.sqrt(D))/2:0;
  out[0]=P[0]+ux*Math.max(0,t);out[1]=P[1]+uy*Math.max(0,t);return out},
 /* húrhelyzet: out = [orr x, orr y, farok x, farok y, irány x, irány y] */
 pose(P,Lc,n,s,L,out,tmp){PDLG.at(P,Lc,n,s,tmp);const nx=tmp[0],ny=tmp[1];PDLG.tail(P,Lc,n,s,nx,ny,L,tmp);const tx=tmp[0],ty=tmp[1],l=Math.hypot(nx-tx,ny-ty);
  out[0]=nx;out[1]=ny;out[2]=tx;out[3]=ty;if(l>1e-9){out[4]=(nx-tx)/l;out[5]=(ny-ty)/l}else{out[4]=1;out[5]=0}return out},
 /* (x, y) a tengely-szakaszok körüli hw sugarú sávban (kapszula: a rajz az ív apró lépcsőit korongokkal köti össze) van-e. seg: [x1,y1,x2,y2,…], m szakasz */
 inSeg(seg,m,x,y,hw){for(let i=0;i<m;i++){const o=i*4;if(PDLG.dseg(seg[o],seg[o+1],seg[o+2],seg[o+3],x,y)<=hw)return true}return false},
 dseg(a,b,c,d,x,y){const dx=c-a,dy=d-b,l2=dx*dx+dy*dy,t=l2>1e-12?cl(((x-a)*dx+(y-b)*dy)/l2,0,1):0;return Math.hypot(x-a-dx*t,y-b-dy*t)},
 /* a test körvonalának mintapontjai (orr, farok, irány alapján) – a cb(x, y) hívás minden pontra; a test a faroktól (−L) az orrpontig teljes szélességű, előtte a fúrófej kúpjának csúcsa (+head) */
 outline(o,L,hw2,head,N,Q){const nx=o[0],ny=o[1],hx=o[4],hy=o[5],px=-hy,py=hx;let k=0;
  for(let sd=-1;sd<=1;sd+=2)for(let i=0;i<=N;i++){const a=-L+L*i/N,b=sd*hw2;Q[k++]=nx+hx*a+px*b;Q[k++]=ny+hy*a+py*b}
  Q[k++]=nx+hx*head;Q[k++]=ny+hy*head;// a fúrófej kúpja: csak a csúcsa (a töve a test szélességén belül van)
  return k>>1},
 /* a kimarandó pontok: az orr s0 … s1 között STEP lépésekkel; a fedett terület a pálya szakaszai (+ ext) és a meglévő járat (seg). Visszaad: pontszám;
    R: [x, y, s_orr, (rendezési kulcs)] négyesek (az s_orr az a legkisebb orr-ívhossz, amelynél a pont kimarandó) */
 need(P,Lc,n,s0,s1,D,seg,m,R,maxR,tmp,o,Q){let k=0;const st=D.STEP_M,tol=D.TOL_M,hw=D.HW_M+tol;
  // a pálya tengely-szakaszai (az ext meghosszabbítások is)
  for(let s=s0;s<=s1+1e-9&&k<maxR;s+=st){PDLG.pose(P,Lc,n,s,D.L_M,o,tmp);const q=PDLG.outline(o,D.L_M,D.HALF_W_M,D.HEAD_M,D.EDGE_N,Q);
   for(let j=0;j<q&&k<maxR;j++){const x=Q[j*2],y=Q[j*2+1];if(PDLG.inPath(P,n,x,y,hw)||(m>0&&PDLG.inSeg(seg,m,x,y,hw)))continue;R[k*4]=x;R[k*4+1]=y;R[k*4+2]=s>s0+st?s-st:s0;R[k*4+3]=0;k++/* egy mintalépéssel korábban: a két minta között is fedve */}}
  return k},
 /* a pálya sokszögvonalának szakaszai körüli hw sugarú sávban */
 inPath(P,n,x,y,hw){for(let i=0;i+1<n;i++)if(PDLG.dseg(P[i*2],P[i*2+1],P[i*2+2],P[i*2+3],x,y)<=hw)return true;return false},
 /* a kimarandó pontok rendezése a pályára vetített helyük szerint (helyben, beszúrásos rendezés; tmp: 2 elemű) – a fedés térben halad */
 sortR(P,Lc,n,R,k,tmp){for(let i=0;i<k;i++){PDLG.locate(P,Lc,n,R[i*4],R[i*4+1],tmp);R[i*4+3]=tmp[0]}
  for(let i=1;i<k;i++){const a=R[i*4],b=R[i*4+1],c=R[i*4+2],d=R[i*4+3];let j=i-1;while(j>=0&&R[j*4+3]>d){R[j*4+4]=R[j*4];R[j*4+5]=R[j*4+1];R[j*4+6]=R[j*4+2];R[j*4+7]=R[j*4+3];j--}
   R[j*4+4]=a;R[j*4+5]=b;R[j*4+6]=c;R[j*4+7]=d}return k},
 /* a kimarandó pontok fedése tengely-irányú szakaszokkal (a pontok a pályára vetített helyük szerint sorban): mohó darabolás – egy darab
    addig bővül, amíg a befoglaló téglalapja egy 2·hw széles sávba fér. A szakasz vége nem kerekített (óvatos). out: [x1,y1,x2,y2,s_aktiv]…;
    visszaad: szakaszszám (ha maxS nem elég: −1) */
 cover(R,k,hw,out,maxS){if(!(k>0))return 0;const a=PDLG.greedy(R,k,hw,out,maxS,1);if(a>0&&a<=2)return a;
  // visszafelé is (a sáv két vége nem szimmetrikus): a kevesebb szakaszt adó irány marad
  const o2=PDLG.BUF.length>=maxS*5?PDLG.BUF:(PDLG.BUF=new Float64Array(maxS*5)),b=PDLG.greedy(R,k,hw,o2,maxS,-1);
  if(b>0&&(a<0||b<a)){for(let i=0;i<b*5;i++)out[i]=o2[i];return b}return a},
 BUF:new Float64Array(40),
 greedy(R,k,hw,out,maxS,dir){let m=0,c0=dir>0?0:k-1;const w=2*hw;
  while(dir>0?c0<k:c0>=0){let x0=R[c0*4],x1=x0,y0=R[c0*4+1],y1=y0,sa=R[c0*4+2],j=c0+dir;
   for(;dir>0?j<k:j>=0;j+=dir){const x=R[j*4],y=R[j*4+1],a=x<x0?x:x0,b=x>x1?x:x1,c=y<y0?y:y0,d=y>y1?y:y1;if(b-a>w&&d-c>w)break;x0=a;x1=b;y0=c;y1=d;if(R[j*4+2]<sa)sa=R[j*4+2]}
   if(m>=maxS)return-1;const o=m*5;
   if(x1-x0<=w&&(y1-y0>=x1-x0||y1-y0>w)){const cx=(x0+x1)/2;out[o]=cx;out[o+1]=y0;out[o+2]=cx;out[o+3]=y1}
   else{const cy=(y0+y1)/2;out[o]=x0;out[o+1]=cy;out[o+2]=x1;out[o+3]=cy}
   out[o+4]=sa;m++;c0=j}
  return m},
 /* sebességtényező: a lapát kőzethatára (MPa) és a kőzet szilárdsága (MPa) */
 k(lim,sig,minK){const mk=fin(minK)?cl(minK,0,1):.15;if(!(sig>0)||!fin(sig))return 1;if(!(lim>0)||!fin(lim))return mk;return cl(lim/sig,mk,1)},
 /* a túloldali hidraulika tolóereje (N): p (MPa) × dugattyúfelület */
 force(pMPa,d){if(!(pMPa>0)||!(d>0)||!fin(pMPa)||!fin(d))return 0;return pMPa*1e6*Math.PI*d*d/4}
};
W.PDLG=PDLG;
if(typeof module!=='undefined'&&module.exports)module.exports=PDLG;
})(typeof window!=='undefined'?window:globalThis);
