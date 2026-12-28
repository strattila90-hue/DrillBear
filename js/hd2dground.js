/* DrillUp – „Dioráma” (HD-2D) föld alatti részletek, v6.03 (C szakasz). Csak Dioráma témában (js/theme.js) fut.
   • HGND.turf(...): pixeles fűszegély a felszín vonalán (fűcsomók, virágok) és alatta lelógó gyökerek – a világhoz rögzítve ismétlődik.
   • HGND.decor(...): a kőzetbe ágyazott részletek rétegenként, determinisztikus rácson (a hely a világkoordinátából jön, nem véletlen):
     talajban gyökerek és kavicsok, üledékben kövek és ősmaradvány-csigák, a kéregben és a köpenyben világító kristályok, mélyen parázsló zárványok.
   • HGND.hole(d2) / HGND.glow(x, ts): a világító kristályok kivágják a föld alatti sötétséget, és halványan derengenek.
   • HGND.cut(d2, ...): „makett-keresztmetszet” – a felszín alatti első métereken a sötétség fokozatosan erősödik (a rétegek látszanak).
   A sprite-ok egyszer készülnek; a képkockában nincs allokáció (a kristályok helye előre lefoglalt Float32Array-be kerül).
   Paraméterek: data/theme.js (THEMEDATA.HGND). */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('hd2dground');
const D=W.THEMEDATA,C=D&&D.HGND;if(!C)return;
const fr=s=>{const v=Math.sin(s*12.9898+78.233)*43758.5453;return v-Math.floor(v)};
// egész rácspontból determinisztikus szám [0,1)
const h2=(i,j,k)=>fr(i*127.1+j*311.7+k*74.7);
function mk(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
// ---- sprite-ok (pixel-art, egyszer készülnek) ----
function px(g,x,y,w,h,col){g.fillStyle=col;g.fillRect(x|0,y|0,w|0||1,h|0||1)}
function blob(g,cx,cy,rx,ry,col){g.fillStyle=col;for(let dy=-ry;dy<=ry;dy++){const q=1-(dy*dy)/(ry*ry+.01);if(q<0)continue;const hw=Math.round(rx*Math.sqrt(q));g.fillRect(cx-hw,cy+dy,hw*2+1,1)}}
// kő: szabálytalan sokszög (nem ovális), alul-jobbra árnyék, felül-balra keskeny fény; a színe a kőzetbe olvad
function boulder(seed,P){const w=18,h=13,c=mk(w,h),g=c.getContext('2d',{willReadFrequently:true})/* v7.23 F2: visszaolvasott vászon (élesítés) */;if(!g)return c;const n=9,cx=9,cy=7,V=[];
 for(let i=0;i<n;i++){const a=i/n*6.2832,r=.72+fr(seed*7.3+i)*.36;V.push([cx+Math.cos(a)*7.4*r,cy+Math.sin(a)*5.2*r])}
 const poly=(dx,dy,sc)=>{g.beginPath();for(let i=0;i<n;i++){const x=cx+(V[i][0]-cx)*sc+dx,y=cy+(V[i][1]-cy)*sc+dy;i?g.lineTo(x,y):g.moveTo(x,y)}g.closePath()};
 g.imageSmoothingEnabled=false;poly(0,0,1.08);g.fillStyle=P[0];g.fill();poly(0,0,1);g.fillStyle=P[1];g.fill();
 g.save();poly(0,0,1);g.clip();poly(2.2,2,1);g.fillStyle='rgba(0,0,0,.32)';g.fill();poly(-1.6,-1.6,.82);g.fillStyle=P[2];g.globalAlpha=.55;g.fill();g.globalAlpha=1;
 for(let k=0;k<5;k++){g.fillStyle=k%2?'rgba(0,0,0,.25)':'rgba(255,240,220,.18)';g.fillRect(3+fr(seed+k*1.7)*11|0,3+fr(seed+k*2.3)*7|0,1,1)}g.restore();
 // élesítés: a félig átlátszó élképpontok egészre kerekítve (pixel-art, nincs elmosott szél)
 try{const d=g.getImageData(0,0,w,h),a=d.data;for(let i=3;i<a.length;i+=4)a[i]=a[i]>110?255:0;g.putImageData(d,0,0)}catch(e){}return c}
function root(seed,col,dk){const w=13,h=18,c=mk(w,h),g=c.getContext('2d');if(!g)return c;
 const br=(x,y,n,dx)=>{for(let i=0;i<n;i++){px(g,x,y,1,1,i%3?col:dk);y++;if(fr(seed+x*3.1+y)<.35)x+=dx}};
 br(6,0,17,fr(seed)>.5?1:-1);br(6,4,9,-1);br(7,7,8,1);br(5,10,6,-1);return c}
function fossil(col,dk,lt){const c=mk(11,11),g=c.getContext('2d');if(!g)return c;blob(g,5,5,5,5,dk);blob(g,5,5,4,4,col);
 let a=0,r=3.6;for(let i=0;i<26;i++){px(g,5+Math.cos(a)*r,5+Math.sin(a)*r,1,1,dk);a+=.55;r-=.12}px(g,3,3,2,1,lt);return c}
/* kristályüreg (geóda-metszet): szabálytalan, elnyúlt üreg a kőzetben, a faláról befelé növő, különböző méretű kristályokkal – nincs talpa, nincs
   „fel” iránya; a rajz helyenként elforgatva kerül a kőzetbe. CRY_PX: a kép mérete; P: [sötét, alap, világos, árnyék, csillanás] */
function crystal(seed,P){const w=C.CRY_PX[0],h=C.CRY_PX[1],c=mk(w,h),g=c.getContext('2d');if(!g)return c;const f=k=>fr(seed*17.3+k*3.1),n=22,V=[],cx=w/2,cy=h/2,ph=f(1)*6.28;
 for(let i=0;i<n;i++){const a=i/n*6.2832,r=.70+.16*Math.sin(a*2+ph)+.10*Math.sin(a*3+ph*2)+(f(i+10)-.5)*.20;V.push([cx+Math.cos(a)*w*.46*r,cy+Math.sin(a)*h*.44*r])}
 const poly=q=>{g.beginPath();for(let i=0;i<n;i++){const x=cx+(V[i][0]-cx)*q,y=cy+(V[i][1]-cy)*q;i?g.lineTo(x,y):g.moveTo(x,y)}g.closePath()};
 g.lineJoin='round';poly(1.06);g.fillStyle='rgba(10,7,6,.55)';g.fill();poly(1);g.fillStyle=P[3];g.fill();poly(.86);g.fillStyle=P[0];g.fill();
 // két sor kristály: hátul rövidebb, sötétebb, elöl hosszabb, világos lappal
 for(let row=0;row<2;row++)for(let i=0;i<n;i++){const b=V[i],d=V[(i+1)%n],u=f(i+40+row*50),tx=cx+(f(i+70+row*50)-.5)*w*.34-b[0],ty=cy+(f(i+100+row*50)-.5)*h*.3-b[1],l=Math.sqrt(tx*tx+ty*ty)||1,k=(row?.26+.42*u:.42+.3*u);
  if(row&&u<.28)continue;const ux=tx/l,uy=ty/l,L=l*k,W_=(1.6+u*2.6)*(row?1.15:.9),mx=(b[0]+d[0])/2,my=(b[1]+d[1])/2,sx=mx+ux*L*.72,sy=my+uy*L*.72,ex=mx+ux*L,ey=my+uy*L,nx=-uy*W_,ny=ux*W_;
  const face=(q,col)=>{g.beginPath();g.moveTo(mx,my);g.lineTo(mx+nx*q,my+ny*q);g.lineTo(sx+nx*q,sy+ny*q);g.lineTo(ex,ey);g.lineTo(sx,sy);g.closePath();g.fillStyle=col;g.fill()};
  g.beginPath();g.moveTo(mx+nx,my+ny);g.lineTo(sx+nx,sy+ny);g.lineTo(ex,ey);g.lineTo(sx-nx,sy-ny);g.lineTo(mx-nx,my-ny);g.closePath();g.strokeStyle=P[0];g.lineWidth=1.4;g.stroke();
  const up=ny<0;face(up?1:-1,row?P[2]:P[1]);face(up?-1:1,row?P[1]:P[3]);if(row&&u>.8){g.fillStyle=P[4];g.globalAlpha=.8;g.fillRect(sx-.6,sy-.6,1.3,1.3);g.globalAlpha=1}}
 return c}
function ember(P){const c=mk(10,8),g=c.getContext('2d');if(!g)return c;blob(g,5,4,4,3,P[0]);blob(g,5,4,3,2,P[1]);blob(g,4,3,1,1,P[2]);return c}
let SP=null;
function sprites(){if(SP||typeof document==='undefined'||!document.createElement)return SP;try{
 const B=C.ROCK,s={bould:[boulder(1,B),boulder(2,B),boulder(3,B)],root:[root(1,C.ROOT[0],C.ROOT[1]),root(2,C.ROOT[0],C.ROOT[1])],fos:[fossil(C.FOS[0],C.FOS[1],C.FOS[2])],cry:[],emb:ember(C.EMBER)};
 for(let i=0;i<C.CRY.length;i++)for(let v=0;v<C.CRY_N;v++)s.cry.push(crystal(i*C.CRY_N+v,C.CRY[i]));SP=s}catch(e){SP=null}return SP}
// ---- fűszegély (csík, napszakonként két árnyalat) ----
const TURF=[null,null];
function turfStrip(k){if(TURF[k])return TURF[k];if(typeof document==='undefined')return null;try{const tw=C.TURF_W,up=C.TURF_UP,dn=C.TURF_DN,c=mk(tw,up+dn),g=c.getContext('2d');if(!g)return null;
 const G=k?C.GRASS_D:C.GRASS_N;
 // föld a vonal alatt: sötétebb humuszsáv
 px(g,0,up,tw,2,G[3]);px(g,0,up+2,tw,1,'rgba(0,0,0,.35)');
 // fűcsomók: változó magasság, két zöld, néha virág
 for(let x=0;x<tw;x++){const r=fr(x*1.7+3),ht=1+Math.round(r*r*(up-2));px(g,x,up-ht,1,ht,r>.6?G[1]:G[0]);if(r>.85)px(g,x,up-ht-1,1,1,G[2]);
  if(fr(x*5.3)>.975){const fc=C.FLOWER[(x*7)%C.FLOWER.length];px(g,x,up-ht-2,1,1,fc)}}
 px(g,0,up-1,tw,1,G[1]);
 // lelógó gyökerek a humuszban
 for(let i=0;i<C.TURF_ROOTS;i++){let x=Math.round(fr(i*9.1+2)*tw),y=up+1;const n=3+Math.round(fr(i*3.3)*(dn-4));for(let q=0;q<n;q++){px(g,(x+tw)%tw,y,1,1,q%2?C.ROOT[0]:C.ROOT[1]);y++;if(fr(i*13+q)<.3)x+=fr(i+q)>.5?1:-1}}
 TURF[k]=c;return c}catch(e){return null}}
// kristály-fények (képernyő-koordináta a világ-CSS rendszerben, sugár) – előre lefoglalva
const GX=new Float32Array(C.GLOW_MAX*4);let gN=0;
let GS=null;function gspr(){if(GS||typeof document==='undefined')return GS;try{const c=mk(32,32),g=c.getContext('2d');const q=g.createRadialGradient(16,16,0,16,16,16);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.35,'rgba(255,255,255,.45)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,32,32);GS=c}catch(e){GS=null}return GS}
// a kristály színe szerinti fényes sprite (egyszer)
const GC=[];function gcol(i){if(GC[i])return GC[i];const s=gspr();if(!s)return null;try{const c=mk(32,32),g=c.getContext('2d');g.drawImage(s,0,0);g.globalCompositeOperation='source-in';g.fillStyle=C.CRY[i][2];g.fillRect(0,0,32,32);GC[i]=c}catch(e){return null}return GC[i]}
const GI=new Int8Array(C.GLOW_MAX);
// a cut() sötétség-átmenete: függőleges színátmenet 0..1 között, átlátszóság-lépcsőnként egyszer
const CUTG=[];
/* az átfúrt kristály fénye kialszik: rácscellánként megjegyzett válasz (hely: i, j hash), a járatlistának csak az új része kerül újra sorra */
const TQ=256,TI=new Int32Array(TQ),TJ=new Int32Array(TQ),TN=new Int32Array(TQ),TH=new Uint8Array(TQ);let TA=null,TL=0;
function cutOut(i,j,m,d){let tn=null;try{tn=S.tn}catch(e){}if(!tn||!W.PK||!PK.dseg)return false;if(tn!==TA||tn.length<TL||tn.length>=PHYSDATA.TUN_MAX-1){TA=tn;TH.fill(0)}const n=TL=tn.length,q=(Math.imul(i,73)^Math.imul(j,151))&(TQ-1);
 if(!TH[q]||TI[q]!==i||TJ[q]!==j){TI[q]=i;TJ[q]=j;TN[q]=0;TH[q]=1}if(TH[q]===2)return true;
 for(let k=Math.max(0,TN[q]-2);k<n;k++){const t=tn[k];if(t&&PK.dseg(m,d,+t[0],+t[1],+t[2],+t[3])<C.CRY_CUT_M){TH[q]=2;return true}}TN[q]=n;return false}
const HGND={
 n(){return gN},
 /* fűszegély: Ys a felszín képernyő-y-ja, rx a gép világ-x-e (m), K px/m, day 0..1 */
 turf(x,Ys,w,h,rx,K,day){if(!(Ys>-C.TURF_UP*2&&Ys<h+C.TURF_DN*2))return;const t=turfStrip(day>.5?1:0);if(!t)return;const q=C.PIX,tw=t.width*q;let off=-((rx*K)%tw);if(off>0)off-=tw;
  const sm=x.imageSmoothingEnabled;x.imageSmoothingEnabled=false;for(let ox=off;ox<w;ox+=tw)x.drawImage(t,ox,Ys-C.TURF_UP*q,tw,t.height*q);x.imageSmoothingEnabled=sm},
 /* beágyazott részletek: a látható föld alatti rész rácscelláin; LYv a rétegtábla (index.html LY) */
 decor(x,LYv,w,h,Ys,cx,cy,rx,ry,K,zs){gN=0;const S=sprites();if(!S||!LYv||!(K>0))return;const top=Math.max(0,Ys);if(top>=h)return;
  const cell=C.CELL,q=C.PIX,ps=Math.max(1,Math.round(q*zs))/zs;// a sprite egy képpontja egész puffer-képpont
  const m0=rx+(0-cx)/K,m1=rx+(w-cx)/K,d0=Math.max(C.MIN_D,ry+(top-cy)/K),d1=ry+(h-cy)/K;if(d1<=d0)return;
  const i0=Math.floor(m0/cell)-1,i1=Math.floor(m1/cell)+1,j0=Math.floor(d0/cell)-1,j1=Math.floor(d1/cell)+1;if((i1-i0)*(j1-j0)>C.MAX_CELLS)return;
  const sm=x?x.imageSmoothingEnabled:false;if(x)x.imageSmoothingEnabled=false;let li=0;/* v7.15: x = null: csak a fények helyét gyűjti (a kép a sütött darabokból jön) */
  for(let j=j0;j<=j1;j++){const dc=(j+.5)*cell;if(dc<C.MIN_D)continue;while(li>0&&dc<LYv[li][1])li--;while(li<LYv.length-1&&dc>=LYv[li][2])li++;
   const R=C.RULE[li];if(!R)continue;
   for(let i=i0;i<=i1;i++){const r=h2(i,j,1);if(r>R[0])continue;const t=h2(i,j,2),md=(j+fr(i*3.7+j)*.8+.1)*cell,mm=(i+fr(j*2.9+i)*.8+.1)*cell;if(md<C.MIN_D)continue;
    let sp=null,ci=-1;const kind=t<R[1]?R[2]:R[3];
    if(kind===1)sp=S.bould[(i+j*3&0x7fffffff)%3];else if(kind===2)sp=S.root[(i&1)];else if(kind===3)sp=S.fos[0];else if(kind===4){ci=R[4];sp=S.cry[ci*C.CRY_N+(h2(i,j,4)*C.CRY_N|0)]}else if(kind===5)sp=S.emb;
    if(!sp)continue;const cr=kind===4,cz=cr?C.CRY_Z[0]+(C.CRY_Z[1]-C.CRY_Z[0])*h2(i,j,5):1,sx=cx+(mm-rx)*K,sy=cy+(md-ry)*K,ww=(cr?C.CRY_W*cz:sp.width)*ps,hh=cr?ww*sp.height/sp.width:sp.height*ps;if(sx+ww<0||sx-ww>w||sy+ww<top&&sy+hh<top||sy-hh>h&&sy-ww>h)continue;
    if(x&&cr){/* elforgatva, simítva */x.save();x.imageSmoothingEnabled=true;x.translate(sx,sy);x.rotate(h2(i,j,6)*6.2832);if(h2(i,j,7)<.5)x.scale(1,-1);x.drawImage(sp,-ww/2,-hh/2,ww,hh);x.restore()}
    else if(x){const X=Math.round((sx-ww/2)*zs)/zs,Y=Math.round((sy-hh/2)*zs)/zs;x.drawImage(sp,X,Y,ww,hh)}
    if((kind===4||kind===5)&&gN<C.GLOW_MAX&&!cutOut(i,j,mm,md)){const o=gN*4;GX[o]=sx;GX[o+1]=sy;GX[o+2]=(kind===4?C.CRY_R:C.EMB_R)*ps;GX[o+3]=kind===4?1:.8;GI[gN]=kind===4?ci:-1;gN++}}}
  if(x)x.imageSmoothingEnabled=sm},
 ok(){return!!sprites()},
 /* a sötétítő rétegben (destination-out módban) kivágja a kristályok fényét */
 hole(d,a){if(!gN)return;const s=gspr();if(!s)return;const ga=d.globalAlpha;for(let i=0;i<gN;i++){const o=i*4,r=GX[o+2];d.globalAlpha=C.HOLE_A*GX[o+3]*(a==null?1:a);d.drawImage(s,GX[o]-r,GX[o+1]-r,r*2,r*2)}d.globalAlpha=ga},
 /* halvány, lüktető derengés ('lighter' módban hívandó) */
 glow(x,ts){if(!gN)return;const ga=x.globalAlpha,p=1-C.PULSE+C.PULSE*Math.sin((ts||0)/C.PULSE_MS);for(let i=0;i<gN;i++){const o=i*4,ci=GI[i],s=ci>=0?gcol(ci):gcol(C.CRY.length-1);if(!s)continue;const r=GX[o+2]*C.GLOW_R;x.globalAlpha=C.GLOW_A*GX[o+3]*p;x.drawImage(s,GX[o]-r,GX[o+1]-r,r*2,r*2)}x.globalAlpha=ga},
 /* a föld alatti sötétség a felszín alatt fokozatosan erősödik: ys a felszín (d2-koordinátában), L a hossz (px), a a végső átlátszatlanság */
 cut(d,ys,w,h,L,a){if(!(L>0))return false;const k=Math.max(0,Math.min(C.CUT_STEPS,Math.round(a*C.CUT_STEPS)));let g=CUTG[k];
  if(!g){const av=k/C.CUT_STEPS;g=CUTG[k]=d.createLinearGradient(0,0,0,1);g.addColorStop(0,'rgba(3,2,2,'+(av*C.CUT_A0).toFixed(3)+')');g.addColorStop(1,'rgba(3,2,2,'+av.toFixed(3)+')')}
  d.save();d.translate(0,ys);d.scale(1,L);d.fillStyle=g;d.fillRect(0,0,w,1);d.restore();d.fillStyle=CUTS[k]||(CUTS[k]='rgba(3,2,2,'+(k/C.CUT_STEPS).toFixed(3)+')');d.fillRect(0,ys+L,w,h-ys-L);return true}
};
const CUTS=[];
W.HGND=HGND;
})(typeof window!=='undefined'?window:globalThis);
