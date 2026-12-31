/* render/depot2/lift.js – Depó 3: a kétszintes emelő, a két tartály, a körbuktató, a zúduló kő, a garat, a szalag, a siló, a fejlesztés jelenete (D2L).
   Csak olvas a DLF állapotából (js/depotlift.js). Méretek: data/depot2.js SCENE, data/depot3.js VIEW, SHEET. A fokozatok képei: t0..t4 (K.lap). */
(function(W){
'use strict';
const D=W.DEPOT2,Q=W.DEPOT3,K=W.D2K,A3=W.SWPC;if(!D||!Q||!K||!A3)return;
const C=D.SCENE,L=D.LIFT,V=Q.VIEW,H=Q.SWAP.H,PX=C.CRADLE_X,HX=C.HOP_X,HY=C.HOP_Y,A=C.BELT_A,B=C.BELT_B,BA=Math.atan2(B[1]-A[1],B[0]-A[0]),BL=Math.hypot(B[0]-A[0],B[1]-A[1]),G=C.GRAIN,GX=C.SILO_X,R=D.RIG,{cl,sm,hs}=K,CW=L.W,G0=9.81;
const BX0=C.BIN_IN,BXD=PX-CW/2,BXR=V.X-CW/2,YR=V.Y+V.BIN;// a tartály bal széle a gépben, az emelőn, a gyűrűben; az alja a gyűrűben
const cur={s:-1,b:-1};let lvl=-1,door=0,cr=0,bk='',bt=0,bf=false,got=0;// a látható fokozat; siló szintje, rekeszajtó, törőhenger szöge; fejlesztés: mi, mióta, megvolt-e a csere
const tier=k=>A3.look(Q.LOOK[k],DEP.lvl(k));
const OD=Q.OB.D,TX=OD[0]*Q.OB.TANK,TY=OD[1]*Q.OB.TANK,RX=OD[0]*Q.OB.RING,RY=OD[1]*Q.OB.RING;// a tartály és a gyűrű mélysége a képen
/* egy tartály: x a bal széle, y az alja, k a benne lévő kő (0..1); e: a mélység látható része, a: a vászon elforgatása. A homloklap mögött csak a néző felé eső
   oldalak látszanak: a mélység iránya a képen állandó, ezért forgás közben mindig más lap fordul elő */
function bin(x0,y0,k,e,a){const x=K.x,G=W.D2G,c=Math.cos(a),n=Math.sin(a),u=e*(TX*c+TY*n),v=e*(TY*c-TX*n),b=G.side,t=G.top,h=L.HT;x.save();x.translate(x0,y0-h);
 if(b&&t&&e>.02){x.save();x.transform(u,v,0,1,u>0?CW:0,0);x.drawImage(b,0,0,1,h);x.globalAlpha=.3;x.fillStyle='#140c06';x.fillRect(0,0,1,h);x.restore();x.save();x.transform(1,0,u,v,0,v<0?0:h);if(v<0)x.drawImage(t,0,0,CW,1);else{x.fillStyle='#1c120b';x.fillRect(0,0,CW,1)}x.restore()}
 if(k>.01)for(let i=35;i>=0;i--){const z=.1+.8*i/35,q=hs(i+9);K.ck(i,.22+q*2.3+z*u,.12-Math.sin(q*Math.PI)*.24*k+z*v,.17)}if(W.D2G.bin)x.drawImage(W.D2G.bin,-.05,-.2,2.85,2);else K.im('cont',-.05,-.2,2.85,2);x.restore()}
// a gépben, a rekesz ajtaja mögött
function inBay(br,k){const x=K.x,b=R.BAY,h=b[3]*door,y=b[1]-R.BOX[3]+br-.1;x.save();x.beginPath();x.rect(R.REAR-b[0]-.12,y+b[3]-h,b[2]+.1,h);x.clip();bin(BX0,C.BIN_Y+br,k,0,0);x.restore()}
// az emelő két oszlopa: B a hátsó pár; m: a kinyúló rész
function mast(n,m){K.lap('swap',n,PX-2.1,-7.5-m,4.9,7.5);if(m>.02)K.lap('swap',n,PX-2.1,-7.5,4.9,7.5)}
const D2L=W.D2L={cur,
 // a siló és a szalag fokozata; fejlesztéskor a régi látszik, amíg a kamera odaér. Igaz, ha a sütött rétegek elavultak
 tiers(dt){const s=tier('s'),b=tier('b');K.want(s);K.want(b);if(bk&&K.ready){const t=bt;bt+=dt;if(!bf&&bt>=V.BUY[0]){bf=true;D2L.burst(bk)}if(bt>=V.BUY[1]){bk='';bt=0}if(t<V.BUY[0]&&!bf)return false}
  if(K.I['t'+s]||cur.s<0)cur.s=s;if(K.I['t'+b]||cur.b<0)cur.b=b;const q=1+cur.s+8*cur.b+(K.I['t'+cur.s]?64:0)+(K.I['t'+cur.b]?128:0);if(q===got)return false;got=q;return true},
 // előre, a felszínen állva: a kellő fokozat lapja
 pre(){K.want(tier('s'));K.want(tier('b'))},
 // vásárlás után (ui/screens/depot2.js): a kamera ráközelít, szikrák közt cserélődik a rész
 buy(k){bk=k;bt=0;bf=false},buying(){return bk!==''},what(){return bk},
 burst(k){const p=D.CAM.SHOT.BUY[k],a=k==='s'?GX:p[0],b=k==='s'?0:p[1]+(k==='b'?-.5:2.2),h=k==='s'?16:k==='b'?6:3,w=k==='s'?5:k==='b'?11:15;for(let i=0;i<70;i++){const u=a+(Math.random()-.5)*w,v=b+(Math.random()-.5)*h;if(i%3)K.emit(u,v,(Math.random()-.5)*7,-2-Math.random()*5,.5+Math.random()*.7,0,1);else K.emit(u,v,(Math.random()-.5)*1.5,-.5,1.5,.8,0)}if(W.D2A){D2A.play('set',a,b,0);D2A.play('wrench',a,b,0,.35)}},
 // a gép rekeszének ajtaja: cserekor nyitva
 door(dt){door=cl(door+(W.DLF.L.ph>0?dt:-dt)/.3,0,1);return door},
 // az emelő: oszlop, két szintes kocsi, a tartályok. br: a gép rugózása
 box(br){const s=W.DLF.L,b=s.ph>0||s.rp>0,lf=s.lf,up=C.DECK_Y-lf*H,lo=up+H,m=Math.max(0,lf-1)*1.1;
  mast('mastB',m);K.lap('swap','deckB',PX-1.75,up-.45,4.2,3.15);
  // az üres: az alsó szintről a gépbe; a buktató után a másik kerül vissza
  const u=sm(s.st),v=sm((s.sl-.12)/.88);if(b&&door>.02&&u>=1)inBay(br,0);
  if(u<1){if(u>.98)inBay(br,0);else bin(BXD+(BX0-BXD)*u,lo+(C.BIN_Y+br-lo)*u,0,1-u,0)}
  if(b){const f=1-s.p;if(v<=0)inBay(br,f);else if(s.st<1){bin(BX0+(BXD-BX0)*v+(BXR-BXD)*u,(C.BIN_Y+br)*(1-v)+up*v+(YR-up)*u,f,v,0)}else if(s.bk>0){const q=sm(s.bk);bin(BXR+(BXD-BXR)*q,YR+(lo-YR)*q,0,1,0)}}
  K.lap('swap','deck',PX-1.75,up-.45,4.2,3.15);mast('mast',m)},
 // a körbuktató: állvány, a zúduló kő, a forgó gyűrű a tartállyal
 ring(){const x=K.x,F=W.DLF,s=F.L,k='t'+cur.b,r=V.R;K.lap(k,'standB',V.X-2.9,-5.8,6.6,5.9);x.save();x.translate(V.X+RX,V.Y+RY);x.rotate(s.a);K.lap(k,'ringB',-r,-r,2*r,2*r);x.restore();// a hátsó gyűrű
  for(let i=0;i<8;i++){const q=s.a+(i+.5)*K.TAU/8;K.lap(k,'bar',V.X+Math.cos(q)*V.BAR-.2,V.Y+Math.sin(q)*V.BAR-.85,1.12,1.05)}K.lap(k,'stand',V.X-2.9,-5.8,6.6,5.9);
  if(s.rp===A3.TURN&&s.p>0){const z=1-(s.a-Q.RING.ALL)/.35;if(z>0)D2L.pour(s.a,z<1?z:1)}
  x.save();x.translate(V.X,V.Y);x.rotate(s.a);if(s.st>=1&&s.bk<=0&&s.rp>0)bin(-CW/2,V.BIN,1-s.p,1,s.a);K.lap(k,'ring',-r,-r,2*r,2*r);x.restore()},
 // a kő a tartály szájától szabadon esik a garatba
 pour(a,z){const sx=Math.sin(a),cy=-Math.cos(a),mx=V.X+sx*.85,my=V.Y+cy*.85,h=Math.max(.6,HY+.15-my),T=Math.sqrt(2*h/G0),n=C.CHUNKS*z|0;for(let i=0;i<n;i++){const e=hs(i),u=((i*.618+K.T/T)%1)*T,v=u/T,q=(hs(i+77)-.5)*(1.9-.5*v),z=hs(i+140)*(1-.55*v);K.ck(i,mx+(HX-mx)*v+q+z*TX,my+G0*u*u/2+(e-.5)*.3+z*TY,.09+(i%4)*.034)}
  if(Math.random()<.45){const q=Math.random()<.5?-1:1;K.emit(HX+q*(.9+Math.random()*.7),-3.5,q*(.4+Math.random()*1.2),-.6-Math.random()*.8,1.7,.5,K.calm?0:2)}},
 hopBack(){K.im('hop',HX-2.2,-4.1,4.4,4.8);const h=W.DLF.hv;if(h>.01)for(let i=0;i<44;i++){const e=hs(i)*K.TAU,q=Math.sqrt(hs(i+50));K.ck(i,HX+Math.cos(e)*q*1.4,HY+.5-.45*Math.sqrt(h)+Math.sin(e)*q*.3-(1-q)*.35*h,.15)}},
 // a garat elülső fele: a szájnyílás fölötti anyagot nem takarja; alján a két törőhenger
 hopFront(dt){const x=K.x,F=W.DLF;x.save();x.beginPath();x.rect(HX-3,HY,6,9);x.ellipse(HX,HY,1.7,.44,0,0,Math.PI);x.clip('evenodd');K.im('hop',HX-2.2,-4.1,4.4,4.8);x.restore();if(F.hv>0&&!F.stall)cr+=dt*4;
  for(let i=-1;i<2;i+=2){x.save();x.translate(HX+i*.4,-1.3);x.rotate(-i*cr);K.lap('swap','crush',-.48,-.48,.96,.96);x.restore()}if(F.hv>0&&!F.stall&&Math.random()<dt*7)K.emit(HX,-1,(Math.random()-.5)*.8,-.5,1,.3,0)},
 belt(){const x=K.x,F=W.DLF;x.save();x.translate(A[0],A[1]);x.rotate(BA);const st=.21,o=F.bp%st;if(F.b0<1)for(let a=o;a<BL-.1;a+=st){const u=a/BL,n=Math.round((a-F.bp)/st);if(F.b0<u&&u<F.b1){K.ck(n*3,a,-.13,.12);K.ck(n*5+1,a+.1,-.22-.06*(n&1),.1)}}
  for(let i=0;i<2;i++){x.save();x.translate(i?BL+.25:-.25,.17);x.rotate(F.bp/.3);K.im('pulley',-.27,-.27,.54,.54);x.restore()}x.restore()},
 grain(dt){const x=K.x,F=W.DLF,H=G[1]-G[0],w=G[2],a=GX-w/2,to=cl(F.silo(),0,1);lvl=lvl<0?to:lvl+(to-lvl)*Math.min(1,dt*3);const h=(H-.05)*lvl,y=G[1];x.drawImage(K.DARK,a,G[0],w,H);
  if(h>.05){const u=Math.min(1,h/8);x.drawImage(K.ORE,0,760*(1-u),180,760*u,a,y-h,w,h);for(let i=0;i<9;i++)K.ck(i,GX-.76+i*.19,y-h+.05-.12*Math.sin(i/8*Math.PI),.13)}
  if(F.b1>=1&&F.b0<1&&!F.stall)for(let i=0;i<22;i++){const u=(hs(i)+K.T*1.3)%1;K.ck(i,GX-.35+hs(i+5)*.7,G[0]+u*(H-h),.12)}x.fillStyle='rgba(255,235,200,.08)';x.fillRect(GX-.62,G[0],.2,H)}
};
})(typeof window!=='undefined'?window:globalThis);
