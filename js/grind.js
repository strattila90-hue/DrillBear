/* Drill Up – élethű kőzetbontás a fúrófej előtt (a régi „lebegő sokszög” front helyett).
   • A fej domború kontúrja mentén lágy szélű zúzalék, benne a fejjel együtt keringő, hátrafelé sodródó kőszemek (render/crush.js).
   • A fej előtti ép kőzetben hajszálrepedések nőnek, kisebb lapok pattannak le (spalling), és beleesnek az áramba.
   • Rétegszínű por gomolyog a fej két oldalán.
   • Súrlódási izzás a vágóéleken (hő szerint), kemény kőzetben / túlhevülésnél ívelt, izzó szikrák a vágóélekről.
   Minden determinisztikus (idő + hash), nincs új részecske-állapot, így nem villog és nem lassul. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('grind');
const h=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)};
const cl=(v,a,b)=>v<a?a:v>b?b:v;
/* v6.13 zero-GC: a feldolgozott színek gyorsítótárban (ugyanaz a tömb ugyanarra a színre), a szövegek a COLC-ből */
const RGBC=new Map(),DEF_RGB=[150,130,105];
const rgb=c=>{if(typeof c!=='string'||c[0]!=='#'||c.length<7)return DEF_RGB;let v=RGBC.get(c);if(!v){v=[1,3,5].map(k=>parseInt(c.substr(k,2),16));if(RGBC.size>64)RGBC.clear();RGBC.set(c,v)}return v};
const CS=(r,g,b)=>W.COLC?COLC.rgb(r,g,b):'rgb('+(r|0)+','+(g|0)+','+(b|0)+')',CA=v=>W.COLC?COLC.a(v):Math.round(v*1000)/1000;
const sh=(c,f)=>{const r=c[0],g=c[1],b=c[2];return f<0?CS(r*(1+f)|0,g*(1+f)|0,b*(1+f)|0):CS(r+(255-r)*f|0,g+(255-g)*f|0,b+(255-b)*f|0)};
/* a fúrófej elülső kontúrja (gép-lokális méter): s∈[-1,1] a két oldal között, s=0 a csúcs.
   v8.08: a domború fej valódi körvonala (data/jturn.js CONE: a csúcstól a legszélesebb pontig, egyenletes ívhosszal) – a régi, hegyes kúp
   vonalán a törmeléksáv letakarta a kupola két oldalát, és a fej fúrás közben hegyesnek látszott. */
const NP=32,PX=new Float64Array(NP+1),PY=new Float64Array(NP+1);let BX=-1.02,BY=2.08,PR=false;
function prof(){const C=W.JTDATA&&W.JTDATA.CONE;if(!C||C.length<3)return false;let w=0;for(let i=1;i<C.length;i++)if(C[i][1]>C[w][1])w=i;const n=C.length-1;let L=0;
 for(let i=n;i>w;i--)L+=Math.hypot(C[i][0]-C[i-1][0],C[i][1]-C[i-1][1]);let k=n,a=0;
 for(let q=0;q<=NP;q++){const t=L*q/NP;let l=Math.hypot(C[k][0]-C[k-1][0],C[k][1]-C[k-1][1]);while(k-1>w&&a+l<t){a+=l;k--;l=Math.hypot(C[k][0]-C[k-1][0],C[k][1]-C[k-1][1])}const f=cl((t-a)/Math.max(l,1e-6),0,1);PX[q]=C[k][0]+(C[k-1][0]-C[k][0])*f;PY[q]=C[k][1]+(C[k-1][1]-C[k][1])*f}
 PY[0]=0;BX=PX[NP];BY=PY[NP];return true}
/* v6.13 zero-GC: az eredmény egy újrahasznosított tömb (a hívók azonnal szétbontják); v8.56: Float64Array, hogy a törtek ne külön objektumok legyenek */const CO=new Float64Array(4);
/* v8.56: a gép méteres rendszeréből a képre vivő átalakítás: X = M0 + M2·a + M4·b, Y = M1 + M3·a + M5·b. A V.lw a csukló előtt (ide esik a fej egész környéke) elsőfokú, ezért három pontja meghatározza; pontonként nincs függvényhívás */const M=new Float64Array(6);
function mat(lw,so){let p=lw(so,0);const X=p[0],Y=p[1];M[0]=X;M[1]=Y;p=lw(so+1,0);M[2]=p[0]-X;M[3]=p[1]-Y;p=lw(so,1);M[4]=p[0]-X;M[5]=p[1]-Y}
function cont(s){if(!PR)PR=prof();const a=Math.min(1,Math.abs(s)),sg=s<0?-1:1,o=CO;
 if(Math.abs(s)<=1&&PR){const u=a*NP,i=Math.min(NP-1,u|0),f=u-i,p=Math.max(0,i-1),q=Math.min(NP,i+2);o[0]=PX[i]+(PX[i+1]-PX[i])*f;o[1]=sg*(PY[i]+(PY[i+1]-PY[i])*f);
  /* kifelé mutató normális a simított érintőből; a csúcson egyenesen előre */const dx=PX[q]-PX[p],dy=PY[q]-PY[p],l=Math.sqrt(dx*dx+dy*dy)||1,k=Math.min(1,a*6);let nx=dy/l*k+1-k,ny=-dx/l*k;const m=Math.sqrt(nx*nx+ny*ny)||1;o[2]=nx/m;o[3]=sg*ny/m;return o}
 // a fej mögött: a fal mentén hátra
 const e=Math.max(0,Math.abs(s)-1);o[0]=BX-e*3.2;o[1]=sg*BY;o[2]=0;o[3]=sg;return o}
const CK=new Float64Array(12),SK=new Float64Array(16);
const DUST=new Map();
function puff(col){let c=DUST.get(col);if(c)return c;if(typeof document==='undefined')return null;c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');if(!g)return null;
 const r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,`rgba(${col},.55)`);r.addColorStop(.5,`rgba(${col},.22)`);r.addColorStop(1,`rgba(${col},0)`);g.fillStyle=r;g.fillRect(0,0,64,64);if(DUST.size>16)DUST.clear();DUST.set(col,c);return c}
const GRD={st:0,
 on(){return true},
 // V.grd (opcionális, pl. a főmenü jelenete): {hard,heat,rt,col,so} – ekkor a játékállapottól függetlenül rajzol
 world(V){const F=V.grd;if(!V.dr||!V.lw||!(F||(W.FACE&&FACE.active())))return;const x=V.x,K=V.K||10,T=(V.ts||0)/1e3,q=W.Gov?Gov.q:2;
  const hard=F?F.hard:FACE.hard(),heat=F?F.heat:typeof HEAT!=='undefined'?cl(HEAT,0,1.3):0,rt=F?F.rt:cl((typeof rate!=='undefined'?rate:8)/14,0,1),stall=!F&&typeof STALL!=='undefined'&&Date.now()-STALL<500;
  const L=F?null:typeof layer==='function'?layer(S.depth):null,base=rgb(F?F.col:L?L[4]:'#8a7558');
  const so=F?(F.so||0):GRD.st||0,px=Math.max(.6,K/30);mat(V.lw,so);const m0=M[0],m1=M[1],m2=M[2],m3=M[3],m4=M[4],m5=M[5];
  x.save();x.lineCap='round';x.lineJoin='round';
  // 1) v8.10: a fej körül örvénylő zúzalék – lágy szélű párna és a fejjel együtt keringő kőszemek (render/crush.js)
  if(W.CRSH)CRSH.draw(x,M,cont,base,K,q,rt,V.ts||0);
  // 2) hajszálrepedések az ép kőzetben
  const NC=[4,7,10][q]||7;x.lineWidth=Math.max(1,K*.025);
  for(let i=0;i<NC;i++){const per=2.2+h(i)*2,cy=Math.floor(T/per+h(i+3)),ph=(T/per+h(i+3))%1,sd=i*91+cy*17,s0=(h(sd)-.5)*1.7,c0=cont(s0),a=c0[0],b=c0[1],nx=c0[2],ny=c0[3],len=(.5+h(sd+1)*1.1)*(.6+hard*.9)*Math.min(1,ph*2.2),al=ph<.8?.7:.7*(1-(ph-.8)/.2);
   let ca=a+nx*.4,cb=b+ny*.4,dx=nx,dy=ny;CK[0]=m0+m2*ca+m4*cb;CK[1]=m1+m3*ca+m5*cb;for(let j=1;j<=5;j++){const tw=(h(sd+j*7)-.5)*1.1;const c=Math.cos(tw),sn=Math.sin(tw),d2=dx*c-dy*sn;dy=dx*sn+dy*c;dx=d2;ca+=dx*len/5;cb+=dy*len/5;CK[j*2]=m0+m2*ca+m4*cb;CK[j*2+1]=m1+m3*ca+m5*cb}
   x.strokeStyle='rgb(12,8,5)';x.globalAlpha=CA(al);x.beginPath();x.moveTo(CK[0],CK[1]);for(let k=1;k<6;k++)x.lineTo(CK[k*2],CK[k*2+1]);x.stroke();
   x.strokeStyle='rgb(255,238,210)';x.globalAlpha=CA(al*.18);x.beginPath();x.moveTo(CK[0]+px,CK[1]+px);for(let k=1;k<6;k++)x.lineTo(CK[k*2]+px,CK[k*2+1]+px);x.stroke();x.globalAlpha=1}
  // 3) leváló kőzetlapok (spalling): a fej előtt kipattannak, majd beesnek az áramba
  const NS=[3,6,9][q]||6;for(let i=0;i<NS;i++){const per=1.6+h(i+40)*1.4,ph=(T/per+h(i+41))%1,cy=Math.floor(T/per+h(i+41)),sd=i*53+cy*29,s0=(h(sd)-.5)*1.6,sg=s0<0?-1:1;
   const s=ph<.3?s0:s0+sg*(ph-.3)/.7*(1.35-Math.abs(s0)+.8),c0=cont(s),d=ph<.3?.42+ph*.25:.5-(ph-.3)*.4,a=c0[0]+c0[2]*d,b=c0[1]+c0[3]*d,z=(.09+h(sd+2)*.16)*K,rot=h(sd+3)*6.28+ph*(3+h(sd+4)*6)*sg;
   x.globalAlpha=ph>.85?(1-ph)/.15:1;stone(x,m0+m2*a+m4*b,m1+m3*a+m5*b,Math.max(1.6,z),sd,base,rot)}
  x.globalAlpha=1;
  // 5) por a fej két oldalán (előre renderelt, rétegszínű folt)
  {const lt=GRD.lt||0;GRD.lt=V.ts;GRD.ph=((GRD.ph||0)+(lt?cl((V.ts-lt)/1e3,0,.1):0)*(.35+rt*.3))%1}const GPH=GRD.ph;
  if(q>0){const pc=puff(base.pk||(base.pk=`${Math.min(255,base[0]+40)},${Math.min(255,base[1]+34)},${Math.min(255,base[2]+28)}`));if(pc){for(let i=0;i<6;i++){const ph=(GPH+i/6)%1,sg=i%2?1:-1,c0=cont(sg*(.7+ph*1.3)),d=.3+ph*.9,a=c0[0]+c0[2]*d,b=c0[1]+c0[3]*d,r=(.6+ph*1.6)*K;x.globalAlpha=(.55*(1-ph)*(.4+rt*.6));x.drawImage(pc,m0+m2*a+m4*b-r,m1+m3*a+m5*b-r,r*2,r*2)}x.globalAlpha=1}}
  // 6) súrlódási izzás a vágóéleken + szikrák (additív)
  const glow=cl((heat-.3)/.8,0,1),spk=!F&&W.SPIN&&SPIN.om>0?/* v6.15 F: a vágóélek kerületi sebessége (ω·R) × a kőzet keménysége / a fej hője */cl(Math.max(SPIN.spark(hard,heat),stall?1:0),0,PHYSDATA.SPARK_KMAX):cl(Math.max(hard*1.4-.2,glow*1.2,stall?1:0),0,1)*(.4+rt*.6);
  x.globalCompositeOperation='lighter';
  if(glow>0){x.beginPath();const n=20;for(let i=0;i<=n;i++){const s=-.95+1.9*i/n,c0=cont(s),a=c0[0]+c0[2]*.06,b=c0[1]+c0[3]*.06,X=m0+m2*a+m4*b,Y=m1+m3*a+m5*b;if(i)x.lineTo(X,Y);else x.moveTo(X,Y)}
   const fl=.8+.2*Math.sin(T*31)*Math.sin(T*17),hk=F||!W.BITFR?1:BITFR.hot();x.strokeStyle=CS(150+105*hk|0,(70+glow*90)*(.25+.75*hk)|0,12+8*hk|0);x.globalAlpha=CA(.35*glow*fl);x.lineWidth=Math.max(2,K*.22);x.stroke();x.strokeStyle=CS(190+65*hk|0,(170+glow*70)*(.22+.78*hk)|0,(60+glow*90)*(.2+.8*hk)|0);x.globalAlpha=CA(.55*glow*fl);x.lineWidth=Math.max(1,K*.06);x.stroke();x.globalAlpha=1}
  /* PixiJS 6. lépés: a szikrák az atlasz csíkjával, additívan (js/gfxfx.js) */const PXS=!!(W.GFXP&&GFXP.want());
  if(spk>.05){const NSP=Math.round(([10,22,34][q]||22)*spk)/* v6.15 F: legfeljebb ×1,6 (SPARK_KMAX) */,g=9.5*K;
   for(let i=0;i<NSP;i++){const per=.32+h(i+70)*.35,ph=(T/per+h(i+71))%1,cy=Math.floor(T/per+h(i+71)),sd=i*37+cy*13,s0=(h(sd)-.5)*1.8,sg=s0<0?-1:1,c0=cont(s0),nx=c0[2],ny=c0[3],a=c0[0]+nx*.05,b=c0[1]+ny*.05;
    // kirepülés: a vágóél érintője mentén, oldalra-hátra, kis szórással
    const tx=-ny*sg,ty=nx*sg,mix2=.55+h(sd+1)*.4,dx=nx*(1-mix2)+(-nx*.2+tx)*mix2,dy=ny*(1-mix2)+(-ny*.2+ty)*mix2,ox=m0+m2*a+m4*b,oy=m1+m3*a+m5*b,vx=m2*dx+m4*dy,vy=m3*dx+m5*dy,sp=(4+h(sd+2)*7),t=ph*per*1.6,t0=Math.max(0,t-.035);
    const X0=ox+vx*sp*t0,Y0=oy+vy*sp*t0+.5*g*t0*t0,X1=ox+vx*sp*t,Y1=oy+vy*sp*t+.5*g*t*t,al=(1-ph)*(1-ph);
    if(PXS){GFXP.spark(X0,Y0,X1,Y1,Math.max(.8,K*.025),235-ph*80,170-ph*110,al);continue}
    x.strokeStyle=CS(255,110+h(sd+3)*60|0,25);x.globalAlpha=CA(.35*al);x.lineWidth=Math.max(2,K*.07);x.beginPath();x.moveTo(X0,Y0);x.lineTo(X1,Y1);x.stroke();
    x.strokeStyle=CS(255,235-ph*80|0,170-ph*110|0);x.globalAlpha=CA(al);x.lineWidth=Math.max(.8,K*.025);x.beginPath();x.moveTo(X0,Y0);x.lineTo(X1,Y1);x.stroke()}x.globalAlpha=1}
  x.globalCompositeOperation='source-over';x.restore()}};
// árnyalt, szögletes kőzetdarab (fény balról-felülről)
function stone(x,cx,cy,z,sd,base,rot){const n=5+(h(sd+9)*3|0),P=SK;for(let i=0;i<n;i++){const a=rot+(i+h(sd+i*3)*.5)/n*6.283,r=z*(.65+h(sd+i*5+1)*.5);P[i*2]=cx+Math.cos(a)*r;P[i*2+1]=cy+Math.sin(a)*r*.82}
 x.beginPath();x.moveTo(P[0],P[1]);for(let i=1;i<n;i++)x.lineTo(P[i*2],P[i*2+1]);x.closePath();x.fillStyle=sh(base,-.3+h(sd+11)*.35);x.fill();
 x.save();x.clip();x.fillStyle='rgba(0,0,0,.38)';x.beginPath();x.arc(cx+z*.45,cy+z*.5,z*.95,0,6.283);x.fill();x.fillStyle='rgba(255,246,228,.28)';x.beginPath();x.arc(cx-z*.55,cy-z*.55,z*.6,0,6.283);x.fill();x.restore();
 x.strokeStyle='rgba(10,7,4,.75)';x.lineWidth=Math.max(.8,z*.12);x.stroke()}
GRD.stone=stone;GRD.cont=cont;/* teszthez is */
W.GRD=GRD;
if(W.on)on('world.front',V=>{try{GRD.world(V)}catch(e){if(W.DBG)DBG.err='grind: '+(e.message||e)}});
})(typeof window!=='undefined'?window:globalThis);
