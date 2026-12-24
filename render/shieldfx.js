/* render/shieldfx.js – a pajzs-hőkamera rajza a játék anyagaival: műszerüveg mögött a játék festett gépe (JTN oldalképe, a megvett szintekkel
   és festéssel), rajta a hő izzó vasként; körülötte négy réteg szegecselt lemez; végigfutó lámpafény, és a helyén kivágott körmetszet.
   Csak olvas (js/shield.js SHD). Képkockánként nincs foglalás: a gép képe a panel nyitásakor sül, a hőkép kis, újrahasznosított ImageData.
   Ha a festett gép nem süthető (nincs WebGL), a rézszínű vonalrajz marad. */
(function(W){
'use strict';
const K=W.SHELLDATA,TAU=Math.PI*2,NC=64,HW=96,HH=16,SEG=30,SWEEP_S=7,X_L=-15.6,X_R=2.9,YH=3.75,ACC='#ECC078',ST=['#8FD06A','#F0B44A','#FF5A42'],cl=(v,a,b)=>v<a?a:v>b?b:v;
const h01=(i,j)=>{const v=Math.sin(i*127.1+j*311.7+7.3)*43758.5453;return v-Math.floor(v)};
// rétegek színe kívülről: kopólemez (vörösréz), hőszigetelés (pergamen), nyomástartó héj (acél), belső bélés (bronz); [fény, alap, árnyék]
const LC=[['#E59A6E','#A8502F','#4d2013'],['#F0E3C4','#B9A57E','#5d5038'],['#D3D7DC','#858C96','#363b42'],['#E3BE7E','#9C7A4D','#443218']];
// hőpaletta: hideg vas, vörösizzás, narancs, sárga, fehérizzás
const ST0=[[0,40,46,48],[.35,74,58,42],[.55,150,52,22],[.75,232,106,26],[.9,255,186,70],[1,255,242,208]],PR=new Uint8Array(NC*3),PC=[];
for(let i=0;i<NC;i++){const t=i/(NC-1);let a=0;while(a<ST0.length-2&&t>ST0[a+1][0])a++;const p=ST0[a],q=ST0[a+1],k=(t-p[0])/(q[0]-p[0]);for(let c=0;c<3;c++)PR[i*3+c]=Math.round(p[c+1]+(q[c+1]-p[c+1])*k);PC.push('rgb('+PR[i*3]+','+PR[i*3+1]+','+PR[i*3+2]+')')}
const ix=q=>q===q?cl(Math.round(q*(NC-1)),0,NC-1):0;
// a géptest fél magassága az x helyen
const rad=x=>x<-13.72?0:x<-13.1?1.2+(x+13.72)*.97:x<-5.55?1.8:x<-4.7?1.45:x<-1.7?1.8:x<.72?1.8*(.72-x)/2.42:0;
const elem=x=>{for(let i=0;i<K.N;i++)if(x<K.X1[i])return i;return K.N-1};
const mid=i=>(K.X0[i]+K.X1[i])/2;
// a pajzsív pontjai: a testet d távolságban követő sokszög, SEG egyforma szegmens, szegmensenként 3 pont
const PX=[-13.1,-1.7,.72,-1.7,-13.1,-13.72,-13.72,-13.1],PY=[-1.8,-1.8,0,1.8,1.8,1.2,-1.2,-1.8],AR=[];
for(let r=0;r<4;r++){const d=.42+(3-r)*.33,x=[-13.1-d*.4,-1.7+d*.55,.72+d*1.25,-1.7+d*.55,-13.1-d*.4,-13.72-d,-13.72-d,-13.1-d*.4],y=[-1.8-d,-1.8-d,0,1.8+d,1.8+d,1.2+d*.4,-1.2-d*.4,-1.8-d];let Ln=0;const l=[];for(let i=0;i<7;i++){l.push(Math.hypot(x[i+1]-x[i],y[i+1]-y[i]));Ln+=l[i]}
 const at=(s,o,k)=>{let i=0;while(i<6&&s>l[i]){s-=l[i];i++}const u=Math.min(1,s/l[i]);o[k]=x[i]+(x[i+1]-x[i])*u;o[k+1]=y[i]+(y[i+1]-y[i])*u},a=new Float32Array(SEG*6);for(let j=0;j<SEG;j++)for(let k=0;k<3;k++)at((j+.03+k*.47)*Ln/SEG,a,j*6+k*2);AR.push(a)}
let shot=null,sk='',comp=null,cx2=null;
let hc=null,hx=null,im=null,base=null,bk='',sw=0;
const G={k:1,ox:0,cy:0,w:0,h:0};
function fit(c){const w=c.clientWidth||0,h=c.clientHeight||0,d=Math.min(2,W.devicePixelRatio||1),W2=Math.round(w*d),H2=Math.round(h*d);if(!(W2>0&&H2>0))return null;if(c.width!==W2||c.height!==H2){c.width=W2;c.height=H2}const x=c._x||(c._x=c.getContext('2d'));if(!x)return null;x.setTransform(d,0,0,d,0,0);x.globalAlpha=1;return x}
function hull(x){x.beginPath();for(let i=0;i<PX.length;i++)i?x.lineTo(PX[i],PY[i]):x.moveTo(PX[i],PY[i]);x.closePath()}
const ln=(x,...p)=>{x.beginPath();x.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)x.lineTo(p[i],p[i+1]);x.stroke()},ci=(x,a,b,r)=>{x.beginPath();x.arc(a,b,r,0,TAU);x.stroke()};
// a gép vonalrajza (méterben; méretenként egyszer)
function art(x){x.lineJoin='round';hull(x);x.stroke();
 for(let i=0;i<K.N-1;i++)ln(x,K.X1[i],-rad(K.X1[i]-.01),K.X1[i],rad(K.X1[i]-.01));
 for(let i=0;i<6;i++)ln(x,-13.2,-1+i*.3,-12.7,-1+i*.3);ln(x,-13.2,-1.2,-13.2,.7);ln(x,-12.7,-1.2,-12.7,.7);         // létra
 for(let i=0;i<3;i++){const a=-12+i*.72;ln(x,a,-1.25,a+.72,.35);ln(x,a+.72,-1.25,a,.35)}x.strokeRect(-12,-1.25,2.16,1.6);// rácsos nyílás
 x.beginPath();x.ellipse(-8.25,-.35,.62,1,0,0,TAU);x.stroke();x.beginPath();x.ellipse(-8.25,-.35,.46,.82,0,0,TAU);x.stroke();ci(x,-8.25,-.35,.24);ln(x,-8.49,-.35,-8.01,-.35);ln(x,-8.25,-.59,-8.25,-.11); // ajtó
 x.strokeRect(-7.2,-.95,1.05,.6);ln(x,-13.4,.8,-5.7,.8);ln(x,-13.4,1.3,-5.7,1.3);for(let i=0;i<14;i++)ln(x,-13.2+i*.54,1.3,-12.95+i*.54,.8);// hordócsiga
 for(const s of[-1.32,1.45]){x.strokeRect(-6.9,s-.13,1.7,.26);ln(x,-5.2,s,-3.5,s);ci(x,-3.5,s,.15);ci(x,-6.95,s,.15)}   // munkahengerek
 ci(x,-5.1,0,.55);ci(x,-5.1,0,.26);x.strokeRect(-3.7,-.72,1.75,1.3);for(const a of[-3.25,-2.4]){ci(x,a,-.07,.3);for(let i=0;i<8;i++){const q=i*TAU/8;ln(x,a+Math.cos(q)*.3,-.07+Math.sin(q)*.3,a+Math.cos(q)*.4,-.07+Math.sin(q)*.4)}}
 for(let i=1;i<7;i++){const a=-1.7+i*.36,r=rad(a),b=Math.max(-1.7,a-.75);x.beginPath();x.moveTo(a,-r);x.quadraticCurveTo(a-.12,0,b,rad(b));x.stroke()}}
function build(w,h){const d=Math.min(2,W.devicePixelRatio||1),k=w+'x'+h+'@'+d;if(bk===k)return;bk=k;base=document.createElement('canvas');base.width=Math.round(w*d);base.height=Math.round(h*d);const x=base.getContext('2d');if(!x)return;x.scale(d,d);
 x.strokeStyle='rgba(217,247,196,.06)';x.lineWidth=1;for(let a=.5;a<w;a+=16)ln(x,a,0,a,h);for(let b=.5;b<h;b+=16)ln(x,0,b,w,b);
 x.save();x.translate(G.ox,G.cy);x.scale(G.k,G.k);
 if(shot){const S=shot.S,B=shot.B;x.imageSmoothingQuality='high';x.drawImage(shot.c,0,0,shot.c.width,shot.c.height,B[0],B[1],B[2]-B[0],B[3]-B[1])}
 else{x.fillStyle='#2a2420';hull(x);x.fill();x.strokeStyle=ACC;x.lineWidth=1.15/G.k;art(x)}
 x.restore();comp=document.createElement('canvas');comp.width=base.width;comp.height=base.height;cx2=comp.getContext('2d');cx2.setTransform(d,0,0,d,0,0)}
// a játék festett oldalképe a gépről, a pajzson belüli rész; a szint vagy a festés változásakor készül újra
function snap(){const J=W.JTN,R=W.DRIG,V=W.GFX&&GFX.view;if(!J||!J.iso||!J.isoOk||!J.isoOk()||!V)return;const p=W.PNT&&PNT.st?PNT.st():null,k=(R&&R.k?R.k():0)+'|'+(p?p.c+p.s:'');if(shot&&sk===k)return;
 const t=document.createElement('canvas');t.width=V.width;t.height=V.height;if(!J.iso(t,40,[t.width/2,t.height/2],W.mach||mach,W.OUTL||OUTL))return;
 const S=J.S,T=W.TBM,li=T&&Number.isFinite(T.LIFT)?T.LIFT:W.JTDATA.LIFT/* a sült képen a test ennyivel van megemelve */,B=[-14,-2,1,2],w=Math.round((B[2]-B[0])*S.s),h=Math.round((B[3]-B[1])*S.s);if(!(w>8&&h>8))return;const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');/* csak a test: a futómű a járatban be van húzva */x.save();x.scale(S.s,S.s);x.translate(-B[0],-B[1]);x.scale(1.012,1.04);hull(x);x.restore();x.clip();x.drawImage(J.cv,B[0]*S.s+S.ox,(B[1]-li)*S.s+S.oy,w,h,0,0,w,h);shot={c,B,S};sk=k;bk=''}
function heat(q,t){if(!hc){hc=document.createElement('canvas');hc.width=HW;hc.height=HH;hx=hc.getContext('2d');im=hx&&hx.createImageData?hx.createImageData(HW,HH):null}if(!im||!im.data)return false;
 const D=im.data,x0=-13.72,dx=14.44/HW;for(let i=0;i<HW;i++){const x=x0+(i+.5)*dx,e=elem(x);let v=q[e];const n=x>mid(e)?Math.min(K.N-1,e+1):Math.max(0,e-1);if(n!==e)v+=(q[n]-v)*cl(Math.abs(x-mid(e))/Math.abs(mid(n)-mid(e)),0,1);
  for(let j=0;j<HH;j++){const y=Math.abs((j+.5)/HH*2-1),c=ix(v*(.62+.38*y)+Math.sin(i*.31+t*1.7+j*.6)*.018),o=(j*HW+i)*4;D[o]=PR[c*3];D[o+1]=PR[c*3+1];D[o+2]=PR[c*3+2];D[o+3]=Math.min(225,Math.max(0,(v-.2)*300))}}
 hx.putImageData(im,0,0);return true}
function plate(x,a,b){x.beginPath();x.moveTo(a[b],a[b+1]);x.lineTo(a[b+2],a[b+3]);x.lineTo(a[b+4],a[b+5]);x.stroke()}
function arcs(x,o,t,calm){const s=o.sq>=.8?2:o.sq>=.5?1:0;x.lineCap='butt';x.lineJoin='round';
 for(let r=0;r<4;r++){const a=AR[r],g=W.SHELL.ring(o.hp,r),c=LC[r];
  for(let j=0;j<SEG;j++){const b=j*6;if(!(g>=1||h01(j,r)<g)){x.globalAlpha=.5;x.strokeStyle='#000';x.lineWidth=.2;plate(x,a,b);continue}
   x.globalAlpha=1;x.strokeStyle=c[2];x.lineWidth=.27;plate(x,a,b);x.strokeStyle=c[1];x.lineWidth=.19;plate(x,a,b);x.strokeStyle=c[0];x.lineWidth=.05;plate(x,a,b);
   if(!(j%2)&&r!==1){x.fillStyle=c[2];x.beginPath();x.arc(a[b+2],a[b+3],.075,0,TAU);x.fill()}}}
 // nyomásnyilak: a terheléssel nőnek és közelednek
 const q=cl(o.sq,0,1);if(q>.02){x.fillStyle=ST[s];x.globalAlpha=.35+.6*q;for(let i=0;i<6;i++){const px=-12.4+i*2.1,l=.16+.2*q,y=3.62-(calm?0:((t*.6+i*.17)%1)*.14);for(let m=-1;m<=1;m+=2){x.beginPath();x.moveTo(px,m*(y-l));x.lineTo(px-l*.7,m*y);x.lineTo(px+l*.7,m*y);x.fill()}}}
 x.globalAlpha=1}
function slice(c,o,px,t,calm){const x=fit(c);if(!x)return;const w=c.clientWidth,h=c.clientHeight,cx=w/2,cy=h/2,R=Math.min(w,h)/2-5,e=elem(px),f=cl(rad(px)/1.8,.16,1),T=o.T[e],Ti=Math.min(K.CABIN_C,T);x.clearRect(0,0,w,h);
 x.strokeStyle='rgba(217,247,196,.16)';x.lineWidth=1;ci(x,cx,cy,R+3);ln(x,cx-R-4,cy,cx+R+4,cy);ln(x,cx,cy-R-4,cx,cy+R+4);
 const rr=R*f,b=rr*.135;for(let i=0;i<4;i++){const g=W.SHELL.ring(o.hp,i),r=rr-b*(i+.5),n=20,q=cl((W.SHELL.wall(T,Ti,i)/o.lim-.35)*1.3,0,.85),c=LC[i];for(let j=0;j<n;j++){const a=j*TAU/n+i*.1;if(!(g>=1||h01(j,i+9)<g)){x.globalAlpha=.55;x.strokeStyle='#000';x.lineWidth=b*.7;x.beginPath();x.arc(cx,cy,r,a+.03,a+TAU/n-.03);x.stroke();continue}
   x.globalAlpha=1;x.beginPath();x.arc(cx,cy,r,a+.03,a+TAU/n-.03);x.strokeStyle=c[2];x.lineWidth=b*.95;x.stroke();x.strokeStyle=c[1];x.lineWidth=b*.62;x.stroke();x.strokeStyle=c[0];x.lineWidth=b*.16;x.stroke();if(q>0){x.globalAlpha=q;x.strokeStyle=PC[ix(W.SHELL.wall(T,Ti,i)/o.lim)];x.lineWidth=b*.62;x.stroke()}}}
 x.globalAlpha=1;const ri=rr*.44;x.fillStyle='#17110d';x.beginPath();x.arc(cx,cy,ri,0,TAU);x.fill();x.strokeStyle=ACC;x.lineWidth=1;x.stroke();
 if(ri>9){const p=calm?0:t*(e===K.N-1||S.mode==='drill'?1.6:.25);ci(x,cx,cy,ri*.3);for(let i=0;i<6;i++){const a=p+i*TAU/6;ln(x,cx+Math.cos(a)*ri*.3,cy+Math.sin(a)*ri*.3,cx+Math.cos(a+.5)*ri*.86,cy+Math.sin(a+.5)*ri*.86)}}
 if(!calm){const a=t*1.9;x.globalAlpha=.5;x.strokeStyle='#ffe6b0';ln(x,cx,cy,cx+Math.cos(a)*(R+3),cy+Math.sin(a)*(R+3));x.globalAlpha=1}}
const SHFX={t:0,rad,pic:()=>shot?shot.c:null,lay:i=>LC[i][1],open(){try{snap()}catch(e){if(W.DBG)DBG.err='shieldfx: '+(e.message||e)}},
 hit(px){return G.k>0?elem((px-G.ox)/G.k):-1},
 // a kinyitott panel két vászna
 draw(c,c2,o,dt){if(!c)return;const x=fit(c);if(!x)return;const calm=!!(W.NAT&&NAT.reduced&&NAT.reduced()),w=c.clientWidth,h=c.clientHeight;SHFX.t+=dt;const t=SHFX.t;
  G.k=Math.min(w/(X_R-X_L),h/2/YH);G.ox=w/2-(X_L+X_R)/2*G.k;G.cy=h/2;build(w,h);
  let px;if(o.pick>=0)px=mid(o.pick);else if(calm)px=mid(3);else{sw=(sw+dt/SWEEP_S)%2;const u=sw<1?sw:2-sw;px=-13.4+u*13.6}o.at=elem(px);
  x.clearRect(0,0,w,h);x.save();x.translate(G.ox,G.cy);x.scale(G.k,G.k);arcs(x,o,t,calm);x.restore();
  if(cx2&&base){const y=cx2;y.globalCompositeOperation='source-over';y.globalAlpha=1;y.clearRect(0,0,w,h);y.drawImage(base,0,0,w,h);
   if(heat(o.Q,calm?0:t)){y.globalCompositeOperation='source-atop';y.imageSmoothingEnabled=true;y.globalAlpha=.62;y.drawImage(hc,G.ox-13.9*G.k,G.cy-2.2*G.k,14.8*G.k,4.4*G.k);}
   x.drawImage(comp,0,0,w,h)}
  // túlterhelt elem: vörös keret
  for(let i=0;i<K.N;i++)if(o.Q[i]>=K.CRIT_Q){x.globalAlpha=calm?.9:.55+.4*Math.sin(t*6);x.strokeStyle=ST[2];x.lineWidth=2;x.strokeRect(G.ox+K.X0[i]*G.k+1,G.cy-1.95*G.k,(K.X1[i]-K.X0[i])*G.k-2,3.9*G.k);x.globalAlpha=1}
  // letapogató sík
  const sx=G.ox+px*G.k;x.fillStyle='rgba(255,222,150,.15)';x.fillRect(sx-8,0,16,h);x.fillStyle='#ffe6b0';x.fillRect(sx-.75,0,1.5,h);
  x.strokeStyle='#ffe6b0';x.lineWidth=1.4;x.beginPath();x.ellipse(sx,G.cy,rad(px)*G.k*.28+2,rad(px)*G.k+2,0,0,TAU);x.stroke();
  if(c2)slice(c2,o,px,t,calm)},
 // a felső sáv kis gépe: elemenként a terhelés színe, körülötte a pajzs épsége
 mini(c,o){if(!c)return;let k=Math.round(o.hp);for(let i=0;i<K.N;i++)k=k*3+(o.Q[i]>=K.CRIT_Q?2:o.Q[i]>=K.WARN_Q?1:0);if(c._k===k&&c._w===c.clientWidth)return;const x=fit(c);if(!x)return;c._k=k;c._w=c.clientWidth;const w=c.clientWidth,h=c.clientHeight,s=(w-9)/14.44,cx=4+13.72*s,cy=h/2;x.clearRect(0,0,w,h);
  for(let i=0;i<K.N;i++){const q=o.Q[i],r=i===2?1.35:1.8,a=cx+K.X0[i]*s+.6,b=cx+K.X1[i]*s-.6;x.fillStyle=ST[q>=K.CRIT_Q?2:q>=K.WARN_Q?1:0];x.beginPath();if(i===4){x.moveTo(a,cy-1.8*s*1.25);x.lineTo(b,cy);x.lineTo(a,cy+1.8*s*1.25)}else x.rect(a,cy-r*s*1.25,b-a,2*r*s*1.25);x.fill()}
  x.strokeStyle=o.hp>60?ST[0]:o.hp>30?ST[1]:ST[2];x.lineWidth=1.5;x.beginPath();x.moveTo(1,h-1.5);x.lineTo(1+(w-2)*o.hp/100,h-1.5);x.stroke();x.beginPath();x.moveTo(1,1.5);x.lineTo(1+(w-2)*o.hp/100,1.5);x.stroke()}
};
W.SHFX=SHFX;
})(typeof window!=='undefined'?window:globalThis);
