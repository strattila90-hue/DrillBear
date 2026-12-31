/* render/depot2/lift.js – Depó 3: a kétszintes emelő, a két tartály, a körbuktató, a zúduló kő, a garat, a szalag, a siló, a fejlesztés jelenete (D2L).
   Csak olvas a DLF állapotából (js/depotlift.js). Méretek: data/depot2.js SCENE, data/depot3.js VIEW, SHEET. A fokozatok képei: t0..t4 (siló), w0..w4 (minden más). */
(function(W){
'use strict';
const D=W.DEPOT2,Q=W.DEPOT3,K=W.D2K,A3=W.SWPC;if(!D||!Q||!K||!A3||!W.PORC)return;
const C=D.SCENE,L=D.LIFT,V=Q.VIEW,H=Q.SWAP.H,PO=W.PORC,PX=C.CRADLE_X,HX=C.HOP_X,HY=C.HOP_Y,A=C.BELT_A,B=C.BELT_B,BA=Math.atan2(B[1]-A[1],B[0]-A[0]),BL=Math.hypot(B[0]-A[0],B[1]-A[1]),G=C.GRAIN,GX=C.SILO_X,R=D.RIG,{cl,sm,hs}=K,CW=L.W,G0=9.81;
const BX0=C.BIN_IN,BXD=PX-CW/2,BXR=V.X-CW/2,YR=V.Y+V.BIN;// a tartály bal széle a gépben, az emelőn, a gyűrűben; az alja a gyűrűben
const cur={s:-1,b:-1};let lvl=-1,door=0,cr=0,bk='',bt=0,bf=false,got=0;// a látható fokozat; siló szintje, rekeszajtó, törőhenger szöge; fejlesztés: mi, mióta, megvolt-e a csere
const tier=k=>A3.look(Q.LOOK[k],DEP.lvl(k));
const OD=Q.OB.D,TX=OD[0]*Q.OB.TANK,TY=OD[1]*Q.OB.TANK,RX=OD[0]*Q.OB.RING,RY=OD[1]*Q.OB.RING,SK=OD[0]/OD[1];// a tartály és a gyűrű mélysége a képen
/* egy tartály: x a bal széle, y az alja, k a benne lévő kő (0..1); e: a mélység látható része, a: a vászon elforgatása. A homloklap mögött csak a néző felé eső
   oldalak látszanak: a mélység iránya a képen állandó, ezért forgás közben mindig más lap fordul elő */
function bin(x0,y0,k,e,a){const x=K.x,G=W.D2G,c=Math.cos(a),n=Math.sin(a),u=e*(TX*c+TY*n),v=e*(TY*c-TX*n),b=G.side,t=G.top,h=L.HT;x.save();x.translate(x0,y0-h);
 if(b&&t&&e>.02){x.save();x.transform(u,v,0,1,u>0?CW:0,0);x.drawImage(b,0,0,1,h);x.globalAlpha=.3;x.fillStyle='#140c06';x.fillRect(0,0,1,h);x.restore();x.save();x.transform(1,0,u,v,0,v<0?0:h);if(v<0)x.drawImage(t,0,0,CW,1);else{x.fillStyle='#1c120b';x.fillRect(0,0,CW,1)}x.restore()}
 // a kő: állva halom; a rézsűszögön túl döntve a felszíne az alsó peremtől befelé emelkedik, és a kövek a perem felé csúsznak
 if(k>.01){const th=PO.th(a),l=PO.len(a),ct=Math.cos(th),st=Math.sin(th);for(let i=35;i>=0;i--){const z=.1+.8*i/35,q=hs(i+9);if(th>0){const r=(1-(q+K.T*.7)%1)*l;K.ck(i,CW-r*ct+z*u,.1+r*st+z*v,.17)}else K.ck(i,.22+q*2.3+z*u,.12-Math.sin(q*Math.PI)*.24*k+z*v,.17)}}if(W.D2G.bin)x.drawImage(W.D2G.bin,-.05,-.2,2.85,2);else K.im('cont',-.05,-.2,2.85,2);x.restore()}
/* v8.54: a tartály útja a gép hátsó ajtaján át. A gépben (x0 a bal széle) csak az oldalsó rekesz nyílásán látszik, kívülről attól a síktól, amelyben az ajtó áll:
   a közeli élen függőleges, a tetején a mélység irányába dől. w: 0 a gépben, 1 az emelőn (a két hely mélysége kissé eltér) */
function roll(x0,y0,k,br,w){const x=K.x,b=R.BAY,h=b[3]*door,q=Q.PORT,s=q.IN*(1-w),X=q.X+q.IN*OD[0],xx=x0+s*OD[0],yy=y0+s*OD[1],y=b[1]-R.BOX[3]+br-.1,yt=yy-L.HT,a0=R.REAR-b[0]-.12;
 if(door>.02&&xx<a0+b[2]){x.save();x.beginPath();x.rect(a0,y+b[3]-h,b[2]+.1,h);x.clip();bin(xx,yy,k,0,0);x.restore()}
 if(xx+CW+TX<X)return;x.save();x.beginPath();x.moveTo(X,yy+9);x.lineTo(X,yt);x.lineTo(X+TX,yt+TY);x.lineTo(X+TX,yt-9);x.lineTo(X+30,yt-9);x.lineTo(X+30,yy+9);x.closePath();x.clip();bin(xx,yy,k,1,0);x.restore()}
// az emelő két oszlopa: B a hátsó pár; m: a kinyúló rész
function mast(n,m){const k='w'+cur.b;K.lap(k,n,PX-2.1,-7.5-m,4.9,7.5);if(m>.02)K.lap(k,n,PX-2.1,-7.5,4.9,7.5)}
// az átadófej a szalag végén: a dobot és az átesést zárt ház takarja, alja a siló gallérjában; oldalán a hajtókerék forog
function head(){const x=K.x,q=Q.HEAD,b=q.BOX;if(!K.on(GX,3))return;K.lap('w'+cur.b,'head',b[0],b[1],b[2],b[3]);x.save();x.translate(q.AX[0],q.AX[1]);x.rotate(W.DLF.bp/.3);K.im('pulley',-q.R,-q.R,2*q.R,2*q.R);x.restore()}
const J={x:0,y:0,f:0};// egy kő helye (újrahasznosítva)
const D2L=W.D2L={cur,
 // a siló és a szalag fokozata; fejlesztéskor a régi látszik, amíg a kamera odaér. Igaz, ha a sütött rétegek elavultak
 tiers(dt){const s=tier('s'),b=tier('b');K.want('t'+s);K.want('w'+b);if(bk&&K.ready){const t=bt;bt+=dt;if(!bf&&bt>=V.BUY[0]){bf=true;D2L.burst(bk)}if(bt>=V.BUY[1]){bk='';bt=0}if(t<V.BUY[0]&&!bf)return false}
  if(K.I['t'+s]||cur.s<0)cur.s=s;if(K.I['w'+b]||cur.b<0)cur.b=b;const q=1+cur.s+8*cur.b+(K.I['t'+cur.s]?64:0)+(K.I['w'+cur.b]?128:0);if(q===got)return false;got=q;return true},
 // előre, a felszínen állva: a kellő fokozat lapja
 pre(){K.want('t'+tier('s'));K.want('w'+tier('b'))},
 // vásárlás után (ui/screens/depot2.js): a kamera ráközelít, szikrák közt cserélődik a rész
 buy(k){bk=k;bt=0;bf=false},buying(){return bk!==''},what(){return bk},
 burst(k){const p=D.CAM.SHOT.BUY[k],a=k==='s'?GX:p[0],b=k==='s'?0:p[1]+(k==='b'?-.5:2.2),h=k==='s'?16:k==='b'?6:3,w=k==='s'?5:k==='b'?11:15;for(let i=0;i<70;i++){const u=a+(Math.random()-.5)*w,v=b+(Math.random()-.5)*h;if(i%3)K.emit(u,v,(Math.random()-.5)*7,-2-Math.random()*5,.5+Math.random()*.7,0,1);else K.emit(u,v,(Math.random()-.5)*1.5,-.5,1.5,.8,0)}if(W.D2A){D2A.play('set',a,b,0);D2A.play('wrench',a,b,0,.35)}},
 // a gép rekeszének ajtaja: cserekor nyitva
 door(dt){door=cl(door+(W.DLF.L.ph>0?dt:-dt)/.3,0,1);return door},
 // az emelő: oszlop, két szintes kocsi, a tartályok. br: a gép rugózása
 box(br){const s=W.DLF.L,b=s.ph>0||s.rp>0,lf=s.lf,up=C.DECK_Y-lf*H,lo=up+H,m=Math.max(0,lf-1)*1.1;
  mast('mastB',m);K.lap('w'+cur.b,'deckB',PX-1.75,up-.45,4.2,3.15);
  // az üres: az alsó szintről a gépbe; a buktató után a másik kerül vissza
  const u=sm(s.st),v=sm((s.sl-.12)/.88);if(u<1)roll(BXD+(BX0-BXD)*u,lo+(C.BIN_Y+br-lo)*u,0,br,1-u);else if(b&&door>.02)roll(BX0,C.BIN_Y+br,0,br,0);
  if(b){const f=1-s.p;if(v<1)roll(BX0+(BXD-BX0)*v,(C.BIN_Y+br)*(1-v)+up*v,f,br,v);else if(s.st<1)bin(BXD+(BXR-BXD)*u,up+(YR-up)*u,f,1,0);else if(s.bk>0){const q=sm(s.bk);bin(BXR+(BXD-BXR)*q,YR+(lo-YR)*q,0,1,0)}}
  K.lap('w'+cur.b,'deck',PX-1.75,up-.45,4.2,3.15);mast('mast',m)},
 // a körbuktató: állvány, a zúduló kő, a forgó gyűrű a tartállyal
 ring(){const x=K.x,F=W.DLF,s=F.L,k='w'+cur.b,r=V.R;K.lap(k,'standB',V.X-2.9,-6.6,6.6,6.7);x.save();x.translate(V.X+RX,V.Y+RY);x.rotate(s.a);K.lap(k,'ringB',-r,-r,2*r,2*r);x.restore();// a hátsó gyűrű
  for(let i=0;i<8;i++){const q=s.a+(i+.5)*K.TAU/8;K.lap(k,'bar',V.X+Math.cos(q)*V.BAR-.2,V.Y+Math.sin(q)*V.BAR-.85,1.12,1.05)}K.lap(k,'stand',V.X-2.9,-6.6,6.6,6.7);
  if(s.rp===A3.TURN&&s.p>0)D2L.pour(s.a,s.w);
  x.save();x.translate(V.X,V.Y);x.rotate(s.a);if(s.st>=1&&s.bk<=0&&s.rp>0)bin(-CW/2,V.BIN,1-s.p,1,s.a);K.lap(k,'ring',-r,-r,2*r,2*r);x.restore()},
 // a kő a tartály alsó peremén ömlik ki, és szabadon esik a garatba (core/game/depotpour.js); minden kő onnan indult, ahol a perem az indulásakor járt. Esés közben a sugár összeszűkül
 pour(a,om){const n=C.CHUNKS,T=Q.POUR.T,ym=HY+.3-V.Y;let m=0;for(let i=0;i<n;i++){const t=((i*.618+K.T/T)%1)*T;PO.at(J,a,om,t);if(!(J.f>0)||hs(i+33)>.25+.75*J.f||J.y>ym)continue;m++;const c=1-.45*t/T,z=.5+(hs(i+140)-.5)*.8*c,q=(hs(i+77)-.5)*.45*c;K.ck(i,V.X+J.x+q+z*TX,V.Y+J.y+q*.5+z*TY,.09+(i%4)*.034)}
  if(m>4&&Math.random()<.45){const q=Math.random()<.5?-1:1;K.emit(HX+q*(.9+Math.random()*.7),-3.5,q*(.4+Math.random()*1.2),-.6-Math.random()*.8,1.7,.5,K.calm?0:2)}},
 hopBack(){K.lap('w'+cur.b,'hop',HX-2.2,-4.1,4.4,4.8);const h=W.DLF.hv;if(h>.01)for(let i=0;i<44;i++){const e=hs(i)*K.TAU,q=Math.sqrt(hs(i+50));K.ck(i,HX+Math.cos(e)*q*1.4+Math.sin(e)*q*.3*SK,HY+.5-.45*Math.sqrt(h)+Math.sin(e)*q*.3-(1-q)*.35*h,.15)}},
 // a garat elülső fele: a szájnyílás fölötti anyagot nem takarja; alján, a törőház ablakában a két henger
 hopFront(dt){const x=K.x,F=W.DLF,k='w'+cur.b,q=Q.CRUSH,on=F.hv>0&&!F.stall;x.save();x.beginPath();x.rect(HX-3,HY,6,9);x.transform(1,0,SK,1,-SK*HY,0);x.ellipse(HX,HY,1.7,.44,0,0,Math.PI);x.transform(1,0,-SK,1,SK*HY,0);x.clip('evenodd');K.lap(k,'hop',HX-2.2,-4.1,4.4,4.8);x.restore();if(on)cr+=dt*4;
  x.save();x.beginPath();x.rect(HX-q.W/2,q.Y-q.H/2,q.W,q.H);x.clip();if(on)for(let i=0;i<9;i++){const u=(hs(i+3)+K.T*1.6)%1;K.ck(i,HX+(hs(i+20)-.5)*.5*(1.6-u),q.Y-q.H*.62+u*q.H*1.2,.1)}
  for(let i=-1;i<2;i+=2){x.save();x.translate(HX+i*q.DX,q.Y);x.rotate(-i*cr);K.lap(k,'crush',-q.S/2,-q.S/2,q.S,q.S);x.restore()}x.restore();if(on&&Math.random()<dt*7)K.emit(HX,-.75,(Math.random()-.5)*.8,-.3,1,.3,0)},
 belt(){const x=K.x,F=W.DLF;x.save();x.translate(A[0],A[1]);x.rotate(BA);const st=.21,o=F.bp%st;if(F.b0<1)for(let a=o;a<BL-.1;a+=st){const u=a/BL,n=Math.round((a-F.bp)/st);if(F.b0<u&&u<F.b1){K.ck(n*3,a,-.13,.12);K.ck(n*5+1,a+.1,-.22-.06*(n&1),.1)}}
  x.save();x.translate(-.2,0);x.rotate(F.bp/.3);K.im('pulley',-.27,-.27,.54,.54);x.restore();x.restore();head()},
 grain(dt){const x=K.x,F=W.DLF,H=G[1]-G[0],w=G[2],a=GX-w/2,to=cl(F.silo(),0,1);lvl=lvl<0?to:lvl+(to-lvl)*Math.min(1,dt*3);const h=(H-.05)*lvl,y=G[1];x.drawImage(K.DARK,a,G[0]-.08,w,H+.08);
  if(h>.05){const u=Math.min(1,h/8);x.drawImage(K.ORE,0,760*(1-u),180,760*u,a,y-h,w,h);for(let i=0;i<9;i++)K.ck(i,GX-.76+i*.19,y-h+.05-.12*Math.sin(i/8*Math.PI),.13)}
  /* a surrantóból egyenletes, gyorsulva eső sugár */if(F.b1>=1&&F.b0<1&&!F.stall){const v=Q.POUR.V_SILO,l=Math.max(.1,H-h),T=(Math.sqrt(v*v+2*G0*l)-v)/G0;for(let i=0;i<44;i++){const t=((i*.618+K.T/T)%1)*T;K.ck(i,GX+(hs(i*7+5)-.5+(hs(i*3+90)-.5)*.6)*(.62+.35*t/T),G[0]+v*t+G0*t*t/2,.06+.05*hs(i+61))}}x.fillStyle='rgba(255,235,200,.08)';x.fillRect(GX-.62,G[0],.2,H)}
};
})(typeof window!=='undefined'?window:globalThis);
