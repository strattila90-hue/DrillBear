/* DrillUp – a depó felülnézetben (v5.97). A DG.paint helyére lép (az oldalnézeti rajz helyett), ugyanazokkal az állapotokkal:
   DG.sp (kirakodás indul/áll, simítva), DG.bph (szalag), DG.cph (csarnokdaru-ciklus), DG.fs (silók töltöttsége), DEP.trainPhase() (vonat).
   Elrendezés felülről (méterben, valós méretekkel): csarnok a géppel és futódaruval -> szállítószalag -> silók + rakodócsúszda ->
   két vágány (a vonat a csúszda alatt áll, jobbra indul) -> konténerkikötő gumikerekes kapudaruval és kamionsávval -> raktárudvar, iroda, parkoló.
   A gép (depotmach.js) a mozdonnyal azonos hosszú. Széles vásznon a jelenet magassága, keskenyen (telefon) a szélessége a mérvadó.
   Teljesítmény: a mozdulatlan réteg (talaj, utak, vágány, épületek, konténerhalmok, parkoló) gyorsítótárazott kép, csak átméretezéskor /
   szintváltáskor épül újra; képkockánként csak a mozgó elemek rajzolódnak, új objektum nélkül. Kattintható: silók, szalag, mozdony, kocsik. */
(function(W){
'use strict';
const DX=W.DX,DG=W.DG;if(!DG||!DX)return;W.MODS=W.MODS||[];W.MODS.push('depottop');
const L=(hu,en)=>{try{return W.I18N&&I18N.lang==='en'?en:hu}catch(e){return hu}};
// ---- méretek (m) ----
const WM_TALL=72,HM_WIDE=68,WIDE_AR=1.6;   // keskeny vásznon 72 m széles, széles vásznon 68 m magas a látott terület
const LOCO_M=[19.5,17,17,16,16,20,20];       // mozdonyhossz szintenként (gőz, dízel, dízel, villany, villany, modern, modern)
const MACH_LEN_M=19.5;                        // a fúrógép a mozdonnyal arányos (a játék kérése: „mozdony méretű gép”)
const WAG_M=13.8,WAG_L=13.2,WAG_W=3;          // kocsi: osztás, hossz, szélesség
const CH_W=2.44,C20=6.06,C40=12.19,ROW_P=2.9; // ISO konténer felülről, sorosztás
const SILO_D0=7,SILO_DK=.35,SILO_GAP=2.2,NS=[1,1,2,2,3,3,4];
const BELT_W=1.6,TT_SPEED=3,FL_W=.5;          // szalag szélessége (m), vontató (m/s), targonca ingajárat (rad/s)
const CC=['#b8432f','#2f6aa8','#d6a21f','#3f8a54','#8a5a9a','#cf6a2a','#4d8ea0','#9aa0a8'],CARS=['#c8452f','#e8e8e8','#2f6aa8','#3a3d44','#d6a21f','#7a8a96'];
const NIGHT=[];for(let i=0;i<=20;i++)NIGHT.push('rgba(8,12,28,'+(i/20*.6).toFixed(3)+')');
const hs=i=>{const s=Math.sin(i*127.1+311.7)*43758.5453;return s-Math.floor(s)};
const SV=()=>typeof S!=='undefined'?S:null;
const lvl=k=>{const s=SV();return Math.min(6,Math.max(0,(s&&s.bd&&s.bd[k])|0))};
const R=(x,a,b,c,d,f)=>{x.fillStyle=f;x.fillRect(a,b,c,d)};
const SH=(x,a,b,c,d,s)=>{x.fillStyle='rgba(0,0,0,.26)';x.fillRect(a+s*.45,b+s*.55,c,d)};
const rr=(x,a,b,c,d,r)=>{x.beginPath();if(x.roundRect)x.roundRect(a,b,c,d,r);else x.rect(a,b,c,d)};
// ---- elrendezés (csak méretváltáskor / szintváltáskor számolódik) ----
const LY={w:0,h:0,ls:-1,K:1,WM:1,HM:1,tall:false,hall:[0,0,0,0],road1:0,tr1:0,tr2:0,road2:0,port:0,blk:[[0,0,0,0],[0,0,0,0]],lane:0,laneX1:0,wh:[0,0,0,0],park:[0,0,0,0],office:[0,0,0,0],
 sx:[0,0,0,0],sy:[0,0,0,0],sd:7,nS:1,chX:0,sBox:[0,0,0,0],belt:[0,0,0,0],rows:6,rtgX:[0,0,0],nC:1};
function layout(w,h,ls){if(LY.w===w&&LY.h===h&&LY.ls===ls)return LY;LY.w=w;LY.h=h;LY.ls=ls;
 const tall=w/h<WIDE_AR,K=tall?w/WM_TALL:h/HM_WIDE,WM=w/K,HM=h/K;LY.tall=tall;LY.K=K;LY.WM=WM;LY.HM=HM;
 const nS=NS[ls],sd=SILO_D0+ls*SILO_DK,sp=sd+SILO_GAP;LY.nS=nS;LY.sd=sd;
 const hl=LY.hall;hl[0]=2;hl[1]=3;hl[2]=33;hl[3]=tall?19:21;
 const sx0=hl[0]+hl[2]+8,avail=(tall?WM:Math.min(WM,sx0+4*sp+2))-sx0-2,cols=Math.max(1,Math.min(nS,Math.floor((avail+SILO_GAP)/sp)));
 for(let i=0;i<4;i++){LY.sx[i]=sx0+sd/2+(i%cols)*sp;LY.sy[i]=hl[1]+sd/2+1+Math.floor(i/cols)*sp}
 const rowsS=Math.ceil(nS/cols),sBot=hl[1]+1+rowsS*sp-SILO_GAP;let lastX=LY.sx[0];for(let i=0;i<nS;i++)lastX=Math.max(lastX,LY.sx[i]);
 LY.chX=(LY.sx[0]+lastX)/2;const sb=LY.sBox;sb[0]=sx0-1;sb[1]=hl[1];sb[2]=lastX+sd/2+1-sb[0];sb[3]=sBot+1-hl[1];
 const plantB=Math.max(hl[1]+hl[3],sBot)+3;LY.road1=plantB;LY.tr1=plantB+6.1;LY.tr2=plantB+10.2;LY.road2=plantB+14;LY.port=plantB+19.5;
 const bt=LY.belt;bt[0]=hl[0]+hl[2];bt[1]=hl[1]+hl[3]*.5;bt[2]=sx0-sd*.1;bt[3]=LY.sy[0]+sd*.15;
 const rows=tall?6:5;LY.rows=rows;const by=LY.port+3;
 if(tall){const b=LY.blk[0];b[0]=5;b[1]=by;b[2]=WM-10;b[3]=1;LY.blk[1][3]=0;LY.lane=by+rows*ROW_P+1.2;LY.laneX1=WM-2;
  const zy=LY.lane+8;const wh=LY.wh;wh[0]=4;wh[1]=zy;wh[2]=WM*.5-6;wh[3]=14;const of=LY.office;of[0]=WM*.5+4;of[1]=zy;of[2]=WM*.5-8;of[3]=12;const pk=LY.park;pk[0]=of[0];pk[1]=zy+15;pk[2]=of[2];pk[3]=Math.max(0,Math.min(26,HM-zy-17))}
 else{const len1=Math.min(110,WM*.4),b0=LY.blk[0],b1=LY.blk[1];b0[0]=8;b0[1]=by;b0[2]=len1;b0[3]=1;const whx=WM-48;b1[0]=len1+20;b1[1]=by;b1[2]=Math.max(0,whx-8-b1[0]);b1[3]=b1[2]>=20?1:0;
  LY.lane=by+rows*ROW_P+1.2;LY.laneX1=whx-4;const wh=LY.wh;wh[0]=whx;wh[1]=by-1;wh[2]=44;wh[3]=12;
  const ox=sb[0]+sb[2]+8,of=LY.office,pk=LY.park;if(WM-ox>46){of[0]=ox;of[1]=4;of[2]=24;of[3]=14;pk[0]=ox+28;pk[1]=3;pk[2]=Math.min(60,WM-ox-40);pk[3]=24}else{of[2]=0;pk[2]=0}}
 return LY}
// ---- mozdulatlan réteg ----
function cont(x,X,Y,L,c,t){SH(x,X,Y,L,CH_W,t*1.3);R(x,X,Y,L,CH_W,CC[c%8]);x.fillStyle='rgba(0,0,0,.22)';for(let q=X+.4;q<X+L-.2;q+=.55)x.fillRect(q,Y+.15,.12,2.14);R(x,X,Y,L,.18,'rgba(255,255,255,.22)');if(t>1){x.fillStyle='rgba(255,255,255,.06)';for(let i=1;i<t;i++)x.fillRect(X,Y,L,CH_W)}}
function track(x,y,WM){R(x,0,y-1.9,WM,3.8,'#6a5e52');x.fillStyle='#4a3626';for(let q=0;q<WM;q+=.62)x.fillRect(q,y-1.3,.24,2.6);R(x,0,y-.78,WM,.14,'#c9ccd2');R(x,0,y+.64,WM,.14,'#c9ccd2')}
function road(x,y,WM){R(x,0,y,WM,4,'#3d3f43');x.fillStyle='#e8d070';for(let q=2;q<WM;q+=5)x.fillRect(q,y+1.9,2.4,.18)}
function tree(x,tx,ty,i){x.fillStyle='rgba(0,0,0,.3)';x.beginPath();x.arc(tx+1.5,ty+1.8,2.2,0,7);x.fill();x.fillStyle=i%3===0?'#3a5a2a':i%3===1?'#466a30':'#2f4c24';x.beginPath();x.arc(tx,ty,2.2,0,7);x.fill()}
function pallet(x,X,Y,n){for(let k=0;k<n;k++){SH(x,X,Y,1.2,1,1.2*(k+1));R(x,X,Y,1.2,1,'#b89060');R(x,X+.1,Y+.1,1,.8,k%2?'#d9cfb4':'#cbbf9e');R(x,X+.1,Y+.48,1,.06,'#8a6a42');R(x,X+.58,Y+.1,.06,.8,'#8a6a42')}}
function car(x,cx,cy,c){SH(x,cx,cy,1.8,4.4,1.2);R(x,cx,cy,1.8,4.4,c);R(x,cx+.2,cy+1.2,1.4,1.4,'rgba(20,30,40,.6)')}
function staticLayer(x,Y,lv,lm,lb){const{WM,HM,tall}=Y,K=Y.K;
 R(x,0,0,WM,HM,'#56703c');const n=Math.min(2600,WM*HM*.12|0);for(let i=0;i<n;i++){x.fillStyle=i%2?'rgba(0,0,0,.07)':'rgba(255,255,220,.06)';x.fillRect(hs(i)*WM,hs(i+9e3)*HM,.6+hs(i+5)*1.2,.4)}
 // üzemi beton, kikötő-burkolat, utak
 const sb=Y.sBox;R(x,1,1,sb[0]+sb[2]+2,Y.road1-1,'#8c8a84');x.fillStyle='rgba(0,0,0,.1)';for(let q=3;q<sb[0]+sb[2]+2;q+=6)x.fillRect(q,1,.08,Y.road1-1);
 R(x,1,Y.port-1,WM-2,HM-Y.port,'#7d7c78');road(x,Y.road1,WM);road(x,Y.road2,WM);track(x,Y.tr1,WM);track(x,Y.tr2,WM);
 if(lm>=3){for(let q=6;q<WM;q+=24){SH(x,q,Y.tr1-3.2,.5,Y.tr2-Y.tr1+6.4,2);R(x,q,Y.tr1-3.2,.5,Y.tr2-Y.tr1+6.4,'#6a6e76');R(x,q-.4,Y.tr1-3.4,1.3,.9,'#4a4e56')}x.strokeStyle='rgba(30,32,36,.75)';x.lineWidth=.1;x.beginPath();x.moveTo(0,Y.tr1);x.lineTo(WM,Y.tr1);x.moveTo(0,Y.tr2);x.lineTo(WM,Y.tr2);x.stroke()}
 // csarnok: fal, padló, oldalsó tetősáv, a futódaru pályasínjei, garat a szalag elején
 {const[X,Yh,Wd,Ht]=Y.hall;SH(x,X,Yh,Wd,Ht,4);R(x,X,Yh,Wd,Ht,'#6b4f3a');R(x,X+1,Yh+1,Wd-2,Ht-2,'#2b2622');x.fillStyle='rgba(255,255,255,.05)';for(let q=X+1;q<X+Wd-1;q+=4)x.fillRect(q,Yh+1,.15,Ht-2);
  R(x,X,Yh,5,Ht,'#7a5a42');x.fillStyle='rgba(0,0,0,.25)';for(let q=Yh+.4;q<Yh+Ht;q+=.8)x.fillRect(X,q,5,.15);R(x,X+1,Yh+1.3,Wd-2,.4,'#2a2d33');R(x,X+1,Yh+Ht-1.7,Wd-2,.4,'#2a2d33');
  R(x,X+Wd-3.6,Yh+Ht*.5-1.6,3,3.2,'#3a3d44');R(x,X+Wd-3.2,Yh+Ht*.5-1.2,2.2,2.4,'#14151a')}
 // szalag(ok) váza
 {const b=Y.belt,ang=Math.atan2(b[3]-b[1],b[2]-b[0]),len=Math.hypot(b[2]-b[0],b[3]-b[1]),nB=lb>=3?2:1;for(let k=0;k<nB;k++){x.save();x.translate(b[0],b[1]+k*2.2);x.rotate(ang);SH(x,0,-.8,len,BELT_W,3);R(x,0,-.8,len,BELT_W,'#3a3d44');R(x,0,-.55,len,1.1,'#2a2a2c');x.restore()}}
 // silók + gyűjtőhíd + csúszda
 for(let i=0;i<Y.nS;i++){const cx=Y.sx[i],cy=Y.sy[i],sd=Y.sd;x.fillStyle='rgba(0,0,0,.3)';x.beginPath();x.arc(cx+3,cy+3.5,sd/2,0,7);x.fill();
  const g=x.createRadialGradient(cx-sd*.18,cy-sd*.18,.5,cx,cy,sd/2);g.addColorStop(0,'#dcd8d0');g.addColorStop(1,'#78736a');x.fillStyle=g;x.beginPath();x.arc(cx,cy,sd/2,0,7);x.fill();
  x.strokeStyle='rgba(0,0,0,.25)';x.lineWidth=.12;for(let k=1;k<4;k++){x.beginPath();x.arc(cx,cy,k*sd/8,0,7);x.stroke()}R(x,cx-.4,cy-.4,.8,.8,'#4a4640')}
 {let lx=Y.sx[0],by=0;for(let i=0;i<Y.nS;i++){lx=Math.max(lx,Y.sx[i]);by=Math.max(by,Y.sy[i])}const bb=by+Y.sd/2+1.2;R(x,Y.sx[0]-1,bb,lx-Y.sx[0]+2,1.2,'#5a5e66');R(x,Y.chX-.7,bb,1.4,Y.tr2-bb,'#5a5e66');SH(x,Y.chX-2.25,Y.tr2-2.25,4.5,4.5,3);R(x,Y.chX-2.25,Y.tr2-2.25,4.5,4.5,'#8a8f98');R(x,Y.chX-1.55,Y.tr2-1.55,3.1,3.1,'#3a3d44')}
 // konténerblokkok (a feltöltöttség a depó szintjeivel nő), kamionsáv
 const fill=.35+Math.min(.6,(lvl('s')+lvl('v')+lvl('b'))*.04);
 for(let bi=0;bi<2;bi++){const b=Y.blk[bi];if(!b[3]||b[2]<20)continue;R(x,b[0]-1,b[1]-1,b[2]+2,Y.rows*ROW_P+2,'#6e6d69');
  for(let row=0;row<Y.rows;row++){let q=b[0],i=0;const sd=3+bi*17;while(q<b[0]+b[2]){const L=hs(sd+row*31+i)>.5?C40:C20;if(q+L>b[0]+b[2])break;if(hs(sd+i*3+row)<fill)cont(x,q,b[1]+row*ROW_P,L,(sd+row*3+i*5)|0,1+Math.floor(hs(sd+row*13+i*7)*3));q+=L+.4;i++}}
  x.strokeStyle='rgba(255,230,120,.45)';x.lineWidth=.12;x.beginPath();for(let row=0;row<=Y.rows;row++){x.moveTo(b[0],b[1]+row*ROW_P-.23);x.lineTo(b[0]+b[2],b[1]+row*ROW_P-.23)}x.stroke()}
 R(x,2,Y.lane-.5,Y.laneX1-2,4.6,'#3d3f43');x.fillStyle='#e8d070';for(let q=4;q<Y.laneX1;q+=5)x.fillRect(q,Y.lane+1.75,2.4,.18);
 // raktár, raklapok, platós teherautó
 {const[X,Yw,Wd,Ht]=Y.wh;SH(x,X,Yw,Wd,Ht,5);R(x,X,Yw,Wd,Ht,'#5e6a74');x.fillStyle='rgba(0,0,0,.2)';for(let q=Yw+.6;q<Yw+Ht;q+=1)x.fillRect(X,q,Wd,.12);R(x,X,Yw,Wd,1,'rgba(255,255,255,.18)');for(let q=X+3;q<X+Wd-6;q+=12)R(x,q,Yw+Ht-1,8,1.2,'#e0a830');
  const FX=X+2,FY=Yw+Ht+2.5;for(let i=0;i<4;i++)for(let j=0;j<2;j++)pallet(x,FX+i*2.2,FY+j*1.8,1+((i+j)%3));
  const TX=FX+14,TY=FY+.4;SH(x,TX,TY,10.8,2.5,3.2);R(x,TX,TY,8,2.5,'#6e5a44');x.fillStyle='rgba(0,0,0,.25)';for(let q=TX+.3;q<TX+8;q+=.5)x.fillRect(q,TY+.1,.08,2.3);R(x,TX+8,TY,2.8,2.5,'#c8452f');R(x,TX+9.8,TY+.2,.8,2.1,'#bfe0f6');pallet(x,TX+1,TY+.75,1);pallet(x,TX+3.5,TY+.75,1)}
 // iroda + parkoló
 {const of=Y.office;if(of[2]>0){const[X,Yo,Wd,Ht]=of;SH(x,X,Yo,Wd,Ht,5);R(x,X,Yo,Wd,Ht,'#9a958a');R(x,X+.6,Yo+.6,Wd-1.2,Ht-1.2,'#8a857a');for(let i=0;i<3;i++){R(x,X+2+i*5,Yo+2,3.2,2.4,'#6a6e76');R(x,X+2.3+i*5,Yo+2.3,2.6,1.8,'#9aa0a8')}R(x,X+Wd-6,Yo+Ht-5,4,3,'#5a5e66')}
  const pk=Y.park;if(pk[2]>4&&pk[3]>6){const[X,Yp,Wd,Ht]=pk;R(x,X,Yp,Wd,Ht,'#45474b');x.fillStyle='rgba(255,255,255,.55)';for(let row=0;row+5.2<=Ht;row+=12)for(let q=X+1;q+2.6<X+Wd;q+=2.7){x.fillStyle='rgba(255,255,255,.55)';x.fillRect(q,Yp+row+.5,.1,4.6);if(hs(q*3+row)>.35)car(x,q+.45,Yp+row+.7,CARS[(q*7+row|0)%6])}}}
 // fák a szabad részeken
 if(tall){const y0=Math.max(Y.wh[1]+Y.wh[3]+10,Y.park[1]+Y.park[3]+3);for(let i=0;i<16;i++){const tx=3+hs(i+40)*(WM-6),ty=y0+hs(i+60)*(HM-y0);if(ty<HM-1)tree(x,tx,ty,i)}}
 else{const x0=Y.office[2]>0?Y.park[0]+Y.park[2]+6:sb[0]+sb[2]+8;for(let i=0;i<40;i++){const tx=x0+hs(i+70)*(WM-x0),ty=2+hs(i+3)*(Y.road1-4);if(tx<WM-1)tree(x,tx,ty,i)}}
 // lámpaoszlopok
 x.fillStyle='#22252a';for(let i=0;i<LAMPS_N;i++){const lp=lampAt(Y,i);x.fillRect(lp[0]-.3,lp[1]-.3,.6,.6)}x.fillStyle='#ffe9a0';for(let i=0;i<LAMPS_N;i++){const lp=lampAt(Y,i);x.fillRect(lp[0]-.15,lp[1]-.15,.3,.3)}}
const LAMPS_N=6,LP=[0,0],LAMP_R=4.5;   // éjjeli lámpafény sugara (m)
function lampAt(Y,i){const h=Y.hall;switch(i){case 0:LP[0]=h[0]+h[2]+3;LP[1]=Y.road1-1;break;case 1:LP[0]=Y.sBox[0]+Y.sBox[2]+3;LP[1]=Y.road1-1;break;case 2:LP[0]=Y.WM*.3;LP[1]=Y.port;break;case 3:LP[0]=Y.WM*.65;LP[1]=Y.port;break;case 4:LP[0]=Y.WM*.45;LP[1]=Y.lane+5.2;break;default:LP[0]=Y.WM-5;LP[1]=Y.road1-1}return LP}
// ---- mozgó elemek ----
function loco(x,X,y,lm,len,t,mv,rev,lowq){SH(x,X,y-1.55,len,3.1,3);
 if(lm<1){R(x,X,y-1.5,6,3,'#22252b');R(x,X+.4,y-1.1,5.2,2.2,'#2a2420');R(x,X+6.4,y-1.55,3.6,3.1,'#2a2d33');R(x,X+6.7,y-1.25,3,2.5,'#3a4048');R(x,X+10,y-1.25,9,2.5,'#1a1c20');R(x,X+10,y-.3,9,.6,'#2c2f36');x.fillStyle='#111';x.beginPath();x.arc(X+17.2,y,.7,0,7);x.fill();R(x,X+12.5,y-1.25,.4,2.5,'#c9a24a');R(x,X+15,y-1.25,.4,2.5,'#c9a24a');
  if(!lowq){x.fillStyle='#dcdcd6';for(let k=0;k<5;k++){const q=((t*(mv?.5:.25)+k/5)%1);x.globalAlpha=.45*(1-q);x.beginPath();x.arc(X+17.2-(rev?-1:1)*q*9,y-q*3,.8+q*2.6,0,7);x.fill()}x.globalAlpha=1}}
 else if(lm<3){R(x,X,y-1.55,len,3.1,'#c8452f');R(x,X+1,y-1.2,len-6,2.4,'#a83a26');x.fillStyle='#7a2a1a';for(let q=X+2;q<X+len-6;q+=1.6)x.fillRect(q,y-1.1,.8,2.2);R(x,X+len-4.2,y-1.4,3.6,2.8,'#2a2d33');R(x,X+len-3.8,y-1.1,1,2.2,'#9fc6e4');R(x,X,y-1.55,len,.3,'#e8d070');
  if(!lowq&&mv){x.fillStyle='#3a3a40';for(let k=0;k<4;k++){const q=((t*.9+k/4)%1);x.globalAlpha=.35*(1-q);x.beginPath();x.arc(X+len*.45-(rev?-1:1)*q*6,y-q*2,.5+q*1.6,0,7);x.fill()}x.globalAlpha=1}}
 else{const mod=lm>=5;R(x,X,y-1.55,len,3.1,mod?'#d8dce2':'#2f6aa8');R(x,X+2,y-1,len-4,2,mod?'#9aa0a8':'#24528a');
  for(let s=0;s<2;s++){const pq=s?X+len-4.5:X+4.5;R(x,pq-1.3,y-.9,2.6,1.8,'#3a3d44');x.strokeStyle='#c9ccd2';x.lineWidth=.14;x.beginPath();x.moveTo(pq-1.2,y-.8);x.lineTo(pq,y-.1);x.lineTo(pq+1.2,y-.8);x.moveTo(pq-1.2,y+.8);x.lineTo(pq,y+.1);x.lineTo(pq+1.2,y+.8);x.stroke();R(x,pq-.15,y-1.4,.3,2.8,'#d0d4da')}
  R(x,X+len-1.5,y-1.3,1.2,2.6,'#9fc6e4');R(x,X+.3,y-1.3,1.2,2.6,'#9fc6e4');if(mod)R(x,X,y-.2,len,.4,'#e0a830')}
 x.fillStyle='#ffe08a';x.fillRect(X+len-.25,y-1.2,.3,.5);x.fillRect(X+len-.25,y+.7,.3,.5)}
function wagon(x,X,y,type,loaded,i){SH(x,X,y-1.5,WAG_L,WAG_W,2.5);
 if(type<2){R(x,X,y-1.5,WAG_L,WAG_W,type?'#5a4434':'#4a4d54');R(x,X+.3,y-1.2,WAG_L-.6,2.4,'#2c2e33');if(type){x.fillStyle='rgba(0,0,0,.25)';for(let q=X+1.3;q<X+WAG_L;q+=1.8)x.fillRect(q,y-1.5,.2,WAG_W)}
  if(loaded){x.fillStyle='#3a3430';x.beginPath();x.ellipse(X+WAG_L/2,y,WAG_L*.44,.95,0,0,7);x.fill();for(let k=0;k<18;k++){x.fillStyle=k%2?'#6a5e50':'#221c18';x.fillRect(X+1+hs(k+i*40)*11,y-.8+hs(k+i*40+7)*1.6,.3,.25)}}}
 else{R(x,X,y-1.5,WAG_L,WAG_W,'#8a9098');const g=x.fillStyle;R(x,X+.4,y-1.2,WAG_L-.8,2.4,'#b4bac2');R(x,X+.4,y-.15,WAG_L-.8,.3,'#e8ecf0');for(let k=0;k<3;k++){x.fillStyle='#5a5e66';x.beginPath();x.arc(X+2.4+k*4.2,y,.45,0,7);x.fill()}x.fillStyle=g}
 R(x,X+1.2,y-1.5,.4,WAG_W,'#1c1d20');R(x,X+WAG_L-1.6,y-1.5,.4,WAG_W,'#1c1d20');R(x,X+WAG_L,y-.15,.6,.3,'#222')}
function rtg(x,X,Y,span,ph,carry){x.fillStyle='rgba(0,0,0,.2)';x.fillRect(X+4,Y+5,1.1,span);x.fillRect(X+11.9,Y+5,1.1,span);
 for(let s=0;s<2;s++){const sy=s?Y+span-1.6:Y;R(x,X-.6,sy,10.2,1.6,'#2a2d33');x.fillStyle='#111';x.fillRect(X-.4,sy+.1,1,1.4);x.fillRect(X+1.1,sy+.1,1,1.4);x.fillRect(X+7.5,sy+.1,1,1.4);x.fillRect(X+9,sy+.1,1,1.4)}
 R(x,X,Y,1.1,span,'#e0a830');R(x,X+7.9,Y,1.1,span,'#e0a830');R(x,X,Y,.25,span,'#ffd070');R(x,X+7.9,Y,.25,span,'#ffd070');R(x,X,Y+2,9,1.2,'#c89020');R(x,X,Y+span-3.2,9,1.2,'#c89020');
 const ty=Y+3.4+((Math.sin(ph)+1)/2)*(span-10.5);SH(x,X+.6,ty,7.8,3.4,6);if(carry)cont(x,X+.9,ty+.5,C20,(X|0)+3,3);R(x,X+.6,ty,7.8,3.4,'#2a2d33');R(x,X+1.2,ty+.5,2,2.4,'#9fc6e4');R(x,X+.6,ty,7.8,.3,'#555a62');if(carry)R(x,X+3.4,ty+.6,4.6,2.2,'rgba(0,0,0,.25)');
 R(x,X+1.2,Y+span-6,2.4,2.2,'#2a2d33');R(x,X+1.4,Y+span-5.8,2,1.2,'#9fc6e4')}
function tractor(x,X,Y,c,ld){SH(x,X,Y,17.8,2.5,3);R(x,X,Y+.05,12.6,2.4,'#2a2d33');if(ld)cont(x,X+.2,Y+.03,C40,c,1);R(x,X+12.8,Y,4.8,2.5,'#2f7ab8');R(x,X+14.6,Y+.2,1.6,2.1,'#bfe0f6');R(x,X+12.8,Y,.3,2.5,'#1a4a70')}
function forklift(x,fx,fy,dir,load,blink){x.save();x.translate(fx+1.9,fy+.6);if(dir<0)x.scale(-1,1);x.translate(-1.9,-.6);SH(x,0,0,2.5,1.2,2.5);R(x,0,0,.8,1.2,'#b07e16');R(x,.8,0,1.7,1.2,'#f2b632');R(x,1,.15,1.2,.9,'#2a2d33');R(x,2.5,.1,.15,1,'#3a3d44');R(x,2.65,.2,1.15,.12,'#2a2d33');R(x,2.65,.88,1.15,.12,'#2a2d33');if(load)pallet(x,2.65,.1,1);if(blink)R(x,1.3,.45,.3,.3,'#ff9a2a');x.restore()}
// ---- szintjelzők (a régi oldalnézetével azonos kinézet), kattintható területek (előre lefoglalt) ----
const HP=[];for(let i=0;i<12;i++)HP.push({k:'',x:0,y:0,w:0,h:0,z:0});let hpN=0;
function hit(k,x,y,w,h,z){if(hpN>=HP.length)return;const o=HP[hpN++];o.k=k;o.x=x;o.y=y;o.w=w;o.h=h;o.z=z;DX.hits.push(o)}
const BT={s:'',b:'',v:'',m:''},BL={s:-1,b:-1,v:-1,m:-1};
function badge(x,k,cx,cy,t){let l=1,can=false;try{l=DEP.lvl(k)+1;can=DEP.gain(k)&&!!SV()&&S.cash>=DEP.pAt(k,DEP.lvl(k)+1)}catch(e){}
 if(BL[k]!==l){BL[k]=l;BT[k]='Lv '+l}const pulse=can?(Math.sin(t*5)+1)/2:0;x.font='bold 9.5px "IBM Plex Sans",system-ui,sans-serif';const tw=x.measureText(BT[k]).width+(can?12:6),bw=tw+10,bh=15;
 x.save();x.translate(cx,cy);x.fillStyle='rgba(0,0,0,.3)';rr(x,-bw/2+.8,-bh/2+1.4,bw,bh,7.5);x.fill();x.fillStyle='rgba(24,20,16,.94)';rr(x,-bw/2,-bh/2,bw,bh,7.5);x.fill();
 x.strokeStyle=can?(pulse>.5?'rgba(110,235,140,.95)':'rgba(110,235,140,.6)'):'rgba(222,178,92,.9)';x.lineWidth=1.2;x.stroke();
 x.fillStyle=can?'#8ff0a8':'#ffe3a0';x.textBaseline='middle';x.textAlign='left';x.fillText(BT[k],-bw/2+5,.5);
 if(can){x.fillStyle='#6eeb8c';const ax=bw/2-9;x.beginPath();x.moveTo(ax,-4.2-pulse);x.lineTo(ax+4,.4-pulse);x.lineTo(ax-4,.4-pulse);x.fill();x.fillRect(ax-1.2,.4-pulse,2.4,3.6)}x.restore();
 hit(k,cx-Math.max(bw/2,22),cy-Math.max(bh/2,16),Math.max(bw,44),Math.max(bh,32),2)}
function tag(x,txt,cx,cy){x.font='700 11px "JetBrains Mono",ui-monospace,monospace';const w=x.measureText(txt).width+12;x.fillStyle='rgba(20,16,12,.82)';rr(x,cx-w/2,cy-8,w,16,8);x.fill();x.strokeStyle='rgba(255,255,255,.22)';x.lineWidth=1;x.stroke();x.fillStyle='#ffe3a0';x.textAlign='center';x.textBaseline='middle';x.fillText(txt,cx,cy+.5)}
// ---- éjszakai fény (előre elkészített sprite) ----
let GLOW=null;function glowSpr(){if(GLOW||!W.document||!document.createElement)return GLOW;try{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');if(!g)return null;const q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'rgba(255,236,190,1)');q.addColorStop(.25,'rgba(255,214,140,.55)');q.addColorStop(1,'rgba(255,200,120,0)');g.fillStyle=q;g.fillRect(0,0,64,64);GLOW=c}catch(e){}return GLOW}
function glow(x,gx,gy,r,a){const s=glowSpr();if(!s||a<=0)return;x.globalAlpha=Math.min(1,a);x.drawImage(s,gx-r,gy-r,r*2,r*2);x.globalAlpha=1}
// ---- fő rajz ----
const DT={err:'',L1:null,key:[0,0,0,0,0,0,0],
 paint(dt){const cv=typeof $==='function'?$('#dpc'):(document.getElementById?document.getElementById('dpc'):null);if(!cv||!cv.getContext)return;const w=cv.clientWidth|0,h=cv.clientHeight|0;if(w<20||h<20)return;
  let d=W.Gov&&Gov.dpr?Gov.dpr(W.devicePixelRatio||1):1;try{const r0=cv.getBoundingClientRect();if(r0.width>w+1)d*=Math.min(2,r0.width/w)}catch(e){}if(cv.width!==(w*d|0)){cv.width=w*d|0;cv.height=h*d|0}
  const x=cv.getContext('2d');dt=Math.min(dt||.016,.1);const t=DG.t+=dt,job=!!DEP.job,lowq=W.Gov&&Gov.q===0;
  // a játék órája = a valós helyi idő (mint az oldalnézetben): éjjel sötétebb, kigyúlnak a fények
  const now=new Date(),hr=now.getHours()+now.getMinutes()/60,el=Math.sin((hr-6)/12*Math.PI),dk=1-Math.max(0,Math.min(1,el*3+.35));
  DG.sp+=((job?1:0)-DG.sp)*Math.min(1,dt*3.2);DG.bph+=DG.sp*dt;DG.cph=(DG.cph+dt*.07*DG.sp)%1;
  DG.fs+=(Math.min(1,DEP.stock()/Math.max(1,DEP.val('s')))-DG.fs)*Math.min(1,dt*2.5);
  const ls=lvl('s'),lb=lvl('b'),lv=lvl('v'),lm=lvl('m'),Y=layout(w,h,ls),K=Y.K;
  // mozdulatlan réteg (gyorsítótár)
  const k=DT.key;if(!DT.L1||k[0]!==w||k[1]!==h||k[2]!==d||k[3]!==ls||k[4]!==lb||k[5]!==lv||k[6]!==lm){k[0]=w;k[1]=h;k[2]=d;k[3]=ls;k[4]=lb;k[5]=lv;k[6]=lm;
   try{if(!DT.L1&&W.document&&document.createElement)DT.L1=document.createElement('canvas');if(DT.L1&&DT.L1.getContext){DT.L1.width=w*d|0;DT.L1.height=h*d|0;const g=DT.L1.getContext('2d');g.setTransform(d*K,0,0,d*K,0,0);staticLayer(g,Y,lv,lm,lb)}}catch(e){DT.err='L1: '+e.message;DT.L1=null}}
  x.setTransform(d,0,0,d,0,0);if(DT.L1)x.drawImage(DT.L1,0,0,w,h);else{x.save();x.scale(K,K);staticLayer(x,Y,lv,lm,lb);x.restore()}
  x.save();x.scale(K,K);
  // ---- csarnok: a gép (mozdonyhosszú), futódaru: a gép raktárából a szalag garatjába hordja a rakományt ----
  const hl=Y.hall,mcx=hl[0]+5+(hl[2]-8)*.5,mcy=hl[1]+hl[3]*.5;
  if(W.DM)DM.draw(x,mcx,mcy,MACH_LEN_M,t*1000,job,dk>.3,d*K);
  {const cph=DG.cph,e=q=>q*q*(3-2*q),sg=(c,a,b)=>Math.min(1,Math.max(0,(c-a)/(b-a)));let tp,fillB;
   if(cph<.26){tp=0;fillB=cph<.18?0:e(sg(cph,.18,.26))}else if(cph<.44){tp=0;fillB=1}else if(cph<.68){tp=e(sg(cph,.44,.68));fillB=1}else if(cph<.82){tp=1;fillB=cph<.76?1:1-e(sg(cph,.76,.82))}else if(cph<.9){tp=1;fillB=0}else{tp=1-e(sg(cph,.9,1));fillB=0}
   const idle=.5+.12*Math.sin(t*.35),sp=DG.sp,tpF=idle+(tp-idle)*sp,pX=mcx-MACH_LEN_M*.2,pY=mcy,dX=hl[0]+hl[2]-2.1,dY=mcy,cx=pX+(dX-pX)*tpF,cy=pY+(dY-pY)*tpF;
   SH(x,cx-1.1,hl[1]+1,2.2,hl[3]-2,3);R(x,cx-1.1,hl[1]+1,2.2,hl[3]-2,'#e0a830');x.fillStyle='#a87818';for(let q=hl[1]+1.5;q<hl[1]+hl[3]-1;q+=1.2)x.fillRect(cx-.9,q,1.8,.12);
   R(x,cx-1.5,cy-1.6,3,3.2,'#2a2d33');if(sp>.05){x.globalAlpha=Math.max(.35,sp);R(x,cx-1.1,cy-1.1,2.2,2.2,'#5a5e66');if(fillB>0){x.fillStyle='#6e5232';x.beginPath();x.arc(cx,cy,.95*fillB,0,7);x.fill()}x.globalAlpha=1}
   if(job||dk>.3){x.fillStyle=Math.sin(t*(job?6:2.4))>0?'#ff8a2a':'#5a2a14';x.fillRect(cx-.4,hl[1]+1.2,.8,.8)}}
  // ---- szállítószalag: futó bordák, kirakodáskor anyag ----
  {const b=Y.belt,ang=Math.atan2(b[3]-b[1],b[2]-b[0]),len=Math.hypot(b[2]-b[0],b[3]-b[1]),nB=lb>=3?2:1,sp=.6+lb*.15,ph=DG.bph*sp*4;
   for(let kk=0;kk<nB;kk++){x.save();x.translate(b[0],b[1]+kk*2.2);x.rotate(ang);x.fillStyle='#6a6e76';const off=ph%2;for(let q=-off;q<len;q+=2)if(q>0)x.fillRect(q,-.8,.3,BELT_W);
    if(DG.sp>.03){x.globalAlpha=Math.min(1,DG.sp*1.5);x.fillStyle='#6a5236';for(let q=ph%3.5;q<len;q+=3.5){x.beginPath();x.ellipse(q,0,.6,.4,0,0,7);x.fill()}x.globalAlpha=1}x.restore()}}
  // ---- silók: töltöttség körív a tetőn ----
  {const f=DG.fs;if(f>.005){x.strokeStyle='#e8b84a';x.lineWidth=.5;for(let i=0;i<Y.nS;i++){x.beginPath();x.arc(Y.sx[i],Y.sy[i],Y.sd/2-.6,-Math.PI/2,-Math.PI/2+f*6.2832);x.stroke()}}
   const bx=Y.sx[0]+Y.sd*.3,by=Y.sy[0]-Y.sd*.3;x.fillStyle=job?(Math.sin(t*6)>0?'#ff4a3a':'#7a1a14'):(Math.sin(t*2)>0?'#c8332a':'#5a1410');x.beginPath();x.arc(bx,by,.5,0,7);x.fill()}
  // ---- vonat: a csúszda alatt áll, jobbra indul, visszafelé érkezik ----
  let T={f:0,loaded:false,away:false,p:1};try{T=DEP.trainPhase()}catch(e){}
  const N=3+lv,LL=LOCO_M[lm],home=Y.chX+WAG_M*.5,trainL=LL+N*WAG_M,xL=home+T.f*(Y.WM-home+trainL+10),mv=T.f>0&&T.f<1,rev=T.p>=.6,wt=lv<2?0:lv<4?1:2;
  for(let i=0;i<N;i++){const X=xL-(i+1)*WAG_M;if(X>Y.WM||X+WAG_L<0)continue;wagon(x,X,Y.tr2,wt,!!T.loaded,i)}
  if(xL<Y.WM)loco(x,xL,Y.tr2,lm,LL,t,mv,rev,lowq);
  // jelzők: áll -> piros, indul -> zöld, visszatér -> sárga
  {const sc=T.f<=0&&!T.away?'#ff4a3a':(T.away&&!rev?'#5ef08a':'#ffd24a');R(x,hl[0]+hl[2]+1,Y.tr2+2.2,.5,.5,'#1a1b1f');x.fillStyle=sc;x.beginPath();x.arc(hl[0]+hl[2]+1.25,Y.tr2+2.45,.4,0,7);x.arc(Y.WM-6,Y.tr2+2.45,.4,0,7);x.fill()}
  // ---- kikötő: kapudaruk (macska mozog, néha konténerrel), vontatók a sávban, targonca ----
  const lvP=ls+lv+lb,nC=Math.min(3,1+(lvP>5)+(lvP>10)),b0=Y.blk[0],span=Y.lane-b0[1]+6;
  for(let i=0;i<nC;i++){const bb=i>=1&&Y.blk[1][3]?Y.blk[1]:b0,frac=i===2?.7:i===1&&!Y.blk[1][3]?.62:.25,X=Math.min(bb[0]+bb[2]*frac,bb[0]+bb[2]-10);if(bb[2]<20)continue;const ph=t*.25+i*2;rtg(x,X,b0[1]-4,span,ph,Math.sin(ph*.5)>0)}
  {const x1=Y.laneX1,run=x1+20,n=lvP>2?2:1;x.save();x.beginPath();x.rect(2,Y.lane-1,x1-2,6);x.clip();for(let i=0;i<n;i++){const X=((t*TT_SPEED+i*run/2)%run)-18;tractor(x,X,Y.lane+.55,i*3+2,i===0)}x.restore()}
  {const wh=Y.wh,FX=wh[0]+2,FY=wh[1]+wh[3]+2.5,s=(Math.sin(t*FL_W)+1)/2,dir=Math.cos(t*FL_W)>=0?1:-1;forklift(x,FX+9.2+s*2.6,FY+3.6,dir,dir>0,Math.sin(t*4)>0)}
  // ---- éjszaka: sötétítés + fények ----
  if(dk>.05){x.fillStyle=NIGHT[Math.round(dk*20)];x.fillRect(0,0,Y.WM,Y.HM)}
  if(dk>.25&&!lowq){const a=Math.min(1,(dk-.25)*1.6);x.globalCompositeOperation='lighter';for(let i=0;i<LAMPS_N;i++){const lp=lampAt(Y,i);glow(x,lp[0],lp[1],LAMP_R,.5*a)}
   glow(x,mcx,mcy,hl[3]*.7,.22*a);if(xL<Y.WM)glow(x,xL+LL+6,Y.tr2,LAMP_R,.5*a);const of=Y.office;if(of[2]>0)glow(x,of[0]+of[2]/2,of[1]+of[3],LAMP_R,.4*a);x.globalCompositeOperation='source-over'}
  x.restore();
  // ---- jelvények, kattintható területek (képpontban) ----
  DX.hits.length=0;hpN=0;const sb=Y.sBox,bt=Y.belt;
  hit('s',sb[0]*K,sb[1]*K,sb[2]*K,sb[3]*K,0);hit('b',Math.min(bt[0],bt[2])*K,(Math.min(bt[1],bt[3])-2)*K,Math.abs(bt[2]-bt[0])*K,(Math.abs(bt[3]-bt[1])+5)*K,0);
  if(xL<Y.WM)hit('m',xL*K,(Y.tr2-2)*K,LL*K,4*K,1);hit('v',(xL-N*WAG_M)*K,(Y.tr2-2)*K,N*WAG_M*K,4*K,0);hit('v',0,Y.port*K,w,h-Y.port*K,0);
  tag(x,L('Műhely','Workshop'),(hl[0]+hl[2]*.5)*K,(hl[1]+1.6)*K);if(Y.office[2]>0)tag(x,L('Iroda','Office'),(Y.office[0]+Y.office[2]/2)*K,(Y.office[1]-1.4)*K);
  badge(x,'s',(sb[0]+sb[2]/2)*K,(sb[1]+sb[3])*K-2,t);badge(x,'b',(bt[0]+bt[2])/2*K,((bt[1]+bt[3])/2-2.6)*K,t);
  if(xL<Y.WM)badge(x,'m',Math.min(w-26,(xL+LL/2)*K),(Y.tr2-3.8)*K,t);badge(x,'v',Math.max(26,Math.min(w-26,(xL-N*WAG_M*.5)*K)),(Y.tr2+3.8)*K,t);
 },
 LY,MACH_LEN_M,LOCO_M,layout};
W.DT=DT;
// a depó ezt a rajzot használja (a régi oldalnézeti DG.paint helyett)
DG.paint=function(dt){try{DT.paint(dt)}catch(e){DT.err=DG.err=e.message}};
})(typeof window!=='undefined'?window:globalThis);
