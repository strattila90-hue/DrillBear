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
 /* a futómű a játék adataiból (felszíni, kiereszkedett állapot); a hiányzó modulnál a WSDATA tartaléka */
 geo(){const d=D(),G=W.GMDATA,TV=W.THEMEDATA&&W.THEMEDATA.SUSPV;let U=null;try{U=W.TRK&&TRK.units?TRK.units():null}catch(e){}
  const L=W.TBM&&Number.isFinite(TBM.LIFT)?TBM.LIFT:d.LIFT;
  return{L,units:U&&U.length?U:d.TRK_UNITS,legs:G&&G.LEG_X||d.LEG_X,fy:(G&&Number.isFinite(G.FRAME_Y)?G.FRAME_Y:d.FRAME_Y)+L,fh:G&&G.FRAME_H||d.FRAME_H,pad:G&&G.FRAME_PAD||d.FRAME_PAD,
   cy:d.TRK_CY+L,r:d.TRK_R,nw:TV?TV.NW:d.ROAD_N,win:TV?TV.W_IN:d.ROAD_IN,wy:TV?TV.W_Y:d.ROAD_Y,wr:TV?TV.W_R:d.ROAD_R}},
 /* forrásvászon -> élek (E, 0..1), átlátszatlanság (A) és zónatérkép (Z) – izzó vonalrajz (Straszi mintaképe) */
 build(){const d=D(),w=Math.round((d.X1-d.X0)*d.PPM),h=Math.round((d.Y1-d.Y0)*d.PPM),c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');if(!g)return;
  g.setTransform(d.PPM,0,0,d.PPM,-d.X0*d.PPM,-d.Y0*d.PPM);g.lineJoin='round';g.lineCap='round';
  const B=d.BODY,Hd=d.HEAD,Bo=d.BOILER,M=d.MAST,q=BPD.geo(),R=q.r,cy=q.cy,rr=(x,y,ww,hh,r)=>{g.beginPath();if(g.roundRect)g.roundRect(x,y,ww,hh,r);else g.rect(x,y,ww,hh)};
  const wh=(img,x,y,r)=>{if(BPD.ok(img))g.drawImage(img,x-r,y-r,2*r,2*r);else{g.beginPath();g.arc(x,y,r,0,7);g.fillStyle='#777';g.fill();g.stroke()}};
  // futómű a játék helyén (js/tbm.js legs, data/gfxmach.js FRAME_*): lánctalp lánctagokkal és kerekekkel, váz, talpbakok, hidraulikus lábak
  for(const u of q.units){const xr=u[0],xf=u[1],L2=xf-xr;g.fillStyle='#3c3c3c';rr(xr-R,cy-R,L2+2*R,2*R,R);g.fill();
   g.strokeStyle='#e8e8e8';g.lineWidth=.09;g.stroke();g.setLineDash([.12,.22]);g.lineWidth=.16;g.strokeStyle='#9a9a9a';g.stroke();g.setLineDash([]);
   g.fillStyle='#2a2a2a';g.fillRect(xr,cy-.32,L2,.5);g.strokeStyle='#cfcfcf';g.lineWidth=.05;g.strokeRect(xr,cy-.32,L2,.5);
   for(let i=0;i<q.nw;i++)wh(IM.road,xr+q.win+i*(L2-2*q.win)/Math.max(1,q.nw-1),cy+q.wy,q.wr);wh(IM.sprk,xr,cy,d.SPRK_R);wh(IM.road,xf,cy,d.IDLER_R)}
  {const U=q.units,a=U[0][0],b=U[U.length-1][1],pw=q.pad[0],ph=q.pad[1];g.lineWidth=.06;g.strokeStyle='#e0e0e0';g.fillStyle='#4a4a4a';g.fillRect(a,q.fy,b-a,q.fh);g.strokeRect(a,q.fy,b-a,q.fh);
   for(const lx of q.legs){const top=1.62,bot=1.22+q.L,bl=Math.min(.7,(bot-top)*.5);g.fillStyle='#4a4a4a';g.fillRect(lx-pw/2,q.fy-ph,pw,ph);g.strokeRect(lx-pw/2,q.fy-ph,pw,ph);
    g.fillStyle='#555';rr(lx-.34,top-.12,.68,.26,.06);g.fill();g.stroke();g.fillStyle='#6a6a6a';g.fillRect(lx-.26,top,.52,bl);g.strokeRect(lx-.26,top,.52,bl);
    g.fillStyle='#d0d0d0';g.fillRect(lx-.12,top+bl,.24,Math.max(0,bot-top-bl));g.beginPath();g.arc(lx,bot,.16,0,7);g.fillStyle='#555';g.fill();g.stroke()}}
  // árboc
  g.strokeStyle='#e8e8e8';g.lineWidth=.16;g.beginPath();g.moveTo(M[0],M[1]);g.lineTo(M[0],M[2]);g.stroke();g.fillStyle='#666';g.fillRect(M[0]-M[3],M[2]-.32,2*M[3],.32);g.lineWidth=.06;g.strokeRect(M[0]-M[3],M[2]-.32,2*M[3],.32);
  // kazán, test, díszítés, fúrófej (a játék képei, a játék helyén); a kabin ablakai kiemelve
  if(BPD.ok(IM.boiler))g.drawImage(IM.boiler,Bo[0],Bo[1],Bo[2],Bo[3]);
  if(BPD.ok(IM.body))g.drawImage(IM.body,B[0],B[1],B[2],B[3]);else{g.fillStyle='#777';g.fillRect(-14.4,-1.8,13,3.55)}if(BPD.ok(IM.trim))g.drawImage(IM.trim,B[0],B[1],B[2],B[3]);
  g.lineWidth=.07;for(const v of d.WIN){g.fillStyle='#1c1c1c';rr(v[0],v[1],v[2],v[3],.06);g.fill();g.strokeStyle='#e0e0e0';g.stroke()}
  if(BPD.ok(IM.cone))g.drawImage(IM.cone,Hd[0],Hd[1],Hd[2],Hd[3]);else{g.beginPath();g.moveTo(Hd[0]+.2,-1.8);g.lineTo(Hd[0]+Hd[2],0);g.lineTo(Hd[0]+.2,1.8);g.fillStyle='#999';g.fill()}
  const id=g.getImageData(0,0,w,h).data,n=w*h,Lm=new Float32Array(n),A=new Uint8Array(n),E=new Float32Array(n),Z=new Uint8Array(n);
  for(let i=0,j=0;i<n;i++,j+=4){const a=id[j+3];A[i]=a;Lm[i]=(id[j]*.3+id[j+1]*.59+id[j+2]*.11)*a/255}
  const ER=d.E_REF;
  for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=y*w+x,
   lx=Lm[i-w+1]+2*Lm[i+1]+Lm[i+w+1]-Lm[i-w-1]-2*Lm[i-1]-Lm[i+w-1],ly=Lm[i+w-1]+2*Lm[i+w]+Lm[i+w+1]-Lm[i-w-1]-2*Lm[i-w]-Lm[i-w+1],
   ax=A[i-w+1]+2*A[i+1]+A[i+w+1]-A[i-w-1]-2*A[i-1]-A[i+w-1],ay=A[i+w-1]+2*A[i+w]+A[i+w+1]-A[i-w-1]-2*A[i-w]-A[i-w+1];
   const m=Math.max(Math.sqrt(lx*lx+ly*ly),Math.sqrt(ax*ax+ay*ay)*.7)/4;E[i]=m>=ER?1:m/ER}
  for(let y=0;y<h;y++){const my=d.Y0+(y+.5)/d.PPM;for(let x=0;x<w;x++)Z[y*w+x]=KEYS.indexOf(BPD.zone(d.X0+(x+.5)/d.PPM,my))}
  BPD.w=w;BPD.h=h;BPD.E=E;BPD.A=A;BPD.Z=Z;BPD.ready=true;BPD.lk=''},
 /* a két vászon kifestése az állapotból (a Műhely minden újrarajzolása után): izzó élek a zóna színében; a kiválasztott a felső vásznon (CSS-ragyogás) */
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
