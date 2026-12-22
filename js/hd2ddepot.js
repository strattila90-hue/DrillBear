/* Drill Up – v6.00 Dioráma (HD-2D) téma, 4. szakasz: a depó izometrikus pixel-art diorámaként.
   A depó egyetlen rajza (DG.paint); a régi felülnézet v7.31-ben megszűnt.
   Ugyanazokból az állapotokból dolgozik: DEP.job / DG.sp (kirakodás), DG.bph (szalag), DG.cph (daru-ciklus), DEP.trainPhase() (vonat),
   S.bd szintek (konténerudvar telítettsége, kocsik száma, mozdony típusa). Kattintható: raktártelep (s), szalag (b), kocsik (v), mozdony (m).
   Vetítés: x jobbra-le, y balra-le, z fel (2:1 izometria), méterben. A mozdulatlan réteg alacsony felbontású, gyorsítótárazott kép;
   képkockánként csak a mozgó elemek (szalag, vonat, daru, munkások, gőz, éjjeli fények) rajzolódnak, új objektum nélkül. */
(function(W){
'use strict';
const DG=W.DG,DX=W.DX;if(!DG||!DX)return;W.MODS=W.MODS||[];W.MODS.push('hd2ddepot');
const D=()=>W.THEMEDATA&&W.THEMEDATA.HDEP;
const L=(hu,en)=>{try{return W.I18N&&I18N.lang!=='hu'?en:hu}catch(e){return hu}};
const hs=i=>{const v=Math.sin(i*127.1+311.7)*43758.5453;return v-Math.floor(v)};
const lvR=k=>{try{return Math.max(0,(S.bd&&S.bd[k])|0)}catch(e){return 0}};// nyers szint (0..19) – a mozdony generációihoz
const lvl=k=>{try{return Math.min(6,Math.max(0,(S.bd&&S.bd[k])|0))}catch(e){return 0}};
// ---- vetítés (modulszintű állapot, képkockánként nincs allokáció) ----
let s=8,ox=0,oy=0,PX=0,PY=0;
function P(x,y,z){PX=ox+(x-y)*s;PY=oy+(x+y)*s*.5-z*s}
// v6.04: a vetítés a szórt anyag rajzának (js/hd2dbulk.js) – egyetlen, újrahasznosított objektum
const PJ={X:0,Y:0,s:8,p(x,y,z){P(x,y,z);PJ.X=PX;PJ.Y=PY}};
function mv(c,x,y,z){P(x,y,z);c.moveTo(PX,PY)}
function ln(c,x,y,z){P(x,y,z);c.lineTo(PX,PY)}
function quad(c,f,x1,y1,z1,x2,y2,z2,x3,y3,z3,x4,y4,z4){c.fillStyle=f;c.beginPath();mv(c,x1,y1,z1);ln(c,x2,y2,z2);ln(c,x3,y3,z3);ln(c,x4,y4,z4);c.closePath();c.fill()}
// doboz: teteje világos, a bal-elülső (y+dy) oldal alapszín, a jobb-elülső (x+dx) oldal sötét
function box(c,x,y,z,dx,dy,dz,C){const X=x+dx,Y=y+dy,Z=z+dz;
 quad(c,C[0],x,Y,z,X,Y,z,X,Y,Z,x,Y,Z);quad(c,C[1],X,y,z,X,Y,z,X,Y,Z,X,y,Z);quad(c,C[2],x,y,Z,X,y,Z,X,Y,Z,x,Y,Z)}
// vízszintes vonalak a bal és a jobb oldalon (tégla-fugák, bordák)
function hlines(c,x,y,z,dx,dy,dz,st,col){c.strokeStyle=col;c.lineWidth=Math.max(1,s*.08);c.beginPath();const X=x+dx,Y=y+dy;
 for(let q=z+st;q<z+dz-.01;q+=st){mv(c,x,Y,q);ln(c,X,Y,q);ln(c,X,y,q)}c.stroke()}
function vlinesL(c,x,y,z,dx,dy,dz,st,col){c.strokeStyle=col;c.lineWidth=Math.max(1,s*.1);c.beginPath();const Y=y+dy;for(let q=x+st;q<x+dx-.01;q+=st){mv(c,q,Y,z);ln(c,q,Y,z+dz)}c.stroke()}
function vlinesR(c,x,y,z,dx,dy,dz,st,col){c.strokeStyle=col;c.lineWidth=Math.max(1,s*.1);c.beginPath();const X=x+dx;for(let q=y+st;q<y+dy-.01;q+=st){mv(c,X,q,z);ln(c,X,q,z+dz)}c.stroke()}
// ablak a bal (y=const) és a jobb (x=const) falon
function winL(c,x,y,z,w,h,f){quad(c,f,x,y,z,x+w,y,z,x+w,y,z+h,x,y,z+h);if(f===WINC)rec(x+w*.5,y,z+h*.5,w>h?w:h)}
function winR(c,x,y,z,w,h,f){quad(c,f,x,y,z,x,y+w,z,x,y+w,z+h,x,y,z+h);if(f===WINC)rec(x,y+w*.5,z+h*.5,w>h?w:h)}
// v6.02 B): a világító ablakok helye (x, y, z, méret) – az éjjeli színezés után ezekre kerül fény, hogy ne sötétüljenek el
const EMX=64,EM=new Float32Array(EMX*4);let emN=0,emS=0,WINC='';
function rec(x,y,z,r){if(emN>=EMX)return;const o=emN*4;EM[o]=x;EM[o+1]=y;EM[o+2]=z;EM[o+3]=r;emN++}
// nyeregtető (gerinc az x tengellyel párhuzamos)
function roof(c,x,y,z,dx,dy,r,R,wall){const ym=y+dy/2,o=.5;
 quad(c,R[1],x-o,y-o,z,x+dx+o,y-o,z,x+dx+o,ym,z+r,x-o,ym,z+r);
 quad(c,wall,x+dx,y,z,x+dx,y+dy,z,x+dx,ym,z+r,x+dx,ym,z+r);
 quad(c,R[0],x-o,ym,z+r,x+dx+o,ym,z+r,x+dx+o,y+dy+o,z,x-o,y+dy+o,z);
 c.strokeStyle=R[2];c.lineWidth=Math.max(1,s*.12);c.beginPath();mv(c,x-o,ym,z+r);ln(c,x+dx+o,ym,z+r);c.stroke();
 c.strokeStyle='rgba(0,0,0,.22)';c.lineWidth=Math.max(1,s*.06);c.beginPath();for(let q=x+.6;q<x+dx;q+=.9){mv(c,q,ym,z+r);ln(c,q,y+dy+o,z)}c.stroke()}
// kör / fogaskerék az x = állandó síkon (a vonat jobb oldala) és az y = állandó síkon (a gép és a műhely bal oldala)
function discX(c,x,y,z,r,n,tooth,ang,f){c.fillStyle=f;c.beginPath();for(let i=0;i<n;i++){const a=ang+i/n*6.2832,rr=tooth>0&&i%2?r*(1-tooth):r,yy=y+Math.cos(a)*rr,zz=z+Math.sin(a)*rr;if(i)ln(c,x,yy,zz);else mv(c,x,yy,zz)}c.closePath();c.fill()}
function discY(c,x,y,z,r,n,tooth,ang,f){c.fillStyle=f;c.beginPath();for(let i=0;i<n;i++){const a=ang+i/n*6.2832,rr=tooth>0&&i%2?r*(1-tooth):r,xx=x+Math.cos(a)*rr,zz=z+Math.sin(a)*rr;if(i)ln(c,xx,y,zz);else mv(c,xx,y,zz)}c.closePath();c.fill()}
function spokesX(c,x,y,z,r,ang,col){c.strokeStyle=col;c.lineWidth=Math.max(1,s*.1);c.beginPath();for(let k=0;k<4;k++){const a=ang+k*.7854;mv(c,x,y-Math.cos(a)*r,z-Math.sin(a)*r);ln(c,x,y+Math.cos(a)*r,z+Math.sin(a)*r)}c.stroke()}
// álló henger (tartály, hordó): test és ellipszis tető
function cylV(c,x,y,z,r,h,C){P(x,y,z);const bx=PX,by=PY,rx=r*s*1.41,ry=r*s*.7;c.fillStyle=C[1];c.fillRect(bx-rx,by-h*s,rx*2,h*s);c.beginPath();c.ellipse(bx,by,rx,ry,0,0,3.1416);c.fill();
 c.fillStyle=C[0];c.fillRect(bx-rx,by-h*s,rx*1.1,h*s);c.beginPath();c.ellipse(bx,by,rx,ry,0,1.2,3.1416);c.fill();c.fillStyle=C[2];c.beginPath();c.ellipse(bx,by-h*s,rx,ry,0,0,6.2832);c.fill()}
function tree(c,x,y,i){const t=D();P(x,y,0);const bx=PX,by=PY;c.fillStyle='rgba(0,0,0,.25)';c.beginPath();c.ellipse(bx+s*.6,by,s*1.6,s*.7,0,0,7);c.fill();
 c.fillStyle='#4a3020';c.fillRect(bx-s*.15,by-s*1.6,s*.3,s*1.6);const G=t.GRASS,pine=i%2===0;
 if(pine){for(let k=0;k<3;k++){const yy=by-s*(1.2+k*1.3),r=s*(1.8-k*.45);c.fillStyle=k%2?G[0]:G[2];c.beginPath();c.moveTo(bx,yy-s*1.9);c.lineTo(bx+r,yy);c.lineTo(bx-r,yy);c.closePath();c.fill();c.fillStyle=G[1];c.beginPath();c.moveTo(bx,yy-s*1.9);c.lineTo(bx-r*.15,yy);c.lineTo(bx-r,yy);c.closePath();c.fill()}}
 else{c.fillStyle=G[2];c.beginPath();c.arc(bx,by-s*3,s*1.9,0,7);c.fill();c.fillStyle=G[0];c.beginPath();c.arc(bx-s*.4,by-s*3.4,s*1.4,0,7);c.fill();c.fillStyle=G[1];c.beginPath();c.arc(bx-s*.7,by-s*3.9,s*.7,0,7);c.fill()}}
function lampPost(c,x,y){P(x,y,0);const bx=PX,by=PY;c.fillStyle='#22252a';c.fillRect(bx-s*.12,by-s*4,s*.24,s*4);c.fillRect(bx-s*.12,by-s*4,s*.7,s*.2);c.fillStyle='#ffe9a0';c.fillRect(bx+s*.35,by-s*3.9,s*.3,s*.35)}
// ---- a mozdulatlan réteg ----
function ground(c,t,PW,PH){quad(c,t.GRASS[0],0,0,0,PW,0,0,PW,PH,0,0,PH,0);
 for(let i=0;i<900;i++){const x=hs(i)*PW,y=hs(i+5e3)*PH;P(x,y,0);c.fillStyle=t.GRASS[i%3];c.fillRect(PX,PY,Math.max(1,s*.4),Math.max(1,s*.25))}
 // betonudvar a műhely, a gép és a szalag körül; földút a vágány mentén
 quad(c,t.CONC[1],2,10,0,44,10,0,44,42,0,2,42,0);for(let i=0;i<220;i++){const x=2+hs(i+77)*42,y=10+hs(i+99)*32;P(x,y,0);c.fillStyle=i%2?t.CONC[0]:t.CONC[2];c.fillRect(PX,PY,Math.max(1,s*.5),Math.max(1,s*.2))}
 c.strokeStyle='rgba(0,0,0,.12)';c.lineWidth=1;c.beginPath();for(let q=6;q<44;q+=4){mv(c,q,10,0);ln(c,q,42,0)}for(let q=14;q<42;q+=4){mv(c,2,q,0);ln(c,44,q,0)}c.stroke();
 quad(c,t.DIRT,44,0,0,PW,0,0,PW,PH,0,44,PH,0);
 // sárga-fekete jelölés a gép placca körül
 const p=t.PAD;quad(c,'#6e6a62',p[0],p[1],0,p[0]+p[2],p[1],0,p[0]+p[2],p[1]+p[3],0,p[0],p[1]+p[3],0);padLine(c,t)}
// v7.0 (7b): a placc szaggatott szegélye (Pixi-módban a talaj csempe, ez marad C2D)
function padLine(c,t){const p=t.PAD;
 c.lineWidth=Math.max(1,s*.25);c.setLineDash([s*.8,s*.8]);c.strokeStyle='#e0b030';c.beginPath();mv(c,p[0],p[1],0);ln(c,p[0]+p[2],p[1],0);ln(c,p[0]+p[2],p[1]+p[3],0);ln(c,p[0],p[1]+p[3],0);c.closePath();c.stroke();c.setLineDash([])}
function fence(c,PW,PH){c.strokeStyle='#5a5e66';c.lineWidth=Math.max(1,s*.1);c.beginPath();for(let q=0;q<=PW-10;q+=2){mv(c,q,.3,0);ln(c,q,.3,1.6)}for(let q=2;q<=PH;q+=2){mv(c,.3,q,0);ln(c,.3,q,1.6)}
 mv(c,0,.3,1.5);ln(c,PW-10,.3,1.5);mv(c,.3,0,1.5);ln(c,.3,PH,1.5);mv(c,0,.3,.8);ln(c,PW-10,.3,.8);mv(c,.3,0,.8);ln(c,.3,PH,.8);c.stroke()}
// v7.31: két vágány (fő- és mellékvágány) váltópárral, a teljes kép hosszán (js/hd2dyard.js); Pixi-módban a sütött sávon túl csempék
function rail(c,t,PH){const GD=W.GROUNDDATA,gx=W.GDDATA,Y=GD?GD.RAIL_Y:null,ya=PXM&&gx?gx.BAKE_Y[0]:Y?Y[0]:-20,yb=PXM&&gx?PH+gx.BAKE_Y[1]:Y?Y[1]:PH+10;
 if(W.HYARD&&GD){HYARD.tracks(c,t,KIT,ya,yb,PXM);return}const x=t.RAIL_X,w=t.RAIL_W;if(!PXM)quad(c,t.BALLAST,x-w/2-.5,ya,0,x+w/2+.5,ya,0,x+w/2+.5,yb,0,x-w/2-.5,yb,0);
 c.strokeStyle=t.TIE;c.lineWidth=Math.max(1,s*.35);c.beginPath();for(let q=ya;q<yb;q+=.9){mv(c,x-w/2,q,.05);ln(c,x+w/2,q,.05)}c.stroke();
 c.strokeStyle=t.RAIL;c.lineWidth=Math.max(1,s*.14);c.beginPath();mv(c,x-w*.32,ya,.15);ln(c,x-w*.32,yb,.15);mv(c,x+w*.32,ya,.15);ln(c,x+w*.32,yb,.15);c.stroke()}
function yard(c,t,ls){const y=t.YARD,C=t.CONT,n=Math.min(14,6+ls*2);let k=0;
 for(let row=0;row<3&&k<n;row++)for(let col=0;col<3&&k<n;col++){const st=1+((hs(k+3)*2.4)|0),X=y[0]+col*(C[0]+1.6),Y=y[1]+row*(C[1]+.6);
  for(let h=0;h<st&&k<n;h++,k++){const cc=t.CC[(k*7+row)%4];box(c,X,Y,h*C[2],C[0],C[1],C[2],cc);vlinesL(c,X,Y,h*C[2],C[0],C[1],C[2],.5,'rgba(0,0,0,.25)');vlinesR(c,X,Y,h*C[2],C[0],C[1],C[2],.4,'rgba(0,0,0,.25)');{const G=DIRT();if(G)G.cont(c,t,KIT,X,Y,h*C[2],C[0],C[1],C[2],k)}}}
 // ládák és raklapok
 for(let i=0;i<4;i++)box(c,y[0]+20+(i%2)*1.4,y[1]+1+((i/2)|0)*1.4,0,1.1,1.1,1.1,t.WOOD)}
function workshop(c,t,lit){const w=t.WS,x=w[0],y=w[1],dx=w[2],dy=w[3],h=w[4];box(c,x,y,0,dx,dy,h,t.BRICK);hlines(c,x,y,0,dx,dy,h,.45,'rgba(40,16,8,.45)');const G=DIRT();if(G)G.wall(c,t,KIT,x,y,dx,dy,h);
 const wf=lit?t.WIN:t.WIN_D;for(let i=0;i<3;i++)winL(c,x+1.5+i*3.6,y+dy,2.2,1.6,2.4,wf);// nyitott kapu: a nyíláson át látszik a belső tér (padló, munkapad, szerszámláda, függőlámpa)
 const gx=x+dx,g0=y+t.GATE[0],g1=y+t.GATE[1],gh=4.6;c.save();c.beginPath();mv(c,gx,g0,0);ln(c,gx,g1,0);ln(c,gx,g1,gh);ln(c,gx,g0,gh);c.closePath();c.clip();
 quad(c,t.INSIDE[0],x,y,0,gx,y,0,gx,y+dy,0,x,y+dy,0);quad(c,t.INSIDE[1],x+2,y,0,x+2,y+dy,0,x+2,y+dy,h,x+2,y,h);quad(c,t.INSIDE[2],gx-5,g0+.8,0,gx,g0+.8,0,gx,g1-.7,0,gx-5,g1-.7,0);
 box(c,gx-3.2,g0+.4,0,1.8,1,1.1,t.WOOD);box(c,gx-2.6,g0+3,0,1,1.2,.9,t.CC[0]);box(c,gx-4.6,g0+2,0,.9,.9,2,t.IRON);
 if(lit){c.globalAlpha=.35;quad(c,t.WIN,gx-5,g0,0,gx,g0,0,gx,g1,0,gx-5,g1,0);c.globalAlpha=1}c.restore();
 quad(c,t.WOOD[2],gx,g0,gh,gx,g1,gh,gx,g1,gh+.4,gx,g0,gh+.4);
 quad(c,t.WOOD[1],gx,g0,0,gx+2.1,g0,0,gx+2.1,g0,gh-.2,gx,g0,gh-.2);quad(c,t.WOOD[0],gx,g1,0,gx+2.1,g1,0,gx+2.1,g1,gh-.2,gx,g1,gh-.2);
 c.strokeStyle='rgba(0,0,0,.3)';c.lineWidth=Math.max(1,s*.08);c.beginPath();for(let q=.5;q<2.1;q+=.5){mv(c,gx+q,g1,0);ln(c,gx+q,g1,gh-.2)}mv(c,gx,g1,.4);ln(c,gx+2.1,g1,gh-.6);c.stroke();
 box(c,gx,g1+.4,gh+.6,.4,.3,.3,t.IRON);
 winR(c,x+dx,y+1.2,2.4,1.6,2.4,wf);winR(c,x+dx,y+dy-2.8,2.4,1.6,2.4,wf);
 roof(c,x,y,h,dx,dy,3.2,t.ROOF,t.BRICK[1]);if(G)G.roof(c,t,KIT,x,y,h,dx,dy,3.2);box(c,x+2.5,y+3,h,1.4,1.4,4.6,t.BRICK);box(c,x+2.3,y+2.8,h+4.6,1.8,1.8,.35,t.BRICK);
 // tetőablak (éjjel világít)
 quad(c,lit?t.WIN:t.WIN_D,x+7,y+dy*.5+1,h+3.2-.9,x+10,y+dy*.5+1,h+3.2-.9,x+10,y+dy*.5+3.4,h+3.2-2.4,x+7,y+dy*.5+3.4,h+3.2-2.4);
 // réz kazántartály csövekkel a műhely előtt, ládák a kapu mellett
 cylV(c,gx+1.6,y+dy+1.3,0,1.1,3.2,t.COP);box(c,gx-1.4,y+dy+.9,2.4,2.2,.3,.3,t.BRS);box(c,gx+1.45,y+dy+.9,3.4,.3,.3,.9,t.BRS);
 if(!PXM)for(let i=0;i<3;i++)box(c,gx+.6+(i%2)*1.3,g0-2.6+((i/2)|0)*1.3,(i===2?1.1:0),1.1,1.1,1.1,t.WOOD);// Pixi-módban: iso_crate
 // tábla
 }
function office(c,t,lit){const o=t.OF,x=o[0],y=o[1],dx=o[2],dy=o[3],h=o[4];box(c,x,y,0,dx,dy,h,t.WOOD);const G=DIRT();if(G)G.wall(c,t,KIT,x,y,dx,dy,h);vlinesL(c,x,y,0,dx,dy,h,.55,'rgba(0,0,0,.22)');vlinesR(c,x,y,0,dx,dy,h,.55,'rgba(0,0,0,.22)');
 const wf=lit?t.WIN:t.WIN_D;for(let i=0;i<2;i++)winL(c,x+1.5+i*4.5,y+dy,1.8,1.8,1.8,wf);winR(c,x+dx,y+1.5,0,1.6,3.2,'#3a2414');winR(c,x+dx,y+5,1.8,2,1.8,wf);
 roof(c,x,y,h,dx,dy,2.6,t.ROOF2,t.WOOD[1]);if(G)G.roof(c,t,KIT,x,y,h,dx,dy,2.6);box(c,x+6,y+2,h,.9,.9,3.4,t.IRON);
 cylV(c,x+dx+.9,y+dy+.6,0,.45,1.1,t.WOOD);cylV(c,x+dx+.9,y+dy+1.7,0,.45,1.1,t.WOOD);box(c,x+3,y+dy+.5,0,3,.6,.5,t.WOOD);box(c,x+dx+.4,y+1.2,0,1.2,1.2,1.2,t.WOOD)}
function beltFrame(c,t,lb){const b=t.BELT,n=lb>=3?2:1;for(let k=0;k<n;k++){const y=b[1]+k*2.4;for(let q=b[0]+1;q<b[2];q+=4)box(c,q,y+.2,0,.3,.3,b[5],t.IRON);box(c,b[0],y,b[5],b[2]-b[0],b[4],.35,t.IRON);
  P(b[0],y,b[5]+.35);c.fillStyle='#14151a';c.beginPath();mv(c,b[0],y+.2,b[5]+.36);ln(c,b[2],y+.2,b[5]+.36);ln(c,b[2],y+b[4]-.2,b[5]+.36);ln(c,b[0],y+b[4]-.2,b[5]+.36);c.closePath();c.fill()}
 if(W.HPLANT&&t.STEEL){if(!PXM)HPLANT.static(c,t,KIT,lb);return}// Pixi-módban: iso_plant (a lendkerekek C2D)// v6.07: részletes gépházak (js/hd2dplant.js)
 box(c,b[2]-1,b[1]-1.4,0,3,3,2.6,t.IRON);box(c,b[0]-1.2,b[1]-.6,0,2.4,2.8,2.4,t.IRON);
 // törő-osztályozó gép a szalag közepén: vasház sárgaréz peremmel, oldalt fogaskerék, felül garat
 const px=t.PROC[0],pw=t.PROC[1];box(c,px,b[1]-.6,0,pw,b[4]+1.2,2.8,t.IRON);box(c,px-.1,b[1]-.7,2.8,pw+.2,b[4]+1.4,.25,t.BRS);box(c,px+.8,b[1]-.2,3.05,pw-1.6,b[4]+.4,.9,t.IRON);
 discY(c,px+pw*.5,b[1]+b[4]+.62,1.5,.9,16,.18,0,t.BRS[1]);discY(c,px+pw*.5,b[1]+b[4]+.63,1.5,.5,12,0,0,t.BRS[0]);discY(c,px+pw*.5,b[1]+b[4]+.64,1.5,.18,8,0,0,t.IRON[1]);
 winR(c,px+pw,b[1]+.2,1.6,.8,.6,t.ORE[0])}
// v7.31: MOX – a gép eltolása a dokkhelytől (+x, m): pihenőben DOCKDATA.REST_DX, kirakodáskor 0 (tolatva a Műhely ürítőkapujához áll; js/depotdock.js)
let MOX=0;
function machine(c,t){const m=t.MACH,x=m[0]+MOX,y=m[1],l=m[2],w=m[3],C=t.COP,B=t.BRS,I=t.IRON;
 // lánctalpak
 box(c,x+.5,y,0,l-3.5,1.5,1.4,I);box(c,x+.5,y+w-1.5,0,l-3.5,1.5,1.4,I);
 for(let i=0;i<6;i++){const wx=x+1.2+i*1.6;discY(c,wx,y+w+.01,.7,.6,12,0,0,'#55585e');discY(c,wx,y+w+.02,.7,.28,8,0,0,'#2a2c30')}
 c.strokeStyle='#14151a';c.lineWidth=Math.max(1,s*.1);c.beginPath();for(let q=x+.6;q<x+l-3;q+=.5){mv(c,q,y+w+.02,0);ln(c,q,y+w+.02,1.4)}c.stroke();
 // kazánház, test, fülke
 box(c,x,y+.6,1.4,3.4,w-1.2,3.6,t.COP_D);hlines(c,x,y+.6,1.4,3.4,w-1.2,3.6,.9,'rgba(240,200,120,.35)');box(c,x+3.4,y+.8,1.4,5.2,w-1.6,2.6,C);hlines(c,x+3.4,y+.8,1.4,5.2,w-1.6,2.6,.65,'rgba(60,24,8,.5)');
 for(let i=0;i<3;i++)box(c,x+3.9+i*1.7,y+.75,1.4,.18,w-1.5,2.7,t.COP_D);
 winL(c,x+.5,y+w-.6,3,2.2,1.4,t.WIN);
 // gőzdóm és kémények
 box(c,x+4.6,y+2,4,1.6,1.6,.8,B);box(c,x+1,y+1.6,5,.7,.7,2,I);box(c,x+2.2,y+2.8,5,.6,.6,1.6,I);
 // fogaskerék a test oldalán
 discY(c,x+1.7,y+w-.5,3.3,1.15,24,.16,0,B[1]);discY(c,x+1.7,y+w-.49,3.3,.75,16,0,0,B[0]);discY(c,x+1.7,y+w-.48,3.3,.25,8,0,0,I[1]);
 discY(c,x+3.1,y+w-.5,2.1,.65,16,.2,.2,C[0]);discY(c,x+3.1,y+w-.49,2.1,.22,8,0,0,I[1]);
 discY(c,x+6.2,y+w-.75,2.7,.9,20,.16,.1,B[1]);discY(c,x+6.2,y+w-.74,2.7,.55,12,0,0,B[0]);discY(c,x+6.2,y+w-.73,2.7,.18,8,0,0,I[1]);
 winL(c,x+4.4,y+w-.78,1.9,.9,.6,'#1a2a22');winL(c,x+4.5,y+w-.77,2,.7,.4,'#3aff8a');
 if(W.JSK&&JSK.on()){// csuklós gép: harmonika, csap, kormányhenger, felső dörzspajzs
  box(c,x+7.05,y+.78,1.35,.75,w-1.56,2.68,['#3a2015','#24130c','#1a0e08']);hlines(c,x+7.05,y+.78,1.35,.75,w-1.56,2.68,.4,'rgba(200,120,70,.35)');
  discY(c,x+7.42,y+w-.74,2.7,.55,14,0,0,'#2f333a');discY(c,x+7.42,y+w-.73,2.7,.26,10,0,0,'#e8842a');
  c.strokeStyle='#b8683a';c.lineWidth=Math.max(1,s*.26);c.beginPath();mv(c,x+6.3,y+w-.7,3.75);ln(c,x+7.4,y+w-.7,3.75);c.stroke();c.strokeStyle='#dfe3e8';c.lineWidth=Math.max(1,s*.14);c.beginPath();mv(c,x+7.4,y+w-.7,3.75);ln(c,x+8.4,y+w-.7,3.75);c.stroke()}
 c.strokeStyle=B[0];c.lineWidth=Math.max(1,s*.22);c.beginPath();mv(c,x+.2,y+w-.5,4.6);ln(c,x+3.6,y+w-.7,4.6);ln(c,x+3.6,y+w-.7,4.1);ln(c,x+8,y+w-.7,4.1);c.stroke();
 // fúrófej: kúp a test elején
 const fx=x+8.6,cy=y+w/2,cz=2.7,r=1.7;c.fillStyle='#9aa0a8';c.beginPath();mv(c,fx,cy-r,cz-r);ln(c,fx,cy+r,cz-r);ln(c,fx,cy+r,cz+r);ln(c,x+l,cy,cz);c.closePath();c.fill();
 c.fillStyle='#c8ccd2';c.beginPath();mv(c,fx,cy-r,cz+r);ln(c,fx,cy+r,cz+r);ln(c,x+l,cy,cz);c.closePath();c.fill();
 c.strokeStyle='#4a4e56';c.lineWidth=Math.max(1,s*.15);c.beginPath();for(let k=0;k<5;k++){const u=k/5;mv(c,fx+(l-8.6)*u,cy+r*(1-u),cz-r*(1-u));ln(c,fx+(l-8.6)*(u+.18),cy-r*(1-u-.18),cz+r*(1-u-.18))}c.stroke();
 box(c,x+8.2,y+.5,1.1,.45,w-1,3.2,I);box(c,x+8.2,y+.5,4.2,.45,w-1,.15,B);
 if(W.JSK&&JSK.on()){box(c,x+7.9,y+1.7,4.35,1.2,w-3.4,.3,['#9aa1a9','#5d636b','#3c4148']);hlines(c,x+7.9,y+1.7,4.35,1.2,w-3.4,.3,.15,'rgba(20,16,14,.8)')}}
// v7.0 (7b): PXM = a Pixi-depó süti ezt a réteget – a talaj, a fák, a lámpák, a gép és az üzem ott sprite, a toronydaru tornya ide kerül
function staticLayer(c,t,ls,lb,lit){const PW=t.PW,PH=t.PH,G=DIRT();if(PXM)padLine(c,t);else ground(c,t,PW,PH);if(G)G.ground(c,t,KIT);if(W.HYARD)HYARD.ground(c,t,KIT,PXM);/* v7.31: út, gyalogjárók, aknák, árok */fence(c,PW,PH);
 if(!PXM)for(let i=0;i<t.TREES.length;i++){const q=t.TREES[i];if(q[0]+q[1]<34)tree(c,q[0],q[1],i)}
 yard(c,t,ls);office(c,t,lit);rail(c,t,PH);if(W.HYARD)HYARD.crossing(c,t,KIT);workshop(c,t,lit);beltFrame(c,t,lb);if(W.HYARD)HYARD.gallery(c,t,KIT);
 if(!PXM)for(let i=0;i<t.LAMPS.length;i++)lampPost(c,t.LAMPS[i][0],t.LAMPS[i][1]);
 if(G)G.props(c,t,KIT);if(W.HSHED)HSHED.static(c,t,KIT);if(W.HFDRY)HFDRY.static(c,t,KIT);if(W.HTAP)HTAP.static(c,t,KIT,ls);/* v7.31: csapolás – az olvasztó a Depó szintjével nő *//* v7.31: a Műhely ürítőkapuja, öntöde */if(PXM){tower(c,t);return}/* v7.31: a gép képkockánként rajzolódik (tolat) */for(let i=0;i<t.TREES.length;i++){const q=t.TREES[i];if(q[0]+q[1]>=34&&q[0]<t.RAIL_X)tree(c,q[0],q[1],i)}}
// ---- mozgó elemek ----
function puff(c,t,x,y,z,ph,k,i){const q=(ph+k/5+i*.37)%1;P(x,y,z+q*4);c.globalAlpha=t.STEAM_A*(1-q)*(q<.1?q/.1:1);c.fillStyle=t.STEAM;c.beginPath();c.arc(PX-q*s*1.5,PY,s*(.4+q*1.4),0,7);c.fill()}
function ore(c,t,T,lb,sp){if(sp<.03)return;const b=t.BELT,n=lb>=3?2:1,len=b[2]-b[0],ph=DG.bph*(.6+lb*.15)*4;c.globalAlpha=Math.min(1,sp*1.6);
 for(let k=0;k<n;k++)for(let q=(ph%2.2);q<len;q+=2.2){if(b[0]+q>t.PROC[0]-.3&&b[0]+q<t.PROC[0]+t.PROC[1]+.3)continue;P(b[0]+q,b[1]+k*2.4+b[4]*.5,b[5]+.5);c.fillStyle=t.ORE[((q*3)|0)%3];c.fillRect(PX-s*.4,PY-s*.35,s*.8,s*.55);c.fillStyle=t.ORE[2];c.fillRect(PX-s*.25,PY-s*.35,s*.3,s*.18)}c.globalAlpha=1}
function wagon(c,t,y,type,loaded,WL,i){if(PXM&&!ICO&&W.GDEP&&GDEP.wag(type)){if(W.HBULK)HBULK.load(c,PJ,t,t.RAIL_X-1.3,y,(WL||t.WAG_L)-.6,+loaded||0,i|0);return}// Pixi-módban a kocsitest sprite, a rakomány C2D
 const wa=W.HLOCO&&!ICO?-HLOCO.S/.4:0,x=t.RAIL_X-1.3,l=(WL||t.WAG_L)-.6,C=type===0?t.WOOD:type===1?t.CC[0]:t.CC[1];
 box(c,x+.2,y,.3,2.2,l,.5,t.IRON);box(c,x,y,.8,2.6,l,1.6,C);vlinesL(c,x,y,.8,2.6,l,1.6,.7,'rgba(0,0,0,.25)');for(let i=0;i<4;i++){const wy=y+.8+(i%2)*1+(i<2?0:l-2.6);discX(c,x+2.61,wy,.45,.4,10,0,wa,t.IRON[0]);if(!ICO)spokesX(c,x+2.615,wy,.45,.3,wa,t.IRON[2]);discX(c,x+2.62,wy,.45,.15,6,0,0,t.IRON[2])}
if(W.HLOCO&&!ICO)HLOCO.wag(c,t,KIT,x,y,l,i|0);
if(W.HBULK&&!ICO){HBULK.load(c,PJ,t,x,y,l,+loaded||0,i|0);return}
 if(loaded){c.fillStyle=t.ORE[1];c.beginPath();mv(c,x+.2,y+.3,2.4);ln(c,x+2.4,y+.3,2.4);ln(c,x+2.4,y+l-.3,2.4);ln(c,x+.2,y+l-.3,2.4);c.closePath();c.fill();
  for(let k=0;k<8;k++){P(x+.5+hs(k)*1.6,y+.6+hs(k+9)*(l-1.2),2.6);c.fillStyle=t.ORE[k%3];c.fillRect(PX,PY,s*.5,s*.35)}}}
const LBODY=[null,null,null,null];// a mozdony testszínei típusonként (egyszer készülnek)
function loco(c,t,y,lm,T,mv0){if(PXM&&!ICO&&W.GDEP&&GDEP.loco(lm))return;// Pixi-módban a mozdony sprite
 if(W.HLOCO&&t.LOCOT){HLOCO.draw(c,t,KIT,y,lm);return}lm=Math.min(6,lm);const li=lm<1?0:lm<3?1:lm<5?2:3,x=t.RAIL_X-1.4,l=t.LOCO_L,K=t.LOCO[li],I=t.IRON,WH=t.WHEEL,B=t.BRS;let body=LBODY[li];if(!body)body=LBODY[li]=Object.freeze([K[0],I[1],I[2]]);
 const xs=x+2.6,ang=-(DG.t*(mv0?6:0))%6.2832;// a jobb oldal síkja (itt forognak a kerekek)
 box(c,x+.2,y,.3,2.4,l,.6,I);
 if(li===0){// gőzmozdony: füstszekrény, kazán aranyabroncsokkal, gőz- és homokdóm, tölcséres kémény, kabin, pályakotró, piros kerekek hajtórúddal
  quad(c,WH[0],x+.2,y-.7,.2,xs,y-.7,.2,xs,y,1,x+.2,y,1);box(c,x+.2,y,.6,2.4,.25,.6,WH);
  box(c,x+.4,y+.25,1,2,.9,1.9,I);box(c,x+.4,y+1.15,1,2,l-4.35,1.9,body);box(c,x+.6,y+1.15,2.9,1.6,l-4.35,.25,body);
  c.strokeStyle=K[1];c.lineWidth=Math.max(1,s*.16);c.beginPath();for(let q=y+1.6;q<y+l-3.2;q+=1.3){mv(c,x+2.4,q,1);ln(c,x+2.4,q,2.9);ln(c,x+.4,q,2.9)}c.stroke();
  box(c,x+1.05,y+.45,2.9,.7,.7,1.1,I);box(c,x+.85,y+.25,4,1.1,1.1,.35,I);box(c,x+1,y+2.6,3.1,.9,.9,.5,B);box(c,x+1.1,y+2.7,3.6,.7,.7,.2,B);box(c,x+1.1,y+4,3.1,.7,.7,.35,B);
  box(c,x+.2,y+l-3.2,.9,2.4,3.2,2.9,body);box(c,x,y+l-3.4,3.8,2.8,3.6,.25,I);winR(c,xs,y+l-2.6,2,1.2,1,t.WIN);winL(c,x+.6,y+l,2,1.2,1,t.WIN);
  P(x+1.4,y+.1,2.4);c.fillStyle='#ffe08a';c.fillRect(PX-s*.35,PY-s*.35,s*.7,s*.7);
  discX(c,xs,y+.9,.5,.42,12,0,ang,WH[1]);for(let i=0;i<3;i++){const wy=y+2.3+i*1.85;discX(c,xs+.01,wy,.95,.85,16,0,ang,WH[0]);discX(c,xs+.02,wy,.95,.62,16,0,ang,WH[1]);spokesX(c,xs+.03,wy,.95,.62,ang,WH[2]);discX(c,xs+.04,wy,.95,.16,6,0,0,B[0])}
  const ry=Math.cos(ang)*.45,rz=Math.sin(ang)*.45;c.strokeStyle='#c8ccd2';c.lineWidth=Math.max(1,s*.18);c.beginPath();mv(c,xs+.06,y+2.3+ry,.95+rz);ln(c,xs+.06,y+6+ry,.95+rz);c.stroke();
  box(c,xs+.05,y+1.1,.85,.1,1,.4,I)}
 else{// dízel / villany: hosszú géptér, két forgóváz, villanynál áramszedő
  box(c,x+.3,y+.2,.9,2.2,l-.4,2.4,body);c.strokeStyle=K[1];c.lineWidth=Math.max(1,s*.22);c.beginPath();mv(c,xs-.2,y+.2,1.6);ln(c,xs-.2,y+l-.2,1.6);c.stroke();
  winR(c,xs-.2,y+.4,2.1,1.2,.8,t.WIN);winR(c,xs-.2,y+l-1.6,2.1,1.2,.8,t.WIN);for(let q=y+2.2;q<y+l-2.2;q+=.8)winR(c,xs-.2,q,1.2,.5,.6,'rgba(0,0,0,.35)');
  for(let i=0;i<4;i++){const wy=y+1+(i<2?i*1.1:l-4.2+i*1.1);discX(c,xs+.01,wy,.5,.45,12,0,ang,I[0]);spokesX(c,xs+.02,wy,.5,.32,ang,I[2])}
  if(li>=2){c.strokeStyle='#9aa0a8';c.lineWidth=Math.max(1,s*.1);c.beginPath();mv(c,x+1.3,y+2,3.3);ln(c,x+1.3,y+3.2,4.6);ln(c,x+1.3,y+4.4,3.3);mv(c,x+.6,y+3.2,4.6);ln(c,x+2,y+3.2,4.6);c.stroke()}
  P(x+1.4,y+.1,2.4);c.fillStyle='#ffe08a';c.fillRect(PX-s*.35,PY-s*.3,s*.7,s*.5)}
 const ph=(DG.t*(mv0?.9:.35))%1;if(li===0)for(let k=0;k<5;k++)puff(c,t,x+1.4,y+.8,4.4,ph,k,0);else if(mv0&&li===1)for(let k=0;k<3;k++)puff(c,t,x+1.3,y+3,3.4,ph,k,0);c.globalAlpha=1}
// v6.04: forgó toronydaru markolóval (a halomból a kocsikba). A torony a vonat előtt, a gém a vonat után rajzolódik.
function tower(c,t){const cr=t.TCR,x=cr[0],y=cr[1],h=cr[2],I=t.BRS;box(c,x-.5,y-.5,0,1.9,1.9,.5,t.CONC);box(c,x,y,.5,.9,.9,h-.5,I);
 c.strokeStyle=t.IRON[0];c.lineWidth=Math.max(1,s*.08);c.beginPath();for(let q=.5;q<h-1;q+=1.2){mv(c,x,y+.9,q);ln(c,x+.9,y+.9,q+1.2);mv(c,x+.9,y,q);ln(c,x+.9,y+.9,q+1.2)}c.stroke()}
function sm(u){return u<0?0:u>1?1:u*u*(3-2*u)}
const CRN={th:0,rho:6,gz:6,open:0};// a daru pillanatnyi helyzete (szög, kocsi-sugár, markoló magassága, nyitottság)
function craneState(t,wx,wy,pz,wz){const cr=t.TCR,cx=cr[0]+.45,cy=cr[1]+.45,h=cr[2],P0=t.PILE,B=W.HBULK,ph=B?B.ph:0,work=B&&B.work;
 const tp=Math.atan2(P0[1]-cy,P0[0]-cx),rp=Math.hypot(P0[0]-cx,P0[1]-cy),rw=Math.min(t.JIB-.6,Math.hypot(wx-cx,wy-cy));let tw=Math.atan2(wy-cy,wx-cx),d=tw-tp;
 if(d>Math.PI)d-=6.2832;else if(d<-Math.PI)d+=6.2832;const hi=h-2.5,e=sm;
 if(!work){CRN.th=tp;CRN.rho=rp;CRN.gz=hi;CRN.open=0;return}
 if(ph<.12){CRN.th=tp;CRN.rho=rp;CRN.gz=hi+(pz+.4-hi)*e(ph/.12);CRN.open=ph<.09?1:0}
 else if(ph<.22){CRN.th=tp;CRN.rho=rp;CRN.gz=pz+.4+(hi-pz-.4)*e((ph-.12)/.1);CRN.open=0}
 else if(ph<.48){const u=e((ph-.22)/.26);CRN.th=tp+d*u;CRN.rho=rp+(rw-rp)*u;CRN.gz=hi;CRN.open=0}
 else if(ph<.6){CRN.th=tp+d;CRN.rho=rw;CRN.gz=hi+(wz+1-hi)*e((ph-.48)/.05);CRN.open=ph>.52?1:0}
 else if(ph<.7){CRN.th=tp+d;CRN.rho=rw;CRN.gz=wz+1+(hi-wz-1)*e((ph-.6)/.1);CRN.open=1}
 else{const u=e((ph-.7)/.3);CRN.th=tp+d*(1-u);CRN.rho=rw+(rp-rw)*u;CRN.gz=hi;CRN.open=u>.8?1:0}}
function jib(c,t){const cr=t.TCR,cx=cr[0]+.45,cy=cr[1]+.45,h=cr[2],I=t.BRS,ca=Math.cos(CRN.th),sa=Math.sin(CRN.th),L=t.JIB,K=t.CJIB,nx=-sa*.35,ny=ca*.35;
 box(c,cx-.7,cy-.7,h,1.4,1.4,.9,t.CC[3]);winR(c,cx+.7,cy-.4,h+.3,.8,.45,'#9ad0e8');// forgóegység és kezelőfülke
 c.strokeStyle=I[1];c.lineWidth=Math.max(1,s*.12);c.beginPath();// alsó övek, felső öv, rácsozás
 mv(c,cx+nx,cy+ny,h+.9);ln(c,cx+ca*L+nx*.4,cy+sa*L+ny*.4,h+.9);mv(c,cx-nx,cy-ny,h+.9);ln(c,cx+ca*L-nx*.4,cy+sa*L-ny*.4,h+.9);
 mv(c,cx-ca*K,cy-sa*K,h+.9);ln(c,cx,cy,h+.9);mv(c,cx,cy,h+1.8);ln(c,cx+ca*L,cy+sa*L,h+1.1);
 for(let q=0;q<L-1;q+=1.4){mv(c,cx+ca*q,cy+sa*q,h+.9);ln(c,cx+ca*(q+.7),cy+sa*(q+.7),h+1.8-(q+.7)/L*.7);ln(c,cx+ca*(q+1.4),cy+sa*(q+1.4),h+.9)}c.stroke();
 c.strokeStyle=t.IRON[2];c.lineWidth=Math.max(1,s*.06);c.beginPath();mv(c,cx,cy,h+3.4);ln(c,cx+ca*L*.7,cy+sa*L*.7,h+1.5);mv(c,cx,cy,h+3.4);ln(c,cx-ca*K,cy-sa*K,h+1);mv(c,cx,cy,h+.9);ln(c,cx,cy,h+3.4);c.stroke();
 box(c,cx-ca*K-.6,cy-sa*K-.6,h,1.2,1.2,1.1,t.CONC);// ellensúly
 // futómacska, kötél, markoló
 const tx=cx+ca*CRN.rho,ty=cy+sa*CRN.rho;box(c,tx-.3,ty-.3,h+.5,.6,.6,.35,t.IRON);
 c.strokeStyle='#1a1b1e';c.lineWidth=Math.max(1,s*.06);c.beginPath();mv(c,tx,ty,h+.5);ln(c,tx,ty,CRN.gz+.9);c.stroke();
 P(tx,ty,CRN.gz);const gx=PX,gy=PY,q=Math.max(1,s*.42),o=CRN.open?q*.45:0;c.fillStyle=t.IRON[2];c.fillRect(gx-q*.5,gy-q*2,q,q*.7);
 c.fillStyle=t.CC[3][1];c.beginPath();c.moveTo(gx-q*.9-o,gy-q*1.4);c.lineTo(gx-q*.1,gy-q*1.4);c.lineTo(gx-q*.1,gy+(o?q*.2:0));c.lineTo(gx-q*.6-o,gy-q*.2);c.closePath();c.fill();
 c.fillStyle=t.CC[3][0];c.beginPath();c.moveTo(gx+q*.1,gy-q*1.4);c.lineTo(gx+q*.9+o,gy-q*1.4);c.lineTo(gx+q*.6+o,gy-q*.2);c.lineTo(gx+q*.1,gy+(o?q*.2:0));c.closePath();c.fill();
 const B=W.HBULK;if(B&&B.carry&&B.PIL.c[0]){const C2=B.PIL.c[0];c.fillStyle=C2[1];c.fillRect(gx-q*.8,gy-q*1.75,q*1.6,q*.4);c.fillStyle=C2[2];c.fillRect(gx-q*.5,gy-q*1.9,q*.5,q*.25)}
 // ürítéskor hulló anyag a kocsiba
 if(B&&CRN.open&&B.ph>.52&&B.ph<.66&&B.PIL.c[0]){const C2=B.PIL.c[0];for(let i=0;i<4;i++){const u=((B.ph-.52)*9+i*.27)%1;c.fillStyle=i%2?C2[1]:C2[2];c.fillRect(gx+(i-1.5)*q*.35,gy+u*q*2.6,Math.max(1,q*.35),Math.max(1,q*.35))}}}
function worker(c,t,i,tt){const w=t.WORK[i],u=(Math.sin(tt*.35+i*1.7)+1)/2,x=w[0]+(w[2]-w[0])*u,y=w[1]+(w[3]-w[1])*u;P(x,y,0);
 const step=Math.sin(tt*6+i)>0?1:0,bx=PX,by=PY,q=Math.max(1,s*.28);c.fillStyle='rgba(0,0,0,.3)';c.fillRect(bx-q*1.5,by-q*.3,q*3,q*.6);
 /* v6.13 HD-2D: irányított vetett árnyék a talajsíkon (a fény balról-felülről jön, mint a gépnél): a lábtól jobbra-le nyúló paralelogramma */
 const WS=t.WK_SH,sl=q*WS.L;c.fillStyle=WS.C;c.beginPath();c.moveTo(bx-q,by);c.lineTo(bx+q,by);c.lineTo(bx+q+sl,by+sl*.5);c.lineTo(bx-q+sl*.7,by+sl*.5);c.closePath();c.fill();
 c.fillStyle='#2a3a5a';c.fillRect(bx-q,by-q*3,q*.9,q*3-step*q*.5);c.fillRect(bx+q*.1,by-q*3,q*.9,q*3-(1-step)*q*.5);
 c.fillStyle=i%2?'#c85a2a':'#3a6a9a';c.fillRect(bx-q*1.2,by-q*5.6,q*2.4,q*2.8);c.fillStyle='#e8b890';c.fillRect(bx-q*.7,by-q*7,q*1.4,q*1.4);c.fillStyle='#f0c020';c.fillRect(bx-q*.9,by-q*7.6,q*1.8,q*.8)
 // v6.13 HD-2D peremfény: a fény felőli (bal-felső) éleken világos csík – a test, a fej és a sisak
 {const rw=Math.max(1,q*.32);c.fillStyle=t.WK_RIM;c.fillRect(bx-q*1.2,by-q*5.6,rw,q*2.8);c.fillRect(bx-q*1.2,by-q*5.6,q*2.4,rw*.8);c.fillRect(bx-q*.7,by-q*7,rw*.8,q*1.4);c.fillRect(bx-q*.9,by-q*7.6,q*1.8,rw*.7)}
 // v6.04: aki az egyik irányba megy, ládát visz (a másikba üres kézzel jön vissza)
 if(Math.cos(tt*.35+i*1.7)>0){c.fillStyle=t.WOOD[1];c.fillRect(bx-q*1.3,by-q*5.4,q*2.6,q*1.9);c.fillStyle=t.WOOD[2];c.fillRect(bx-q*1.3,by-q*3.9,q*2.6,q*.4);c.fillStyle=t.WK_RIM;c.fillRect(bx-q*1.3,by-q*5.4,q*2.6,Math.max(1,q*.26))}}
// ---- éjjeli fény ----
let GLOW=null;function glowSpr(){if(GLOW||!W.document||!document.createElement)return GLOW;try{const c=document.createElement('canvas');c.width=c.height=48;const g=c.getContext('2d');if(!g)return null;const q=g.createRadialGradient(24,24,0,24,24,24);
 q.addColorStop(0,'rgba(255,226,160,1)');q.addColorStop(.3,'rgba(255,200,120,.45)');q.addColorStop(1,'rgba(255,190,110,0)');g.fillStyle=q;g.fillRect(0,0,48,48);GLOW=c}catch(e){}return GLOW}
function glow(c,x,y,z,r,a){const g=glowSpr();if(!g||a<=0)return;P(x,y,z);c.globalAlpha=Math.min(1,a);c.drawImage(g,PX-r*s,PY-r*s*.7,r*s*2,r*s*1.4);c.globalAlpha=1}
// ---- jelvények és kattintható területek (CSS-képpontban, előre lefoglalva) ----
const HP=[];for(let i=0;i<8;i++)HP.push({k:'',x:0,y:0,w:0,h:0,z:0});let hpN=0;
function hit(k,x,y,w,h,z){if(hpN>=HP.length)return;const o=HP[hpN++];o.k=k;o.x=x;o.y=y;o.w=w;o.h=h;o.z=z;DX.hits.push(o)}
const BT={s:'',b:'',v:'',m:''},BL={s:-1,b:-1,v:-1,m:-1},BN={s:'',b:'',v:'',m:''};
// v6.02: a jelvényen az épület neve is ott van (a szintszám egyedül nem mondja meg, mihez tartozik)
let BW=1e4;// a vászon szélessége (CSS-képpont): a jelvény nem lóghat ki
function bname(k){return k==='s'?L('Raktár','Yard'):k==='b'?L('Szalag','Belt'):k==='v'?L('Vagonok','Wagons'):L('Mozdony','Loco')}
function badge(x,k,cx,cy,t){let l=1,can=false;try{l=DEP.lvl(k)+1;can=DEP.gain(k)&&S.cash>=DEP.pAt(k,DEP.lvl(k)+1)}catch(e){}
 const nm=bname(k);if(BL[k]!==l||BN[k]!==nm){BL[k]=l;BN[k]=nm;BT[k]=nm+' · '+l}const pu=can?(Math.sin(t*5)+1)/2:0;x.font='bold 11.5px "IBM Plex Sans",system-ui,sans-serif';const bw=x.measureText(BT[k]).width+(can?22:14),bh=18;cx=Math.max(bw/2+3,Math.min(BW-bw/2-3,cx));
 x.fillStyle='rgba(24,18,12,.94)';x.beginPath();if(x.roundRect)x.roundRect(cx-bw/2,cy-bh/2,bw,bh,8);else x.rect(cx-bw/2,cy-bh/2,bw,bh);x.fill();
 x.strokeStyle=can?(pu>.5?'rgba(110,235,140,.95)':'rgba(110,235,140,.6)'):'rgba(222,178,92,.95)';x.lineWidth=1.4;x.stroke();
 x.fillStyle=can?'#8ff0a8':'#ffe3a0';x.textBaseline='middle';x.textAlign='left';x.fillText(BT[k],cx-bw/2+6,cy+.5);
 if(can){x.fillStyle='#6eeb8c';const ax=cx+bw/2-8;x.beginPath();x.moveTo(ax,cy-4.5-pu);x.lineTo(ax+4,cy-pu);x.lineTo(ax-4,cy-pu);x.fill();x.fillRect(ax-1.2,cy-pu,2.4,3.6)}
 hit(k,cx-Math.max(bw/2,22),cy-16,Math.max(bw,44),32,2)}
function sign(x,txt,cx,cy){x.font='700 11px "Zilla Slab",Georgia,serif';const w=x.measureText(txt).width+14;x.fillStyle='#3a2414';x.fillRect(cx-w/2,cy-9,w,18);x.strokeStyle='#c8a24a';x.lineWidth=1.5;x.strokeRect(cx-w/2+1,cy-8,w-2,16);
 x.fillStyle='#ffe3a0';x.textAlign='center';x.textBaseline='middle';x.fillText(txt,cx,cy+.5)}
// a vetített pont CSS-képpontban (k = puffer-képpont / CSS-képpont)
function css(x,y,z,k){P(x,y,z);PX/=k;PY/=k}
// v6.05: rajzeszközök a kosz- és élet-modulnak (js/hd2ddirt.js)
// v7.0 (7b): Pixi-mód ebben a képkockában (js/gfxdepot.js rajzolja a mozdulatlan réteget és a nagy mozgó elemeket)
let PXM=false;
const KIT={PJ,box,quad,mv,ln,cylV,puff,discX,discY,spokesX,winR,winL},DIRT=()=>W.HDIRT||null;
// ---- fő rajz ----
const HD={err:'',buf:null,L1:null,key:[0,0,0,0,0,0,0,0,0,0],
 on(){return !!(W.THEME&&THEME.hd()&&D())},
 paint(dt){const cv=typeof $==='function'?$('#dpc'):null;if(!cv||!cv.getContext)return;const w=cv.clientWidth|0,h=cv.clientHeight|0;if(w<20||h<20)return;if(W.GDEP&&GDEP.hold())return;const t=D();
  /* v6.02: a vászon a kijelző valódi sűrűségén (a pixel-puffer kicsi, a nagyítás olcsó) – így nem mossa el a böngésző utólagos nagyítása */let d=Math.min(t.DPR_MAX,Math.max(1,+W.devicePixelRatio||1));if(cv.width!==(w*d|0)){cv.width=w*d|0;cv.height=h*d|0}
  BW=w;const x=cv.getContext('2d');dt=Math.min(dt||.016,.1);const tt=DG.t+=dt,job=!!DEP.job;
  WINC=t.WIN;const now=new Date(),hr=now.getHours()+now.getMinutes()/60,el=Math.sin((hr-6)/12*Math.PI),dk=1-Math.max(0,Math.min(1,el*3+.35)),lit=dk>.3;
  DG.sp+=((job?1:0)-DG.sp)*Math.min(1,dt*3.2);DG.bph+=DG.sp*dt;DG.cph=(DG.cph+dt*.07*DG.sp)%1;
  DG.fs+=(Math.min(1,DEP.stock()/Math.max(1,DEP.val('s')))-DG.fs)*Math.min(1,dt*2.5);
  const ls=lvl('s'),lb=lvl('b'),lv=lvl('v'),lm=lvl('m');
  // pixel-puffer: ~PIX CSS-képpont / képpont, de mindig EGÉSZ számú eszköz-képpont egy pixel-art képpont (egyforma, éles pixelek)
  const n=Math.max(1,Math.round(d*t.PIX)),k=d/n,bw=Math.max(8,Math.ceil(cv.width/n)),bh=Math.max(8,Math.ceil(cv.height/n));
  if(!HD.buf){HD.buf=document.createElement('canvas');HD.L1=document.createElement('canvas')}const B=HD.buf;if(B.width!==bw||B.height!==bh){B.width=bw;B.height=bh}
  // vetítés: a telek (gyémánt) kitölti a vásznat
  const PW=t.PW,PH=t.PH,sw=bw/(PW+PH),shh=bh/((PW+PH)*.5+t.ZTOP);s=Math.min(shh*t.ZOOM_WIDE,sw*t.ZOOM_TALL);/* a telek kitölti a vásznat: álló vásznon a két széle, fekvőn a teteje-alja lóghat ki */const F=t.FOCUS;ox=bw/2-(F[0]-F[1])*s;oy=bh/2-(F[0]+F[1])*s*.5+F[2]*s;
  // v6.04: kamera (js/hd2dcam.js) – nagyítás és eltolás; a mozdulatlan réteg az új nézethez újrarajzolódik
  let T=null;try{T=DEP.trainPhase()}catch(e){}// egyszer képkockánként (a kamera és a vonat is ezt használja)
  if(W.HCAM){let ev=0,ty=NaN;if(job)ev=1;else if(W.HBULK&&HBULK.work)ev=2;else if(T&&T.loaded&&T.f<.35){ev=3;ty=t.HOME_Y-T.f*40}
   const cm=HCAM.frame(dt,t,bw,bh,k,s,ev,ty);s=s*cm.z;ox=bw/2-(cm.fx-cm.fy)*s;oy=bh/2-(cm.fx+cm.fy)*s*.5+cm.fz*s}
  PJ.s=s;
  PXM=!!(W.GDEP&&GDEP.want());if(!PXM&&W.GDEP&&GDEP.seen)GDEP.st.fb++;const ST=PXM?GDEP.ST:null,K=HD.key;if(!PXM&&(K[7]!==s||K[8]!==ox||K[9]!==oy||K[0]!==bw||K[1]!==bh||K[2]!==ls||K[3]!==lb||K[4]!==lv||K[5]!==lm||K[6]!==(lit?1:0)||!HD.L1.width)){K[7]=s;K[8]=ox;K[9]=oy;K[0]=bw;K[1]=bh;K[2]=ls;K[3]=lb;K[4]=lv;K[5]=lm;K[6]=lit?1:0;K[7]=s;K[8]=ox;K[9]=oy;
   const L1=HD.L1;L1.width=bw;L1.height=bh;const g=L1.getContext('2d');if(g){g.fillStyle=t.BG;g.fillRect(0,0,bw,bh);for(let i=0;i<260;i++){g.fillStyle=t.GRASS[i%3];g.fillRect(hs(i+3e3)*bw,hs(i+4e3)*bh,Math.max(1,s*.5),Math.max(1,s*.3))}emN=0;staticLayer(g,t,ls,lb,lit);emS=emN}}
  emN=emS;const c=B.getContext('2d');if(!c)return;c.globalAlpha=1;c.globalCompositeOperation='source-over';if(PXM)c.clearRect(0,0,bw,bh);else c.drawImage(HD.L1,0,0);
  // v7.31: a gép tolatása és ürítése (DOCK), a Műhely ürítőkapujának mozgó részei, a gép, az öntöde
  if(W.DOCK){DOCK.step(dt,job);MOX=DOCK.off()}else MOX=W.DOCKDATA?DOCKDATA.REST_DX:0;
  {const m=t.MACH;if(W.HSHED)HSHED.dyn(c,t,KIT,tt,m,m[0]+MOX,W.DOCK?DOCK.door:0,W.DOCK?DOCK.dump:0,W.DOCK?DOCK.gate:0);if(!PXM)machine(c,t);if(W.HFDRY)HFDRY.dyn(c,t,KIT,tt);if(W.HTAP)HTAP.dyn(c,t,KIT,tt,ls,PXM,dk)}
  // szalag, munkások, gőz
  // v6.04: szórt anyag – színek (ritkán), daru-ciklus, halom, rögök a szalagon
  const home=!(T&&T.away),capV=Math.max(1e-6,+DEP.val('v')||0),stk=Math.max(0,+DEP.stock()||0);
  const HB=W.HBULK,N=Math.min(5,3+lv);if(HB){HB.refresh(dt,home,N,capV);HB.step(dt,home,Math.min(stk,capV)/capV,N);{const pf=HB.pileFrac(stk,DEP.val('s'),capV,HB.wf);if(PXM){ST.pr=HB.pileR(pf);ST.ph=HB.pileH(ST.pr)}else HB.pile(c,PJ,t,pf,DG.sp,tt)}HB.belt(c,PJ,t,lb,DG.sp,DG.bph*(.6+lb*.15)*4)}else ore(c,t,tt,lb,DG.sp);
  if(W.HPLANT&&t.STEEL)HPLANT.dyn(c,t,KIT,tt,DG.sp);
  if(!PXM)for(let i=0;i<t.WORK.length;i++)worker(c,t,i,tt);
  {const G=DIRT();if(G)G.dyn(c,t,KIT,tt)}
  {const ws=t.WS,ph=(tt*.25)%1;for(let k2=0;k2<5;k2++)puff(c,t,ws[0]+3.2,ws[1]+3.7,ws[4]+4.6,ph,k2,1);const m=t.MACH,ph2=(tt*.4)%1;for(let k2=0;k2<4;k2++){puff(c,t,m[0]+MOX+1.35,m[1]+1.95,7,ph2,k2,2);puff(c,t,m[0]+MOX+2.5,m[1]+3.1,6.6,ph2,k2,3)}c.globalAlpha=1}
  // vonat: a mozdony orra itthon a daru mellett, indulás a −y irányba
  const lmR=lvR('m'),LL=W.HLOCO&&t.LOCOT?HLOCO.len(lmR):t.LOCO_L,f=T?T.f:0,ld=!!(T&&T.loaded),mvv=f>0&&f<1,WL=Math.min(t.WAG_L,(t.PH-t.HOME_Y-LL-.5)/N),yN=t.HOME_Y-f*(t.HOME_Y+LL+N*WL+24),wt=lv<2?0:lv<4?1:2;
  // a kocsik töltöttsége: itthon a daru tölti (HB.wf), úton a valódi elszállított mennyiség (S.tw.kg)
  const FT=HB?(home?HB.wf:ld?Math.min(1,(+(S.tw&&S.tw.kg)||0)/capV):0):(ld?1:0);
  {const iw=Math.min(N-1,Math.floor((HB?HB.wf:0)*N));craneState(t,t.RAIL_X,yN+LL+iw*WL+WL*.5,HB?HB.pileH(HB.pileR(HB.pileFrac(stk,DEP.val('s'),capV,HB.wf))):0,2.4)}
  if(W.HLOCO&&t.LOCOT){HLOCO.time(tt);HLOCO.step(dt,yN,lmR,tt)}
  if(!PXM)tower(c,t);loco(c,t,yN,lmR,tt,mvv);for(let i=0;i<N;i++)wagon(c,t,yN+LL+i*WL,wt,HB?Math.max(0,Math.min(1,FT*N-i)):ld,WL,i);
  if(f>0){P(t.RAIL_X,yN+LL+N*WL-.55,1.5);c.fillStyle=(tt*2|0)%2?'#ff5a3a':'#8a2a1a';c.fillRect(PX-s*.3,PY-s*.3,s*.6,s*.6)}// zárjelző a szerelvény végén
  if(W.HLOCO&&t.LOCOT)HLOCO.fx(c,t,KIT);
  jib(c,t);if(!PXM)for(let i=0;i<t.TREES.length;i++){const q=t.TREES[i];if(q[0]>=t.RAIL_X)tree(c,q[0],q[1],i)}
  // v7.0 (7b): Pixi-mód – a Pixi-kép (mozdulatlan réteg + nagy mozgó elemek), fölé a C2D puffer; a színezés és a fények a kész képre
  let Z=c;if(PXM){ST.mo=MOX;ST.dk=dk;ST.s=s*n;ST.ox=ox*n;ST.oy=oy*n;ST.tt=tt;ST.yN=yN;ST.LL=LL;ST.N=N;ST.WL=WL;ST.wt=wt;ST.lm=lmR;ST.mv=mvv?1:0;ST.bp=DG.bph*(.6+lb*.15)*4;ST.lb=lb;ST.ls=ls;ST.lit=lit?1:0;
   if(!HB){ST.pr=0;ST.ph=0}if(GDEP.frame(x)){x.imageSmoothingEnabled=false;x.drawImage(B,0,0,bw*n,bh*n);x.imageSmoothingEnabled=true;x.setTransform(n,0,0,n,0,0);Z=x}else{GDEP.bad='frame';x.setTransform(1,0,0,1,0,0);x.fillStyle=t.BG;x.fillRect(0,0,cv.width,cv.height);x.drawImage(B,0,0,bw*n,bh*n);x.setTransform(n,0,0,n,0,0);Z=x}}
  // éjszaka: sötétítés, majd lámpa- és ablakfény
  // nappal: meleg, aranyos tónus (a látványterv „délutáni” fénye); éjjel: holdfény – a színek kékesek lesznek, de telítettek maradnak
  if(dk<.95){Z.globalCompositeOperation='overlay';Z.globalAlpha=(1-dk)*t.DAY_A;Z.fillStyle=t.DAY;Z.fillRect(0,0,bw,bh)}
  if(dk>.05){Z.globalCompositeOperation='multiply';Z.globalAlpha=dk;Z.fillStyle=t.NIGHT_MUL;Z.fillRect(0,0,bw,bh);Z.globalCompositeOperation='source-over';Z.globalAlpha=dk*t.NIGHT_A;Z.fillStyle=t.NIGHT;Z.fillRect(0,0,bw,bh)}
  Z.globalCompositeOperation='source-over';Z.globalAlpha=1;
  if(lit){const a=Math.min(1,(dk-.3)*1.6);Z.globalCompositeOperation='lighter';const GD=PXM?W.GDDATA:null,lg=GD?GD.LAMP_GAIN:1;for(let i=0;i<t.LAMPS.length;i++){const q=t.LAMPS[i];glow(Z,q[0],q[1],3.8,t.LAMP_R,.55*a*lg);glow(Z,q[0]+.6,q[1]+.6,0,t.POOL_R,t.POOL_A*a*lg);if(GD)glow(Z,q[0],q[1],GD.LAMP_HEAD[0],GD.LAMP_HEAD[1],GD.LAMP_HEAD[2]*a*lg)/* v7.31: a „cg” nem létezett – éjjel Pixi-módban hibát dobott, és a régi felülnézet ugrott be (Straszi telefonja) */}
   for(let i=0;i<emN;i++){const o=i*4;glow(Z,EM[o],EM[o+1],EM[o+2],EM[o+3]*t.WGLOW_R,t.WGLOW_A*a)}
   if(W.HFDRY)HFDRY.lights(glow,Z,a);if(W.HTAP)HTAP.lit(Z,KIT,glow,a);/* v7.31: az izzó fém éjjel is a saját színével */const ws=t.WS;glow(Z,ws[0]+ws[2],ws[1]+4.5,1.5,6,.5*a);glow(Z,t.OF[0]+5,t.OF[1]+t.OF[3],1.5,4,.4*a);glow(Z,t.RAIL_X,yN,1.8,4,.5*a);Z.globalCompositeOperation='source-over'}
  // a puffer élesen a vászonra (Pixi-módban már rajta van)
  x.setTransform(1,0,0,1,0,0);if(!PXM){x.imageSmoothingEnabled=false;x.drawImage(B,0,0,bw*n,bh*n);x.imageSmoothingEnabled=true}x.setTransform(d,0,0,d,0,0);
  // táblák, jelvények, kattintható területek (CSS-képpontban)
  DX.hits.length=0;hpN=0;const kk=k,ws=t.WS,of=t.OF,yd=t.YARD,bt=t.BELT;
  css(ws[0]+ws[2],ws[1]+ws[3]*.5,ws[4]+1.4,kk);sign(x,L('Műhely','Workshop'),PX,PY);css(of[0]+of[2],of[1]+4.5,of[4]+.4,kk);sign(x,L('Iroda','Office'),PX,PY);
  {const DK=W.DOCKDATA;if(DK){const ws=t.WS,wg=DK.WGATE,fd=DK.FDRY;css(ws[0]+ws[2]+.4,ws[1]+wg[0]-.6,1.2,kk);/* a kapu bal oldalán, alacsonyan (ne fedje a „Műhely” táblát) */sign(x,L('Ürítő','Unloading'),PX,PY);css(fd[0]+fd[2],fd[1]+fd[3]*.5,fd[4]+1.8,kk);sign(x,W.HTAP&&HTAP.tapping()?L('Öntöde · csapolás','Foundry · tapping'):L('Öntöde','Foundry'),PX,PY)}}
  // konténerudvar: a négy sarok vetületének befoglaló téglalapja
  css(yd[0],yd[1]+yd[3],0,kk);const sL=PX;css(yd[0]+yd[2],yd[1],0,kk);const sR=PX;css(yd[0],yd[1],8,kk);const sT=PY;css(yd[0]+yd[2],yd[1]+yd[3],0,kk);const sB=PY;
  hit('s',sL,sT,sR-sL,sB-sT,0);css(yd[0]+yd[2]*.5,yd[1]+yd[3]*.5,8.5,kk);badge(x,'s',PX,Math.max(12,PY),tt);
  css(bt[0],bt[1]+bt[4],0,kk);const b0x=PX,b0y=PY;css(bt[2],bt[1],bt[5]+1,kk);hit('b',Math.min(b0x,PX),Math.min(b0y,PY)-10,Math.abs(PX-b0x),Math.abs(PY-b0y)+20,0);css((bt[0]+bt[2])/2,bt[1],bt[5]+2.6,kk);badge(x,'b',PX,PY,tt);
  const rx=t.RAIL_X;if(f<1){css(rx+1.5,yN,0,kk);const mx0=PX,my0=PY;css(rx-1.5,yN+LL,4,kk);hit('m',Math.min(mx0,PX),Math.min(my0,PY),Math.abs(PX-mx0),Math.abs(PY-my0),1);
   css(rx,yN+LL*.8,5.4,kk);if(PY>10)badge(x,'m',PX,PY,tt)}
  {css(rx+1.5,yN+LL,0,kk);const vx0=PX,vy0=PY;css(rx-1.5,yN+LL+N*WL,3,kk);hit('v',Math.min(vx0,PX),Math.min(vy0,PY),Math.abs(PX-vx0),Math.abs(PY-vy0),0);
   css(rx,Math.min(t.PH-2,yN+LL+N*WL*.5),3.6,kk);badge(x,'v',PX,Math.max(12,Math.min(h-12,PY)),tt)}
 }};
// ---- v6.05 D2: pixel-art ikonok a felülethez – a dioráma saját mini-modelljei (gép, műhely, mozdony, kocsi, konténerek, törő) ----
// egyszer készülnek (típusonként, a mozdony szintcsoportja szerint), adat-URL-ként; ha nincs vászon, üres szöveg (a hívó az emojit hagyja)
let ICO=false;const ICN={};
const ICL=[48,5,2.2,3,10,5.6];// a mozdony ikonjának befoglalója generációnként (ide íródik)
const ICB={m:[11.5,35,3,13,6,7],d:[10.5,19.5,4.5,17.5,19,11],l:[48,4.2,2.2,3,10,5.6],v:[48,3.2,1.4,2.6,6.6,3],s:[3,2.6,2.4,6,5.4,5.2],b:[5,1.3,1.8,10,3.2,4.4]};
function icoDraw(c,t,k,lm){const I=t.IRON;
 if(k==='m')machine(c,t);else if(k==='d')workshop(c,t,false);else if(k==='l')loco(c,t,0,lm,0,false);else if(k==='v'){ICO=true;try{wagon(c,t,0,1,1,6.6,0)}finally{ICO=false}}
 else if(k==='s'){box(c,0,2.8,0,6,2.4,2.6,t.CC[1]);vlinesL(c,0,2.8,0,6,2.4,2.6,.5,'rgba(0,0,0,.25)');box(c,0,0,0,6,2.4,2.6,t.CC[0]);vlinesL(c,0,0,0,6,2.4,2.6,.5,'rgba(0,0,0,.25)');box(c,0,1.4,2.6,6,2.4,2.6,t.CC[2]);vlinesL(c,0,1.4,2.6,6,2.4,2.6,.5,'rgba(0,0,0,.25)')}
 else if(k==='b'){for(let q=.5;q<10;q+=3)box(c,q,.9,0,.3,.3,1.2,I);box(c,0,.6,1.2,10,1.6,.35,I);for(let q=.6;q<9.6;q+=.9){P(q,1.4,1.6);c.fillStyle=t.ORE[(q*3|0)%3];c.fillRect(PX-s*.35,PY-s*.3,s*.7,s*.5)}
  box(c,3,0,0,4,2.8,2.8,I);box(c,2.9,-.1,2.8,4.2,3,.25,t.BRS);discY(c,5,2.82,1.5,.9,16,.18,0,t.BRS[1]);discY(c,5,2.83,1.5,.5,12,0,0,t.BRS[0]);discY(c,5,2.84,1.5,.18,8,0,0,I[1])}}
HD.ico=function(k,lm){try{if(!HD.on()||!W.document||!document.createElement)return'';const t=D();if(k==='t')k='l';const B=ICB[k];if(!B)return'';lm=lm|0;const HL=W.HLOCO&&t.LOCOT,li=k==='l'?(HL?HLOCO.tier(lm):lm<1?0:lm<3?1:lm<5?2:3):0,key=k+li;if(k==='l'&&HL){const Lt=t.LOCOT[li].L;ICL[1]=Lt*.5;ICL[4]=Lt+1;ICL[5]=t.LOCOT[li].k==='fusion'?5.4:li>=5?5:5.6}const BB=k==='l'&&HL?ICL:B;
 if(ICN[key]===undefined){ICN[key]='';const W0=t.ICO_W,H0=t.ICO_H,cv=document.createElement('canvas');cv.width=W0;cv.height=H0;const c=cv.getContext&&cv.getContext('2d');if(!c||!cv.toDataURL)return'';
  const s0=s,o0=ox,p0=oy,j0=PJ.s,x0=PXM,m0=MOX;PXM=false;MOX=0;try{const e=BB[3]+BB[4];s=Math.min(W0*.94/e,H0*.94/(e*.5+BB[5]));ox=W0/2-(BB[0]-BB[1])*s;oy=H0/2-(BB[0]+BB[1])*s*.5+BB[2]*s;PJ.s=s;icoDraw(c,t,k,HL&&k==='l'?t.LOCOT[li].lm:li===0?0:li===1?1:li===2?3:5);ICN[key]=cv.toDataURL('image/png')}finally{s=s0;ox=o0;oy=p0;PJ.s=j0;PXM=x0;MOX=m0}}
 return ICN[key]?'<img class="pxi" src="'+ICN[key]+'" width="'+t.ICO_W+'" height="'+t.ICO_H+'" alt="" aria-hidden="true">':''}catch(e){HD.err='ico: '+e.message;return''}};
// v7.0 (7b): a mozdulatlan réteg a Pixi-depó sütéséhez (js/gfxdepot.js): saját léptékkel és eltolással, átlátszó háttérre
HD.bakeStatic=function(g,S,OX,OY,ls,lb,lit){const t=D();if(!t||!g)return false;const s0=s,o0=ox,p0=oy,j0=PJ.s,x0=PXM;
 try{s=S;ox=OX;oy=OY;PJ.s=S;PXM=true;WINC=t.WIN;emN=0;staticLayer(g,t,ls,lb,!!lit);emS=emN;return true}catch(e){HD.err='bake: '+e.message;return false}finally{s=s0;ox=o0;oy=p0;PJ.s=j0;PXM=x0}};
W.HDEP=HD;
// a depó rajza: mindig az izometrikus dioráma (v7.31: a régi felülnézet – js/depottop.js, js/depotmach.js – törölve; Straszi).
// Ha a Pixi-réteggel együtt hibát dob (telefonon előfordult, és akkor csendben a felülnézet ugrott be), a hiba a diagnosztikai naplóba kerül,
// a Pixi-depó erre a munkamenetre kikapcsol (GDEP.bad), és a Canvas2D-dioráma rajzol tovább; ha az is hibát dob, a vászon a legutóbbi képet tartja.
HD.fail=0;
DG.paint=function(dt){try{HD.paint(dt);HD.fail=0}catch(e){const m=String(e&&e.message||e);HD.err=DG.err=m;HD.fail++;
  if(W.DLOG&&DLOG.err)try{DLOG.err('depó/depot: '+m.slice(0,80))}catch(e2){}
  if(W.GDEP&&!GDEP.bad){GDEP.bad='paint: '+m.slice(0,80);try{HD.paint(dt)}catch(e3){HD.err=DG.err=String(e3&&e3.message||e3)}}}};
})(typeof window!=='undefined'?window:globalThis);
