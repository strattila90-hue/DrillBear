/* DrillUp – v7.50: a megrajzolt durranás és puffanás (SHK).
   • boom(x,d,k): durranás – recés szélű lökéshullám-gyűrű porból, kifelé vágó csíkok, repülő kőszilánkok;
   • thud(x,d,k): puffanás – lapos porgyűrű a talajon, sugárirányú repedések a kőzetben, felpattanó kövek;
   • cave(x,d,v,hw,t0): omló járat – tömbök hullanak a járatba (v: függőleges akna, a falak omlanak be), porral.
   Csak látvány. Világ-koordináták (m), előre lefoglalt tömbök, csak akkor rajzol, ha van mit. A por a meglévő részecske-készlet (PP). */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('shock');
const D=W.SHKDATA,N=D.ST,R=D.RG,F=()=>new Float32Array(N),A=()=>new Float32Array(R);
const X=F(),Y=F(),VX=F(),VY=F(),TX=F(),TY=F(),ROT=F(),VR=F(),Z=F(),T=F(),LF=F(),SD=F(),KD=new Uint8Array(N); // KD: 0 üres, 1 szilánk (hajítás), 2 tömb (a céljáig esik)
const RX=A(),RY=A(),RT=A(),RK=A(),RS=A(),RM=new Uint8Array(R); // RM: 0 üres, 1 durranás, 2 puffanás
const SG=[-1,1],rnd=(a,b)=>a+Math.random()*(b-a),h1=n=>{const s=Math.sin(n*91.7+3.3)*43758.5453;return s-Math.floor(s)};
let lx=0,ly=0,lt=1e9,lk=0,si=0,ri=0,C1='#6b5a47',C2='#a08a6c',C3='#2c2219',CD='176,152,120';
const SHK={n:0,
 cols(d){try{const c=layer(Math.max(0,d))[4];C1=mix(c,'#5a4a3a',.25);C2=mix(c,'#e9d9bd',.45);C3=mix(c,'#000000',.62);CD=hexRgb(mix(c,'#d8c6a6',.62))}catch(e){}},
 st(k,x,y,vx,vy,z,l){const i=si;si=(si+1)%N;KD[i]=k;X[i]=x;Y[i]=y;VX[i]=vx;VY[i]=vy;Z[i]=z;T[i]=0;LF[i]=l;ROT[i]=rnd(0,6.28);VR[i]=rnd(-7,7);SD[i]=Math.random()*99;return i},
 light(x,y,k){lx=x;ly=y;lt=0;lk=k},
 ring(m,x,y,k){const i=ri;ri=(ri+1)%R;RM[i]=m;RX[i]=x;RY[i]=y;RT[i]=0;RK[i]=k;RS[i]=Math.random()*99},
 dust(x,y,vx,vy,k){if(W.PP&&typeof pr!=='undefined')PP.du(pr,x,y,vx,vy,rnd(D.DUR[0],D.DUR[1]),rnd(D.DR[0],D.DR[1])*(.6+.4*k),CD)},
 ok(x,d,k){return Number.isFinite(x)&&Number.isFinite(d)&&k>0},
 boom(x,d,k){if(!SHK.ok(x,d,k))return;k=Math.min(1,k);SHK.n++;SHK.cols(d);SHK.ring(1,x,d,k);SHK.light(x,d,k);
  for(let i=0,n=Math.round(D.SHARD*k);i<n;i++){const a=rnd(0,6.283),v=rnd(D.SV[0],D.SV[1])*(.5+.5*k);SHK.st(1,x,d,Math.cos(a)*v,Math.sin(a)*v-2,rnd(D.SZ[0],D.SZ[1]),rnd(D.SL[0],D.SL[1]))}
  for(let i=0,n=Math.round(D.DUST*k);i<n;i++){const a=rnd(0,6.283),v=rnd(1,5);SHK.dust(x+Math.cos(a),d+Math.sin(a),Math.cos(a)*v,Math.sin(a)*v,k)}},
 thud(x,d,k){if(!SHK.ok(x,d,k))return;k=Math.min(1,k);SHK.n++;SHK.cols(d);SHK.ring(2,x,d,k);SHK.light(x,d,k*.7);
  for(let i=0,n=Math.round(D.HOP*(.4+.6*k));i<n;i++){const s=i&1?1:-1;SHK.st(1,x+s*rnd(.4,2),d-.1,s*rnd(.5,2.2),-rnd(D.HV[0],D.HV[1])*(.5+.5*k),rnd(D.SZ[0],D.SZ[1])*.8,rnd(.5,1))}
  for(let i=0,n=Math.round(D.DUST*(.4+.6*k));i<n;i++){const s=i&1?1:-1;SHK.dust(x+s*rnd(0,1.8),d-rnd(0,.5),s*rnd(.8,4),-rnd(.2,1.6),k)}},
 cave(x,d,v,hw,t0){if(!SHK.ok(x,d,1))return;SHK.cols(d);
  for(let j=0;j<D.BLK;j++){const z=rnd(D.BZ[0],D.BZ[1]);let x0,y0,x1,y1;
   if(v){const s=Math.random()<.5?-1:1;x0=x+s*(hw-z*.3);y0=d+rnd(-1,1);x1=x+rnd(-hw+z*.4,hw-z*.4);y1=y0+rnd(1.2,3)}
   else{x0=x+rnd(-1.1,1.1);y0=d-hw+z*.3;x1=x0+rnd(-.5,.5);y1=d+rnd(-hw*.5,hw-z*.45)}
   const t=Math.sqrt(2*(y1-y0)/D.G),i=SHK.st(2,x0,y0,(x1-x0)/t,0,z,t+D.HOLD_S);TX[i]=x1;TY[i]=y1;T[i]=-t0-rnd(0,.42);LF[i]=Math.max(LF[i],D.FILL_S+T[i]);VR[i]*=.35}
  SHK.dust(x+rnd(-1,1),d+rnd(-1.5,1.5),rnd(-1,1),rnd(-.6,1),1);if(Math.random()<.6)SHK.dust(x+rnd(-1.6,1.6),d+rnd(-1.6,1.6),rnd(-2,2),rnd(-1,1),1)},
 busy(){for(let i=0;i<R;i++)if(RM[i])return true;for(let i=0;i<N;i++)if(KD[i])return true;return false},
 step(dt){if(!(dt>0))return;if(lt<D.LIGHT_S)lt+=dt;
  for(let i=0;i<N;i++){if(!KD[i])continue;const t=T[i]+=dt;if(t<0)continue;if(t>=LF[i]){KD[i]=0;continue}
   if(KD[i]===2&&Y[i]>=TY[i]){Y[i]=TY[i];continue}VY[i]+=D.G*dt;X[i]+=VX[i]*dt;Y[i]+=VY[i]*dt;ROT[i]+=VR[i]*dt}
  for(let i=0;i<R;i++)if(RM[i]&&(RT[i]+=dt)>=(RM[i]===1?D.RING_S:D.THUD_S))RM[i]=0},
 draw(V){if(!V||!V.x||!(V.K>0)||!SHK.busy())return;const x=V.x,K=V.K,ox=V.cx-V.rx*K,oy=V.cy-V.ry*K,w=V.w,h=V.h;if(lt<D.LIGHT_S&&V.lamp){const u=lt/D.LIGHT_S;V.lamp(lx*K+ox,ly*K+oy,D.LIGHT_M*K,D.LIGHT_A*lk*(1-u*u))}x.save();x.lineJoin='round';x.lineCap='round';
  for(let i=0;i<R;i++){if(!RM[i])continue;const px=RX[i]*K+ox,py=RY[i]*K+oy,r=D.RING_M*K;if(px<-r||px>w+r||py<-r||py>h+r)continue;RM[i]===1?SHK.dBoom(x,i,px,py,K):SHK.dThud(x,i,px,py,K)}
  for(let i=0;i<N;i++){if(!KD[i]||T[i]<0)continue;const px=X[i]*K+ox,py=Y[i]*K+oy,z=Z[i]*K;if(px<-z||px>w+z||py<-z||py>h+z)continue;SHK.rock(x,px,py,z*.5,ROT[i],SD[i],Math.min(1,(LF[i]-T[i])/.35))}
  x.restore()},
 // szabálytalan kőtömb: árnyékos alaptest, megvilágított felső lap, világos él; a megjelenés pillanatában kinő a falból
 rock(x,px,py,r,a,sd,al){const n=8,c=Math.cos(a),s=Math.sin(a),v=h1(sd+.5);
  for(let q=0;q<3;q++){const f=q===0?1:q===1?.86:.5,dx=q===0?0:-r*.1*q,dy=q===0?0:-r*.13*q;x.beginPath();
   for(let k=0;k<n;k++){const g=k/n*6.2832,m=r*f*(.7+.42*h1(sd+k)),u=Math.cos(g)*m,w=Math.sin(g)*m*.84,X_=px+dx+u*c-w*s,Y_=py+dy+u*s+w*c;k?x.lineTo(X_,Y_):x.moveTo(X_,Y_)}
   x.closePath();x.globalAlpha=q===2?al*(.22+.3*v):al;x.fillStyle=q===0?C3:q===1?C1:C2;x.fill();if(r<2.2)return}},
 dBoom(x,i,px,py,K){const u=RT[i]/D.RING_S,k=RK[i],e=1-(1-u)*(1-u)*(1-u),r=(.8+D.RING_M*k*e)*K,al=(1-u)*(1-u),sd=RS[i],n=D.RING_N;
  // porfront: lágy, vastag gyűrű, a pereme mentén kavargó porgomolyokkal
  const g=x.createRadialGradient(px,py,r*.45,px,py,r*1.12);g.addColorStop(0,'rgba('+CD+',0)');g.addColorStop(.72,'rgba('+CD+','+(.62*al).toFixed(3)+')');g.addColorStop(.86,'rgba(255,238,206,'+(.8*al).toFixed(3)+')');g.addColorStop(1,'rgba('+CD+',0)');
  x.globalAlpha=1;x.fillStyle=g;x.beginPath();x.arc(px,py,r*1.12,0,6.2832);x.fill();
  x.fillStyle='rgb('+CD+')';for(let j=0;j<n;j++){const a=(j+h1(sd+j))/n*6.2832,m=r*(.8+.2*h1(sd+j*3)),z=K*(.35+1.1*h1(sd+j*5))*(.5+u);x.globalAlpha=al*.3;x.beginPath();x.arc(px+Math.cos(a)*m,py+Math.sin(a)*m,z,0,6.2832);x.fill()}
  // kifelé vágó, elvékonyodó csíkok
  x.fillStyle='#f6e2ba';x.globalAlpha=al*.75;x.beginPath();for(let j=0;j<16;j++){const a=(j+h1(sd+j*3))/16*6.2832,m0=r*(.35+.3*h1(sd+j*5)),m1=r*(.95+.4*h1(sd+j*7)),t=.012+.02*h1(sd+j);x.moveTo(px+Math.cos(a-t)*m0,py+Math.sin(a-t)*m0);x.lineTo(px+Math.cos(a)*m1,py+Math.sin(a)*m1);x.lineTo(px+Math.cos(a+t)*m0,py+Math.sin(a+t)*m0)}x.fill();
  if(u<.25&&!(W.NAT&&NAT.reduced&&NAT.reduced())){x.globalAlpha=(1-u/.25)*.6;x.fillStyle='#ffe9c0';x.beginPath();x.arc(px,py,r*.6,0,6.2832);x.fill()}},
 dThud(x,i,px,py,K){const t=RT[i],k=RK[i],u=Math.min(1,t/.6),e=1-(1-u)*(1-u),sd=RS[i],al=(1-u)*(1-u),rx=(1+D.THUD_M*k*e)*K,ry=rx*.2;
  // lapos porhullám a talajon, két oldalra
  if(al>.01){x.fillStyle='rgb('+CD+')';for(let j=0;j<34;j++){const q=j&1?1:-1,f=h1(sd+j*3),m=rx*(.45+.55*Math.sqrt(f)),z=K*(.5+1.3*h1(sd+j*5))*(.5+.8*u);x.globalAlpha=al*(.22+.3*f);x.beginPath();x.ellipse(px+q*m,py-z*.35-ry*(1-f)*h1(sd+j*7),z*1.35,z*.7,0,0,6.2832);x.fill()}
   x.fillStyle='#f7e7c6';x.globalAlpha=al*.8;x.beginPath();for(const q of SG)for(let j=0;j<4;j++){const y0=py-K*(.15+.45*j*h1(sd+j)),m=rx*(.8+.35*h1(sd+j*2+q));x.moveTo(px+q*rx*.35,y0-K*.09);x.lineTo(px+q*m,y0-K*.05*j);x.lineTo(px+q*rx*.35,y0+K*.09)}x.fill()}
  // a fenék megreped: lefelé és oldalra futó repedések
  const g=Math.min(1,t/.12),f=Math.min(1,(D.THUD_S-t)/.6),L=K*(1.2+2.6*k)*g;x.beginPath();for(let j=0;j<7;j++){let a=.25+j/6*(Math.PI-.5)+(h1(sd+j*2)-.5)*.3,X_=px+Math.cos(a)*K*1.1,Y_=py+K*.15;x.moveTo(X_,Y_);const s=L/3*(.6+.6*h1(sd+j*4));for(let q=0;q<3;q++){a+=(h1(sd+j*9+q)-.5)*.9;X_+=Math.cos(a)*s;Y_+=Math.sin(a)*s*.8;x.lineTo(X_,Y_)}}
  x.globalAlpha=f*.92;x.strokeStyle='#0b0705';x.lineWidth=Math.max(1.4,K*.2);x.stroke();x.globalAlpha=f*.35;x.strokeStyle=C2;x.lineWidth=Math.max(.6,K*.05);x.stroke()}
};
W.SHK=SHK;
if(W.on){on('frame',dt=>{if(!(W.PAU&&PAU.held))SHK.step(Math.min(dt,.05))});on('world.front',V=>{try{SHK.draw(V)}catch(e){if(W.DBG)DBG.err='shock: '+(e.message||e)}})}
})(typeof window!=='undefined'?window:globalThis);
