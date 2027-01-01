/* Drill Up – a csuklós gép (v7.27) pontos külseje: rajz. Csak olvas a szimulációból (LK, ART), a mozgáson, a fizikán és a mentésen nem változtat.
   • JSK.rend: a változatlan géprajz (fúrófej, páncél, motor, festés, kosz, sérülés) közbülső vászonra kerül, onnan két tagban a világba:
     a hátsó tag a festett harmonikánál lévő csukló körül elfordulva; közöttük a harmonika legyezője. Egyenes gépnél nincs közbülső vászon.
   • JSK.hw: csukló, kétfokozatú kormányhengerek, hibrid dörzspajzsok – ugyanez megy a Műhely rajzára is.
   • JSK.frame: a rajzolt csuklószög a kifúrt pálya húrjaiból (ART.pose, a rajzolt gép méreteivel); löket, izzás az LK állapotából.
   JSK.off = 1 vagy JSKDATA.ON = false: a v7.27 eredeti rajza. Képkockánként nincs foglalás. */
(function(W){
'use strict';
const D=W.JSKDATA,TAU=Math.PI*2;if(!D)return;const C=D.C,PX=96,cl=(v,a,b)=>v<a?a:v>b?b:v;
W.MODS=W.MODS||[];W.MODS.push('jskin');
const A=W.JSK={off:0,main:0/* 1: a következő OUTL a játék fő gépe */,live:false/* a gép közbülső vászonra megy */,dr:false/* ebben a képkockában ez a modul rajzol */,HX:D.HX,
 w:0/* csuklószög a világban (rad) */,bd:0/* a gép saját rendszerében */,bc:1,bs:0,e:new Float64Array(2)/* löket: [felső (b<0), alsó], m */,g:new Float64Array(2)/* szemcsés betét 0..1 */,in:1,gi:0,ht:0,fall:false,
 S:{LF_M:0,LR_M:0,JOINT_MAX_RAD:D.MAX_B},O:new Float64Array(12),T:new Float64Array(4),
 on(){return!!(D.ON&&!A.off&&W.LK&&LK.env&&LK.env.A&&W.ART)},
 scale(){const T=W.THEMEDATA;return T&&T.VEH_SC>0?T.VEH_SC:1},
 frame(dt){if(!A.on()||!(dt>0))return;if(dt>.1)dt=.1;const e=LK.env,st=LK.st,n=W.NET,fall=!!(n&&n.falling),k=A.scale();
  if(W.LKV&&LKV.on)A.w=LKV.ja;else if(LK.gx&&!fall&&e.n>=3){A.S.LF_M=-D.HX*k;A.S.LR_M=D.LG*k;ART.pose(LK.P,LK.Lc,e.n,LK.T2[0],A.S,A.O,A.T);A.w=A.O[10]}else A.w=ART.relax(e.A,A.w,dt);
  const cut=LK.on&&st.ph===2&&st.eIn>0&&st.sMax<=st.s&&typeof S!=='undefined'&&S.st!=='idle',gi=st.eIn>.01?1:0,q=dt/D.GRIT_S;A.gi=gi>A.gi?Math.min(gi,A.gi+q):Math.max(gi,A.gi-q);
  A.cut=cut;A.ht=fall?(W.ARM&&ARM.hot)||0:cut?Math.min(1,A.ht+dt/D.HEAT_S):Math.max(0,A.ht-dt/D.COOL_S)},
 cut:false,
 /* drawF: a gép saját rendszerébe átszámolt állapot; ang: a gép szöge, fc: tükrözés. Visszaad: a helyi csuklószög */
 sync(ang,fc){if(!A.on())return 0;const st=LK.st,M=W.ARM,be=M?M.e:0,fall=be>=.03&&(!!(W.NET&&NET.falling)||st.op<.02);A.dr=true;A.fall=fall;
  A.bd=Math.abs(A.w)>1e-3&&Number.isFinite(A.w)?A.w*fc:0;A.bc=Math.cos(A.bd);A.bs=Math.sin(A.bd);
  if(fall){const g=LK.gap(),v=cl((g<0?D.E_MAX:g)*be,0,D.E_MAX);A.e[0]=A.e[1]=Number.isFinite(v)?v:0;A.g[0]=A.g[1]=0;return A.bd}
  const sd=LK.env.sd||1,nx=-st.o[5]*sd,ny=st.o[4]*sd;if(st.eIn>.005||st.eOut>.005)A.in=-Math.sin(ang)*nx+Math.cos(ang)*ny>=0?1:-1;/* a helyi b tengely a világban: (−sin, cos) */
  const i=A.in>0?1:0;A.e[i]=cl(st.eIn||0,0,D.E_MAX);A.e[1-i]=cl(st.eOut||0,0,D.E_MAX);A.g[i]=A.gi;A.g[1-i]=0;return A.bd},
 /* a hátsó tagon ülő rátétek többlet-elfordulása (a bodyRot mellé; tükrözött gépnél ellentétes) */
 rot(V,a){const m=V&&V.bm;return!m||A.bd===0||!(a<D.HX)?0:m.a*m.d-m.b*m.c<0?-A.bd:A.bd},
 /* world.front (LK.front helyett): a pajzsok a géppel együtt már kirajzolva; itt a fékbetétek szikrapontjai és a dörzsölés szikrái */
 front(V){A.dr=false;if(!V||!V.lw)return;const lw=V.lw,st=LK.st,M=W.ARM,b=D.SH_B+D.SH_H/2;
  if(A.fall){if(LK.gap()>=0&&M&&M.PC)for(let si=0;si<2;si++){const sg=si?1:-1,B=sg*(b+A.e[si]);for(let j=0;j<2;j++){const pc=M.pn*6;if(pc+5>=M.PC.length)return;const a=D.SH_A+(j?-.4:.4)*D.SH_L;let p=lw(a,B);const px=p[0],py=p[1];p=lw(a,B+sg);const qx=p[0]-px,qy=p[1]-py,ql=Math.hypot(qx,qy)||1;p=lw(a+1,B);const rx=p[0]-px,ry=p[1]-py,rl=Math.hypot(rx,ry)||1;
    M.PC[pc]=px;M.PC[pc+1]=py;M.PC[pc+2]=qx/ql;M.PC[pc+3]=qy/ql;M.PC[pc+4]=rx/rl;M.PC[pc+5]=ry/rl;M.pn++}}return}
  if(!A.cut||!W.BFX||!(V.K>0))return;const sg=A.in,sd=LK.env.sd||1,nx=-st.o[5]*sd,ny=st.o[4]*sd;
  while(LK.spA>=1){LK.spA-=1;const p=lw(D.SH_A+(Math.random()-.5)*D.SH_L,sg*(b+D.GRIT+A.e[sg>0?1:0])),sp=1+Math.random()*2,q=2+Math.random()*4;
   BFX.add(V.rx+(p[0]-V.cx)/V.K,V.ry+(p[1]-V.cy)/V.K,-nx*sp-st.o[4]*q,-ny*sp-st.o[5]*q-1.2,.2+Math.random()*.35)}},/* a szikra hátrafelé száll */
 /* a Műhely szerkezeti rajza (js/bpdraw.js): egyenes gép, kissé kitolt pajzsokkal – a felső a szemcsés, az alsó a sima oldalával */
 bp(g){try{A.shield(g,-1,.24,1,0);A.shield(g,1,.24,0,0);A.joint(g,0)}catch(e){if(W.DBG)DBG.err='jskin bp: '+(e.message||e)}return g}
};
let oc=null,ox=null,spG=null,spS=null,spH=null,spL=null;
const rnd=(()=>{let s=7;return()=>{s=(s*16807)%2147483647;return s/2147483647}})();
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.ceil(w*PX);c.height=Math.ceil(h*PX);const x=c.getContext('2d');if(x&&x.setTransform)x.setTransform(PX,0,0,PX,0,0);return[c,x]};
/* pajzslap-textúrák: a lap felső éle a fal felé néz. PAD méter ráhagyás körben */
const PAD=.12;
function trap(x,l,t,b,c){x.beginPath();x.moveTo(PAD+c,PAD+t);x.lineTo(PAD+l-c,PAD+t);x.lineTo(PAD+l,PAD+t+c*.9);x.lineTo(PAD+l,PAD+b);x.lineTo(PAD,PAD+b);x.lineTo(PAD,PAD+t+c*.9);x.closePath()}
function sprites(){if(spG||typeof document==='undefined')return!!spG;const l=D.SH_L,h=D.SH_H,w=l+2*PAD,H=h+2*PAD+D.GRIT;
 // sima támasztó: szegmentált szürke betétek acél hátlapon
 {const[c,x]=mk(w,H);if(!x)return false;x.lineJoin='round';x.fillStyle=C.line;x.strokeStyle=C.line;x.lineWidth=.07;trap(x,l,0,h,.16);x.fill();x.stroke();
  const g=x.createLinearGradient(0,PAD,0,PAD+h);g.addColorStop(0,'#c3c8ce');g.addColorStop(.18,'#8f969e');g.addColorStop(.55,'#5d636b');g.addColorStop(1,'#2b2e33');x.save();trap(x,l,0,h,.16);x.clip();x.fillStyle=g;x.fillRect(0,0,w,H);
  for(let i=1;i<6;i++){const q=PAD+l*i/6;x.fillStyle='#15171a';x.fillRect(q-.022,PAD,.044,h*.62);x.fillStyle='rgba(255,255,255,.28)';x.fillRect(q+.022,PAD,.018,h*.6)}
  x.fillStyle='#1b1d21';x.fillRect(0,PAD+h*.62,w,.03);x.fillStyle='#6b3a20';x.fillRect(0,PAD+h*.66,w,h*.1);x.fillStyle='#d79a68';x.fillRect(0,PAD+h*.66,w,.022);
  for(let i=0;i<260;i++){x.fillStyle=rnd()<.5?'rgba(0,0,0,.12)':'rgba(255,255,255,.10)';x.fillRect(PAD+rnd()*l,PAD+rnd()*h,.012+rnd()*.05,.01)}x.restore();
  for(let i=0;i<4;i++){const q=PAD+l*(.14+.24*i);x.fillStyle=C.line;x.beginPath();x.arc(q,PAD+h*.87,.045,0,TAU);x.fill();x.fillStyle='#d8b060';x.beginPath();x.arc(q-.008,PAD+h*.86,.028,0,TAU);x.fill()}spS=c}
 // szemcsés betétek: 6 tömb, fúrólyuk-hornyokkal, gyémánt- és kvarcszemcsék
 {const[c,x]=mk(w,H);const n=6,bw=l/n;for(let i=0;i<n;i++){const q=PAD+i*bw+.035,ww=bw-.07,e=i===0||i===n-1?.1:.03,t=PAD,b=PAD+h*.5;x.beginPath();x.moveTo(q+(i===0?e:.03),t);x.lineTo(q+ww-(i===n-1?e:.03),t);x.lineTo(q+ww,t+.06+(i===n-1?.05:0));x.lineTo(q+ww,b);x.lineTo(q,b);x.lineTo(q,t+.06+(i===0?.05:0));x.closePath();
   x.fillStyle='#2a2523';x.fill();x.strokeStyle=C.line;x.lineWidth=.03;x.stroke();x.save();x.clip();for(let k=0;k<210;k++){const v=rnd();x.fillStyle=v<.35?'#0f0d0c':v<.72?'#5a4c42':v<.93?'#8d7f72':'#f0ece2';const r=.012+rnd()*.022;x.fillRect(q+rnd()*ww,t+rnd()*(b-t),r,r)}
   x.fillStyle='rgba(255,255,255,.12)';x.fillRect(q,t,ww,.025);x.restore();
   // csorba, szemcsés él a fal felé
   for(let k=0;k<7;k++){x.fillStyle=k%3?'#6f6156':'#d9d2c4';const r=.018+rnd()*.018;x.fillRect(q+.03+rnd()*(ww-.08),t-r*.7,r,r)}}spG=c}
 // izzó él
 {const[c,x]=mk(w,H);const g=x.createLinearGradient(0,PAD-.09,0,PAD+h*.42);g.addColorStop(0,'rgba(255,120,20,0)');g.addColorStop(.17,'rgba(255,196,90,1)');g.addColorStop(.3,'rgba(255,130,30,.85)');g.addColorStop(1,'rgba(200,40,0,0)');x.fillStyle=g;x.fillRect(PAD+.05,0,l-.1,H);spH=c}
 // fényudvar az izzó él körül
 {const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x&&x.createRadialGradient(32,32,2,32,32,32);if(g){g.addColorStop(0,'rgba(255,170,70,.75)');g.addColorStop(.4,'rgba(255,110,30,.3)');g.addColorStop(1,'rgba(255,80,10,0)');x.fillStyle=g;x.fillRect(0,0,64,64);spL=c}}
 return true}
const line=(x,a,b,c,d,w,col)=>{x.strokeStyle=col;x.lineWidth=w;x.beginPath();x.moveTo(a,b);x.lineTo(c,d);x.stroke()};
const dot=(x,a,b,r,col)=>{x.fillStyle=col;x.beginPath();x.arc(a,b,r,0,TAU);x.fill()};
/* egy henger: réz köpeny az (a, b) végtől, krómozott rúd a (c, d) végig */
function cyl(x,a,b,c,d,w,k,two){if(W.PBD&&PBD.cyl(x,a,b,c,d,w,k,two))return;const L=Math.hypot(c-a,d-b)||1,ux=(c-a)/L,uy=(d-b)/L,m=Math.min(k,L*.82),mx=a+ux*m,my=b+uy*m,nx=uy,ny=-ux,s=ny<0?1:-1;x.lineCap='butt';
 line(x,mx,my,c,d,w*.62+.07,C.line);line(x,mx,my,c,d,w*.62,C.rodD);line(x,mx+nx*s*w*.08,my+ny*s*w*.08,c+nx*s*w*.08,d+ny*s*w*.08,w*.26,C.rod);
 line(x,a,b,mx,my,w+.09,C.line);line(x,a,b,mx,my,w,C.copD);line(x,a+nx*s*w*.12,b+ny*s*w*.12,mx+nx*s*w*.12,my+ny*s*w*.12,w*.56,C.cop);line(x,a+nx*s*w*.22,b+ny*s*w*.22,mx+nx*s*w*.22,my+ny*s*w*.22,w*.16,C.copL);
 if(two&&L-m>.5){const h=.5*(L-m),qx=mx+ux*h,qy=my+uy*h;line(x,mx,my,qx,qy,w*.8+.07,C.line);line(x,mx,my,qx,qy,w*.8,C.st);line(x,mx+nx*s*w*.12,my+ny*s*w*.12,qx+nx*s*w*.12,qy+ny*s*w*.12,w*.28,C.stL)}/* kétfokozatú rúd vastagabb tagja */
 // tömítőgallér
 line(x,mx-ux*.05,my-uy*.05,mx+ux*.05,my+uy*.05,w+.14,C.line);line(x,mx-ux*.03,my-uy*.03,mx+ux*.03,my+uy*.03,w+.07,'#d8b060')}
/* v8.02: a kormányhenger konzolja: a falhoz (a futóműakna szemöldökéhez) csavarozott, kiálló lap; az aknaajtó mögötte csúszik */
const lug=(x,a,b,sd)=>{if(W.PBD&&PBD.lug(x,a,b,sd,D.LUG_W,D.LUG_H))return;const t=b-sd*D.LUG_H,w=D.LUG_W;for(let k=0;k<2;k++){x.fillStyle=k?C.st:C.line;const g=k?0:.045;x.beginPath();x.moveTo(a-w-g,t-sd*g);x.lineTo(a+w+g,t-sd*g);x.lineTo(a+w*.62+g,b+sd*(.17+g));x.lineTo(a-w*.62-g,b+sd*(.17+g));x.closePath();x.fill()}
 line(x,a-w+.04,t+sd*.03,a+w-.04,t+sd*.03,.035,C.stL);for(let i=-1;i<2;i+=2)dot(x,a+i*w*.68,t+sd*.09,.04,'#d8b060')};
const eye=(x,a,b,r)=>{if(W.PBD&&PBD.eye(x,a,b,r))return;dot(x,a,b,r+.045,C.line);dot(x,a,b,r,C.ring2);dot(x,a,b,r*.5,'#d8b060')};
/* pajzs egy oldalon (sd: −1 felső, +1 alsó); e: löket, g: szemcse 0..1, ht: izzás 0..1 */
A.shield=function(x,sd,e,g,ht){const cb=D.SH_B+e,sh=-Math.sqrt(Math.max(0,.72*.72-Math.pow(Math.min(.7,.12+e*.75),2)))+.71,ca=D.SH_A-sh*.35,inb=cb-D.SH_H/2;x.lineCap='round';
 if(e>.01){// kitoló henger, két kar
  cyl(x,D.ROD_A,sd*D.ROD_B,ca,sd*(inb+.04),.24,.42);
  x.lineCap='round';for(let i=0;i<2;i++){const a=D.ARM_A[i],q=a-sh*.35+(i?.22:-.22)*(1-Math.min(1,e/.45)*.4);line(x,a,sd*D.ARM_B,q,sd*(inb+.06),.27,C.line);line(x,a,sd*D.ARM_B,q,sd*(inb+.06),.18,C.cop);line(x,a-.03,sd*D.ARM_B,q-.03,sd*(inb+.06),.05,C.copL);eye(x,a,sd*D.ARM_B,.12)}}
 if(!sprites())return;x.save();x.translate(ca,sd*cb);if(sd>0)x.scale(1,-1);const l=D.SH_L,h=D.SH_H,w=l+2*PAD,H=h+2*PAD+D.GRIT,X=-l/2-PAD,Y=-h/2-PAD,ga=x.globalAlpha;
 if(g>.02){const u=g*D.GRIT;x.drawImage(spS,X,Y,w,H);x.drawImage(spG,X,Y-u+(1-g)*.03,w,H)}else x.drawImage(spS,X,Y,w,H);
 if(ht>.02){x.globalAlpha=ga*ht;x.drawImage(spH,X,Y-g*D.GRIT,w,H);/* v7.32: forrón fehér-sárga mag és fényudvar */const op=x.globalCompositeOperation;x.globalCompositeOperation='lighter';if(ht>.4){x.globalAlpha=ga*(ht-.4)/.6;x.drawImage(spH,X,Y-g*D.GRIT,w,H)}if(spL){x.globalAlpha=ga*ht*.7;x.drawImage(spL,X-.5,Y-1.1,w+1,2.4)}x.globalCompositeOperation=op;x.globalAlpha=ga}x.restore()};
/* csukló + kormányhengerek (b: a hátsó tag helyi elfordulása) */
A.joint=function(x,b){const c=Math.cos(b),s=Math.sin(b),hx=D.HX;x.lineCap='butt';
 for(let sd=-1;sd<=1;sd+=2){const da=D.CYL_R-hx,y=sd*D.CYL_B,ra=hx+da*c-y*s,rb=da*s+y*c;x.save();x.translate(ra,rb);x.rotate(b);lug(x,0,0,sd);x.restore();lug(x,D.CYL_F,y,sd);x.lineCap='butt';cyl(x,ra,rb,D.CYL_F,y,.27,D.CYL_T,true);eye(x,ra,rb,.15);eye(x,D.CYL_F,y,.15)}
 // villák: a két tag füle a csapon
 for(let i=0;i<2;i++){const da=i?.86:-.86,ex=i?hx+da:hx+da*c,ey=i?0:da*s;x.lineCap='round';line(x,hx,0,ex,ey,.5,C.line);line(x,hx,0,ex,ey,.41,i?C.st:C.stD);line(x,hx,-.09,ex,ey-.09,.07,i?C.stL:C.st);dot(x,ex,ey,.075,C.line);dot(x,ex,ey,.05,'#d8b060')}
 dot(x,hx,0,.5,C.line);dot(x,hx,0,.45,C.ring);x.strokeStyle=C.ring2;x.lineWidth=.05;x.beginPath();x.arc(hx,0,.4,0,TAU);x.stroke();
 for(let i=0;i<8;i++){const a=i*TAU/8+b*.5;dot(x,hx+Math.cos(a)*.345,Math.sin(a)*.345,.034,'#9aa1a9')}
 dot(x,hx,0,.25,C.line);dot(x,hx,0,.215,C.pin);dot(x,hx-.05,-.06,.1,C.pin2)};
/* a harmonika legyezője a két perem között (b ≠ 0) */
A.bellows=function(x,b){const hx=D.HX,H=D.BEL_H,r=D.CUT_R-hx-.06,f=D.CUT_F-hx+.06,N=9;x.lineCap='butt';
 for(let i=0;i<N;i++){const u=i/N,v=(i+1.25)/N,q0=b*(1-u),q1=b*(1-Math.min(1,v)),d0=r+(f-r)*u,d1=r+(f-r)*Math.min(1,v),c0=Math.cos(q0),s0=Math.sin(q0),c1=Math.cos(q1),s1=Math.sin(q1),h0=H-(i&1?.1:0);
  x.fillStyle=i&1?C.bel:C.belR;x.beginPath();x.moveTo(hx+d0*c0+h0*s0,d0*s0-h0*c0);x.lineTo(hx+d1*c1+h0*s1,d1*s1-h0*c1);x.lineTo(hx+d1*c1-h0*s1,d1*s1+h0*c1);x.lineTo(hx+d0*c0-h0*s0,d0*s0+h0*c0);x.closePath();x.fill();
  if(!(i&1))line(x,hx+d0*c0+h0*s0,d0*s0-h0*c0,hx+d0*c0-h0*s0,d0*s0+h0*c0,.035,C.belL)}
 // külső perem
 x.strokeStyle=C.line;x.lineWidth=.07;for(let sd=-1;sd<=1;sd+=2){x.beginPath();for(let i=0;i<=8;i++){const q=b*(1-i/8),d=r+(f-r)*i/8,a=hx+d*Math.cos(q)-sd*H*Math.sin(q),y=d*Math.sin(q)+sd*H*Math.cos(q);if(i)x.lineTo(a,y);else x.moveTo(a,y)}x.stroke()}};
/* a teljes új szerelvény a testen; tl: a test megemelése a lánctalpon (js/tbm.js) */
/* v8.55: ha a páncél a gépen van, a kormányhengerek az ő képén vannak, itt csak a fékpofák rajzolódnak (render/jacket.js) */
/* v8.69: a pofák, a hengerek és a csukló a testtel együtt bólintanak (js/suspbind.js) */
A.hw=function(x,b,tl){const nod=!!(W.SUSPB&&SUSPB.alpha());if(nod){x.save();SUSPB.rotM(x)}if(W.JKT&&JKT.up())JKT.hw(x,b,tl);else A.hw0(x,b,tl);if(nod)x.restore()};
A.hw0=function(x,b,tl){x.save();if(tl)x.translate(0,-tl);x.lineJoin='round';A.shield(x,-1,A.e[0],A.g[0],A.fall||A.in<0?A.ht:0);low(x,tl);A.joint(x,b);x.restore()};
/* az alsó pajzs a has középvonalán, a futómű mögött: kiengedett futóműnél a testbe süllyesztve, csak zárt aknaajtónál feszülhet ki */
function low(x,tl){const U=W.UCG,p=U?U.shoe(tl||0,W.UCR?UCR.dep:1)*(W.UCR?UCR.shoe():1):1;if(!(p>0))return;x.save();x.beginPath();x.rect(-7,UCDATA.BELLY,6,3);x.clip();if(p<1)x.translate(0,-(1-p)*.5);A.shield(x,1,A.e[1]*p,A.g[1]*p,A.fall||A.in>0?A.ht*p:0);x.restore()}
const lift=()=>{try{return W.TBM&&TBM.L&&TBM.on()?TBM.L:0}catch(e){return 0}};
/* a tagok széle a határ: v8.02 óta mindkét lánctalp teljes egészében a saját tagján ül */
function clipR(x,rear){const B=D.BOX,c=rear?D.CUT_R:D.CUT_F;x.beginPath();if(rear)x.rect(B[0],B[1],c-B[0],B[3]-B[1]);else x.rect(c,B[1],B[2]-c,B[3]-B[1]);x.clip()}
/* a géprajz helyettesítője (index.html drawF): x a gép métereiben áll, draw a meglévő mach(), OUT a meglévő OUTL */
A.rend=function(x,draw,OUT){const jp=W._jph;W._jph=0;/* a v7.27 saját kettébontása itt nem kell */try{rend(x,draw,OUT)}finally{W._jph=jp}};
function rend(x,draw,OUT){const b=A.bd;A.live=false;let m=null;
 if(b!==0&&typeof document!=='undefined'&&x.canvas)try{m=x.getTransform()}catch(e){m=null}
 if(!m){OUT(x,draw);A.hw(x,b,lift());return}
 const w=x.canvas.width|0,h=x.canvas.height|0,B=D.BOX;let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
 for(let i=0;i<4;i++){const p=B[i&1?2:0],q=B[i&2?3:1],X=m.a*p+m.c*q,Y=m.b*p+m.d*q;if(X<x0)x0=X;if(X>x1)x1=X;if(Y<y0)y0=Y;if(Y>y1)y1=Y}
 const q=Math.min(1,(w-4)/(x1-x0),(h-4)/(y1-y0));if(!(q>.05)||!(w>8&&h>8)){OUT(x,draw);A.hw(x,0,lift());return}
 if(!oc){oc=document.createElement('canvas');ox=oc.getContext('2d')}if(oc.width!==w||oc.height!==h){oc.width=w;oc.height=h}
 // egész képpontos eltolás az elülső taghoz (q = 1-nél az elülső tag képpontra azonos a régivel)
 let te=2-x0*q,tf=2-y0*q;if(q===1){const fe=m.e-Math.floor(m.e),ff=m.f-Math.floor(m.f);te=Math.floor(te)+fe;tf=Math.floor(tf)+ff}
 ox.setTransform(1,0,0,1,0,0);ox.globalAlpha=1;ox.globalCompositeOperation='source-over';ox.clearRect(0,0,w,h);ox.setTransform(m.a*q,m.b*q,m.c*q,m.d*q,te,tf);
 A.live=true;if(W.GFXP)GFXP.pend=false;/* a részecskék saját menetben (js/gfxfx.js) */ox.save();OUT(ox,draw);ox.restore();
 // oc képpont -> gépi méter: az (m·q) lineáris rész inverze
 const dt=(m.a*m.d-m.b*m.c)*q||1e-9,ia=m.d/dt,ib=-m.b/dt,ic=-m.c/dt,id=m.a/dt,ie=-(ia*te+ic*tf),iF=-(ib*te+id*tf),tl=lift(),hx=D.HX;
 const put=()=>{x.transform(ia,ib,ic,id,ie,iF);x.drawImage(oc,0,0)};
 x.save();x.translate(hx,-tl);x.rotate(b);x.translate(-hx,tl);clipR(x,true);put();x.restore();
 if(!(W.JKT&&JKT.fan(x,b))){x.save();x.translate(0,-tl);A.bellows(x,b);x.restore()}
 x.save();clipR(x,false);put();x.restore();
 A.hw(x,b,tl)}
if(W.on)on('frame',dt=>{try{A.frame(dt)}catch(e){if(W.DBG)DBG.err='jskin: '+(e.message||e)}});
})(typeof window!=='undefined'?window:globalThis);
