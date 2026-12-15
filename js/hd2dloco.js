/* Drill Up – v6.05 Dioráma depó: élethű mozdonyok a mozdony mind a 20 fejlesztési szintjén, nyolc generációban
   (data/theme.js HDEP.LOCOT): rozsdás tolató gőzös → tenderes gőzös → expressz-gőzös → dízel tolató → fővonali dízel →
   villanymozdony → nagysebességű → fúziós lebegő. Mozgás: a kerekek és a rudazat a megtett úttal forognak (szög = út / sugár),
   a gőzlöket a kerékfordulathoz kötött (CHUFF / fordulat), induláskor a hengercsapokból gőz sziszeg, a dízel füstje a
   gyorsítással sűrűsödik, a hűtőventilátorok forognak, az áramszedő szikrázik, a test billeg, a fúziós gép lebeg.
   A füst és a gőz előre lefoglalt gyűrűben (Float32Array) él, a világban marad (a vonat után húzódik). Képkockánként nincs foglalás.
   Rajzeszközök és vetítés: js/hd2ddepot.js (K). Tiszta számítás (tier, step) Node alatt is fut. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('hd2dloco');
const D=()=>W.THEMEDATA&&W.THEMEDATA.HDEP;
const hs=i=>{const v=Math.sin(i*127.1+311.7)*43758.5453;return v-Math.floor(v)};
const BRS=['#c89a34','#8a6a1a','#f0d070'],IRN=['#2a2c30','#1a1b1e','#44474e'],RED=['#a8281c','#7a1a10','#c84a3a'],WIN='#ffd27a',GLS='#2a3a48';
const BND=['#000','#000','#000'],CP={y:0,z:0},IRNW=['#1a1b1e','#3a3c42','#8a8e96'];let performanceT=0;
let PT=null,PN=0,PI=0;// részecskék: x, y, z, kor, élettartam, méret, fajta, oldalsebesség
const PF=8;function parts(){if(PT)return PT;const t=D();PN=Math.max(8,(t&&t.LOCO_P)|0||56);PT=new Float32Array(PN*PF);for(let i=0;i<PN;i++)PT[i*PF+4]=-1;return PT}
function emit(x,y,z,life,sz,type,vx){const P=parts(),o=PI*PF;P[o]=x;P[o+1]=y;P[o+2]=z;P[o+3]=0;P[o+4]=life;P[o+5]=sz;P[o+6]=type;P[o+7]=vx;PI=(PI+1)%PN}
const L={err:'',S:0,v:0,a:0,sw:0,y0:NaN,ch:0,tm:0,ti:0,hov:0,
 // a szinthez tartozó generáció (indexe a LOCOT-ban); rossz bemenetre az első
 tier(lm){const t=D(),T=t&&t.LOCOT;if(!T)return 0;lm=+lm;if(!Number.isFinite(lm))lm=0;let k=0;for(let i=0;i<T.length;i++)if(lm>=T[i].lm)k=i;return k},
 len(lm){const t=D();return t&&t.LOCOT?t.LOCOT[L.tier(lm)].L:(t&&t.LOCO_L)||9},
 // mozgás: a mozdony orrának y-ja képkockánként; az út (S) előjeles, a sebesség és a gyorsulás simított
 step(dt,y,lm,tt){const t=D();if(!t)return;dt=Number.isFinite(dt)?Math.min(.1,Math.max(0,dt)):0;y=+y;if(!Number.isFinite(y))return;
  let dy=Number.isFinite(L.y0)?y-L.y0:0;if(Math.abs(dy)>3)dy=0;L.y0=y;L.S+=dy;if(Math.abs(L.S)>1e6)L.S%=1e3;
  const v=dt>0?dy/dt:0,v0=L.v;L.v+=(v-L.v)*Math.min(1,dt*6);L.a=dt>0?(L.v-v0)/dt:0;const sp=Math.abs(L.v);
  L.sw=(t.SWAY||0)*Math.sin(L.S*1.3)*Math.min(1,sp/3);
  const ti=L.tier(lm),T=t.LOCOT[ti],x0=t.RAIL_X-1.4;L.ti=ti;L.hov=T.k==='fusion'?.35+.06*Math.sin(tt*2):0;
  // füst, gőz (a világban marad)
  const P=parts();for(let i=0;i<PN;i++){const o=i*PF;if(P[o+4]<0)continue;P[o+3]+=dt;if(P[o+3]>=P[o+4]){P[o+4]=-1;continue}const ty=P[o+6];P[o+2]+=dt*(ty===3?.3:1.1);P[o]+=dt*(P[o+7]+.25)}
  const steam=T.k==='tank'||T.k==='mogul'||T.k==='pacific',dsl=T.k==='shunter'||T.k==='diesel';
  if(steam){const R=Math.max(.2,T.R),ch=Math.floor(L.S/(2*Math.PI*R)*(t.CHUFF||4)),cx=x0+1.4,cy=y+(T.k==='tank'?.85:T.k==='mogul'?.8:.9),cz=T.k==='tank'?3.8:T.k==='mogul'?4.1:4.4;
   if(ch!==L.ch&&sp>.05){emit(cx,cy,cz,2.2+Math.min(1,sp/4),.65+Math.min(.5,sp/8),L.ch&1?1:0,0);L.ch=ch}
   L.tm+=dt;if(L.tm>(sp>.05?.6:.32)){L.tm=0;emit(cx,cy,cz,3.4,.6,0,0);if(sp<.05&&hs(tt*.37|0)>.8)emit(cx,y+(T.k==='tank'?3.4:4.3),cz-.6,.8,.25,3,0)}
   // induláskor a hengercsapokból oldalra gőz
   if(sp>.1&&sp<2.5&&L.a>.05&&hs(tt*13|0)>.5)emit(x0+2.7,y+(T.k==='pacific'?1.6:1.3),.7,.7,.3,3,2.2)}
  else if(dsl){const thr=.3+Math.min(1,sp/5)+Math.max(0,Math.min(1,L.a));L.tm+=dt;if(L.tm>.32/thr){L.tm=0;emit(x0+1.4,y+(T.k==='shunter'?1.6:5.2),T.k==='shunter'?3.1:3.6,1.2+thr*.5,.22+thr*.15,2,0)}}},
 // a mozdony rajza (y: az orr; a vonat a −y irányba indul)
 draw(c,t,K,y,lm){const ti=L.tier(lm),T=t.LOCOT[ti],x0=t.RAIL_X-1.4,xs=x0+2.6,sw=L.sw,B=T.B;
  K.box(c,x0+.2,y,.3,2.4,T.L,.25,IRN);// alváz-gerenda
  if(T.k==='tank')tank(c,t,K,T,x0,xs,y,sw);else if(T.k==='mogul')mogul(c,t,K,T,x0,xs,y,sw);else if(T.k==='pacific')pacific(c,t,K,T,x0,xs,y,sw);
  else if(T.k==='shunter')shunter(c,t,K,T,x0,xs,y,sw);else if(T.k==='diesel')diesel(c,t,K,T,x0,xs,y,sw);else if(T.k==='electric')electric(c,t,K,T,x0,xs,y,sw);
  else if(T.k==='hs')hs2(c,t,K,T,x0,xs,y,sw);else fusion(c,t,K,T,x0,xs,y)},
 // füst és gőz (a vonat után rajzolódik)
 fx(c,t,K){const P=parts(),C=t.SMOKE,s=K.PJ.s;for(let i=0;i<PN;i++){const o=i*PF;if(P[o+4]<0)continue;const u=P[o+3]/P[o+4],ty=P[o+6]|0;K.PJ.p(P[o],P[o+1],P[o+2]);
  c.globalAlpha=(ty===3?.75:ty===0?.7:.62)*(1-u)*(u<.08?u/.08:1);c.fillStyle=C[ty]||C[0];c.beginPath();c.arc(K.PJ.X,K.PJ.Y,Math.max(1,s*P[o+5]*(.7+u*2.6)),0,6.2832);c.fill()}c.globalAlpha=1},
 reset(){L.y0=NaN;L.v=0;L.a=0;L.sw=0;const P=parts();for(let i=0;i<PN;i++)P[i*PF+4]=-1}
};
// ---- közös elemek ----
// vízszintes henger (kazán) az y tengely mentén: 10 oldalú hasáb, csak a látható lapok; a hátsó (+y) véglap korong
function cylY(c,K,cx,y,cz,r,len,C,nc){for(let i=0;i<10;i++){const a0=i*.6283,a1=a0+.6283,m=a0+.3142,cm=Math.cos(m),sm=Math.sin(m);if(cm+1.2*sm<0)continue;
  const col=sm>.55?C[2]:cm>.2?C[1]:C[0];K.quad(c,col,cx+Math.cos(a0)*r,y,cz+Math.sin(a0)*r,cx+Math.cos(a1)*r,y,cz+Math.sin(a1)*r,cx+Math.cos(a1)*r,y+len,cz+Math.sin(a1)*r,cx+Math.cos(a0)*r,y+len,cz+Math.sin(a0)*r)}
 if(!nc)K.discY(c,cx,y+len,cz,r,12,0,0,C[0])}
function band(c,K,cx,y,cz,r,col){BND[0]=BND[1]=BND[2]=col;cylY(c,K,cx,y,cz,r*1.04,.2,BND,1)}
// kerék: abroncs, tárcsa, küllők (a szög az útból), agy; a forgattyúcsap helyét a CP-be írja
function wheel(c,K,xs,wy,r,W,spk){const a=-L.S/Math.max(.1,r);K.discX(c,xs,wy,r,r,14,0,a,W[0]);K.discX(c,xs+.01,wy,r,r*.84,14,0,a,W[1]);if(spk)K.spokesX(c,xs+.02,wy,r,r*.78,a,W[2]);K.discX(c,xs+.03,wy,r,r*.18,6,0,0,BRS[0]);
 CP.y=wy+Math.cos(a)*r*.5;CP.z=r+Math.sin(a)*r*.5}
function rod(c,K,x,y1,z1,y2,z2,w,col){c.strokeStyle=col;c.lineWidth=Math.max(1,K.PJ.s*w);c.beginPath();K.mv(c,x,y1,z1);K.ln(c,x,y2,z2);c.stroke()}
// hajtott kerékcsoport csatlórúddal és hajtórúddal (a dugattyú a henger felől)
function drivers(c,K,xs,y1,n,dy,r,W,cylY0){let py=0,pz=0,fy=0,fz=0;for(let i=0;i<n;i++){wheel(c,K,xs,y1+i*dy,r,W,true);if(i===0){fy=CP.y;fz=CP.z}py=CP.y;pz=CP.z}
 rod(c,K,xs+.06,fy,fz,py,pz,.16,'#c8ccd2');// csatlórúd
 if(cylY0!==undefined){const a=-L.S/Math.max(.1,r),ch=cylY0+.9+Math.cos(a)*r*.5;rod(c,K,xs+.08,ch,r,fy,fz,.13,'#d8dce2');rod(c,K,xs+.07,cylY0,r,ch,r,.08,'#9aa0a8');
  // vezérmű: 90°-kal elcsúsztatott kis rúd
  rod(c,K,xs+.09,fy+Math.sin(a)*r*.3,fz+.2,cylY0+.4,r+.45,.06,'#b0b4ba')}}
function driver(c,K,x,y,z){K.PJ.p(x,y,z);const q=Math.max(1,K.PJ.s*.22),X=K.PJ.X,Y=K.PJ.Y;c.fillStyle='#2a3a5a';c.fillRect(X-q,Y-q*1.6,q*2,q*1.6);c.fillStyle='#e8b890';c.fillRect(X-q*.6,Y-q*2.8,q*1.2,q*1.1);c.fillStyle='#3a3a40';c.fillRect(X-q*.75,Y-q*3.2,q*1.5,q*.5)}
function lamp(c,K,x,y,z,col){K.PJ.p(x,y,z);const q=Math.max(1,K.PJ.s*.3);c.fillStyle=col;c.fillRect(K.PJ.X-q/2,K.PJ.Y-q/2,q,q)}
function body(c,K,x,y,z,dx,dy,dz,C,T){K.box(c,x,y,z,dx,dy,dz,C);c.strokeStyle='rgba(0,0,0,.22)';c.lineWidth=1;c.beginPath();K.mv(c,x+dx,y,z+.02);K.ln(c,x+dx,y+dy,z+.02);c.stroke()}
// ---- generációk ----
function tank(c,t,K,T,x0,xs,y,sw){const B=T.B;K.box(c,x0+.1,y,.45,2.8,.25,.5,RED);K.box(c,x0+.1,y+T.L-.25,.45,2.8,.25,.5,RED);
 K.box(c,xs-.45,y+.5,.55,.5,1.3,.75,IRN);// henger
 K.box(c,x0+.4+sw,y+.5,.95,2,4.4,.12,IRN);cylY(c,K,x0+1.4+sw,y+.5,1.75,.72,4.5,B);cylY(c,K,x0+1.4+sw,y+.5,1.75,.74,.9,IRN,1);band(c,K,x0+1.4+sw,y+1.5,1.75,.72,T.T);band(c,K,x0+1.4+sw,y+2.9,1.75,.72,T.T);band(c,K,x0+1.4+sw,y+4.3,1.75,.72,T.T);rod(c,K,x0+2.2+sw,y+.8,2.35,y+4.8,2.35,.06,BRS[0]);
  K.cylV(c,x0+1.4+sw,y+.85,2.4,.2,1.3,IRN);K.cylV(c,x0+1.4+sw,y+.85,3.6,.3,.16,IRN);K.cylV(c,x0+1.4+sw,y+3.4,2.55,.3,.35,BRS);
 body(c,K,x0+.3+sw,y+4.9,.9,2.4,2.3,2.2,B);K.winR(c,x0+2.7+sw,y+5.3,2.1,.9,.75,WIN);K.winL(c,x0+.7+sw,y+7.2,2.1,.7,.7,WIN);driver(c,K,x0+2.2+sw,y+5.75,2.15);K.box(c,x0+.15+sw,y+4.75,3.1,2.7,2.6,.14,IRN);
 drivers(c,K,xs,y+2.3,2,1.65,T.R,T.W,y+.5);lamp(c,K,x0+1.4,y+.05,1.25,'#ffe08a')}
function mogul(c,t,K,T,x0,xs,y,sw){const B=T.B;K.box(c,x0+.1,y,.45,2.8,.25,.5,RED);K.box(c,xs-.5,y+.8,.6,.55,1.5,.85,IRN);
 K.box(c,x0+.05+sw,y+.3,1.05,2.9,6,.08,IRN);cylY(c,K,x0+1.4+sw,y+.3,1.95,.8,5.9,B);cylY(c,K,x0+1.4+sw,y+.3,1.95,.82,1.1,IRN,1);rod(c,K,x0+2.25+sw,y+1.2,2.6,y+6.1,2.6,.06,BRS[0]);for(let i=0;i<4;i++)band(c,K,x0+1.4+sw,y+1.3+i*1.4,1.95,.8,T.T);
 K.cylV(c,x0+1.4+sw,y+.8,2.7,.24,1.2,IRN);K.cylV(c,x0+1.4+sw,y+.8,3.85,.34,.16,IRN);K.cylV(c,x0+1.4+sw,y+2.7,2.7,.3,.4,BRS);K.cylV(c,x0+1.4+sw,y+4.3,2.7,.34,.45,BRS);
 body(c,K,x0+.2+sw,y+6.2,.9,2.6,2,2.6,B);K.winR(c,x0+2.8+sw,y+6.6,2.3,.9,.8,WIN);K.winL(c,x0+.6+sw,y+8.2,2.3,.7,.7,WIN);driver(c,K,x0+2.3+sw,y+7.05,2.3);K.box(c,x0+.05+sw,y+6.05,3.5,2.9,2.3,.15,IRN);
 K.box(c,x0+.3,y+8.4,.8,2.4,2,1.7,B);K.quad(c,'#141210',x0+.4,y+8.5,2.5,x0+2.6,y+8.5,2.5,x0+2.4,y+10.3,2.5,x0+.5,y+10.3,2.5);for(let i=0;i<8;i++){K.PJ.p(x0+.6+hs(i)*1.8,y+8.6+hs(i+5)*1.6,2.6);c.fillStyle=i%2?'#2a2622':'#3a3630';c.fillRect(K.PJ.X,K.PJ.Y,K.PJ.s*.4,K.PJ.s*.3)}
 c.strokeStyle=T.T;c.lineWidth=Math.max(1,K.PJ.s*.1);c.beginPath();K.mv(c,x0+2.71,y+8.4,1.1);K.ln(c,x0+2.71,y+10.4,1.1);K.mv(c,x0+2.81+sw,y+6.2,1.2);K.ln(c,x0+2.81+sw,y+8.2,1.2);c.stroke();
 wheel(c,K,xs,y+1.1,.36,T.W,true);drivers(c,K,xs,y+2.7,3,1.45,T.R,T.W,y+.8);wheel(c,K,xs-.1,y+8.9,.36,IRNW,true);wheel(c,K,xs-.1,y+9.9,.36,IRNW,true);lamp(c,K,x0+1.4,y+.05,1.5,'#ffe08a')}
function pacific(c,t,K,T,x0,xs,y,sw){const B=T.B;K.box(c,x0+.1,y,.45,2.8,.25,.5,RED);K.box(c,xs-.55,y+.9,.7,.6,1.6,.95,IRN);
 K.box(c,x0+.05+sw,y+.3,1.25,2.9,7.2,.08,IRN);cylY(c,K,x0+1.4+sw,y+.25,2.3,.95,7.2,B);cylY(c,K,x0+1.4+sw,y+.25,2.3,.97,1.3,IRN,1);rod(c,K,x0+2.4+sw,y+1.4,3.05,y+7.4,3.05,.06,BRS[0]);for(let i=0;i<5;i++)band(c,K,x0+1.4+sw,y+1.2+i*1.45,2.3,.95,T.T);
 K.quad(c,B[1],xs-.15+sw,y+.15,1.5,xs-.15+sw,y+1.9,1.5,xs-.15+sw,y+1.9,3.2,xs-.15+sw,y+.15,2.9);// füstterelő lemez
K.cylV(c,x0+1.4+sw,y+.9,3.2,.26,1,IRN);K.cylV(c,x0+1.4+sw,y+2.9,3.15,.3,.4,BRS);K.cylV(c,x0+1.4+sw,y+4.5,3.2,.36,.4,BRS);
 body(c,K,x0+.2+sw,y+7.5,.95,2.6,2,2.8,B);K.winR(c,x0+2.8+sw,y+7.9,2.5,.9,.8,WIN);K.winL(c,x0+.6+sw,y+9.5,2.5,.7,.7,WIN);driver(c,K,x0+2.3+sw,y+8.35,2.5);K.box(c,x0+.05+sw,y+7.35,3.75,2.9,2.3,.15,IRN);
 K.box(c,x0+.25,y+9.65,.85,2.5,1.95,1.9,B);K.quad(c,'#141210',x0+.35,y+9.75,2.75,x0+2.65,y+9.75,2.75,x0+2.45,y+11.5,2.75,x0+.45,y+11.5,2.75);
 c.strokeStyle=T.T;c.lineWidth=Math.max(1,K.PJ.s*.09);c.beginPath();K.mv(c,x0+2.76,y+9.65,1.1);K.ln(c,x0+2.76,y+11.6,1.1);K.mv(c,x0+2.76,y+9.65,2.6);K.ln(c,x0+2.76,y+11.6,2.6);K.mv(c,x0+2.81+sw,y+7.5,1.2);K.ln(c,x0+2.81+sw,y+9.5,1.2);c.stroke();
 wheel(c,K,xs,y+.9,.4,T.W,true);wheel(c,K,xs,y+1.9,.4,T.W,true);drivers(c,K,xs,y+3.6,3,1.75,T.R,T.W,y+.9);wheel(c,K,xs,y+8.6,.45,T.W,true);wheel(c,K,xs-.1,y+10.1,.38,IRNW,true);wheel(c,K,xs-.1,y+11.1,.38,IRNW,true);
 lamp(c,K,x0+1.4,y+.05,1.6,'#ffe08a')}
function shunter(c,t,K,T,x0,xs,y,sw){const B=T.B;K.box(c,x0+.1,y+.1,.55,2.8,8.2,.4,IRN);
 for(let i=0;i<6;i++)K.quad(c,i%2?T.T:B[1],x0+2.91,y+.1+i*.25,.55,x0+2.91,y+.35+i*.25,.55,x0+2.91,y+.6+i*.25,.95,x0+2.91,y+.35+i*.25,.95);
 body(c,K,x0+.7+sw,y+.5,.95,1.6,4.8,1.55,B);c.strokeStyle='rgba(0,0,0,.3)';c.lineWidth=1;c.beginPath();for(let q=y+.9;q<y+5;q+=.3){K.mv(c,x0+2.31+sw,q,1.2);K.ln(c,x0+2.31+sw,q,2.2)}c.stroke();
 K.cylV(c,x0+1.5+sw,y+1.6,2.5,.14,.5,IRN);body(c,K,x0+.3+sw,y+5.3,.95,2.4,2.1,2.5,B);K.winR(c,x0+2.7+sw,y+5.6,2.2,1.4,.9,GLS);K.winL(c,x0+.6+sw,y+7.4,2.2,1.8,.8,GLS);driver(c,K,x0+2.2+sw,y+6.3,2.35);K.box(c,x0+.2+sw,y+5.2,3.45,2.6,2.3,.12,IRN);
 body(c,K,x0+.7+sw,y+7.4,.95,1.6,.8,1.2,B);c.strokeStyle='#d8dce2';c.lineWidth=Math.max(1,K.PJ.s*.06);c.beginPath();K.mv(c,x0+2.9,y+.4,1.6);K.ln(c,x0+2.9,y+5.2,1.6);c.stroke();
 for(let i=0;i<3;i++)wheel(c,K,xs,y+1.6+i*1.8,T.R,T.W,true);{const a=-L.S/T.R;rod(c,K,xs+.06,y+1.6+Math.cos(a)*.25,T.R+Math.sin(a)*.25,y+5.2+Math.cos(a)*.25,T.R+Math.sin(a)*.25,.14,'#c8ccd2')}
 lamp(c,K,x0+1.5,y+.45,1.9,'#fff0b0');lamp(c,K,x0+1.5,y+8.2,1.9,'#ff5a3a')}
function bogie(c,K,x0,xs,y1,n,dy,r,W){K.box(c,x0+.35,y1-r-.15,.25,2.3,(n-1)*dy+2*r+.3,.45,IRN);for(let i=0;i<n;i++)wheel(c,K,xs,y1+i*dy,r,W,false)}
function stripe(c,K,x,y,dy,z,h,col){K.quad(c,col,x,y,z,x,y+dy,z,x,y+dy,z+h,x,y,z+h)}
function diesel(c,t,K,T,x0,xs,y,sw){const B=T.B;bogie(c,K,x0,xs,y+1.1,3,1.1,T.R,T.W);bogie(c,K,x0,xs,y+7.3,3,1.1,T.R,T.W);
 body(c,K,x0+.2+sw,y+.3,.95,2.6,10,2.35,B);stripe(c,K,x0+2.81+sw,y+.3,10,1.65,.28,T.T);K.quad(c,T.T,x0+.2+sw,y+10.3,1.65,x0+2.8+sw,y+10.3,1.65,x0+2.8+sw,y+10.3,1.93,x0+.2+sw,y+10.3,1.93);
 K.winL(c,x0+.6+sw,y+10.3,2.1,1.8,.75,GLS);K.winR(c,x0+2.8+sw,y+.8,2.2,1,.8,GLS);K.winR(c,x0+2.8+sw,y+8.8,2.2,1,.8,GLS);driver(c,K,x0+2.3+sw,y+9.3,2.3);
 c.strokeStyle='rgba(0,0,0,.35)';c.lineWidth=1;c.beginPath();for(let q=y+2.6;q<y+7.8;q+=.25){K.mv(c,x0+2.81+sw,q,2.1);K.ln(c,x0+2.81+sw,q,3)}c.stroke();
 // tetőventilátorok (forognak), kipufogó
 const fa=performanceT*(6+Math.min(10,Math.abs(L.v)*2));for(let f=0;f<2;f++){K.PJ.p(x0+1.5+sw,y+3.6+f*2.2,3.31);const X=K.PJ.X,Y=K.PJ.Y,r=K.PJ.s*.75;c.fillStyle='#1a1b1e';c.beginPath();c.ellipse(X,Y,r*1.41,r*.7,0,0,6.2832);c.fill();
  c.strokeStyle='#6a6e76';c.lineWidth=Math.max(1,K.PJ.s*.12);c.beginPath();for(let k=0;k<3;k++){const a=fa+k*2.094;c.moveTo(X,Y);c.lineTo(X+Math.cos(a)*r*1.3,Y+Math.sin(a)*r*.65)}c.stroke()}
 K.cylV(c,x0+1.4+sw,y+5.2,3.3,.16,.3,IRN);lamp(c,K,x0+1.5,y+.3,2.9,'#fff0b0');lamp(c,K,x0+.7,y+10.31,1.3,'#ff5a3a');lamp(c,K,x0+2.3,y+10.31,1.3,'#ff5a3a')}
function panto(c,K,x,y,up,s){const h=up?1.4:.25;c.strokeStyle=up?'#d8dce2':'#9aa0a8';c.lineWidth=Math.max(1,s*.13);c.beginPath();K.mv(c,x-.5,y-.6,3.35);K.ln(c,x,y,3.35+h*.55);K.ln(c,x-.5,y+.6,3.35+h);K.mv(c,x+.5,y-.6,3.35);K.ln(c,x,y,3.35+h*.55);K.mv(c,x-1,y+.6,3.35+h);K.ln(c,x+.6,y+.6,3.35+h);c.stroke()}
function spark(c,K,x,y,z){if(Math.abs(L.v)<.3||hs(Math.floor(L.S*4))<.8)return;K.PJ.p(x,y,z);const q=Math.max(1,K.PJ.s*.18);c.fillStyle='#e8fbff';c.fillRect(K.PJ.X-q,K.PJ.Y-q,q*2,q*2);c.fillStyle='#8ad8ff';c.fillRect(K.PJ.X+q,K.PJ.Y-q*2,q,q);c.fillRect(K.PJ.X-q*2,K.PJ.Y+q,q,q)}
function electric(c,t,K,T,x0,xs,y,sw){const B=T.B;bogie(c,K,x0,xs,y+1.5,2,1.7,T.R,T.W);bogie(c,K,x0,xs,y+7,2,1.7,T.R,T.W);
 body(c,K,x0+.2+sw,y+.3,.95,2.6,9.6,2.4,B);stripe(c,K,x0+2.81+sw,y+.3,9.6,1.35,.22,T.T);stripe(c,K,x0+2.81+sw,y+.3,9.6,1.7,.08,T.T);
 K.winL(c,x0+.5+sw,y+9.9,2.3,1.9,.8,GLS);K.winR(c,x0+2.8+sw,y+.7,2.2,.9,.8,GLS);K.winR(c,x0+2.8+sw,y+8.4,2.2,.9,.8,GLS);for(let q=y+2.4;q<y+7.6;q+=1.1)K.winR(c,x0+2.8+sw,q,2.4,.6,.45,'rgba(10,16,22,.75)');driver(c,K,x0+2.3+sw,y+8.85,2.3);
 K.box(c,x0+.8+sw,y+3.5,3.35,1.4,3,.35,IRN);for(let i=0;i<4;i++)K.cylV(c,x0+1.5+sw,y+4+i*.7,3.7,.1,.25,['#e8e2d0','#b8b2a0','#fffae8']);
 panto(c,K,x0+1.5+sw,y+2.2,false,K.PJ.s);panto(c,K,x0+1.5+sw,y+7.8,true,K.PJ.s);spark(c,K,x0+1.5,y+8.4,4.6);lamp(c,K,x0+1.5,y+.3,2.9,'#fff0b0');lamp(c,K,x0+.6,y+9.91,1.3,'#ff5a3a');lamp(c,K,x0+2.4,y+9.91,1.3,'#ff5a3a')}
function hs2(c,t,K,T,x0,xs,y,sw){const B=T.B;bogie(c,K,x0,xs,y+3,2,1.6,T.R,T.W);bogie(c,K,x0,xs,y+8.6,2,1.6,T.R,T.W);
 // áramvonalas orr: a teteje lejt, az oldala keskenyedik
 K.quad(c,B[2],x0+.4+sw,y+.2,1.4,x0+2.6+sw,y+.2,1.4,x0+2.8+sw,y+2.4,3.1,x0+.2+sw,y+2.4,3.1);K.quad(c,B[1],x0+2.6+sw,y+.2,.8,x0+2.8+sw,y+2.4,.8,x0+2.8+sw,y+2.4,3.1,x0+2.6+sw,y+.2,1.4);
 K.quad(c,'#1c2a36',x0+.7+sw,y+1.2,2.1,x0+2.4+sw,y+1.2,2.1,x0+2.55+sw,y+2.1,2.8,x0+.55+sw,y+2.1,2.8);
 body(c,K,x0+.2+sw,y+2.4,.8,2.6,9,2.3,B);c.fillStyle='rgba(0,0,0,.18)';stripe(c,K,x0+2.81+sw,y+.2,11.2,.8,.35,'#8a8e96');stripe(c,K,x0+2.81+sw,y+2.4,9,1.15,.3,T.T);K.quad(c,T.T,x0+2.61+sw,y+.25,1.1,x0+2.81+sw,y+2.4,1.15,x0+2.81+sw,y+2.4,1.45,x0+2.61+sw,y+.25,1.3);
 stripe(c,K,x0+2.81+sw,y+3.4,7.6,1.95,.55,'#1c2a36');driver(c,K,x0+2.3+sw,y+2.0,2.2);
 K.box(c,x0+.9+sw,y+8,3.1,1.2,1.2,.2,IRN);c.strokeStyle='#9aa0a8';c.lineWidth=Math.max(1,K.PJ.s*.08);c.beginPath();K.mv(c,x0+1.5+sw,y+8.6,3.3);K.ln(c,x0+1.5+sw,y+9.6,4.1);K.ln(c,x0+1.5+sw,y+8.4,4.6);K.mv(c,x0+.9+sw,y+8.4,4.6);K.ln(c,x0+2.1+sw,y+8.4,4.6);c.stroke();spark(c,K,x0+1.5,y+8.4,4.65);
 lamp(c,K,x0+1.5,y+.25,1.2,'#fff0b0');lamp(c,K,x0+.6,y+11.41,1.2,'#ff5a3a');lamp(c,K,x0+2.4,y+11.41,1.2,'#ff5a3a')}
function fusion(c,t,K,T,x0,xs,y){const B=T.B,hv=L.hov,s=K.PJ.s,pl=.55+.45*Math.sin(performanceT*3);
 // lebegés: fénylő mágnessín-folt a sín fölött
 c.globalCompositeOperation='lighter';c.fillStyle=T.T;c.globalAlpha=.22+.12*pl;K.quad(c,T.T,x0+.1,y+.2,.15,x0+2.9,y+.2,.15,x0+2.9,y+T.L,.15,x0+.1,y+T.L,.15);c.globalAlpha=.3*pl;for(let i=0;i<6;i++){K.PJ.p(x0+1.4,y+.8+i*1.9,.2);c.beginPath();c.ellipse(K.PJ.X,K.PJ.Y,s*2,s*.9,0,0,6.2832);c.fill()}
 c.globalAlpha=.75;c.strokeStyle=T.T;c.lineWidth=Math.max(1,s*.12);c.beginPath();K.mv(c,x0+.1,y+T.L,.22);K.ln(c,x0+.1,y-14,.22);K.mv(c,x0+2.9,y+T.L,.22);K.ln(c,x0+2.9,y-14,.22);c.stroke();c.globalAlpha=1;c.globalCompositeOperation='source-over';
 K.quad(c,B[2],x0+.4,y+.2,hv+1.2,x0+2.6,y+.2,hv+1.2,x0+2.8,y+2.2,hv+2.9,x0+.2,y+2.2,hv+2.9);K.quad(c,B[1],x0+2.6,y+.2,hv+.4,x0+2.8,y+2.2,hv+.4,x0+2.8,y+2.2,hv+2.9,x0+2.6,y+.2,hv+1.2);
 K.box(c,x0+.2,y+2.2,hv+.4,2.6,8.6,2.5,B);cylY(c,K,x0+1.5,y+2.4,hv+2.9,.9,8.2,B);
 c.strokeStyle=T.T;c.globalAlpha=.7+.3*pl;c.lineWidth=Math.max(1,s*.16);c.beginPath();K.mv(c,x0+2.81,y+.3,hv+.9);K.ln(c,x0+2.81,y+10.8,hv+.9);K.mv(c,x0+2.81,y+2.3,hv+2.2);K.ln(c,x0+2.81,y+10.8,hv+2.2);K.mv(c,x0+.2,y+10.81,hv+.9);K.ln(c,x0+2.8,y+10.81,hv+.9);c.stroke();c.globalAlpha=1;
 K.quad(c,'#0e1a22',x0+.7,y+1.1,hv+1.9,x0+2.4,y+1.1,hv+1.9,x0+2.55,y+2.0,hv+2.6,x0+.55,y+2.0,hv+2.6);driver(c,K,x0+2.2,y+1.9,hv+2);
 // forgó energiagyűrű a hátsó végen
 K.PJ.p(x0+1.5,y+9.5,hv+4);const X=K.PJ.X,Y=K.PJ.Y,a=performanceT*2.5;c.strokeStyle=T.T;c.lineWidth=Math.max(1,s*.14);c.globalAlpha=.8;c.beginPath();c.ellipse(X,Y,s*1.3,s*.5,a,0,6.2832);c.stroke();c.beginPath();c.ellipse(X,Y,s*1.3,s*.5,-a,0,6.2832);c.stroke();c.globalAlpha=1;
 lamp(c,K,x0+1.5,y+.25,hv+1,'#b8f8ff')}
L.time=function(tt){performanceT=+tt||0};
W.HLOCO=L;
})(typeof window!=='undefined'?window:globalThis);
