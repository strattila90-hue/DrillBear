/* render/paintbody.js – v8.71: a festett géptest (PBD). Terv: docs/TERV_gep_muhely.md. Számok: data/paintbody.js (PBDATA).
   A test egyetlen festett kép szintenként (MSK 'b'), a mozgó részek egy közös lapról jönnek: motor, kémény, árboc, csiga, fogaskerekek, kormányhenger, fényszóró, az oldalajtó szárnya.
   A kép sötét körvonala a festményen van, ezért a gép rétege nem kap körvonal-másolatokat és színező menetet (index.html OUTL) – ez a gép rajzának legdrágább része volt.
   Amíg a szint képe vagy a közös lap nem töltődött be: PBD.on() hamis, és a régi, színezett gép látszik.
   Zero-GC: képkockánként csak drawImage; a lapok és az ajtó képe szintváltáskor készül. */
(function(W){
'use strict';
const D=W.PBDATA;if(!D)return;W.MODS=W.MODS||[];W.MODS.push('paintbody');
const TAU=Math.PI*2,cl=(v,a,b)=>v<a?a:v>b?b:v,P=D.SPR,Q=D.PX,I=D.IMG;
let IM=null,BM=null,rd=false,st=0,DL=null,DS=null,CV=null,CS=null,cur=0,want=0,n=0;
const mk=(w,h)=>{const c=W.document.createElement('canvas');c.width=w;c.height=h;return c};
// a közös lap: az első kérésre töltődik, hiba esetén később újra
function sheet(){if(BM)return BM;if(rd&&IM&&IM.complete&&IM.naturalWidth>0)return IM;if(st||typeof W.Image!=='function')return null;st=1;const i=new W.Image();i.onerror=()=>{IM=null;st=0;PBD.miss++;if(PBD.miss>3)st=1};i.onload=()=>{if(W.IMGB&&IMGB.ok())/* csak kicsomagolva számít késznek (CLAUDE.md v8.70) */IMGB.get(i).then(b=>{BM=b;rd=true},()=>{rd=true});else rd=true};i.decoding='async';i.src=D.PARTS;IM=i;return null}
// a test most látszó szintje
const lv=()=>{const K=W.MSK;if(K.hull)return K.hull();try{return S.u.h|0}catch(e){return-1}};
// a szint képének saját, kicsomagolt másolata (a böngésző a nem rajzolt képet fél perc után eldobja)
function cvs(im){if(CS===im)return CV;if(typeof document==='undefined')return null;if(!CV)CV=mk(im.width,im.height);const g=CV.getContext('2d');if(!g||!g.setTransform)return null;g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.globalAlpha=1;g.clearRect(0,0,CV.width,CV.height);g.drawImage(W.MSK.px?MSK.px(im):im,0,0);CS=im;PBD.ver++;return CV}
// a lap egy darabja a saját helyén, (dx, dy) eltolással
function put(x,n,dx,dy){const p=P[n];x.drawImage(BM||IM,p[0],p[1],p[2],p[3],p[4]+dx,p[5]+dy,p[2]/Q,p[3]/Q)}
const PBD=W.PBD={off:false,mir:false/* igaz, amíg olyan kép készül, amelyet utána tükröznek (Depó) */,ver:0,miss:0,D,
 // a szint festett képe, ha használható (a régi, kisebb testkép nem az)
 src(){if(!D.ON||PBD.off||!W.MSK)return null;const h=sheet(),l=lv(),b=l<0?null:MSK.img('b',l);return h&&b&&b.width===Math.round(I[2]*Q)?b:null},
 on(){const G=W.GMACH,B=W.MBK;return!!(B&&G&&G.want&&G.want()&&B.can()&&W.TBM&&TBM.on&&TBM.on()&&!(Math.abs(W._jph||0)>1e-3&&!(W.JSK&&JSK.on()))/* csuklóban a JSK két darabban teszi ki a kész képet */&&PBD.src())},
 /* a kész gépkép s léptékben (px/m), p képpont ráhagyással a g vászonra; flip: balra néző gépen a feliratok visszafordítva; dq: a sár foka (0…1) */
 paint(g,s,p,flip,dq){const c=cvs(PBD.src()),w=I[2]*s,h=I[3]*s;if(!c)return false;g.drawImage(c,p,p,w,h);
  if(flip)for(let i=0;i<D.TEXT.length;i++){const t=D.TEXT[i];g.save();g.translate((t[0]-I[0]+t[2])*s+p,(t[1]-I[1])*s+p);g.scale(-1,1);g.drawImage(c,(t[0]-I[0])*Q,(t[1]-I[1])*Q,t[2]*Q,t[3]*Q,0,0,t[2]*s,t[3]*s);g.restore()}
  const G=W.GMDATA,d=dq>0&&W.GMACH.T.dirt&&GMACH.T.dirt.src;if(d){g.globalCompositeOperation='multiply';g.globalAlpha=dq*G.DIRT_MAX;g.drawImage(d,(G.BODY_X0-I[0])*s+p,(G.BODY_Y0-I[1])*s+p,d.width/G.PPM*s,d.height/G.PPM*s);g.globalAlpha=1;g.globalCompositeOperation='destination-in';g.drawImage(c,p,p,w,h);g.globalCompositeOperation='source-over'}
  return true},
 // a sütött kép bejegyzése a gép tárában (render/machbake.js); csak lépték-, szint-, sár- vagy irányváltáskor készül
 bake(s,flip){const B=W.MBK,M=W.MBKDATA,C=W.MBKC,K=B.key,GM=W.GMACH,dq=C.q(GM.dirt.visible?GM.dirt.alpha/W.GMDATA.DIRT_MAX:0,M.DIRT_Q);cvs(PBD.src());
  K[0]=8;K[1]=s;K[2]=lv();K[3]=flip?1:0;K[4]=dq;K[5]=PBD.ver;K[6]=B.gen;let i=B.find(7);if(i>=0)return i;const w=C.side(I[2],s,M),h=C.side(I[3],s,M);if(!w||!h)return-1;
  const g=B.blank(8,w,h);if(!g||!PBD.paint(g,s,M.PAD_PX,flip,C.uq(dq,M.DIRT_Q)))return-1;K[0]=8;K[1]=s;K[2]=lv();K[3]=flip?1:0;K[4]=dq;K[5]=PBD.ver;K[6]=B.gen;i=B.slot(C.mb(w,h));if(i<0)return-1;PBD.st.bake++;const p=M.PAD_PX/s;return B.put(i,g.canvas,w,h,I[0]-p,I[1]-p,s,7)},
 // a hőizzás képe: a test a szín szorzatával, hozzáadva rajzolódik
 heat(s,col){const B=W.MBK,K=B.key;K[0]=9;K[1]=s;K[2]=lv();K[3]=col;K[4]=PBD.ver;K[5]=B.gen;const i=B.find(6);return i>=0?i:B.tint(CV,I[2],I[3],s,col,6)},
 glow(x,e,a){x.globalAlpha=cl(a,0,1);x.drawImage(e.cv,I[0]+e.x0,I[1]+e.y0,e.w/e.s,e.h/e.s)},
 st:{frames:0,bake:0},
 /* a kép a gép rendszerében: a tető fölé nyúló részek d méterrel lejjebb (a tető alá süllyedve) */
 show(x,e,d){const c=e.cv,s=e.s,h=(D.CUT-e.y0)*s,H=e.h-h;if(d<=0){x.drawImage(c,e.x0,e.y0,e.w/s,e.h/s);return}const v=h-d*s;if(v>1)x.drawImage(c,0,0,e.w,v,e.x0,e.y0+d,e.w/s,v/s);x.drawImage(c,0,h,e.w,H,e.x0,D.CUT,e.w/s,H/s)},
 /* a gép rajza a világba (index.html OUTL, az MBK.draw helyett): test, fej, futómű; a Pixi-vászonhoz nem nyúl, ezért nagyítás közben sincs képmásolás a videokártyáról */
 draw(x,m,T){const B=W.MBK,M=W.MBKDATA,C=W.MBKC,GM=W.GMACH,GD=W.GMDATA,G=W.GFX;B.n++;B.act=false;B.built=0;if(G.app!==B.app){B.app=G.app;B.gen++;B.flush()}
  const sc=Math.hypot(m.a,m.b);if(!(sc>.5)||!Number.isFinite(sc)||!GM.prep(x,m,T))return false;B.m=m;
  /* a sütés léptéke: nagyítás közben a régi kép rajzolódik átméretezve, és csak a megállás után készül új */let s=C.scq(Math.min(sc,Q),M);if(!s)return false;
  if(!(W.JTN&&JTN.baking)){if(s!==want){want=s;n=0}if(!cur||++n>=M.STABLE&&!(Math.abs(Math.log2(Math.min(sc,Q)/cur))*M.SC_STEPS<=M.HYST))cur=s;s=cur}
  const sl=!!(W.JKT&&JKT.sealed()),ib=PBD.bake(s,m.a*m.d-m.b*m.c<0!==PBD.mir);if(ib<0)return false;
  const SP=W.SPIN,ph=SP&&Number.isFinite(SP.ph)?SP.ph:0,sh=Math.min(s,M.HEAD_SMAX),pc=C.phase(ph,GD.SPIN_NB,.5,GD.SPIN_N),is=B.sheet(sh);if(is<0)return false;
  const f=GM.head.filters?cl(GM.gf.uniforms.uAmt,0,1):0,ig=f>0?B.hot(is,((GM.gu[0]*255|0)<<16)|((GM.gu[1]*255|0)<<8)|(GM.gu[2]*255|0)):-1,ha=GM.ha,bg=GM.bgl,gi=bg.visible?PBD.heat(s,bg.tint&0xe0e0e0|0x101010):-1;
  const o=GM.mo||B.E0,LF=Number.isFinite(TBM.L)?TBM.L:0,u=cl(Number.isFinite(TBM.cu)?TBM.cu:1,0,1),d=(1-u*u*(3-2*u))*D.SINK,hx=GM.head.position.x,es=B.entry(is);
  x.save();const sm=x.imageSmoothingEnabled;x.imageSmoothingEnabled=true;x.globalAlpha=1;x.globalCompositeOperation='source-over';x.setTransform(m.a,m.b,m.c,m.d,m.e,m.f);const al=W.SUSPB?SUSPB.alpha():0;if(al)SUSPB.rotM(x);x.translate(0,-LF);
  const e=B.entry(ib);PBD.show(x,e,d);
  /* szintfény a szint színével, hőizzás: a test színezett képe hozzáadva */const bd=GM.bad,gs=bd.visible&&bd.alpha>.01&&bd.tint?PBD.heat(s,bd.tint):-1;if(gs>=0||gi>=0){x.globalCompositeOperation='lighter';if(gs>=0)PBD.glow(x,B.entry(gs),bd.alpha);if(gi>=0)PBD.glow(x,B.entry(gi),bg.alpha);x.globalAlpha=1;x.globalCompositeOperation='source-over'}
  B.cell(x,es,pc,hx,0);if(ig>=0){const bk=W.BITFR?f*W.BITFD.STEEL*(1-BITFR.hot()):0;if(bk>.01){x.globalCompositeOperation='multiply';x.globalAlpha=cl(bk,0,1);B.cell(x,B.entry(ig),pc,hx,0)}x.globalCompositeOperation='lighter';x.globalAlpha=f;B.cell(x,B.entry(ig),pc,hx,0);x.globalAlpha=1;x.globalCompositeOperation='source-over'}
  if(ha&&ha.visible&&ha.alpha>.01){x.globalCompositeOperation='lighter';x.globalAlpha=cl(ha.alpha,0,1);B.cell(x,es,pc,hx,0);x.globalAlpha=1;x.globalCompositeOperation='source-over'}
  x.imageSmoothingEnabled=sm;x.restore();if(GM.uc&&!sl)B.under(x,m);GM.pp=false;GM.cur=2;B.act=true;PBD.st.frames++;if(W.GFXP)GFXP.pend=false;return true},
 // motor és kémény: a tető mögül emelkedik ki (u: 0…1), járás közben finoman remeg
 engine(x,o){const u=TBM.cu;if(!(u>.02)||!sheet())return;const e=u*u*(3-2*u),d=(1-e)*D.ENG_H+e*.02*Math.sin((o.ts||0)/520);let k=0;try{k=D.ENG[cl(ERA('d'),0,D.ENG.length-1)]}catch(er){}
  x.save();x.beginPath();x.rect(-12.9,-6,3.4,6+D.ROOF);x.clip();put(x,'chim',0,d);put(x,k===0?'e0':k===1?'e1':k===2?'e2':k===3?'e3':'e4',0,d);x.restore()},
 mast(x,o){const u=TBM.cu;if(!(u>.02)||!sheet())return;const e=u*u*(3-2*u),d=(1-e)*D.MAST_H,ts=o.ts||0;
  x.save();x.beginPath();x.rect(-8.8,-6,1.9,6+D.ROOF);x.clip();put(x,'mast',0,d);/* szélmérő: a forgó kar vízszintes vetülete */const p=P.anemo,w=p[2]/Q,c=Math.cos(ts/180),k=Math.abs(c)<.12?.12:c;x.translate(p[4]+w/2,p[5]+d);x.scale(k,1);x.drawImage(BM||IM,p[0],p[1],p[2],p[3],-w/2,0,w,p[3]/Q);x.restore();
  if(e>.9&&Math.sin(ts/260)>.4&&o.lw&&o.GL){const q=o.lw(-8.36,-4.46);o.GL.push({x:q[0],y:q[1],r:26,c:'255,60,40',i:.35})}},
 // daráló: a két fogaskerék az ablakban; a, b: a hengerek szöge
 gears(x,a){if(!sheet())return false;const w=D.WIN,p=P.gear,g=p[2]/Q;x.save();x.beginPath();if(x.roundRect)x.roundRect(w[0],w[1],w[2],w[3],w[4]);else x.rect(w[0],w[1],w[2],w[3]);x.clip();x.fillStyle='rgba(8,7,6,.62)';x.fillRect(w[0],w[1],w[2],w[3]);
  for(let i=0;i<2;i++){x.save();x.translate(D.GEAR[i][0],D.GEAR[i][1]);x.rotate(i?-a+Math.PI/12:a);x.drawImage(BM||IM,p[0],p[1],p[2],p[3],-g/2,-g/2,g,g);x.restore()}x.restore();return true},
 // csiga: a menetek hátrafelé haladnak; ph a csiga szöge
 auger(x,ph){if(!sheet())return false;const A=D.AUG,p=P.aug,t=A[2],o=((ph/TAU*t)%t+t)%t,w=p[2]/Q,y=p[5],h=p[3]/Q;x.save();x.beginPath();x.rect(A[0],y,A[1]-A[0],h);x.clip();x.fillStyle='rgba(8,7,6,.55)';x.fillRect(A[0],y+.06,A[1]-A[0],h-.12);x.drawImage(BM||IM,p[0],p[1],p[2],p[3],p[4]+t-o,y,w,h);x.drawImage(BM||IM,p[0],p[1],t*Q,p[3],p[4]-o,y,t,h);x.restore();return true},
 /* kormányhenger: réz köpeny az (a, b) végtől k hosszan, két rúd a (c, d) végig; w a köpeny vastagsága (js/jskin.js cyl) */
 cyl(x,a,b,c,d,w,k,two){if(!PBD.on())return false;const L=Math.hypot(c-a,d-b)||1,m=Math.min(k,L*.82),f=w/.34;x.save();x.translate(a,b);x.transform((c-a)/L,(d-b)/L,-(d-b)/L,(c-a)/L,0,0);if(c<a)x.scale(1,-1);
  const r=(n,x0,x1)=>{const p=P[n],h=p[3]/Q*f;if(x1>x0)x.drawImage(BM||IM,p[0]+4,p[1],p[2]-8,p[3],x0,-h/2,x1-x0,h)},h=two&&L-m>.5?(L-m)*.5:0;r('rod1',m+h-.1,L);if(h)r('rod2',m-.1,m+h);const p=P.slv,q=p[3]/Q*f;x.drawImage(BM||IM,p[0],p[1],p[2],p[3],-.05,-q/2-.03*f,m+.1,q);x.restore();return true},
 eye(x,a,b,r){if(!PBD.on())return false;const p=P.eye,k=r/.17,w=p[2]/Q*k;x.drawImage(BM||IM,p[0],p[1],p[2],p[3],a-w/2,b-w/2,w,w);return true},
 lug(x,a,b,sd,w,h){if(!PBD.on())return false;const p=P.lug;x.drawImage(BM||IM,p[0],p[1],p[2],p[3],a-w-.06,sd<0?b-.24:b-h,2*w+.12,h+.24);return true},
 /* a lámpák helye a festményen (js/vlight.js VL.upd): u 1 kint … 0 a tető alatt */
 lamps(P,u){P.rear[0]=D.REAR[0];P.rear[1]=D.REAR[1];P.sideTop[0]=D.TOP[0];P.sideTop[1]=D.TOP[1];P.sideBot[0]=D.LOW[0];P.sideBot[1]=D.LOW[1];if(u>=.5){P.front[0]=D.LENS[0];P.front[1]=D.LENS[1]+(1-u)*D.LSINK}},
 // a felső fényszóró a tetőből kiemelkedve (top), illetve csak a lámpafej az alsó helyen; on: világít
 lamp(x,p,on,top){const q=P.pod,h=top?q[3]:Math.round(q[3]*.52),dx=p[0]-D.LENS[0],dy=p[1]-D.LENS[1];x.save();if(top){x.beginPath();x.rect(-4,-6,4,6+D.LROOF);x.clip()}x.drawImage(BM||IM,q[0],q[1],q[2],h,q[4]+dx,q[5]+dy,q[2]/Q,h/Q);
  if(on){x.globalCompositeOperation='lighter';x.fillStyle='rgba(255,214,130,.85)';x.beginPath();x.ellipse(p[0],p[1],.075,.17,0,0,TAU);x.fill()}x.restore()},
 /* az oldalajtó szárnya a szint képéből, az oval(g) pályára kivágva; x0, y0, w, h a kivágás (js/hatch.js) */
 door(x0,y0,w,h,oval){const b=PBD.src();if(!b||typeof document==='undefined')return null;if(DS===b)return DL;const c=document.createElement('canvas');c.width=Math.ceil(w*Q);c.height=Math.ceil(h*Q);const g=c.getContext('2d');if(!g||!g.setTransform)return null;
  g.setTransform(Q,0,0,Q,-x0*Q,-y0*Q);g.save();oval(g);g.clip();g.drawImage(cvs(b),(x0-I[0])*Q,(y0-I[1])*Q,w*Q,h*Q,x0,y0,w,h);g.restore();DS=b;DL=c;return c},
 // az ajtó zárkereke a (0, 0) középpont körül (js/hatch.js)
 wheel(x){const w=D.WHEEL,r=w[2],c=cvs(PBD.src());x.save();x.beginPath();x.arc(0,0,r,0,TAU);x.clip();x.drawImage(c,(w[0]-r-I[0])*Q,(w[1]-r-I[1])*Q,2*r*Q,2*r*Q,-r,-r,2*r,2*r);x.restore()},
 // a gáztartály mérőablaka: a töltés v (0…1), k a színlépcső (0 rendben, 1 telik, 2 tele), pul a tele tartály lüktetése
 gauge(x,v,k,pul){const g=D.GLASS;if(v>0){x.fillStyle=k===2?'#ff5a2c':k===1?'#f0a030':'#58b6c8';x.fillRect(g[0],g[1],g[2]*cl(v,0,1),g[3]);x.fillStyle='rgba(255,255,255,.28)';x.fillRect(g[0],g[1]+g[3]*.14,g[2]*cl(v,0,1),g[3]*.16)}
  x.fillStyle='rgba(10,8,6,.55)';for(let i=1;i<5;i++)x.fillRect(g[0]+g[2]*i/5-.012,g[1],.024,g[3]*.42);if(pul>0){x.globalAlpha*=pul;x.strokeStyle='#ff7a3a';x.lineWidth=.06;x.strokeRect(g[0]-.05,g[1]-.05,g[2]+.1,g[3]+.1)}}
};
try{PBD.off=!!(W.localStorage&&W.localStorage.getItem('du_pbd')==='0')}catch(e){}
})(typeof window!=='undefined'?window:globalThis);
