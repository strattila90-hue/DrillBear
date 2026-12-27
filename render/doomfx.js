/* render/doomfx.js – a pusztulás jelenetének rajza (js/doom.js): lángoló, gyűrődő gép; fehér villanás fekete sziluettel és fénycsíkkal; omló kövek,
   por; parázsló roncs. A részecskék és kövek előre lefoglalt tömbökben vannak, a fényfoltok előre sült képek: képkockánként nincs foglalás. */
(function(W){
'use strict';
const D=W.DOOMDATA,C=W.DOOMC,ST=8,NP=D.NP,h=C.h01,rn=(a,b)=>a+Math.random()*(b-a);
const P=new Float32Array(NP*ST);// x, y (m, a robbanás helyétől), vx, vy, kor, élet, méret, fajta: 0 szikra, 1 füst, 2 láng, 3 por
const RL=8,R=new Float32Array(D.ROCKS*RL),HV=new Uint8Array(D.ROCKS),Q={x:0,y:0,dx:0,dy:0};
const view={w:0,h:0,X:0,Y:0,K:0};let live=0,acc=0,I=null,smoke=null,rate=1;
const M=()=>DOOM.M;
function add(x,y,vx,vy,l,r,k){const i=(live++%NP)*ST;P[i]=x;P[i+1]=y;P[i+2]=vx;P[i+3]=vy;P[i+4]=0;P[i+5]=l;P[i+6]=r;P[i+7]=k}
// lágy sötét füstpamacs, egyszer
function bake(){if(smoke||!W.document)return;const c=document.createElement('canvas');c.width=c.height=96;const g=c.getContext('2d');if(!g)return;for(let i=0;i<9;i++){const a=i*.698,r=i?17:0,x=48+Math.cos(a)*r,y=48+Math.sin(a)*r,z=i?20+8*h(i,3):34,q=g.createRadialGradient(x,y,0,x,y,z);q.addColorStop(0,'rgba(30,26,24,.5)');q.addColorStop(1,'rgba(30,26,24,0)');g.fillStyle=q;g.fillRect(0,0,96,96)}smoke=c}
// a gép a pontja -> világbeli eltérés a robbanás helyétől
const wx=(a,b)=>M()[0]*a+M()[2]*b,wy=(a,b)=>M()[1]*a+M()[3]*b;
const FX={P,R,
 prep(B){P.fill(0);live=0;acc=0;bake();if(W.NUKFX&&NUKFX.prepSp)NUKFX.prepSp();rate=W.Gov?Gov.rate():1},
 // a villanás pillanata: a képernyő fehér, most sül meg a roncs és a kő
 blast(B){P.fill(0);HV.fill(0);const w=(S.dm&&S.dm.pend&&S.dm.pend.wk)||DOOM.mark();if(B.kind==='nuke'){const q=DOOM.lay(w,NUK.O.k);DOOM.set(q,B.x+Math.cos(q.a)*6*q.s,B.d+NUK.O.k*WRECK.CAV_FLAT*.3+Math.sin(q.a)*6*q.s);return FX.bury(B,q)}FX.bury(B,w)},
 bury(B,w){
  I=WRFX.rocks(B.d);WRFX.wreck();WRFX.layout(R,w,WRFX.seed(M()[4],M()[5]))},
 // megérkezik a hang: lökéshullám-gyűrű és omló járat a gép mögött
 shock(B){if(!W.SHK)return;const m=M();if(B.kind!=='nuke')SHK.boom(m[4]+wx(-5,0),m[5]+wy(-5,0),1);
  for(let s=17;s<46;s+=2.4){C.back(Q,S.tr,S.x,S.depth,s);if(Q.y<2)break;SHK.cave(Q.x,Q.y,Math.abs(Q.dy)>.5,1.9,D.FALL_S-D.SOUND_S+(s-17)*.05)}
  for(let i=0;i<46;i++){const a=rn(0,6.283),v=rn(4,17);add(wx(rn(-10,0),0),wy(rn(-10,0),0),Math.cos(a)*v,Math.sin(a)*v-3,rn(.5,1.5),rn(.05,.12),0)}},
 step(B,t,dt){acc+=dt*60*rate;const u=C.ss(B.t/D.PRE_S),low=DOOM.low();
  while(acc>=1){acc--;
   if(t<0){if(Math.random()<.3+.7*u){const a=rn(-12.4,-1),b=rn(-1.7,1.7);add(wx(a,b),wy(a,b),rn(-.5,.5),rn(-3.4,-1.2),rn(.35,.85),rn(.5,1)*(.6+.7*u),2)}
    if(Math.random()<.22)add(wx(rn(-12,-2),0),wy(rn(-12,-2),0)-1,rn(-.5,.5),rn(-3,-1.4),rn(1.2,2.4),rn(.8,1.4),1);
    if(Math.random()<.1+.25*u){const a=rn(-12,-1);for(let k=0;k<4;k++)add(wx(a,0),wy(a,0),rn(-5,5),rn(-6,1),rn(.25,.7),.05,0)}}
   else if(t>D.SOUND_S&&t<9){if(Math.random()<.16){const a=rn(-11,-1);add(wx(a,rn(-1,1)),wy(a,rn(-1,1)),rn(-.3,.3),rn(-2,-.8),rn(.4,.8),rn(.35,.7),2)}
    if(Math.random()<.2)add(wx(rn(-11,-1),0),wy(rn(-11,-1),0),rn(-.4,.4),rn(-1.9,-.8),rn(1.6,3),rn(.9,1.6),1);
    if(t<5&&t>D.FALL_S&&Math.random()<.4)add(wx(rn(-14,0),0)+rn(-2,2),wy(rn(-14,0),0)+rn(-2,1),rn(-1,1),rn(-.8,.6),rn(1.1,2.2),rn(1.2,2.4),3)}}
  for(let i=0;i<P.length;i+=ST){if(!(P[i+5]>0))continue;P[i+4]+=dt;if(P[i+4]>=P[i+5]){P[i+5]=0;continue}P[i]+=P[i+2]*dt;P[i+1]+=P[i+3]*dt;const k=P[i+7];if(k===0)P[i+3]+=9*dt;else{const q=Math.exp(-dt*(k===3?1.3:.5));P[i+2]*=q;P[i+3]*=q}}
  if(t>0)for(let i=0;i<D.ROCKS;i++){const o=i*RL;if(HV[i]||t<R[o+4]||C.drop(t-R[o+4],R[o+5])<1)continue;HV[i]=1;if(!low&&W.NET)NET.shake=Math.max(NET.shake||0,.05+.13*R[o+2]);add(R[o],R[o+1],rn(-1.4,1.4),-.6,rn(.9,1.8),R[o+2]*.9,3)}},
 draw(V){const B=W.DMG&&DMG.B;if(!B||!V.SX)return;const x=V.x,k=V.K,m=M(),X=V.SX(m[4]),Y=V.SY(m[5]);view.w=V.w;view.h=V.h;view.X=X;view.Y=Y;view.K=k;
  if(B.kind==='crush'){if(B.podT>0)POD.draw(x,V,B.podT,X,Y,m,k);return}
  const t=B.t-D.PRE_S;if(t>D.RISE_S&&t<D.SOUND_S)return;// a fehér mögött nincs mit rajzolni
  x.save();if(t<=0)FX.burn(x,V,B,X,Y,m,k);else FX.after(x,V,t,X,Y,m,k);FX.parts(x,X,Y,k);if(t<=0)POD.draw(x,V,B.podT||0,X,Y,m,k);x.restore()},
 // ég és gyűrődik; a réseken a riasztás vörös fénye
 burn(x,V,B,X,Y,m,k){const u=C.ss((B.t-D.TAKE_S*.5)/(D.PRE_S-D.TAKE_S*.5)),al=DOOM.low()?.6:.5+.5*Math.sin(B.t*7.5);
  x.save();x.transform(m[0]*k,m[1]*k,m[2]*k,m[3]*k,X,Y);if(B.t>=D.TAKE_S){const o=WRFX.body(x,u*.86,0);WRFX.folds(x,o,u*.86,.55)}
  if(W.NUKFX&&NUKFX.glow){x.globalCompositeOperation='lighter';for(let i=0;i<5;i++)NUKFX.glow(x,3,-11.2+i*2.3,(h(i,41)-.5)*1.6,1.5,.75,(.25+.6*u)*al);for(let i=0;i<6;i++)NUKFX.glow(x,2,-11.6+i*2.1,(h(i,42)-.5)*2,1.6,1.1,u*(.35+.25*Math.sin(B.t*11+i*2)))}
  x.restore();if(V.lamp)V.lamp(X+wx(-6,0)*k,Y+wy(-6,0)*k,(13+7*u)*k,.55+.35*u)},
 after(x,V,t,X,Y,m,k){const b=WRFX._w;x.save();x.transform(m[0]*k,m[1]*k,m[2]*k,m[3]*k,X,Y);if(b)x.drawImage(b,D.X0,-D.HALF-.7,D.X1-D.X0,2*D.HALF+1.4);WRFX.ember(x,t,Math.max(.34,1.1-(t-D.SOUND_S)*.12));x.restore();
  if(I&&I.length)for(let i=0;i<D.ROCKS;i++){const o=i*RL;if(t<R[o+4])continue;WRFX.stone(x,I,R,o,X,Y,k,C.drop(t-R[o+4],R[o+5]))}
  if(V.lamp)V.lamp(X+wx(-5,0)*k,Y+wy(-5,0)*k,19*k,Math.max(.72,1-(t-D.SOUND_S)*.05))},
 parts(x,X,Y,k){const N=W.NUKFX;for(let p=0;p<2;p++){x.globalCompositeOperation=p?'lighter':'source-over';for(let i=0;i<P.length;i+=ST){if(!(P[i+5]>0))continue;const q=P[i+7];if((q===1||q===3)===!!p)continue;const u=P[i+4]/P[i+5],px=X+P[i]*k,py=Y+P[i+1]*k,r=P[i+6]*k;
    if(q===1){if(smoke){const z=r*(1+u*1.7);x.globalAlpha=.62*(1-u)*Math.min(1,u*5);x.drawImage(smoke,px-z,py-z,z*2,z*2)}}
    else if(q===3){if(N&&N.glow)N.glow(x,4,px,py,r*(1.1+u*1.5),r*(.9+u*1.2),.6*(1-u))}
    else if(q===2){if(N&&N.glow){const z=r*(1-u*.55);N.glow(x,u<.35?1:u<.7?2:3,px,py-z*.5*u,z*.72,z*1.35,.85*(1-u))}}
    else{x.globalAlpha=1-u;x.strokeStyle=u<.45?'#ffe9a8':'#ff8a30';x.lineWidth=Math.max(1,P[i+6]*k);x.beginPath();x.moveTo(px,py);x.lineTo(px-P[i+2]*k*.04,py-P[i+3]*k*.04);x.stroke()}}}
  x.globalAlpha=1;x.globalCompositeOperation='source-over'},
 // az egész képernyő: fehér villanás, fekete sziluett, egyetlen vízszintes fénycsík
 hud(V){const B=W.DMG&&DMG.B;if(!B||B.kind==='crush')return;const t=B.t-D.PRE_S,low=DOOM.low(),f=C.flash(t,low);if(!(f>0))return;const x=V.x;x.save();x.globalAlpha=f;x.fillStyle='#ffffff';x.fillRect(0,0,V.w,V.h);
  const s=C.sil(t);if(s>.01&&!low&&view.w>0){const g=V.w/view.w,X=view.X*g,Y=view.Y*g,k=view.K*g,m=M(),L=C.ss((t-D.HOLD_S)/.22),cx=X+wx(-5,0)*k,cy=Y+wy(-5,0)*k;
   x.save();x.globalAlpha=s;x.transform(m[0]*k,m[1]*k,m[2]*k,m[3]*k,X,Y);x.fillStyle='#07080b';const T=WRFX.T,sw=(D.X1-D.X0)/D.N;C.crumple(T,D.N,.9,7);x.beginPath();for(let e=1;e>=-1;e-=2)for(let j=0;j<=D.N;j++){const i=Math.min(D.N-1,e>0?j:D.N-j),r=(W.SHFX?SHFX.rad(D.X0+(i+.5)*sw):1.8)*T[i*3],a=(D.X0+(e>0?j:D.N-j)*sw-D.X1)*C.len(.9)+D.X1;x.lineTo(a,T[i*3+1]+e*r)}x.closePath();x.fill();
   // szürke sugarak a testtől kifelé: a fény árnyéka
   x.restore();x.save();x.globalAlpha=s*.16;x.fillStyle='#2a3344';for(let i=0;i<26;i++){const a=i/26*6.2832+h(i,51)*.2,w=.006+.016*h(i,52),r0=k*(4+7*h(i,53)),r1=Math.max(V.w,V.h)*1.3;x.beginPath();x.moveTo(cx+Math.cos(a)*r0,cy+Math.sin(a)*r0);x.lineTo(cx+Math.cos(a-w)*r1,cy+Math.sin(a-w)*r1);x.lineTo(cx+Math.cos(a+w)*r1,cy+Math.sin(a+w)*r1);x.closePath();x.fill()}
   // a csík: a testet kettévágó, éles fehér vonal kékes éllel
   const q=Math.max(1.5,k*.16),hw=V.w*1.2*L;x.globalAlpha=s;x.fillStyle='#9fc4ff';x.beginPath();x.moveTo(cx-hw,cy);x.lineTo(cx,cy-q*2.2);x.lineTo(cx+hw,cy);x.lineTo(cx,cy+q*2.2);x.closePath();x.fill();x.fillStyle='#ffffff';x.beginPath();x.moveTo(cx-hw,cy);x.lineTo(cx,cy-q);x.lineTo(cx+hw,cy);x.lineTo(cx,cy+q);x.closePath();x.fill();x.restore()}
  x.restore()}
};
W.DFXR=FX;
if(W.on){on('world.front',V=>{try{FX.draw(V)}catch(e){if(W.DBG)DBG.err='doomfx: '+(e.message||e)}});on('hud2',V=>FX.hud(V))}
})(typeof window!=='undefined'?window:globalThis);
