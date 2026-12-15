/* Drill Up – v6.10 Dioráma: kőtömbös rétegek. A föld alatti rétegek (index.html LY) a makett vágott falán repedezett
   kőtömbökként látszanak: hullámos rétegsíkok (padok), ferde, megtört függőleges ízületek (néha két tömb összenő),
   a tömbök teteje világos, alja és jobb éle árnyékos, tónusuk kissé eltér. Nincs szabályos tégla- vagy négyzetrács:
   a padvastagság, a tömbszélesség, az ízület dőlése és a perem hullámzása a világhoz rögzített hash-ből jön.
   Kőzetenként: üledék – lapos, lágy rögök; üledékes kőzet – vékony padok; gránit – nagy tömbök; bazalt – oszlopok;
   a talajban és a köpenyben nincs tömb. Csak Dioráma módban; képkockánként nincs foglalás. Adatok: THEMEDATA.HROCK. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('hd2drock');
const D=()=>W.THEMEDATA&&W.THEMEDATA.HROCK;
const h1=n=>{const s=Math.sin(n*12.9898+78.233)*43758.5453;return s-Math.floor(s)};
let C=null,L=0;// a rétegkonfiguráció és az index a segédfüggvényeknek (nem closure)
// a pad (n) felső síkjának mélysége (m) adott világ-x-nél (m)
function bnd(n,mx){const P=C[0];return n*P+(h1(n*7.13+L*3.1)-.5)*C[6]*P+C[5]*(Math.sin(mx*.31+n*1.7)+.5*Math.sin(mx*1.13+n*2.9))}
// az ízület világ-x-e (m) a pad tetején (u=0) és alján (u=1)
function jnt(n,k,u){const Wm=(C[1]+C[2])*.5;return k*Wm+n*Wm*.43+(h1(k*3.31+n*17.1+L)-.5)*(C[2]-C[1])+u*C[4]*(h1(k*5.7+n*1.9+L)-.5)*C[0]}
const H={
 cfg(li){const t=D();return t&&li>=0&&li<t.L.length?t.L[li]:null},
 // x: kontextus, li: réteg, a..b: a réteg látható sávja (px), w: szélesség, cx/cy/rx/ry: kamera, K: px/m
 draw(x,li,a,b,w,cx,rx,ry,K,cy){const t=D(),c=H.cfg(li);if(!t||!c||!(b-a>2)||!(K>0)||!Number.isFinite(K)||!Number.isFinite(rx)||!Number.isFinite(ry)||!Number.isFinite(cy)||!Number.isFinite(cx))return;
  C=c;L=li;const P=c[0],ct=c[3],q=W.Gov?Gov.q:2,m0=ry+(a-cy)/K,m1=ry+(b-cy)/K,n0=Math.floor(m0/P)-1,n1=Math.ceil(m1/P)+1;if(n1-n0>t.MAXR)return;
  const xl=rx+(0-cx)/K-c[2],xr=rx+(w-cx)/K+c[2],Wm=(c[1]+c[2])*.5,ga=x.globalAlpha,lw=x.lineWidth;
  for(let n=n0;n<n1;n++){const k0=Math.floor((xl-n*Wm*.43)/Wm)-1,k1=Math.ceil((xr-n*Wm*.43)/Wm)+1;if(k1-k0>t.MAXB)continue;
   let pT=jnt(n,k0,0),pB=jnt(n,k0,1);
   for(let k=k0+1;k<=k1;k++){if(h1(k*5.13+n*2.71+L*9)<t.MERGE&&k<k1)continue;// összenőtt tömbök: kimarad az ízület
    const qT=jnt(n,k,0),qB=jnt(n,k,1),mT=(pT+qT)*.5,mB=(pB+qB)*.5;
    const X1=cx+(pT-rx)*K,X2=cx+(mT-rx)*K,X3=cx+(qT-rx)*K,X4=cx+(qB-rx)*K,X5=cx+(mB-rx)*K,X6=cx+(pB-rx)*K;
    const Y1=cy+(bnd(n,pT)-ry)*K,Y2=cy+(bnd(n,mT)-ry)*K,Y3=cy+(bnd(n,qT)-ry)*K,Y4=cy+(bnd(n+1,qB)-ry)*K,Y5=cy+(bnd(n+1,mB)-ry)*K,Y6=cy+(bnd(n+1,pB)-ry)*K;
    pT=qT;pB=qB;if(Math.max(Y1,Y3)>b+4&&Math.min(Y4,Y6)>b+4)continue;if(Math.max(Y4,Y6)<a-4)continue;if(X3<-8||X1>w+8)continue;
    const tn=h1(k*7.7+n*3.3+L*5)-.5,kx=(h1(k*2.9+n*6.1)-.5)*t.KINK*K,ky=(Y3+Y4)*.5;
    if(q>=1){x.globalAlpha=Math.abs(tn)*2*t.TINT*ct;x.fillStyle=tn>0?t.LITE:t.DARK;const ch=t.CH;x.beginPath();x.moveTo(X1+ch,Y1);x.lineTo(X2,Y2);x.lineTo(X3-ch,Y3);x.lineTo(X3,Y3+ch);x.lineTo((X3+X4)*.5+kx,ky);x.lineTo(X4,Y4-ch);x.lineTo(X4-ch,Y4);x.lineTo(X5,Y5);x.lineTo(X6+ch,Y6);x.lineTo(X6,Y6-ch);x.closePath();x.fill()}
    // árnyék a tömb alján (a következő pad teteje fölött)
    x.globalAlpha=t.SH*ct;x.strokeStyle=t.DARK;x.lineWidth=t.SHW;x.beginPath();x.moveTo(X6,Y6-2.5);x.lineTo(X5,Y5-2.5);x.lineTo(X4,Y4-2.5);x.stroke();
    // ízület (jobb él): sötét repedés, mellette világos perem a szomszéd tömbön
    x.lineWidth=t.JW;x.beginPath();x.moveTo(X3,Y3);x.lineTo((X3+X4)*.5+kx,ky);x.lineTo(X4,Y4);x.stroke();
    if(q>=1){x.globalAlpha=t.HI*ct;x.strokeStyle=t.LITE;x.lineWidth=2;x.beginPath();x.moveTo(X1+1,Y1+1.6);x.lineTo(X2,Y2+1.6);x.lineTo(X3-1,Y3+1.6);x.stroke();
     x.globalAlpha=t.HI*.5*ct;x.lineWidth=1;x.beginPath();x.moveTo(X3+1.5,Y3+2);x.lineTo((X3+X4)*.5+kx+1.5,ky);x.lineTo(X4+1.5,Y4-2);x.stroke()}}}
  x.globalAlpha=ga;x.lineWidth=lw}
};
W.HROCK=H;
})(typeof window!=='undefined'?window:globalThis);
