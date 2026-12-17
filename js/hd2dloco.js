/* Drill Up – v6.05 Dioráma depó: élethű mozdonyok a mozdony mind a 20 fejlesztési szintjén, nyolc generációban
   (data/theme.js HDEP.LOCOT): rozsdás tolató gőzös -> tenderes gőzös -> expressz-gőzös -> dízel tolató -> fővonali dízel ->
   villanymozdony -> nagysebességű -> fúziós lebegő. Mozgás: a kerekek és a rudazat a megtett úttal forognak (szög = út / sugár),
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
const RUSTC='#8a4a22',DUST='#a88c66',SOOT='#1a1714',MUD='#5a4630';let GK=1;
const BND=['#000','#000','#000'],CP={y:0,z:0},IRNW=['#1a1b1e','#3a3c42','#8a8e96'],IRNR=['#33363c','#24262a','#55585f'],INS=['#e8e2d0','#b8b2a0','#fffae8'],BCN=['#d08a10','#a86a08','#ffc040'],NUM=['#e8e2d0','#c8c2b0','#f8f4e8'],
 FRM='#1a1b1e',RIV='rgba(255,236,190,.5)',SHD='rgba(0,0,0,.3)',HIL='rgba(255,255,255,.32)';let performanceT=0;
let PT=null,PN=0,PI=0;// részecskék: x, y, z, kor, élettartam, méret, fajta, oldalsebesség
const PF=8;function parts(){if(PT)return PT;const t=D();PN=Math.max(8,(t&&t.LOCO_P)|0||56);PT=new Float32Array(PN*PF);for(let i=0;i<PN;i++)PT[i*PF+4]=-1;return PT}
function emit(x,y,z,life,sz,type,vx){const P=parts(),o=PI*PF;P[o]=x;P[o+1]=y;P[o+2]=z;P[o+3]=0;P[o+4]=life;P[o+5]=sz;P[o+6]=type;P[o+7]=vx;PI=(PI+1)%PN}
const L={err:'',S:0,v:0,a:0,sw:0,br:0,y0:NaN,ch:0,tm:0,ti:0,hov:0,
 // a szinthez tartozó generáció (indexe a LOCOT-ban); rossz bemenetre az első
 tier(lm){const t=D(),T=t&&t.LOCOT;if(!T)return 0;lm=+lm;if(!Number.isFinite(lm))lm=0;let k=0;for(let i=0;i<T.length;i++)if(lm>=T[i].lm)k=i;return k},
 len(lm){const t=D();return t&&t.LOCOT?t.LOCOT[L.tier(lm)].L:(t&&t.LOCO_L)||9},
 // mozgás: a mozdony orrának y-ja képkockánként; az út (S) előjeles, a sebesség és a gyorsulás simított
 step(dt,y,lm,tt){const t=D();if(!t)return;dt=Number.isFinite(dt)?Math.min(.1,Math.max(0,dt)):0;y=+y;if(!Number.isFinite(y))return;
  let dy=Number.isFinite(L.y0)?y-L.y0:0;if(Math.abs(dy)>3)dy=0;L.y0=y;L.S+=dy;if(Math.abs(L.S)>1e6)L.S%=1e3;
  const v=dt>0?dy/dt:0,v0=L.v;L.v+=(v-L.v)*Math.min(1,dt*6);L.a=dt>0?(L.v-v0)/dt:0;const sp=Math.abs(L.v);
  L.sw=(t.SWAY||0)*Math.sin(L.S*1.3)*Math.min(1,sp/3);
  L.br+=((sp>.3&&L.a*L.v<-.25*sp?1:0)-L.br)*Math.min(1,dt*8);// fékezés: lassul (a gyorsulás a sebességgel ellentétes)
  const ti=L.tier(lm),T=t.LOCOT[ti],x0=t.RAIL_X-1.4;L.ti=ti;L.hov=T.k==='fusion'?.35+.06*Math.sin(tt*2):0;
  // füst, gőz (a világban marad)
  const P=parts();for(let i=0;i<PN;i++){const o=i*PF;if(P[o+4]<0)continue;P[o+3]+=dt;if(P[o+3]>=P[o+4]){P[o+4]=-1;continue}const ty=P[o+6];P[o+2]+=dt*(ty===4?.12:ty===3?.3:1.1);P[o]+=dt*(P[o+7]+.25)}
  const steam=T.k==='tank'||T.k==='mogul'||T.k==='pacific',dsl=T.k==='shunter'||T.k==='diesel';
  if(sp>.8&&T.k!=='fusion'&&hs(tt*31|0)>.55)emit(x0+2.9,y+.6+hs(tt*17|0)*T.L,.15,1.1,.28+Math.min(.3,sp/20),4,.9);// a kerekek felverte por
  if(steam){const R=Math.max(.2,T.R),ch=Math.floor(L.S/(2*Math.PI*R)*(t.CHUFF||4)),cx=x0+1.4,cy=y+(T.k==='tank'?.85:T.k==='mogul'?.8:.9),cz=T.k==='tank'?3.8:T.k==='mogul'?4.1:4.4;
   if(ch!==L.ch&&sp>.05){emit(cx,cy,cz,2.2+Math.min(1,sp/4),.65+Math.min(.5,sp/8),L.ch&1?1:0,0);L.ch=ch}
   L.tm+=dt;if(L.tm>(sp>.05?.6:.32)){L.tm=0;emit(cx,cy,cz,3.4,.6,0,0);if(sp<.05&&hs(tt*.37|0)>.8)emit(cx,y+(T.k==='tank'?3.4:4.3),cz-.6,.8,.25,3,0)}
   // induláskor a hengercsapokból oldalra gőz
   if(sp>.1&&sp<2.5&&L.a>.05&&hs(tt*13|0)>.5)emit(x0+2.7,y+(T.k==='pacific'?1.6:1.3),.7,.7,.3,3,2.2)}
  else if(dsl){const thr=.3+Math.min(1,sp/5)+Math.max(0,Math.min(1,L.a));L.tm+=dt;if(L.tm>.32/thr){L.tm=0;emit(x0+1.4,y+(T.k==='shunter'?1.6:5.2),T.k==='shunter'?3.1:3.6,1.2+thr*.5,.22+thr*.15,2,0)}}},
 // a mozdony rajza (y: az orr; a vonat a −y irányba indul)
 draw(c,t,K,y,lm){const ti=L.tier(lm),T=t.LOCOT[ti];GK=t.GRIME?+t.GRIME[ti]||0:0;const x0=t.RAIL_X-1.4,xs=x0+2.6,sw=L.sw,B=T.B;
  K.box(c,x0+.2,y,.3,2.4,T.L,.25,IRN);// alváz-gerenda
  if(T.k==='tank')tank(c,t,K,T,x0,xs,y,sw);else if(T.k==='mogul')mogul(c,t,K,T,x0,xs,y,sw);else if(T.k==='pacific')pacific(c,t,K,T,x0,xs,y,sw);
  else if(T.k==='shunter')shunter(c,t,K,T,x0,xs,y,sw);else if(T.k==='diesel')diesel(c,t,K,T,x0,xs,y,sw);else if(T.k==='electric')electric(c,t,K,T,x0,xs,y,sw);
  else if(T.k==='hs')hs2(c,t,K,T,x0,xs,y,sw);else fusion(c,t,K,T,x0,xs,y)},
 // füst és gőz (a vonat után rajzolódik)
 fx(c,t,K){const P=parts(),C=t.SMOKE,s=K.PJ.s;for(let i=0;i<PN;i++){const o=i*PF;if(P[o+4]<0)continue;const u=P[o+3]/P[o+4],ty=P[o+6]|0;K.PJ.p(P[o],P[o+1],P[o+2]);
  c.globalAlpha=(ty===4?.42:ty===3?.75:ty===0?.7:.62)*(1-u)*(u<.08?u/.08:1);c.fillStyle=C[ty]||C[0];c.beginPath();c.arc(K.PJ.X,K.PJ.Y,Math.max(1,s*P[o+5]*(.7+u*2.6)),0,6.2832);c.fill()}c.globalAlpha=1},
 reset(){L.y0=NaN;L.v=0;L.a=0;L.sw=0;L.br=0;const P=parts();for(let i=0;i<PN;i++)P[i*PF+4]=-1}
};
// ---- közös elemek ----
// vízszintes henger (kazán) az y tengely mentén: 10 oldalú hasáb, csak a látható lapok; a hátsó (+y) véglap korong
function cylY(c,K,cx,y,cz,r,len,C,nc){for(let i=0;i<10;i++){const a0=i*.6283,a1=a0+.6283,m=a0+.3142,cm=Math.cos(m),sm=Math.sin(m);if(cm+1.2*sm<0)continue;
  const col=sm>.55?C[2]:cm>.2?C[1]:C[0];K.quad(c,col,cx+Math.cos(a0)*r,y,cz+Math.sin(a0)*r,cx+Math.cos(a1)*r,y,cz+Math.sin(a1)*r,cx+Math.cos(a1)*r,y+len,cz+Math.sin(a1)*r,cx+Math.cos(a0)*r,y+len,cz+Math.sin(a0)*r)}
 if(!nc)K.discY(c,cx,y+len,cz,r,12,0,0,C[0])}
function band(c,K,cx,y,cz,r,col){BND[0]=BND[1]=BND[2]=col;cylY(c,K,cx,y,cz,r*1.04,.2,BND,1)}
// fénycsík a kazán tetején (a fényes festés csillanása)
function gloss(c,K,cx,y0,y1,cz,r){c.strokeStyle=HIL;c.lineWidth=Math.max(1,K.PJ.s*.1);c.beginPath();K.mv(c,cx+r*.35,y0,cz+r*.93);K.ln(c,cx+r*.35,y1,cz+r*.93);c.stroke()}
// kerék: abroncs, tárcsa, küllők, ellensúly (a szög az útból), agy, abroncs-csillanás; fékezéskor szikra; a forgattyúcsap helyét a CP-be írja
function wheel(c,K,xs,wy,r,W,spk){const a=-L.S/Math.max(.1,r);K.discX(c,xs,wy,r,r,14,0,a,W[0]);K.discX(c,xs+.01,wy,r,r*.84,14,0,a,W[1]);
 if(spk){K.spokesX(c,xs+.02,wy,r,r*.78,a,W[2]);c.fillStyle=W[0];c.beginPath();K.mv(c,xs+.025,wy,r);for(let k=0;k<5;k++){const b=a+3.1416-.7+k*.35;K.ln(c,xs+.025,wy+Math.cos(b)*r*.8,r+Math.sin(b)*r*.8)}c.closePath();c.fill()}
 K.discX(c,xs+.03,wy,r,r*.18,6,0,0,BRS[0]);c.strokeStyle=HIL;c.lineWidth=1;c.beginPath();K.mv(c,xs+.03,wy-r*.75,r+r*.62);K.ln(c,xs+.03,wy-r*.97,r+r*.2);c.stroke();
 if(L.br>.2&&hs(Math.floor(performanceT*24)+wy*7.3)>.35)brk(c,K,xs+.05,wy+r*.3,wy*7.3);
 CP.y=wy+Math.cos(a)*r*.5;CP.z=r+Math.sin(a)*r*.5}
// fékszikra: izzó pont, szétfröccsenő szikrák (a menetiránnyal szemben), halvány fény
function brk(c,K,x,y,sd){K.PJ.p(x,y,.06);const X=K.PJ.X,Y=K.PJ.Y,q=Math.max(1,K.PJ.s*.14),f=Math.floor(performanceT*24);c.globalCompositeOperation='lighter';c.globalAlpha=.35;c.fillStyle='#ff9a30';c.beginPath();c.arc(X,Y,q*4,0,6.2832);c.fill();c.globalAlpha=1;c.globalCompositeOperation='source-over';
 c.fillStyle='#fff8d0';c.fillRect(X-q,Y-q,q*2,q*2);for(let k=0;k<5;k++){const u=hs(f+sd+k*3.7),v=hs(f+sd+k*1.9);c.fillStyle=k&1?'#ffd060':'#ff8a20';c.fillRect(X+q*(1+u*6),Y-q*(1+v*4)+q*u*2,q,q)}}
function rod(c,K,x,y1,z1,y2,z2,w,col){c.strokeStyle=col;c.lineWidth=Math.max(1,K.PJ.s*w);c.beginPath();K.mv(c,x,y1,z1);K.ln(c,x,y2,z2);c.stroke()}
// hajtott kerékcsoport csatlórúddal, hajtórúddal, keresztfejjel és vezérművel (a dugattyú a henger felől)
function drivers(c,K,xs,y1,n,dy,r,W,cylY0){let py=0,pz=0,fy=0,fz=0;for(let i=0;i<n;i++){wheel(c,K,xs,y1+i*dy,r,W,true);if(i===0){fy=CP.y;fz=CP.z}py=CP.y;pz=CP.z}
 rod(c,K,xs+.06,fy,fz,py,pz,.16,'#c8ccd2');rod(c,K,xs+.065,fy,fz+.04,py,pz+.04,.05,'#f0f2f6');// csatlórúd, csillanással
 if(cylY0!==undefined){const a=-L.S/Math.max(.1,r),ch=cylY0+1.1+Math.cos(a)*r*.5;
  rod(c,K,xs+.05,cylY0+.9,r+.12,cylY0+2.2,r+.12,.05,'#6a6e76');rod(c,K,xs+.05,cylY0+.9,r-.12,cylY0+2.2,r-.12,.05,'#6a6e76');// keresztfej-vezeték
  K.box(c,xs-.02,ch-.15,r-.14,.12,.3,.28,IRN);rod(c,K,xs+.07,cylY0+.5,r,ch,r,.08,'#e0e4ea');rod(c,K,xs+.08,ch,r,fy,fz,.14,'#d8dce2');
  const vy=fy+Math.sin(a)*r*.3,vz=fz+.25;rod(c,K,xs+.09,vy,vz,cylY0+.6,r+.5,.06,'#b0b4ba');rod(c,K,xs+.09,vy,vz,vy+.3,r+.8,.05,'#b0b4ba')}}
// gőzhenger oldalt: henger rézgyűrűkkel és a tolattyúszekrénnyel
function scyl(c,K,x,y,r,len){K.box(c,x-r*.6,y+.15,r*2,r*1.2,len-.3,.32,IRN);cylY(c,K,x,y,r+.02,r,len,IRN);band(c,K,x,y,r+.02,r,BRS[1]);band(c,K,x,y+len-.2,r+.02,r,BRS[1])}
// szegecssor a +x oldalon
function rivX(c,K,x,y0,y1,z,n){c.fillStyle=RIV;const q=Math.max(1,K.PJ.s*.09);for(let i=0;i<=n;i++){K.PJ.p(x,y0+(y1-y0)*i/n,z);c.fillRect(K.PJ.X,K.PJ.Y,q,q)}}
// keretes ablak a +x oldalon és a +y végen (osztóléccel)
function frR(c,K,x,y,z,w,h,f){K.winR(c,x,y,z,w,h,f);c.strokeStyle=FRM;c.lineWidth=Math.max(1,K.PJ.s*.07);c.beginPath();K.mv(c,x+.01,y,z);K.ln(c,x+.01,y+w,z);K.ln(c,x+.01,y+w,z+h);K.ln(c,x+.01,y,z+h);c.closePath();K.mv(c,x+.01,y+w*.5,z);K.ln(c,x+.01,y+w*.5,z+h);c.stroke()}
function frL(c,K,x,y,z,w,h,f){K.winL(c,x,y,z,w,h,f);c.strokeStyle=FRM;c.lineWidth=Math.max(1,K.PJ.s*.07);c.beginPath();K.mv(c,x,y+.01,z);K.ln(c,x+w,y+.01,z);K.ln(c,x+w,y+.01,z+h);K.ln(c,x,y+.01,z+h);c.closePath();c.stroke()}
// ajtó körvonala kilinccsel, rács, korlát, rugó a +x oldalon
function doorR(c,K,x,y,z,w,h){c.strokeStyle=SHD;c.lineWidth=Math.max(1,K.PJ.s*.06);c.beginPath();K.mv(c,x+.01,y,z);K.ln(c,x+.01,y,z+h);K.ln(c,x+.01,y+w,z+h);K.ln(c,x+.01,y+w,z);c.stroke();lamp(c,K,x+.02,y+w*.8,z+h*.5,'#c8ccd2')}
function grille(c,K,x,y,z,w,h,n){K.winR(c,x,y,z,w,h,'#1e2024');c.strokeStyle='#5a5e66';c.lineWidth=1;c.beginPath();for(let i=1;i<n;i++){K.mv(c,x+.01,y+w*i/n,z);K.ln(c,x+.01,y+w*i/n,z+h)}c.stroke()}
function rail(c,K,x,y0,y1,z,h,col){c.strokeStyle=col;c.lineWidth=Math.max(1,K.PJ.s*.06);c.beginPath();K.mv(c,x,y0,z+h);K.ln(c,x,y1,z+h);const n=Math.max(1,Math.round((y1-y0)/1.2));for(let i=0;i<=n;i++){const q=y0+(y1-y0)*i/n;K.mv(c,x,q,z);K.ln(c,x,q,z+h)}c.stroke()}
function spring(c,K,x,y,z,h){c.strokeStyle='#8a8e96';c.lineWidth=Math.max(1,K.PJ.s*.06);c.beginPath();K.mv(c,x,y,z);for(let i=1;i<=6;i++)K.ln(c,x,y+(i%2?.12:-.12),z+h*i/6);c.stroke()}
// személyzet: mozdonyvezető (menet közben kihajol), gőzösön a fűtő lapátol
function person(c,K,x,y,z,shirt,lean){K.PJ.p(x,y,z);const q=Math.max(1,K.PJ.s*.22),X=K.PJ.X+lean*q,Y=K.PJ.Y;c.fillStyle=shirt;c.fillRect(X-q,Y-q*1.6,q*2,q*1.6);c.fillStyle='#e8b890';c.fillRect(X-q*.6,Y-q*2.8,q*1.2,q*1.1);c.fillStyle='#3a3a40';c.fillRect(X-q*.75,Y-q*3.2,q*1.5,q*.5)}
function crew(c,K,x,y,z,fire,fy){const sp=Math.abs(L.v);person(c,K,x,y,z,'#2a3a5a',sp>.3&&sp<3?1:0);
 if(fire){const a=Math.sin(performanceT*3.2),q=Math.max(1,K.PJ.s*.22);person(c,K,x-1,fy,z-.15,'#5a4a3a',0);K.PJ.p(x-1,fy,z-.15);c.strokeStyle='#8a8e96';c.lineWidth=Math.max(1,q*.5);c.beginPath();c.moveTo(K.PJ.X,K.PJ.Y-q);c.lineTo(K.PJ.X+q*(1.4+a*1.2),K.PJ.Y-q*(.4+a*.8));c.stroke();
  if(a>.6){c.fillStyle='rgba(255,150,40,.55)';c.fillRect(K.PJ.X-q*2,K.PJ.Y-q*.5,q*1.5,q)}}}
function lamp(c,K,x,y,z,col){K.PJ.p(x,y,z);const q=Math.max(1,K.PJ.s*.3);c.fillStyle=col;c.fillRect(K.PJ.X-q/2,K.PJ.Y-q/2,q,q)}
function body(c,K,x,y,z,dx,dy,dz,C){K.box(c,x,y,z,dx,dy,dz,C);c.strokeStyle='rgba(0,0,0,.22)';c.lineWidth=1;c.beginPath();K.mv(c,x+dx,y,z+.02);K.ln(c,x+dx,y+dy,z+.02);c.stroke()}
// gőzös kabin: test, szegecsek, keretes (éjjel világító) ablakok, rézszámtábla, kapaszkodó, lépcső, kiugró tető két lépcsőben
function cab(c,K,T,x,y,z,dx,dy,dz){const B=T.B;body(c,K,x,y,z,dx,dy,dz,B);rivX(c,K,x+dx+.01,y+.1,y+dy-.1,z+.12,6);rivX(c,K,x+dx+.01,y+.1,y+dy-.1,z+dz-.12,6);
 frR(c,K,x+dx,y+.3,z+1.2,dy*.42,.8,WIN);frR(c,K,x+dx,y+dy*.55,z+1.2,dy*.3,.8,WIN);frL(c,K,x+.35,y+dy,z+1.2,.7,.7,WIN);frL(c,K,x+dx-1.05,y+dy,z+1.2,.7,.7,WIN);
 K.box(c,x+dx-.02,y+dy*.55,z+.35,.05,.6,.35,BRS);rod(c,K,x+dx+.06,y+dy-.08,z+.1,y+dy-.08,z+dz-.3,.06,BRS[0]);K.box(c,x+dx-.3,y+dy-.6,z-.35,.4,.55,.08,IRN);
 K.box(c,x-.2,y-.2,z+dz,dx+.4,dy+.4,.12,IRN);K.box(c,x+.15,y+.1,z+dz+.12,dx-.3,dy-.2,.1,IRNR)}
// szerkocsi: szegecsek, rézcsík, szénrakás rögökkel, szerszámláda, hátsó létra
function tender(c,K,T,x,y,dy,h){const B=T.B,z=.85;K.box(c,x,y,z,2.4,dy,h,B);rivX(c,K,x+2.41,y+.1,y+dy-.1,z+.12,8);rivX(c,K,x+2.41,y+.1,y+dy-.1,z+h-.12,8);
 c.strokeStyle=T.T;c.lineWidth=Math.max(1,K.PJ.s*.09);c.beginPath();K.mv(c,x+2.42,y,z+.3);K.ln(c,x+2.42,y+dy,z+.3);K.mv(c,x+2.42,y,z+h-.3);K.ln(c,x+2.42,y+dy,z+h-.3);c.stroke();
 const zt=z+h;K.quad(c,'#141210',x+.1,y+.1,zt,x+2.3,y+.1,zt,x+2.15,y+dy*.8,zt,x+.2,y+dy*.8,zt);
 for(let i=0;i<14;i++){K.PJ.p(x+.3+hs(i)*1.8,y+.2+hs(i+5)*dy*.7,zt+.1+hs(i+9)*.25);c.fillStyle=i%3?'#2a2622':i%2?'#4a4640':'#3a3630';c.fillRect(K.PJ.X,K.PJ.Y,K.PJ.s*.4,K.PJ.s*.3)}
 K.box(c,x+.2,y+dy*.82,zt,2,dy*.16,.35,IRN);c.strokeStyle='#6a6e76';c.lineWidth=Math.max(1,K.PJ.s*.06);c.beginPath();for(let i=0;i<4;i++){K.mv(c,x+1.6,y+dy+.01,z+.2+i*.4);K.ln(c,x+2,y+dy+.01,z+.2+i*.4)}K.mv(c,x+1.6,y+dy+.01,z);K.ln(c,x+1.6,y+dy+.01,zt);K.mv(c,x+2,y+dy+.01,z);K.ln(c,x+2,y+dy+.01,zt);c.stroke();
 lamp(c,K,x+.4,y+dy+.02,z+.3,'#ff5a3a')}
// gőzös orr: ütközőgerenda, ütközők, pályakotró, füstszekrény-ajtó csillanása
function nose(c,K,x0,xs,y,z){K.box(c,x0+.1,y,.45,2.8,.25,.5,RED);K.cylV(c,x0+.45,y,.55,.1,.3,IRN);K.cylV(c,x0+2.45,y,.55,.1,.3,IRN);
 K.quad(c,IRN[1],xs-.05,y+.25,.45,xs-.05,y-.45,.06,xs-.05,y+.25,.06,xs-.05,y+.25,.45);c.strokeStyle='#5a5e66';c.lineWidth=1;c.beginPath();for(let i=1;i<4;i++){K.mv(c,xs-.04,y+.25-i*.18,.06);K.ln(c,xs-.04,y+.25,.06+i*.1)}c.stroke()}
// kosz és por a +x oldalon: poros alsó sáv egyenetlen felső széllel, koromcsíkok felülről, sárfröccs; k = mennyiség (0..1)
function grime(c,K,x,y0,y1,z0,h,k,sd){if(k<=0)return;const n=Math.max(2,Math.ceil((y1-y0)/.3));c.globalAlpha=.6*k;c.fillStyle=DUST;c.beginPath();K.mv(c,x,y0,z0);for(let i=0;i<=n;i++)K.ln(c,x,y0+(y1-y0)*i/n,z0+h*(.16+.26*hs(sd+i)));K.ln(c,x,y1,z0);c.closePath();c.fill();
 c.globalAlpha=.42*k;c.fillStyle=SOOT;const m=Math.ceil((y1-y0)*1.8);for(let i=0;i<m;i++){const q=y0+(y1-y0)*hs(sd+i*3.1),l=h*(.15+.45*hs(sd+i*5.7)),w=.06+.12*hs(sd+i*1.3);K.quad(c,SOOT,x,q,z0+h,x,q+w,z0+h,x,q+w*.4,z0+h-l,x,q,z0+h-l*.8)}
 c.globalAlpha=.7*k;c.fillStyle=MUD;const p=Math.max(1,K.PJ.s*.1);for(let i=0;i<m*3;i++){K.PJ.p(x,y0+(y1-y0)*hs(sd+i*2.3),z0+h*.4*hs(sd+i*4.1));c.fillRect(K.PJ.X,K.PJ.Y,p*(1+(i&1)),p)}c.globalAlpha=1}
// korom a kazán tetején a kémény mögött és a dízel kipufogója körül
function soot(c,K,cx,y0,y1,z,k){if(k<=0)return;c.globalAlpha=.5*k;c.fillStyle=SOOT;for(let i=0;i<6;i++){K.PJ.p(cx+(hs(i+40)-.5)*.6,y0+(y1-y0)*i/6,z);c.beginPath();c.ellipse(K.PJ.X,K.PJ.Y,K.PJ.s*(.5+.4*hs(i+50))*(1-i/8),K.PJ.s*.25,0,0,6.2832);c.fill()}c.globalAlpha=1}
// ---- generációk ----
function tank(c,t,K,T,x0,xs,y,sw){const B=T.B,cx=x0+1.4+sw;nose(c,K,x0,xs,y);K.box(c,x0+.1,y+T.L-.25,.45,2.8,.25,.5,RED);
 K.box(c,x0+.4+sw,y+.5,.95,2,4.4,.12,IRN);scyl(c,K,xs-.2,y+.45,.38,1.3);
 cylY(c,K,cx,y+.5,1.75,.72,4.5,B);cylY(c,K,cx,y+.5,1.75,.74,.9,IRN,1);gloss(c,K,cx,y+1.5,y+4.8,1.75,.72);grime(c,K,cx+.7,y+.5,y+5,1.3,.75,GK*.8,5);band(c,K,cx,y+1.5,1.75,.72,T.T);band(c,K,cx,y+2.9,1.75,.72,T.T);band(c,K,cx,y+4.3,1.75,.72,T.T);rod(c,K,x0+2.2+sw,y+.8,2.35,y+4.8,2.35,.06,BRS[0]);
 K.cylV(c,cx,y+.85,2.4,.2,1.3,IRN);K.cylV(c,cx,y+.85,3.6,.3,.16,IRN);K.cylV(c,cx,y+3.4,2.55,.3,.35,BRS);K.cylV(c,cx,y+2.2,2.5,.2,.22,BRS);K.cylV(c,cx+.3,y+4.6,2.45,.06,.35,BRS);
 cab(c,K,T,x0+.3+sw,y+4.9,.9,2.4,2.3,2.2);grime(c,K,x0+2.71+sw,y+4.9,y+7.2,.9,2.2,GK,3);soot(c,K,cx,y+1.1,y+3.2,2.47,GK);crew(c,K,x0+2.2+sw,y+5.75,2.15,true,y+6.6);
 drivers(c,K,xs,y+2.3,2,1.65,T.R,T.W,y+.5);lamp(c,K,cx,y+.05,1.25,'#ffe08a')}
function mogul(c,t,K,T,x0,xs,y,sw){const B=T.B,cx=x0+1.4+sw;nose(c,K,x0,xs,y);
 K.box(c,x0+.05+sw,y+.3,1.05,2.9,6,.08,IRN);scyl(c,K,xs-.25,y+.7,.42,1.5);cylY(c,K,cx,y+.3,1.95,.8,5.9,B);cylY(c,K,cx,y+.3,1.95,.82,1.1,IRN,1);gloss(c,K,cx,y+1.4,y+6.2,1.95,.8);grime(c,K,cx+.78,y+.3,y+6.2,1.45,.85,GK*.8,9);rod(c,K,x0+2.25+sw,y+1.2,2.6,y+6.1,2.6,.06,BRS[0]);for(let i=0;i<4;i++)band(c,K,cx,y+1.3+i*1.4,1.95,.8,T.T);
 K.cylV(c,cx,y+.8,2.7,.24,1.2,IRN);K.cylV(c,cx,y+.8,3.85,.34,.16,IRN);K.cylV(c,cx,y+2.7,2.7,.3,.4,BRS);K.cylV(c,cx,y+4.3,2.7,.34,.45,BRS);K.cylV(c,cx+.3,y+5.8,2.7,.06,.4,BRS);
 cab(c,K,T,x0+.2+sw,y+6.2,.9,2.6,2,2.6);grime(c,K,x0+2.81+sw,y+6.2,y+8.2,.9,2.6,GK,7);soot(c,K,cx,y+1.1,y+3.6,2.75,GK);crew(c,K,x0+2.3+sw,y+7.05,2.3,true,y+7.8);tender(c,K,T,x0+.3,y+8.4,2,1.7);grime(c,K,x0+2.71,y+8.4,y+10.4,.85,1.7,GK,11);
 wheel(c,K,xs,y+1.1,.36,T.W,true);drivers(c,K,xs,y+2.7,3,1.45,T.R,T.W,y+.8);wheel(c,K,xs-.1,y+8.9,.36,IRNW,true);wheel(c,K,xs-.1,y+9.9,.36,IRNW,true);lamp(c,K,cx,y+.05,1.5,'#ffe08a')}
function pacific(c,t,K,T,x0,xs,y,sw){const B=T.B,cx=x0+1.4+sw;nose(c,K,x0,xs,y);
 K.box(c,x0+.05+sw,y+.3,1.25,2.9,7.2,.08,IRN);scyl(c,K,xs-.3,y+.8,.48,1.7);cylY(c,K,cx,y+.25,2.3,.95,7.2,B);cylY(c,K,cx,y+.25,2.3,.97,1.3,IRN,1);gloss(c,K,cx,y+1.6,y+7.4,2.3,.95);grime(c,K,cx+.93,y+.25,y+7.45,1.7,1,GK*.8,15);rod(c,K,x0+2.4+sw,y+1.4,3.05,y+7.4,3.05,.06,BRS[0]);for(let i=0;i<5;i++)band(c,K,cx,y+1.2+i*1.45,2.3,.95,T.T);
 K.quad(c,B[1],xs-.15+sw,y+.15,1.5,xs-.15+sw,y+1.9,1.5,xs-.15+sw,y+1.9,3.2,xs-.15+sw,y+.15,2.9);rivX(c,K,xs-.14+sw,y+.3,y+1.8,1.65,4);// füstterelő lemez
 K.cylV(c,cx,y+.9,3.2,.26,1,IRN);K.cylV(c,cx,y+2.9,3.15,.3,.4,BRS);K.cylV(c,cx,y+4.5,3.2,.36,.4,BRS);K.cylV(c,cx+.35,y+6.9,3.1,.07,.45,BRS);K.cylV(c,cx-.3,y+6.3,3.2,.12,.3,BRS);
 cab(c,K,T,x0+.2+sw,y+7.5,.95,2.6,2,2.8);grime(c,K,x0+2.81+sw,y+7.5,y+9.5,.95,2.8,GK,13);soot(c,K,cx,y+1.3,y+4,3.25,GK);crew(c,K,x0+2.3+sw,y+8.35,2.5,true,y+9.1);tender(c,K,T,x0+.25,y+9.65,1.95,1.9);grime(c,K,x0+2.66,y+9.65,y+11.6,.85,1.9,GK,17);
 wheel(c,K,xs,y+.9,.4,T.W,true);wheel(c,K,xs,y+1.9,.4,T.W,true);drivers(c,K,xs,y+3.6,3,1.75,T.R,T.W,y+.9);wheel(c,K,xs,y+8.6,.45,T.W,true);wheel(c,K,xs-.1,y+10.1,.38,IRNW,true);wheel(c,K,xs-.1,y+11.1,.38,IRNW,true);
 lamp(c,K,cx,y+.05,1.6,'#ffe08a')}
// villogó borostyán jelzőfény a tetőn (forog)
function beacon(c,K,x,y,z){const a=performanceT*7,on=Math.sin(a)>0;K.cylV(c,x,y,z,.16,.22,BCN);if(on){K.PJ.p(x,y,z+.12);c.globalCompositeOperation='lighter';c.globalAlpha=.55;c.fillStyle='#ffb020';c.beginPath();c.arc(K.PJ.X+Math.cos(a)*K.PJ.s*.4,K.PJ.Y,K.PJ.s*.7,0,6.2832);c.fill();c.globalAlpha=1;c.globalCompositeOperation='source-over'}}
function horn(c,K,x,y,z){K.box(c,x,y,z,.18,.5,.12,IRN);K.cylV(c,x+.09,y+.1,z+.12,.06,.1,IRN)}
function shunter(c,t,K,T,x0,xs,y,sw){const B=T.B;K.box(c,x0+.1,y+.1,.55,2.8,8.2,.4,IRN);rivX(c,K,x0+2.91,y+.3,y+8.1,.65,14);
 for(let i=0;i<6;i++){K.quad(c,i%2?T.T:B[1],x0+2.91,y+.1+i*.25,.55,x0+2.91,y+.35+i*.25,.55,x0+2.91,y+.6+i*.25,.95,x0+2.91,y+.35+i*.25,.95);K.quad(c,i%2?T.T:B[1],x0+2.91,y+7.1+i*.2,.55,x0+2.91,y+7.3+i*.2,.55,x0+2.91,y+7.5+i*.2,.95,x0+2.91,y+7.3+i*.2,.95)}
 for(let i=0;i<3;i++)wheel(c,K,xs,y+1.6+i*1.8,T.R,T.W,true);{const a=-L.S/T.R;rod(c,K,xs+.06,y+1.6+Math.cos(a)*.25,T.R+Math.sin(a)*.25,y+5.2+Math.cos(a)*.25,T.R+Math.sin(a)*.25,.14,'#c8ccd2')}
 body(c,K,x0+.7+sw,y+.5,.95,1.6,4.8,1.55,B);for(let i=0;i<4;i++)doorR(c,K,x0+2.3+sw,y+.7+i*1.15,1.1,.95,1.2);grille(c,K,x0+2.31+sw,y+.6,2.05,.9,.35,6);
 grime(c,K,x0+2.31+sw,y+.5,y+5.3,.95,1.55,GK,19);soot(c,K,x0+1.5+sw,y+1.9,y+3.4,2.5,GK);rail(c,K,x0+2.75+sw,y+.4,y+5.3,.95,.75,T.T);K.cylV(c,x0+1.5+sw,y+1.6,2.5,.14,.6,IRN);K.cylV(c,x0+1.5+sw,y+1.6,3.1,.18,.08,IRN);
 body(c,K,x0+.3+sw,y+5.3,.95,2.4,2.1,2.5,B);frR(c,K,x0+2.7+sw,y+5.5,2.2,1.6,.9,GLS);frL(c,K,x0+.55+sw,y+7.4,2.2,.8,.8,GLS);frL(c,K,x0+1.55+sw,y+7.4,2.2,.8,.8,GLS);rivX(c,K,x0+2.71+sw,y+5.4,y+7.3,1.1,5);
 grime(c,K,x0+2.71+sw,y+5.3,y+7.4,.95,2.5,GK,23);crew(c,K,x0+2.2+sw,y+6.3,2.35,false,0);K.box(c,x0+.2+sw,y+5.2,3.45,2.6,2.3,.12,IRN);beacon(c,K,x0+1.5+sw,y+6.3,3.57);horn(c,K,x0+.6+sw,y+5.6,3.57);
 body(c,K,x0+.7+sw,y+7.4,.95,1.6,.8,1.2,B);lamp(c,K,x0+1.5,y+.45,1.9,'#fff0b0');lamp(c,K,x0+1.5,y+8.2,1.9,'#ff5a3a')}
function bogie(c,K,x0,xs,y1,n,dy,r,W){K.box(c,x0+.35,y1-r-.15,.25,2.3,(n-1)*dy+2*r+.3,.45,IRN);for(let i=0;i<n;i++)wheel(c,K,xs,y1+i*dy,r,W,false);
 K.box(c,xs+.02,y1-r*.3,r*.55,.06,(n-1)*dy+r*.6,.18,IRN);for(let i=0;i<n;i++)spring(c,K,xs+.09,y1+i*dy,r*.75,.35);K.box(c,xs-.1,y1+(n-1)*dy*.5-.2,r*1.1,.15,.4,.2,BRS)}
function stripe(c,K,x,y,dy,z,h,col){K.quad(c,col,x,y,z,x,y+dy,z,x,y+dy,z+h,x,y,z+h)}
function diesel(c,t,K,T,x0,xs,y,sw){const B=T.B;bogie(c,K,x0,xs,y+1.1,3,1.1,T.R,T.W);bogie(c,K,x0,xs,y+7.3,3,1.1,T.R,T.W);K.box(c,x0+.5,y+4.4,.2,2,2.6,.7,IRN);rivX(c,K,x0+2.51,y+4.5,y+6.9,.55,5);
 body(c,K,x0+.2+sw,y+.3,.95,2.6,10,2.35,B);stripe(c,K,x0+2.81+sw,y+.3,10,1.65,.28,T.T);stripe(c,K,x0+2.81+sw,y+.3,10,1.05,.08,T.T);K.quad(c,T.T,x0+.2+sw,y+10.3,1.65,x0+2.8+sw,y+10.3,1.65,x0+2.8+sw,y+10.3,1.93,x0+.2+sw,y+10.3,1.93);
 frL(c,K,x0+.5+sw,y+10.3,2.15,.85,.75,GLS);frL(c,K,x0+1.65+sw,y+10.3,2.15,.85,.75,GLS);frR(c,K,x0+2.8+sw,y+.6,2.2,1.2,.8,GLS);frR(c,K,x0+2.8+sw,y+8.7,2.2,1.2,.8,GLS);crew(c,K,x0+2.3+sw,y+9.3,2.3,false,0);
 grime(c,K,x0+2.815+sw,y+.3,y+10.3,.95,2.35,GK,29);doorR(c,K,x0+2.8+sw,y+1.95,1.1,.6,1.6);doorR(c,K,x0+2.8+sw,y+8,1.1,.6,1.6);grille(c,K,x0+2.81+sw,y+2.7,2.05,2.3,.85,12);grille(c,K,x0+2.81+sw,y+5.3,2.05,2.3,.85,12);
 const fa=performanceT*(6+Math.min(10,Math.abs(L.v)*2));for(let f=0;f<2;f++){K.PJ.p(x0+1.5+sw,y+3.6+f*2.2,3.31);const X=K.PJ.X,Y=K.PJ.Y,r=K.PJ.s*.75;c.fillStyle='#1a1b1e';c.beginPath();c.ellipse(X,Y,r*1.41,r*.7,0,0,6.2832);c.fill();
  c.strokeStyle='#6a6e76';c.lineWidth=Math.max(1,K.PJ.s*.12);c.beginPath();for(let k=0;k<3;k++){const a=fa+k*2.094;c.moveTo(X,Y);c.lineTo(X+Math.cos(a)*r*1.3,Y+Math.sin(a)*r*.65)}c.stroke()}
 soot(c,K,x0+1.4+sw,y+4.6,y+6.4,3.31,GK);K.cylV(c,x0+1.4+sw,y+5.2,3.3,.16,.3,IRN);horn(c,K,x0+1.2+sw,y+9.3,3.3);lamp(c,K,x0+1.5,y+.3,2.9,'#fff0b0');lamp(c,K,x0+.7,y+10.31,1.3,'#ff5a3a');lamp(c,K,x0+2.3,y+10.31,1.3,'#ff5a3a');K.box(c,x0+1.1+sw,y+10.28,2.9,.8,.05,.25,NUM)}
function panto(c,K,x,y,up,s){const h=up?1.4:.25;c.strokeStyle=up?'#d8dce2':'#9aa0a8';c.lineWidth=Math.max(1,s*.13);c.beginPath();K.mv(c,x-.5,y-.6,3.35);K.ln(c,x,y,3.35+h*.55);K.ln(c,x-.5,y+.6,3.35+h);K.mv(c,x+.5,y-.6,3.35);K.ln(c,x,y,3.35+h*.55);K.mv(c,x-1,y+.6,3.35+h);K.ln(c,x+.6,y+.6,3.35+h);c.stroke()}
function spark(c,K,x,y,z){if(Math.abs(L.v)<.3||hs(Math.floor(L.S*4))<.8)return;K.PJ.p(x,y,z);const q=Math.max(1,K.PJ.s*.18);c.fillStyle='#e8fbff';c.fillRect(K.PJ.X-q,K.PJ.Y-q,q*2,q*2);c.fillStyle='#8ad8ff';c.fillRect(K.PJ.X+q,K.PJ.Y-q*2,q,q);c.fillRect(K.PJ.X-q*2,K.PJ.Y+q,q,q)}
function electric(c,t,K,T,x0,xs,y,sw){const B=T.B;bogie(c,K,x0,xs,y+1.5,2,1.7,T.R,T.W);bogie(c,K,x0,xs,y+7,2,1.7,T.R,T.W);K.box(c,x0+.5,y+4,.25,2,2.4,.65,IRN);
 body(c,K,x0+.2+sw,y+.3,.95,2.6,9.6,2.4,B);stripe(c,K,x0+2.81+sw,y+.3,9.6,1.35,.22,T.T);stripe(c,K,x0+2.81+sw,y+.3,9.6,1.7,.08,T.T);
 frL(c,K,x0+.45+sw,y+9.9,2.3,.95,.8,GLS);frL(c,K,x0+1.6+sw,y+9.9,2.3,.95,.8,GLS);frR(c,K,x0+2.8+sw,y+.6,2.2,1.1,.8,GLS);frR(c,K,x0+2.8+sw,y+8.3,2.2,1.1,.8,GLS);
 for(let q=y+2.5;q<y+7.6;q+=1.25){K.winR(c,x0+2.8+sw,q,2.4,.6,.45,'rgba(10,16,22,.75)');grille(c,K,x0+2.81+sw,q,1.95,.6,.3,4)}grime(c,K,x0+2.815+sw,y+.3,y+9.9,.95,2.4,GK,31);doorR(c,K,x0+2.8+sw,y+1.85,1.1,.55,1.7);doorR(c,K,x0+2.8+sw,y+7.6,1.1,.55,1.7);crew(c,K,x0+2.3+sw,y+8.85,2.3,false,0);
 K.box(c,x0+.8+sw,y+3.5,3.35,1.4,3,.35,IRN);for(let i=0;i<4;i++)K.cylV(c,x0+1.5+sw,y+4+i*.7,3.7,.1,.25,INS);rod(c,K,x0+1.5+sw,y+2.2,3.62,y+7.8,3.62,.05,'#c8a060');// tető: transzformátor, szigetelők, sín
 for(let i=0;i<3;i++)K.cylV(c,x0+.6+sw,y+1.3+i*.25,3.35,.06,.12,INS);
 panto(c,K,x0+1.5+sw,y+2.2,false,K.PJ.s);panto(c,K,x0+1.5+sw,y+7.8,true,K.PJ.s);spark(c,K,x0+1.5,y+8.4,4.6);lamp(c,K,x0+1.5,y+.3,2.9,'#fff0b0');lamp(c,K,x0+.6,y+9.91,1.3,'#ff5a3a');lamp(c,K,x0+2.4,y+9.91,1.3,'#ff5a3a');K.box(c,x0+1.1+sw,y+9.88,3,.8,.05,.22,NUM)}
function hs2(c,t,K,T,x0,xs,y,sw){const B=T.B;bogie(c,K,x0,xs,y+3,2,1.6,T.R,T.W);bogie(c,K,x0,xs,y+8.6,2,1.6,T.R,T.W);
 K.quad(c,B[2],x0+.4+sw,y+.2,1.4,x0+2.6+sw,y+.2,1.4,x0+2.8+sw,y+2.4,3.1,x0+.2+sw,y+2.4,3.1);K.quad(c,B[1],x0+2.6+sw,y+.2,.8,x0+2.8+sw,y+2.4,.8,x0+2.8+sw,y+2.4,3.1,x0+2.6+sw,y+.2,1.4);
 K.quad(c,'#1c2a36',x0+.7+sw,y+1.2,2.1,x0+2.4+sw,y+1.2,2.1,x0+2.55+sw,y+2.1,2.8,x0+.55+sw,y+2.1,2.8);c.strokeStyle=HIL;c.lineWidth=1;c.beginPath();K.mv(c,x0+.9+sw,y+1.3,2.2);K.ln(c,x0+1.5+sw,y+1.9,2.65);c.stroke();
 body(c,K,x0+.2+sw,y+2.4,.8,2.6,9,2.3,B);stripe(c,K,x0+2.81+sw,y+.2,11.2,.8,.35,'#8a8e96');stripe(c,K,x0+2.81+sw,y+2.4,9,1.15,.3,T.T);K.quad(c,T.T,x0+2.61+sw,y+.25,1.1,x0+2.81+sw,y+2.4,1.15,x0+2.81+sw,y+2.4,1.45,x0+2.61+sw,y+.25,1.3);
 stripe(c,K,x0+2.81+sw,y+3.4,7.6,1.95,.55,'#1c2a36');c.strokeStyle='#8a8e96';c.lineWidth=1;c.beginPath();for(let q=y+3.4;q<y+11;q+=.95){K.mv(c,x0+2.82+sw,q,1.95);K.ln(c,x0+2.82+sw,q,2.5)}c.stroke();
 grime(c,K,x0+2.815+sw,y+2.4,y+11.4,.8,2.3,GK,37);K.winR(c,x0+2.82+sw,y+4.3,1.95,6,.55,'rgba(255,220,150,.18)');doorR(c,K,x0+2.8+sw,y+2.7,.95,.55,1.9);doorR(c,K,x0+2.8+sw,y+10.7,.95,.55,1.9);crew(c,K,x0+2.3+sw,y+2.0,2.2,false,0);
 K.quad(c,B[1],x0+.6+sw,y+7.6,3.1,x0+2.4+sw,y+7.6,3.1,x0+2.2+sw,y+8.4,3.35,x0+.8+sw,y+8.4,3.35);
 K.box(c,x0+.9+sw,y+8,3.1,1.2,1.2,.2,IRN);c.strokeStyle='#9aa0a8';c.lineWidth=Math.max(1,K.PJ.s*.08);c.beginPath();K.mv(c,x0+1.5+sw,y+8.6,3.3);K.ln(c,x0+1.5+sw,y+9.6,4.1);K.ln(c,x0+1.5+sw,y+8.4,4.6);K.mv(c,x0+.9+sw,y+8.4,4.6);K.ln(c,x0+2.1+sw,y+8.4,4.6);c.stroke();spark(c,K,x0+1.5,y+8.4,4.65);
 lamp(c,K,x0+1.5,y+.25,1.2,'#fff0b0');lamp(c,K,x0+.6,y+11.41,1.2,'#ff5a3a');lamp(c,K,x0+2.4,y+11.41,1.2,'#ff5a3a')}
function fusion(c,t,K,T,x0,xs,y){const B=T.B,hv=L.hov,s=K.PJ.s,pl=.55+.45*Math.sin(performanceT*3),pu=(performanceT*6)%(T.L+2);
 c.globalCompositeOperation='lighter';c.fillStyle=T.T;c.globalAlpha=.22+.12*pl;K.quad(c,T.T,x0+.1,y+.2,.15,x0+2.9,y+.2,.15,x0+2.9,y+T.L,.15,x0+.1,y+T.L,.15);c.globalAlpha=.3*pl;for(let i=0;i<6;i++){K.PJ.p(x0+1.4,y+.8+i*1.9,.2);c.beginPath();c.ellipse(K.PJ.X,K.PJ.Y,s*2,s*.9,0,0,6.2832);c.fill()}
 c.globalAlpha=.6;K.PJ.p(x0+1.4,y+T.L-pu,.2);c.beginPath();c.ellipse(K.PJ.X,K.PJ.Y,s*2.6,s*1.1,0,0,6.2832);c.fill();// a mágnesmezőn végigfutó impulzus
 c.globalAlpha=.75;c.strokeStyle=T.T;c.lineWidth=Math.max(1,s*.12);c.beginPath();K.mv(c,x0+.1,y+T.L,.22);K.ln(c,x0+.1,y-14,.22);K.mv(c,x0+2.9,y+T.L,.22);K.ln(c,x0+2.9,y-14,.22);c.stroke();c.globalAlpha=1;c.globalCompositeOperation='source-over';
 K.quad(c,B[2],x0+.4,y+.2,hv+1.2,x0+2.6,y+.2,hv+1.2,x0+2.8,y+2.2,hv+2.9,x0+.2,y+2.2,hv+2.9);K.quad(c,B[1],x0+2.6,y+.2,hv+.4,x0+2.8,y+2.2,hv+.4,x0+2.8,y+2.2,hv+2.9,x0+2.6,y+.2,hv+1.2);
 K.box(c,x0+.2,y+2.2,hv+.4,2.6,8.6,2.5,B);cylY(c,K,x0+1.5,y+2.4,hv+2.9,.9,8.2,B);gloss(c,K,x0+1.5,y+2.6,y+10.4,hv+2.9,.9);
 c.strokeStyle='rgba(0,0,0,.45)';c.lineWidth=1;c.beginPath();for(let q=y+3.4;q<y+10.6;q+=1.8){K.mv(c,x0+2.81,q,hv+.45);K.ln(c,x0+2.81,q,hv+2.85)}c.stroke();
 c.strokeStyle=T.T;c.globalAlpha=.7+.3*pl;c.lineWidth=Math.max(1,s*.16);c.beginPath();K.mv(c,x0+2.81,y+.3,hv+.9);K.ln(c,x0+2.81,y+10.8,hv+.9);K.mv(c,x0+2.81,y+2.3,hv+2.2);K.ln(c,x0+2.81,y+10.8,hv+2.2);K.mv(c,x0+.2,y+10.81,hv+.9);K.ln(c,x0+2.8,y+10.81,hv+.9);c.stroke();
 grime(c,K,x0+2.805,y+2.2,y+10.8,hv+.4,2.5,GK,41);for(let i=0;i<4;i++){const g=.4+.6*Math.max(0,Math.sin(performanceT*4-i*.9));c.globalAlpha=g;K.winR(c,x0+2.82,y+4+i*1.6,1.35,.8,.3,T.T)}c.globalAlpha=1;
 K.quad(c,'#0e1a22',x0+.7,y+1.1,hv+1.9,x0+2.4,y+1.1,hv+1.9,x0+2.55,y+2.0,hv+2.6,x0+.55,y+2.0,hv+2.6);c.strokeStyle=HIL;c.lineWidth=1;c.beginPath();K.mv(c,x0+.9,y+1.2,hv+2);K.ln(c,x0+1.5,y+1.8,hv+2.45);c.stroke();crew(c,K,x0+2.2,y+1.9,hv+2,false,0);
 K.quad(c,B[1],x0+1.4,y+8.6,hv+3.7,x0+1.6,y+8.6,hv+3.7,x0+1.6,y+10.4,hv+3.75,x0+1.4,y+10.4,hv+4.4);// hátsó uszony
 K.PJ.p(x0+1.5,y+9.5,hv+4);const X=K.PJ.X,Y=K.PJ.Y,a=performanceT*2.5;c.strokeStyle=T.T;c.lineWidth=Math.max(1,s*.14);c.globalAlpha=.8;c.beginPath();c.ellipse(X,Y,s*1.3,s*.5,a,0,6.2832);c.stroke();c.beginPath();c.ellipse(X,Y,s*1.3,s*.5,-a,0,6.2832);c.stroke();c.globalAlpha=1;
 lamp(c,K,x0+1.5,y+.25,hv+1,'#b8f8ff')}
// kocsi-részletek (js/hd2ddepot.js wagon): szegecsek, sarokoszlopok, tengelyágyak, fékkerék, kapcsolókészülék, rozsda, kosz
L.wag=function(c,t,K,x,y,l,i){const xr=x+2.61;K.box(c,x-.02,y,.8,.14,l,1.6,IRN);rivX(c,K,xr,y+.15,y+l-.15,.92,Math.max(2,Math.round(l*1.6)));rivX(c,K,xr,y+.15,y+l-.15,2.28,Math.max(2,Math.round(l*1.6)));
 stripe(c,K,xr,y,.14,.8,1.6,IRN[0]);stripe(c,K,xr,y+l-.14,.14,.8,1.6,IRN[0]);stripe(c,K,xr,y+l*.5-.07,.14,.8,1.6,IRN[1]);
 for(let k=0;k<3;k++){const q=y+.4+hs(i*7+k)*(l-.8),h=.3+.5*hs(i*3+k);c.globalAlpha=.45;K.quad(c,RUSTC,xr+.005,q,2.3,xr+.005,q+.14,2.3,xr+.005,q+.1,2.3-h,xr+.005,q,2.3-h*.8);c.globalAlpha=1}
 grime(c,K,xr+.005,y,y+l,.8,1.6,.9,i*13+3);for(let k=0;k<4;k++){const wy=y+.8+(k%2)*1+(k<2?0:l-2.6);K.box(c,xr-.02,wy-.16,.32,.12,.32,.28,IRN)}
 K.PJ.p(x+.6,y+l+.02,2.05);c.strokeStyle='#2a2c30';c.lineWidth=Math.max(1,K.PJ.s*.07);c.beginPath();c.ellipse(K.PJ.X,K.PJ.Y,K.PJ.s*.3,K.PJ.s*.3,0,0,6.2832);c.stroke();rod(c,K,x+.6,y+l+.02,2.05,y+l+.02,.9,.06,'#2a2c30');
 K.box(c,x+1.15,y+l,.5,.3,.3,.18,IRN);rod(c,K,x+1.3,y+l+.3,.62,y+l+.6,.62,.05,'#6a6e76')};
L.time=function(tt){performanceT=+tt||0};
W.HLOCO=L;
})(typeof window!=='undefined'?window:globalThis);
