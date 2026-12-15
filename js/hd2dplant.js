/* Drill Up – v6.07 Dioráma depó: a szalag gépei – feladó garat a szalag elején, törő-osztályozó a közepén, hajtófej a végén.
   Megmunkált, szürke acélházak szegecsekkel, merevítő bordákkal, sárgaréz peremmel, sárga-fekete veszélycsíkkal; motorok, szíjhajtás,
   kiöntő csúszda, nyomásmérő, kapcsolószekrény. Mozgó részek képkockánként (dyn): forgó lendkerék és szíjtárcsa (a szalag sebességével),
   villogó jelzőfények, a garatban csillogó érc. A mozdulatlan rész a depó gyorsítótárazott rétegébe kerül (static).
   Rajzeszközök és vetítés: js/hd2ddepot.js (K). Képkockánként nincs foglalás. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('hd2dplant');
const hs=i=>{const v=Math.sin(i*127.1+311.7)*43758.5453;return v-Math.floor(v)};
const RIV='rgba(255,240,210,.55)',SHD='rgba(0,0,0,.3)',HIL='rgba(255,255,255,.35)',GLS='#1e2a30',WHT=['#e8e8e4','#b8b8b4','#ffffff'];
let ROT=0;
// szegecssor a +x oldalon (x állandó) és a +y oldalon (y állandó)
function rivX(c,K,x,y0,y1,z,n){c.fillStyle=RIV;const q=Math.max(1,K.PJ.s*.1);for(let i=0;i<=n;i++){K.PJ.p(x,y0+(y1-y0)*i/n,z);c.fillRect(K.PJ.X,K.PJ.Y,q,q)}}
function rivY(c,K,y,x0,x1,z,n){c.fillStyle=RIV;const q=Math.max(1,K.PJ.s*.1);for(let i=0;i<=n;i++){K.PJ.p(x0+(x1-x0)*i/n,y,z);c.fillRect(K.PJ.X,K.PJ.Y,q,q)}}
// sárga-fekete ferde csíkok egy sávban a +x és a +y oldalon
function hazX(c,K,t,x,y,dy,z,h){const n=Math.max(2,Math.round(dy/.4)),w=dy/n;for(let i=0;i<n;i++){const q=y+i*w;K.quad(c,t.HAZ[i&1],x,q,z,x,q+w,z,x,q+w*.4,z+h,x,q-w*.6<y?y:q-w*.6,z+h)}}
function hazY(c,K,t,y,x,dx,z,h){const n=Math.max(2,Math.round(dx/.4)),w=dx/n;for(let i=0;i<n;i++){const q=x+i*w;K.quad(c,t.HAZ[i&1],q,y,z,q+w,y,z,q+w*.4,y,z+h,q-w*.6<x?x:q-w*.6,y,z+h)}}
// merevítő bordák a +x oldalon
function ribsX(c,K,t,x,y,dy,z,h,n){for(let i=1;i<n;i++){const q=y+dy*i/n;K.quad(c,t.STEEL_D[0],x,q-.07,z,x,q+.07,z,x,q+.07,z+h,x,q-.07,z+h);c.strokeStyle=HIL;c.lineWidth=1;c.beginPath();K.mv(c,x+.005,q-.07,z);K.ln(c,x+.005,q-.07,z+h);c.stroke()}}
// panel-körvonal (ajtó, szerelőnyílás) kilinccsel a +x oldalon
function panelX(c,K,x,y,z,w,h){c.strokeStyle=SHD;c.lineWidth=Math.max(1,K.PJ.s*.06);c.beginPath();K.mv(c,x+.01,y,z);K.ln(c,x+.01,y,z+h);K.ln(c,x+.01,y+w,z+h);K.ln(c,x+.01,y+w,z);c.closePath();c.stroke();K.PJ.p(x+.02,y+w*.85,z+h*.5);c.fillStyle='#d8dce2';c.fillRect(K.PJ.X,K.PJ.Y,Math.max(1,K.PJ.s*.12),Math.max(1,K.PJ.s*.25))}
// tetőlemez: sötét acél, vékony sárgaréz peremmel és szegecsekkel
function lid(c,K,t,x,y,z,dx,dy,h){K.box(c,x,y,z,dx,dy,h,t.STEEL_D);c.strokeStyle=t.BRS[1];c.lineWidth=Math.max(1,K.PJ.s*.08);c.beginPath();K.mv(c,x+dx,y,z+h*.5);K.ln(c,x+dx,y+dy,z+h*.5);K.ln(c,x,y+dy,z+h*.5);c.stroke();rivX(c,K,x+dx+.01,y+.15,y+dy-.15,z+h*.5,Math.max(2,Math.round(dy*2.5)))}
// fordított csonkagúla-garat (felül nyitott): a két látható ferde fal és a sötét nyílás
function hopper(c,K,t,x,y,z,dx,dy,h,m){const S=t.STEEL;K.quad(c,'#141518',x-m,y-m,z+h,x+dx+m,y-m,z+h,x+dx+m,y+dy+m,z+h,x-m,y+dy+m,z+h);
 K.quad(c,S[1],x+dx,y,z,x+dx,y+dy,z,x+dx+m,y+dy+m,z+h,x+dx+m,y-m,z+h);K.quad(c,S[0],x,y+dy,z,x+dx,y+dy,z,x+dx+m,y+dy+m,z+h,x-m,y+dy+m,z+h);
 c.strokeStyle=t.BRS[1];c.lineWidth=Math.max(1,K.PJ.s*.08);c.beginPath();K.mv(c,x+dx+m,y-m,z+h);K.ln(c,x+dx+m,y+dy+m,z+h);K.ln(c,x-m,y+dy+m,z+h);c.stroke()}
// nyomásmérő óra a +x oldalon (a mutató a szalag sebességével áll)
function gauge(c,K,x,y,z,v){K.PJ.p(x,y,z);const X=K.PJ.X,Y=K.PJ.Y,r=Math.max(2,K.PJ.s*.32);c.fillStyle='#8a6a1a';c.beginPath();c.arc(X,Y,r*1.2,0,6.2832);c.fill();c.fillStyle='#f4f0e4';c.beginPath();c.arc(X,Y,r,0,6.2832);c.fill();
 const a=2.4+v*1.4;c.strokeStyle='#a8281c';c.lineWidth=Math.max(1,r*.18);c.beginPath();c.moveTo(X,Y);c.lineTo(X+Math.cos(a)*r*.85,Y+Math.sin(a)*r*.85);c.stroke()}
// küllős tárcsa a +y oldalon (forog)
function wheelY(c,K,t,x,y,z,r,a,C){K.discY(c,x,y,z,r,20,0,0,C[1]);K.discY(c,x,y+.01,z,r*.86,20,0,0,C[0]);c.strokeStyle=C[2];c.lineWidth=Math.max(1,K.PJ.s*.12);c.beginPath();for(let k=0;k<3;k++){const b=a+k*1.0472;K.mv(c,x-Math.cos(b)*r*.8,y+.02,z-Math.sin(b)*r*.8);K.ln(c,x+Math.cos(b)*r*.8,y+.02,z+Math.sin(b)*r*.8)}c.stroke();K.discY(c,x,y+.03,z,r*.2,8,0,0,t.BRS[1])}
function lampTop(c,K,x,y,z,col,on){K.cylV(c,x,y,z,.16,.24,on?BULB_ON:BULB_OFF);if(!on)return;K.PJ.p(x,y,z+.15);c.globalCompositeOperation='lighter';c.globalAlpha=.5;c.fillStyle=col;c.beginPath();c.arc(K.PJ.X,K.PJ.Y,K.PJ.s*.65,0,6.2832);c.fill();c.globalAlpha=1;c.globalCompositeOperation='source-over'}
const BULB_ON=['#ffd050','#e0a020','#fff4b0'],BULB_OFF=['#6a5a30','#4a3e20','#8a7a50'];
const H={err:'',
 // mozdulatlan rész: a három gépház (a gyorsítótárba)
 static(c,t,K,lb){const b=t.BELT,S=t.STEEL,D=t.STEEL_D,B=t.BRS;
  // feladó garat a szalag elején (a műhely felől)
  {const x=b[0]-1.2,y=b[1]-.6,dx=2.4,dy=2.8,h=2.4;K.box(c,x-.15,y-.15,0,dx+.3,dy+.3,.3,D);K.box(c,x,y,.3,dx,dy,h-.3,S);ribsX(c,K,t,x+dx,y,dy,.3,h-.3,3);rivX(c,K,x+dx+.01,y+.1,y+dy-.1,h-.15,7);rivY(c,K,y+dy+.01,x+.1,x+dx-.1,h-.15,6);
   hazY(c,K,t,y+dy+.01,x,dx,.3,.3);panelX(c,K,x+dx,y+.4,.7,.9,1.2);gauge(c,K,x+dx+.02,y+2.1,1.6,0);hopper(c,K,t,x+.3,y+.3,h,dx-.6,dy-.6,1.1,.55);
   K.cylV(c,x+.4,y+.4,h,.12,.9,D)}
  // törő-osztályozó a szalag közepén
  {const px=t.PROC[0],pw=t.PROC[1],x=px,y=b[1]-.6,dy=b[4]+1.2,h=2.8;K.box(c,x-.2,y-.2,0,pw+.4,dy+.4,.35,D);K.box(c,x,y,.35,pw,dy,h-.35,S);ribsX(c,K,t,x+pw,y,dy,.35,h-.35,4);
   rivX(c,K,x+pw+.01,y+.1,y+dy-.1,.5,8);rivX(c,K,x+pw+.01,y+.1,y+dy-.1,h-.15,8);rivY(c,K,y+dy+.01,x+.1,x+pw-.1,h-.15,10);hazX(c,K,t,x+pw+.01,y,dy,.35,.32);hazY(c,K,t,y+dy+.01,x,pw,.35,.32);
   lid(c,K,t,x-.1,y-.1,h,pw+.2,dy+.2,.22);K.winR(c,x+pw+.01,y+.5,1.3,1.1,.7,GLS);c.strokeStyle=B[1];c.lineWidth=Math.max(1,K.PJ.s*.08);c.beginPath();K.mv(c,x+pw+.02,y+.5,1.3);K.ln(c,x+pw+.02,y+1.6,1.3);K.ln(c,x+pw+.02,y+1.6,2);K.ln(c,x+pw+.02,y+.5,2);c.closePath();c.stroke();
   hopper(c,K,t,x+.7,y+.4,h+.22,pw-1.4,dy-.8,1,.45);
   // motor a ház mellett (+y irányban), szíj a lendkerékhez
   K.box(c,x+pw-1.3,y+dy+.9,0,1.2,1,.35,D);K.box(c,x+pw-1.2,y+dy+1,.35,1,.8,.9,t.COP);for(let i=1;i<4;i++){c.strokeStyle=SHD;c.lineWidth=1;c.beginPath();K.mv(c,x+pw-.2,y+dy+1+i*.2,.45);K.ln(c,x+pw-.2,y+dy+1+i*.2,1.15);c.stroke()}
   // kapcsolószekrény
   K.box(c,x+pw+.2,y+dy-.9,0,.5,.8,1.6,S);panelX(c,K,x+pw+.7,y+dy-.85,.15,.7,1.35)}
  // hajtófej a szalag végén: ház, kiöntő csúszda a halom felé, hajtómotor
  {const x=b[2]-1,y=b[1]-1.4,dx=3,dy=3,h=2.6;K.box(c,x-.15,y-.15,0,dx+.3,dy+.3,.3,D);K.box(c,x,y,.3,dx,dy,h-.3,S);ribsX(c,K,t,x+dx,y,dy,.3,h-.3,3);rivX(c,K,x+dx+.01,y+.1,y+dy-.1,h-.15,8);rivY(c,K,y+dy+.01,x+.1,x+dx-.1,h-.15,8);
   hazX(c,K,t,x+dx+.01,y,dy,.3,.3);lid(c,K,t,x-.08,y-.08,h,dx+.16,dy+.16,.18);panelX(c,K,x+dx,y+.4,.6,1,1.4);
   const cx0=x+.7,cx1=x+2.3;K.quad(c,D[2],cx0,y+dy,1.9,cx1,y+dy,1.9,cx1-.2,y+dy+1.6,1.05,cx0+.2,y+dy+1.6,1.05);K.quad(c,D[0],cx1,y+dy,1.9,cx1,y+dy,2.3,cx1-.2,y+dy+1.6,1.4,cx1-.2,y+dy+1.6,1.05);
   K.box(c,x+dx+.1,y+.2,0,1,1.2,.3,D);K.box(c,x+dx+.2,y+.3,.3,.8,1,.8,t.COP)}},
 // mozgó rész képkockánként: lendkerék és szíjtárcsa (sp = a szalag üzeme 0..1), jelzőfények, csillogó érc a garatban
 dyn(c,t,K,tt,sp){const b=t.BELT,B=t.BRS,S=t.STEEL;sp=Number.isFinite(sp)?Math.max(0,Math.min(1,sp)):0;tt=Number.isFinite(tt)?tt:0;ROT=(ROT+sp*(t.FLY_SP||3)/60)%6.2832;
  const px=t.PROC[0],pw=t.PROC[1],y=b[1]-.6,dy=b[4]+1.2,yf=y+dy+.02,sh=sp*.03*Math.sin(tt*40);
  wheelY(c,K,t,px+1.2+sh,yf,1.55,1.05,ROT,B);// lendkerék a törőn
  K.discY(c,px+pw-.7,y+dy+1.81,.8,.28,10,0,0,S[1]);c.strokeStyle='#1a1b1e';c.lineWidth=Math.max(1,K.PJ.s*.1);c.beginPath();K.mv(c,px+1.2,yf+.03,2.6);K.ln(c,px+pw-.7,y+dy+1.82,1.08);K.mv(c,px+1.2,yf+.03,.5);K.ln(c,px+pw-.7,y+dy+1.82,.52);c.stroke();// szíj a motorhoz
  wheelY(c,K,t,b[2]+1.6,b[1]+1.62,1.3,.6,-ROT*1.6,B);// a hajtófej szíjtárcsája
  // csillogó érc a garatokban
  for(let k=0;k<2;k++){const hx=k?px+.9:b[0]-.6,hy=k?y+.6:b[1]-.1,hz=k?3.4:2.9,hw=k?pw-1.8:1.6,hd=k?dy-1.2:2;for(let i=0;i<6;i++){K.PJ.p(hx+hs(i+k*9)*hw,hy+hs(i+k*9+3)*hd,hz+hs(i+k*7)*.15);const tw=.5+.5*Math.sin(tt*3+i*1.7+k);c.fillStyle=i%3?t.ORE[0]:t.ORE[2];c.globalAlpha=sp>0?.6+.4*tw:.75;const q=Math.max(1,K.PJ.s*(.28+.12*hs(i+k)));c.fillRect(K.PJ.X-q/2,K.PJ.Y-q/2,q,q*.8)}}c.globalAlpha=1;
  // jelzőfények: munka közben zöld és forgó sárga, álló helyzetben piros
  const on=sp>.05;lampTop(c,K,px+.3,y+.3,3.02,on?t.SIG[0]:t.SIG[1],true);lampTop(c,K,b[2]+1.6,b[1]-1.1,2.78,'#ffb020',on&&Math.sin(tt*7)>0);
  K.PJ.p(px+pw+.71,y+dy-.5,1.25);const q=Math.max(1,K.PJ.s*.16);c.fillStyle=on?t.SIG[0]:'#2a3a2a';c.fillRect(K.PJ.X,K.PJ.Y,q,q);c.fillStyle=!on||Math.sin(tt*2)>.6?t.SIG[1]:'#3a2020';c.fillRect(K.PJ.X,K.PJ.Y+q*2,q,q)}
};
W.HPLANT=H;
})(typeof window!=='undefined'?window:globalThis);
