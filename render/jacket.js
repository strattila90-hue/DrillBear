/* DrillBear – v8.20, új szerkezet v8.55: páncélhüvely (JKT; terv: docs/TERV_huvely.md). Három álló tokból íves tetőszeletek csúsznak ki egymásból, a gép oldala nyitva marad.
   • A tokok, a csukló gallérja, az orrgyűrű és a vezetősínek a felszínen is a gépen vannak (JKT.up); ezek és a zárt páncél egy-egy előre összerakott kép (build), képkockánként egyetlen másolás.
   • A zárás állását a js/mechfx.js adja (MX.cl), a szeletek helyét a core/gfx/jacket.js (JKTC), a képet a tools/machskin.py (assets/skin/z<szint>.webp).
   • JKT.over: a páncél a gép kép-rétegére (index.html OUTL); zárt állapotban a futómű el sem készül (render/machbake.js), a rátétekből csak a nyitott oldalakon és a fejen lévő rész marad (JKT.trim).
   • JKT.cut: a géptől külön rajzolt részek (gáztartály, palack, generátor) fedetlen darabja. A páncélból csak a fékpofák nyúlnak ki (JKT.hw).
   • JKT.fx: a jelenetek és a sütött képek állása (0 nyitott, 1 zárt; null: a játéké).
   Kép nélkül (vagy Pixi nélkül) a régi burkolat él (js/bitgfx.js BG.shell). Képkockánként nincs foglalás. */
(function(W){
'use strict';
const D=W.MSKDATA&&W.MSKDATA.JKT,C=W.JKTC;if(!D||!C)return;
W.MODS=W.MODS||[];W.MODS.push('jacket');
const LD=new Float64Array(3),OP=new Float64Array(4),E0=Object.freeze({}),cl=(v,a,b)=>v<a?a:v>b?b:v;
const lift=()=>W.TBM&&TBM.on&&TBM.on()&&Number.isFinite(TBM.L)?TBM.L:0;
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
let NCK=null,HOT=null,FIX=null,ALL=null,SRC=null,PB=false,G0=0;
// a nyak képe: függőleges, hengeres árnyalás; egyszer sül
function strip(w,S){const c=mk(w,128),x=c.getContext('2d');if(!x)return c;const g=x.createLinearGradient(0,0,0,128);for(let i=0;i<S.length;i+=2)g.addColorStop(S[i],S[i+1]);x.fillStyle=g;x.fillRect(0,0,w,128);return c}
function common(){if(NCK||typeof document==='undefined')return!!NCK;NCK=strip(8,[0,'#0c0d0f',.16,'#3a4047',.28,'#8d959d',.42,'#4b5259',.8,'#1a1d21',1,'#060708']);return true}
// a hőizzás színe 16 lépcsőben (HGL.col), hogy ne készüljön képkockánként szöveg
function hot(g){if(!HOT)HOT=new Array(17).fill('');const i=Math.round(cl(g,0,1.2)/1.2*16);return HOT[i]||(HOT[i]=HGL.col(i/16*1.2,1))}
// a kép [a, b] szakasza (gép-m) da-val eltolva, a tetőtől y1-ig
function blit(c,im,a,b,da,y1){const q=im.height/(2*D.R),w=b-a,h=(y1===undefined?D.R:y1)+D.R;if(!(w>1e-3))return;c.drawImage(im,(a-D.X0)*q,0,w*q,h*q,a+da,-D.R,w,h)}
/* a szint két kész képe: ALL a zárt páncél a két zárt aknaajtóval, FIX a mindig álló részek; alattuk a két kormányhenger, mert a gallér takarja a közepüket. Szintenként egyszer készül (SRC: a forrás).
   A szint fényének legkisebb értéke (G0) bele van sütve, így a felszínen nem kell második másolás */
function build(im,l){const pb=!!W.PBD&&PBD.on()/* v8.71: a kormányhengerek képe a festett gépével együtt vált */;if(SRC===im&&PB===pb)return;const s=W.MSK.px?MSK.px(im):im/* a kicsomagolt másolat */,h=im.height,q=h/(2*D.R),w=Math.round((D.X1-D.X0)*q),A=ALL&&ALL.width===w&&ALL.height===h?ALL:mk(w,h),F=FIX&&FIX.width===w&&FIX.height===h?FIX:mk(w,h);G0=Math.max(0,W.MSKDATA.GLOW[l]-W.MSKDATA.PULSE[l])||0;
 for(let p=0;p<2;p++){const x=(p?F:A).getContext('2d');if(!x||!x.setTransform)return;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,w,h);x.setTransform(q,0,0,q,-D.X0*q,D.R*q);x.lineJoin='round';if(!p&&W.UCR&&W.UCDATA&&UCR.ok())for(let u=0;u<UCDATA.U.length;u++){const b=UCDATA.U[u].bay,H=UCDATA.BELLY-UCDATA.BAY_Y;UCR.door(x,u,b[0],b[1]-b[0],H,1);UCR.rim(x,b[0],b[1]-b[0],H)}if(W.JSK&&JSK.joint)JSK.joint(x,0);
  for(let g=0;g<(G0>.01?2:1);g++){if(g){x.globalCompositeOperation='lighter';x.globalAlpha=G0}if(!p)blit(x,s,D.X0,D.X1,0);else parts(x,s)}x.globalCompositeOperation='source-over';x.globalAlpha=1}
 ALL=A;FIX=F;PB=pb;SRC=im}
// a tokok, a gallér, az orrgyűrű; k: a sínekkel együtt (a zárógyűrű helyén a szomszédos sínszakasz)
function parts(x,im,k){const T=D.TOK,E=-D.EDGE,s=D.S0+D.LOCK[0]-.02,e=D.S0+D.LOCK[1]+.02,q=im.height/(2*D.R);blit(x,im,T[0][0],T[0][1],0);blit(x,im,T[1][0],T[1][1],0,E);blit(x,im,D.COL[0],D.COL[1],0);blit(x,im,T[2][0],T[2][1],0,E);blit(x,im,D.NOSE[0],D.X1,0);if(k===0)return;
 const r=(a,b,d)=>x.drawImage(im,(a-D.X0)*q,(E+D.R)*q,(b-a)*q,(D.R-E)*q,a+d,E,b-a,D.R-E);r(T[0][1],s,0);r(s-(e-s),s,e-s);r(e,D.COL[0],0);r(D.COL[1],D.NOSE[0],0)}
// a szeletek a k zárásnál: belülről kifelé, a zárógyűrű utolsónak, végül a tokok fedik el a bent lévő részt
function slices(c,k){for(let i=0;i<3;i++){const s=D.SL[i];for(let j=s.N-1;j>=0;j--){const e=s.FIX+s.DIR*(j+1)*s.STEP,b=e-s.DIR*s.LEN;blit(c,ALL,Math.min(e,b),Math.max(e,b),C.shift(D,i,j,k),-D.EDGE)}}
 parts(c,ALL,0);const L=D.S0+D.LOCK[0],a=Math.max(L,D.TOK[0][1]-C.shift(D,0,D.SL[0].N-1,k));blit(c,ALL,a,D.S0+D.LOCK[1],C.shift(D,0,D.SL[0].N-1,k),D.EDGE)}
const quad=(V,a,b,t,h)=>{const x=V.x;let p=V.lw(a,t);x.moveTo(p[0],p[1]);p=V.lw(b,t);x.lineTo(p[0],p[1]);p=V.lw(b,h);x.lineTo(p[0],p[1]);p=V.lw(a,h);x.lineTo(p[0],p[1]);x.closePath()};
const JKT=W.JKT={off:false,fx:null,D,
 // használható-e: van Pixi-gép, és a szint képe betöltődött
 src(){const G=W.GMACH;return JKT.off||!W.MSK||!G||!G.want||!G.want()||!(W.TBM&&TBM.on&&TBM.on())?null:JKT.im(MSK.hull())},
 im(l){return l<0?null:MSK.img('z',l)},
 // a zárás állása: 0 nyitva … 1 zárva
 v(){const f=JKT.fx;if(f===0)return 0;const k=f===null?(W.MX?MX.sh():0):f;return k>0&&JKT.src()?k:0},
 sealed(){return JKT.v()>=1},
 // rajta van-e a páncél a gépen (a tokok és a gallér nyitva is látszanak)
 up(){return JKT.src()?1:0},
 /* a páncél a gép rétegére; c transzformációja a gép rendszere */
 over(c){const im=JKT.src();if(!im||!common())return;const k=JKT.v(),l=W.MSKC.lv(MSK.hull());build(im,l);if(!ALL)return;const o=W.GMACH&&GMACH.mo||E0,L=lift(),N=D.NECK,st=Number.isFinite(o.stroke)?o.stroke:0,full=k>=1;
  c.save();if(L)c.translate(0,-L);
  /* zárva a rátétekből csak az marad, ami a nyitott oldalakon vagy a fejen van: a páncélból semmi nem lóghat ki */
  if(full){JKT.trim(c);if(st>.01)c.drawImage(NCK,N[0],-N[2],N[1]+st-N[0],2*N[2]);blit(c,ALL,D.X0,D.X1,0)}else{if(k>0){/* ami a tetőn a szeleteknél magasabb, a rácsúszó szelet alá kerül */C.lead(D,k,LD);c.clearRect(D.X0,-9,LD[0]-D.X0,9-D.R+.1);c.clearRect(LD[1],-9,LD[2]-LD[1],9-D.R+.1)}blit(c,FIX,D.X0,D.X1,0);if(k>0)slices(c,k)}
  if(k>0){const g=W.MSKC.glow(W.MSKDATA,l,(o.ts||0)/1000,W.MSK.still())-G0;if(g>.01){c.globalCompositeOperation='lighter';c.globalAlpha=g;blit(c,full?ALL:FIX,D.X0,D.X1,0);c.globalCompositeOperation='source-over';c.globalAlpha=1}
   // hőizzás: a fedett szakaszokra; repedések a zárt tetőn
   if(W.HGL&&o.glow>.02){C.lead(D,k,LD);c.globalCompositeOperation='source-atop';c.globalAlpha=Math.min(.55,.5*o.glow);c.fillStyle=hot(o.glow);if(full)c.fillRect(D.X0,-D.R,D.X1-D.X0,2*D.R);else{c.fillRect(D.X0,-D.R,LD[0]-D.X0,2*D.R);c.fillRect(LD[1],-D.R,LD[2]-LD[1],2*D.R)}c.globalAlpha=1;c.globalCompositeOperation='source-over'}
   if(full)JKT.cracks(c)}
  // a két résfény az orrgyűrűn
  if(W.VL&&W.MLAMP){const P=VL.P;MLAMP.front(c,0,P.front,!!o.lit2,0);MLAMP.front(c,1,P.frontLow,!!o.lit2,0)}
  c.restore()},
 trim(c){c.globalCompositeOperation='destination-in';c.beginPath();for(let i=0;i<D.WIN.length;i++){const w=D.WIN[i];c.rect(w[0]-.05,w[2]-.05,w[1]-w[0]+.1,w[3]-w[2]+.05)}c.rect(D.X1,-4,9,8);c.fill();c.globalCompositeOperation='source-over'},
 cracks(c){let n=0;try{n=S.hp<75?Math.ceil((100-S.hp)/10):0}catch(e){}if(!n||typeof rnd!=='function')return;c.strokeStyle='#0b0c0e';c.lineWidth=.05;c.beginPath();for(let i=0;i<n;i++){const b=-2.1-rnd(i+3)*10;c.moveTo(b,-1.96);c.lineTo(b+.24,-1.78);c.lineTo(b-.08,-1.55)}c.stroke()},
 /* kanyarban a gallér lamellái legyezőszerűen kitöltik a két fél közti rést (js/jskin.js bellows helyett); x a gép rendszere, b a hátsó tag elfordulása */
 fan(x,b){const im=JKT.src();if(!im)return false;const M=D.LAM,n=M[3],q=im.height/(2*D.R),J=W.JSKDATA,hx=J.HX,d0=J.CUT_R-hx,d1=J.CUT_F-hx,st=(d1-d0)/n,w=Math.min(M[1],st+Math.abs(b)/n*M[2]+.12),h=M[2];
  for(let i=n-1;i>=0;i--){const a=C.fan(b,i,n),d=d0+st*(i+.5);x.save();x.translate(hx+d*Math.cos(a),d*Math.sin(a));x.rotate(a);const r=st*.5+.03;x.fillStyle='#0b0d10';x.fillRect(r-w,-h-.05,w,2*h+.1);x.drawImage(im,(M[0]+M[1]-w)*q,(D.R-h)*q,w*q,2*h*q,r-w,-h,w,2*h);x.restore()}return true},
 /* a fékpofák (js/jskin.js hw); a kormányhengerek a páncél képén vannak. Nyitott tetőnél a felső pofa az orrtok és az orrgyűrű közt látszik, amíg a szelet rá nem ér; kitolva a páncél résein át jönnek ki */
 hw(x,b,tl){const k=JKT.v(),A=W.JSK,P=D.PAD,u=W.ARM?ARM.e:1,w=(P.A[1]-P.A[0])/2,q=Math.min(1,u/P.U);
  if(!A.fall||!(u>0)){if(k>=1)return;const a=C.lead(D,k,LD)[2];if(!(a<D.NOSE[0]))return;x.save();if(tl)x.translate(0,-tl);x.lineJoin='round';x.beginPath();x.rect(Math.max(a,D.TOK[2][1]),-9,D.NOSE[0]-Math.max(a,D.TOK[2][1]),8);x.clip();A.shield(x,-1,A.e[0],A.g[0],A.in<0?A.ht:0);x.restore();return}
  for(let sd=-1;sd<=1;sd+=2){const K=P.CLIP[sd>0?1:0],y=sd>0?K:-K-P.LID;x.fillStyle='#07080a';x.fillRect(P.A[0],y,2*w,P.LID);x.save();x.lineJoin='round';x.beginPath();x.rect(-7,sd>0?K:-K-3,6,3);x.clip();A.shield(x,sd,C.pad(D,A.e[sd>0?1:0],u),0,A.ht);x.restore();
   // a rés két toló fedele hátra-, illetve előrecsúszva
   for(let k=0;k<2;k++){const a=k?P.A[0]+w+w*q*.96:P.A[0]-w*q*.96;x.fillStyle='#0c0d10';x.fillRect(a-.02,y-.02,w+.04,P.LID+.04);x.fillStyle='#7d868e';x.fillRect(a,y,w,P.LID)}}},
 /* világ-rétegű rátét az [a0, a1] szakaszon: 0 szabad, 1 teljesen fedett (ne rajzold), 2 kivágás beállítva (a hívó a végén restore). A nyitott oldal zárva is látszik, a zárógyűrű kivételével */
 cut(V,a0,a1){const k=JKT.v();if(!(k>0))return 0;C.lead(D,k,LD);const n=C.open(D,LD,a0,a1,OP),x=V.x,g0=LD[0]+D.LOCK[0],g1=LD[0]+D.LOCK[1];let any=n>0;for(let i=0;i<D.WIN.length;i++)if(D.WIN[i][1]>a0&&D.WIN[i][0]<a1)any=true;if(!any)return 1;
  x.save();x.beginPath();for(let i=0;i<n;i++)quad(V,OP[i*2],OP[i*2+1],-6,D.WIN[0][2]);
  for(let i=0;i<D.WIN.length;i++){const w=D.WIN[i],a=Math.max(a0,w[0]),b=Math.min(a1,w[1]);if(!(b>a))continue;if(g1>a&&g0<b){if(g0>a)quad(V,a,g0,w[2],w[3]);if(g1<b)quad(V,g1,b,w[2],w[3])}else quad(V,a,b,w[2],w[3])}x.clip();return 2},
 // zárt páncélnál a gáz és a kabin levegője a fedélzeti nyíláson, a motor füstje a faron jön ki; egyébként az eredeti hely
 vent(lw,a,b){return JKT.sealed()?lw(D.VENT[0],D.VENT[1]):lw(a,b)},
 flue(lw,a,b){return JKT.sealed()?lw(D.FLUE[0],D.FLUE[1]):lw(a,b)}
};
try{JKT.off=!!(W.localStorage&&W.localStorage.getItem('du_jkt')==='0')}catch(e){}
})(typeof window!=='undefined'?window:globalThis);
