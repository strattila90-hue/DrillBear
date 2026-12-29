/* render/doomfx.js – a pusztulás jelenetének rajza (js/doom.js): lángoló, gyűrődő gép szúrólángokkal; villanás; omló kövek,
   por; parázsló roncs. A tűzgolyót, az üreget és a repülő darabokat a render/boomfx.js (BMFX) rajzolja. A részecskék és kövek előre lefoglalt tömbökben vannak, a fényfoltok előre sült képek: képkockánként nincs foglalás. */
(function(W){
'use strict';
const D=W.DOOMDATA,C=W.DOOMC,ST=8,NP=D.NP,h=C.h01,rn=(a,b)=>a+Math.random()*(b-a);
const P=new Float32Array(NP*ST);// x, y (m, a robbanás helyétől), vx, vy, kor, élet, méret, fajta: 0 szikra, 1 füst, 2 láng, 3 por
const RL=8,R=new Float32Array(D.ROCKS*RL),HV=new Uint8Array(D.ROCKS),Q={x:0,y:0,dx:0,dy:0};
let live=0,acc=0,I=null,smoke=null,ry=0,rate=1;
const M=()=>DOOM.M;
function add(x,y,vx,vy,l,r,k){const i=(live++%NP)*ST;P[i]=x;P[i+1]=y;P[i+2]=vx;P[i+3]=vy;P[i+4]=0;P[i+5]=l;P[i+6]=r;P[i+7]=k}
// lágy sötét füstpamacs, egyszer
function bake(){if(smoke||!W.document)return;const c=document.createElement('canvas');c.width=c.height=96;const g=c.getContext('2d');if(!g)return;for(let i=0;i<9;i++){const a=i*.698,r=i?17:0,x=48+Math.cos(a)*r,y=48+Math.sin(a)*r,z=i?20+8*h(i,3):34,q=g.createRadialGradient(x,y,0,x,y,z);q.addColorStop(0,'rgba(30,26,24,.5)');q.addColorStop(1,'rgba(30,26,24,0)');g.fillStyle=q;g.fillRect(0,0,96,96)}smoke=c}
// a gép a pontja -> világbeli eltérés a robbanás helyétől
const wx=(a,b)=>M()[0]*a+M()[2]*b,wy=(a,b)=>M()[1]*a+M()[3]*b;
const FX={P,R,
 prep(B){P.fill(0);live=0;acc=0;bake();if(W.NUKFX&&NUKFX.prepSp)NUKFX.prepSp();BMFX.prep();rate=W.Gov?Gov.rate():1},
 // a robbanás pillanata: az üreg a gép közepénél nyílik, a roncs az aljára kerül, a kövek a mennyezetéről hullanak
 blast(B){P.fill(0);HV.fill(0);const w=DOOM.mark(),b=BMFX.O;BMFX.blast(M(),B.kind==='nuke'?NUK.O.k:0,B.d);const r=BOOMD.PIT_R*b.k,q=DOOM.lay(w,r);DOOM.set(q,b.x+Math.cos(q.a)*6*q.s,b.y+r*.42+Math.sin(q.a)*6*q.s);
  I=WRFX.rocks(B.d);WRFX.wreck();WRFX.layout(R,q,WRFX.seed(b.x,b.y));ry=r;
  for(let i=0;i<D.ROCKS;i++){const o=i*RL,u=(M()[4]+R[o]-b.x)/r,top=b.y-r*BOOMD.PIT_FLAT*Math.sqrt(Math.max(.08,1-u*u))*.95;R[o+5]=Math.max(1,M()[5]+R[o+1]-top)}},
 // megérkezik a hang: lökéshullám-gyűrű és omló járat a gép mögött
 shock(B){if(!W.SHK)return;const m=M();SHK.boom(BMFX.O.x,BMFX.O.y,1);
  for(let s=8+ry*1.1;s<46;s+=2.4){C.back(Q,S.tr,S.x,S.depth,s);if(Q.y<2)break;SHK.cave(Q.x,Q.y,Math.abs(Q.dy)>.5,1.9,D.FALL_S-D.SOUND_S+(s-15)*.05)}
  for(let i=0;i<46;i++){const a=rn(0,6.283),v=rn(4,17);add(wx(rn(-10,0),0),wy(rn(-10,0),0),Math.cos(a)*v,Math.sin(a)*v-3,rn(.5,1.5),rn(.05,.12),0)}},
 step(B,t,dt){if(t<0)BMFX.warm(B.d);else BMFX.step(dt);acc+=dt*60*rate;const u=C.ss(B.t/D.PRE_S),low=DOOM.low();
  while(acc>=1){acc--;
   if(t<0){if(Math.random()<.3+.7*u){const a=rn(-12.4,-1),b=rn(-1.7,1.7);add(wx(a,b),wy(a,b),rn(-.5,.5),rn(-3.4,-1.2),rn(.35,.85),rn(.5,1)*(.6+.7*u),2)}
    if(Math.random()<.22)add(wx(rn(-12,-2),0),wy(rn(-12,-2),0)-1,rn(-.5,.5),rn(-3,-1.4),rn(1.2,2.4),rn(.8,1.4),1);
    if(Math.random()<.1+.25*u){const a=rn(-12,-1);for(let k=0;k<4;k++)add(wx(a,0),wy(a,0),rn(-5,5),rn(-6,1),rn(.25,.7),.05,0)}}
   else if(t>D.SMASH_S&&t<9){if(Math.random()<.16){const a=rn(-11,-1);add(wx(a,rn(-1,1)),wy(a,rn(-1,1)),rn(-.3,.3),rn(-2,-.8),rn(.4,.8),rn(.35,.7),2)}
    if(Math.random()<.06)add(wx(rn(-11,-1),0),wy(rn(-11,-1),0),rn(-.4,.4),rn(-1.9,-.8),rn(1.6,3),rn(.6,1.1),1);
    if(t<5&&t>D.FALL_S&&Math.random()<.14)add(wx(rn(-14,0),0)+rn(-2,2),wy(rn(-14,0),0)+rn(-2,1),rn(-1,1),rn(-.8,.6),rn(1.1,2.2),rn(1.2,2.4),3)}}
  for(let i=0;i<P.length;i+=ST){if(!(P[i+5]>0))continue;P[i+4]+=dt;if(P[i+4]>=P[i+5]){P[i+5]=0;continue}P[i]+=P[i+2]*dt;P[i+1]+=P[i+3]*dt;const k=P[i+7];if(k===0)P[i+3]+=9*dt;else{const q=Math.exp(-dt*(k===3?1.3:.5));P[i+2]*=q;P[i+3]*=q}}
  if(t>0)for(let i=0;i<D.ROCKS;i++){const o=i*RL;if(HV[i]||i%3===2||t<R[o+4]||C.drop(t-R[o+4],R[o+5])<1)continue;HV[i]=1;if(!low&&W.NET)NET.shake=Math.max(NET.shake||0,.05+.13*R[o+2]);add(R[o],R[o+1],rn(-1.4,1.4),-.6,rn(.9,1.8),R[o+2]*.9,3)}},
 draw(V){const B=W.DMG&&DMG.B;if(!B||!V.SX)return;const x=V.x,k=V.K,m=M(),X=V.SX(m[4]),Y=V.SY(m[5]);
  if(B.kind==='crush'){if(B.podT>0)POD.draw(x,V,B.podT,X,Y,m,k);return}
  const t=B.t-D.PRE_S;
  x.save();if(t<=0){FX.burn(x,V,B,X,Y,m,k);BMFX.vents(x,V,B,X,Y,m,k)}else{BMFX.under(x,V,t);FX.after(x,V,t,X,Y,m,k);if(t>D.SMASH_S)BMFX.shards(x,V);BMFX.over(x,V,t);FX.fall(x,V,t,X,Y,k);if(t<=D.SMASH_S)BMFX.shards(x,V)}FX.parts(x,X,Y,k);if(t<=0)POD.draw(x,V,B.podT||0,X,Y,m,k);x.restore()},
 // ég és gyűrődik; a réseken a riasztás vörös fénye
 burn(x,V,B,X,Y,m,k){const u=C.ss((B.t-D.TAKE_S*.5)/(D.PRE_S-D.TAKE_S*.5)),al=DOOM.low()?.6:.5+.5*Math.sin(B.t*7.5);
  x.save();x.transform(m[0]*k,m[1]*k,m[2]*k,m[3]*k,X,Y);if(B.t>=D.TAKE_S){const o=WRFX.body(x,u*.86,0);WRFX.folds(x,o,u*.86,.55+.5*u)}
  if(W.NUKFX&&NUKFX.glow){x.globalCompositeOperation='lighter';for(let i=0;i<5;i++)NUKFX.glow(x,3,-11.2+i*2.3,(h(i,41)-.5)*1.6,1.5,.75,(.25+.6*u)*al);for(let i=0;i<6;i++)NUKFX.glow(x,2,-11.6+i*2.1,(h(i,42)-.5)*2,1.6,1.1,u*(.35+.25*Math.sin(B.t*11+i*2)))}
  x.restore();if(V.lamp)V.lamp(X+wx(-6,0)*k,Y+wy(-6,0)*k,(12+5*u)*k,.45+.2*u)},
 // a roncs a füst mögött tűnik elő, a kövek később rázuhannak
 after(x,V,t,X,Y,m,k){const b=WRFX._w,a=C.ss((t-D.WRECK_S)/.6);if(a<.01)return;x.save();x.globalAlpha=a;x.transform(m[0]*k,m[1]*k,m[2]*k,m[3]*k,X,Y);if(b)x.drawImage(b,D.X0,-D.HALF-.7,D.X1-D.X0,2*D.HALF+1.4);WRFX.ember(x,t,Math.max(.34,1.1-t*.12)*a);x.restore()},
 fall(x,V,t,X,Y,k){x.globalAlpha=1;
  if(I&&I.length)for(let i=0;i<D.ROCKS;i++){const o=i*RL;if(t<R[o+4]||i%3===2)continue;WRFX.stone(x,I,R,o,X,Y,k,C.drop(t-R[o+4],R[o+5]))}
  if(V.lamp)V.lamp(X+wx(-5,0)*k,Y+wy(-5,0)*k,15*k,Math.max(.6,1-t*.06))},
 parts(x,X,Y,k){const N=W.NUKFX;for(let p=0;p<2;p++){x.globalCompositeOperation=p?'lighter':'source-over';for(let i=0;i<P.length;i+=ST){if(!(P[i+5]>0))continue;const q=P[i+7];if((q===1||q===3)===!!p)continue;const u=P[i+4]/P[i+5],px=X+P[i]*k,py=Y+P[i+1]*k,r=P[i+6]*k;
    if(q===1){if(smoke){const z=r*(1+u*1.7);x.globalAlpha=.62*(1-u)*Math.min(1,u*5);x.drawImage(smoke,px-z,py-z,z*2,z*2)}}
    else if(q===3){if(N&&N.glow)N.glow(x,4,px,py,r*(1.1+u*1.5),r*(.9+u*1.2),.34*(1-u))}
    else if(q===2){if(N&&N.glow){const z=r*(1-u*.55);N.glow(x,u<.35?1:u<.7?2:3,px,py-z*.5*u,z*.72,z*1.35,.85*(1-u))}}
    else{x.globalAlpha=1-u;x.strokeStyle=u<.45?'#ffe9a8':'#ff8a30';x.lineWidth=Math.max(1,P[i+6]*k);x.beginPath();x.moveTo(px,py);x.lineTo(px-P[i+2]*k*.04,py-P[i+3]*k*.04);x.stroke()}}}
  x.globalAlpha=1;x.globalCompositeOperation='source-over'},
 // az egész képernyő: egyetlen, rövid villanás
 hud(V){const B=W.DMG&&DMG.B;if(!B||B.kind==='crush')return;const f=C.flash(B.t-D.PRE_S,DOOM.low());if(!(f>0))return;const x=V.x;x.save();x.globalAlpha=f;x.fillStyle='#fffdf4';x.fillRect(0,0,V.w,V.h);x.restore()}
};
W.DFXR=FX;
if(W.on){on('world.front',V=>{try{FX.draw(V)}catch(e){if(W.DBG)DBG.err='doomfx: '+(e.message||e)}});on('hud2',V=>FX.hud(V))}
})(typeof window!=='undefined'?window:globalThis);
