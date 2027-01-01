/* DrillUp – v7.89: a sütött, háromrétegű gép (terv: docs/TERV_v789_sutott_gep.md). Számok: data/machbake.js (MBKDATA), képletek: core/gfx/machbake.js (MBKC).
   A Pixi-gép (js/gfxmach.js GMACH) eddig minden képkockában a WebGL-nézetbe rajzolt, és a kivágás drawImage-dzsel került a 2D világ-pufferbe:
   ez a másolás (GPU-szinkron) volt a gép költségének szinte egésze. Itt a Pixi csak SÜT (állapotváltáskor, RenderTexture + extract), a rajz C2D:
   1. statikus test – körvonal, festett test, díszítés, kosz: egy sütött kép (kulcs: lépték-lépcső, körvonal, test-kép és szín, kosz-fok);
      a szintfény és a hőizzás (ADD) a test színezett képe 'lighter' keveréssel, a pillanatnyi erősséggel (a lüktetés folytonos);
   2. elülső: a fej – v8.23: mind a SPIN_N képkocka egyetlen lapon, a képernyő léptékére kicsinyítve (sheet), Pixi nélkül; a hőizzás külön,
      hozzáadott fényű lap (hot), a pillanatnyi erősséggel. Régen minden állás külön sült, és lépték- vagy hőfok-váltáskor elölről kezdődött
      (telefonon az első 40 mp-ben 116 sütés, 60–110 ms-os akadásokkal). Ez a régi út (bake 2) csak tartalék;
   3. lánctalp – NEM sül: láncszem-csempék a szalag pályáján (MBKC.links, a mesh UV-ja szerint) és a kerekek, a lánc szintfénye 'lighter'.
   Visszaesés (a régi GMACH.render fut): nincs Pixi / extract, ki van kapcsolva (MBKDATA.ON, localStorage du_mbk=0), csuklószög (_jph),
   a lánctalp hőizzása (szűrő), lépték-váltás közben (STABLE), vagy egy kellő sütés még hiányzik (képkockánként legfeljebb BUILD sütés).
   Zero-GC a draw()-ban: a bejegyzések, kulcsok, pufferek előre lefoglaltak; sütéskor (ritkán) foglalhat. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('machbake');
const NE=128,NK=12,MAXL=160,TAU=2*Math.PI;
const E=[];for(let i=0;i<NE;i++)E.push({cv:null,w:0,h:0,k:new Float64Array(NK),u:0,used:0,mb:0,x0:0,y0:0,s:1});
const KK=new Float64Array(NK),UU=new Float64Array(NE),US=new Uint8Array(NE),Q=new Float32Array(3),LO=new Float32Array(MAXL*3),SG=new Float32Array(3);
const cl=(v,a,b)=>v<a?a:v>b?b:v;
let RT=null;
const MBK={off:false,act:false,ls:0,sn:0,n:0,built:0,app:null,mb:0,
 st:{frames:0,fall:0,bake:0,sheet:0,hot:0,copy:0,tint:0,evict:0,fS:0,fJ:0,fH:0,fB:0},/* visszaesés oka: S lépték (tartomány / beállás), J csukló, H a lánc hőizzása, B hiányzó sütés */
 // a bekapcsolás feltételei (a sütéshez kell az extract)
 can(){const D=W.MBKDATA,G=W.GFX,GM=W.GMACH;return!!(D&&D.ON&&!MBK.off&&W.MBKC&&GM&&GM.want&&GM.want()&&G&&G.app&&G.app.renderer&&G.app.renderer.extract&&W.PIXI)},
 flush(){for(let i=0;i<NE;i++){const e=E[i];e.cv=null;e.used=0;e.mb=0;e.k.fill(NaN)}MBK.mb=0},
 // bejegyzés keresése a KK kulcsra (n0 hosszon); -1 = nincs
 find(n0){for(let i=0;i<NE;i++){const e=E[i];if(!e.used)continue;let ok=true;for(let j=0;j<n0;j++)if(e.k[j]!==KK[j]){ok=false;break}if(ok){e.u=MBK.n;return i}}return -1},
 // szabad hely mb méretnek (LRU-ürítés, az ebben a képkockában használtak maradnak)
 slot(mb){const D=W.MBKDATA;for(let g=0;g<NE;g++){let free=-1;for(let i=0;i<NE;i++)if(!E[i].used){free=i;break}
   if(free>=0&&MBK.mb+mb<=D.MAX_MB)return free;for(let i=0;i<NE;i++){UU[i]=E[i].u;US[i]=E[i].used&&E[i].u!==MBK.n?1:0}const j=W.MBKC.lru(UU,US,NE);if(j<0)return free>=0?free:-1;
   const e=E[j];MBK.mb-=e.mb;e.cv=null;e.used=0;e.mb=0;MBK.st.evict++}return -1},
 put(i,cv,w,h,x0,y0,s,n0){const e=E[i];e.cv=cv;e.w=w;e.h=h;e.x0=x0;e.y0=y0;e.s=s;e.used=1;e.u=MBK.n;e.mb=W.MBKC.mb(w,h);MBK.mb+=e.mb;for(let j=0;j<NK;j++)e.k[j]=j<n0?KK[j]:NaN;return i},
 /* sütés a Pixi-jelenetből: kind 1 = test, 2 = fej. A gyökér a sütés idejére a sütési transzformációt kapja, a többi rész rejtett; utána minden visszaáll
    (a következő prep() úgyis újra beállítja). */
 bake(kind,s,x0,y0,wM,hM,n0){const D=W.MBKDATA,C=W.MBKC,GM=W.GMACH,G=W.GFX,P=W.PIXI,w=C.side(wM,s,D),h=C.side(hM,s,D);if(!w||!h)return -1;
  const mb=C.mb(w,h),i=MBK.slot(mb);if(i<0)return -1;const R=G.app.renderer,r=GM.root,bd=GM.bd,hull=GM.hull,hd=GM.head;
  const vH=hd.visible,vT=GM.tr.visible,vM=GM.mg.visible,vJ=GM.jt.visible,vR=GM.hr.visible,hp=hull.position.y,hx=hd.position.x,br=bd.rotation,bpx=bd.position.x,bpy=bd.position.y,bvx=bd.pivot.x,bvy=bd.pivot.y;
  const L=GM.ol,vis=MBK.vis;for(let j=0;j<L.length;j++)vis[j]=L[j].visible?1:0;const vb=GM.body.visible,vt=GM.trim.visible,vd=GM.dirt.visible,va=GM.bad.visible,vg=GM.bgl.visible,da=GM.dirt.alpha;
  const H=kind===2,ha=GM.ha,haA=ha?ha.alpha:0,vha=ha?ha.visible:false,gu=GM.gf.uniforms.uAmt;let cv=null;
  try{GM.tr.visible=false;GM.mg.visible=false;GM.jt.visible=false;GM.hr.visible=false;bd.rotation=0;bd.position.set(0,0);bd.pivot.set(0,0);hull.position.set(0,0);
   for(let j=0;j<L.length;j++)L[j].visible=!H;GM.body.visible=!H;GM.trim.visible=!H;GM.bad.visible=false;GM.bgl.visible=false;
   if(H){GM.dirt.visible=false;hd.visible=true;hd.position.set(0,0);if(ha)ha.visible=false;if(hd.filters)GM.gf.uniforms.uAmt=C.uq(KK[7],D.HEAT_Q)}
   else{hd.visible=false;GM.dirt.alpha=C.uq(KK[5],D.DIRT_Q)*W.GMDATA.DIRT_MAX;GM.dirt.visible=GM.dirt.alpha>.01}
   const M=GM.M;M.a=s;M.b=0;M.c=0;M.d=s;M.tx=D.PAD_PX-x0*s;M.ty=D.PAD_PX-y0*s;r.transform.setFromMatrix(M);
   /* v8.08: ha a kép elfér a Pixi-vásznon, oda rajzol, és onnan másol egy 2D-vászonra: ez a videokártyán belül marad. A visszaolvasás (extract)
      megállítja a videokártyát – asztali gépen ez akadt minden új fej-képkockánál. A Pixi-vásznat a képkocka többi rajza úgyis újrarajzolja. */
   const V=G.view,d=W.document;if(D.COPY&&V&&w<=V.width&&h<=V.height&&d&&d.createElement){const g=MBK.blank(kind,w,h),c=g&&g.canvas;
    if(g){R.render(r,{clear:true});g.drawImage(V,0,0,w,h,0,0,w,h);cv=c;MBK.st.copy++}}
   if(!cv){if(!RT)RT=P.RenderTexture.create({width:w,height:h,resolution:1});else if(RT.width!==w||RT.height!==h)RT.resize(w,h);
   R.render(r,{renderTexture:RT,clear:true});cv=R.extract.canvas(RT)}}
  catch(e){cv=null;if(W.DBG)DBG.err='mbk: '+(e.message||e)}
  finally{GM.tr.visible=vT;GM.mg.visible=vM;GM.jt.visible=vJ;GM.hr.visible=vR;hd.visible=vH;hd.position.x=hx;hull.position.y=hp;bd.rotation=br;bd.position.set(bpx,bpy);bd.pivot.set(bvx,bvy);
   for(let j=0;j<L.length;j++)L[j].visible=!!vis[j];GM.body.visible=vb;GM.trim.visible=vt;GM.dirt.visible=vd;GM.dirt.alpha=da;GM.bad.visible=va;if(ha)ha.visible=vha;GM.bgl.visible=vg;if(ha)ha.alpha=haA;GM.gf.uniforms.uAmt=gu;
   const mm=MBK.m,M=GM.M;if(mm){M.a=mm.a;M.b=mm.b;M.c=mm.c;M.d=mm.d;M.tx=mm.e;M.ty=mm.f;r.transform.setFromMatrix(M)}}
  if(!cv||!(cv.width>0))return -1;MBK.st.bake++;MBK.built++;return MBK.put(i,cv,cv.width,cv.height,x0,y0,s,n0)},
 vis:new Uint8Array(16),
 // egy azonos méretű, a mostani képkockában nem használt régi lap vászna (a típusa k0); így váltáskor nem készül új vászon
 reuse(k0,w,h){for(let i=0;i<NE;i++){const e=E[i];if(!e.used||e.k[0]!==k0||e.u===MBK.n||!e.cv||e.w!==w||e.h!==h)continue;const c=e.cv;MBK.mb-=e.mb;e.cv=null;e.used=0;e.mb=0;return c}return null},
 blank(k0,w,h){const d=W.document;if(!d||!d.createElement)return null;let c=k0===2?null:MBK.reuse(k0,w,h);/* a fej régi állásai (2) a tárban maradnak */if(!c){c=d.createElement('canvas');c.width=w;c.height=h}const g=c.getContext&&c.getContext('2d');if(!g)return null;
  g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.clearRect(0,0,w,h);g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';return g},
 /* v8.23: a fej összes képkockája egy lapon, s léptékben; a cella oldala side(), a rács SPIN_COLS széles. A szintszíneket már a forráskép tartalmazza. -1: a régi út fut */
 sheet(s){const D=W.MBKDATA,C=W.MBKC,GD=W.GMDATA,GM=W.GMACH,t=GM.T.spinL;if(!(s>0&&s<1e4)||!D.SHEET||GD.SPIN_BLUR_A>0||!t||!t.rc||!t.src||GM.hs.tint!==0xffffff)return -1;
  KK[0]=6;KK[1]=s;KK[2]=GM.rk;KK[3]=GM.ver;KK[4]=MBK.gen;let i=MBK.find(5);if(i>=0)return i;
  const cw=C.side(GD.HEAD_W,s,D),ch=C.side(GD.HEAD_H,s,D),n=GD.SPIN_COLS,w=cw*n,h=ch*Math.ceil(GD.SPIN_N/n);if(!cw||!ch||w>D.MAX_PX||h>D.MAX_PX)return -1;
  const g=MBK.blank(6,w,h);if(!g)return -1;i=MBK.slot(C.mb(w,h));if(i<0)return -1;const p=D.PAD_PX,W0=GD.SPIN_W,H0=GD.SPIN_H;
  for(let k=0;k<GD.SPIN_N;k++){const a=k%n,b=k/n|0;g.drawImage(t.src,a*W0,b*H0,W0,H0,a*cw+p,b*ch+p,GD.HEAD_W*s,GD.HEAD_H*s)}
  MBK.st.sheet++;MBK.built++;return MBK.put(i,g.canvas,w,h,GD.HEAD_X0-p/s,GD.HEAD_Y0-p/s,s,5)},
 /* a hőizzás lapja a js/gfxmach.js FRAG képlete szerint: szín · (GLOW_BASE + (1 − GLOW_BASE) · e), e a világosság E0…E1 közti része. A küszöböt keverési módok
    adják (color-burn: levonja E0-t, color-dodge: E1-nél 1), képpontot nem olvas vissza. ib a fej lapja, col a szín */
 hot(ib,col){const GD=W.GMDATA,GM=W.GMACH,b=E[ib];KK[0]=7;KK[1]=b.s;KK[2]=GM.rk;KK[3]=GM.ver;KK[4]=MBK.gen;KK[5]=col;let i=MBK.find(6);if(i>=0)return i;
  const g=MBK.blank(7,b.w,b.h);if(!g)return -1;i=MBK.slot(b.mb);if(i<0)return -1;const w=b.w,h=b.h,e0=GD.GLOW_E0,k=(1-e0)/Math.max(GD.GLOW_E1-e0,1e-6),B=GD.GLOW_BASE;
  const f=(op,c)=>{g.globalCompositeOperation=op;g.fillStyle=c;g.fillRect(0,0,w,h)},v=q=>{q=Math.round(cl(q,0,1)*255);return'rgb('+q+','+q+','+q+')'};
  f('source-over','#000');g.drawImage(b.cv,0,0);f('saturation','#808080');f('color-burn',v(1-e0));f('color-dodge',v(1-1/k));f('multiply',v(1-B));f('lighter',v(B));f('multiply','#'+((1<<24)|col).toString(16).slice(1));
  g.globalCompositeOperation='destination-in';g.drawImage(b.cv,0,0);g.globalCompositeOperation='source-over';MBK.st.hot++;return MBK.put(i,g.canvas,w,h,b.x0,b.y0,b.s,6)},
 // a lap k. képkockája a (x0 + dx) helyre
 cell(x,e,k,dx,o){const GD=W.GMDATA,n=GD.SPIN_COLS,cw=e.w/n,ch=e.h/Math.ceil(GD.SPIN_N/n);x.drawImage(e.cv,(k%n)*cw,(k/n|0)*ch,cw,ch,e.x0+dx+o/e.s,e.y0+o/e.s,cw/e.s,ch/e.s)},
 /* színezett kép C2D-ben (a Pixi tint = szorzás): a forrás s léptékben, ráhagyással; kulcs a KK-ban (típus, s, szín, kép-verzió) */
 tint(src,wM,hM,s,col,n0){const D=W.MBKDATA,C=W.MBKC,d=W.document;if(!src||!d||!d.createElement)return -1;const w=C.side(wM,s,D),h=C.side(hM,s,D);if(!w||!h)return -1;
  const i=MBK.slot(C.mb(w,h));if(i<0)return -1;const cv=d.createElement('canvas');cv.width=w;cv.height=h;const g=cv.getContext&&cv.getContext('2d');if(!g)return -1;
  const p=D.PAD_PX,dw=wM*s,dh=hM*s;g.drawImage(src,p,p,dw,dh);
  if((col&0xffffff)!==0xffffff){g.globalCompositeOperation='multiply';g.fillStyle='#'+((1<<24)|(col&0xffffff)).toString(16).slice(1);g.fillRect(0,0,w,h);g.globalCompositeOperation='destination-in';g.drawImage(src,p,p,dw,dh);g.globalCompositeOperation='source-over'}
  MBK.st.tint++;return MBK.put(i,cv,w,h,-p/s,-p/s,s,n0)},
 // kis kép (lánc-csempe, kerék) színezve, a saját felbontásán (s = 1 képpont / képpont)
 tsm(k,col){const GM=W.GMACH,t=GM.T[k];if(!t||!t.src)return -1;KK[0]=4;KK[1]=k==='link'?1:k==='road'?2:3;KK[2]=col;KK[3]=GM.ver;KK[4]=MBK.gen;let i=MBK.find(5);if(i>=0)return i;
  const w=t.src.width|0,h=t.src.height|0;if(w<1||h<1)return -1;return MBK.tint(t.src,w,h,1,col,5)},
 gen:0,
 CH:new Int16Array(6),/* a csatorna-képek bejegyzése: [kép*3 + csatorna] */
 // a kép (1 test, 2 kúp) három csatorna-képe s léptékben; false, ha valamelyik nem készült el
 chan(src,id,wM,hM,s){if(!src)return false;/* a test- és a fejkép csatornái egyszerre a tárban (az épp használtak nem ürülnek) */const GM=W.GMACH;for(let c=0;c<3;c++){KK[0]=5;KK[1]=s;KK[2]=id*3+c;KK[3]=GM.ver;KK[4]=MBK.gen;let i=MBK.find(5);if(i<0)i=MBK.tint(src,wM,hM,s,0xff0000>>(c*8),5);if(i<0)return false;MBK.CH[(id-1)*3+c]=i}MBK.cid=id;return true},
 cid:0,
 // hozzáadott fény: col szín, a alfa; (x0, y0) a kép bal felső sarka a gép méteres rendszerében
 add(x,id,col,a,x0,y0,s){a=cl(Number.isFinite(a)?a:0,0,1);if(a<.002)return;x.globalCompositeOperation='lighter';
  for(let c=0;c<3;c++){const k=((col>>(16-c*8))&255)/255*a;if(k<.002)continue;const e=E[MBK.CH[(id-1)*3+c]];if(!e||!e.cv)continue;x.globalAlpha=k;x.drawImage(e.cv,x0+e.x0,y0+e.y0,e.w/s,e.h/s)}
  x.globalAlpha=1;x.globalCompositeOperation='source-over'},
 // mátrix: m · eltolás(tx,ty) · forgatás(cs,sn) · lépték(k)
 st2(x,m,tx,ty,cs,sn,k){x.setTransform((m.a*cs+m.c*sn)*k,(m.b*cs+m.d*sn)*k,(m.c*cs-m.a*sn)*k,(m.d*cs-m.b*sn)*k,m.a*tx+m.c*ty+m.e,m.b*tx+m.d*ty+m.f)},
 // egy sprite (kerék) C2D-ben: helye, forgása, léptéke, horgonya és színe a Pixi-sprite-ból
 spr(x,m,sp,k,dy){if(!sp.visible)return;const i=MBK.tsm(k,sp.tint);if(i<0)return;const e=E[i],t=W.GMACH.T[k].src,w=t.width|0,h=t.height|0,a=sp.rotation;
  MBK.st2(x,m,sp.position.x,sp.position.y+dy,Math.cos(a),Math.sin(a),sp.scale.x);const p=W.MBKDATA.PAD_PX;x.drawImage(e.cv,-sp.anchor.x*w-p,-sp.anchor.y*h-p,e.w,e.h)},
 /* képkockánként (index.html OUTL, a GMACH.render helyett): true = a gép test-, fej- és lánctalp-képe kirajzolva */
 draw(x,m,T,bx,by,bw,bh){MBK.n++;MBK.act=false;MBK.built=0;const GM=W.GMACH;if(!MBK.can()){MBK.st.fall++;return false}
  const D=W.MBKDATA,C=W.MBKC,GD=W.GMDATA,G=W.GFX;if(G.app!==MBK.app){MBK.app=G.app;MBK.gen++;MBK.flush()}
  if(Math.abs(W._jph||0)>1e-3){MBK.st.fall++;MBK.st.fJ++;return false}
  const sc=Math.hypot(m.a,m.b);let s=C.scq(sc,D);if(!s){MBK.sn=0;MBK.st.fall++;MBK.st.fS++;return false}
  /* hiszterézis: a lépcső határán ingadozó lépték (kamera-légzés) ne süssön újra – a régi lépcső marad, amíg legfeljebb HYST lépcsőnyire van */
  if(MBK.ls>0&&Math.abs(Math.log2(sc/MBK.ls))*D.SC_STEPS<=D.HYST)s=MBK.ls;
  const Tr=(Number.isFinite(T)?T:1.5)*8;const T8=MBK.lt>0&&Math.abs(Tr-MBK.lt)<=D.HYST*2?MBK.lt:Math.round(Tr);if(s!==MBK.ls||T8!==MBK.lt){MBK.ls=s;MBK.lt=T8;MBK.sn=0}if(++MBK.sn<D.STABLE){MBK.st.fall++;MBK.st.fS++;return false}
  if(!GM.prep(x,m,T)){MBK.st.fall++;return false}MBK.m=m;
  const o=GM.mo||MBK.E0,dep=Number.isFinite(o.dep)?o.dep:0,LF=W.TBM&&Number.isFinite(TBM.L)?TBM.L:0,q=T8/8/sc;
  // 1. test
  const bx0=GD.BODY_X0-q-.02,by0=GD.BODY_Y0-q-.02,bwM=GD.PH.body[0]/GD.PPM+2*q+.04,bhM=GD.PH.body[1]/GD.PPM+2*q+.04;
  KK[0]=1;KK[1]=s;KK[2]=T8;KK[3]=GM.ver;KK[4]=GM.body.tint;KK[5]=C.q(GM.dirt.visible?GM.dirt.alpha/GD.DIRT_MAX:0,D.DIRT_Q);KK[6]=GM.rk;KK[7]=MBK.gen;
  const sl=!!(W.JKT&&JKT.sealed());/* v8.22: zárt páncélnál a test a nyílásokon át látszik; csak a behúzott futómű rajza marad el */let ib=MBK.find(8);if(ib<0&&MBK.built<D.BUILD)ib=MBK.bake(1,s,bx0,by0,bwM,bhM,8);if(ib<0){MBK.st.fall++;MBK.st.fB++;return false}
  // 2. fej
  const SP=W.SPIN,ph=SP&&Number.isFinite(SP.ph)?SP.ph:0,bl=SP&&Number.isFinite(SP.blur)?cl(SP.blur,0,1):0,f0=GM.hs,ha=GM.ha,sh=Math.min(s,D.HEAD_SMAX),hf=GM.head.filters;
  const pc=C.phase(ph,GD.SPIN_NB,.5,GD.SPIN_N),is=MBK.sheet(sh);let ih=is,ig=-1,ga=0;
  if(is>=0){if(hf){ga=cl(GM.gf.uniforms.uAmt,0,1);ig=MBK.hot(is,((GM.gu[0]*255|0)<<16)|((GM.gu[1]*255|0)<<8)|(GM.gu[2]*255|0))}}
  else{KK[0]=2;KK[1]=sh;KK[2]=pc;KK[3]=GD.SPIN_BLUR_A>0?C.q(bl,D.BLUR_Q):0;KK[4]=f0.tint;KK[5]=0;KK[6]=0;/* a fej szintfénye nem a kulcsban: színcsatornánként rajzolódik (chan) */
  KK[7]=hf?C.q(GM.gf.uniforms.uAmt,D.HEAT_Q):-1;KK[8]=hf?((GM.gu[0]*255|0)<<16)|((GM.gu[1]*255|0)<<8)|(GM.gu[2]*255|0):-1;KK[9]=GM.ver;KK[10]=MBK.gen;KK[11]=GM.rk;
  ih=MBK.find(12);
  if(ih<0&&MBK.built<D.BUILD){/* a fej fázisa és elmosódása a sütés idejére (a prep() a pillanatnyit írta be) */GM.phase(KK[2],C.uq(KK[3],D.BLUR_Q));ih=MBK.bake(2,sh,GD.HEAD_X0-.05,GD.HEAD_Y0-.05,GD.HEAD_W+.1,GD.HEAD_H+.1,12)}}
  if(ih<0){MBK.st.fall++;MBK.st.fB++;return false}
  // a test színezett képe a hozzáadott fényhez (ha kell)
  /* a hozzáadott fények (test: szintfény, hőizzás; fej: szintfény) színcsatornánként: a kép vörös, zöld és kék csatornája külön sül (egyszer
     léptékenként), és 'lighter' keveréssel, alfa × a szín csatornája erősséggel kerül rá – így bármely szín (színjátszás, izzás) újrasütés nélkül */
  const bad=GM.bad,bgl=GM.bgl,bs=GM.T.body&&GM.T.body.src,cs0=GM.T.cone&&GM.T.cone.src,bW=GD.PH.body[0]/GD.PPM,bH=GD.PH.body[1]/GD.PPM;
  const nb=bad.visible||bgl.visible,nh=!!(ha&&ha.visible);if(nb&&!MBK.chan(bs,1,bW,bH,s)||nh&&!MBK.chan(cs0,2,GD.HEAD_W,GD.HEAD_H,sh)){MBK.st.fall++;MBK.st.fB++;return false}
  // --- rajz ---
  const p=D.PAD_PX,eb=E[ib],eh=E[ih];x.save();const sm=x.imageSmoothingEnabled;x.imageSmoothingEnabled=true;x.globalAlpha=1;x.globalCompositeOperation='source-over';
  x.setTransform(m.a,m.b,m.c,m.d,m.e,m.f);const al=W.SUSPB?SUSPB.alpha():0;if(al){const px=SUSPB.piv(),py=SUSPB.pivY();x.translate(px,py);x.rotate(al);x.translate(-px,-py)}x.translate(0,-LF);
  /* v8.21: fényképes lágyítás – a kész kép halványan, fél képponttal arrébb még egyszer (render/photo.js) */const so=W.PHO?PHO.soft():0,sp=so>0?W.PHOTODATA.SOFT_PX:0;
  {x.drawImage(eb.cv,eb.x0-p/s,eb.y0-p/s,eb.w/s,eb.h/s);if(so>0){x.globalAlpha=so;x.drawImage(eb.cv,eb.x0-(p-sp)/s,eb.y0-(p-sp)/s,eb.w/s,eb.h/s);x.globalAlpha=1}}
  if(nb){if(bad.visible)MBK.add(x,1,bad.tint,bad.alpha,GD.BODY_X0,GD.BODY_Y0,s);if(bgl.visible)MBK.add(x,1,bgl.tint,bgl.alpha,GD.BODY_X0,GD.BODY_Y0,s)}
  if(is>=0){const hx=GM.head.position.x;MBK.cell(x,eh,pc,hx,0);if(so>0){x.globalAlpha=so;MBK.cell(x,eh,pc,hx,sp);x.globalAlpha=1}
   if(ig>=0){/* v8.48: munkahőn a vörös előbb átfesti az acélt, hogy ne szürkén, hanem fémes mélyvörösen izzon */const bk=W.BITFR?ga*W.BITFD.STEEL*(1-BITFR.hot()):0;if(bk>.01){x.globalCompositeOperation='multiply';x.globalAlpha=cl(bk,0,1);MBK.cell(x,E[ig],pc,hx,0)}x.globalCompositeOperation='lighter';x.globalAlpha=ga;MBK.cell(x,E[ig],pc,hx,0);x.globalAlpha=1;x.globalCompositeOperation='source-over'}}
  else{x.drawImage(eh.cv,eh.x0-p/sh+GM.head.position.x,eh.y0-p/sh,eh.w/sh,eh.h/sh);if(so>0){x.globalAlpha=so;x.drawImage(eh.cv,eh.x0-(p-sp)/sh+GM.head.position.x,eh.y0-(p-sp)/sh,eh.w/sh,eh.h/sh);x.globalAlpha=1}}
  if(nh)MBK.add(x,2,ha.tint,ha.alpha,GD.HEAD_X0+GM.head.position.x,GD.HEAD_Y0,sh);
  x.imageSmoothingEnabled=sm;x.restore();
  // 3. futómű: akna, oszlopok, lánctalp (render/undercarriage.js)
  if(GM.uc&&!sl)MBK.under(x,m);
  GM.pp=false;GM.cur=2;MBK.act=true;MBK.st.frames++;if(W.GFXP)GFXP.pend=false;return true},
 E0:Object.freeze({}),
 /* v8.02: a futómű a kész testre; m a gép mátrixa – a sütött és a Pixi-másolós út is ezt hívja */
 um:null,uo:-1/* v8.67: csak ez a lánctalp rajzolódik (-1: mindkettő) */,under(x,m){MBK.um=m;const o=W.GMACH.mo||MBK.E0;UCR.out=W.HYD&&!(W.JTN&&JTN.baking)&&HYD.bog()>0;x.save();x.setTransform(m.a,m.b,m.c,m.d,m.e,m.f);x.globalAlpha=1;x.globalCompositeOperation='source-over';UCR.draw(x,W.TBM&&Number.isFinite(TBM.L)?TBM.L:0,Number.isFinite(o.dep)?o.dep:0,MBK.belt,m);UCR.out=false;x.restore()},
 belt(x,rise){x.save();MBK.trk(x,MBK.um,W.GMACH.mo||MBK.E0,rise);x.restore()},
 trk(x,m,o,dep){const GM=W.GMACH,GD=W.GMDATA,C=W.MBKC,trk=Number.isFinite(o.trk)?o.trk:0,r=GD.TRK_R,cy=GD.TRK_CY,h=GD.LINK_H_M/2;
  for(let u=0;u<GM.U.length;u++){const U=GM.U[u];if(!U.c.visible||MBK.uo>=0&&MBK.uo!==u)continue;const Pm=C.per(U.xr,U.xf,r),lm=C.lm(Pm,GD.LINK_M),n=C.links(LO,MAXL,Q,trk,U.xr,U.xf,r,cy,GD.TRK_SAG,GD.LINK_M,U.X,U.Z,U.n);
   /* 0 a lánc, 1 a szintfénye, 2 a hőizzása (GLW; a szín durva lépcsőkben, hogy a színezett csempe ne süljön újra) */const hg=W.GLW?GLW.A[2]:0;
   for(let pass=0;pass<3;pass++){const add=pass>0;if(pass===1&&!(U.ma&&U.ma.visible)||pass===2&&!(hg>.01))continue;const col=pass===2?GLW.hex(2)&0xe0e0e0|0x101010:add?U.ma.tint:U.me.tint,il=MBK.tsm('link',col);if(il<0)continue;const e=E[il],t=GM.T.link.src,tw=t.width|0,th=t.height|0,pp=W.MBKDATA.PAD_PX;
    if(add){x.globalCompositeOperation='lighter';x.globalAlpha=cl(pass===2?hg:U.ma.alpha,0,1)}
    /* a csempe 2% ráhagyással (a szomszédos csempék közt ne legyen hajszálrés) */const kx=lm*1.02/tw,ky=2*h/th;
    const D=W.MBKDATA,ns=D.NSUB,t0=(Number.isFinite(trk)?trk:0)%lm;
    for(let k=0;k<n;k++){const j=k*3,s0=t0+k*lm;if(C.seg(SG,0,Q,s0,lm,U.xr,U.xf,r,cy,GD.TRK_SAG,U.X,U.Z,U.n)<=D.CURV){const a=LO[j+2];MBK.st2(x,m,LO[j],LO[j+1]-dep,Math.cos(a),Math.sin(a),1);x.drawImage(e.cv,-lm*.51-pp*kx,-h-pp*ky,e.w*kx,e.h*ky);continue}
     /* íves csempe: ns szelet, mindegyik a csempe képének 1/ns része a saját húrja mentén (a mesh hajlása) */const sl=lm/ns,sw=tw/ns,kz=sl*1.06/sw;
     for(let i=0;i<ns;i++){C.seg(SG,0,Q,s0+i*sl,sl,U.xr,U.xf,r,cy,GD.TRK_SAG,U.X,U.Z,U.n);const a=SG[2];MBK.st2(x,m,SG[0],SG[1]-dep,Math.cos(a),Math.sin(a),1);x.drawImage(e.cv,pp+i*sw,0,sw,e.h,-sl*.53,-h-pp*ky,sw*kz,e.h*ky)}}
    if(add){x.globalCompositeOperation='source-over';x.globalAlpha=1}}
   for(let i=0;i<U.w.length;i++)MBK.spr(x,m,U.w[i],'road',-dep);MBK.spr(x,m,U.sk,'sprk',-dep);MBK.spr(x,m,U.id,'road',-dep)}},
 // csak teszthez / QA-hoz
 entry(i){return E[i]},size(){let n=0;for(let i=0;i<NE;i++)if(E[i].used)n++;return n},key:KK
};
MBK.lt=0;MBK.m=null;
try{MBK.off=!!(W.localStorage&&W.localStorage.getItem('du_mbk')==='0')}catch(e){}
W.MBK=MBK;
})(typeof window!=='undefined'?window:globalThis);
