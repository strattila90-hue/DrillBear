/* DrillBear™ – a régi könyv térben (v7.42): csukva pörgő könyv, szétnyíló fedelek, hajlottan forduló lapok.
   A mozgás alakja: core/film/leaf.js. Kis vászonra rajzol, sötét körvonallal, hogy a film képpontrajzához illjen; a lapok és a borító képe egyszer készül el.
   Használat egy képkockán belül: begin(x,y) – closed() vagy open()+leaf()… – end(). */
(function(W){
'use strict';
const F=W.FTL,G=W.FSTG,E=W.LEAF,N=E.N;
// méretek a film képpontjaiban: lap szélessége és magassága, a fél laptömb és a fedél vastagsága, a fedél túlnyúlása; K: a vászon finomsága
const BW=78,BH=86,TB=6.4,CT=1.8,MG=3,K=2.5,VW=224,VH=150;
// ferde rálátás a padlóra: a jobbra, felénk és fölfelé mutató egység képe; honnan jön a fény
const UX=.998,UY=-.06,VX=-.18,VY=.63,ZY=-.78,LU=-.26,LV=.36,LZ=.9;
const PW=234,PH=258,TW=PW/N,INK='#1d0f08';
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
let T=null,step=0,cv=null,ov=null,c=null,o=null,WX=0,WY=0,OX=0,OY=0,hs=1,hS=0,hC=1,sd=1;
const U=new Float64Array(N+1),Z=new Float64Array(N+1),R=new Float64Array(9),RS=new Float64Array(N+1);for(let i=0;i<=N;i++)RS[i]=TB*E.rest(i/N);
// ---- a lapok és a borító képe ----
// üres lap a forgatókönyv papírjából; m: bal oldali (a gerinc a jobb szélén), pic: kép a lapon, gh: a túloldali kép átderengése
const sheet=(m,pic,gh)=>{const v=mk(PW,PH),q=v.getContext('2d'),I=G.I;q.save();if(m){q.translate(PW,0);q.scale(-1,1)}q.drawImage(I.blank,0,0,420,400,0,0,PW,PH);q.drawImage(I.bk,153,66,35,340,0,0,19,PH);
 q.fillStyle='rgba(96,66,30,.28)';q.fillRect(PW-3,0,3,PH);q.fillRect(0,PH-3,PW,3);q.fillStyle='rgba(96,66,30,.12)';q.fillRect(PW-9,0,6,PH);if(gh){q.globalAlpha=.09;q.drawImage(gh,20,34,198,148)}q.restore();
 if(pic){const x=m?PW-218:20,a=m?PW-119:119;q.fillStyle='#4a2f1a';q.fillRect(x-3,31,204,154);q.drawImage(pic,x,34,198,148);q.fillStyle='#7a5832';for(let k=-2;k<3;k++)q.fillRect(a-1.5-3*(2-Math.abs(k)),212+k*3,3+6*(2-Math.abs(k)),3);q.fillRect(a-66,212,48,3);q.fillRect(a+18,212,48,3)}
 return v};
// a legendák kis metszetei a pergő lapokra: a film saját jelenetei; közben a színpad állapota érintetlen marad
const snap=(id,t,w,h,res)=>{w=w||198;h=h||148;const v=mk(w,h),s=[G.x,G.w,G.h,G.dp,G.t,G.calm,G.res,G.vg];try{G.calm=true;G.res=res||74;G.begin(v,t,w,h);W.FSC[id](t,9)}finally{[G.x,G.w,G.h,G.dp,G.t,G.calm,G.res,G.vg]=s}return v};
// bőr: kopott szélű barna tábla, aranyozott kerettel
const hide=(w,h)=>{const v=mk(w,h),q=v.getContext('2d');for(let y=0;y<h;y+=3)for(let x=0;x<w;x+=3){const e=Math.min(x,y,w-x-3,h-y-3),r=F.h(x*.7+y*3.1),n=F.n1(x*.06+3)*F.n1(y*.05+9);q.fillStyle=e<3?'#2c150d':e<6?(r>.45?'#9a5d40':'#7c4530'):r>.93?'#6d3f2d':n>.18?'#64382a':r<.1?'#4a281c':'#58301f';q.fillRect(x,y,3,3)}return v};
const plate=(q,x,y,a,b,s)=>{q.fillStyle='#8a5a1c';q.beginPath();q.moveTo(x,y);q.lineTo(x+a*s,y);q.lineTo(x,y+b*s);q.fill();q.fillStyle='#e2b455';q.beginPath();q.moveTo(x+a*3,y+b*3);q.lineTo(x+a*(s-9),y+b*3);q.lineTo(x+a*3,y+b*(s-9));q.fill()};
const cover=f=>{const w=162,h=184,v=hide(w,h),q=v.getContext('2d'),cx=w/2+(f?4:-4),cy=h/2;q.strokeStyle='#b0823a';q.lineWidth=2;q.strokeRect(17,17,w-34,h-34);q.lineWidth=1;q.strokeRect(22,22,w-44,h-44);
 if(f){q.fillStyle='#2b1a14';q.beginPath();q.ellipse(cx,cy,37,48,0,0,7);q.fill();q.strokeStyle='#d2a04a';q.lineWidth=3;q.stroke();q.save();q.clip();
  q.fillStyle='#c8421a';q.fillRect(cx-40,cy+14,80,40);q.fillStyle='#f28a26';q.beginPath();q.ellipse(cx,cy+34,30,17,0,0,7);q.fill();q.fillStyle='#ffd566';q.beginPath();q.ellipse(cx,cy+38,17,9,0,0,7);q.fill();
  for(const[a,b,s,l]of[[-13,14,.8,'#2f8580'],[12,14,.7,'#37958c'],[0,16,1.15,'#56bfae']]){q.fillStyle=l;q.beginPath();q.moveTo(cx+a-8*s,cy+b);q.lineTo(cx+a-10*s,cy+b-30*s);q.lineTo(cx+a,cy+b-46*s);q.lineTo(cx+a+10*s,cy+b-30*s);q.lineTo(cx+a+8*s,cy+b);q.fill();q.fillStyle='rgba(214,255,240,.55)';q.beginPath();q.moveTo(cx+a-1*s,cy+b);q.lineTo(cx+a-3*s,cy+b-29*s);q.lineTo(cx+a,cy+b-46*s);q.lineTo(cx+a+3*s,cy+b-29*s);q.fill()}q.restore()}
 else{q.fillStyle='#c0913f';for(let k=0;k<8;k++){const a=k*Math.PI/4,r=k&1?22:38;q.beginPath();q.moveTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r);q.lineTo(cx+Math.cos(a+.4)*8,cy+Math.sin(a+.4)*8);q.lineTo(cx+Math.cos(a-.4)*8,cy+Math.sin(a-.4)*8);q.fill()}q.fillStyle='#58301f';q.beginPath();q.arc(cx,cy,5,0,7);q.fill()}
 const X=f?w-3:3,a=f?-1:1;plate(q,X,3,a,1,30);plate(q,X,h-3,a,-1,30);return v};
const spine=()=>{const v=hide(33,184),q=v.getContext('2d');q.fillStyle='#d2a04a';for(const y of[27,36,144,153])q.fillRect(3,y,27,3);return v};
// a laptömb éle a két fedél közt; a: a lapok iránya (1 = függőleges vonalak)
const edge=(w,h,a)=>{const v=mk(w,h),q=v.getContext('2d');q.fillStyle='#4a2016';q.fillRect(0,0,w,h);const L=a?w:h,b=4;for(let i=b;i<L-b;i++){q.fillStyle=['#e9dcbc','#cdb98f','#b49d70','#dccba2'][(i*7+(i>>2))&3];a?q.fillRect(i,5,1,h-10):q.fillRect(0,i,w-5,1)}q.fillStyle='rgba(40,18,8,.45)';a?(q.fillRect(b,5,2,h-10),q.fillRect(L-b-2,5,2,h-10)):(q.fillRect(0,b,w-5,2),q.fillRect(0,L-b-2,w-5,2));return v};
const STEPS=[()=>{const v=mk(198,148);v.getContext('2d').drawImage(G.I.bk,191,109,405,300,0,0,198,148);T.earth=sheet(0,v);T.earthB=sheet(1,null,v);T.r=sheet(0);T.l=sheet(1)},
 ()=>{T.cov=cover(1);T.bak=cover(0);T.spn=spine();T.fore=edge(33,184,1);T.top=edge(162,33,0)},
 ()=>{T.p1=sheet(1,snap('crater',1.3));T.p2=sheet(1,snap('dragon',1.4));T.p3=sheet(0,snap('sea',2.3));T.p4=sheet(0,snap('shroom',1.4))},
 ()=>{board();for(const k in T)c.drawImage(T[k],0,0,2,2)}];
const board=()=>{if(!cv){cv=mk(VW*K,VH*K);ov=mk(VW*K/2,VH*K/2);c=cv.getContext('2d');o=ov.getContext('2d')}};
// ---- rajz ----
const X=(u,v)=>OX+u*UX+v*VX,Y=(u,v,z)=>OY+u*UY+v*VY+z*ZY,M=(u,v,z)=>c.moveTo(X(u,v),Y(u,v,z)),L=(u,v,z)=>c.lineTo(X(u,v),Y(u,v,z)),base=()=>c.setTransform(K,0,0,K,-WX*K,-WY*K);
const pu=(d,n)=>hs*(TB*hS+hC*d-hS*n),pz=(d,n)=>hS*d+hC*n;
// a lap sd egységnyi szelete az (u0,z0) és (u1,z1) él közt; A: a felénk néző oldal képe, B: a hátoldalé
const strip=(i,u0,z0,u1,z1,A,B)=>{let x0=X(u0,0),y0=Y(u0,0,z0),x1=X(u1,0),y1=Y(u1,0,z1);const f=(x1-x0)*VY-(y1-y0)*VX>0,t=f?A:B,k=f?i:N-sd-i,tw=TW*sd,l=Math.hypot(u1-u0,z1-z0)||1,b=((z0-z1)*LU+(u1-u0)*LZ)/l/LZ*(f?1:-1);if(!t)return;if(!f){let q=x0;x0=x1;x1=q;q=y0;y0=y1;y1=q}
 const e=.35*tw/Math.max(.6,Math.hypot(x1-x0,y1-y0));c.setTransform(K*(x1-x0)/tw,K*(y1-y0)/tw,K*VX*BH/PH,K*VY*BH/PH,K*(x0-WX),K*(y0-WY));c.drawImage(t,k*TW,0,tw,PH,-e,0,tw+2*e,PH);
 const s=b<1?F.cl((1-b)*.62,0,.66):0;if(s>.01){c.globalAlpha=s;c.fillStyle='#1c0d05';c.fillRect(-e,0,tw+2*e,PH);c.globalAlpha=1}else if(b>1.01){c.globalAlpha=Math.min(.3,(b-1)*2);c.fillStyle='#fffbe8';c.fillRect(-e,0,tw+2*e,PH);c.globalAlpha=1}};
const quad=(col,a,b,d,e,f,g,h,i,j,k,l,m)=>{c.fillStyle=col;c.beginPath();M(a,b,d);L(e,f,g);L(h,i,j);L(k,l,m);c.closePath();c.fill()};
// a könyv egyik fele: s 1 = jobb, −1 = bal; a: 0 fekszik … π/2 áll; t: a felső lap képe
const half=(s,a,t)=>{hs=s;hS=Math.sin(a);hC=Math.cos(a);const w=BW+MG,v0=-MG,v1=BH+MG,up=-s*hS*.18+hC*.79>0;base();
 quad('#5d2118',pu(w,-CT),v0,pz(w,-CT),pu(w,0),v0,pz(w,0),pu(w,0),v1,pz(w,0),pu(w,-CT),v1,pz(w,-CT));const n=up?0:-CT;quad(up?'#7a2c20':'#58301f',pu(0,n),v0,pz(0,n),pu(w,n),v0,pz(w,n),pu(w,n),v1,pz(w,n),pu(0,n),v1,pz(0,n));
 if(up)for(let k=0;k<2;k++){const v=k?v1:v0,g=k?-1:1;c.fillStyle='#e0b050';c.beginPath();M(pu(w,.2),v,pz(w,.2));L(pu(w-12,.2),v,pz(w-12,.2));L(pu(w,.2),v+g*13,pz(w,.2));c.fill()}
 // a lapok külső éle
 quad('#c3ad80',pu(BW,0),0,pz(BW,0),pu(BW,RS[N]),0,pz(BW,RS[N]),pu(BW,RS[N]),BH,pz(BW,RS[N]),pu(BW,0),BH,pz(BW,0));c.lineWidth=.45;c.strokeStyle='#7f683f';for(let k=1;k<4;k++){const z=RS[N]*k/4;c.beginPath();M(pu(BW,z),0,pz(BW,z));L(pu(BW,z),BH,pz(BW,z));c.stroke()}
 for(let i=0;i<N;i+=sd){const d=i*BW/N,e=d+BW*sd/N;strip(i,pu(d,RS[i]),pz(d,RS[i]),pu(e,RS[i+sd]),pz(e,RS[i+sd]),s>0?t:null,s>0?null:t)}base();
 // a laptömb felénk eső éle: egymáson fekvő lapok íve
 c.fillStyle='#cdb98d';c.beginPath();M(pu(0,0),BH,pz(0,0));for(let i=0;i<=N;i++)L(pu(i*BW/N,RS[i]),BH,pz(i*BW/N,RS[i]));L(pu(BW,0),BH,pz(BW,0));c.fill();for(let k=1;k<5;k++){c.strokeStyle=k===4?'#f7eed6':k&1?'#8d764b':'#a48d5f';c.lineWidth=k===4?.6:.5;c.beginPath();for(let i=0;i<=N;i++){const z=RS[i]*k/4,d=i*BW/N;i?L(pu(d,z),BH,pz(d,z)):M(pu(d,z),BH,pz(d,z))}c.stroke()}
 // a fedél vastagsága
 quad('#8f3425',pu(0,-CT),v1,pz(0,-CT),pu(0,0),v1,pz(0,0),pu(w,0),v1,pz(w,0),pu(w,-CT),v1,pz(w,-CT));quad('#4a1710',pu(0,-CT),v1,pz(0,-CT),pu(0,-CT*.5),v1,pz(0,-CT*.5),pu(w,-CT*.5),v1,pz(w,-CT*.5),pu(w,-CT),v1,pz(w,-CT))};
const face=(t,x,y,ax,ay,bx,by,n,m,p)=>{if(ax*by-ay*bx<=.01)return;c.setTransform(K*ax/t.width,K*ay/t.width,K*bx/t.height,K*by/t.height,K*(x-WX),K*(y-WY));c.drawImage(t,0,0);const s=F.cl(.62-.74*(n*LU+m*LV+p*LZ),0,.6);if(s>.01){c.globalAlpha=s;c.fillStyle='#120805';c.fillRect(0,0,t.width,t.height);c.globalAlpha=1}};
const B={BW,BH,X,Y,snap,
 // a képek elkészítése lépésenként, még a film indulása előtt (js/intro.js), hogy a rengésnél ne akadjon
 warm(){if(step<STEPS.length&&G.ok){T=T||{};STEPS[step++]()}return step>=STEPS.length},
 free(){T=null;step=0;cv=ov=c=o=null},
 // (x,y): a gerinc távolabbi vége a képen (nyitott könyv) vagy a könyv közepe (csukott); d: hány egység legyen egy szelet (közelkép: 1, távolabbról 2–3 is elég)
 begin(x,y,mid,d){sd=d||1;while(!B.warm())if(!G.ok)return false;board();OX=x;OY=y;WX=x-(mid?VW/2:116);WY=y-(mid?VH/2:80);c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.clearRect(0,0,VW*K,VH*K);return true},
 // csukott könyv esés közben; q: core/film/leaf.js pose
 closed(q){E.pose(q,R);const w=BW+MG,h=BH+2*MG,t=2*(TB+CT),wx=(R[0]*UX+R[1]*VX)*w,wy=(R[0]*UY+R[1]*VY+R[2]*ZY)*w,hx=(R[3]*UX+R[4]*VX)*h,hy=(R[3]*UY+R[4]*VY+R[5]*ZY)*h,tx=(R[6]*UX+R[7]*VX)*t,ty=(R[6]*UY+R[7]*VY+R[8]*ZY)*t,x=OX-(wx+hx+tx)/2,y=OY-(wy+hy+ty)/2;
  face(T.cov,x+tx,y+ty,wx,wy,hx,hy,R[6],R[7],R[8]);face(T.bak,x+wx,y+wy,-wx,-wy,hx,hy,-R[6],-R[7],-R[8]);face(T.spn,x,y,tx,ty,hx,hy,-R[0],-R[1],-R[2]);face(T.fore,x+wx+tx,y+wy+ty,-tx,-ty,hx,hy,R[0],R[1],R[2]);face(T.top,x,y,wx,wy,tx,ty,-R[3],-R[4],-R[5]);face(T.top,x+hx+tx,y+hy+ty,wx,wy,-tx,-ty,R[3],R[4],R[5])},
 // a két fél; p: 0 csukva áll … 1 nyitva fekszik; l, r: a bal és a jobb felső lap; mid: a köztük álló lapok rajza (bal, majd jobb oldaliak)
 left(p,l){half(-1,(1-p)*Math.PI/2,T[l]);if(p>.5){base();quad('#6b241b',-7,BH+MG,0,7,BH+MG,0,5,BH+MG,-CT-1.4,-5,BH+MG,-CT-1.4)}},
 right(p,r){half(1,(1-p)*Math.PI/2,T[r])},
 // forduló lap: u 0 jobbra, 1 balra fekszik; p: a könyv nyitottsága (a lap nem lóghat túl a két félen); f, b: elő- és hátoldal
 leaf(u,p,f,b){const a=(1-p)/2;E.turn(F.cl(u,a,1-a),.9*F.ss(p,.15,.9),U,Z);let e=0;for(let i=0;i<=N;i++){U[i]*=BW;Z[i]=Math.max(Z[i]*BW,TB*E.rest(U[i]/BW)*p+.3);e=Math.max(e,Z[i])}
  // árnyéka a lapokon
  if(p>.9&&e>TB*1.5){base();c.fillStyle='#2a1406';for(let k=0;k<9;k++){const w=F.cl(U[N]+Z[N]*(.04+.05*k),-BW,BW);c.globalAlpha=.05;c.beginPath();M(0,1,TB*.4);L(w*.4,1,TB*1.2);L(w,1,TB);L(w,BH-1,TB);L(w*.4,BH-1,TB*1.2);L(0,BH-1,TB*.4);c.fill()}c.globalAlpha=1}
  for(let i=0;i<N;i+=sd)strip(i,U[i],Z[i],U[i+sd],Z[i+sd],T[f],T[b]);
  base();c.lineWidth=.55;c.strokeStyle='#9d8458';c.beginPath();M(U[N],0,Z[N]);L(U[N],BH,Z[N]);for(let i=N;i>=0;i-=sd)L(U[i],BH,Z[i]);c.stroke()},
 // sötét körvonal (a kép kicsinyített sziluettje négy irányba eltolva), rajta a kész kép
 end(a){const w=ov.width,h=ov.height,r=1.5;o.globalCompositeOperation='source-over';o.clearRect(0,0,w,h);for(let k=0;k<4;k++)o.drawImage(cv,k<2?(k?r:-r):0,k<2?0:k<3?-r:r,w,h);o.globalCompositeOperation='source-in';o.fillStyle=INK;o.fillRect(0,0,w,h);
  const x=G.x,s=x.imageSmoothingEnabled;x.imageSmoothingEnabled=false;x.globalAlpha=a===undefined?1:a;x.drawImage(ov,WX,WY,VW,VH);x.drawImage(cv,WX,WY,VW,VH);x.globalAlpha=1;x.imageSmoothingEnabled=s},
 // árnyék a padlón: k 0–1 erő, z: a könyv magassága a padló fölött (feljebb: nagyobb, halványabb folt)
 shade(x,y,k,z){const g=G.x;g.fillStyle='#000';for(let i=0;i<4;i++){G.al(.13*k);g.beginPath();g.ellipse(x,y,(98+z*.2)*(1-.13*i),(34+z*.08)*(1-.16*i),-.05,0,7);g.fill()}g.globalAlpha=1}
};
G.fr.push(B.free);W.BK3=B;
})(window);
