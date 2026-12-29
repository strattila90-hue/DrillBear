/* render/depot2/lift.js – Depó 2.0: emelőbölcső, hengerek, tartály, zúduló kő, garat, szalag, siló (D2L). Csak olvas a DLF állapotából (js/depotlift.js). */
(function(W){
'use strict';
const D=W.DEPOT2,K=W.D2K;if(!D||!K)return;
const C=D.SCENE,L=D.LIFT,PX=C.CRADLE_X,HX=C.HOP_X,HY=C.HOP_Y,A=C.BELT_A,B=C.BELT_B,BA=Math.atan2(B[1]-A[1],B[0]-A[0]),BL=Math.hypot(B[0]-A[0],B[1]-A[1]),G=C.GRAIN,GX=C.SILO_X,{cl,sm,hs}=K,DOOR=.2;
const FD=D.FLAP,CH=D.CHUTE;let lvl=-1,flap=null;
/* a tartály ajtaja élről nézve: bordás acéllemez, csuklópánt, retesz, figyelmeztető csík; egyszer sül, 160 képpont/m */
function plate(){const c=K.mk(64,288),x=c.getContext&&c.getContext('2d');if(!x)return c;x.scale(160,160);x.translate(.2,.1);const h=FD.H,d=FD.D,g=x.createLinearGradient(0,0,d,0);g.addColorStop(0,'#1f2226');g.addColorStop(.35,'#7f888f');g.addColorStop(.6,'#c3cad0');g.addColorStop(1,'#3a3f44');x.lineJoin='round';x.strokeStyle='#0c0e10';x.lineWidth=.035;
 x.fillStyle=g;x.beginPath();x.rect(0,0,d,h);x.fill();x.stroke();x.fillStyle='#4a5157';for(let i=0;i<4;i++){const y=.22+i*.33;x.beginPath();x.rect(d-.02,y,.09,.13);x.fill();x.stroke();x.fillStyle='#e6eaed';x.fillRect(d+.01,y+.02,.03,.03);x.fillStyle='#4a5157'}
 x.save();x.beginPath();x.rect(.015,h-.34,d-.03,.3);x.clip();x.fillStyle='#e8b020';x.fillRect(0,h-.34,d,.3);x.fillStyle='#14161a';for(let i=-1;i<4;i++){x.beginPath();x.moveTo(-.02,h-.34+i*.16+.12);x.lineTo(d+.02,h-.34+i*.16);x.lineTo(d+.02,h-.34+i*.16+.07);x.lineTo(-.02,h-.34+i*.16+.19);x.fill()}x.restore();
 x.fillStyle='#2b2f33';x.beginPath();x.rect(-.05,h-.1,d+.06,.1);x.fill();x.stroke();return c}
// a csúszda dőlése az emelés szerint
const slope=lf=>CH.A0+(CH.A1-CH.A0)*sm((lf-CH.LF)/(1-CH.LF));
// teleszkópos henger képekből: rúd + hüvely
function ram(a,b,c,e,w){const x=K.x,l=Math.hypot(c-a,e-b),h=Math.min(l*.62,1.35);x.save();x.translate(a,b);x.rotate(Math.atan2(e-b,c-a)+Math.PI/2);K.im('rod',-w*.33,-l,w*.66,Math.max(.05,l-.3));K.im('barrel',-w/2,-h,w,h+.15);x.restore()}
function ramThin(a,b,c,e){const x=K.x;x.strokeStyle='#0d0f11';x.lineWidth=.17;x.beginPath();x.moveTo(a,b);x.lineTo(c,e);x.stroke();x.strokeStyle='#aeb6bd';x.lineWidth=.1;x.stroke()}
const D2L=W.D2L={
 door(s){return s.sl/DOOR},
 // a bölcső és a tartály; br: a gép rugózása
 box(br){const x=K.x,s=W.DLF.L,roll=sm((s.sl-DOOR)/(1-DOOR)),cz=C.DECK_Y-s.lf*L.H,cw=L.W,ch=L.HT;
  for(let i=-1;i<2;i+=2){K.im('rod',PX+i*1.25-.14,cz+.05,.28,-cz-2.35);K.im('rod',PX+i*1.25-.18,cz+.1,.36,-cz-2.1)}K.im('liftb',PX-2.1,-2.5,4.2,2.9);K.im('cradle',PX-1.8,cz-.3,3.6,.6);if(!(s.sl>DOOR*.5))return;
  const bx=C.BIN_IN+roll*(PX-cw/2-C.BIN_IN),bb=roll<1?C.BIN_Y+br*(1-roll)+(C.DECK_Y-C.BIN_Y)*roll:cz,t=s.ti;
  if(t>.02)ram(bx+cw+L.FOOT[0],bb-L.FOOT[1],bx+cw+L.PIN[0]*Math.cos(t),bb+L.PIN[0]*Math.sin(t),.42);
  x.save();x.translate(bx+cw,bb);x.rotate(t);x.translate(-cw,-ch);const k=W.DLF.kg0>0?cl(W.DLF.kg/W.DLF.kg0,0,1):0;if(k>0)for(let i=0;i<26;i++){const u=hs(i+9);K.ck(i,.2+u*2.35,.12-Math.sin(u*Math.PI)*.42*k+hs(i+60)*.15,.13)}
  if(W.D2G.bin)x.drawImage(W.D2G.bin,-.05,-.2,2.85,2);else K.im('cont',-.05,-.2,2.85,2);
  // v8.20: a felső csuklójú hátsó ajtó: a nyílásban sötét rés és kő, elé lengve a lemez
  const F=W.DLF,o=F.D?F.D.a:0,hx=cw+FD.CSUK[0],hy=FD.CSUK[1];if(o>.03){const g=Math.min(1,o*2.2);x.fillStyle='#0b0907';x.fillRect(cw-.13,ch-1.05*g,.14,1.05*g-.05);if(k>0)for(let i=0;i<7;i++)K.ck(i*3,cw-.05,ch-.16-i*.12*g,.11)}
  if(!flap)flap=plate();x.save();x.translate(hx,hy);x.rotate(-o);x.drawImage(flap,-.2,-.1,.4,1.8);x.restore();x.fillStyle='#c98f45';x.strokeStyle='#171007';x.lineWidth=.04;x.beginPath();x.arc(hx+.07,hy,.12,0,K.TAU);x.fill();x.stroke();x.restore();
  if(F.dust){F.dust=0;for(let i=0;i<7;i++)K.emit(bx+cw+.1,bb-.2-Math.random()*1.1,.35+Math.random()*.9,-.25-Math.random()*.4,1.1,.42,0)}
  const q=F.q;if(q>0)D2L.pour(bx+cw,cz,q,t)},
 // a bölcsőre szerelt, emelés közben kihajtott csúszda (a tartály elé rajzolva), alatta a támasztórúd
 chute(){const x=K.x,s=W.DLF.L,cz=C.DECK_Y-s.lf*L.H,a=slope(s.lf),px=PX+L.W/2+CH.X,py=cz+CH.Z,u=CH.L*.62;ramThin(px-.1,py+.75,px+Math.cos(a)*u-Math.sin(a)*.1,py+Math.sin(a)*u+Math.cos(a)*.1);
  x.save();x.translate(px,py);x.rotate(a);x.fillStyle='#59616a';x.strokeStyle='#0d0f11';x.lineWidth=.04;x.beginPath();x.moveTo(-.12,-.02);x.lineTo(CH.L,.02);x.lineTo(CH.L,.13);x.lineTo(-.12,.15);x.closePath();x.fill();x.stroke();x.fillStyle='#aab3ba';x.fillRect(-.08,-.005,CH.L+.04,.035);x.fillStyle='#e8b020';x.fillRect(CH.L-.2,.03,.16,.09);x.fillStyle='#c98f45';x.beginPath();x.arc(-.05,.08,.1,0,K.TAU);x.fill();x.stroke();x.restore()},
 // a kiömlő kő: a csúszdán végig, majd szabadon esve a garatba. px: a tartály csapja (x), cz: a bölcső szintje, q: a kiömlés aránya, t: dőlés
 pour(px,cz,q,t){const a=slope(1),v=Math.max(CH.VMIN,FLAP.speed(t,CH.S)),cx=Math.cos(a),sy=Math.sin(a),x0=px+CH.X,y0=cz+CH.Z-.12,x1=x0+cx*CH.L,y1=y0+sy*CH.L,ty=HY+.22,T1=CH.L/v,T2=FLAP.fall(ty-y1,v*sy),Q=T1+T2,n=26+(C.CHUNKS-26)*q|0;
  for(let i=0;i<n;i++){const e=hs(i),u=((i*.618+K.T/Q)%1)*Q,z=u-T1;let X,Yy;if(z<0){X=x0+cx*v*u;Yy=y0+sy*v*u-hs(i+77)*.42*(1-.4*u/T1)}else{const k=v*(.86+e*.28);X=x1+cx*k*z;Yy=y1+sy*v*z+FLAP.G/2*z*z-hs(i+77)*.26}K.ck(i+(e*7|0),X,Yy,.09+(i%4)*.034)}
  if(Math.random()<.35)K.emit(HX-1+Math.random()*2,-4.65,(Math.random()-.5)*.8,-.7,1.5,.55,0)},
 hopBack(){K.im('hop',HX-2.2,-4.1,4.4,4.8);const F=W.DLF;if(F.q>0||F.b0<.05)for(let i=0;i<34;i++){const e=hs(i)*K.TAU,q=Math.sqrt(hs(i+50));K.ck(i,HX+Math.cos(e)*q*1.4,HY+.2+Math.sin(e)*q*.3,.15)}},
 // a garat elülső fele: a szájnyílás fölötti anyagot nem takarja
 hopFront(){const x=K.x;x.save();x.beginPath();x.rect(HX-3,HY,6,9);x.ellipse(HX,HY,1.7,.44,0,0,Math.PI);x.clip('evenodd');K.im('hop',HX-2.2,-4.1,4.4,4.8);x.restore()},
 belt(){const x=K.x,F=W.DLF;x.save();x.translate(A[0],A[1]);x.rotate(BA);const st=.21,o=F.bp%st;if(F.b0<1)for(let a=o;a<BL-.1;a+=st){const u=a/BL,n=Math.round((a-F.bp)/st);if(F.b0<u&&u<F.b1){K.ck(n*3,a,-.13,.15);K.ck(n*5+1,a+.1,-.24-.06*(n&1),.12)}}
  for(let i=0;i<2;i++){x.save();x.translate(i?BL+.25:-.25,.17);x.rotate(F.bp/.3);K.im('pulley',-.27,-.27,.54,.54);x.restore()}x.restore()},
 grain(dt){const x=K.x,F=W.DLF,H=G[1]-G[0],w=G[2],a=GX-w/2,to=cl(F.silo(),0,1);lvl=lvl<0?to:lvl+(to-lvl)*Math.min(1,dt*3);const h=(H-.05)*lvl,y=G[1];x.drawImage(K.DARK,a,G[0],w,H);
  if(h>.05){const u=Math.min(1,h/8);x.drawImage(K.ORE,0,760*(1-u),180,760*u,a,y-h,w,h);for(let i=0;i<9;i++)K.ck(i,GX-.76+i*.19,y-h+.05-.12*Math.sin(i/8*Math.PI),.13)}
  if(F.b1>=1&&F.b0<1)for(let i=0;i<22;i++){const u=(hs(i)+K.T*1.3)%1;K.ck(i,GX-.35+hs(i+5)*.7,G[0]+u*(H-h),.12)}x.fillStyle='rgba(255,235,200,.08)';x.fillRect(GX-.62,G[0],.2,H)}
};
})(typeof window!=='undefined'?window:globalThis);
