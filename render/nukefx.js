/* render/nukefx.js – a nukleáris jellegű robbanás rajza a világban (V.SX, V.SY): túltöltődő fúrófej, kettős villanás, izzó üreg, lökéshullám és
   repedések a kőzetben, a járaton visszacsapó láng, sekélyen gombafelhő, végül beomló mennyezet. Időzítés: js/nuke.js.
   A fényeket előre elkészített képek adják, a részecskék előre lefoglalt tömbökben vannak: képkockánként nincs foglalás. */
(function(W){
'use strict';
const K=W.WRECK,TAU=Math.PI*2,cl=(v,a,b)=>v<a?a:v>b?b:v,ss=u=>{u=cl(u,0,1);return u*u*(3-2*u)};
const h01=(i,j)=>{const v=Math.sin(i*91.7+j*47.3+3.1)*43758.5453;return v-Math.floor(v)};
const NC=44,SEG=6,NP=150,ST=8,NR=26,RS=7,G=9.81;
const CR=new Float32Array(NC*SEG*2),P=new Float32Array(NP*ST),R=new Float32Array(NR*RS);// repedések (egységsugár); részecske: x,y,vx,vy,kor,élet,méret,fajta; kő: x,y,vy,méret,szög,indulás,áll-e
const C={t:'nuk',x:0,d:0,rx:1,ry:1};// az alakja azonos a js/caves.js üregével
let sp=null,live=0,hx=0,hy=-1,up=0;// up: ennyivel emelkedik a kamera, hogy a felszín fölötti felhő is látszódjon, a rajz egységeiben
// lágy fényfoltok: fehér, sárga, narancs, vörös, füst
function sprites(){sp=[];if(!W.document||!document.createElement)return;for(const c of['255,255,255','255,226,140','255,132,34','196,30,8','112,86,66']){const q=document.createElement('canvas');q.width=q.height=128;const g=q.getContext('2d');if(!g)return;const r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,`rgba(${c},1)`);r.addColorStop(.35,`rgba(${c},.72)`);r.addColorStop(.7,`rgba(${c},.2)`);r.addColorStop(1,`rgba(${c},0)`);g.fillStyle=r;g.fillRect(0,0,128,128);sp.push(q)}}
function glow(x,i,px,py,rx,ry,a){if(!sp[i]||a<=.004)return;x.globalAlpha=a>1?1:a;x.drawImage(sp[i],px-rx,py-ry,rx*2,ry*2)}
function add(x,y,vx,vy,L,r,k){const i=(live++%NP)*ST;P[i]=x;P[i+1]=y;P[i+2]=vx;P[i+3]=vy;P[i+4]=0;P[i+5]=L;P[i+6]=r;P[i+7]=k}
const rn=(a,b)=>a+Math.random()*(b-a);
const FX={
 prep(){if(!sp)sprites();live=0;P.fill(0);const o=NUK.O,b=DMG.B;C.x=b.x;C.d=b.d;C.rx=o.k;C.ry=o.k*K.CAV_FLAT;
  for(let i=0;i<NC;i++){let a=(i+h01(i,1))/NC*TAU,r=.97;const l=(.25+.75*h01(i,2))*(o.crack/o.k-1);for(let j=0;j<SEG;j++){CR[(i*SEG+j)*2]=Math.cos(a)*r;CR[(i*SEG+j)*2+1]=Math.sin(a)*r;r+=l/(SEG-1);a+=(h01(i,j+5)-.5)*.22}}
  for(let i=0;i<NR;i++){const q=i*RS,u=(h01(i,31)-.5)*1.5;R[q]=u*C.rx;R[q+1]=-C.ry*Math.sqrt(Math.max(.1,1-u*u))*.96;R[q+2]=0;R[q+3]=.3+h01(i,32)*1.05;R[q+4]=h01(i,33)*TAU;R[q+5]=K.NK_FALL_S+h01(i,34)*2.4;R[q+6]=0}},
 step(t,dt){const o=NUK.O;
  if(t>0&&t<1.1)for(let n=0;n<3;n++){const a=Math.random()*TAU,v=rn(8,26);add(Math.cos(a)*C.rx*.5,Math.sin(a)*C.ry*.5,Math.cos(a)*v,Math.sin(a)*v,rn(.5,1.6),rn(.06,.16),0)}
  if(t>.15&&t<1.6){add(hx*2,hy*2,hx*rn(14,34)+rn(-2,2),hy*rn(14,34)+rn(-2,2),rn(.7,1.5),rn(1,1.9),2)}// visszacsapó láng a járatban
  if(t>1.2&&t<7&&Math.random()<dt*16)add(rn(-.7,.7)*C.rx,C.ry*.5,rn(-.6,.6),rn(-2.6,-.9),rn(1.2,2.8),rn(.05,.12),0);
  if(t>K.NK_FALL_S&&t<7&&Math.random()<dt*12)add(rn(-.8,.8)*C.rx,rn(.2,.75)*C.ry,rn(-1,1),rn(-.7,0),rn(1.6,3.2),rn(.9,2),1);
  for(let i=0;i<P.length;i+=ST){if(P[i+5]<=0)continue;P[i+4]+=dt;const k=Math.exp(-dt*(P[i+7]===0?1.1:1.7));P[i]+=P[i+2]*dt;P[i+1]+=P[i+3]*dt;P[i+2]*=k;P[i+3]*=k;if(P[i+4]>P[i+5])P[i+5]=0}
  for(let i=0;i<R.length;i+=RS){if(t<R[i+5]||R[i+6])continue;R[i+2]+=G*dt;R[i+1]+=R[i+2]*dt;R[i+4]+=dt*1.6;const u=R[i]/C.rx,f=C.ry*Math.sqrt(Math.max(.05,1-u*u))*.8-R[i+3]*.45-h01(i,40)*C.ry*.16;if(R[i+1]>=f){R[i+1]=f;R[i+6]=1;if(W.NET&&!(W.NAT&&NAT.reduced()))NET.shake=Math.max(NET.shake||0,.12);add(R[i],f,rn(-1,1),-.6,1.4,1.1,1)}}},
 // sekély robbanásnál a kamera a lökés után felemelkedik a felszínig és kissé távolodik
 cam(t,dt){const L=W.LOOK;if(!L||!(up>0)||!L.ok())return;const k=1-Math.exp(-dt*1.9),on=t>.5;if(!on)return;L.last=Date.now();const z=Math.max(L.minZ(),K.NK_ZOOM);L.z+=(z-L.z)*k;L.py+=(up-L.py)*k},
 draw(V){const B=W.DMG&&DMG.B;if(!B||B.kind!=='nuke'||!V.SX||!sp)return;const x=V.x,k=V.K,t=B.t-K.NK_PRE_S,X=V.SX(B.x),Y=V.SY(B.d),m=V.bm;
  if(m&&t<=0){const l=Math.hypot(m.a,m.b)||1;hx=-m.a/l;hy=-m.b/l}if(t<=0){const vh=W.LOOK?LOOK.C()[1]*2:V.h;up=NUK.O.vent>0&&B.d<K.NK_CAM_M?Math.max(0,vh*.8-V.Ys):0}// a járat iránya: a gép fara felé
  x.save();x.lineJoin='round';x.lineCap='round';if(t<=0)FX.pre(x,X,Y,k,B.t/K.NK_PRE_S,V.ts||0);else FX.blast(x,X,Y,k,t,V);x.restore()},
 // a fej belülről izzik fel: fényszálak a réseken, remegő kékesfehér mag
 pre(x,X,Y,k,u,ts){x.globalCompositeOperation='lighter';const f=.85+.15*Math.sin(ts/23),a=u*u;glow(x,2,X,Y,k*(3+9*a),k*(3+9*a),.55*u*f);glow(x,1,X,Y,k*(1.5+4*a),k*(1.5+4*a),.8*u*f);glow(x,0,X,Y,k*(.6+2.4*a),k*(.6+2.4*a),u*f);
  x.fillStyle='#fff3cf';for(let i=0;i<14;i++){const an=h01(i,50)*TAU+ts*.00025*(i%2?1:-1),l=k*(2+13*a*h01(i,51)),w=.03+.05*h01(i,52);x.globalAlpha=.55*u*(.5+.5*Math.sin(ts/40+i*2));x.beginPath();x.moveTo(X,Y);x.lineTo(X+Math.cos(an-w)*l,Y+Math.sin(an-w)*l);x.lineTo(X+Math.cos(an+w)*l,Y+Math.sin(an+w)*l);x.closePath();x.fill()}},
 blast(x,X,Y,k,t,V){const o=NUK.O,g=NUK.grow(t),h=BLAST.heat(t),l=NUK.light(t),RX=C.rx*k,RY=C.ry*k,cg=ss((t-.05)/1.5);
  // repedések: a lökéshullám után nyílnak, izzanak, majd elsötétülnek
  if(o.vent>0){x.save();x.beginPath();x.rect(0,Math.max(0,V.Ys),V.w,V.h);x.clip()}
  for(let p=0;p<2;p++){x.globalCompositeOperation=p?'lighter':'source-over';x.strokeStyle=p?'#ff7a22':'#0a0604';x.globalAlpha=p?.8*h*cg:.9;for(let i=0;i<NC;i++){const n=1+(SEG-1)*cg,q=i*SEG*2;x.lineWidth=k*(p?.1:.22)*(.5+h01(i,3));x.beginPath();x.moveTo(X+CR[q]*RX*g,Y+CR[q+1]*RY*g);for(let j=1;j<SEG&&j<n;j++)x.lineTo(X+CR[q+j*2]*RX*Math.max(g,.2),Y+CR[q+j*2+1]*RY*Math.max(g,.2));x.stroke()}}
  if(o.vent>0)x.restore();
  // átforrósodott kőzet az üreg körül
  x.globalCompositeOperation='lighter';glow(x,3,X,Y,RX*2.1*g,RY*2.1*g,.9*h);glow(x,2,X,Y,RX*1.6*g,RY*1.6*g,.8*h);if(V.lamp)V.lamp(X,Y,Math.max(RX,RY)*2.4,h);
  // az üreg: olvadt perem, benne sötétedő tér és fehérről vörösre hűlő gáz
  x.globalCompositeOperation='source-over';x.globalAlpha=1;CAV.blob(x,C,V,g);x.fillStyle='#0b0706';x.fill();x.lineWidth=k*(.5+.7*h);x.strokeStyle='#5a1505';x.stroke();x.globalCompositeOperation='lighter';x.lineWidth=k*(.25+.5*h);x.strokeStyle='#ff8a2a';x.globalAlpha=cl(h*1.7,0,1);x.stroke();
  x.save();CAV.blob(x,C,V,g);x.clip();glow(x,3,X,Y,RX*1.5,RY*1.6,h*1.9);glow(x,2,X,Y,RX*1.35,RY*1.45,(h-.22)*2);glow(x,1,X,Y,RX*1.3,RY*1.4,(h-.5)*2.4);glow(x,0,X,Y,RX*1.4,RY*1.5,(h-.68)*3.4+l*.4);
  // olvadék az alján és lecsöppenő kőzetüveg
  glow(x,2,X,Y+RY*.82,RX*.95,RY*.34,cl(h*2.4+.12,0,.9));x.fillStyle='#ff9a3a';for(let i=0;i<12;i++){const u=(h01(i,60)-.5)*1.7,ph=(t*(.25+.3*h01(i,61))+h01(i,62))%1,top=-RY*Math.sqrt(1-u*u*.98);x.globalAlpha=cl(h*2.2,0,.9)*cl(t-1,0,1)*(1-ph*.6);x.beginPath();x.ellipse(X+u*RX,Y+top+ph*ph*RY*1.5,k*.09,k*(.12+.35*ph),0,0,TAU);x.fill()}x.restore();
  // a járat felé kicsapó lángnyelv
  const j=ss(t/.35)*(1-ss((t-1.1)/1.5));if(j>.01){const L=k*36*ss(t/.8);x.globalCompositeOperation='lighter';for(let i=0;i<9;i++){const u=(i+.5)/9,q=L*u;glow(x,u<.3?1:2,X+hx*q,Y+hy*q,k*(2.7-1.1*u),k*(2.7-1.1*u),j*(1-u*.75)*.75)}}
  // lökéshullámok a kőzetben: világos nyomásfront, mögötte sötét, meglazult sáv
  for(let i=0;i<3;i++){const r=(t-i*.16)*30;if(r<=0||r>75)continue;const a=(1-r/75)*(i?.35:.8);x.globalCompositeOperation='source-over';x.globalAlpha=a*.5;x.strokeStyle='#0a0502';x.lineWidth=k*1.5;x.beginPath();x.arc(X,Y,Math.max(1,(r-1.3)*k),0,TAU);x.stroke();x.globalCompositeOperation='lighter';x.globalAlpha=a;x.strokeStyle='#ffe3b0';x.lineWidth=k*.4;x.beginPath();x.arc(X,Y,r*k,0,TAU);x.stroke()}
  if(o.vent>0)FX.cloud(x,X,V.Ys,k,t,V);
  // beomló mennyezet
  x.globalCompositeOperation='source-over';for(let i=0;i<R.length;i+=RS){if(t<R[i+5])continue;const s=R[i+3]*k;x.save();x.translate(X+R[i]*k,Y+R[i+1]*k);x.rotate(R[i+4]);x.globalAlpha=1;x.fillStyle=i%2?'#2b2019':'#3a2c21';x.beginPath();x.moveTo(-s*.55,-s*.2);x.lineTo(-s*.1,-s*.5);x.lineTo(s*.5,-s*.28);x.lineTo(s*.45,s*.32);x.lineTo(-s*.25,s*.42);x.closePath();x.fill();x.globalAlpha=cl(h*1.6,0,.75)+.12;x.strokeStyle='#ff8436';x.lineWidth=Math.max(1,k*.09);x.stroke();x.restore()}
  // szikrák, por, láng
  for(let i=0;i<P.length;i+=ST){if(P[i+5]<=0)continue;const u=P[i+4]/P[i+5],q=P[i+7],px=X+P[i]*k,py=Y+P[i+1]*k,r=P[i+6]*k;if(q===0){x.globalCompositeOperation='lighter';x.globalAlpha=1-u;x.strokeStyle=u<.4?'#fff0b8':'#ff8a30';x.lineWidth=Math.max(1,r);x.beginPath();x.moveTo(px,py);x.lineTo(px-P[i+2]*k*.04,py-P[i+3]*k*.04);x.stroke()}else{x.globalCompositeOperation=q===2?'lighter':'source-over';glow(x,q===2?(u<.4?1:2):4,px,py,r*(1.2+u*1.6),r*(1.2+u*1.6),(q===2?.6:.5)*(1-u))}}},
 // sekély robbanás: a gáz kitör, a felszín fölé gombafelhő emelkedik
 cloud(x,X,Y0,k,t,V){const o=NUK.O,q=t-.35;if(q<=0||Y0<-40*k)return;const s=.55+.6*o.vent,H=k*s*(24*(1-Math.exp(-q*.75))),w=k*s*(2.4+8.5*ss(q/3.4)),h=BLAST.heat(q*1.4),f=1-ss((q-6)/2.5);
  for(let p=0;p<2;p++){x.globalCompositeOperation=p?'lighter':'source-over';for(let i=0;i<11;i++){const u=i/10;glow(x,p?2:4,X+Math.sin(i*2.1+t*.9)*k*.35,Y0-H*u,k*s*(2.7+2.4*(1-u)*(1-u)+1.4*u*u),k*s*3,f*(p?h*.75*(1-u*.4):.85))}
   // a kalap: gördülő gyűrű, fölötte kupola
   for(let i=0;i<16;i++){const a=i/16*TAU+t*.45,cx=Math.cos(a)*w,cy=Math.sin(a)*w*.26,b=.85+.3*h01(i,70);glow(x,p?(h>.6?1:2):4,X+cx,Y0-H+cy,w*.72*b,w*.58*b,f*(p?h*.55*(.6-.4*Math.sin(a)):.9))}
   for(let i=0;i<9;i++){const u=(i-4)/4,b=.8+.35*h01(i,71);glow(x,p?2:4,X+u*w*.8,Y0-H-w*.42*Math.sqrt(1-u*u*.9),w*.66*b,w*.56*b,f*(p?h*.4:.9))}
   for(let i=0;i<10;i++){const u=(i-4.5)/4.5;glow(x,p?3:4,X+u*w*2.2*ss(q/1.6),Y0-k*.8,k*s*2.2,k*s*1.1,f*(p?h*.4:.55)*(1-u*u*.6))}}},
 // a kettős villanás az egész képen; „kevesebb mozgás” mellett csak halvány derengés
 hud(V){const B=W.DMG&&DMG.B;if(!B||B.kind!=='nuke')return;const t=B.t-K.NK_PRE_S,x=V.x,low=W.NAT&&NAT.reduced();x.save();
  if(t<=0){const u=B.t/K.NK_PRE_S;x.globalAlpha=(t>-K.NK_GAP_S?.6:.38*u);x.fillStyle='#050201';x.fillRect(0,0,V.w,V.h);x.restore();return}
  const l=NUK.light(t),h=BLAST.heat(t);x.globalCompositeOperation='lighter';x.globalAlpha=h*(low?.1:.26);x.fillStyle='#ff6a1c';x.fillRect(0,0,V.w,V.h);x.globalCompositeOperation='source-over';x.globalAlpha=l*(low?.22:.93);x.fillStyle='#fffaf0';x.fillRect(0,0,V.w,V.h);x.restore()},
 text(V,a){const x=V.x,o=NUK.O;x.fillStyle=`rgba(255,196,120,${a})`;x.fillText('Hatóerő: '+NUK.num(o.w)+' kt · magnitúdó: '+NUK.num(o.mb),V.w/2,V.h*.42+68)}
};
W.NUKFX=FX;
if(W.on)on('world.front',V=>{try{FX.draw(V)}catch(e){if(W.DBG)DBG.err='nukefx: '+(e.message||e)}});
})(typeof window!=='undefined'?window:globalThis);
