/* DrillUp – a forgó fúrófej rajza (v6.15 F): sötét horony + fényes acél spirálélek, keményfém fogak, vándorló csillanás.
   • A fázis a SPIN (core/physics/bitspin.js) kirajzolt fázisa: ω = 2π·RPM/60, képkockánként legfeljebb DMAX élperiódus
     (nincs kocsikerék-hatás). Nagy fordulaton elmosódó sáv + a mozgás irányával ellentétes, halványuló nyomvonal: az élek
     haladási iránya mindig kivehető, a fej sosem tűnik állónak.
   • A kúp a VART fej-sprite (assets/veh/head*.svg) geometriája: az alap x = XB, a csúcs XTIP, sugár RB; él k: a = φ + k·2π/6 + TW·t,
     y = r(x)·sin a, látható, ha cos a > 0 (a néző felé fordul).
   • Klasszikus téma: a fej-sprite után azonnal rajzol. Dioráma: a gép réz-színezése (HMACH.grade) után, hogy az acél acél maradjon:
     OUTL / OUTLpx / MLAY: begin(HM) a rajz előtt, post(c, m) a színezés után (a fej helye: a gép rendszere + (stroke, −LF)).
   • dome(): a régi kupolás fej (js/bitgfx.js – közeli nézet, főmenü) éleihez ugyanez a rajzoló.
   Zero-GC: Float32Array mintapontok, előre kevert színtáblák, nincs closure / tömb / szöveg-összefűzés képkockánként. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('headfx');
const T=()=>W.THEMEDATA&&W.THEMEDATA.HEADFX;
const TAU=2*Math.PI,NE=6,NSM=32,EP=new Float32Array(NE*(NSM+1)*3);
const cl=(v,a,b)=>v<a?a:v>b?b:v;
// hex-keverés (csak a színtáblák egyszeri építésénél)
const hx=c=>[parseInt(c.substr(1,2),16),parseInt(c.substr(3,2),16),parseInt(c.substr(5,2),16)];
function lerp(a,b,t){const A=hx(a),B=hx(b);return 'rgb('+Math.round(A[0]+(B[0]-A[0])*t)+','+Math.round(A[1]+(B[1]-A[1])*t)+','+Math.round(A[2]+(B[2]-A[2])*t)+')'}
const NQ=9;let LUT=null;// LUT[szerep][hőfok 0..8]: körvonal, acél, csiszolt sáv
function lut(){if(LUT)return LUT;const t=T();if(!t)return null;LUT=[[],[],[]];for(let r=0;r<3;r++)for(let q=0;q<NQ;q++)LUT[r].push(lerp(t.EDGE[r],t.HOT[r],q/(NQ-1)));return LUT}
const HEADFX={defer:false,pend:false,
 // a legutóbbi fő gépi fej állapota (a halasztott rajzhoz)
 s:{ph:0,blur:0,adv:0,heat:0,wear:0,stroke:0,lf:0},
 begin(HM){HEADFX.defer=!!HM;HEADFX.pend=false},
 // a mach hívja a fej rajza után (x: a fej transzformációja); halasztás nélkül azonnal rajzol
 mark(x,ph,blur,adv,heat,wear,stroke,lf){const s=HEADFX.s;s.ph=ph;s.blur=blur;s.adv=adv;s.heat=heat;s.wear=wear;s.stroke=stroke;s.lf=lf;
  if(HEADFX.defer){HEADFX.pend=true;return}HEADFX.top(x,ph,blur,adv,heat,wear,false)},
 // v8.02: a domború fej képkockája; amíg nincs betöltve, a régi, rajzolt élek
 top(x,ph,blur,adv,heat,wear,sm){if(!(W.VART&&VART.spin&&VART.spin(x,ph,heat)))HEADFX.cone(x,ph,blur,adv,heat,wear,sm)},
 // a színezés után: c transzformációja = a gép rendszere (vagy m, ha megadva)
 post(c,m){const was=HEADFX.pend;HEADFX.pend=false;HEADFX.defer=false;if(!was)return;const s=HEADFX.s;c.save();if(m)c.setTransform(m.a,m.b,m.c,m.d,m.e,m.f);
  if(s.lf)c.translate(0,-s.lf);c.translate(s.stroke,0);if(W.MATFX)MATFX.front(c);HEADFX.top(c,s.ph,s.blur,s.adv,s.heat,s.wear,true);c.restore()},
 // a spirál-élek pontjai: EP[(k·(NS+1)+i)·3 + 0..2] = x, y, cos a (a néző felé fordulás); prof 0 = kúp, 1 = kupola
 pts(ph,prof,ns){const t=T();if(!t)return 0;const n=Math.min(NSM,ns|0),P=TAU/NE;
  for(let k=0;k<NE;k++)for(let i=0;i<=n;i++){const u=i/n,o=(k*(NSM+1)+i)*3;let px,r,a;
   if(prof){const tt=u*.95;px=-1.6+1.6*tt;r=1.85*Math.sqrt(1-tt*tt);a=ph+k*P+tt*2.6}
   else{px=t.XB+(t.XT-t.XB)*u;r=t.RB*(t.XTIP-px)/(t.XTIP-t.XB);a=ph+k*P+t.TW*u}
   EP[o]=px;EP[o+1]=r*Math.sin(a);EP[o+2]=Math.cos(a)}
  return n},
 // egy él vonala (csak a látható szakaszok); dx, dy: eltolás
 path(x,k,n,dx,dy){x.beginPath();let on=false;for(let i=0;i<=n;i++){const o=(k*(NSM+1)+i)*3;if(EP[o+2]>0){if(on)x.lineTo(EP[o]+dx,EP[o+1]+dy);else{x.moveTo(EP[o]+dx,EP[o+1]+dy);on=true}}else on=false}},
 // az élek (nyomvonallal), fogak és csillanás – a hívó vágja a fej alakjára
 edges(x,ph,blur,adv,heat,wear,prof){const t=T(),L=lut();if(!t||!L)return;const hq=Math.round(cl((heat-.3)/.9,0,1)*(NQ-1)),wr=cl(wear,0,1);
  x.lineCap='round';x.lineJoin='round';const ga=x.globalAlpha;
  // nyomvonal: a korábbi fázisok (a forgásiránnyal szemben), halványulva – az irány nagy fordulaton is látszik
  if(blur>.01){const nt=t.NT|0,st=adv*t.TRAIL_K/Math.max(1,nt);x.strokeStyle=L[1][hq];x.lineWidth=t.EDGE_W[1];
   for(let j=nt;j>=1;j--){const n=HEADFX.pts(ph-j*st,prof,t.NS);x.globalAlpha=ga*t.TRAIL_A*blur*(1-j/(nt+1));for(let k=0;k<NE;k++){HEADFX.path(x,k,n,0,0);x.stroke()}}}
  const n=HEADFX.pts(ph,prof,t.NS);
  x.globalAlpha=ga;x.strokeStyle=L[0][hq];x.lineWidth=t.EDGE_W[0];for(let k=0;k<NE;k++){HEADFX.path(x,k,n,.03,.04);x.stroke()}
  x.strokeStyle=L[1][hq];x.lineWidth=t.EDGE_W[1];for(let k=0;k<NE;k++){HEADFX.path(x,k,n,0,0);x.stroke()}
  x.globalAlpha=ga*(1-.65*wr);x.strokeStyle=L[2][hq];x.lineWidth=t.EDGE_W[2];for(let k=0;k<NE;k++){HEADFX.path(x,k,n,-.025,-.03);x.stroke()}x.globalAlpha=ga;
  // keményfém fogak az élen (a néző felé fordulók nagyobbak) – a forgással vándorolnak
  const TT=t.TOOTH_T;for(let k=0;k<NE;k++)for(let m=0;m<TT.length;m++){const fi=TT[m]*n,i=Math.floor(fi),o=(k*(NSM+1)+Math.min(n,i))*3,c=EP[o+2];if(!(c>.08))continue;
   const px=EP[o],py=EP[o+1],r=t.TOOTH_R*(.55+.45*c);x.fillStyle=t.TOOTH_D;x.beginPath();x.moveTo(px-r*1.15,py+r*.85);x.lineTo(px+r*1.15,py+r*.85);x.lineTo(px,py-r*1.2);x.closePath();x.fill();
   x.fillStyle=t.TOOTH;x.beginPath();x.moveTo(px-r*.8,py+r*.55);x.lineTo(px+r*.8,py+r*.55);x.lineTo(px,py-r*.8);x.closePath();x.fill()}
  // csillanás: az élen ott, ahol a felület normálisa a fény felé néz – a fázissal együtt vándorol
  let bo=-1,bs=t.GLINT_TH;for(let k=0;k<NE;k++)for(let i=1;i<n;i++){const o=(k*(NSM+1)+i)*3,c=EP[o+2];if(c<=0)continue;const sn=Math.sqrt(Math.max(0,1-c*c))*(EP[o+1]<0?-1:1),sp=c*-t.LX*.6+(-sn)*-t.LY*.9;if(sp>bs){bs=sp;bo=o}}
  if(bo>=0){const g=(bs-t.GLINT_TH)/Math.max(1-t.GLINT_TH,1e-6),R=t.GLINT_R*(.5+.5*g),px=EP[bo],py=EP[bo+1];x.globalCompositeOperation='lighter';x.globalAlpha=ga*cl(g*1.4,0,1);x.fillStyle=t.GLINT;x.strokeStyle=t.GLINT;x.lineWidth=.03;
   x.beginPath();x.arc(px,py,R*.28,0,TAU);x.fill();x.beginPath();x.moveTo(px-R,py);x.lineTo(px+R,py);x.moveTo(px,py-R);x.lineTo(px,py+R);x.stroke();x.globalCompositeOperation='source-over';x.globalAlpha=ga}},
 // a kúpos fej (VART sprite fölé): sötét horony, megvilágított felső oldal, elmosódó sáv, élek
 cone(x,ph,blur,adv,heat,wear,graded){const t=T();if(!t)return;x.save();x.beginPath();x.moveTo(t.XB,-t.RB);x.lineTo(t.XTIP,0);x.lineTo(t.XB,t.RB);x.closePath();x.clip();
  const w=t.XTIP-t.XB+.2;if(graded){x.globalCompositeOperation='color';x.globalAlpha=t.STEEL_A;x.fillStyle=t.STEEL;x.fillRect(t.XB-.1,-t.RB,w,2*t.RB);x.globalCompositeOperation='source-over'}
  x.globalAlpha=t.GROOVE_A;x.fillStyle=t.GROOVE;x.fillRect(t.XB-.1,-t.RB,w,2*t.RB);
  x.globalAlpha=t.FLANK_A;x.fillStyle=t.FLANK;x.beginPath();x.moveTo(t.XB,-t.RB);x.lineTo(t.XTIP,0);x.lineTo(t.XB,-t.RB*.15);x.closePath();x.fill();
  if(blur>.01){x.globalAlpha=t.BLUR_A*blur;x.fillStyle=t.BLUR_C;x.fillRect(t.XB-.1,-t.RB,w,2*t.RB)}
  x.globalAlpha=1;HEADFX.edges(x,ph,blur,adv,heat,wear,0);x.restore()}
};
W.HEADFX=HEADFX;
if(typeof W.on==='function')on('frame',()=>{HEADFX.defer=false;HEADFX.pend=false});
})(typeof window!=='undefined'?window:globalThis);
