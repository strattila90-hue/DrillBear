/* js/c2dmach.js – v7.13 A: a festett gépkép Canvas2D-ben (GM2). A gyökérok: a Pixi-motor (js/gfxmach.js) a 8 festett képből rajzolta
   a gépet (sötét acél), a Canvas2D-tartalék viszont a páncélszint régi színével (HC, pl. 8-as szinten lila) – a motorváltáskor
   (összevető mérés, tartalék) a páncél „villogott”. Itt a Canvas2D UGYANAZOKAT a képeket rajzolja ugyanazzal a geometriával
   (data/gfxmach.js GMDATA): test (páncélszint szerinti szorzó-színezés), díszítés, kosz (szorzó), sötét körvonal, forgó fej
   (horony-csempe a kúp maszkján, fordulatnál elmosódás, izzás). A lánctalp a meglévő Canvas2D réz-lánc (trackDraw0) – a Pixi
   láncszem-színe (LINK_TINT) ehhez igazodik.
   Teljesítmény (noGC): a színezett test + díszítés + körvonal egyetlen előre sütött vásznon van (páncélszintre és körvonal-vastagságra
   kulcsolva, csak változáskor sül újra); képkockánként 1 nagy drawImage (+ kosz, ha sáros) és egy kis fej-vászon frissítése. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('c2dmach');
const D=W.GMDATA,TAU=2*Math.PI,cl=(v,a,b)=>v<a?a:v>b?b:v;
const NEED=['body','trim','dirt','cone','flute'];
const hex=n=>'#'+(n>>>0).toString(16).padStart(6,'0');
const HT=D?D.HEAD_TINT.map(hex):[],BT=D?D.BODY_TINT.map(hex):[],OT=D?hex(D.OUTL_TINT):'#000';let IRS=null;// előre kész színszövegek (képkockánként nincs szövegépítés)
// az izzás ironbow-színei (data/bridge.js IRON, a Pixi-shader skálája), 64 lépés, egyszer
function irs(){if(IRS)return IRS;const B=W.BRIDGEDATA,S0=B&&B.IRON?B.IRON:[[0,0,0],[255,255,255]],N=64;IRS=new Array(N);
 for(let i=0;i<N;i++){const q=i/(N-1)*(S0.length-1),j=Math.min(S0.length-2,Math.floor(q)),f=q-j,c=[0,0,0];for(let k=0;k<3;k++)c[k]=Math.round(S0[j][k]+(S0[j+1][k]-S0[j][k])*f);IRS[i]='rgb('+c[0]+','+c[1]+','+c[2]+')'}return IRS}
const TR={dep:0,trk:0,ts:0,pv:0};// a lánctalp-rajz paramétere (újrahasznosított)
const GM2={cur:0,/* a legutóbbi gépkép: 2 Pixi-festett, 1 Canvas2D-festett, 0 régi rajz (OUTL írja) */im:{},n:0,err:0,loading:false,hc:null,hk:'',hp:0,head:null,hg:null,pat:null,st:{frames:0},hw:0,hh:0,
 // a képek betöltése (egyszer; offline a sw.js GREST_PRE tárából)
 load(){if(GM2.loading||typeof W.Image!=='function'||!D)return;GM2.loading=true;
  for(let i=0;i<NEED.length;i++){const k=NEED[i],im=new W.Image();im.onload=()=>{GM2.im[k]=im;GM2.n++;GM2.hk=''};im.onerror=()=>{GM2.err++};im.src=D.DIR+D.FILES[k]}},
 ready(){return GM2.n>=NEED.length},
 // akkor rajzol, ha a Pixi NEM rajzolja a gépet, de a forma ugyanaz (Dioráma TBM-gép) és a képek megvannak
 want(){if(!D||!W.GMACH||!GMACH.form())return false;if(W.Gov&&Gov.q===0)return false;if(GMACH.want())return false;if(!GM2.ready()){if(GM2.may())GM2.load();return false}return true},
 // betölthet-e most: nem a Pixi fut, összevető mérés indul, vagy a Pixi saját képei már megvannak (nem versenyez velük)
 may(){const G=W.GFX;return!G||G.state!=='run'/* off, fail, probe, lost: a Canvas2D rajzol vagy fog */||!!(W.GMACH&&GMACH.ready())},
 doc(){return W.document&&W.document.createElement?W.document:null},
 // a sütött test: körvonal (4 átlós eltolás, OUTL_TINT) + színezett test + díszítés, pad képpontos szegéllyel
 bake(hl,qi){const d=GM2.doc();if(!d)return null;const B=GM2.im.body,Tm=GM2.im.trim,w=B.width,h=B.height,p=Math.ceil(qi)+1;
  let c=GM2.hc;if(!c){c=GM2.hc=d.createElement('canvas');GM2.tc=d.createElement('canvas')}c.width=w+2*p;c.height=h+2*p;GM2.hp=p;
  const t=GM2.tc;t.width=w;t.height=h;const g=c.getContext('2d'),u=t.getContext('2d');if(!g||!u)return null;
  // sziluett (test + díszítés), sötét színnel
  u.clearRect(0,0,w,h);u.globalCompositeOperation='source-over';u.drawImage(B,0,0);u.drawImage(Tm,0,0);u.globalCompositeOperation='source-in';u.fillStyle=OT;u.fillRect(0,0,w,h);u.globalCompositeOperation='source-over';
  g.clearRect(0,0,c.width,c.height);for(let i=0;i<D.OUTL_DIRS;i++){const an=Math.PI/4+i*Math.PI/2;g.drawImage(t,p+Math.cos(an)*qi,p+Math.sin(an)*qi)}
  // színezett test: szorzás a páncélszint színével, majd az eredeti átlátszóság
  u.clearRect(0,0,w,h);u.drawImage(B,0,0);u.globalCompositeOperation='multiply';u.fillStyle=BT[cl(hl|0,0,9)];u.fillRect(0,0,w,h);u.globalCompositeOperation='destination-in';u.drawImage(B,0,0);u.globalCompositeOperation='source-over';
  g.drawImage(t,p,p);g.drawImage(Tm,p,p);return c},
 // a fej-vászon (HEAD_W × HEAD_H m, PPM felbontással): horony-csempe görgetve, színezés, kúp-maszk és árnyalás, izzás
 headDraw(ph,bl,ht,hv){const d=GM2.doc();if(!d)return null;let c=GM2.head;const w=Math.round(D.HEAD_W*D.PPM),h=Math.round(D.HEAD_H*D.PPM);
  if(!c){c=GM2.head=d.createElement('canvas');c.width=w;c.height=h;GM2.hg=c.getContext('2d');GM2.hw=w;GM2.hh=h}const g=GM2.hg;if(!g)return null;
  if(!GM2.pat){try{GM2.pat=g.createPattern(GM2.im.flute,'repeat')}catch(e){GM2.pat=null}if(!GM2.pat)return null}
  const ts=D.FLUTE_TILE_M/D.PH.flute[1]*D.PPM,tw=D.PH.flute[0],off=((ph/TAU*D.FLUTE_REV_PX)%tw+tw)%tw;
  g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.clearRect(0,0,w,h);g.fillStyle=GM2.pat;
  g.setTransform(ts,0,0,ts,(off-tw)*ts,0);g.fillRect(0,0,w/ts+2*tw,h/ts+1);
  if(bl>.01){g.globalAlpha=bl*D.FLUTE_BLUR_A;g.setTransform(ts,0,0,ts,(off+D.FLUTE_HALF_PX-2*tw)*ts,0);g.fillRect(0,0,w/ts+3*tw,h/ts+1);g.globalAlpha=1}
  g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='multiply';g.fillStyle=HT[cl(ht|0,0,9)];g.fillRect(0,0,w,h);
  const cn=GM2.im.cone;g.globalCompositeOperation='destination-in';g.drawImage(cn,0,0,w,h);g.globalCompositeOperation='multiply';g.drawImage(cn,0,0,w,h);
  if(hv>D.GLOW_MIN){let ct=0;try{ct=Number.isFinite(S.gm.ct)?S.gm.ct:0}catch(e){}const u=cl((ct-D.GLOW_LO_C)/(D.GLOW_HI_C-D.GLOW_LO_C),0,1),j=Math.round((D.GLOW_IR0+u*(1-D.GLOW_IR0))*63);
   g.globalCompositeOperation='lighter';g.globalAlpha=hv*D.GLOW_E1;g.fillStyle=irs()[j];g.fillRect(0,0,w,h);g.globalAlpha=1}
  g.globalCompositeOperation='destination-in';g.drawImage(cn,0,0,w,h);g.globalCompositeOperation='source-over';return c},
 // a festett páncél színpárja a páncélszinthez (a fordulási 3D modellnek és az elölnézetnek), szintenként egyszer
 PAL:[],pal(hl){const i=cl(hl|0,0,9);let p=GM2.PAL[i];if(p)return p;const t=D.BODY_TINT[i],m=(c,k)=>{const v=parseInt(c.slice(1),16),r=(v>>16&255)*(t>>16&255)/255,g=(v>>8&255)*(t>>8&255)/255,b=(v&255)*(t&255)/255;return'#'+((1<<24)|(r<<16)|(g<<8)|(b|0)).toString(16).slice(1)};
  p=GM2.PAL[i]=[m(D.T3_PAL[0]),m(D.T3_PAL[1])];return p},
 // festett gépkép van-e érvényben (a legutóbbi OUTL szerint)
 painted(){return GM2.cur>0},
 // a gép kirajzolása közvetlenül a világ-pufferbe (OUTL hívja, ugyanott, ahol a Pixi-gépet beillesztené)
 render(x,m,T){if(!x||!m||!GM2.ready())return false;const o=GMACH.mo||TR;
  let hl=0,hf=0;try{hl=S.u.h|0;hf=o.ht!=null?o.ht|0:S.u.f|0}catch(e){}
  const sc=Math.hypot(m.a,m.b)||1,q=(Number.isFinite(T)?T:1.5)/sc,qi=cl(q*D.PPM,.5,64),key=hl*1000+Math.round(qi*2);
  if(GM2.hk!==key||!GM2.hc){if(!GM2.bake(hl,qi))return false;GM2.hk=key}
  const LF=W.TBM&&Number.isFinite(TBM.L)?TBM.L:0,k=1/D.PPM,p=GM2.hp;
  x.save();x.setTransform(m.a,m.b,m.c,m.d,m.e,m.f);x.globalAlpha=1;x.globalCompositeOperation='source-over';
  // bólintás: a test a forgáspont körül (a lánctalp a talajon marad)
  x.save();if(W.SUSPB)SUSPB.rotM(x);x.translate(0,-LF);
  x.drawImage(GM2.hc,D.BODY_X0-p*k,D.BODY_Y0-p*k,GM2.hc.width*k,GM2.hc.height*k);
  const dv=W.HMUD&&Number.isFinite(HMUD.v)?cl(HMUD.v,0,1)*D.DIRT_MAX:0;
  if(dv>.01){x.globalAlpha=dv;x.globalCompositeOperation='multiply';x.drawImage(GM2.im.dirt,D.BODY_X0,D.BODY_Y0,GM2.im.dirt.width*k,GM2.im.dirt.height*k);x.globalAlpha=1;x.globalCompositeOperation='source-over'}
  const SP=W.SPIN,ph=SP&&Number.isFinite(SP.ph)?SP.ph:0,bl=SP&&Number.isFinite(SP.blur)?cl(SP.blur,0,1):0,hv=Number.isFinite(o.heat)?cl(o.heat,0,1):0;
  const hc=GM2.headDraw(ph,bl,hf,hv);if(hc)x.drawImage(hc,D.HEAD_X0+(Number.isFinite(o.stroke)?o.stroke:0),D.HEAD_Y0,D.HEAD_W,D.HEAD_H);
  x.restore();
  // lánctalp: a meglévő Canvas2D réz-lánc (a gép rendszerében, forgatás nélkül)
  if(typeof W.trackDraw0==='function'){TR.dep=Number.isFinite(o.dep)?o.dep:0;TR.trk=o.trk!=null&&Number.isFinite(o.trk)?o.trk:(Number.isFinite(o.ph)?o.ph*3:0);TR.ts=o.ts||0;TR.pv=o.pv||0;
   try{W.trackDraw0(x,TR)}catch(e){}}
  x.restore();GM2.st.frames++;return true}
};
W.GM2=GM2;
// előtöltés: a játék indulásakor (a Pixitől függetlenül), hogy egy motorváltáskor a gépkép azonnal ugyanaz legyen
// a Pixi saját képei után (vagy ha nem a Pixi fut, illetve összevető mérés indul) – így a motorváltás pillanatában már kész
if(W.on)W.on('frame',()=>{if(GM2.loading)return;if(GM2.may())try{GM2.load()}catch(e){}});
})(typeof window!=='undefined'?window:globalThis);
