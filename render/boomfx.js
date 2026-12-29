/* render/boomfx.js – a robbanás rajza (BMFX): előre kiszámított tűzgolyó és szúrólángok (assets/scene/boom.webp), kiszakított, izzó peremű üreg,
   lökéshullám, szétrepülő páncéldarabok. A menetet a js/doom.js adja, a hívó a render/doomfx.js; számok data/boom.js, képletek core/physics/boom.js.
   A kép és a sütött lapok csak a jelenet alatt élnek; ha a kép hiányzik, lágy fényfoltok pótolják. Képkockánként nincs foglalás. */
(function(W){
'use strict';
const D=W.BOOMD,C=W.BOOMC,E=W.DOOMDATA,ss=W.DOOMC.ss,h=W.DOOMC.h01,TAU=Math.PI*2,SH=D.SHEET,cl=(v,a,b)=>v<a?a:v>b?b:v;
const P=new Float32Array(D.PARTS*C.ST),O={x:0,y:0,k:1,hx:0,hy:-1},Q={x:0,y:0,dx:0,dy:0},PZ=120,PC=5,PP=40;
let im=null,pit=null,rim=null,bits=null,stage=0,tok=0;
const cv=(w,q)=>{const c=document.createElement('canvas');c.width=w;c.height=q;return c};
// a szabálytalan üregfal sugara az a szögnél, m
const wall=(a,i)=>D.PIT_R+1.1*Math.sin(a*3+1)+.8*Math.sin(a*5+2.3)+.9*(h(i%90,7)-.5)+.5*Math.sin(a*11);
function edge(x,k){for(let i=0;i<=90;i++){const a=i/90*TAU,r=k*wall(a,i);if(i)x.lineTo(Math.cos(a)*r,Math.sin(a)*r*D.PIT_FLAT);else x.moveTo(Math.cos(a)*r,Math.sin(a)*r*D.PIT_FLAT)}x.closePath()}
function crack(x,i,f){let a=(i+h(i,1))/D.CRACKS*TAU,r=D.PIT_R-1;const l=(1.5+5.2*h(i,2))*f;x.beginPath();x.moveTo(Math.cos(a)*r,Math.sin(a)*r);for(let j=0;j<5;j++){r+=l/5;a+=(h(i,j+5)-.5)*.2;x.lineTo(Math.cos(a)*r,Math.sin(a)*r)}}
// az üreg két lapja: a kőzet (pit) és az izzás (rim); I: a réteg kőtömbjei (WRFX.rocks)
function bakePit(I){const p=D.PIT_PPM,H=D.PIT_HALF,s=2*H*p;pit=cv(s,s);rim=cv(s,s);const x=pit.getContext('2d'),y=rim.getContext('2d');if(!x||!y)return;for(const q of[x,y]){q.translate(H*p,H*p);q.scale(p,p);q.lineJoin=q.lineCap='round'}
 for(let i=0;i<D.CRACKS;i++){crack(x,i,1);x.lineWidth=.12+.16*h(i,3);x.strokeStyle='#0a0604';x.stroke()}
 x.beginPath();edge(x,1.06);x.fillStyle='rgba(12,7,4,.55)';x.fill();x.beginPath();edge(x,1);const g=x.createRadialGradient(0,0,2,0,0,9.6);for(const[o,c]of[[0,'#040303'],[.72,'#0b0705'],[.9,'#1c100a'],[1,'#33201a']])g.addColorStop(o,c);x.fillStyle=g;x.fill();
 for(let i=0;i<D.STONES;i++){const a=h(i,61)*TAU,r=wall(a,Math.round(a/TAU*90))*(.97+.1*h(i,62)),z=.4+.85*h(i,63);x.save();x.translate(Math.cos(a)*r,Math.sin(a)*r*D.PIT_FLAT);x.rotate(h(i,64)*6);if(I&&I.length)x.drawImage(I[i%I.length],-z,-z,2*z,2*z);x.restore()}
 // a kövek belső oldala kormos
 x.save();x.beginPath();edge(x,1.02);x.clip();const k=x.createRadialGradient(0,0,6,0,0,10);k.addColorStop(0,'rgba(6,3,2,.9)');k.addColorStop(1,'rgba(6,3,2,.15)');x.fillStyle=k;x.fillRect(-11,-11,22,22);x.restore();
 for(const[w,c]of[[1.7,'rgba(150,26,4,.25)'],[.9,'rgba(226,72,10,.38)'],[.38,'rgba(255,150,44,.6)'],[.12,'rgba(255,226,150,.8)']]){y.beginPath();edge(y,.985);y.lineWidth=w;y.strokeStyle=c;y.stroke()}
 for(let i=0;i<D.CRACKS;i+=2){crack(y,i,.7);y.lineWidth=.3;y.strokeStyle='rgba(200,50,5,.35)';y.stroke();y.lineWidth=.1;y.strokeStyle='rgba(255,150,50,.8)';y.stroke()}}
// a repülő darabok a gép festett képéből vannak kivágva, tépett, izzó éllel
function bakeBits(){const pic=W.WRFX&&WRFX.pic?WRFX.pic():null;bits=cv(PZ*PC,PZ*Math.ceil(D.PARTS/PC));const x=bits.getContext('2d');if(!x)return;
 for(let i=0;i<D.PARTS;i++){const w=1+1.5*h(i,71),q=.8+1.1*h(i,72);x.save();x.translate((i%PC+.5)*PZ,((i/PC|0)+.5)*PZ);x.scale(PP,PP);x.beginPath();for(let j=0;j<8;j++){const a=j/8*TAU,m=.62+.45*h(i*8+j,73);x.lineTo(Math.cos(a)*w*.6*m,Math.sin(a)*q*.6*m)}x.closePath();
  x.save();x.clip();if(pic){const k=pic.width/(E.X1-E.X0);x.drawImage(pic,(.08+.8*h(i,74))*pic.width,pic.height*(.2+.35*h(i,75)),2.6*k,1.9*k,-1.3,-.95,2.6,1.9)}else{x.fillStyle='#6f4630';x.fillRect(-2,-2,4,4)}x.fillStyle='rgba(10,5,2,.35)';x.fillRect(-2,-2,4,4);x.restore();
  x.lineWidth=.09;x.strokeStyle='#120a06';x.stroke();x.lineWidth=.035;x.strokeStyle='rgba(255,128,44,.6)';x.stroke();x.restore()}}
function load(){const my=++tok;if(typeof Image==='undefined')return;const i=new Image(),set=q=>{if(my===tok)im=q;else if(q.close)q.close()};
 i.onload=()=>{if(my!==tok)return;if(W.createImageBitmap)createImageBitmap(i).then(set,()=>set(i));else set(i)};i.onerror=()=>{};i.src=D.IMG}
const FX={O,P,
 held:()=>(im?1:0)+(pit?1:0)+(rim?1:0)+(bits?1:0),
 prep(){FX.free();stage=0;load()},
 free(){tok++;if(im&&im.close)im.close();im=pit=rim=bits=null},
 // a lapok az égés alatt, külön képkockákban sülnek, hogy a robbanás pillanatában ne akadjon meg a kép
 warm(d){stage++;if(stage===6&&W.WRFX)WRFX.wreck();else if(stage===12)bakePit(W.WRFX?WRFX.rocks(d):null);else if(stage===18)bakeBits()},
 // a robbanás pillanata: az üreg helye és léptéke, a darabok kilövése; m: a gép helyzete (DOOM.M), r: a motor robbanásánál az üreg sugara
 blast(m,r,d){O.x=m[4]-m[0]*6;O.y=m[5]-m[1]*6;O.k=r>0?cl(r/D.PIT_R,D.PIT_K[0],D.PIT_K[1]):1;const l=Math.sqrt(m[0]*m[0]+m[1]*m[1])||1;O.hx=-m[0]/l;O.hy=-m[1]/l;if(!pit)bakePit(W.WRFX?WRFX.rocks(d):null);if(!bits)bakeBits();C.toss(P,D.PARTS,7)},
 /* KÉPKOCKA */
 step(dt){C.fly(P,D.PARTS,dt,D.PIT_R-.8)},
 // a tűzgolyó f. kockája az aktuális rendszer (0,0) pontja körül, r félmérettel
 fire(x,f,r,a){if(a<.01||r<1)return;if(!im)return FX.soft(x,f,r,a);const i=Math.floor(f),u=f-i,A=x.globalAlpha,z=SH.W;
  x.globalAlpha=A*a;x.drawImage(im,i%SH.COLS*z,(i/SH.COLS|0)*z,z,z,-r,-r,2*r,2*r);if(u>.02&&i<SH.BALL-1){x.globalAlpha=A*a*u;x.drawImage(im,(i+1)%SH.COLS*z,((i+1)/SH.COLS|0)*z,z,z,-r,-r,2*r,2*r)}x.globalAlpha=A},
 soft(x,f,r,a){const N=W.NUKFX;if(!N||!N.glow)return;const A=x.globalAlpha,q=f<9?1:f<18?2:f<25?3:4;N.glow(x,q,0,0,r*.62,r*.62,a*.9);if(f<14)N.glow(x,f<7?0:1,0,0,r*.36,r*.36,a);x.globalAlpha=A},
 // szúróláng a (0,0) pontból a +x irányba; L hossz, w magasság, képpont; ph: fázis
 jet(x,L,w,a,t,ph){if(a<.01||L<2)return;const A=x.globalAlpha,N=W.NUKFX;if(!im){if(N&&N.glow){N.glow(x,2,L*.42,0,L*.46,w*.24,a*.8);N.glow(x,1,L*.28,0,L*.3,w*.15,a);x.globalAlpha=A}return}
  const f=(t*D.JET_FPS+ph)%SH.JET,i=Math.floor(f),z=SH.W;x.globalAlpha=A*a;x.drawImage(im,i%SH.COLS*z,SH.JY+(i/SH.COLS|0)*SH.JH,z,SH.JH,0,-w/2,L,w);x.globalAlpha=A},
 // a robbanás előtt a gép résein kitörő lángok; m: a gép rajzának mátrixa, X, Y: az orra a képen
 vents(x,V,B,X,Y,m,k){const J=D.JETS;for(let i=0;i<J.length;i++){const j=J[i],L=C.vent(j,B.t);if(!(L>0))continue;const l=L*(1+.07*Math.sin(B.t*31+i*2)),px=X+(m[0]*j.X+m[2]*j.Y)*k,py=Y+(m[1]*j.X+m[3]*j.Y)*k;
   x.save();x.transform(m[0]*k,m[1]*k,m[2]*k,m[3]*k,X,Y);x.translate(j.X,j.Y);x.rotate(j.A);FX.jet(x,l,Math.max(1.1,l*D.JET_W),1,B.t,i*7);FX.jet(x,l*.72,Math.max(.8,l*D.JET_W*.8),.8,B.t,i*7+11);x.restore();
   if(W.NUKFX&&NUKFX.glow){x.globalCompositeOperation='lighter';NUKFX.glow(x,0,px,py,k*.5,k*.5,.7);NUKFX.glow(x,2,px,py,k*(1.4+l*.2),k*(1.4+l*.2),.35);x.globalAlpha=1;x.globalCompositeOperation='source-over'}
   if(V.lamp)V.lamp(px,py,(5+l*1.2)*k,.42)}},
 // az üreg alakja és a felszín fölötti szabad tér: ide juthat a láng
 clip(x,X,Y,z,V){x.beginPath();x.save();x.translate(X,Y);x.scale(z,z);edge(x,1);x.restore();if(V.Ys>0)x.rect(-9,-9,V.w+18,V.Ys+9);x.clip()},
 // az üreg, az izzó perem, a lökéshullám
 under(x,V,t){const k=V.K,X=V.SX(O.x),Y=V.SY(O.y),g=C.ball(t),z=k*O.k*(.2+.8*g),q=D.PIT_HALF*z,ht=Math.exp(-t/2.2),low=V.Ys>0;
  x.save();if(low){x.beginPath();x.rect(-9,V.Ys,V.w+18,V.h+9);x.clip()}
  if(pit){x.globalAlpha=Math.min(1,t*12);x.drawImage(pit,X-q,Y-q,2*q,2*q)}
  x.globalCompositeOperation='lighter';if(W.NUKFX&&NUKFX.glow){NUKFX.glow(x,3,X,Y,z*20,z*19,.75*ht);NUKFX.glow(x,2,X,Y,z*14,z*13,.5*ht)}if(rim){x.globalAlpha=Math.min(1,1.25*Math.exp(-t/D.COOL_S));x.drawImage(rim,X-q,Y-q,2*q,2*q)}
  for(let i=0;i<D.WAVES;i++){const r=(t-i*D.WAVE_GAP)*D.WAVE_V;if(r<=0||r>D.WAVE_R)continue;const a=(1-r/D.WAVE_R)*(i?.35:.9);x.globalCompositeOperation='source-over';x.globalAlpha=a*.45;x.strokeStyle='#0a0502';x.lineWidth=k*1.6;x.beginPath();x.arc(X,Y,Math.max(1,(r-1.4)*k),0,TAU);x.stroke();
   x.globalCompositeOperation='lighter';x.globalAlpha=a*.8;x.strokeStyle='#ffe3b0';x.lineWidth=k*.35;x.beginPath();x.arc(X,Y,r*k,0,TAU);x.stroke()}
  x.restore();if(V.lamp)V.lamp(X,Y,k*(30*ht+11),Math.max(.5,ht))},
 // a járaton végigvágó láng: szeletei követik a megtett utat (js/doom.js DOOM.M helyzete előtti nyomvonal)
 shaft(x,V,t){const J=D.SHAFT,u=C.gust(J,t-J.T0);if(u<.01)return;const k=V.K,L=C.jet(J.D,J.P)*O.k*u,N=J.N,ds=L/N,w=J.W*(.75+.25*u);
  for(let i=0;i<N;i++){W.DOOMC.back(Q,S.tr,S.x,S.depth,6+4.5*O.k+i*ds);if(!im){if(W.NUKFX&&NUKFX.glow){x.globalCompositeOperation='lighter';NUKFX.glow(x,i<4?1:2,V.SX(Q.x),V.SY(Q.y),k*2.6,k*2.6,u*(1-i/N)*.8);x.globalAlpha=1;x.globalCompositeOperation='source-over'}continue}
   x.save();x.translate(V.SX(Q.x),V.SY(Q.y));x.rotate(Math.atan2(Q.dy,Q.dx));for(let p=0;p<2;p++){const f=Math.floor((t*D.JET_FPS+p*9)%SH.JET),z=SH.W/N,s=p?.8:1;x.globalAlpha=Math.min(1,u*1.6)*(p?.75:1);x.drawImage(im,f%SH.COLS*SH.W+i*z,SH.JY+(f/SH.COLS|0)*SH.JH,z,SH.JH,0,-w*s*k/2,ds*k+1,w*s*k)}x.restore();
   if(V.lamp&&i%4===1)V.lamp(V.SX(Q.x),V.SY(Q.y),k*9,u*.8)}},
 // a repedésekből kivágó lángnyelvek; a járat irányába eső kimarad
 veins(x,V,t){const J=D.VEIN,k=V.K,X=V.SX(O.x),Y=V.SY(O.y);for(let i=0;i<J.N;i++){const u=C.gust(J,t-J.T0-i*J.GAP);if(u<.01)continue;const a=(i+.15+.7*h(i,81))/J.N*TAU,c=Math.cos(a),s=Math.sin(a);if(c*O.hx+s*O.hy>.86)continue;const L=C.jet(J.D,J.P)*O.k*u*(.7+.5*h(i,82)),r=D.PIT_R*.93*O.k;
   if(V.Ys>0&&Y+s*r*k<V.Ys)continue;x.save();x.translate(X+c*r*k,Y+s*r*D.PIT_FLAT*k);x.rotate(a);FX.jet(x,L*k,L*k*.3,Math.min(1,u*1.5),t,i*5);x.restore()}},
 // a tűzgolyó és a füstje; az üregen kívülre csak az első pillanatban csap ki
 over(x,V,t){const k=V.K,X=V.SX(O.x),Y=V.SY(O.y),g=C.ball(t),R=D.PIT_R*O.k*k,sm=1-ss((t-D.SMOKE_S[0])/D.SMOKE_S[1])*D.SMOKE_A,out=1-ss((t-D.OUT_S[0])/D.OUT_S[1]),up=Math.max(0,t-D.SMOKE_S[0]);
  FX.shaft(x,V,t);FX.veins(x,V,t);
  for(let q=0;q<2;q++){if(q&&out<.02)continue;const a=(q?out*.75:1)*sm;x.save();if(!q)FX.clip(x,X,Y,k*O.k*Math.max(.05,g),V);
   x.save();x.translate(X,Y-up*1.6*k);x.rotate(.5);FX.fire(x,C.frame(t),R*(D.BALL_K+t*.04),a);x.restore();x.translate(X+1.2*k,Y+(1.5-up*2.4)*k);x.rotate(3.4);FX.fire(x,C.frame(t*.92-.05),R*(D.BALL_K2+t*.05),.9*a);x.restore()}},
 // a felszín fölé emelkedő gombafelhő (sekély robbanás): száron felszívódó tűz és füst, fölötte gördülő kalap; H: magasság, w: a kalap félszélessége, f: áttűnés
 cloud(x,X,Y,H,w,t,f){const F=C.frame(t*.62);for(let i=0;i<4;i++){const u=(i+.4)/4;x.save();x.translate(X+Math.sin(i*2.3+t*.7)*w*.08,Y-H*u);x.rotate(i*1.9+t*.12);FX.fire(x,Math.min(SH.BALL-1,F+3-i),w*(.95-.2*u),f*.95);x.restore()}
  for(let i=0;i<3;i++){x.save();x.translate(X+(i-1)*w*.62,Y-H-(i===1?w*.34:0));x.rotate(i*2.4+(i-1)*t*.22);FX.fire(x,F,w*(i===1?1.35:1.12),f);x.restore()}},
 // a szétrepülő darabok
 shards(x,V){if(!bits)return;const k=V.K*O.k,X=V.SX(O.x),Y=V.SY(O.y);for(let i=0;i<D.PARTS;i++){const o=i*C.ST,z=1.5*k*(D.PART_S[0]+(D.PART_S[1]-D.PART_S[0])*h(i,80));x.save();x.translate(X+P[o]*k,Y+P[o+1]*k);x.rotate(P[o+4]);x.drawImage(bits,i%PC*PZ,(i/PC|0)*PZ,PZ,PZ,-z,-z,2*z,2*z);x.restore()}}
 /* VÉGE */
};
W.BMFX=FX;
})(typeof window!=='undefined'?window:globalThis);
