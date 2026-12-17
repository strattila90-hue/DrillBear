/* Drill Up – v6.04 Dioráma depó (D1): szórt anyag. A szalagon szabálytalan rögök futnak (a törő után aprók), a szalag végén
   kúp alakú halom nő (a magassága a természetes rézsűszögből), a forgó toronydaru markolóval rakja át a kocsikba.
   A színek a valódi rakományból jönnek: a szalagon a gép rakománya érték szerint (a kirakodás is így halad), a halomban a depó
   készlete tömeg szerint, a kocsikban érték szerint (a vonat a legdrágábbat viszi). Csak megjelenítés: a DEP logikája nem változik.
   A rajz a js/hd2ddepot.js vetítését kapja (PJ: p(x,y,z) -> X,Y; s = képpont/m; box, quad). Képkockánként nincs új objektum:
   a színek ~0,5 mp-enként frissülnek, az árnyalatok anyagonként egyszer készülnek. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('hd2dbulk');
const D=()=>W.THEMEDATA&&W.THEMEDATA.HDEP;
const hs=i=>{const v=Math.sin(i*127.1+311.7)*43758.5453;return v-Math.floor(v)};
const cl=(v,a,b)=>v<a?a:v>b?b:v;
const ss=u=>u*u*(3-2*u);
// ---- anyagszínek: név -> [sötét, alap, világos, csillog(0/1)] (egyszer, anyagonként) ----
const SH=new Map();let LYM=null;
function lyMap(){if(LYM)return LYM;LYM=new Map();try{if(typeof LY!=='undefined')for(const l of LY)for(const m of l[5])LYM.set(m[0],[l[4],m[2]])}catch(e){}return LYM}
function hex(c){const m=/^#([0-9a-f]{6})$/i.exec(c||'');if(!m)return null;const v=parseInt(m[1],16);return[(v>>16)&255,(v>>8)&255,v&255]}
function rgb(a,k){return'rgb('+Math.round(cl(a[0]*k,0,255))+','+Math.round(cl(a[1]*k,0,255))+','+Math.round(cl(a[2]*k,0,255))+')'}
function shade(n){let r=SH.get(n);if(r)return r;const t=D(),M=t&&t.MAT||{},ly=lyMap().get(n),c=hex(M[n])||hex(ly&&ly[0])||hex(t&&t.MAT_DEF)||[138,122,102];
 const sp=!!(ly&&ly[1]>=((t&&t.SPARK_FT)||1e5));r=Object.freeze([rgb(c,.62),rgb(c,1),rgb(c,1.28),sp?1:0]);SH.set(n,r);return r}
// ---- a három fő anyag (rögzített helyek, nincs rendezés/tömb-foglalás) ----
function Pal(){return{n:['','',''],v:[0,0,0],m:[0,0,0],c:[null,null,null],k:0}}
const BEL=Pal(),PIL=Pal(),WAG=Pal();
// kocsinkénti fő anyag: a vonat érték szerint rakodik, így az i. kocsiba a sorrend [i·cap/N, (i+1)·cap/N] tömegszakasza kerül
const WGC=[null,null,null,null,null,null,null,null];
function wagCols(N,capV){N=Math.min(WGC.length,Math.max(1,N|0));const cw=Math.max(1e-6,+capV||0)/N;for(let i=0;i<WGC.length;i++){if(i>=N||!WAG.k){WGC[i]=null;continue}
 const mid=(i+.5)*cw;let acc=0,j=0;for(;j<WAG.k;j++){acc+=WAG.m[j];if(mid<=acc)break}WGC[i]=WAG.c[Math.min(j,WAG.k-1)]}}
function top3(o,P,byVal){P.n[0]=P.n[1]=P.n[2]='';P.v[0]=P.v[1]=P.v[2]=-1;P.m[0]=P.m[1]=P.m[2]=0;P.k=0;if(!o||typeof o!=='object')return;const ly=lyMap();
 for(const n in o){const m=+o[n];if(!(m>1e-9))continue;let v=m;if(byVal){const e=ly.get(n);v=e?e[1]:0;v=v*1e3+Math.min(m,999)/1e3}
  if(v>P.v[0]){P.v[2]=P.v[1];P.n[2]=P.n[1];P.m[2]=P.m[1];P.v[1]=P.v[0];P.n[1]=P.n[0];P.m[1]=P.m[0];P.v[0]=v;P.n[0]=n;P.m[0]=m}
  else if(v>P.v[1]){P.v[2]=P.v[1];P.n[2]=P.n[1];P.m[2]=P.m[1];P.v[1]=v;P.n[1]=n;P.m[1]=m}else if(v>P.v[2]){P.v[2]=v;P.n[2]=n;P.m[2]=m}}
 for(let i=0;i<3;i++){P.c[i]=P.n[i]?shade(P.n[i]):null;if(P.c[i])P.k=i+1}}
// a rög színe: 70% az első, 20% a második, 10% a harmadik anyag
function pick(P,u){if(!P.k)return null;const i=u<.7||P.k<2?0:u<.9||P.k<3?1:2;return P.c[i]}
// ---- rögminta (ismétlődő, determinisztikus): oldalirányú hely, méret, színválasztó, csillogás ----
let GR=null,GN=0;
function grains(){if(GR)return GR;const t=D();GN=Math.max(8,(t&&t.GRAIN_N)|0||64);GR=new Float32Array(GN*4);for(let i=0;i<GN;i++){const o=i*4;GR[o]=hs(i*3.1+1)-.5;GR[o+1]=hs(i*5.7+2);GR[o+2]=hs(i*7.3+3);GR[o+3]=hs(i*9.9+4)}return GR}
const HB={err:'',tm:9,wf:0,ph:0,work:false,init:false,carry:false,
 BEL,PIL,WAG,shade,top3,
 // színek frissítése (ritkán): gép rakománya érték szerint, depó tömeg szerint, a kocsiké érték szerint (csak amíg a vonat itthon van)
 refresh(dt,home,N,capV){HB.tm+=dt;const t=D();if(HB.tm<((t&&t.MAT_DT)||.5))return;HB.tm=0;try{top3(S.cg,BEL,true);top3(S.dp,PIL,false);if(home){top3(S.dp,WAG,true);wagCols(N,capV)}}catch(e){HB.err=e.message}},
 WGC,wagCols,
 // a daru és a kocsik töltöttsége (0..1): itthon a daru a következő út rakományáig tölt (min(készlet, vonatkapacitás)); úton 0
 step(dt,home,tgt,N){const t=D();tgt=cl(+tgt||0,0,1);N=Math.max(1,N|0);if(!(dt>0))dt=0;dt=Math.min(dt,.1);
  if(!HB.init){HB.init=true;HB.wf=home?tgt:0}
  if(!home){HB.wf=0;HB.work=false;HB.ph=0;HB.carry=false;return}
  if(HB.wf>tgt)HB.wf=tgt;
  const cyc=Math.max(.5,(t&&t.CYC)||3.4),inc=1/(N*Math.max(1,(t&&t.GRABS)||4));
  HB.work=HB.wf<tgt-1e-4||(HB.ph>0&&HB.ph<1);
  if(!HB.work){HB.ph=0;HB.carry=false;return}
  const p0=HB.ph;HB.ph=p0+dt/cyc;
  // ürítés a kocsiba a ciklus .5–.6 részén
  if(HB.ph>.5&&p0<.6){const a=Math.max(p0,.5),b=Math.min(HB.ph,.6);HB.wf=Math.min(tgt,HB.wf+inc*(b-a)/.1)}
  if(HB.ph>=1){HB.ph=HB.wf<tgt-1e-4?HB.ph-1:0}
  HB.carry=HB.ph>.12&&HB.ph<.55},
 // a halomban maradt anyag aránya (a raktártelep kapacitásához): a daru által a kocsikba rakott rész már nincs a halomban
 pileFrac(stock,capS,capV,wf){const r=Math.max(0,(+stock||0)-(+wf||0)*Math.max(0,+capV||0));return cl(r/Math.max(1e-6,+capS||0),0,1)},
 // a halom sugara és magassága (m): térfogat ~ r³ (állandó rézsűszögű kúp)
 pileR(f){const t=D();return((t&&t.PILE_R)||2.3)*Math.cbrt(cl(+f||0,0,1))},
 pileH(r){const t=D();return Math.max(0,+r||0)*Math.tan((t&&t.REPOSE)||.61)},
 // ---- rajz ----
 // a szalag rögjei: ph = a szalag elmozdulása (m); a törő (PROC) előtt nagy rögök, utána aprók
 belt(c,PJ,t,lb,sp,ph){if(!(sp>.03)||!BEL.k)return;const G=grains(),b=t.BELT,n=lb>=3?2:1,len=b[2]-b[0],dens=cl(.35+lb*.11,.3,1),dq=t.GRAIN_SP/dens,sz=t.GRAIN_SZ,s=PJ.s;
  c.globalAlpha=Math.min(1,sp*1.6);const p0=((ph%dq)+dq)%dq,base=Math.floor(ph/dq),px0=t.PROC[0],px1=t.PROC[0]+t.PROC[1];
  for(let k=0;k<n;k++)for(let q=p0,j=0;q<len;q+=dq,j++){const X=b[0]+q;if(X>px0-.3&&X<px1+.3)continue;const id=((j-base+k*17)%GN+GN)%GN,o=id*4,col=pick(BEL,G[o+2]);if(!col)continue;
   const big=X<px0?1:t.CRUSH_K,r=(sz[0]+(sz[1]-sz[0])*G[o+1])*big,Y=b[1]+k*2.4+b[4]*.5+G[o]*b[4]*.7;PJ.p(X,Y,b[5]+.36);
   const w=Math.max(1,r*s*1.4),h=Math.max(1,r*s*.9),x=PJ.X-w/2,y=PJ.Y-h;
   c.fillStyle=col[0];c.fillRect(x,y+h*.4,w,h*.6);c.fillStyle=col[1];c.fillRect(x,y,w*.85,h*.75);c.fillStyle=col[2];c.fillRect(x,y,Math.max(1,w*.4),Math.max(1,h*.3));
   if(col[3]&&G[o+3]>.6){c.fillStyle='#fff6c8';c.fillRect(x+w*.5,y,Math.max(1,s*.12),Math.max(1,s*.12))}}
  c.globalAlpha=1},
 // a halom: kúp a szalag végénél, megvilágított bal és árnyékos jobb oldal, szemcsék; járó szalagnál hulló rögök és por
 pile(c,PJ,t,f,sp,tt){const P=t.PILE,r=HB.pileR(f),s=PJ.s;const col=PIL.c[0];
  if(r>.05&&col){const h=HB.pileH(r);PJ.p(P[0],P[1],0);const cx=PJ.X,cy=PJ.Y,rx=r*s*1.414,ry=rx*.5;PJ.p(P[0],P[1],h);const ax=PJ.X,ay=PJ.Y;
   c.fillStyle='rgba(0,0,0,.25)';c.beginPath();c.ellipse(cx+s*.3,cy+s*.15,rx*1.08,ry*1.1,0,0,6.2832);c.fill();
   c.fillStyle=col[1];c.beginPath();c.moveTo(ax,ay);c.lineTo(cx-rx,cy);c.ellipse(cx,cy,rx,ry,0,3.1416,0,true);c.closePath();c.fill();
   c.fillStyle=col[0];c.beginPath();c.moveTo(ax,ay);c.lineTo(cx+rx*.15,cy+ry);c.ellipse(cx,cy,rx,ry,0,1.42,0,true);c.closePath();c.fill();
   c.fillStyle=col[2];c.beginPath();c.moveTo(ax,ay);c.lineTo(cx-rx,cy);c.lineTo(cx-rx*.55,cy+ry*.55);c.closePath();c.fill();
   const nd=Math.round(t.PILE_DOTS*Math.pow(cl(f,0,1),.66)),d=Math.max(1,s*.2);
   for(let i=0;i<nd;i++){const v=Math.sqrt(hs(i*2.3+7)),a=-.785+hs(i*4.1+3)*3.1416,rho=r*(1-v*.96),C=pick(PIL,hs(i*6.7+1))||col;PJ.p(P[0]+Math.cos(a)*rho,P[1]+Math.sin(a)*rho,h*v);
    c.fillStyle=hs(i*8.3)>.5?C[2]:C[0];c.fillRect(PJ.X,PJ.Y,d,d);if(C[3]&&hs(i*9.1)>.7){c.fillStyle='#fff6c8';c.fillRect(PJ.X,PJ.Y-d,d,d)}}}
  // hulló rögök a szalag fejéből a halom tetejére, por
  if(sp>.03&&BEL.k){const b=t.BELT,h=HB.pileH(r),x0=b[2]+1.9,z0=b[5]+1.1;c.globalAlpha=Math.min(1,sp*1.6);
   for(let i=0;i<4;i++){const q=(tt*1.7+i/4)%1,C=pick(BEL,hs(i*3.3))||BEL.c[0];PJ.p(x0+q*(P[0]-x0)*.8,b[1]+b[4]*.5+q*(P[1]-b[1]-b[4]*.5)*.8+(hs(i)-.5)*.5,z0+(h-z0)*q*q);c.fillStyle=C[1];const w=Math.max(1,s*.35);c.fillRect(PJ.X-w/2,PJ.Y-w/2,w,w)}
   for(let i=0;i<3;i++){const q=(tt*.6+i/3)%1;PJ.p(P[0]-.4,P[1],h+.2+q*1.2);c.globalAlpha=sp*t.DUST_A*(1-q);c.fillStyle=t.DUST;c.beginPath();c.arc(PJ.X-q*s,PJ.Y,s*(.35+q*.9),0,6.2832);c.fill()}
   c.globalAlpha=1}},
 // a kocsi rakománya: nyitott tető (belső sötét), alul sík felszín, telinél púp; a színek a kocsi-palettából (vagy úton a legutóbbiból)
 load(c,PJ,t,x,y,l,f,i){const s=PJ.s;// a kocsi belső nyílása (a perem 0,2 m)
  const x0=x+.2,x1=x+2.4,y0=y+.3,y1=y+l-.3,zr=2.4;c.fillStyle='rgba(10,8,6,.85)';c.beginPath();PJ.p(x0,y0,zr);c.moveTo(PJ.X,PJ.Y);PJ.p(x1,y0,zr);c.lineTo(PJ.X,PJ.Y);PJ.p(x1,y1,zr);c.lineTo(PJ.X,PJ.Y);PJ.p(x0,y1,zr);c.lineTo(PJ.X,PJ.Y);c.closePath();c.fill();
  f=cl(+f||0,0,1);if(f<.02)return;const C=WGC[i]||WAG.c[0]||PIL.c[0];if(!C)return;
  if(f<.7){// alacsony szint: a felszín a peremen belül (vágás a nyílásra)
   c.save();c.clip();const z=.9+1.5*(f/.7);c.fillStyle=C[1];c.beginPath();PJ.p(x0,y0,z);c.moveTo(PJ.X,PJ.Y);PJ.p(x1,y0,z);c.lineTo(PJ.X,PJ.Y);PJ.p(x1,y1,z);c.lineTo(PJ.X,PJ.Y);PJ.p(x0,y1,z);c.lineTo(PJ.X,PJ.Y);c.closePath();c.fill();c.restore()}
  else{const H=(t.LOAD_H||.9)*(f-.7)/.3,xc=(x0+x1)/2,ya=y0+.5,yb=y1-.5;
   c.fillStyle=C[1];c.beginPath();PJ.p(x0,y0,zr);c.moveTo(PJ.X,PJ.Y);PJ.p(x1,y0,zr);c.lineTo(PJ.X,PJ.Y);PJ.p(x1,y1,zr);c.lineTo(PJ.X,PJ.Y);PJ.p(x0,y1,zr);c.lineTo(PJ.X,PJ.Y);c.closePath();c.fill();
   if(H>.02){
    c.fillStyle=C[2];c.beginPath();PJ.p(x0,y0,zr);c.moveTo(PJ.X,PJ.Y);PJ.p(xc,ya,zr+H);c.lineTo(PJ.X,PJ.Y);PJ.p(xc,yb,zr+H);c.lineTo(PJ.X,PJ.Y);PJ.p(x0,y1,zr);c.lineTo(PJ.X,PJ.Y);c.closePath();c.fill();
    c.fillStyle=C[1];c.beginPath();PJ.p(x0,y1,zr);c.moveTo(PJ.X,PJ.Y);PJ.p(xc,yb,zr+H);c.lineTo(PJ.X,PJ.Y);PJ.p(x1,y1,zr);c.lineTo(PJ.X,PJ.Y);c.closePath();c.fill();
    c.fillStyle=C[0];c.beginPath();PJ.p(x1,y0,zr);c.moveTo(PJ.X,PJ.Y);PJ.p(xc,ya,zr+H);c.lineTo(PJ.X,PJ.Y);PJ.p(xc,yb,zr+H);c.lineTo(PJ.X,PJ.Y);PJ.p(x1,y1,zr);c.lineTo(PJ.X,PJ.Y);c.closePath();c.fill()}}
  // rögök a felszínen
  const n=Math.round(6+10*f),d=Math.max(1,s*.28),H2=f<.7?0:(t.LOAD_H||.9)*(f-.7)/.3,zb=f<.7?.9+1.5*(f/.7):2.4;
  for(let k=0;k<n;k++){const u=hs(k*3.7+i*11.3),v=hs(k*5.1+i*7.7),X=x0+.15+u*(x1-x0-.3),Y=y0+.3+v*(y1-y0-.6),z=zb+H2*(1-Math.abs(u-.5)*2),P2=C;PJ.p(X,Y,z);
   c.fillStyle=k%2?P2[2]:P2[0];c.fillRect(PJ.X,PJ.Y-d,d,d);if(P2[3]&&k%3===0){c.fillStyle='#fff6c8';c.fillRect(PJ.X,PJ.Y-d*2,Math.max(1,d*.5),Math.max(1,d*.5))}}}
};
W.HBULK=HB;
})(typeof window!=='undefined'?window:globalThis);
