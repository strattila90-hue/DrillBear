/* Drill Up – a fúrógép PixiJS rétege (5. lépés). Hibrid: a Pixi rajzolja a gép testét (páncélszint szerint színezve), a sárgaréz /
   veszélycsíkos díszítést (saját színnel), a koszt (szorzó keverés, átlátszatlanság = HMUD.v), a lánctalpat (a láncszem-csempe UV-görgetése
   a lánc ívhossza mentén, a görgők a SUSP rugóútján) és a forgó fejet (head_spin.webp képkockái a SPIN.ph szerint, nagy fordulaton a head_cone.png átlagkép elmosódása, a vágóél hőmérséklete szerinti izzás-shader). A C2D a gép többi részét (legénység, lámpák, árboc, kazán, lábak,
   tolólapok, sérülés, festés, jelvények) változatlanul rajzolja fölé: OUTL -> GMACH.on alatt a mach() kihagyja a testet, a pajzsot, a lánctalpat és a fejet.
   Csak akkor kapcsol be, ha mind a 9 végleges kép betöltődött (addig a gép a régi Canvas2D rajz); a helyettesítők csak a QA-hoz (GMACH.force).
   A gép rendszere: a gyökér transzformációja az OUTL mátrixa (m, gépi méter -> a világ-puffer képpontja); a test a SUSP bólintásával forog
   (SUSPB.alpha a piv/pivY körül), a lánctalp nem. Képkockánként nincs foglalás: minden objektum, puffer és szín egyszer készül. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('gfxmach');
const D=W.GMDATA;
const TAU=2*Math.PI,cl=(v,a,b)=>v<a?a:v>b?b:v,KEYS=Object.keys(D.FILES),NK=KEYS.length;
const FRAG='precision highp float;varying vec2 vTextureCoord;uniform sampler2D uSampler;uniform vec3 uCol;uniform float uAmt;uniform vec3 uE;'+
 'void main(){vec4 c=texture2D(uSampler,vTextureCoord);float a=max(c.a,1e-4);float l=dot(c.rgb/a,vec3(.299,.587,.114));'+
 'float e=smoothstep(uE.x,uE.y,l);c.rgb+=uCol*(uAmt*mix(uE.z,1.,e)*c.a);gl_FragColor=c;}';
const E0=Object.freeze({});// üres mach()-paraméter (nincs képkockánkénti foglalás)
const UN=4;// forgóvázak legfeljebb
const GMACH={T:{},ver:0,drew:false,top:null,real:0,loading:0,force:false,on:false,mo:null,app:null,P:null,root:null,act:false,st:{frames:0,ms:0,parts:0},
 // procedurális helyettesítők (szürke, a végleges képek méretében és szerepében)
 canvas(k){const d=W.document;if(!d||!d.createElement)return null;const sz=D.PH[k],w=sz[0],h=sz[1],c=d.createElement('canvas');c.width=w;c.height=h;
  const g=c.getContext&&c.getContext('2d');if(!g)return c;const s=64/D.PPM;
  if(k==='body'){g.fillStyle='#9a9ea6';g.fillRect(70*s,22*s,480*s,230*s);g.fillRect(625*s,22*s,225*s,240*s);g.fillStyle='#6a6e76';for(let i=0;i<3;i++)g.fillRect((350+i*68)*s,50*s,60*s,50*s)}
  else if(k==='trim'){g.fillStyle='#d6a93a';g.fillRect(145*s,22*s,8*s,230*s);g.fillRect(330*s,22*s,8*s,230*s);g.fillStyle='#f5c400';g.fillRect(555*s,22*s,14*s,230*s);g.fillRect(632*s,22*s,14*s,230*s)}
  else if(k==='dirt'){g.fillStyle='#8a8278';g.globalAlpha=.6;g.fillRect(70*s,200*s,780*s,60*s)}
  else if(k==='link'){g.fillStyle='#70747a';g.fillRect(2,22,28,20);g.fillRect(34,22,28,20);g.fillStyle='#3a3c40';g.fillRect(28,26,8,12)}
  else if(k==='road'||k==='sprk'){const r=k==='road'?D.ROAD_R_PX:D.SPRK_R_PX,cx=w/2,cy=h/2;g.fillStyle='#8a8e96';g.beginPath();g.arc(cx,cy,r,0,TAU);g.fill();g.fillStyle='#4a4d52';g.fillRect(cx-2,cy-r,4,2*r);g.beginPath();g.arc(cx,cy,r*.3,0,TAU);g.fill()}
  else if(k==='cone'){g.fillStyle='#fff';g.beginPath();g.moveTo(0,8);g.lineTo(w,h/2);g.lineTo(0,h-8);g.fill()}
  else if(k==='flute'){g.fillStyle='#55585e';g.fillRect(0,0,w,h);g.strokeStyle='#e8ecf0';g.lineWidth=6;for(let i=-1;i<5;i++){g.beginPath();g.moveTo(i*32,0);g.lineTo(i*32+24,h);g.stroke()}}
  return c},
 mk(P,src,rep){const t=P.Texture.from(src);if(rep&&t.baseTexture&&P.WRAP_MODES)t.baseTexture.wrapMode=P.WRAP_MODES.REPEAT;return t},
 init(P){GMACH.P=P;for(let i=0;i<NK;i++){const k=KEYS[i];if(GMACH.T[k])continue;const c=GMACH.canvas(k);GMACH.T[k]={tex:c?GMACH.mk(P,c,!!D.REPEAT[k]):P.Texture.WHITE,real:false,src:c}}return GMACH},
 // a 9 végleges kép betöltése (egyszer); hiányzó fájlnál a gép a Canvas2D rajz marad
 load(){const P=GMACH.P;if(!P||typeof W.Image!=='function'||GMACH.loading||GMACH.real)return 0;let n=0;
  for(let i=0;i<NK;i++){const k=KEYS[i],im=new W.Image();n++;GMACH.loading++;
   im.onload=()=>{GMACH.loading--;try{const e=GMACH.T[k];if(e.real)return;e.tex=GMACH.mk(P,im,!!D.REPEAT[k]);e.src=im;e.real=true;GMACH.real++;GMACH.ver++;GMACH.clipTrim()}catch(err){}};
   im.onerror=()=>{GMACH.loading--};im.src=D.DIR+D.FILES[k]}return n},
 /* v7.16: a díszítés (rézcsövek, sínek, konzolok) csak a festett test sziluettjén belül látszik – a csuklós szakasz keskenyebb
    derekán, a vágófej fölött és alul eddig kilógott a testből. Egyszer, betöltéskor: díszítés × a test alfája (destination-in). */
 clipTrim(){const b=GMACH.T.body,t=GMACH.T.trim,d=W.document;if(!b||!t||!b.real||!t.real||t.clip||!GMACH.P||!d||!d.createElement)return false;
  const w=t.src.width|0,h=t.src.height|0;if(w<2||h<2)return false;const c=d.createElement('canvas');c.width=w;c.height=h;const g=c.getContext&&c.getContext('2d');if(!g)return false;
  g.drawImage(t.src,0,0);g.globalCompositeOperation='destination-in';g.drawImage(b.src,0,0,w,h);g.globalCompositeOperation='source-over';
  t.tex=GMACH.mk(GMACH.P,c,false);t.src=c;t.clip=true;GMACH.ver++;return true},
 ready(){return GMACH.real>=NK},
 // a képek a Dioráma TBM-gépet ábrázolják (VART második készlet + TBM forma)
 form(){return!!(W.VART&&VART.ok&&VART.ok()&&VART.ok2&&VART.ok2()&&W.TBM&&TBM.on&&TBM.on())},
 want(){const G=W.GFX;return!!(G&&G.state==='run'&&G.present==='composite'&&G.app&&W.PIXI&&(GMACH.force||GMACH.ready())&&GMACH.form())},
 spr(k,ax,ay){const s=new GMACH.P.Sprite(GMACH.T[k].tex);s.anchor.set(ax,ay);s.gk=k;return s},
 /* v7.25.1: szintszín – a festett test (páncélszint) és a fej hornyainak (fúrófej-szint) képe a szint anyagszínére festve ('color' keverés:
    a festés világossága és részletei maradnak, az árnyalat a szinté). Csak szintváltáskor / képbetöltéskor sül újra, képkockánként nincs költsége. */
 recol(k,dst,j,css,rep){const P=GMACH.P,e=GMACH.T[k],d=W.document,C=W.LVCOL;if(!P||!e||!e.src||!d||!d.createElement||!css)return false;const sw=e.src.width|0,sh=e.src.height|0;if(sw<2||sh<2)return false;
  if(!GMACH.rc)GMACH.rc=[d.createElement('canvas'),d.createElement('canvas'),d.createElement('canvas'),d.createElement('canvas')];const c=GMACH.rc[j];c.width=sw;c.height=sh;const g=c.getContext&&c.getContext('2d');if(!g)return false;
  g.globalCompositeOperation='source-over';g.globalAlpha=1;g.clearRect(0,0,sw,sh);g.drawImage(e.src,0,0);g.globalCompositeOperation='color';g.globalAlpha=C&&Number.isFinite(C.RECOL_A)?C.RECOL_A:.7;g.fillStyle=css;g.fillRect(0,0,sw,sh);
  g.globalAlpha=1;g.globalCompositeOperation='destination-in';g.drawImage(e.src,0,0);g.globalCompositeOperation='source-over';
  const t=GMACH.T[dst];if(t&&t.rc&&t.tex&&t.tex.baseTexture)t.tex.baseTexture.update();else GMACH.T[dst]={tex:GMACH.mk(P,c,rep),src:c,rc:true};return true},
 // a szint- és képállapot kulcsa; változáskor újrafest, és a két sprite-csoport textúráját közvetlenül cseréli
 lvTex(){const LV=W.LVT;if(!LV)return;const K=W.MSK,sb=!!K&&K.ready(0,LV.lv[1]),sh=!!K&&K.ready(1,LV.lv[0]);if(K&&(GMACH.sb&&!sb&&K.wait(0,LV.lv[1])||GMACH.sh&&!sh&&K.wait(1,LV.lv[0])))return;/* az új szint képe töltődik: addig az előzőé marad, fölösleges átszínezés nélkül */
  /* v8.71: a festett gép (render/paintbody.js) maga rajzolja a testet; ha nem tud futni, a régi, átszínezett test marad, mert a festett kép mérete más */const pb=sb&&!!W.PBD&&PBD.on(),im=sb&&!pb?K.img('b',LV.lv[1]):null,own=!!im&&im.width===D.PH.body[0];
  const kk=(LV.lv[1]&15)|((LV.lv[0]&15)<<4)|((GMACH.real&15)<<8)|(sb?4096:0)|(sh?8192:0)|(pb?16384:0);if(kk===GMACH.rk)return;GMACH.rk=kk;
  /* v8.03: ha a szint anyagképe megvan (render/machskin.js), az kerül a gépre; különben a régi átszínezés */GMACH.sb=pb||own;GMACH.sh=sh;const hf=LV.lv[0],hh=LV.lv[1];
  if(!pb&&!(own&&GMACH.skin('bodyL',0,im,false)))GMACH.recol('body','bodyL',0,LV.fill('h',hh),false);if(GMACH.body&&GMACH.T.bodyL)GMACH.body.texture=GMACH.T.bodyL.tex;
  if(!(sh&&GMACH.skin('fluteL',1,K.img('f',hf),true)))GMACH.recol('flute','fluteL',1,LV.fill('f',hf),true);if(!(sh&&GMACH.skin('spinL',2,K.img('h',hf),false)))GMACH.recol('spin','spinL',2,LV.fill('f',hf),false);
  GMACH.sh=sh&&GMACH.skin('coneL',3,K.img('c',hf),false);if(GMACH.hm){GMACH.hm.texture=GMACH.sh?GMACH.T.coneL.tex:GMACH.T.cone.tex;GMACH.hm.width=D.HEAD_W;GMACH.hm.height=D.HEAD_H}GMACH.frames()},
 sb:false,sh:false,
 // v8.03: a szint anyagképe a recol() vásznára (ugyanaz a textúra frissül, nem gyűlnek a videokártyán a régi szintek)
 skin(dst,j,im,rep){const d=W.document;if(!im||!d||!GMACH.P)return false;const w=im.width|0,h=im.height|0;if(w<2||h<2)return false;if(!GMACH.rc)GMACH.rc=[d.createElement('canvas'),d.createElement('canvas'),d.createElement('canvas'),d.createElement('canvas')];
  const c=GMACH.rc[j],t=GMACH.T[dst];if(c.width!==w||c.height!==h){c.width=w;c.height=h}const g=c.getContext&&c.getContext('2d');if(!g)return false;g.globalAlpha=1;g.globalCompositeOperation='source-over';g.clearRect(0,0,w,h);g.drawImage(W.MSK&&MSK.px?MSK.px(im):im,0,0);
  if(t&&t.rc&&t.tex&&t.tex.baseTexture)t.tex.baseTexture.update();else GMACH.T[dst]={tex:GMACH.mk(GMACH.P,c,rep),src:c,rc:true};return true},
 // a fej képkockái (résztextúrák a szintszínű lapból); csak képbetöltéskor és szintváltáskor készül
 frames(){const P=GMACH.P,e=GMACH.T.spinL&&GMACH.T.spinL.tex?GMACH.T.spinL:GMACH.T.spin;if(!P||!e||!e.tex||!GMACH.hs||!P.Rectangle)return;const b=e.tex.baseTexture;if(b===GMACH.frb)return;GMACH.frb=b;const w=D.SPIN_W,h=D.SPIN_H;
  for(let i=0;i<D.SPIN_N;i++)GMACH.fr[i]=new P.Texture(b,new P.Rectangle(i%D.SPIN_COLS*w,(i/D.SPIN_COLS|0)*h,w,h));GMACH.hs.texture=GMACH.fr[0];GMACH.hs.width=D.HEAD_W;GMACH.hs.height=D.HEAD_H},
 // felépítés (egyszer, illetve új Pixi-alkalmazásnál): a lánc-pont puffere és a jelenet
 boot(P){GMACH.Q=new Float32Array(3);return GMACH.build(P)},
 build(P){const G=W.GFX;GMACH.init(P);GMACH.app=G.app;GMACH.load();GMACH.rk=-1;for(const[a,b]of[['body','bodyL'],['flute','fluteL'],['spin','spinL']])if(!GMACH.T[b])GMACH.T[b]={tex:GMACH.T[a].tex,src:null,rc:false};const C=P.Container,k=1/D.PPM;
  const root=new C(),bd=new C(),hull=new C(),tr=new C(),ti=new C();GMACH.root=root;GMACH.bd=bd;GMACH.hull=hull;GMACH.tr=tr;GMACH.ti=ti;GMACH.sp=[];
  const reg=s=>{GMACH.sp.push(s);return s};
  // test: körvonal (sötét, eltolt másolatok) -> test (színezve) -> díszítés -> kosz (szorzó)
  GMACH.ol=[];for(let i=0;i<D.OUTL_DIRS*2;i++){const s=reg(GMACH.spr(i<D.OUTL_DIRS?'body':'trim',0,0));s.tint=D.OUTL_TINT;s.scale.set(k);hull.addChild(s);GMACH.ol.push(s)}
  GMACH.body=reg(GMACH.spr('bodyL',0,0));GMACH.trim=reg(GMACH.spr('trim',0,0));GMACH.dirt=reg(GMACH.spr('dirt',0,0));GMACH.dirt.blendMode=P.BLEND_MODES.MULTIPLY;
  /* v7.25.1: szintfény (LVT.add) és hőizzás (GLW) – a test képe ADD keveréssel, láthatatlan, ha nincs rá szükség */
  GMACH.bad=reg(GMACH.spr('body',0,0));GMACH.bgl=reg(GMACH.spr('body',0,0));GMACH.bad.blendMode=P.BLEND_MODES.ADD;GMACH.bgl.blendMode=P.BLEND_MODES.ADD;GMACH.bad.visible=GMACH.bgl.visible=false;
  for(const s of[GMACH.body,GMACH.trim,GMACH.dirt,GMACH.bad,GMACH.bgl]){s.scale.set(k);s.position.set(D.BODY_X0,D.BODY_Y0);hull.addChild(s)}
  /* v8.02: a fej előre sütött, térben megvilágított képkockái (tools/head3d.py: domború kúp, pengék, vídiafogak, fogaskoszorú, védőlemez); hs a pillanatnyi
     kocka, hm a kockák átlaga: nagy fordulaton ez a valódi elmosódás */
  const hd=new C();GMACH.head=hd;const hs=new P.Sprite(P.Texture.WHITE),hm=reg(GMACH.spr('cone',0,0));for(const s of[hs,hm]){s.position.set(D.HEAD_X0,D.HEAD_Y0);s.width=D.HEAD_W;s.height=D.HEAD_H;hd.addChild(s)}GMACH.hs=hs;GMACH.hm=hm;GMACH.fr=[];GMACH.frb=null;
  /* v7.25.1: a fej szintfénye (ADD) */const ha=reg(GMACH.spr('cone',0,0));ha.position.set(D.HEAD_X0,D.HEAD_Y0);ha.width=D.HEAD_W;ha.height=D.HEAD_H;ha.blendMode=P.BLEND_MODES.ADD;ha.visible=false;hd.addChild(ha);GMACH.ha=ha;GMACH.frames();hull.addChild(hd);
  GMACH.gu=new Float32Array(3);GMACH.ge=new Float32Array([D.GLOW_E0,D.GLOW_E1,D.GLOW_BASE]);
  GMACH.gf=new P.Filter(undefined,FRAG,{uCol:GMACH.gu,uAmt:0,uE:GMACH.ge});GMACH.gfa=[GMACH.gf];
  /* v7.25.1: a lánctalp hőizzása (saját egyenruha-tömb) */GMACH.tu=new Float32Array(3);GMACH.tf=new P.Filter(undefined,FRAG,{uCol:GMACH.tu,uAmt:0,uE:GMACH.ge});GMACH.tfa=[GMACH.tf];
  /* v7.27: csuklós gép – a hátsó rész a test képének iker-sprite-jai (a csukló mögötti része, maszkkal), a csukló körül forog; a csukló
     helyén sötét harmonika-gyűrű. Egyenesben (csuklószög 0) a maszkok lekerülnek, az iker rejtett: a kép a régi */
  {const LFJ=W.ARTDATA?ARTDATA.LF_M:7,hr=new C(),jt=new P.Graphics(),mf=new P.Graphics(),mr=new P.Graphics();GMACH.hr=hr;GMACH.jt=jt;GMACH.mf=mf;GMACH.mr=mr;GMACH.LFJ=LFJ;GMACH.tw=[];
   for(const src of GMACH.ol.concat([GMACH.body,GMACH.trim,GMACH.dirt,GMACH.bad,GMACH.bgl])){const t=new P.Sprite(src.texture);t.anchor.copyFrom(src.anchor);t.blendMode=src.blendMode;t.scale.copyFrom(src.scale);t.position.copyFrom(src.position);t.tint=src.tint;hr.addChild(t);GMACH.tw.push(src,t)}
   mf.beginFill(0xffffff);mf.drawRect(-LFJ,-6,12,12);mf.endFill();hull.addChild(mf);mr.beginFill(0xffffff);mr.drawRect(-30,-6,30-LFJ,12);mr.endFill();hr.addChild(mr);
   jt.beginFill(0x15110e);jt.drawCircle(0,0,2.05);jt.endFill();jt.lineStyle(.12,0x5a3d24);for(let r=.7;r<2;r+=.42)jt.drawCircle(0,0,r);jt.beginFill(0xb07a42);jt.drawCircle(0,0,.32);jt.endFill();
   mf.visible=mr.visible=false;hr.visible=false;jt.visible=false;bd.addChild(jt)}
  bd.addChild(hull);bd.addChild(GMACH.hr);
  // lánctalp: forgóvázanként egy zárt szalag-háló (láncszem-csempe), futógörgők, hajtókerék, vezetőkerék
  const M=D.TRK_SEG,NV=(M+1)*2;GMACH.U=[];
  for(let u=0;u<UN;u++){const v=new Float32Array(NV*2),uv=new Float32Array(NV*2),ix=new Uint16Array(M*6);
   for(let i=0;i<M;i++){const a=i*2,o=i*6;ix[o]=a;ix[o+1]=a+1;ix[o+2]=a+2;ix[o+3]=a+1;ix[o+4]=a+3;ix[o+5]=a+2}
   const me=new P.SimpleMesh(GMACH.T.link.tex,v,uv,ix,P.DRAW_MODES.TRIANGLES);me.autoUpdate=false;me.gk='link';me.tint=D.LINK_TINT;reg(me);
   const U={me,v,uv,vb:me.geometry.getBuffer('aVertexPosition'),ub:me.geometry.getBuffer('aTextureCoord'),w:[],sk:null,id:null,c:new C(),X:new Float32Array(10),Z:new Float32Array(10),n:0,xr:0,xf:0};/* v7.89: a futómű-pontok forgóvázanként (a sütött út láncához) */
   U.c.addChild(me);/* v7.25.1: a lánc szintfénye – ugyanaz a geometria (a pufferek közösek), ADD keverés */U.ma=null;if(P.Mesh&&P.MeshMaterial){const ma=new P.Mesh(me.geometry,new P.MeshMaterial(GMACH.T.link.tex));ma.gk='link';ma.blendMode=P.BLEND_MODES.ADD;ma.visible=false;reg(ma);U.c.addChild(ma);U.ma=ma}for(let i=0;i<4;i++){const s=reg(GMACH.spr('road',D.ROAD_PIV[0]/D.PH.road[0],D.ROAD_PIV[1]/D.PH.road[1]));s.scale.set(D.ROAD_R_M/D.ROAD_R_PX);s.tint=D.WHEEL_TINT;U.c.addChild(s);U.w.push(s)}
   U.sk=reg(GMACH.spr('sprk',D.SPRK_PIV[0]/D.PH.sprk[0],D.SPRK_PIV[1]/D.PH.sprk[1]));U.sk.scale.set(D.SPRK_R_M/D.SPRK_R_PX);U.sk.tint=D.WHEEL_TINT;U.c.addChild(U.sk);
   U.id=reg(GMACH.spr('road',D.ROAD_PIV[0]/D.PH.road[0],D.ROAD_PIV[1]/D.PH.road[1]));U.id.scale.set(D.IDLER_R_M/D.ROAD_R_PX);U.id.tint=D.WHEEL_TINT;U.c.addChild(U.id);
   ti.addChild(U.c);GMACH.U.push(U)}
  tr.addChild(ti);const mg=new P.Graphics();mg.beginFill(0xffffff);mg.drawRect(0,0,1,1);mg.endFill();GMACH.mg=mg;
  root.addChild(bd);root.addChild(tr);root.addChild(mg);
  // közös menet: a gép gyökere + (ha van) a részecskeréteg színpada egy renderben (js/gfxfx.js merge)
  const top=new C();top.addChild(root);GMACH.top=top;
  GMACH.M=new P.Matrix();GMACH.CX=new Float32Array(10);GMACH.CZ=new Float32Array(10);GMACH.tv=-1;
  // ironbow színtábla (data/bridge.js IRON) egyszer
  const B=W.BRIDGEDATA,S0=B&&B.IRON?B.IRON:[[0,0,0],[255,255,255]],N=64;GMACH.IR=new Float32Array(N*3);
  for(let i=0;i<N;i++){const q=i/(N-1)*(S0.length-1),j=Math.min(S0.length-2,Math.floor(q)),f=q-j;for(let c=0;c<3;c++)GMACH.IR[i*3+c]=(S0[j][c]+(S0[j+1][c]-S0[j][c])*f)/255}
  return root},
 // a láncszalag pontja: s ívhossz -> (PX, PY, PT érintőszög) a vart.js pos() / offAt() szerint
 loop(s0,xr,xf,L2,Pm,r,cy){const Q=GMACH.Q;let q=((s0%Pm)+Pm)%Pm;
  if(q<L2){Q[0]=xr+q;Q[1]=cy-r+D.TRK_SAG*Math.sin(Math.PI*q/L2);Q[2]=0;return}q-=L2;
  if(q<Math.PI*r){const a=-Math.PI/2+q/r;Q[0]=xf+r*Math.cos(a);Q[1]=cy+r*Math.sin(a);Q[2]=a+Math.PI/2;return}q-=Math.PI*r;
  if(q<L2){Q[0]=xf-q;Q[1]=cy+r-GMACH.off(Q[0]);Q[2]=Math.PI;return}q-=L2;const a=Math.PI/2+q/r;Q[0]=xr+r*Math.cos(a);Q[1]=cy+r*Math.sin(a);Q[2]=a+Math.PI/2},
 off(lx){const X=GMACH.CX,Z=GMACH.CZ,n=GMACH.CN;if(n<2||lx<=X[0]||lx>=X[n-1])return 0;for(let i=1;i<n;i++)if(lx<=X[i]){const a=X[i-1],b=X[i];return b>a?Z[i-1]+(Z[i]-Z[i-1])*(lx-a)/(b-a):Z[i]}return 0},
 tex(){if(GMACH.tv===GMACH.ver)return;GMACH.tv=GMACH.ver;const L=GMACH.sp;for(let i=0;i<L.length;i++){const s=L[i],t=GMACH.T[s.gk].tex;if(s.texture!==t)s.texture=t}GMACH.rk=-1;/* a szintképek újra a helyükre */
  GMACH.frames();for(const s of[GMACH.hm,GMACH.ha]){s.width=D.HEAD_W;s.height=D.HEAD_H}},
 // a lánctalp képkockánként: szalag-háló pontjai és UV-ja, görgők, kerekek (helyben írt pufferek)
 tracks(trk){const TV=W.THEMEDATA&&THEMEDATA.SUSPV,units=W.UCDATA?UCDATA.U:null;if(!TV||!units)return false;
  const r=D.TRK_R,cy=D.TRK_CY,M=D.TRK_SEG,h=D.LINK_H_M/2;let wk=0;
  for(let u=0;u<UN;u++){const U=GMACH.U[u];if(u>=units.length){U.c.visible=false;continue}U.c.visible=true;
   const q=units[u],NW=Math.min(4,q.w.length),wy0=cy+q.wy,xr=q.xr,xf=q.xf,L2=xf-xr,Pm=2*L2+2*Math.PI*r,lm=Pm/Math.max(1,Math.round(Pm/D.LINK_M));
   const X=GMACH.CX,Z=GMACH.CZ;X[0]=xr;Z[0]=0;
   for(let i=0;i<NW;i++){const k=wk+i;X[i+1]=q.w[i];const z=W.SUSPB?SUSPB.z(k)*TV.GAIN:0;Z[i+1]=Number.isFinite(z)?z:0}
   X[NW+1]=xf;Z[NW+1]=0;GMACH.CN=NW+2;U.X.set(X);U.Z.set(Z);U.n=NW+2;U.xr=xr;U.xf=xf;
   const v=U.v,uv=U.uv,Q=GMACH.Q;
   for(let i=0;i<=M;i++){const s=i*Pm/M;GMACH.loop(s,xr,xf,L2,Pm,r,cy);const nx=Math.sin(Q[2]),ny=-Math.cos(Q[2]),o=i*4,uu=(s-trk)/lm;
    v[o]=Q[0]+nx*h;v[o+1]=Q[1]+ny*h;v[o+2]=Q[0]-nx*h;v[o+3]=Q[1]-ny*h;uv[o]=uu;uv[o+1]=0;uv[o+2]=uu;uv[o+3]=1}
   U.vb.update();U.ub.update();
   for(let i=0;i<4;i++){const s=U.w[i];if(i>=NW){s.visible=false;continue}s.visible=true;s.position.set(X[i+1],wy0-Z[i+1]);s.scale.set(q.r/D.ROAD_R_PX);s.rotation=trk/q.r}
   U.sk.position.set(xr,cy);U.sk.rotation=trk/D.SPRK_ROT_M;U.id.position.set(xf,cy);U.id.rotation=trk/D.IDLER_ROT_M;wk+=NW}
  return true},
 // v7.25.1: a lánctalp szintszíne (lánc + kerekek), szintfénye és hőizzása (a szűrő csak izzáskor van fent)
 trkTint(){const LV=W.LVT,m=LV?LV.mul[2]:D.LINK_TINT,w=LV?LV.mul[2]:D.WHEEL_TINT,a=LV?LV.a[2]:0,ad=LV?LV.add[2]:0;
  for(let u=0;u<UN;u++){const U=GMACH.U[u];if(!U)continue;U.me.tint=m;U.sk.tint=w;U.id.tint=w;for(let i=0;i<U.w.length;i++)U.w[i].tint=w;const ma=U.ma;if(ma){ma.visible=a>.01;if(ma.visible){ma.tint=ad;ma.alpha=a}}}
  const g=W.GLW?GLW.A[2]:0;if(g>0){const h=GLW.hex(2),t=GMACH.tu;t[0]=(h>>16&255)/255;t[1]=(h>>8&255)/255;t[2]=(h&255)/255;GMACH.tf.uniforms.uAmt=g;GMACH.tr.filters=GMACH.tfa}else if(GMACH.tr.filters)GMACH.tr.filters=null},
 // a fej: forgás (csempe-görgetés), elmosódás, színezés, izzás
 headUpd(stroke,ht,heat){const H=GMACH.head,SP=W.SPIN,ph=SP&&Number.isFinite(SP.ph)?SP.ph:0,bl=SP&&Number.isFinite(SP.blur)?cl(SP.blur,0,1):0;
  H.position.set(Number.isFinite(stroke)?stroke:0,0);const LV=W.LVT,tm=LV?LV.mul[0]:D.HEAD_TINT[cl(ht|0,0,9)],tn=LV&&GMACH.T.spinL&&GMACH.T.spinL.rc?0xffffff:tm;
  if(GMACH.ha){const a=GMACH.sh?MSKC.glow(MSKDATA,LV.lv[0],LV.t,MSK.still()):LV?LV.a[0]:0;GMACH.ha.visible=a>.01;if(a>.01){GMACH.ha.tint=LV.add[0];GMACH.ha.alpha=a}}
  GMACH.phase(W.MBKC?MBKC.phase(ph,D.SPIN_NB,.5,D.SPIN_N):0,bl);GMACH.hs.tint=tn;GMACH.hm.tint=GMACH.sh?0xffffff:tm;
  const gw=W.GLW&&GLW.A[0]>0?GLW.A[0]:0,hv=Math.max(Number.isFinite(heat)?cl(heat,0,1):0,gw);if(hv>D.GLOW_MIN){let ct=0;try{ct=Number.isFinite(S.gm.ct)?S.gm.ct:0}catch(e){}if(W.GLW&&GLW.TE[0]>ct)ct=GLW.TE[0];
   const u=cl((ct-D.GLOW_LO_C)/(D.GLOW_HI_C-D.GLOW_LO_C),0,1),/* v8.08: a szín GLOW_STEPS lépcsőben, hogy a hőfok apró ingadozása ne süttesse újra a fej képkockáit */j=Math.round((D.GLOW_IR0+Math.round(u*D.GLOW_STEPS)/D.GLOW_STEPS*(1-D.GLOW_IR0))*63)*3,g=GMACH.gu;g[0]=GMACH.IR[j];g[1]=GMACH.IR[j+1];g[2]=GMACH.IR[j+2];/* v8.48: munkahőn fémes mélyvörös, túlhevülve a régi narancs */if(W.BITFR)BITFR.col(g,Math.max(BITFR.hot(),gw));
   GMACH.gf.uniforms.uAmt=hv;H.filters=GMACH.gfa}else H.filters=null},
 // a fej i. képkockája és az elmosódás (0…1)
 phase(i,bl){const t=GMACH.fr[i],s=GMACH.hs,m=GMACH.hm;if(t&&s.texture!==t)s.texture=t;m.alpha=bl*D.SPIN_BLUR_A;m.visible=bl>.01},
 /* v7.27: a csukló képkockánként (foglalás nélkül): jp a helyi csuklószög (rad), LF a test eltolása (TBM). A hátsó iker a test sprite-jai
    szerint frissül; a csukló mögötti lánctalp-egységek a csukló körül fordulnak */
 joint(jp,LF){const hr=GMACH.hr;if(!hr)return;const on=Math.abs(jp)>1e-3,L=GMACH.LFJ,hull=GMACH.hull;
  hull.mask=on?GMACH.mf:null;GMACH.mf.visible=on;hr.visible=on;GMACH.mr.visible=on;hr.mask=on?GMACH.mr:null;GMACH.jt.visible=on;
  if(on){hr.position.set(-L,-LF);hr.pivot.set(-L,0);hr.rotation=jp;GMACH.jt.position.set(-L,-LF);const T=GMACH.tw;
   for(let i=0;i<T.length;i+=2){const a=T[i],b=T[i+1];b.texture=a.texture;b.tint=a.tint;b.alpha=a.alpha;b.visible=a.visible;b.position.copyFrom(a.position);b.scale.copyFrom(a.scale)}}
  const units=W.TRK&&TRK.units?TRK.units():null;for(let u=0;u<UN;u++){const U=GMACH.U[u];if(!U)continue;const rear=on&&units&&u<units.length&&(units[u][0]+units[u][1])/2<-L;
   if(rear){U.c.position.set(-L,0);U.c.pivot.set(-L,0);U.c.rotation=jp}else if(U.c.rotation!==0||U.c.pivot.x!==0){U.c.position.set(0,0);U.c.pivot.set(0,0);U.c.rotation=0}}},
 /* v7.49: bemelegítés, egyszer egy Pixi-példányhoz: a döntött gép maszkolt rajza (behúzott lánctalp, csukló) a videokártyának új rajzfajta, az első
    használata eddig a felszínre érkezéskor, a gép ledőlésekor akasztott. A nézetet a következő rajz törli, a képen nem látszik. */
 wm:null,
 warm(app,LF){const r=GMACH.root,t=GMACH.tr,g=GMACH.mg,m0=t.mask,v0=g.visible,tv=t.visible,a=r.rotation;try{r.rotation=a+.3;t.visible=true;t.mask=g;g.visible=true;GMACH.joint(.2,LF);app.renderer.render(GMACH.top)}catch(e){}r.rotation=a;t.mask=m0;g.visible=v0;t.visible=tv},
 // a gép kirajzolása a Pixi-nézetbe és a kivágás beillesztése a világ-pufferbe (OUTL hívja: m a gép mátrixa, T a körvonal, b* a kivágás)
 /* v7.89: a jelenet állapota (színek, kosz, fej, lánctalp, csukló) – a render() és a sütött út (render/machbake.js) közös előkészítése; a nézet méretét nem állítja */
 prep(x,m,T){const G=W.GFX,P=W.PIXI;if(!G||!G.app||!P||!x||!x.canvas)return false;
  if(GMACH.app!==G.app)GMACH.boot(P);GMACH.tex();
  const o=GMACH.mo||E0,trk=Number.isFinite(o.trk)?o.trk:0,dep=Number.isFinite(o.dep)?o.dep:0,LF=W.TBM&&Number.isFinite(TBM.L)?TBM.L:0;
  const M=GMACH.M;M.a=m.a;M.b=m.b;M.c=m.c;M.d=m.d;M.tx=m.e;M.ty=m.f;GMACH.root.transform.setFromMatrix(M);
  // bólintás: a test a forgáspont körül, a lánctalp a talajon marad
  const al=W.SUSPB?SUSPB.alpha():0,bd=GMACH.bd;if(al){const px=SUSPB.piv(),py=SUSPB.pivY();bd.position.set(px,py);bd.pivot.set(px,py);bd.rotation=al}else{bd.position.set(0,0);bd.pivot.set(0,0);bd.rotation=0}
  GMACH.hull.position.set(0,-LF);
  // test: színezés a páncélszint szerint, kosz, körvonal (képpontban T, a gép rendszerében T/s)
  let hl=0,hf=0;try{hl=S.u.h|0;hf=o.ht!=null?o.ht|0:S.u.f|0}catch(e){}const LV=W.LVT;if(LV){LV.upd((o.ts||0)/1000,hf);GMACH.lvTex()}GMACH.body.tint=LV?(GMACH.T.bodyL&&GMACH.T.bodyL.rc?0xffffff:LV.mul[1]):D.BODY_TINT[cl(hl,0,9)];
  /* v7.25.1: szintfény és hőizzás a testen (ADD) */{const a=GMACH.sb?MSKC.glow(MSKDATA,LV.lv[1],LV.t,MSK.still()):LV?LV.a[1]:0,b=GMACH.bad;b.visible=a>.01;if(b.visible){b.tint=LV.add[1];b.alpha=a}const g=W.GLW?GLW.A[1]:0,q=GMACH.bgl;q.visible=g>0;if(q.visible){q.tint=GLW.hex(1);q.alpha=g}}
  const dv=W.HMUD&&Number.isFinite(HMUD.v)?HMUD.v:0;GMACH.dirt.alpha=cl(dv,0,1)*D.DIRT_MAX;GMACH.dirt.visible=GMACH.dirt.alpha>.01;
  const sc=Math.hypot(m.a,m.b)||1,q=(Number.isFinite(T)?T:1.5)/sc;
  for(let i=0;i<GMACH.ol.length;i++){const d=i%D.OUTL_DIRS,an=Math.PI/4+d*Math.PI/2;GMACH.ol[i].position.set(D.BODY_X0+Math.cos(an)*q,D.BODY_Y0+Math.sin(an)*q)}
  GMACH.headUpd(o.stroke,hf,o.heat);
  // lánctalp + behúzás (a C2D vágótéglalapja)
  const tr=GMACH.tr,ok=GMACH.tracks(trk),UG=W.UCG;GMACH.trkTint();/* v8.02: a futómű az aknába húzódik (core/physics/undercarriage.js); a rajza a render/undercarriage.js-é (UCR.draw), a Pixi-lánctalp csak a v7.27-es tartalék csuklórajzban látszik */const old=Math.abs(W._jph||0)>1e-3||!W.UCR||!W.MBK||!UCR.ok();GMACH.uc=ok&&!old;tr.visible=ok&&old&&!!UG&&UG.door(LF,dep)<1;GMACH.ti.position.set(0,UG?-UG.rise(dep):0);
  if(tr.visible&&UG.axle(LF,dep)-UCDATA.OUT_R<UCDATA.BAY_Y){const mg=GMACH.mg;mg.position.set(-16,UCDATA.BAY_Y-LF);mg.scale.set(20,9);tr.mask=mg;mg.visible=true}else{tr.mask=null;GMACH.mg.visible=false}
  if(GMACH.wm!==G.app){GMACH.wm=G.app;GMACH.warm(G.app,LF)}
  GMACH.joint(W._jph||0,LF);GMACH.pp=true;return true},
 pp:false,
 /* v8.66: a Depó, a Műhely gépképének felvétele (JTN.baking): a világ vásznán, annak méretében, darabonként eltolva készül. A vászon átméretezése oda és
    vissza megállította a videokártyát, éppen a hazaérkezéskor. Hamis, ha a nézet nem a világé (ilyenkor a render() a régi úton megy) */
 part(x,bx,by,bw,bh,Wd,Hd){const G=W.GFX,R=G.app.renderer,w=G.w|0,h=G.h|0;if(w<64||h<64||R.resolution!==1||w===Wd&&h===Hd)return false;
  const p=D.PAD_PX,x0=Math.max(0,Math.floor(bx-p)),y0=Math.max(0,Math.floor(by-p)),x1=Math.min(Wd,Math.ceil(bx+bw+p)),y1=Math.min(Hd,Math.ceil(by+bh+p)),t=GMACH.top,fs=W.GFXP?GFXP.stage:null,fv=fs?fs.visible:false;if(fs)fs.visible=false;
  x.save();x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.globalCompositeOperation='source-over';
  try{for(let b=y0;b<y1;b+=h)for(let a=x0;a<x1;a+=w){const c=Math.min(w,x1-a),e=Math.min(h,y1-b);t.position.set(-a,-b);R.render(t);x.drawImage(G.view,0,0,c,e,a,b,c,e);GMACH.st.parts++}}finally{t.position.set(0,0);if(fs)fs.visible=fv;x.restore()}
  GMACH.drew=true;GMACH.act=true;return true},
 render(x,m,T,bx,by,bw,bh){const G=W.GFX,P=W.PIXI;if(!G||!G.app||!P||!x||!x.canvas)return false;
  if(!GMACH.pp&&!GMACH.prep(x,m,T))return false;GMACH.pp=false;
  const Wd=x.canvas.width|0,Hd=x.canvas.height|0;if(Wd<2||Hd<2)return false;
  if(W.JTN&&JTN.baking&&GMACH.part(x,bx,by,bw,bh,Wd,Hd)){if(GMACH.uc&&!(W.JKT&&JKT.sealed()))MBK.under(x,m);return true}G.size(Wd,Hd);
  // részecskék (az előző képkocka world.front-jában előkészítve): ugyanabban a renderben, a kivágás a kettő uniója
  const FX=W.GFXP,fs=FX&&FX.stage&&FX.app===G.app?FX.stage:null,mgd=!!(fs&&FX.merge(G.app));if(fs){if(fs.parent!==GMACH.top)GMACH.top.addChild(fs);fs.visible=mgd}if(FX)FX.pend=false;
  G.app.renderer.render(GMACH.top);
  // kivágás (a puffer határain belül) -> a világ-puffer, ugyanoda
  const p=D.PAD_PX;let x0=Math.max(0,Math.floor(bx-p)),y0=Math.max(0,Math.floor(by-p)),x1=Math.min(Wd,Math.ceil(bx+bw+p)),y1=Math.min(Hd,Math.ceil(by+bh+p));
  if(mgd){if(FX.bx0<x0)x0=FX.bx0;if(FX.by0<y0)y0=FX.by0;if(FX.bx1>x1)x1=Math.min(Wd,FX.bx1);if(FX.by1>y1)y1=Math.min(Hd,FX.by1)}
  GMACH.drew=true;if(x1-x0<1||y1-y0<1)return true;
  const t0=W.GW?GW.now():0;x.save();x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.globalCompositeOperation='source-over';x.drawImage(G.view,x0,y0,x1-x0,y1-y0,x0,y0,x1-x0,y1-y0);x.restore();if(GMACH.uc&&!(W.JKT&&JKT.sealed()))MBK.under(x,m);
  if(W.GW){const dt=GW.now()-t0;GW.slowAdd(dt);GMACH.st.ms=dt}GMACH.st.frames++;GMACH.act=true;return true}
};
/* v7.14: a festett páncél színpárja a páncélszinthez (a fordulási 3D modellnek és az elölnézetnek) – a megszűnt js/c2dmach.js-ből; szintenként egyszer készül.
   GMACH.cur: a legutóbbi képkocka gépképe (2 = Pixi-festett, 0 = régi rajz); az index.html OUTL írja. */
GMACH.cur=0;GMACH.PAL=[];
GMACH.pal=function(hl){const i=Math.max(0,Math.min(9,hl|0));let p=GMACH.PAL[i];if(p)return p;if(!D||!D.BODY_TINT||!D.T3_PAL)return null;const t=W.LVCOL?W.LVCOL.MAT[i].mul:D.BODY_TINT[i],
 m=c=>{const v=parseInt(c.slice(1),16),r=(v>>16&255)*(t>>16&255)/255,g=(v>>8&255)*(t>>8&255)/255,b=(v&255)*(t&255)/255;return'#'+((1<<24)|(r<<16)|(g<<8)|(b|0)).toString(16).slice(1)};
 p=GMACH.PAL[i]=[m(D.T3_PAL[0]),m(D.T3_PAL[1])];return p};
W.GMACH=GMACH;
// előtöltés: amint a Pixi fut, a 9 kép betöltése elindul (a gép csak mind a 9 után vált)
if(W.on)W.on('frame',()=>{const G=W.GFX;if(G&&G.state==='run'&&G.present==='composite'&&G.app&&GMACH.app!==G.app&&W.PIXI)try{GMACH.boot(W.PIXI)}catch(e){if(W.DBG)DBG.err='gmach: '+(e.message||e)}});
})(typeof window!=='undefined'?window:globalThis);
