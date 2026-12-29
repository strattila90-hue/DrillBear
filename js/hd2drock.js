/* Drill Up – v6.10 Dioráma: kőtömbös rétegek. v8.21: a festett kőzetkép fölött már csak hajszálrepedés és alig látható tónus. A föld alatti rétegek (index.html LY) a makett vágott falán repedezett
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
/* v7.10 (GPU, a (d) mérés szerint a kőtömbök kb. 4,7 ms-ot vittek el képkockánként): a tömbök geometriája előbb ebbe az előre lefoglalt
   tömbbe kerül, aztán stílusonként EGY útvonal és egy kitöltés / vonalhúzás készül (rétegenként kb. 12 rajzhívás a tömbönkénti 4–5 helyett).
   Tömbönként GS szám: X1..X6, Y1..Y6, az ízület töréspontja (jx, jy), a tónus kódja (előjel·fokozat). */
const GS=15,GCAP=4096,G=new Float32Array(GCAP*GS);
// a pad (n) felső síkjának mélysége (m) adott világ-x-nél (m)
function bnd(n,mx){const P=C[0];return n*P+(h1(n*7.13+L*3.1)-.5)*C[6]*P+C[5]*(Math.sin(mx*.31+n*1.7)+.5*Math.sin(mx*1.13+n*2.9))}
// az ízület világ-x-e (m) a pad tetején (u=0) és alján (u=1)
function jnt(n,k,u){const Wm=(C[1]+C[2])*.5;return k*Wm+n*Wm*.43+(h1(k*3.31+n*17.1+L)-.5)*(C[2]-C[1])+u*C[4]*(h1(k*5.7+n*1.9+L)-.5)*C[0]}
const H={
 cfg(li){const t=D();return t&&li>=0&&li<t.L.length?t.L[li]:null},
 // x: kontextus, li: réteg, a..b: a réteg látható sávja (px), w: szélesség, cx/cy/rx/ry: kamera, K: px/m
 draw(x,li,a,b,w,cx,rx,ry,K,cy){const t=D(),c=H.cfg(li);if(!t||!c||!(b-a>2)||!(K>0)||!Number.isFinite(K)||!Number.isFinite(rx)||!Number.isFinite(ry)||!Number.isFinite(cy)||!Number.isFinite(cx))return;
  C=c;L=li;const P=c[0],ct=c[3],q=W.Gov?Gov.q:2,m0=ry+(a-cy)/K,m1=ry+(b-cy)/K,n0=Math.floor(m0/P)-1,n1=Math.ceil(m1/P)+1;if(n1-n0>t.MAXR)return;
  const xl=rx+(0-cx)/K-c[2],xr=rx+(w-cx)/K+c[2],Wm=(c[1]+c[2])*.5,ga=x.globalAlpha,lw=x.lineWidth,NQ=t.NQ>0?t.NQ|0:4,cap=Math.min(GCAP,t.CAP>0?t.CAP|0:GCAP);
  // 1) gyűjtés: a látható tömbök csúcsai a G tömbbe
  let N=0;
  for(let n=n0;n<n1&&N<cap;n++){const k0=Math.floor((xl-n*Wm*.43)/Wm)-1,k1=Math.ceil((xr-n*Wm*.43)/Wm)+1;if(k1-k0>t.MAXB)continue;
   let pT=jnt(n,k0,0),pB=jnt(n,k0,1);
   for(let k=k0+1;k<=k1&&N<cap;k++){if(h1(k*5.13+n*2.71+L*9)<t.MERGE&&k<k1)continue;// összenőtt tömbök: kimarad az ízület
    const qT=jnt(n,k,0),qB=jnt(n,k,1),mT=(pT+qT)*.5,mB=(pB+qB)*.5;
    const X1=cx+(pT-rx)*K,X2=cx+(mT-rx)*K,X3=cx+(qT-rx)*K,X4=cx+(qB-rx)*K,X5=cx+(mB-rx)*K,X6=cx+(pB-rx)*K;
    const Y1=cy+(bnd(n,pT)-ry)*K,Y2=cy+(bnd(n,mT)-ry)*K,Y3=cy+(bnd(n,qT)-ry)*K,Y4=cy+(bnd(n+1,qB)-ry)*K,Y5=cy+(bnd(n+1,mB)-ry)*K,Y6=cy+(bnd(n+1,pB)-ry)*K;
    pT=qT;pB=qB;if(Math.max(Y1,Y3)>b+4&&Math.min(Y4,Y6)>b+4)continue;if(Math.max(Y4,Y6)<a-4)continue;if(X3<-8||X1>w+8)continue;
    const tn=h1(k*7.7+n*3.3+L*5)-.5,kx=(h1(k*2.9+n*6.1)-.5)*t.KINK*K,o=N*GS;
    G[o]=X1;G[o+1]=X2;G[o+2]=X3;G[o+3]=X4;G[o+4]=X5;G[o+5]=X6;G[o+6]=Y1;G[o+7]=Y2;G[o+8]=Y3;G[o+9]=Y4;G[o+10]=Y5;G[o+11]=Y6;
    G[o+12]=(X3+X4)*.5+kx;G[o+13]=(Y3+Y4)*.5;G[o+14]=(tn>0?1:-1)*(1+Math.min(NQ-1,Math.floor(Math.abs(tn)*2*NQ)));N++}}
  H.last=N;if(!N)return;
  // 2) a tömbök tónusa: előjelenként (világos / sötét) és alfa-fokozatonként egy kitöltés
  if(q>=1){const ch=t.CH;for(let sg=-1;sg<=1;sg+=2)for(let j=1;j<=NQ;j++){const cd=sg*j;let any=0;x.beginPath();
    for(let i=0;i<N;i++){const o=i*GS;if(G[o+14]!==cd)continue;any=1;
     x.moveTo(G[o]+ch,G[o+6]);x.lineTo(G[o+1],G[o+7]);x.lineTo(G[o+2]-ch,G[o+8]);x.lineTo(G[o+2],G[o+8]+ch);x.lineTo(G[o+12],G[o+13]);x.lineTo(G[o+3],G[o+9]-ch);x.lineTo(G[o+3]-ch,G[o+9]);x.lineTo(G[o+4],G[o+10]);x.lineTo(G[o+5]+ch,G[o+11]);x.lineTo(G[o+5],G[o+11]-ch);x.closePath()}
    if(any){x.globalAlpha=(j-.5)/NQ*t.TINT*ct;x.fillStyle=sg>0?t.LITE:t.DARK;x.fill()}}}
  // 3) árnyék a tömbök alján (a következő pad teteje fölött) – egy vonalhúzás
  x.globalAlpha=t.SH*ct;x.strokeStyle=t.DARK;x.lineWidth=t.SHW;x.beginPath();
  for(let i=0;i<N;i++){const o=i*GS;x.moveTo(G[o+5],G[o+11]-2.5);x.lineTo(G[o+4],G[o+10]-2.5);x.lineTo(G[o+3],G[o+9]-2.5)}x.stroke();
  // 4) ízületek (jobb él): sötét repedés – egy vonalhúzás
  x.globalAlpha=t.JA*ct;x.lineWidth=t.JW;x.beginPath();for(let i=0;i<N;i++){const o=i*GS;x.moveTo(G[o+2],G[o+8]);x.lineTo(G[o+12],G[o+13]);x.lineTo(G[o+3],G[o+9])}x.stroke();
  // 5) világos perem a tömb tetején és az ízület mellett
  if(q>=1){x.globalAlpha=t.HI*ct;x.strokeStyle=t.LITE;x.lineWidth=2;x.beginPath();
   for(let i=0;i<N;i++){const o=i*GS;x.moveTo(G[o]+1,G[o+6]+1.6);x.lineTo(G[o+1],G[o+7]+1.6);x.lineTo(G[o+2]-1,G[o+8]+1.6)}x.stroke();
   x.globalAlpha=t.HI*.5*ct;x.lineWidth=1;x.beginPath();
   for(let i=0;i<N;i++){const o=i*GS;x.moveTo(G[o+2]+1.5,G[o+8]+2);x.lineTo(G[o+12]+1.5,G[o+13]);x.lineTo(G[o+3]+1.5,G[o+9]-2)}x.stroke()}
  x.globalAlpha=ga;x.lineWidth=lw},
 last:0// a legutóbbi rajz tömbjeinek száma (teszt, diagnosztika)
};
W.HROCK=H;
})(typeof window!=='undefined'?window:globalThis);
