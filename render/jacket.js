/* DrillBear – v8.20: páncélhüvely (JKT). Fúrás közben három, egymásra csúszó hüvely zárja körbe a gépet, a csuklónál lamellás gallérral.
   • v8.22 (tulajdonosi döntés: a páncél ne takarja el a gépet): a hüvelyen keretes nyílások vannak (data/machskin.js JKT.WIN), rajtuk át a valódi gép látszik.
   • A zárás állását a js/mechfx.js adja (MX.cl), a hüvelyek helyét a core/gfx/jacket.js (JKTC), a képet a tools/machskin.py (assets/skin/z<szint>.webp).
   • JKT.over: a hüvely a gép kép-rétegére (index.html OUTL); zárt állapotban a futómű el sem készül (render/machbake.js), a rátétekből csak a nyílásokban és a fejen lévő rész marad (JKT.trim).
   • JKT.cut: a géptől külön rajzolt részek (gáztartály, palack, generátor, munkahengerek) fedetlen darabja, zárva a nyílásokra vágva. A páncélból csak a fékpofák nyúlnak ki (JKT.hw).
   • JKT.fx: a jelenetek és a sütött képek állása (0 nyitott, 1 zárt; null: a játéké).
   Kép nélkül (vagy Pixi nélkül) a régi burkolat él (js/bitgfx.js BG.shell). Képkockánként nincs foglalás. */
(function(W){
'use strict';
const D=W.MSKDATA&&W.MSKDATA.JKT,C=W.JKTC;if(!D||!C)return;
W.MODS=W.MODS||[];W.MODS.push('jacket');
const LD=new Float64Array(3),OP=new Float64Array(6),E0=Object.freeze({}),PXM=96,cl=(v,a,b)=>v<a?a:v>b?b:v;
const lv=()=>{try{return S.u.h|0}catch(e){return 0}},lift=()=>W.TBM&&TBM.on&&TBM.on()&&Number.isFinite(TBM.L)?TBM.L:0;
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
let LIP=null,NCK=null,HOT=null,CUTC=null,CUTI=null;
// a csúszó él és a nyak képe: függőleges, hengeres árnyalás; egyszer sül
function strip(w,S){const c=mk(w,128),x=c.getContext('2d');if(!x)return c;const g=x.createLinearGradient(0,0,0,128);for(let i=0;i<S.length;i+=2)g.addColorStop(S[i],S[i+1]);x.fillStyle=g;x.fillRect(0,0,w,128);return c}
function common(){if(LIP||typeof document==='undefined')return!!LIP;
 LIP=strip(18,[0,'#2a2e33',.1,'#7d868e',.24,'#f2f5f7',.36,'#a9b1b9',.7,'#4a5057',1,'#121417']);const x=LIP.getContext('2d');if(x){x.fillStyle='rgba(8,9,11,.85)';x.fillRect(0,0,2,128);x.fillRect(16,0,2,128);x.fillStyle='rgba(255,255,255,.25)';x.fillRect(4,0,2,128)}
 NCK=strip(8,[0,'#0c0d0f',.16,'#3a4047',.28,'#8d959d',.42,'#4b5259',.8,'#1a1d21',1,'#060708']);return true}
// a hőizzás színe 16 lépcsőben (HGL.col), hogy ne készüljön képkockánként szöveg
function hot(g){if(!HOT)HOT=new Array(17).fill('');const i=Math.round(cl(g,0,1.2)/1.2*16);return HOT[i]||(HOT[i]=HGL.col(i/16*1.2,1))}
// a kép [a, b] szakasza (gép-m) da-val eltolva
function blit(c,im,a,b,da){const q=im.height/(2*D.R),w=b-a;if(!(w>1e-3))return;c.drawImage(im,(a-D.X0)*q,0,w*q,im.height,a+da,-D.R,w,2*D.R)}
/* v8.22: a hüvely képe a nyílásokkal; szintenként egyszer készül (CUTI: a forráskép, amelyből a mostani készült) */
function holes(im){if(CUTI===im&&CUTC)return CUTC;const q=im.height/(2*D.R),c=CUTC||mk(im.width,im.height),x=c.getContext('2d');if(!x||!x.setTransform)return im;c.width=im.width;c.height=im.height;x.drawImage(im,0,0);x.setTransform(q,0,0,q,-D.X0*q,D.R*q);
 const box=(w,e)=>{const l=w[0]-e,t=-w[2]-e,r=w[1]+e,b=w[2]+e,R=D.WIN_R+e;x.beginPath();x.moveTo(l+R,t);x.arcTo(r,t,r,b,R);x.arcTo(r,b,l,b,R);x.arcTo(l,b,l,t,R);x.arcTo(l,t,r,t,R);x.closePath()};
 for(const w of D.WIN){const F=D.WIN_F;x.lineWidth=F*2;x.strokeStyle='rgba(8,9,11,.6)';box(w,F*1.4);x.stroke();// a perem árka, majd a fémkeret: felül fény, alul árnyék
  const g=x.createLinearGradient(0,-w[2]-F,0,w[2]+F);g.addColorStop(0,'rgba(255,255,255,.5)');g.addColorStop(.25,'rgba(255,255,255,.18)');g.addColorStop(1,'rgba(0,0,0,.35)');x.strokeStyle=g;box(w,F*.8);x.stroke();
  x.globalCompositeOperation='destination-out';x.fillStyle='#000';box(w,0);x.fill();x.globalCompositeOperation='source-over';
  x.save();box(w,0);x.clip();const s=x.createLinearGradient(0,-w[2],0,-w[2]+D.WIN_SH);s.addColorStop(0,'rgba(0,0,0,.7)');s.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=s;x.fillRect(w[0],-w[2],w[1]-w[0],D.WIN_SH);
  const u=x.createLinearGradient(w[0],0,w[0]+D.WIN_SH*.7,0);u.addColorStop(0,'rgba(0,0,0,.5)');u.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=u;x.fillRect(w[0],-w[2],D.WIN_SH*.7,2*w[2]);x.restore();
  x.strokeStyle='#08090b';x.lineWidth=.035;box(w,0);x.stroke();
  const n=Math.max(2,Math.round((w[1]-w[0])/.62));for(let i=0;i<=n;i++)for(let s=-1;s<=1;s+=2){const a=w[0]+.12+(w[1]-w[0]-.24)*i/n,b=s*(w[2]+.2);x.fillStyle='#0a0b0d';x.beginPath();x.arc(a,b,.06,0,7);x.fill();x.fillStyle='rgba(214,222,230,.85)';x.beginPath();x.arc(a-.01,b-.013,.038,0,7);x.fill()}}
 x.setTransform(1,0,0,1,0,0);CUTC=c;CUTI=im;return c}
const lip=(c,x,r)=>c.drawImage(LIP,x-D.LIP,-r-.05,2*D.LIP,2*r+.1);
const quad=(V,a,b,h)=>{const x=V.x;let p=V.lw(a,-h);x.moveTo(p[0],p[1]);p=V.lw(b,-h);x.lineTo(p[0],p[1]);p=V.lw(b,h);x.lineTo(p[0],p[1]);p=V.lw(a,h);x.lineTo(p[0],p[1]);x.closePath()};
const JKT=W.JKT={off:false,fx:null,D,
 // használható-e: van Pixi-gép, és a szint képe betöltődött
 src(){const G=W.GMACH;return JKT.off||!W.MSK||!G||!G.want||!G.want()||!(W.TBM&&TBM.on&&TBM.on())?null:MSK.img('z',lv())},
 // a zárás állása: 0 nyitva … 1 zárva
 v(){const f=JKT.fx;if(f===0)return 0;const k=f===null?(W.MX?MX.sh():0):f;return k>0&&JKT.src()?k:0},
 sealed(){return JKT.v()>=1},
 /* a hüvely a gép rétegére; c transzformációja a gép rendszere */
 over(c){const k=JKT.v();if(!(k>0)||!common())return;const im=holes(JKT.src()),o=W.GMACH&&GMACH.mo||E0,L=lift(),N=D.NECK,st=Number.isFinite(o.stroke)?o.stroke:0,l=lv(),still=W.MSK.still(),g=W.MSKC.glow(W.MSKDATA,l,(o.ts||0)/1000,still);
  c.save();if(L)c.translate(0,-L);const full=k>=1;
  /* zárva a rátétekből csak az marad, ami a nyílásokban vagy a fejen van: a páncélból semmi nem lóghat ki */
  if(full)JKT.trim(c);
  if(full){if(st>.01)c.drawImage(NCK,N[0],-N[2],N[1]+st-N[0],2*N[2]);LD[0]=D.X0;LD[1]=D.S1;LD[2]=D.X1}else C.lead(D,k,LD);
  for(let p=0;p<(g>.01?2:1);p++){if(p){c.globalCompositeOperation='lighter';c.globalAlpha=g}
   if(full)blit(c,im,D.X0,D.X1,0);else{blit(c,im,LD[0],D.S0,0);const m=D.S1-LD[1],n=D.X1-LD[2];blit(c,im,D.S0+m,D.S1,-m);blit(c,im,D.S1+n,D.X1,-n)}}
  c.globalCompositeOperation='source-over';c.globalAlpha=1;
  // ami a páncélra kerül: hőizzás, festett csík, repedések, sérülések
  if(!full){c.beginPath();c.rect(LD[0],-3,LD[1]-LD[0],6);c.rect(D.S1,-3,Math.max(0,LD[2]-D.S1),6);c.save();c.clip()}
  if(W.HGL&&o.glow>.02){c.globalCompositeOperation='source-atop';c.globalAlpha=Math.min(.55,.5*o.glow);c.fillStyle=hot(o.glow);c.fillRect(D.X0,-D.R,D.X1-D.X0,2*D.R);c.globalAlpha=1;c.globalCompositeOperation='source-over'}
  try{if(W.PNT)PNT.mach(c);JKT.cracks(c);if(W.DMG&&full)DMG.mach(c,o)}catch(e){if(W.DBG)DBG.err='hüvely: '+(e.message||e)}
  if(!full){c.restore();const a=Math.min(1,k*10);c.globalAlpha=a;lip(c,D.S0,1.92);if(LD[2]>D.S1+.02)lip(c,D.S1,2.04);c.globalAlpha=1;
   if(LD[0]<D.S0-.02&&LD[0]>D.X0+.02)lip(c,LD[0],Math.min(1.86,1.18+(LD[0]-D.X0)*.95));if(LD[1]>D.S0+.02&&LD[1]<D.S1-.02)lip(c,LD[1],1.93);if(LD[2]>D.S1+.02)lip(c,LD[2],2.08)}
  // a két résfény az orrgyűrűn
  if(W.VL&&W.MLAMP&&(full||LD[2]>D.LAMP_X+.1)){const P=VL.P;MLAMP.front(c,0,P.front,!!o.lit2,0);MLAMP.front(c,1,P.frontLow,!!o.lit2,0)}
  c.restore()},
 trim(c){c.globalCompositeOperation='destination-in';c.beginPath();for(let i=0;i<3;i++){const w=D.WIN[i];c.rect(w[0]-.05,-w[2]-.05,w[1]-w[0]+.1,2*w[2]+.1)}c.rect(D.X1,-4,9,8);c.fill();c.globalCompositeOperation='source-over'},
 cracks(c){let n=0;try{n=S.hp<75?Math.ceil((100-S.hp)/10):0}catch(e){}if(!n||typeof rnd!=='function')return;c.strokeStyle='#0b0c0e';c.lineWidth=.05;c.beginPath();for(let i=0;i<n;i++){const b=-1.8-rnd(i+3)*2.6;c.moveTo(b,-1.65);c.lineTo(b+.3,-.7);c.lineTo(b-.1,-.2)}c.stroke()},
 /* kanyarban a gallér lamellái legyezőszerűen kitöltik a két fél közti rést (js/jskin.js bellows helyett); x a gép rendszere, b a hátsó tag elfordulása */
 fan(x,b){const im=JKT.src();if(!im)return false;const M=D.LAM,n=M[3],q=im.height/(2*D.R),J=W.JSKDATA,hx=J.HX,d0=J.CUT_R-hx,d1=J.CUT_F-hx,st=(d1-d0)/n,w=Math.min(M[1],st+Math.abs(b)/n*M[2]+.12),h=M[2];
  for(let i=n-1;i>=0;i--){const a=C.fan(b,i,n),d=d0+st*(i+.5);x.save();x.translate(hx+d*Math.cos(a),d*Math.sin(a));x.rotate(a);const r=st*.5+.03;x.fillStyle='#0b0d10';x.fillRect(r-w,-h-.05,w,2*h+.1);x.drawImage(im,(M[0]+M[1]-w)*q,(D.R-h)*q,w*q,2*h*q,r-w,-h,w,2*h);x.restore()}return true},
 /* a géppel együtt mozgó szerelvény (js/jskin.js hw): zárás közben csak a fedetlen rész, zárva csak a kitolt fékpofák a hüvely résein át */
 hw(x,b,tl){const k=JKT.v(),A=W.JSK;if(k<1){C.lead(D,k,LD);const n=C.open(D,LD,-15,-.5,OP);if(!n)return;x.save();x.beginPath();for(let i=0;i<n;i++)x.rect(OP[i*2],-9,OP[i*2+1]-OP[i*2],18);x.clip();A.hw0(x,b,tl);x.restore();return}
  if(!A.fall)return;const P=D.PAD,u=W.ARM?ARM.e:1,w=(P.A[1]-P.A[0])/2,q=Math.min(1,u/P.U);if(!(u>0))return;
  for(let sd=-1;sd<=1;sd+=2){const y=sd>0?P.CLIP:-P.CLIP-P.LID;x.fillStyle='#07080a';x.fillRect(P.A[0],y,2*w,P.LID);x.save();x.lineJoin='round';x.beginPath();x.rect(-7,sd>0?P.CLIP:-P.CLIP-3,6,3);x.clip();A.shield(x,sd,C.pad(D,A.e[sd>0?1:0],u),0,A.ht);x.restore();
   // a rés két toló fedele hátra-, illetve előrecsúszva
   for(let k=0;k<2;k++){const a=k?P.A[0]+w+w*q*.96:P.A[0]-w*q*.96;x.fillStyle='#0c0d10';x.fillRect(a-.02,y-.02,w+.04,P.LID+.04);x.fillStyle='#7d868e';x.fillRect(a,y,w,P.LID)}}},
 /* világ-rétegű rátét az [a0, a1] szakaszon: 0 szabad, 1 teljesen fedett (ne rajzold), 2 kivágás beállítva (a hívó a végén restore); zárva a nyílások maradnak */
 cut(V,a0,a1){const k=JKT.v();if(!(k>0))return 0;C.lead(D,k,LD);const n=k>=1?0:C.open(D,LD,a0,a1,OP),x=V.x;if(n===1&&OP[1]-OP[0]>a1-a0-1e-3)return 0;let any=n>0;for(let i=0;i<3;i++)if(D.WIN[i][1]>a0&&D.WIN[i][0]<a1)any=true;if(!any)return 1;
  x.save();x.beginPath();for(let i=0;i<n;i++)quad(V,OP[i*2],OP[i*2+1],6);for(let i=0;i<3;i++){const w=D.WIN[i],a=Math.max(a0,w[0]),b=Math.min(a1,w[1]);if(b>a)quad(V,a,b,w[2])}x.clip();return 2},
 // zárt páncélnál a gáz és a kabin levegője a fedélzeti nyíláson, a motor füstje a faron jön ki; egyébként az eredeti hely
 vent(lw,a,b){return JKT.sealed()?lw(D.VENT[0],D.VENT[1]):lw(a,b)},
 flue(lw,a,b){return JKT.sealed()?lw(D.FLUE[0],D.FLUE[1]):lw(a,b)}
};
try{JKT.off=!!(W.localStorage&&W.localStorage.getItem('du_jkt')==='0')}catch(e){}
})(typeof window!=='undefined'?window:globalThis);
