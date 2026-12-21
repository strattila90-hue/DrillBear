/* Drill Up – v7.24 F: a Műhely élő, színes szerkezeti rajza (Straszi 2026-12-21, docs/TERV_v724.md F; adatok: data/workshop.js).
   A körvonal a játékbeli gépé: ugyanazokat a festett képeket rajzolja egy forrásvászonra (test, díszítés, kazán, fúrófej, kerekek),
   ugyanazokkal a gépi méter-koordinátákkal, majd élkiemeléssel (Sobel) izzó vonalrajzot készít belőle, zónánként a modul színében.
   • Az élek és a zónatérkép egyszer készülnek (a képek betöltése után); állapotváltáskor (kiválasztás, kopás, javítás) csak a színezés fut.
   • Két vászon: az alsón minden csoport (a nem kiválasztottak halványan), a felsőn csak a kiválasztott – ezen van a CSS-ragyogás.
   • Csak a Műhely megnyitásakor és változáskor fut, a játék fő ciklusát nem érinti. Node alatt (tesztek) a tiszta függvények működnek. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('bpdraw');
const D=()=>W.WSDATA;
const KEYS=['h','d','t','g','cab','c','f','l'];
const cl=(v,a,b)=>v<a?a:v>b?b:v;
const IM={};
const BPD={KEYS,ready:false,busy:false,w:0,h:0,E:null,A:null,Z:null,lk:'',flash:0,flashK:'',
 /* a pont (m) zónája – az adat elsőbbségi sorrendjében; ami kimarad, az a géptest */
 zone(x,y){const d=D();if(!d||!Number.isFinite(x)||!Number.isFinite(y))return'h';for(let i=0;i<d.ZONES.length;i++){const z=d.ZONES[i];if(x>=z[1]&&x<z[3]&&y>=z[2]&&y<z[4])return z[0]}return'h'},
 hex(c){const m=/^#([0-9a-f]{6})$/i.exec(String(c||''));if(!m)return[255,255,255];const n=parseInt(m[1],16);return[(n>>16)&255,(n>>8)&255,n&255]},
 mix(a,b,k){k=cl(+k||0,0,1);return[Math.round(a[0]+(b[0]-a[0])*k),Math.round(a[1]+(b[1]-a[1])*k),Math.round(a[2]+(b[2]-a[2])*k)]},
 /* az állapot, amit a rajz mutat: kiválasztás, kopás (%), páncél (%), töltöttség (0..1) */
 st(sel){const o={sel:sel||'d',hw:0,tk:0,hp:100,fuel:1,cargo:0,gen:1};
  try{o.hw=cl(+S.hw||0,0,100)}catch(e){}try{o.tk=W.WEAR?cl(+WEAR.tk()||0,0,100):0}catch(e){}try{o.hp=cl(Number.isFinite(+S.hp)?+S.hp:100,0,100)}catch(e){}
  try{o.fuel=cl(S.fuel/tank(),0,1)||0}catch(e){}try{o.cargo=cl((W.DEP?DEP.used():cargoKg())/cap(),0,1)||0}catch(e){}
  try{const g=W.GN&&GN[S.u.g];o.gen=g&&g[4]?cl(S.gf/g[4],0,1)||0:1}catch(e){}return o},
 /* a zóna színe az állapotból: a fúrófej és a lánctalp a kopással sötétedik */
 col(k,st){const d=D(),c=BPD.hex(d&&d.COL[k]),dk=BPD.hex(d&&d.WEAR_DARK),K=d?d.WEAR_K:.7;
  if(k==='f')return BPD.mix(c,dk,K*cl((st&&st.hw||0)/100,0,1));if(k==='l')return BPD.mix(c,dk,K*cl((st&&st.tk||0)/100,0,1));return c},
 /* fényerő: kiválasztott 1, kabin állandó, a többi halvány */
 lum(k,st){const d=D();if(st&&k===st.sel)return 1;if(k==='cab')return d?d.CAB_K:.6;return d?d.DIM:.3},
 key(st){return[st.sel,Math.round(st.hw),Math.round(st.tk)].join('|')},
 /* képek betöltése egyszer; ha mind megjött (vagy hibázott), elkészül a forrás és a rajz frissül */
 load(){if(BPD.busy||BPD.ready||typeof Image==='undefined'||typeof document==='undefined')return;const d=D();if(!d)return;BPD.busy=true;
  const ks=Object.keys(d.IMG);let left=ks.length;const done=()=>{if(--left>0)return;BPD.busy=false;try{BPD.build()}catch(e){if(W.DBG)DBG.err='bpdraw: '+(e.message||e)}BPD.paint()};
  for(const k of ks){const i=new Image();IM[k]=i;i.onload=done;i.onerror=()=>{IM[k]=null;done()};i.src=d.IMG[k]}},
 ok(i){return!!(i&&i.complete&&i.naturalWidth)},
 /* forrásvászon -> élek (E, 0..1), átlátszatlanság (A) és zónatérkép (Z) */
 build(){const d=D(),w=Math.round((d.X1-d.X0)*d.PPM),h=Math.round((d.Y1-d.Y0)*d.PPM),c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');if(!g)return;
  g.setTransform(d.PPM,0,0,d.PPM,-d.X0*d.PPM,-d.Y0*d.PPM);g.lineJoin='round';g.lineCap='round';
  const B=d.BODY,Hd=d.HEAD,Bo=d.BOILER,M=d.MAST,R=d.TRK_R,cy=d.TRK_CY+d.TRK_DROP;
  // futómű: lábak, láncok, kerekek (a test mögött)
  g.fillStyle='#5a5a5a';g.strokeStyle='#e0e0e0';g.lineWidth=.07;
  for(const x of d.LEGS){g.fillRect(x-d.LEG_W/2,1.7,d.LEG_W,cy-1.7-.25);g.strokeRect(x-d.LEG_W/2,1.7,d.LEG_W,cy-1.7-.25)}
  for(const u of d.TRK_UNITS){const xr=u[0],xf=u[1],L2=xf-xr;g.fillStyle='#3c3c3c';g.beginPath();if(g.roundRect)g.roundRect(xr-R,cy-R,L2+2*R,2*R,R);else g.rect(xr-R,cy-R,L2+2*R,2*R);g.fill();
   g.strokeStyle='#e8e8e8';g.lineWidth=.09;g.stroke();g.setLineDash([.12,.22]);g.lineWidth=.16;g.strokeStyle='#9a9a9a';g.stroke();g.setLineDash([]);
   g.fillStyle='#2a2a2a';g.fillRect(xr,cy-.32,L2,.5);g.strokeStyle='#cfcfcf';g.lineWidth=.05;g.strokeRect(xr,cy-.32,L2,.5);
   const wh=(img,x,y,r)=>{if(BPD.ok(img))g.drawImage(img,x-r,y-r,2*r,2*r);else{g.beginPath();g.arc(x,y,r,0,7);g.fillStyle='#777';g.fill();g.stroke()}};
   for(let i=0;i<d.ROAD_N;i++)wh(IM.road,xr+d.ROAD_IN+i*(L2-2*d.ROAD_IN)/Math.max(1,d.ROAD_N-1),cy+d.ROAD_Y,d.ROAD_R);wh(IM.sprk,xr,cy,d.SPRK_R);wh(IM.road,xf,cy,d.IDLER_R)}
  // árboc
  g.strokeStyle='#e8e8e8';g.lineWidth=.16;g.beginPath();g.moveTo(M[0],M[1]);g.lineTo(M[0],M[2]);g.stroke();g.fillStyle='#666';g.fillRect(M[0]-M[3],M[2]-.32,2*M[3],.32);g.lineWidth=.06;g.strokeRect(M[0]-M[3],M[2]-.32,2*M[3],.32);
  // kazán, test, díszítés, fúrófej (a játék képei, a játék helyén)
  if(BPD.ok(IM.boiler))g.drawImage(IM.boiler,Bo[0],Bo[1],Bo[2],Bo[3]);
  if(BPD.ok(IM.body))g.drawImage(IM.body,B[0],B[1],B[2],B[3]);if(BPD.ok(IM.trim))g.drawImage(IM.trim,B[0],B[1],B[2],B[3]);
  if(BPD.ok(IM.cone))g.drawImage(IM.cone,Hd[0],Hd[1],Hd[2],Hd[3]);
  // a felszíni áramfejlesztő jelképe (a gép mellett)
  {const G=d.GEN;g.fillStyle='#555';g.strokeStyle='#e8e8e8';g.lineWidth=.07;g.fillRect(G[0],G[1],G[2],G[3]);g.strokeRect(G[0],G[1],G[2],G[3]);
   g.beginPath();g.arc(G[0]+G[2]*.33,G[1]+G[3]*.55,G[3]*.3,0,7);g.stroke();g.strokeRect(G[0]+G[2]*.62,G[1]+G[3]*.25,G[2]*.28,G[3]*.5);
   g.beginPath();g.moveTo(G[0]+G[2]*.8,G[1]);g.lineTo(G[0]+G[2]*.8,G[1]-.35);g.stroke()}
  const id=g.getImageData(0,0,w,h).data,n=w*h,Lm=new Float32Array(n),A=new Uint8Array(n),E=new Float32Array(n),Z=new Uint8Array(n);
  for(let i=0,j=0;i<n;i++,j+=4){const a=id[j+3];A[i]=a;Lm[i]=(id[j]*.3+id[j+1]*.59+id[j+2]*.11)*a/255}
  const ER=d.E_REF;
  for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=y*w+x,
   lx=Lm[i-w+1]+2*Lm[i+1]+Lm[i+w+1]-Lm[i-w-1]-2*Lm[i-1]-Lm[i+w-1],ly=Lm[i+w-1]+2*Lm[i+w]+Lm[i+w+1]-Lm[i-w-1]-2*Lm[i-w]-Lm[i-w+1],
   ax=A[i-w+1]+2*A[i+1]+A[i+w+1]-A[i-w-1]-2*A[i-1]-A[i+w-1],ay=A[i+w-1]+2*A[i+w]+A[i+w+1]-A[i-w-1]-2*A[i-w]-A[i-w+1];
   const m=Math.max(Math.sqrt(lx*lx+ly*ly),Math.sqrt(ax*ax+ay*ay)*.7)/4;E[i]=m>=ER?1:m/ER}
  for(let y=0;y<h;y++){const my=d.Y0+(y+.5)/d.PPM;for(let x=0;x<w;x++)Z[y*w+x]=KEYS.indexOf(BPD.zone(d.X0+(x+.5)/d.PPM,my))}
  BPD.w=w;BPD.h=h;BPD.E=E;BPD.A=A;BPD.Z=Z;BPD.ready=true;BPD.lk=''},
 /* a két vászon kifestése az állapotból (a Műhely minden újrarajzolása után) */
 paint(){if(typeof document==='undefined')return;const cb=document.getElementById('bpdC'),ct=document.getElementById('bpdS');if(!cb||!ct)return;
  if(!BPD.ready){BPD.load();return}const d=D(),w=BPD.w,h=BPD.h,st=BPD.st(W.BP?BP.sel:'d');
  for(const c of[cb,ct]){if(c.width!==w)c.width=w;if(c.height!==h)c.height=h}
  const gb=cb.getContext('2d'),gt=ct.getContext('2d');if(!gb||!gt)return;
  const ib=gb.createImageData(w,h),it=gt.createImageData(w,h),pb=ib.data,pt=it.data,E=BPD.E,A=BPD.A,Z=BPD.Z,nk=KEYS.length;
  const CR=new Float32Array(nk),CG=new Float32Array(nk),CB=new Float32Array(nk),K=new Float32Array(nk),SEL=new Uint8Array(nk);
  for(let z=0;z<nk;z++){const c=BPD.col(KEYS[z],st);CR[z]=c[0];CG[z]=c[1];CB[z]=c[2];K[z]=BPD.lum(KEYS[z],st);SEL[z]=KEYS[z]===st.sel?1:0}
  const FI=d.FILL,GAM=d.E_GAM,CORE=d.CORE,n=w*h;
  for(let i=0,j=0;i<n;i++,j+=4){const e=E[i],a=A[i];if(e<.004&&a===0)continue;const z=Z[i],k=K[z],s=SEL[z],ea=e>0?Math.pow(e,GAM):0;
   const al=Math.min(1,ea*k+(a/255)*FI*k*(s?2:1));if(al<.004)continue;let r=CR[z],gg=CG[z],b=CB[z];
   if(s){const wk=ea*ea*CORE;r+=(255-r)*wk;gg+=(255-gg)*wk;b+=(255-b)*wk}
   const P=s?pt:pb;P[j]=r;P[j+1]=gg;P[j+2]=b;P[j+3]=al*255}
  gb.putImageData(ib,0,0);gt.putImageData(it,0,0);BPD.lk=BPD.key(st);
  const calm=!!(W.CALM&&CALM.on()),fl=!calm&&BPD.flash&&Date.now()-BPD.flash<(d.FLASH_MS||700)&&BPD.flashK===st.sel;ct.classList.toggle('fl',!!fl);if(fl)BPD.flash=0},
 /* fejlesztés után: a következő kifestés egyszer felvillantja a csoportot (Nyugodt képben nem) */
 mark(k){BPD.flash=Date.now();BPD.flashK=k},
 /* koordináta-átváltás az SVG-réteghez (viewBox: VB_W egység széles) */
 vx(x){const d=D();return(x-d.X0)*d.VB_W/(d.X1-d.X0)},
 vy(y){const d=D();return(y-d.Y0)*d.VB_W/(d.X1-d.X0)},
 vh(){const d=D();return(d.Y1-d.Y0)*d.VB_W/(d.X1-d.X0)}
};
W.BPD=BPD;
})(typeof window!=='undefined'?window:globalThis);
