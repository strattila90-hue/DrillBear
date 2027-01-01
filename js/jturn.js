/* Drill Up – a helybenfordulás térbeli gépe. A fordulás első képkockájában a gép festett oldalképe (test, motor, futómű, kosz, sérülés, szintszín)
   egyszer textúrába kerül, és a gép valódi alakjára simul: dobozos hátsó tag, harmonika, hengeres elülső tag, kúpos fej, kazán, kémények, árboc,
   két lánctalp. Ugyanaz a festés forog, ami álló helyzetben látszik; a váltás a két végén észrevétlen.
   • A hátsó tag a harmonika körül késik (T3.bend – a v7.27 mozgása), a két talp ellentétes irányba fut (GRN.tp), a test kifelé dől.
   • Egyetlen Pixi-háló, egy rajzhívás; a hálót a build() egyszer készíti el, képkockánként csak előre foglalt tömbök íródnak.
   Csak rajz: a mozgást, az időzítést és a mentést nem érinti. JTDATA.ON = false: a js/turn3d.js régi modellje. */
(function(W){
'use strict';
const D=W.JTDATA,TAU=Math.PI*2;if(!D)return;
W.MODS=W.MODS||[];W.MODS.push('jturn');
const S0=()=>S;// a mentés (a capture() és a pose() S-e a felvétel méretezése)
const cl=(v,a,b)=>v<a?a:v>b?b:v,ss=u=>{u=cl(u,0,1);return u*u*(3-2*u)};
const LL=Math.hypot(D.LIGHT[0],D.LIGHT[1],D.LIGHT[2]),LX=D.LIGHT[0]/LL,LY=D.LIGHT[1]/LL,LZ=D.LIGHT[2]/LL;
const ST=9;// csúcsonként: x, y, forrás u v, csempe u v, fény, csillanás, fajta (0 festés, .3 festés a félig átlátszó füst és árnyék nélkül, 1 fej, 2 talp, 3 lánc)
const VS='precision highp float;attribute vec2 aP;attribute vec4 aT;attribute vec3 aL;uniform mat3 translationMatrix;uniform mat3 projectionMatrix;varying vec4 vT;varying vec3 vL;'+
 'void main(){vT=aT;vL=aL;gl_Position=vec4((projectionMatrix*translationMatrix*vec3(aP,1.)).xy,0.,1.);}';
const FS='precision highp float;varying vec4 vT;varying vec3 vL;uniform sampler2D uCap;uniform sampler2D uCone;uniform sampler2D uTread;uniform sampler2D uLink;uniform float uMix;uniform vec3 uTint;'+
 'void main(){vec4 c;if(vL.z<.5){c=texture2D(uCap,vT.xy);if(vL.z>.1)c*=smoothstep(.6,.95,c.a);}else if(vL.z<1.5){vec4 a=texture2D(uCap,vT.xy);vec4 b=texture2D(uCone,vT.zw);c=mix(a,b,uMix);}'+
 'else if(vL.z<2.5)c=texture2D(uTread,vT.zw);else{c=texture2D(uLink,vT.zw);c.rgb*=uTint;}gl_FragColor=vec4(min(c.rgb*vL.x+vec3(1.,.94,.84)*vL.y*c.a,vec3(c.a)),c.a);}';
/* háló: P = [X, Y, Z, nx, ny, nz, forrás a, forrás b, tu, tv, w (hátsó tag súlya), emelés (1: hajótest), fajta] */
const NP=13;let G=null;
function build(){const P=[],parts={};let F=null;
 const v=(X,Y,Z,nx,ny,nz,sa,sb,tu,tv,w,l,k)=>{const n=Math.hypot(nx,ny,nz)||1;P.push(X,Y,Z,nx/n,ny/n,nz/n,sa,sb,tu,tv,w,l,k);return P.length/NP-1};
 const part=n=>{F=parts[n]=[]},q=(a,b,c,d)=>F.push(a,b,c,d);
 const sp=(c,n)=>Math.sign(c)*Math.pow(Math.abs(c),2/n);
 // hossztengelyű test: állomások körbe; a kerület a nézőnek kifelé
 const tube=(S,n,wf,cap,dk)=>{const N=D.SEG,R=[];for(let i=0;i<S.length;i++){const s=S[i],my=(s[1]+s[2])/2,hy=(s[2]-s[1])/2,r=[],p=S[Math.max(0,i-1)],o=S[Math.min(S.length-1,i+1)],sl=o[0]===p[0]?0:-((o[2]-o[1])/2-(p[2]-p[1])/2)/(o[0]-p[0]);
   for(let j=0;j<=N;j++){const a=j/N*TAU,c=Math.cos(a),e=Math.sin(a),y=my+hy*sp(e,n),z=s[3]*sp(c,n);r.push(v(s[0],y,z,sl,sp(e,2/(n-1)>0?2/(n-1)*2:1)/hy,sp(c,2/(n-1)*2)/s[3],s[0],y,0,0,wf(s[0]),1,dk?2:0))}R.push(r)}
  for(let i=0;i+1<R.length;i++)for(let j=0;j<N;j++)q(R[i][j],R[i][j+1],R[i+1][j+1],R[i+1][j]);
  if(cap){const s=S[S.length-1],r0=R[R.length-1],r=[];for(let j=0;j<=N;j++){const i0=r0[j]*NP;r.push(v(P[i0],P[i0+1],P[i0+2],1,0,0,s[0],0,cap>1?0:1,cap>1?0:j/N*D.BOLTS,wf(s[0]),1,2))}
   const m=v(s[0],(s[1]+s[2])/2,0,1,0,0,s[0],0,cap>1?0:.5,0,wf(s[0]),1,2);for(let j=0;j<N;j++)q(m,r[j],r[(j+1)],m)}};
 const box=(b,lift,front)=>{const[a0,a1,h0,h1,z,w]=b,n=Math.max(1,Math.ceil((a1-a0)/2));
  for(const s of[1,-1])for(let i=0;i<n;i++){const x0=a0+(a1-a0)*i/n,x1=a0+(a1-a0)*(i+1)/n,p=v(x0,h0,s*z,0,0,s,x0,h0,0,0,w,lift,0),r=v(x1,h0,s*z,0,0,s,x1,h0,0,0,w,lift,0),t=v(x1,h1,s*z,0,0,s,x1,h1,0,0,w,lift,0),u=v(x0,h1,s*z,0,0,s,x0,h1,0,0,w,lift,0);if(s>0)q(p,u,t,r);else q(p,r,t,u)}
  if(front===0)return;/* nyitott végű: nincs homloklap */const f=front||[a1-Math.min(.45,(a1-a0)*.4),a1-.06,h0,h1];// homloklap: a saját végének festése
  const p=v(a1,h0,z,1,0,0,f[0],f[2],0,0,w,lift,0),r=v(a1,h0,-z,1,0,0,f[1],f[2],0,0,w,lift,0),t=v(a1,h1,-z,1,0,0,f[1],f[3],0,0,w,lift,0),u=v(a1,h1,z,1,0,0,f[0],f[3],0,0,w,lift,0);q(p,u,t,r)};
 const post=(o,oz=0,w=1,li=1)=>{const N=14,[a,r,h0,h1]=o,A=[],B=[];for(let j=0;j<=N;j++){const g=j/N*TAU,c=Math.cos(g),e=Math.sin(g);A.push(v(a+r*c,h0,oz+r*e,c,0,e,a+r*c,h0,0,0,w,li,.3));B.push(v(a+r*c,h1,oz+r*e,c,0,e,a+r*c,h1,0,0,w,li,.3))}for(let j=0;j<N;j++)q(A[j],A[j+1],B[j+1],B[j])};
 const one=()=>1,nul=()=>0,b0=D.BEL[0][0],b1=D.BEL[D.BEL.length-1][0];
 part('sup');post(D.POST[5]);post(D.POST[0]);tube(D.BOIL,D.BOIL_N,one,true);post(D.POST[1]);post(D.POST[2]);post(D.POST[3]);box(D.BOX[0],1);box(D.BOX[1],1);post(D.POST[4]);box(D.BOX[2],1);
 part('low');for(const b of D.LOW)box(b,1);
 /* v8.55: a páncél tokjai: a fartok teljes gyűrű (csak a fordulásnál, az álló képeken nem), a nyak és az orr tokja íves lap a tetőn */
 const arch=(a,b,r,w)=>{const N=8,g=D.ARCH_A*Math.PI/180,A=[],B=[];for(let j=0;j<=N;j++){const q=g+(Math.PI-2*g)*j/N,c=Math.cos(q),e=-Math.sin(q);A.push(v(a,r*e,r*c,0,e,c,a,r*e,0,0,w,1,0));B.push(v(b,r*e,r*c,0,e,c,b,r*e,0,0,w,1,0))}for(let j=0;j<N;j++)q(A[j],B[j],B[j+1],A[j+1])};
 part('stern');tube(D.STERN,2,one,0);
 part('rear');tube(D.REAR,D.REAR_N,one,2);arch(...D.ARCH[0],1);/* sötét homlokfal a harmonika mögött */
 part('bel');const bw=a=>1-ss((a-b0)/(b1-b0));tube(D.LINER,D.BEL_N,bw,0,1);tube(D.BEL,D.BEL_N,bw,0);
 part('front');box(D.BOX[3],1);tube(D.FRONT,D.FRONT_N,nul,false);box(D.BOX[4],1);tube(D.FLANGE,D.FLANGE_N,nul,true);tube(D.GEAR,2,nul,false);arch(...D.ARCH[1],0);
 part('truss');for(const b of D.TRUSS)box(b,0,0);for(const l of D.LEG)for(const z of[-D.LEG_Z,D.LEG_Z])post(l,z,l[4],0);/* v8.02: valódi, kerek teleszkópos oszlopok mind a négy talpon */
 // két lánctalp (0: z<0, 1: z>0) × két egység: külső és belső oldallap; a futófelület és a láncszalag pontjait a talp() írja
 G={trk:[]};const M=W.GMDATA?W.GMDATA.TRK_SEG:72;
 for(let s=0;s<2;s++)for(let u=0;u<2;u++){part('t'+s+u);const t=D.TRK[u],z0=(s?1:-1)*D.TRK_Z[s?0:1],z1=(s?1:-1)*D.TRK_Z[s?1:0],B=D.TRK_B,w=t[2],n=3,tr=[],l1=[],l0=[];
  for(let i=0;i<=M;i++){tr.push(v(0,0,z0,0,0,0,0,0,0,0,w,0,2),v(0,0,z1,0,0,0,0,0,.5,0,w,0,2))}
  for(let i=0;i<M;i++)q(tr[i*2],tr[i*2+1],tr[i*2+3],tr[i*2+2]);
  for(const e of[1,-1])for(let i=0;i<n;i++){const z=e>0?z1:z0,x0=t[0]+(t[1]-t[0])*i/n,x1=t[0]+(t[1]-t[0])*(i+1)/n,p=v(x0,B[0],z,0,0,e,x0,B[0],0,0,w,0,.3),r=v(x1,B[0],z,0,0,e,x1,B[0],0,0,w,0,.3),c=v(x1,B[1],z,0,0,e,x1,B[1],0,0,w,0,.3),d=v(x0,B[1],z,0,0,e,x0,B[1],0,0,w,0,.3);if(e>0)q(p,d,c,r);else q(p,r,c,d)}
  for(const e of[1,-1]){const z=e>0?z1+D.LINK_Z:z0-D.LINK_Z,L=e>0?l1:l0;for(let i=0;i<=M;i++)L.push(v(0,0,z,0,0,e,0,0,0,0,w,0,3),v(0,0,z,0,0,e,0,0,0,1,w,0,3));for(let i=0;i<M;i++){const a=L[i*2],b=L[i*2+1],c=L[i*2+3],d=L[i*2+2];if(e>0)q(a,b,c,d);else q(a,d,c,b)}}
  G.trk.push({s,u,tr:tr[0],l1:l1[0],l0:l0[0],M,ok:false})}
 // fúrófej: valódi kúp
 part('cone');{const C=D.CONE,N=36,R=[];const ln=C[C.length-1][0]-C[0][0];/* v8.02: a palástkép sorai a tengely mentén egyenletesek; a normális a domború alakból */const L=[],NX=[],NR=[];for(let i=0;i<C.length;i++){L.push(C[i][0]-C[0][0]);const p=C[Math.max(0,i-1)],o=C[Math.min(C.length-1,i+1)],h=Math.hypot(o[0]-p[0],o[1]-p[1])||1;NX.push((p[1]-o[1])/h);NR.push((o[0]-p[0])/h)}
  for(let i=0;i<C.length;i++){const r=[];for(let j=0;j<=N;j++){const a=j/N*TAU,c=Math.cos(a),e=Math.sin(a);r.push(v(C[i][0],C[i][1]*e,C[i][1]*c,NX[i],NR[i]*e,NR[i]*c,C[i][0],C[i][1]*e*.985,j/N*D.FLUTES,L[i]/ln,0,1,1))}R.push(r)}
  for(let i=0;i+1<R.length;i++)for(let j=0;j<N;j++)q(R[i][j],R[i][j+1],R[i+1][j+1],R[i+1][j])}
 G.p=new Float32Array(P);G.nv=P.length/NP;G.v=new Float32Array(G.nv*ST);G.part={};let nf=0;for(const k in parts){G.part[k]=new Uint16Array(parts[k]);nf+=parts[k].length/4}
 G.ix=new Uint16Array(nf*6);G.n=0;
 const T=['t00','t01','t10','t11'];G.o1=['t00','t01','truss','low','sup','rear','stern','bel','front','t10','t11','cone'];G.o2=['t10','t11','truss','low','sup','rear','stern','bel','front','t00','t01','cone'];G.isT={};for(const t of T)G.isT[t]=1;G.isT.truss=1;return G}
const M=W.JTN={off:0,mo:null,V:null,act:false,roll:0,py:0,lag:0,n:0,caps:0,S:{s:1,ox:0,oy:0,w:1,h:1},
 on(){return!!(D.ON&&!M.off&&W.JSK&&JSK.on())},
 /* a fordulás látszik-e ebben a képkockában, és a festett Pixi-gép rajzolható-e textúrába */
 want(yaw){const s=Math.abs(Math.sin(yaw)),X=W.GFX;if(!(s>D.S_MIN)||!M.on()||!X||X.state!=='run'||!X.app||!W.PIXI||!W.GMACH||!GMACH.want()||(W.DMG&&DMG.gone())||!M.mo){M.act=false;return false}return true},
 geo(){return G||build()},
 /* a futó lánc pontjai: a js/gfxmach.js hurokja (GMACH.U) a két oldalon ellentétes fázissal */
 belt(tp){const g=M.geo(),p=g.p,GM=W.GMACH;if(!GM||!GM.U||!GM.U.length)return;const o=M.mo||0,b0=Number.isFinite(o.trk)?o.trk:0;
  for(let k=0;k<g.trk.length;k++){const t=g.trk[k];if(t.u===0&&!GM.tracks(b0+(t.s?-tp:tp))){t.ok=false;continue}const U=GM.U[t.u];t.ok=!!(U&&U.c.visible);if(!t.ok)continue;const v=U.v,uv=U.uv;
   for(let i=0;i<=t.M;i++){const j=i*4,x0=v[j],y0=v[j+1],x1=v[j+2],y1=v[j+3];let nx=x0-x1,ny=y0-y1;const l=Math.hypot(nx,ny)||1;nx/=l;ny/=l;
    for(let e=0;e<2;e++){const a=(t.tr+i*2+e)*NP;p[a]=x0-nx*D.TREAD_IN;p[a+1]=y0-ny*D.TREAD_IN;p[a+3]=nx;p[a+4]=ny;p[a+5]=0;p[a+9]=uv[j]*2;
     const b=(t.l1+i*2+e)*NP,c=(t.l0+i*2+e)*NP;p[b]=p[c]=e?x1:x0;p[b+1]=p[c+1]=e?y1:y0;p[b+8]=p[c+8]=uv[j]}}}},
 /* a háló a pillanatnyi helyzetben. yaw: tájolás, lag: a hátsó tag késése, bd: a kanyarbeli csuklószög, lift: a test emelése, ph: a fej fázisa */
 pose(yaw,lag,bd,lift,ph,roll,gnd){const g=M.geo(),p=g.p,o=g.v,cs=Math.cos(yaw),sn=Math.sin(yaw),HX=W.JSKDATA?JSKDATA.HX:-5.15,S=M.S,pr=ss(Math.abs(sn)/D.EYE_S)/D.EYE,gb=gnd?D.GROUND:0,cr=Math.cos(roll),sr=Math.sin(roll),fl=-ph/TAU*D.FLUTES;
  const c1=Math.cos(lag),s1=Math.sin(lag),k1=Math.cos(bd),q1=Math.sin(bd),am=D.AMB,di=D.DIF;
  for(let i=0,a=0,b=0;i<g.nv;i++,a+=NP,b+=ST){const w=p[a+10],li=p[a+11];let X=p[a],Y=p[a+1],Z=p[a+2],nx=p[a+3],ny=p[a+4],nz=p[a+5];
   const l0=am+di*Math.max(0,ny*LY+Math.abs(nz)*LZ-Math.abs(nx)*.1);
   if(w>0){let c,s;if(bd!==0){c=w===1?k1:Math.cos(bd*w);s=w===1?q1:Math.sin(bd*w);const d=X-HX,n=nx;X=HX+d*c-Y*s;Y=d*s+Y*c;nx=n*c-ny*s;ny=n*s+ny*c}
    if(lag!==0){c=w===1?c1:Math.cos(lag*w);s=w===1?s1:Math.sin(lag*w);const d=X-HX,n=nx;X=HX+d*c-Z*s;Z=d*s+Z*c;nx=n*c-nz*s;nz=n*s+nz*c}}
   if(li){if(roll!==0){const y=Y,n=ny;Y=y*cr-Z*sr;Z=y*sr+Z*cr;ny=n*cr-nz*sr;nz=n*sr+nz*cr}Y-=lift}
   const x=X*cs-Z*sn,z=X*sn+Z*cs,Nx=nx*cs-nz*sn,Nz=nx*sn+nz*cs,f=1/(1-Math.min(z*pr,.6)),ds=Nx*LX+ny*LY+Nz*LZ,k=p[a+12];
   o[b]=x*f;o[b+1]=gb+(Y-gb)*f;o[b+2]=(p[a+6]*S.s+S.ox)/S.w;o[b+3]=((p[a+7]-(li?lift:0))*S.s+S.oy)/S.h;o[b+4]=k===1?p[a+8]+fl:p[a+8];o[b+5]=p[a+9];
   const L=am+di*Math.max(0,ds);o[b+6]=k===1?l0/l0+(cl(L*1.12,.42,1.3)-1)*M.mx:k===2?cl(L,.4,1.15):cl(L/l0,D.L_MIN,D.L_MAX);
   // csillanás: a fény tükörképe a néző felé
   const rz=2*Math.max(0,ds)*Nz-LZ;o[b+7]=k===1&&rz>0?D.SPEC*Math.pow(rz,D.SPEC_P)*M.mx:0;o[b+8]=k}
  // látható lapok a festés sorrendjében (hátulról előre); az egységek domborúak, ezért elég a körüljárás
  const od=cs>=0?g.o1:g.o2,ix=g.ix,trk=gnd&&lift>=D.LIFT*D.LIFT_MIN;let n=0;
  for(let e=0;e<od.length;e++){if(g.isT[od[e]]&&!trk)continue;const F=g.part[od[e]];for(let i=0;i<F.length;i+=4){const A=F[i]*ST,B=F[i+1]*ST,C=F[i+2]*ST,E=F[i+3]*ST,s=(o[C]-o[A])*(o[E+1]-o[B+1])-(o[C+1]-o[A+1])*(o[E]-o[B]);
    const t=F[i]===F[i+3]?(o[B]-o[A])*(o[C+1]-o[A+1])-(o[B+1]-o[A+1])*(o[C]-o[A]):s;if(!(t<0))continue;ix[n++]=F[i];ix[n++]=F[i+1];ix[n++]=F[i+2];if(F[i]!==F[i+3]){ix[n++]=F[i];ix[n++]=F[i+2];ix[n++]=F[i+3]}}}
  g.n=n;return n},
 mx:0,cv:null,cx:null,ap:null,mesh:null,root:null,mt:null,tc:null,nk:'',gl:[]
};
/* a körbefutó fejfestés (a horonycsempe a fej szintszínében, vídiafogakkal) és a futófelület – szintváltáskor sül */
const mkc=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
function skins(P){const T=GMACH.T,e=T.fluteL&&T.fluteL.src?T.fluteL:T.flute,k=(GMACH.rk||0)+'|'+GMACH.ver+'|'+(S&&S.u?S.u.f:0);if(k===M.nk&&M.cn)return;M.nk=k;if(!M.cn){M.cn=mkc(512,256);M.td=mkc(256,64)}
 {const c=M.cn,x=c.getContext('2d');x.globalCompositeOperation='source-over';x.clearRect(0,0,512,256);for(let i=0;i<2;i++)x.drawImage(e.src,i*256,0,256,256);
}
 {const c=M.td,x=c.getContext('2d');x.fillStyle='#17110d';x.fillRect(0,0,128,64);const g=x.createLinearGradient(0,6,0,58);g.addColorStop(0,'#a9764c');g.addColorStop(.3,'#7a4f31');g.addColorStop(.75,'#4a2f1e');g.addColorStop(1,'#22160f');x.fillStyle=g;x.fillRect(3,8,122,48);
  x.fillStyle='#c79262';x.fillRect(3,18,122,5);x.fillStyle='#2a1a11';x.fillRect(3,30,122,6);x.fillRect(38,8,5,48);x.fillRect(85,8,5,48);x.fillStyle='#d9a876';for(const a of[20,64,107]){x.beginPath();x.arc(a,45,3.4,0,7);x.fill()}
  // jobb fél: a fejgyűrű homloklapja (balról jobbra a középtől a peremig, függőlegesen egy csavarosztás)
  const q=x.createLinearGradient(128,0,256,0);q.addColorStop(0,'#15100d');q.addColorStop(.72,'#1c1511');q.addColorStop(.84,'#4d3323');q.addColorStop(.9,'#8a5f41');q.addColorStop(.975,'#b98660');q.addColorStop(1,'#3a271b');x.fillStyle=q;x.fillRect(128,0,128,64);
  x.fillStyle='#1d130d';x.beginPath();x.ellipse(242,32,7,9,0,0,7);x.fill();x.fillStyle='#d8a070';x.beginPath();x.ellipse(242,31.5,5,6.4,0,0,7);x.fill();x.fillStyle='#f3cfa6';x.beginPath();x.ellipse(240.5,29.5,2,2.4,0,0,7);x.fill()}
 if(M.ta){M.ta.baseTexture.update();M.tb.baseTexture.update()}}
function gpu(P){if(M.ap===GFX.app&&M.mesh)return true;const g=M.geo();M.cv=M.cv||mkc(2,2);M.cx=M.cx||M.cv.getContext('2d');M.nk='';M.ta=M.tb=null;skins(P);
 const rep=t=>{t.baseTexture.wrapMode=P.WRAP_MODES.REPEAT;t.baseTexture.mipmap=P.MIPMAP_MODES.ON;return t},one=c=>new P.Texture(new P.BaseTexture(c));M.tc=one(M.cv);M.ta=rep(one(M.cn));M.tb=rep(one(M.td));
 const vb=new P.Buffer(g.v,false,false),ib=new P.Buffer(g.ix,false,true),ge=new P.Geometry(),FL=P.TYPES.FLOAT;ge.addAttribute('aP',vb,2,false,FL,ST*4,0);ge.addAttribute('aT',vb,4,false,FL,ST*4,8);ge.addAttribute('aL',vb,3,false,FL,ST*4,24);ge.addIndex(ib);
 M.un={uCap:M.tc,uCone:M.ta,uTread:M.tb,uLink:GMACH.T.link.tex,uMix:0,uTint:new Float32Array([1,1,1])};M.mesh=new P.Mesh(ge,P.Shader.from(VS,FS,M.un));M.vb=vb;M.ib=ib;M.root=new P.Container();M.root.addChild(M.mesh);M.stage=new P.Container();M.stage.addChild(M.root);M.mt=new P.Matrix();M.ap=GFX.app;return true}
/* az oldalkép felvétele: a világ-pufferrel azonos méretű vászon (a Pixi-nézet nem méreteződik át) */
function capture(x,draw,OUT,sc){const w=x.canvas.width|0,h=x.canvas.height|0,B=D.SRC,S=M.S,c=M.cv,g=M.cx,J=W.JSK;if(w<16||h<16)return false;if(c.width!==w||c.height!==h){c.width=w;c.height=h}
 const s=Math.min((w-8)/(B[2]-B[0]),(h-8)/(B[3]-B[1]),Math.max(8,sc*D.CAP_Q))/* a képernyő léptékében: nincs szemcsésedés, és a körvonal is ugyanolyan vastag */;S.s=s;S.w=w;S.h=h;S.ox=4-B[0]*s;S.oy=4-B[1]*s;
 g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.clearRect(0,0,w,h);g.setTransform(s,0,0,s,S.ox,S.oy);
 const o=M.mo,bd=J.bd,bc=J.bc,bs=J.bs;M.gl.length=0;o.GL=M.gl;o.lamp=()=>{};J.bd=0;J.bc=1;J.bs=0;if(W.SUSPB)SUSPB.cur=1;
 M.baking=true;/* a lámpák fényudvara ilyenkor csak a gép képpontjaira kerül (js/vlight.js halo) */try{J.rend(g,q=>draw(q,o),OUT);if(M.V){/* a géptesten ülő, világ-rétegű rátétek (oxigéntartály, porszemcse-generátor, gáztartály) is a képre kerülnek */const V=M.V,q={x:g,K:s/J.scale(),dt:0,o:null,ts:V.ts,cx:0,cy:0,rx:V.rx,ry:V.ry,bm:{a:s,b:0,c:0,d:s},lw:(a,b)=>[S.ox+a*s,S.oy+(b-(W.TBM&&TBM.L&&TBM.on()?TBM.L:0))*s]};g.save();g.setTransform(1,0,0,1,0,0);try{if(W.O2&&O2.draw)O2.draw(q);if(W.SPG&&SPG.draw)SPG.draw(q);if(W.GTKR)GTKR.mach(q)}catch(e){}g.restore()}}
 finally{M.baking=false;J.bd=bd;J.bc=bc;J.bs=bs;if(W.SUSPB)SUSPB.cur=0}
 M.tc.baseTexture.setSize?M.tc.baseTexture.resource.resize(w,h):0;M.tc.baseTexture.update();M.caps++;return true}
let shs=null;
function shadow(x,yaw,K){const q=D.SH;if(!shs){shs=mkc(128,32);const g=shs.getContext('2d');g.setTransform(1,0,0,.25,0,0);const r=g.createRadialGradient(64,64,4,64,64,63);r.addColorStop(0,'rgba(0,0,0,1)');r.addColorStop(.55,'rgba(0,0,0,.62)');r.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=r;g.fillRect(0,0,128,128)}
 const c=Math.cos(yaw),rx=Math.abs(c)*q[1]+Math.abs(Math.sin(yaw))*q[2],ga=x.globalAlpha;x.globalAlpha=ga*q[4];x.drawImage(shs,(q[0]*c-rx)*K,(D.GROUND-q[3])*K,2*rx*K,2*q[3]*K);x.globalAlpha=ga}
/* a képkocka (index.html drawF): x a gép helyén áll (elforgatva, képpontban), K képpont/m. true = kirajzolva */
M.draw=function(x,K,yaw,dt,gnd,draw,OUT){const P=W.PIXI;let m;try{m=x.getTransform()}catch(e){return false}
 const lift=W.TBM&&TBM.L&&TBM.on()?TBM.L:0;gpu(P);if(!M.act){if(!capture(x,draw,OUT,Math.hypot(m.a,m.b)*K))return false;M.act=true;M.roll=0;M.py=yaw;skins(P)/* a felvétel után: ekkor áll be a szintszín */}
 const w=x.canvas.width|0,h=x.canvas.height|0,wy=dt>0?cl((yaw-M.py)/dt,-20,20):0;M.py=yaw;M.roll+=(cl(wy/D.ROLL_W,-1,1)*D.ROLL*(gnd?1:0)*(1-Math.abs(Math.cos(yaw)))-M.roll)*Math.min(1,(dt||0)*D.ROLL_K);
 M.lag=W.T3&&T3.bend?T3.bend(yaw):0;M.mx=ss(Math.abs(Math.sin(yaw))/D.CONE_S);if(gnd)M.belt(W.GRN&&Number.isFinite(GRN.tp)?GRN.tp:0);
 const n=M.pose(yaw,M.lag,W.JSK?JSK.bd:0,lift,W.SPIN&&Number.isFinite(SPIN.ph)?SPIN.ph:0,M.roll,gnd);if(!n)return false;M.n=n;
 if(gnd)shadow(x,yaw,K);
 GFX.size(w,h);M.vb.update();M.ib.update();M.mesh.start=0;M.mesh.size=n;const u=M.mesh.shader.uniforms,ti=GMACH.U[0]?GMACH.U[0].me.tint:0xffffff;u.uMix=M.mx;u.uLink=GMACH.T.link.tex;u.uTint[0]=(ti>>16&255)/255;u.uTint[1]=(ti>>8&255)/255;u.uTint[2]=(ti&255)/255;
 const t=M.mt;t.set(m.a*K,m.b*K,m.c*K,m.d*K,m.e,m.f);M.root.transform.setFromMatrix(t);GFX.app.renderer.render(M.stage);
 // kivágás: a kirajzolt háló befoglaló téglalapja
 const o=G.v,ix=G.ix;let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(let i=0;i<n;i++){const j=ix[i]*ST,X=t.a*o[j]+t.c*o[j+1]+t.tx,Y=t.b*o[j]+t.d*o[j+1]+t.ty;if(X<x0)x0=X;if(X>x1)x1=X;if(Y<y0)y0=Y;if(Y>y1)y1=Y}
 x0=Math.max(0,Math.floor(x0-1));y0=Math.max(0,Math.floor(y0-1));x1=Math.min(w,Math.ceil(x1+1));y1=Math.min(h,Math.ceil(y1+1));if(x1-x0<1||y1-y0<1)return true;
 x.save();x.setTransform(1,0,0,1,0,0);x.drawImage(GFX.view,x0,y0,x1-x0,y1-y0,x0,y0,x1-x0,y1-y0);x.restore();return true};
/* Álló kép a depóhoz (js/depotrig.js): ugyanaz a háló és festés 2:1 izometriában, kinyitott futóművel, a cv vászonra; k: képpont/m.
   A gép (a, b, z) pontja a képen: ((a−z)·k + e[0], ((a+z)/2 + b)·k + e[1]). true = elkészült. Csak sütéskor fut, nem képkockánként.
   v8.44: ob = true – csak az oldalkép felvétele kell (M.cv, M.S), a térbeli kép kimarad.
   v8.45: ob = {c: [cx, cy, z0], only, pass(i, kép, felvétel, elhelyezés, emelés)}: enyhén ferde oldalnézet a már kész felvételből a Depó 2.0-hoz (render/depot2/rigob.js):
   az (a, b, z) pont képe (a + (z−z0)·cx, b + (z−z0)·cy); a z0 síkban álló oldallap helyben marad; only: csak ez az egy menet rajzolódik.
   v8.53: ob.tile = i: a menetnek csak az i. darabja készül; a visszatérés 2, amíg van hátra (a pass() csak az utolsó után fut). */
const RK={t00:0,t01:0,truss:1,t10:2,t11:2,low:3,rear:4,sup:5,bel:6,front:7,cone:8};
const RKO={t00:0,t01:0,truss:1,t10:2,t11:2,cone:3,front:4,bel:5,rear:6,low:7,sup:8},RKS=[3,8,9];
const REST={glow:0,ts:0,ph:0,sp:0,sk:0,dr:false,act:false,lit2:false,lw:(a,b)=>[a,b],GL:[],lamp:()=>{},dep:0,heat:0,ht:0,stroke:0,trk:0,pv:0,grip:1,main:1,hyd:0,alarm:false,brk:0,bkT:0};
// a színpad w x h méretű képe a világ vásznánál nagyobb képnél is, átméretezés nélkül: darabonként eltolva, egy közös vászonra másolva
// v8.53: only: csak ez az egy darab készül (képkockánként egy); null, amíg van hátra
function tiles(w,h,k,e,only){const c=M.tl||(M.tl=mkc(2,2)),x=c.getContext('2d'),W0=GFX.w,H0=GFX.h,one=only>=0;if(c.width!==w||c.height!==h){c.width=w;c.height=h}else if(!(only>0))x.clearRect(0,0,w,h);let n=0;
 for(let b=0;b<h;b+=H0)for(let a=0;a<w;a+=W0){if(one&&n++!==only)continue;const p=Math.min(W0,w-a),q=Math.min(H0,h-b);M.mt.set(k,0,0,k,e[0]-a,e[1]-b);M.root.transform.setFromMatrix(M.mt);GFX.app.renderer.render(M.stage);x.drawImage(GFX.view,0,0,p,q,a,b,p,q)}return one&&only+1<n?null:c}
M.isoOk=()=>{const X=W.GFX;return!!(M.on()&&X&&X.state==='run'&&X.app&&W.PIXI&&W.GMACH&&GMACH.want()&&!(W.DMG&&DMG.gone()))};
M.iso=function(cv,k,e,draw,OUT,ob){if(!M.isoOk())return false;const P=W.PIXI,w=cv.width|0,h=cv.height|0,x=cv.getContext('2d');if(!x||w<16||h<16)return false;
 const mo=M.mo,T=W.TBM,L=T?T.L:0,u=T?T.u:0,li=T&&Number.isFinite(T.LIFT)?T.LIFT:D.LIFT,sp=W.SPIN?SPIN.ph:0;gpu(P);
 const J=W.JKT,jf=J?J.fx:null;try{if(J&&jf===null)J.fx=0;/* v8.20: a sütött állókép nyitott gépet mutat; a jelenetek a JKT.fx-szel kérhetnek zártat */REST.ht=S0().u.f;M.mo=REST;if(T){T.L=li;T.u=1}if(!(ob&&ob!==true)&&!capture(x,draw,OUT,k*1.2))return false;if(ob===true)return true;skins(P);M.belt(0)}
 finally{if(J)J.fx=jf;M.mo=mo;if(T){T.L=L;T.u=u}if(W.SPIN)SPIN.ph=sp;M.act=false}
 const g=M.geo(),p=g.p,o=g.v,S=M.S,I=D.ISO,ll=Math.hypot(I[0],I[1],I[2]),ia=I[0]/ll,ib=I[1]/ll,iz=I[2]/ll,am=D.AMB,di=D.DIF;
 for(let i=0,a=0,b=0;i<g.nv;i++,a+=NP,b+=ST){const K=p[a+12],hl=p[a+11]?li:0,nx=p[a+3],ny=p[a+4],nz=p[a+5],in1=K===2&&p[a+6]===0?D.ISO_IN:0/* futófelület: a látható lánc széléig */,X=p[a]-nx*in1,Y=p[a+1]-hl-ny*in1,Z=p[a+2],l0=am+di*Math.max(0,ny*LY+Math.abs(nz)*LZ-Math.abs(nx)*.1),ds=nx*ia+ny*ib+nz*iz,l=am+di*Math.max(0,ds);
  o[b]=ob?X+(Z-ob.c[2])*ob.c[0]:X-Z;o[b+1]=ob?Y+(Z-ob.c[2])*ob.c[1]:(X+Z)*.5+Y;o[b+2]=(p[a+6]*S.s+S.ox)/S.w;o[b+3]=((p[a+7]-hl)*S.s+S.oy)/S.h;o[b+4]=p[a+8];o[b+5]=p[a+9];
  o[b+6]=K===1?cl(l*1.12,.42,1.3):K===2?cl(l,.4,1.15):cl(l/l0,D.L_MIN,D.L_MAX);o[b+7]=K===1?D.SPEC*.6*Math.pow(Math.max(0,ds),D.SPEC_P):0;o[b+8]=K}
 // a látható lapok hátulról előre: részenként, azon belül a néző iránya (1, 1, fel) szerinti mélységben
 const Q=[],RQ=ob?RKO:RK;for(const n in RQ){const F=g.part[n],tk=g.isT[n]&&n!=='truss'?g.trk[(n[1]==='1'?2:0)+(n[2]==='1'?1:0)]:null;if(!F||tk&&!tk.ok)continue;
  for(let i=0;i<F.length;i+=4){const A=F[i],B=F[i+1],C=F[i+2],E=F[i+3],a=A*ST,b=B*ST,c=C*ST,f=E*ST,s=A===E?(o[b]-o[a])*(o[c+1]-o[a+1])-(o[b+1]-o[a+1])*(o[c]-o[a]):(o[c]-o[a])*(o[f+1]-o[b+1])-(o[c+1]-o[a+1])*(o[f]-o[b]);
   const K=p[A*NP+12];if(ob&&(n==='truss'&&K===0||n==='bel'&&K===2))continue;
   if(n==='sup'&&K>.1&&K<1||n==='sup'&&p[A*NP+7]<-3.2)continue;/* kémények, árboc, távcső: lent, saját képpel */if(K===3?!(p[A*NP+5]>0):K!==2&&!(s<0)||K===2&&!tk&&!(s<0))continue;let d=0;for(const v of[A,B,C,E])d+=ob?p[v*NP+2]-p[v*NP]*ob.c[0]-p[v*NP+1]*ob.c[1]:p[v*NP]+p[v*NP+2]-p[v*NP+1]*.82;Q.push([RQ[n]*1e4+(ob?500:0)+d,A,B,C,E])}}
 Q.sort((a,b)=>a[0]-b[0]);let n=0;const ix=g.ix;for(const q of Q){ix[n++]=q[1];ix[n++]=q[2];ix[n++]=q[3];if(q[1]!==q[4]){ix[n++]=q[1];ix[n++]=q[3];ix[n++]=q[4]}}if(!n)return false;
 /* v8.47: az oldalnézet a világ vásznán, darabokban készül (tiles): az oda-vissza átméretezés minden menetben megállította a videokártyát */if(ob&&GFX.w>=64&&GFX.h>=64)GFX.size(GFX.w,GFX.h);else GFX.size(w,h);M.vb.update();M.ib.update();M.mesh.start=0;M.mesh.size=n;const U=M.mesh.shader.uniforms,ti=GMACH.U[0]?GMACH.U[0].me.tint:0xffffff;U.uMix=1;U.uLink=GMACH.T.link.tex;U.uTint[0]=(ti>>16&255)/255;U.uTint[1]=(ti>>8&255)/255;U.uTint[2]=(ti&255)/255;
 M.mt.set(k,0,0,k,e[0],e[1]);M.root.transform.setFromMatrix(M.mt);
 // ferde nézet: három menet (0: futómű, 1: test és fej, 2: a tető tárgyai); a hívó rétegenként rakja össze
 if(ob){let a=0,c=0;for(let i=0;i<3;i++){while(c<Q.length&&(Q[c][0]/1e4|0)<RKS[i])c++;const f=a;for(;a<c;a++);let i0=0,i1=0;for(let j=0;j<c;j++){const l=Q[j][1]!==Q[j][4]?6:3;if(j<f)i0+=l;i1+=l}if(i!==ob.only)continue;M.mesh.start=i0;M.mesh.size=i1-i0;const z=tiles(w,h,k,e,ob.tile);if(!z){M.mesh.start=0;return 2}ob.pass(i,z,M.cv,S,li)}M.mesh.start=0;return true}
 GFX.app.renderer.render(M.stage);x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.globalCompositeOperation='source-over';x.clearRect(0,0,w,h);x.drawImage(GFX.view,0,0,w,h,0,0,w,h);
 // a kazán homloklapja, majd a kémények, az árboc és a távcső a felvételből, a néző felé állítva; a kémények tetején kerek nyílás
 const px=(a,b,z)=>[(a-z)*k+e[0],((a+z)*.5+b)*k+e[1]],oval=(X,Y,r,c)=>{x.fillStyle=c;x.beginPath();x.ellipse(X,Y,r*1.414*k,r*.707*k,0,0,TAU);x.fill()};
 {const q=D.ISO_CAP,c=px(q[0],q[1]-li,0);x.save();x.transform(-k,k*.5,0,k,c[0],c[1]);for(let i=0;i<D.ISO_CAPC.length;i++){x.fillStyle=D.ISO_CAPC[i];x.beginPath();x.ellipse(0,0,q[3]*(1-i*.16),q[2]*(1-i*.16),0,0,TAU);x.fill()}x.restore()}
 for(const q of D.ISO_POST){const c=px(q[0],q[2]-li,0),W0=q[1]*2*q[4]*k,H0=(q[3]-q[2])*k;x.save();x.transform(1,q[5],0,1,c[0],c[1]);x.drawImage(M.cv,(q[0]-q[1])*S.s+S.ox,(q[2]-li)*S.s+S.oy,q[1]*2*S.s,(q[3]-q[2])*S.s,-W0/2,0,W0,H0);x.restore();
  if(q[6]>0){oval(c[0],c[1]+q[7]*k,q[6],D.ISO_CAPC[0]);oval(c[0],c[1]+q[7]*k,q[6]*.72,'#120c09')}}
 return true};
if(W.on)W.on('world.front',V=>{M.V=V});
})(typeof window!=='undefined'?window:globalThis);
