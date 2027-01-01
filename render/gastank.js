/* render/gastank.js – a nyomástartó gáztartály rajza (GTKR, v8.13): a műszerfalon (panel) és a gép oldalán (mach), közös, előre sütött rétegekből,
   és a szelepből kitörő gőzsugár mindkét helyen. Az állapotot a GTK-ból (js/gastank.js) olvassa, számok: data/gastank.js.
   Képkockánként nincs foglalás: a rétegek méretenként egyszer sülnek, a gőzfelhők előre lefoglalt tömbben élnek. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('gastankr');
const D=W.GTKDATA,TAU=Math.PI*2,cl=(v,a,b)=>v<a?a:v>b?b:v;
const INK='#0d0b09',BRS=['#6b4312','#ffe0a0','#c08a3e','#5a3a14','#2a1906'],
 GAS=[['#d8ffb0','#7fd25a','#2f6a2a'],['#ffeeb0','#f0b030','#8a5410'],['#ffd6c2','#ff5a36','#8c1c0c']],
 BODY=[['#565d63','#dfe6ea','#8f9aa3','#4b555e','#1c2126'],['#8a2a16','#ffb08c','#e0563a','#8c2412','#3a0c06']];
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c};
function rng(a){return()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function rr(x,a,b,w,h,r){x.beginPath();if(x.roundRect)x.roundRect(a,b,w,h,r);else x.rect(a,b,w,h)}
function lin(x,a,b,c,d,s){const g=x.createLinearGradient(a,b,c,d);for(let i=0;i<s.length;i++)g.addColorStop(i/(s.length-1),s[i]);return g}
/* ---- sütés: w×h a tartály mérete (egység), z: képpont / egység ---- */
// a nézőüveg helye a tartály méretének arányában
const GL=(w,h,det)=>({x:w*(det?.235:.27),y:h*.30,w:w*(det?.53:.46),h:h*.42});
function body(w,h,z,det,hot){const c=mk((w+4)*z,(h+4)*z),x=c.getContext('2d');if(!x)return c;x.scale(z,z);x.translate(2,2);const r=h/2,u=h/50;
 x.fillStyle=lin(x,0,0,0,h,BODY[hot]);rr(x,0,0,w,h,r);x.fill();x.strokeStyle=INK;x.lineWidth=Math.max(.8,u*1.6);x.stroke();
 x.save();rr(x,0,0,w,h,r);x.clip();if(W.DPLR)DPLR.soil(x,0,0,w,h,.5);
 for(const p of det?[.17,.83]:[.2,.8]){const a=w*p,b=u*9;x.fillStyle='rgba(0,0,0,.45)';x.fillRect(a-b/2-u,0,b+3*u,h);x.fillStyle=lin(x,0,0,0,h,BRS);x.fillRect(a-b/2,0,b,h);x.fillStyle='rgba(20,10,2,.7)';for(const q of[.14,.86]){x.beginPath();x.arc(a,h*q,u*1.6,0,TAU);x.fill()}}x.restore();
 const g=GL(w,h,det),e=u*2;x.fillStyle='#0a0d0c';rr(x,g.x-e,g.y-e,g.w+2*e,g.h+2*e,g.h/2+e);x.fill();x.strokeStyle='#c08a3e';x.lineWidth=Math.max(1,u*2);x.stroke();return c}
// a gáz a nézőüvegben: teli csík, a rajz a töltésig vágja; 3 szín egymás alatt
function gas(w,h,z,det){const g=GL(w,h,det),c=mk(g.w*z,g.h*3*z),x=c.getContext('2d');if(!x)return c;x.scale(z,z);
 for(let k=0;k<3;k++){const R=rng(3+k),y=k*g.h;x.save();rr(x,0,y,g.w,g.h,g.h/2);x.clip();x.fillStyle=lin(x,0,y,0,y+g.h,GAS[k]);x.fillRect(0,y,g.w,g.h);
  for(let i=0;i<30;i++){const a=R()*g.w,b=y+g.h*(.2+R()*.6),q=g.h*(.14+R()*.36),f=x.createRadialGradient(a,b,0,a,b,q);f.addColorStop(0,'rgba(255,255,235,.36)');f.addColorStop(1,'rgba(255,255,235,0)');x.fillStyle=f;x.beginPath();x.arc(a,b,q,0,TAU);x.fill()}x.restore()}return c}
function glass(w,h,z,det){const g=GL(w,h,det),c=mk(g.w*z,g.h*z),x=c.getContext('2d');if(!x)return c;x.scale(z,z);rr(x,0,0,g.w,g.h,g.h/2);x.clip();
 x.fillStyle='rgba(8,10,8,.6)';for(let i=1;i<10;i++)x.fillRect(g.w*i/10,g.h*(i===5?.45:.68),Math.max(.8,g.h*.05),g.h);x.fillStyle='rgba(255,255,255,.28)';x.fillRect(0,g.h*.1,g.w,g.h*.16);return c}
// szelep: 0 zárt, 1 nyitott (a kézikerék elfordul); s: a csonk mérete, a talp közepe a kép (s, 1.3 s) pontján
function valve(s,z,open){const c=mk(2*s*z,1.6*s*z),x=c.getContext('2d');if(!x)return c;x.scale(z,z);x.translate(s,1.3*s);
 x.fillStyle=lin(x,-s*.22,0,s*.22,0,['#5a3a14','#ffe0a0','#8a5a20']);x.fillRect(-s*.2,-s*.55,s*.4,s*.6);x.fillRect(-s*.34,-s*.22,s*.68,s*.2);x.strokeStyle='#120b05';x.lineWidth=Math.max(.6,s*.05);x.strokeRect(-s*.34,-s*.22,s*.68,s*.2);
 x.translate(0,-s*.76);x.rotate(open?.5:0);for(let p=0;p<2;p++){x.strokeStyle=p?'#d23a22':'#120b05';x.lineWidth=s*(p?.18:.30);x.beginPath();x.ellipse(0,0,s*.6,s*.2,0,0,TAU);x.stroke()}x.lineWidth=s*.1;x.beginPath();x.moveTo(-s*.55,0);x.lineTo(s*.55,0);x.stroke();return c}
function puff(){const c=mk(64,64),x=c.getContext('2d');if(!x)return c;const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.5,'rgba('+D.JET.COL+',.55)');g.addColorStop(1,'rgba('+D.JET.COL+',0)');x.fillStyle=g;x.fillRect(0,0,64,64);return c}
// a szelepből álló sugár: tövénél keskeny, fehér, kifelé szélesedő és elhalványuló, egymásra rakott lágy foltokból
function plume(){const c=mk(256,96),x=c.getContext('2d');if(!x)return c;const Q=rng(11);for(let i=0;i<90;i++){const u=i/90,X=8+u*205,r=5+u*34,Y=48+(Q()-.5)*r*.7,g=x.createRadialGradient(X,Y,0,X,Y,r),a=(.62*(1-u)+.05).toFixed(3);g.addColorStop(0,'rgba(255,255,255,'+a+')');g.addColorStop(1,'rgba('+D.JET.COL+',0)');x.fillStyle=g;x.fillRect(X-r,Y-r,2*r,2*r)}return c}
function halo(){const c=mk(128,64),x=c.getContext('2d');if(!x)return c;x.scale(1,.5);const g=x.createRadialGradient(64,64,8,64,64,64);g.addColorStop(0,'rgba(255,96,40,.8)');g.addColorStop(.5,'rgba(255,60,20,.3)');g.addColorStop(1,'rgba(255,50,10,0)');x.fillStyle=g;x.fillRect(0,0,128,128);return c}
function set(w,h,z,det){return{w,h,det,g:GL(w,h,det),b:body(w,h,z,det,0),r:body(w,h,z,det,1),s:gas(w,h,z,det),t:glass(w,h,z,det),v0:valve(h*.42,z,0),v1:valve(h*.42,z,1),vs:h*.42}}
/* ---- a kész rétegek kirakása; v: töltés, st: 0–2, on: nyitott szelep, pul: lüktetés 0–1 ---- */
function vessel(x,s,v,st,on,pul){const w=s.w,h=s.h,g=s.g,a0=x.globalAlpha,q=st===2;
 if(q||on&&v>.5){x.globalAlpha=a0*(.45+.55*pul);x.globalCompositeOperation='lighter';x.drawImage(HAL,-w*.12,-h*.9,w*1.24,h*2.8);x.globalCompositeOperation='source-over';x.globalAlpha=a0}
 const kx=q?1+.03*pul:1,ky=q?1+.07*pul:1;x.save();x.translate(w/2,h/2);x.scale(kx,ky);x.translate(-w/2,-h/2);
 const vs=s.vs;x.drawImage(on?s.v1:s.v0,w/2-vs,h*.05-1.3*vs,2*vs,1.6*vs);
 x.drawImage(s.b,-2,-2,w+4,h+4);const hot=cl((v-.6)/.4,0,1);if(hot>0){x.globalAlpha=a0*hot;x.drawImage(s.r,-2,-2,w+4,h+4);x.globalAlpha=a0}
 if(v>0){const k=v>=D.FULL?2:v>=D.WARN?1:0,sw=s.s.width*v,sh=s.s.height/3;if(sw>=1)x.drawImage(s.s,0,k*sh,sw,sh,g.x,g.y,g.w*v,g.h)}
 x.drawImage(s.t,g.x,g.y,g.w,g.h);x.restore()}
/* ---- a gép oldalán: a fülke rétegei (méterben sütve); g: a szint féme (render/machskin.js grade) vagy null ---- */
function nset(g){const N=D.NICHE,A=D.AT,z=N.PPM,X0=N.X0,X1=N.X1,Y0=N.Y0,Y1=N.Y1,w=X1-X0+.4,h=Y1-N.TOP+.2,G=N.G,L=N.LIP;
 const lay=()=>{const c=mk(w*z,h*z),x=c.getContext('2d');if(x){x.scale(z,z);x.translate(.2-X0,-N.TOP);x.lineCap='round'}return x};
 // a gép fémének színe a szürke alapra
 const tint=x=>{if(!g)return;x.save();x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='source-atop';x.globalAlpha=Math.min(.85,g[2]*1.5);x.fillStyle=g[0];x.globalCompositeOperation='multiply';const c=x.canvas,m=mk(c.width,c.height),q=m.getContext('2d');if(q){q.drawImage(c,0,0);x.fillRect(0,0,c.width,c.height);x.globalAlpha=1;x.globalCompositeOperation='destination-in';x.drawImage(m,0,0)}x.restore()};
 const inn=x=>rr(x,X0+L,Y0+L,X1-X0-2*L,Y1-Y0-2*L,.12),tank=(x,k)=>{rr(x,A.A0,A.B-A.R,A.A1-A.A0,2*A.R,A.R*.92);x.fillStyle=lin(x,0,A.B-A.R,0,A.B+A.R,k?['#5a1608','#c8482c','#ff9a72','#8c2412','#2c0804']:['#20262b','#7d878f','#b8c1c8','#59636b','#14181b']);x.fill();x.strokeStyle='#0b0d0f';x.lineWidth=.04;x.stroke()};
 const glassBox=x=>{const e=.045;rr(x,G[0]-e,G[1]-e,G[2]+2*e,G[3]+2*e,G[3]/2+e);x.fillStyle='#0a0d0c';x.fill();x.strokeStyle='#a87a3a';x.lineWidth=.05;x.stroke()};
 let x=lay();const a=x&&x.canvas;if(!x){const c=mk(1,1);return{g,w,h,a:c,r:c,f:c,s:mk(1,3),t:c,v0:c,v1:c}}
 // a keret és a mélyedés a gép féméből
 rr(x,X0-.06,Y0-.06,X1-X0+.12,Y1-Y0+.12,.16);x.fillStyle=lin(x,0,Y0,0,Y1,['#aab1b7','#6b7278','#30353a']);x.fill();tint(x);x.strokeStyle='#0c0e10';x.lineWidth=.04;x.stroke();
 inn(x);x.fillStyle=lin(x,0,Y0,0,Y1,['#050607','#0d1013','#1c2024','#2b3136']);x.fill();x.strokeStyle='#0a0b0c';x.stroke();x.fillStyle='#23282c';for(let i=0;i<7;i++)x.fillRect(X0+.3+i*.5,Y0+.1,.06,Y1-Y0-.2);
 // rézcső a tartálytól a fedélzeti szelepig
 for(const[c,b]of[['#140c06',.2],['#8a4e22',.14],['#e0a468',.045]]){x.strokeStyle=c;x.lineWidth=b;x.beginPath();x.moveTo(N.PIPE[0],A.B);x.lineTo(N.PIPE[0],N.PIPE[1]);x.stroke()}
 x.fillStyle='#c08a3e';x.strokeStyle='#120b05';x.lineWidth=.025;for(const y of[Y0-.12,Y0-.34]){x.fillRect(N.PIPE[0]-.13,y,.26,.07);x.strokeRect(N.PIPE[0]-.13,y,.26,.07)}
 tank(x,0);glassBox(x);
 x=lay();const r=x.canvas;tank(x,1);glassBox(x);
 // felső réteg: a bilincsek a gép féméből, a perem árnyéka a tartályon, szegecsek
 x=lay();const f=x.canvas;for(let i=0;i<2;i++){const c=N.CL[i],b=N.CL[2];x.fillStyle=lin(x,0,Y0,0,Y1,['#3a4046','#8d959c','#cfd6db','#6a7178','#1c2024']);x.fillRect(c-b,Y0-.02,2*b,Y1-Y0+.04)}tint(x);
 x.strokeStyle='#0b0d0f';x.lineWidth=.03;for(let i=0;i<2;i++){const c=N.CL[i],b=N.CL[2];x.strokeRect(c-b,Y0-.02,2*b,Y1-Y0+.04)}
 x.save();inn(x);x.clip();let q=x.createLinearGradient(0,Y0,0,Y0+.62);q.addColorStop(0,'rgba(0,0,0,.92)');q.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=q;x.fillRect(X0,Y0,X1-X0,.62);q=x.createLinearGradient(X0,0,X0+.45,0);q.addColorStop(0,'rgba(0,0,0,.7)');q.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=q;x.fillRect(X0,Y0,.45,Y1-Y0);x.restore();
 for(let i=0;i<=12;i++)for(const y of[Y0+.01,Y1-.01]){const b=X0+.12+i*(X1-X0-.24)/12;x.fillStyle='#1a1d20';x.beginPath();x.arc(b,y,.045,0,TAU);x.fill();x.fillStyle='#d2d8dd';x.beginPath();x.arc(b-.008,y-.01,.03,0,TAU);x.fill()}
 // a nézőüveg a közös gáz- és üvegrajzból (det: az aránya a pulté)
 const gw=G[2]/.53,gh=G[3]/.42,zz=z,vs=N.VALVE[2];return{g,w,h,a,r,f,s:gas(gw,gh,zz,true),t:glass(gw,gh,zz,true),v0:valve(vs,z,0),v1:valve(vs,z,1)}}
let HAL=null,PUF=null,PLU=null,MS=null;function common(){if(!HAL){HAL=halo();PUF=puff();PLU=plume()}}
const reduced=()=>!!(W.NAT&&NAT.reduced&&NAT.reduced());
// a közös lüktetés (ui/components/notify.css): 0 → 1 → 0
function pulse(){if(reduced())return .5;let t=0;try{t=document.timeline.currentTime||0}catch(e){}if(!(t>0))t=W.performance?performance.now():0;return .5-.5*Math.cos(t/1e3/D.PULSE_S*TAU)}
/* ---- gőzfelhők: [x, y, vx, vy, kor, élettartam, sugár] × N ---- */
const NW=D.JET.POOL,ST=7,PW=new Float32Array(NW*ST),PP_=new Float32Array(D.PUFF.N*ST),PL=new Float32Array(6);/* a szelep helye és irányai a világban */let iw=0,ip=0,aw=0,ap=0,nw=0,np=0;
function add(P,i,x,y,vx,vy,L,r){const o=i*ST;P[o]=x;P[o+1]=y;P[o+2]=vx;P[o+3]=vy;P[o+4]=0;P[o+5]=L;P[o+6]=r}
// léptet és rajzol; ox, oy, K: az egység helye és léptéke a vásznon; visszaadja az élő felhők számát
function run(x,P,n,dt,drag,ox,oy,K,soft){let a=0;const A=x.globalAlpha,q=Math.exp(-drag*dt);for(let i=0;i<n;i++){const o=i*ST,L=P[o+5];if(!(P[o+4]<L))continue;P[o+4]+=dt;P[o]+=P[o+2]*dt;P[o+1]+=P[o+3]*dt;P[o+2]*=q;P[o+3]*=q;
  const u=P[o+4]/L;if(u>=1)continue;a++;const r=P[o+6]*(.45+1.9*u)*K,al=(u<.08?u/.08:1-(u-.08)/.92);x.globalAlpha=A*al*.9;x.drawImage(soft&&i%5&&W.SMK&&SMK.puff(0,i%3)||PUF,ox+P[o]*K-r,oy+P[o+1]*K-r,r*2,r*2)}x.globalAlpha=A;return a}
const R=Math.random;
const GTKR={sp:null,key:'',jk:0,
 /* ---- a gépen ---- */
 /* a tartály a gép oldalán, süllyesztett fülkében (v8.20): alsó réteg (cső, fülke, tartály), izzó tartály, gáz, üveg, felső réteg (a perem árnyéka, bilincsek, szegecsek), szelep.
    A fülke féme a páncélszint színét kapja (MSK.grade); a páncélhüvely alól csak a fedetlen része látszik (JKT.cut) */
 mach(V){if(W.DMG&&DMG.gone())return;if(!V||!V.lw||!W.GTK||!GTK.live()||typeof document==='undefined')return;const N=D.NICHE,c=W.JKT?JKT.cut(V,N.X0-.1,N.X1+.1):0;if(c===1)return;try{GTKR.niche(V)}finally{if(c===2)V.x.restore()}},
 niche(V){const x=V.x,N=D.NICHE,g=W.MSK?MSK.grade():null;let p=V.lw(N.X0,0);const ax=p[0],ay=p[1];p=V.lw(N.X0+1,0);const ux=p[0]-ax,uy=p[1]-ay;if(!(Math.hypot(ux,uy)*(N.X1-N.X0)>6))return;p=V.lw(N.X0,1);
  if(W.PBD&&PBD.on()){/* v8.71: a fülke és a tartály a festett test része; itt csak a mérőablak */const v=GTK.v(),pl=GTK.stage()===2||GTK.on&&v>.5?.3+.5*pulse():0;x.save();x.transform(ux,uy,p[0]-ax,p[1]-ay,ax,ay);x.translate(-N.X0,0);PBD.gauge(x,v,v>=D.FULL?2:v>=D.WARN?1:0,pl);x.restore();return}
  common();if(!MS||MS.g!==g)MS=nset(g);const s=MS,G=N.G,v=GTK.v(),st=GTK.stage(),on=GTK.on,q=st===2,pul=pulse(),X=N.X0-.2,Y=N.TOP,w=s.w,h=s.h;
  x.save();x.transform(ux,uy,p[0]-ax,p[1]-ay,ax,ay);x.translate(-N.X0,0);const a0=x.globalAlpha;x.drawImage(s.a,X,Y,w,h);
  const hot=cl((v-.6)/.4,0,1);if(hot>0){x.globalAlpha=a0*hot;x.drawImage(s.r,X,Y,w,h);x.globalAlpha=a0}
  if(v>0){const k=v>=D.FULL?2:v>=D.WARN?1:0,sw=s.s.width*v,sh=s.s.height/3;if(sw>=1)x.drawImage(s.s,0,k*sh,sw,sh,G[0],G[1],G[2]*v,G[3])}
  x.drawImage(s.t,G[0],G[1],G[2],G[3]);
  if(q||on&&v>.5){x.globalAlpha=a0*(.3+.5*pul);x.globalCompositeOperation='lighter';x.drawImage(HAL,N.X0-.1,N.Y0-.1,N.X1-N.X0+.2,N.Y1-N.Y0+.2);x.globalCompositeOperation='source-over';x.globalAlpha=a0}
  x.drawImage(s.f,X,Y,w,h);const z=N.VALVE[2];x.drawImage(on?s.v1:s.v0,N.VALVE[0]-z,N.VALVE[1]-1.3*z,2*z,1.6*z);x.restore()},
 // a gőzsugár: a szelepből hátrafelé és kifelé, a járat levegőjében marad; mélyben a járatra vágva (render/smoke.js SMK)
 steam(V){if(W.DMG&&DMG.gone())return;if(!V||!V.lw||!W.GTK||!GTK.live())return;const J=D.JET,dt=cl(V.dt||0,0,.1),st=GTK.stage(),j=GTK.jet();if(!nw&&!(j>0)&&st<2)return;common();
  if(j>0||st===2){aw=Math.min(J.MAX,aw+dt*(j>0?J.N*(.25+.75*j):J.LEAK));/* a fedélzeti szelep, zárt páncélnál a hüvely nyílása */const hd=!!(W.JKT&&JKT.sealed()),am=hd?JKT.D.VENT[0]:D.NICHE.VALVE[0],bm=hd?JKT.D.VENT[1]:D.NICHE.VALVE[1]-D.NICHE.VALVE[2];let p=V.lw(am,bm),px=p[0],py=p[1];p=V.lw(am-1,bm);const bx=(p[0]-px)/V.K,by=(p[1]-py)/V.K;p=V.lw(am,bm-1);const ux=(p[0]-px)/V.K,uy=(p[1]-py)/V.K;
   /* mélyben a szelep a járat falánál van: a sugár beljebbről indul és a gép háta fölé fordul, különben a kőzet takarná */const dp=!!(W.SMK&&SMK.deep(S.x,S.depth)),q=dp?J.DEEP_IN:0,sg=dp?-1:1;PL[0]=V.rx+(px-V.cx)/V.K-ux*q;PL[1]=V.ry+(py-V.cy)/V.K-uy*q;PL[2]=bx;PL[3]=by;PL[4]=ux*sg;PL[5]=uy*sg;
   // hátrafelé a fő sugár, előre a gép háta mentén a kisebb; közte apró, gyors páracseppek
   while(aw>=1){aw--;const f=j>0&&R()<J.FWD?-1:1,dr=j>0&&R()<J.DROP,v=j>0?(J.V+(R()-.5)*2*J.DV)*(.35+.65*j)*(f<0?.75:1)*(dr?1.35:1):1.2,s=(R()-.5)*2*J.SPR*(j>0?1:.2),b=(.86+R()*.1)*f,u=dp?.12-R()*.1:.5-R()*.35;
    add(PW,iw,PL[0],PL[1],(bx*b+PL[4]*u)*v+ux*s,(by*b+PL[5]*u)*v+uy*s,dr?.18+R()*.2:(j>0?J.L:.5)+R()*J.DL,dr?.09+R()*.08:j>0?J.R0+R()*J.DR:.14+R()*.12);iw=(iw+1)%NW}}
  const x=V.x,K=V.K,ox=V.cx-V.rx*K,oy=V.cy-V.ry*K;x.save();if(W.SMK&&SMK.deep(S.x,S.depth)){if(SMK.path(x,S.tn,S.x,S.depth,ox,oy,K))x.clip()}
  nw=run(x,PW,NW,dt,2.4,ox,oy,K,true);if(j>0)GTKR.plume(x,ox,oy,K,j,V.ts||0);x.restore()},
 // a szelepnél álló két sugár (hátra és előre) és a nyitás nyomáshulláma
 plume(x,ox,oy,K,j,ts){const J=D.JET,X=ox+PL[0]*K,Y=oy+PL[1]*K,a0=x.globalAlpha,fl=reduced()?1:.9+.1*Math.sin(ts*.09)*Math.sin(ts*.037);
  for(let i=0;i<2;i++){const f=i?-1:1,L=J.PLUME[0]*(.35+.65*j)*(i?.6:1)*fl,H=J.PLUME[1]*(i?.8:1);x.save();x.transform((PL[2]*.94*f+PL[4]*.3)*K,(PL[3]*.94*f+PL[5]*.3)*K,PL[4]*K,PL[5]*K,X,Y);x.globalAlpha=a0*Math.min(1,.35+.65*j);x.drawImage(PLU,-.15,-H,L,2*H);x.restore()}
  const u=W.GTK.t/J.WAVE[0];if(u<1&&!reduced()){x.globalAlpha=a0*.5*(1-u);x.strokeStyle='#f4f8ff';x.lineWidth=Math.max(1,K*.22*(1-u));x.beginPath();x.arc(X,Y,K*(.4+J.WAVE[1]*Math.sqrt(u)),0,TAU);x.stroke()}x.globalAlpha=a0},
 /* ---- a műszerfalon ---- */
 // a kijelző lapja, sütött rétegei; w, h: a gomb mérete CSS képpontban
 bake(w,h,dp){common();const det=w>h*1.9,c=mk(w*dp,h*dp),x=c.getContext('2d');let X,Y,ww,hh;if(det){X=16;ww=w-130;hh=Math.min(h*(h>70?.55:.5),ww*.24);Y=h-10-hh-(h>70?6:1)}else{X=7;ww=w-14;hh=Math.min(ww*.48,h*.34);Y=(h-19)*.56-hh*.32}
  if(x){x.scale(dp,dp);DIAL.plate(x,w,h);x.fillStyle=lin(x,0,3,0,h-3,['#0c0a08','#1b1713','#26201a']);rr(x,4,4,w-8,h-8,4);x.fill();
   for(const p of det?[.17,.83]:[.2,.8]){const b=det?9:4;x.fillStyle=lin(x,0,Y+hh-3,0,h-6,['#6b4a22','#2a1906']);x.fillRect(X+ww*p-b,Y+hh-3,b*2,det?h-8-Y-hh+3:8)}
   x.fillStyle='#0E0F11';x.strokeStyle='#5C4428';x.lineWidth=1;if(det)rr(x,w-104,8,96,h-16,3);else rr(x,5,h-19,w-10,14,3);x.fill();x.stroke()}
  return{w,h,dp,det,X,Y,c,s:set(ww,hh,dp,det)}},
 F:{n:'600 13px "IBM Plex Sans",sans-serif',v:'700 20px "JetBrains Mono",ui-monospace,monospace',s:'600 12px "IBM Plex Sans",sans-serif',k:'700 11.5px "JetBrains Mono",ui-monospace,monospace'},
 tx:{a:'',b:''},
 // ~30 képkocka/mp a js/drillui.js CDK.gauges hívására; változás nélkül nem rajzol
 panel(dt,force){const b=document.getElementById('dGt'),cv=b&&b.firstElementChild;if(!cv||!cv.getContext||!W.DIAL||!W.GTK||!GTK.live())return;const q0=DIAL.box(cv),w=q0.w,h=q0.h,dp=q0.dp,W2=q0.W,H2=q0.H;if(!(w>30&&h>30))return;
  let s=GTKR.sp;if(!s||cv.width!==W2||cv.height!==H2||s.dp!==dp){cv.width=W2;cv.height=H2;s=GTKR.sp=GTKR.bake(w,h,dp);force=true}
  const v=GTK.v(),st=GTK.stage(),on=GTK.on,pul=st===2?pulse():0,q=Math.round(v*400)*4+(on?1:0)+(GTK.filling()?2:0),tx=GTKR.tx;
  if(q!==GTKR.jk||force){const a=GTK.bar(),c=GTK.word();if(tx.a!==a)tx.a=a;tx.b=c}else if(st<2&&!np&&!on)return;
  if(q!==GTKR.jk||force||st===2&&!reduced()){GTKR.jk=q;const x=cv.getContext('2d');x.setTransform(1,0,0,1,0,0);x.drawImage(s.c,0,0);x.setTransform(dp,0,0,dp,0,0);x.save();rr(x,4,4,w-8,h-8,4);x.clip();x.translate(s.X,s.Y);vessel(x,s.s,v,st,on,pul);x.restore();GTKR.text(x,s,st)}
  GTKR.jet(b,s,dt,on)},
 text(x,s,st){const F=GTKR.F,t=GTKR.tx,w=s.w,h=s.h,f=st===2;x.textAlign='center';x.textBaseline='middle';
  if(s.det){const X=w-56,k=h>70;if(k){x.font=F.n;x.fillStyle='#C9A774';x.fillText(GTKR.nm(),X,h*.27,88)}x.font=F.v;x.fillStyle=f?'#ff7a5e':'#EDE2CC';x.fillText(t.a,X,h*(k?.53:.38),90);x.font=F.s;x.fillStyle=f?'#ffd0a0':'#a8987a';x.fillText(t.b,X,h*(k?.77:.7),88)}
  else{x.font=F.k;x.fillStyle=f?'#ff7a5e':'#EDE2CC';x.fillText(t.a,w/2,h-11.4,w-14)}},
 nm:()=>W.I18N&&I18N.lang!=='hu'?'GAS':'GÁZ',
 // a gőzsugár a műszerfal fölé csap: a gomb fölé nyúló második vászon, csak lefúvatás közben látszik
 jet(b,s,dt,on){const c=b.lastElementChild,J=D.PUFF;if(!c||c===b.firstElementChild||!c.getContext)return;if(!on&&!np){if(c._on){c._on=false;c.style.display='none'}return}
  const H=s.h+J.UP,W2=Math.round((s.w+2*J.SIDE)*s.dp),H2=Math.round(H*s.dp);if(!c._on){c._on=true;c.style.display='block'}if(c.width!==W2||c.height!==H2){c.width=W2;c.height=H2}const x=c.getContext('2d');x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,W2,H2);x.setTransform(s.dp,0,0,s.dp,0,0);
  const j=GTK.jet();dt=cl(dt||0,0,.1);if(j>0){ap=Math.min(J.MAX,ap+dt*J.N/J.L*(.3+.7*j));const X=J.SIDE+s.X+s.s.w/2,Y=J.UP+s.Y-s.s.vs*.7;while(ap>=1){ap--;const a=-1.57+(s.det?.62:.3)+(R()-.5)*.5,v=(J.V+R()*J.DV)*(.45+.55*j);add(PP_,ip,X,Y,Math.cos(a)*v,Math.sin(a)*v,J.L*(.6+R()*.4),J.R0+R()*J.DR);ip=(ip+1)%J.N}}
  np=run(x,PP_,J.N,dt,1.6,0,0,1)}
};
W.GTKR=GTKR;GTKR.pulse=pulse;
if(W.on)on('world.front',V=>{try{if(!(W.JTN&&JTN.act))GTKR.mach(V);GTKR.steam(V)}catch(e){if(W.DBG)DBG.err='gáztartály rajz: '+(e&&e.message||e)}});
})(typeof window!=='undefined'?window:globalThis);
