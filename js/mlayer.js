/* DrillUp – v6.14: a gép három rétege (Dioráma / HD-2D, pixel-art sprite-út).
   A régi rajzsorrend és kinézet megmarad, csak a munka oszlik meg:
   1. statikus test – hajótest, lemezek, kopás, festés, réz kiegészítők; domborítás + színezés + peremfény ráégetve, gyorsítótárból;
   2. lánctalp – lánctagok, futó- és hajtókerekek, lengőkarok, rugók, futómű-lábak, csiga, tolólapok (MINDEN képkockán);
   3. elülső mozgó réteg – csuklós szakasz, pajzs + fúrófej (a löket tolja), lámpák, legénység, motortér, árboc.
   A 2–3. réteg egy pufferben készül; a domborítás, a színezés, a peremfény és a körvonal csak a mozgó részek téglalapjain fut
   (THEMEDATA.MLAY). A statikus réteg csak akkor rajzolódik újra, ha a transzformáció (nagyítás, dőlés) vagy a gép állapota
   (festés, szint, világítás, sérülés, kosz, kopás, futómű-emelés) megváltozik; a transzformáció változásakor STABLE képkockán át
   a régi, teljes út fut (kamera-közelítés közben nincs fölösleges újraépítés).
   MLAY.cur: 0 = minden (a régi sorrend), 1 = csak a statikus test, 2 = csak a mozgó részek – ezt olvassa a mach() és az alrajzolók.
   Zero-GC: a vásznak, a kulcs és a téglalapok előre lefoglaltak; képkockánként nincs új objektum. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('mlayer');
const T=()=>W.THEMEDATA&&W.THEMEDATA.MLAY;
const NK=20,KL=new Float64Array(NK),KB=new Float64Array(NK),KC=new Float64Array(NK);
const NR=64,RB=new Float32Array(NR*4),TQ=new Float64Array(4);
const M={a:1,b:0,c:0,d:1,e:0,f:0};
const CV={sx:null,ss:null,sd:null,dd:null,dm:null,cc:null,cs:null,q:null,oo:null,ff:null};
const SIL='#0b0d10';
let GX=null;function gsMk(){const g=GX.createRadialGradient(-6,2.15,.2,-6,2.15,7.5);g.addColorStop(0,'rgba(0,0,0,.55)');g.addColorStop(1,'rgba(0,0,0,0)');return g}
function cvs(k,w,h){let c=CV[k];if(!c){if(typeof document==='undefined'||!document.createElement)return null;c=CV[k]=document.createElement('canvas')}
 if(c.width<w||c.height<h||c.width>w*2+64||c.height>h*2+64){c.width=w;c.height=h}return c}
function g2(c){const g=c&&c.getContext?c.getContext('2d'):null;if(!g||!g.setTransform)return null;g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';return g}
const cl=(v,a,b)=>v<a?a:v>b?b:v;
const MLAY={dbg:null,off:false,cur:0,nO:8,tqf:1,sw:0,sh:0,o:null,c1:'',c2:'',he:0,n:0,bc1:'',bc2:'',bpt:'',stable:0,ok:false,
 st:{frames:0,hit:0,build:0,fall:0},
 /* a rétegezett út feltételei: pajzsos (TBM) gép képekből, Dioráma pixel-art út */
 use(){const t=T();return !!(t&&t.ON&&!MLAY.off&&W.TBM&&TBM.on&&TBM.on()&&W.VART&&VART.ok&&VART.ok()&&VART.ok2&&VART.ok2()&&typeof document!=='undefined')},
 /* mozgó téglalap a gép egységében -> sprite-képpont (a 4 sarok burkolója, ráhagyással, a pufferre vágva) */
 add(x0,y0,x1,y1,sw,sh,pad){if(MLAY.n>=NR)return;const a=M.a,b=M.b,c=M.c,d=M.d,e=M.e,f=M.f;
  let X=a*x0+c*y0+e,Y=b*x0+d*y0+f,mx=X,Mx=X,my=Y,My=Y;
  X=a*x1+c*y0+e;Y=b*x1+d*y0+f;if(X<mx)mx=X;if(X>Mx)Mx=X;if(Y<my)my=Y;if(Y>My)My=Y;
  X=a*x0+c*y1+e;Y=b*x0+d*y1+f;if(X<mx)mx=X;if(X>Mx)Mx=X;if(Y<my)my=Y;if(Y>My)My=Y;
  X=a*x1+c*y1+e;Y=b*x1+d*y1+f;if(X<mx)mx=X;if(X>Mx)Mx=X;if(Y<my)my=Y;if(Y>My)My=Y;
  mx=Math.floor(cl(mx-pad,0,sw));my=Math.floor(cl(my-pad,0,sh));Mx=Math.ceil(cl(Mx+pad,0,sw));My=Math.ceil(cl(My+pad,0,sh));
  if(!(Mx>mx&&My>my))return;const i=MLAY.n*4;RB[i]=mx;RB[i+1]=my;RB[i+2]=Mx;RB[i+3]=My;MLAY.n++},
 R(r,dy,dx1,sw,sh,pad){MLAY.add(r[0],r[1]+dy,r[2]+dx1,r[3]+dy,sw,sh,pad)},
 /* a mozgó részek téglalapjai az aktuális állapotból (o = a mach() beállításai a mozgó menetből) */
 rects(o,sw,sh){const t=T(),pad=t.PAD;MLAY.n=0;const LF=W.TBM?(TBM.L||0):0,st=o.stroke||0,dep=o.dep||0,gr=o.grip!=null?o.grip:1,ext=dep*.62*gr,cu=W.TBM?(TBM.cu||0):0;
  // az egész gépet érintő hatások: sérülés, szenzor és szikrái, izzó test
  let all=!!(o.glow>0);
  if(!all&&W.SP&&(SP.A||(SP.P&&SP.P.length)))all=true;
  if(!all&&W.DMG&&DMG.st&&DMG.dent){try{const D=DMG.st();if(DMG.dent()>.04||D.m>.02||D.c||(DMG.P&&DMG.P.length))all=true}catch(e){all=true}}
  if(all){MLAY.R(t.ALL,0,0,sw,sh,pad);return MLAY.n}
  MLAY.R(t.CREW,-LF,0,sw,sh,pad);MLAY.R(t.SCREW,-LF,0,sw,sh,pad);if(o.dr&&o.act)MLAY.R(t.HOPPER,-LF,0,sw,sh,pad);
  const yi=t.PLATE_IN+.17+ext+t.PLATE_OUT;MLAY.add(t.PLATE_X[0],-yi-LF,t.PLATE_X[1],-t.PLATE_IN-LF,sw,sh,pad);MLAY.add(t.PLATE_X[0],t.PLATE_IN-LF,t.PLATE_X[1],yi-LF,sw,sh,pad);
  if(LF>.01)MLAY.add(t.LEGS[0],t.LEGS[1]-LF,t.LEGS[2],t.LEGS[3],sw,sh,pad);else MLAY.R(t.TRACK,-dep,0,sw,sh,pad);
  MLAY.R(t.JOINT,-LF,st,sw,sh,pad);MLAY.add(t.FRONT[0]+st,t.FRONT[1]-LF,t.FRONT[2]+st,t.FRONT[3]-LF,sw,sh,pad);
  MLAY.add(t.ENGINE[0],t.ENGINE[1]-cu*t.ENG_RISE-LF,t.ENGINE[2],t.ENGINE[3]-LF,sw,sh,pad);
  if(cu>=.03)MLAY.R(t.MAST,-LF,0,sw,sh,pad);
  if(W.VL&&VL.P){const P=VL.P,r=t.LAMP_R;for(const k in P){const p=P[k];if(p&&p.length>1)MLAY.add(p[0]-r,p[1]-r-LF,p[0]+r,p[1]+r-LF,sw,sh,pad)}}
  const q=W.Gov?Gov.q:2;if((MLAY.he>=4&&q>=1)||(W.LVS&&LVS.anim&&typeof S!=='undefined'&&S.u&&LVS.anim(S.u.h)))MLAY.R(t.SWEEP,-LF,0,sw,sh,pad);
  return MLAY.n},
 clip(g,ox,oy,pad){g.beginPath();for(let i=0;i<MLAY.n;i++){const j=i*4;g.rect(RB[j]+ox-pad,RB[j+1]+oy-pad,RB[j+2]-RB[j]+2*pad,RB[j+3]-RB[j+1]+2*pad)}g.clip()},
 /* a statikus réteg állapot-kulcsa (a transzformáció a 0..7. helyen) */
 key(K,o){const t=T(),Sx=typeof S!=='undefined'?S:null;K[8]=Sx&&Sx.u?Sx.u.h|0:0;K[9]=MLAY.he|0;K[10]=o&&o.lit2?1:0;K[11]=Sx?Math.round(+Sx.hp||0):0;
  K[12]=Sx?Math.round(cl((+Sx.depth||0)/2500,0,1)*t.DIRT_Q):0;K[13]=W.Gov?Gov.q:2;K[14]=Math.round((W.TBM?(TBM.L||0):0)*t.LF_Q);
  K[15]=-1;/* v7.25.2: az ipari anyagréteg megszűnt */K[16]=W.THEME&&THEME.hd&&THEME.hd()?1:0;K[17]=W.HMACH?HMACH.tuck():1;/* v7.32: behúzódó kémények */K[18]=0;K[19]=0},
 same(A,B,n0,n1){for(let i=n0;i<n1;i++)if(A[i]!==B[i])return false;return true},
 ptS(){try{return W.PNT&&PNT.st?String(PNT.st().s||''):''}catch(e){return ''}},
 /* a rétegezett pixel-art út; false = a hívó (OUTLpx) a régi, teljes úton rajzol */
 /* np = a nem pixel-art út (pk=1, OUTL): vetett árnyék nélkül, 4 vagy 8 irányú körvonal a minőség szerint – mint a régi úton */
 px(x,draw,m,Tw,pk,bx,by,bw,bh,np){const t=T();if(!MLAY.use())return false;const r=1/pk;MLAY.st.frames++;
  // transzformáció a sprite-rácson, kerekítve (≤0,3 px): így nyugalomban – rezgés közben is – változatlan
  let a=m.a*r,b=m.b*r,c=m.c*r,d=m.d*r;const sc=Math.hypot(a,b);if(!(sc>1e-6)||!Number.isFinite(sc)){MLAY.st.fall++;return false}const q=sc*t.LIN_Q;
  // hiszterézis: amíg a valódi transzformáció a tűrésen belül marad, a korábbi (a gyorsítótárhoz tartozó) értéket használjuk – nincs rács-határon villódzás
  if(Math.abs(a-TQ[0])<=q&&Math.abs(b-TQ[1])<=q&&Math.abs(c-TQ[2])<=q&&Math.abs(d-TQ[3])<=q){a=TQ[0];b=TQ[1];c=TQ[2];d=TQ[3]}else{TQ[0]=a;TQ[1]=b;TQ[2]=c;TQ[3]=d}
  // a puffer mérete csak a transzformációtól függ (a helyzettől nem): a gép doboza (OUTL) + körvonal + ráhagyás
  const ex=Math.abs(a)*t.BOX[0]+Math.abs(c)*t.BOX[1],ey=Math.abs(b)*t.BOX[0]+Math.abs(d)*t.BOX[1],mg=2*(Tw*r+3),sw=Math.max(1,Math.ceil(ex+mg)),sh=Math.max(1,Math.ceil(ey+mg));const e=Math.round((m.e-bx)*r),f=Math.round((m.f-by)*r);
  if(!(Number.isFinite(e)&&Number.isFinite(f))){MLAY.st.fall++;return false}
  KC[0]=sw;KC[1]=sh;KC[2]=a;KC[3]=b;KC[4]=c;KC[5]=d;const nO=np&&W.Gov&&Gov.q<2?4:8,tqf=np?(nO===8?Tw:Tw*1.15):Math.max(1,Math.round(Tw*r));
  KC[6]=pk+(np?100:0);KC[7]=Math.round(tqf*100)+nO*1e4;
  if(!MLAY.same(KC,KL,0,8)){if(MLAY.dbg)for(let i=0;i<8;i++)if(KC[i]!==KL[i])MLAY.dbg[i]=(MLAY.dbg[i]||0)+1;for(let i=0;i<8;i++)KL[i]=KC[i];MLAY.stable=0;MLAY.st.fall++;return false}
  if(++MLAY.stable<t.STABLE){MLAY.st.fall++;return false}
  M.a=a;M.b=b;M.c=c;M.d=d;M.e=e;M.f=f;
  const HM=W.HMACH&&HMACH.on()?HMACH:null,CA=W.THEMEDATA&&THEMEDATA.CAST,cast=!np&&!!(CA&&CA.A>0),ssc=Math.hypot(m.a,m.b);
  const ox=cast?Math.round(CA.DX*ssc*r):0,oy=cast?Math.round(CA.DY*ssc*r):0,fx=ox<0?-ox:0,fy=oy<0?-oy:0,fw=sw+Math.abs(ox),fh=sh+Math.abs(oy),tq=Math.ceil(tqf);MLAY.nO=nO;MLAY.tqf=tqf;
  const dd=cvs('dd',sw,sh),dm=cvs('dm',sw,sh),cc=cvs('cc',sw,sh),cs=cvs('cs',sw,sh),qq=cvs('q',sw,sh),sx=cvs('sx',sw,sh),ss=cvs('ss',sw,sh),sd=cvs('sd',fw,fh),oo=cvs('oo',fw,fh),ff=cvs('ff',fw,fh);
  if(!dd||!dm||!cc||!cs||!qq||!sx||!ss||!sd||!oo||!ff){MLAY.st.fall++;return false}
  // 2–3. réteg: lánctalp + elülső mozgó részek (a régi sorrendben, egy pufferben)
  const D=g2(dd);if(!D){MLAY.st.fall++;return false}D.clearRect(0,0,sw,sh);D.setTransform(a,b,c,d,e,f);
  MLAY.o=null;MLAY.cur=2;if(W.HEADFX)HEADFX.begin(HM);try{draw(D)}finally{MLAY.cur=0}const o=MLAY.o;if(!o){MLAY.st.fall++;MLAY.stable=0;return false}
  // a réz kiegészítők a régi sorrendben a gép után jönnek: a mozgó részekre is ráfednek (csak a meglévő képpontokra)
  if(HM){D.save();D.globalCompositeOperation='source-atop';HM.props(D);D.restore()}
  // 1. réteg: a statikus test – csak állapot- vagy méretváltozáskor
  MLAY.key(KC,o);const pt=MLAY.ptS();
  if(MLAY.dbg)for(let i=8;i<NK;i++)if(KC[i]!==KB[i])MLAY.dbg[i]=(MLAY.dbg[i]||0)+1;
  if(!MLAY.ok||!MLAY.same(KC,KB,0,NK)||MLAY.bc1!==MLAY.c1||MLAY.bc2!==MLAY.c2||MLAY.bpt!==pt){
   if(!MLAY.build(draw,sw,sh,fw,fh,fx,fy,tq,HM)){MLAY.ok=false;MLAY.st.fall++;return false}
   for(let i=0;i<NK;i++)KB[i]=KC[i];MLAY.bc1=MLAY.c1;MLAY.bc2=MLAY.c2;MLAY.bpt=pt;MLAY.ok=true;MLAY.st.build++}else MLAY.st.hit++;
  MLAY.sw=sw;MLAY.sh=sh;MLAY.rects(o,sw,sh);
  // a mozgó réteg utófeldolgozása csak a téglalapjain: alfa-maszk, domborítás, színezés (peremfény nélkül)
  const DM=g2(dm),CC=g2(cc),CS=g2(cs),Q=g2(qq),OO=g2(oo),F=g2(ff);D.setTransform(1,0,0,1,0,0);
  DM.clearRect(0,0,sw,sh);DM.save();MLAY.clip(DM,0,0,0);DM.drawImage(dd,0,0,sw,sh,0,0,sw,sh);DM.restore();
  D.save();MLAY.clip(D,0,0,0);if(typeof DOME==='function')DOME(D,M,0,0);if(HM)HM.grade(D,sw,sh,M,dm,true);/* v6.15 F: a pajzs anyaga és a forgó fej a színezés után */if(W.HEADFX)HEADFX.post(D,M);D.restore();
  // összerakás: statikus test + mozgó réteg; sziluett = statikus sziluett + a mozgó réteg alfája
  CC.clearRect(0,0,sw,sh);CC.drawImage(sx,0,0,sw,sh,0,0,sw,sh);CC.save();MLAY.clip(CC,0,0,0);CC.drawImage(dd,0,0,sw,sh,0,0,sw,sh);CC.restore();
  CS.clearRect(0,0,sw,sh);CS.drawImage(ss,0,0,sw,sh,0,0,sw,sh);CS.save();MLAY.clip(CS,0,0,0);CS.drawImage(dm,0,0,sw,sh,0,0,sw,sh);CS.globalCompositeOperation='source-in';CS.fillStyle=SIL;CS.fillRect(0,0,sw,sh);CS.restore();
  // peremfény a mozgó részek felső élén – a teljes sziluetthez mérve (belső él nem kap fényt)
  const hd=HM&&W.THEMEDATA&&THEMEDATA.HMACH;
  if(hd&&hd.RIM_A>0){const o2=Math.max(1,Math.round(ssc*r*hd.RIM_M)),ln=Math.hypot(c,d)||1,ux=c/ln,uy=d/ln;
   Q.clearRect(0,0,sw,sh);Q.save();MLAY.clip(Q,0,0,0);Q.drawImage(dm,0,0,sw,sh,0,0,sw,sh);Q.globalCompositeOperation='source-in';Q.fillStyle=hd.RIM;Q.fillRect(0,0,sw,sh);
   Q.globalCompositeOperation='destination-out';Q.drawImage(cs,0,0,sw,sh,Math.round(ux*o2),Math.round(uy*o2),sw,sh);Q.restore();
   CC.save();MLAY.clip(CC,0,0,0);CC.globalCompositeOperation='lighter';CC.globalAlpha=hd.RIM_A;CC.drawImage(qq,0,0,sw,sh,0,0,sw,sh);CC.restore()}
  if(HM&&W.HMUD)HMUD.paint(CC);
  // talajárnyék (csak vízszintes gépnél, a felszínen) – mint a teljes úton
  if(Math.abs(m.b)<Math.abs(m.a)*.08&&typeof S!=='undefined'&&S.depth<1&&typeof grad==='function'){x.save();x.setTransform(m.a,m.b,m.c,m.d,m.e,m.f);GX=x;x.fillStyle=grad(x,'mlGs',gsMk);x.save();x.translate(-6,2.15);x.scale(1,.12);x.beginPath();x.arc(0,0,7.5,0,7);x.restore();x.fill();x.restore()}
  // körvonal: a statikus rész körvonala kész; a mozgó részek körül (téglalap + körvonal-vastagság) újra a teljes sziluettből
  OO.clearRect(0,0,fw,fh);OO.drawImage(sd,0,0,fw,fh,0,0,fw,fh);OO.save();MLAY.clip(OO,fx,fy,tq+1);OO.clearRect(0,0,fw,fh);
  for(let k=0;k<nO;k++){const an=nO===8?k*Math.PI/4:k*Math.PI/2+Math.PI/4;OO.drawImage(cs,0,0,sw,sh,fx+Math.round(Math.cos(an)*tqf),fy+Math.round(Math.sin(an)*tqf),sw,sh)}OO.restore();
  F.clearRect(0,0,fw,fh);if(cast){F.globalAlpha=CA.A;F.drawImage(cs,0,0,sw,sh,fx+ox,fy+oy,sw,sh);F.globalAlpha=1}F.drawImage(oo,0,0,fw,fh,0,0,fw,fh);F.drawImage(cc,0,0,sw,sh,fx,fy,sw,sh);
  x.save();x.setTransform(1,0,0,1,0,0);if(W.SUSPB)SUSPB.rotS(x,m);/* v6.15 A: bólintás */const sm=x.imageSmoothingEnabled;x.imageSmoothingEnabled=false;x.drawImage(ff,0,0,fw,fh,bx-fx*pk,by-fy*pk,fw*pk,fh*pk);x.imageSmoothingEnabled=sm;x.restore();
  if(HM)HM.post(x,W.SUSPB?SUSPB.mrot(m):m,HM.ts,HM.lit);
  if(typeof OLP!=='undefined'){OLP.ox=ox;OLP.oy=oy;OLP.fx=fx;OLP.fy=fy;OLP.fw=fw;OLP.fh=fh}
  return true},
 /* a statikus test újraépítése: rajz -> réz kiegészítők -> sziluett -> domborítás -> színezés (peremfénnyel) -> körvonal */
 build(draw,sw,sh,fw,fh,fx,fy,tq,HM){const sx=CV.sx,ss=CV.ss,sd=CV.sd,X=g2(sx),Sg=g2(ss),Dg=g2(sd);if(!X||!Sg||!Dg)return false;
  X.clearRect(0,0,sw,sh);X.setTransform(M.a,M.b,M.c,M.d,M.e,M.f);MLAY.cur=1;try{draw(X)}finally{MLAY.cur=0}
  if(HM)HM.props(X);X.setTransform(1,0,0,1,0,0);
  Sg.clearRect(0,0,sw,sh);Sg.drawImage(sx,0,0,sw,sh,0,0,sw,sh);Sg.globalCompositeOperation='source-in';Sg.fillStyle=SIL;Sg.fillRect(0,0,sw,sh);Sg.globalCompositeOperation='source-over';
  if(typeof DOME==='function')DOME(X,M,0,0);if(HM)HM.grade(X,sw,sh,M,ss);/* v6.15 F: anyagkontraszt a statikus rétegben */if(W.MATFX)MATFX.hull(X,M);
  const nO=MLAY.nO,tqf=MLAY.tqf;Dg.clearRect(0,0,fw,fh);for(let k=0;k<nO;k++){const an=nO===8?k*Math.PI/4:k*Math.PI/2+Math.PI/4;Dg.drawImage(ss,0,0,sw,sh,fx+Math.round(Math.cos(an)*tqf),fy+Math.round(Math.sin(an)*tqf),sw,sh)}
  return true},
 reset(){MLAY.ok=false;MLAY.stable=0;KL.fill(NaN);KB.fill(NaN);TQ.fill(NaN)},
 rect(i){const j=i*4;return[RB[j],RB[j+1],RB[j+2],RB[j+3]]},/* csak teszthez / QA-hoz */
 cv:CV
};
MLAY.reset();
W.MLAY=MLAY;
})(typeof window!=='undefined'?window:globalThis);
