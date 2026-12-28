/* Drill Up – v7.24 F: a Műhely élő, színes szerkezeti rajza (tulajdonos 2026-12-21, docs/TERV_v724.md F; adatok: data/workshop.js).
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
const BPD={KEYS,ready:false,busy:false,w:0,h:0,E:null,A:null,Q:null,Z:null,lk:'',flash:0,flashK:'',
 /* a pont (m) zónája – az adat elsőbbségi sorrendjében; ami kimarad, az a géptest */
 zone(x,y){const d=D();if(!d||!Number.isFinite(x)||!Number.isFinite(y))return'h';for(let i=0;i<d.ZONES.length;i++){const z=d.ZONES[i];if(x>=z[1]&&x<z[3]&&y>=z[2]&&y<z[4])return z[0]}return'h'},
 hex(c){const m=/^#([0-9a-f]{6})$/i.exec(String(c||''));if(!m)return[255,255,255];const n=parseInt(m[1],16);return[(n>>16)&255,(n>>8)&255,n&255]},
 mix(a,b,k){k=cl(+k||0,0,1);return[Math.round(a[0]+(b[0]-a[0])*k),Math.round(a[1]+(b[1]-a[1])*k),Math.round(a[2]+(b[2]-a[2])*k)]},
 /* az állapot, amit a rajz mutat: kiválasztás, kopás (%), páncél (%), töltöttség (0..1) */
 st(sel){const o={sel:sel||'d',hw:0,tk:0,hp:100,fuel:1,cargo:0,gen:1,lf:0,lh:0,ll:0};
  /* v7.25.1: a fúrófej, a páncél és a lánctalp szintje (a kitöltés szintszíne, data/lvcol.js) */try{if(W.LVT){o.lf=LVT.level(0);o.lh=LVT.level(1);o.ll=LVT.level(2)}}catch(e){}
  try{o.hw=cl(+S.hw||0,0,100)}catch(e){}try{o.tk=W.WEAR?cl(+WEAR.tk()||0,0,100):0}catch(e){}try{o.hp=cl(Number.isFinite(+S.hp)?+S.hp:100,0,100)}catch(e){}
  try{o.fuel=cl(S.fuel/tank(),0,1)||0}catch(e){}try{o.cargo=cl((W.DEP?DEP.used():cargoKg())/cap(),0,1)||0}catch(e){}
  try{const g=W.GN&&GN[S.u.g];o.gen=g&&g[4]?cl(S.gf/g[4],0,1)||0:1}catch(e){}return o},
 /* a zóna színe az állapotból: a fúrófej és a lánctalp a kopással sötétedik */
 col(k,st){const d=D(),L=W.LVT,lc=L&&st&&(k==='f'||k==='h'||k==='l')?L.fill(k,k==='f'?st.lf:k==='h'?st.lh:st.ll):null,c=BPD.hex(lc||(d&&d.COL[k])),dk=BPD.hex(d&&d.WEAR_DARK),K=d?d.WEAR_K:.7;
  if(k==='f')return BPD.mix(c,dk,K*cl((st&&st.hw||0)/100,0,1));if(k==='l')return BPD.mix(c,dk,K*cl((st&&st.tk||0)/100,0,1));return c},
 /* v8.11: a sötét szintszín is elválik a sötét tervlaptól */
 lift(c){const m=Math.max(c[0],c[1],c[2],1);if(m>=150)return c;const k=150/m;return[c[0]*k,c[1]*k,c[2]*k]},
 /* fényerő: kiválasztott 1, kabin állandó, a többi halvány */
 lum(k,st){const d=D();if(st&&k===st.sel)return 1;if(k==='cab')return d?d.CAB_K:.6;return d?d.DIM:.3},
 key(st){return[st.sel,Math.round(st.hw),Math.round(st.tk),st.lf,st.lh,st.ll].join('|')},
 /* képek betöltése egyszer; ha mind megjött (vagy hibázott), elkészül a forrás és a rajz frissül */
 load(){if(BPD.busy||BPD.ready||typeof Image==='undefined'||typeof document==='undefined')return;const d=D();if(!d)return;BPD.busy=true;
  const ks=Object.keys(d.IMG);let left=ks.length;const done=()=>{if(--left>0)return;BPD.busy=false;try{BPD.build()}catch(e){if(W.DBG)DBG.err='bpdraw: '+(e.message||e)}BPD.paint()};
  for(const k of ks){const i=new Image();IM[k]=i;i.onload=done;i.onerror=()=>{IM[k]=null;done()};i.src=d.IMG[k]}},
 ok(i){return!!(i&&i.complete&&i.naturalWidth)},
 /* a futómű a játék adataiból (felszíni, kiereszkedett állapot); a hiányzó modulnál a WSDATA tartaléka */
 geo(){const d=D();
  const L=W.TBM&&Number.isFinite(TBM.LIFT)?TBM.LIFT:d.LIFT;
  return{L,units:W.UCDATA?UCDATA.U:[],cy:d.TRK_CY+L,r:d.TRK_R}},
 /* forrásvászon -> sík kitöltés fokozatai (Q), vonalak (E, 0..1), átlátszatlanság (A) és zónatérkép (Z) */
 build(){const d=D(),w=Math.round((d.X1-d.X0)*d.PPM),h=Math.round((d.Y1-d.Y0)*d.PPM),c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');if(!g)return;
  g.setTransform(d.PPM,0,0,d.PPM,-d.X0*d.PPM,-d.Y0*d.PPM);g.lineJoin='round';g.lineCap='round';
  const B=d.BODY,Hd=d.HEAD,Bo=d.BOILER,M=d.MAST,q=BPD.geo(),R=q.r,cy=q.cy,rr=(x,y,ww,hh,r)=>{g.beginPath();if(g.roundRect)g.roundRect(x,y,ww,hh,r);else g.rect(x,y,ww,hh)};
  // futómű (a test mögött): lánctalp tömören, kerekek sík korongként, váz, talpbakok, hidraulikus lábak – a játék helyén (js/tbm.js legs)
  const belt=g=>{for(const u of q.units){const xr=u.xr,xf=u.xf,L2=xf-xr,cy=d.TRK_CY;rr(xr-R,cy-R,L2+2*R,2*R,R);g.fillStyle='#5a5a5a';g.fill();
   const disc=(x,y,r)=>{g.beginPath();g.arc(x,y,r,0,7);g.fillStyle='#e2e2e2';g.fill();g.beginPath();g.arc(x,y,r*.4,0,7);g.fillStyle='#7a7a7a';g.fill()};
   for(const a of u.w)disc(a,cy+u.wy,u.r);disc(xr,cy,d.SPRK_R);disc(xf,cy,d.IDLER_R)}};
  // árboc
  g.strokeStyle='#e8e8e8';g.lineWidth=.16;g.beginPath();g.moveTo(M[0],M[1]);g.lineTo(M[0],M[2]);g.stroke();g.fillStyle='#bbb';g.fillRect(M[0]-M[3],M[2]-.32,2*M[3],.32);
  // kazán, test, díszítés, fúrófej (a játék képei, a játék helyén)
  if(BPD.ok(IM.boiler))g.drawImage(IM.boiler,Bo[0],Bo[1],Bo[2],Bo[3]);
  if(BPD.ok(IM.body))g.drawImage(IM.body,B[0],B[1],B[2],B[3]);else{g.fillStyle='#777';g.fillRect(-14.4,-1.8,13,3.55)}if(BPD.ok(IM.trim))g.drawImage(IM.trim,B[0],B[1],B[2],B[3]);
  // a futómű a játék saját rajzával (render/undercarriage.js), a lánctalp és a kerekek sík korongként
  if(W.UCR){g.save();g.translate(0,q.L);UCR.draw(g,q.L,0,belt);g.restore()}
  if(W.HATCH&&HATCH.on())HATCH.hull(g);else for(const v of d.WIN){g.fillStyle='#dcdcdc';rr(v[0]-.06,v[1]-.06,v[2]+.12,v[3]+.12,.08);g.fill();g.fillStyle='#262626';rr(v[0],v[1],v[2],v[3],.06);g.fill()}
  if(BPD.ok(IM.cone))g.drawImage(IM.cone,0,0,W.GMDATA?GMDATA.SPIN_W:IM.cone.width,W.GMDATA?GMDATA.SPIN_H:IM.cone.height,Hd[0],Hd[1],Hd[2],Hd[3]);else{g.beginPath();g.moveTo(Hd[0]+.2,-1.8);g.lineTo(Hd[0]+Hd[2],0);g.lineTo(Hd[0]+.2,1.8);g.fillStyle='#999';g.fill()}
  /* v7.27: csuklós gép – a kész rajz két részre bontva, a hátsó rész a csukló körül elfordítva; utána a csukló és a dörzspajzs */
  const g2=BPD.art(c,g,w,h,d);
  const id=g2.getImageData(0,0,w,h).data,n=w*h,Lm=new Float32Array(n),T=new Float32Array(n),A=new Uint8Array(n),E=new Float32Array(n),Q=new Uint8Array(n),Z=new Uint8Array(n);
  for(let i=0,j=0;i<n;i++,j+=4){const a=id[j+3];A[i]=a;Lm[i]=(id[j]*.3+id[j+1]*.59+id[j+2]*.11)*a/255}
  // elmosás (dobozszűrő, vízszintes + függőleges menetek): az apró részletek (szegecsek, csíkok) nem adnak vonalat és nem foltoznak
  for(let p=0;p<d.BLUR;p++){for(let y=0;y<h;y++){const o=y*w;for(let x=1;x<w-1;x++)T[o+x]=(Lm[o+x-1]+Lm[o+x]+Lm[o+x+1])/3}
   for(let y=1;y<h-1;y++){const o=y*w;for(let x=1;x<w-1;x++)Lm[o+x]=(T[o+x-w]+T[o+x]+T[o+x+w])/3}}
  // fokozat-határok a test saját világosság-eloszlásából (percentilis), így a sötét acél is három síkra bomlik
  const hs=new Uint32Array(256);let cnt=0;for(let i=0;i<n;i++)if(A[i]>200){hs[Math.min(255,Lm[i]|0)]++;cnt++}
  const pct=f=>{let s=0;const t=cnt*f;for(let k=0;k<256;k++){s+=hs[k];if(s>=t)return k}return 255},t0=pct(d.SH_Q[0]),t1=pct(d.SH_Q[1]);
  const i0=d.INK[0],i1=d.INK[1];
  for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=y*w+x,
   lx=Lm[i-w+1]+2*Lm[i+1]+Lm[i+w+1]-Lm[i-w-1]-2*Lm[i-1]-Lm[i+w-1],ly=Lm[i+w-1]+2*Lm[i+w]+Lm[i+w+1]-Lm[i-w-1]-2*Lm[i-w]-Lm[i-w+1],
   ax=A[i-w+1]+2*A[i+1]+A[i+w+1]-A[i-w-1]-2*A[i-1]-A[i+w-1],ay=A[i+w-1]+2*A[i+w]+A[i+w+1]-A[i-w-1]-2*A[i-w]-A[i-w+1];
   const m=Math.max(Math.sqrt(lx*lx+ly*ly),Math.sqrt(ax*ax+ay*ay)*.9)/(4*255),e=(m-i0)/(i1-i0);E[i]=e<=0?0:e>=1?1:e*e*(3-2*e)}
  for(let i=0;i<n;i++)Q[i]=Lm[i]<t0?0:Lm[i]<t1?1:2;
  const J=W.JSK&&JSK.on()?null:BPD.jx(d),co=Math.cos(BPD.ja(d)),si=Math.sin(BPD.ja(d)),jy=d.ART_Y||0;
  for(let y=0;y<h;y++){const my=d.Y0+(y+.5)/d.PPM;for(let x=0;x<w;x++){let mx=d.X0+(x+.5)/d.PPM,ny=my;/* a hátsó rész zónái a visszaforgatott helyen (v7.27) */if(J!==null&&mx<J+.4){const dx=mx-J,dy=my-jy,rx=J+dx*co+dy*si,ry=jy-dx*si+dy*co;if(rx<J){mx=rx;ny=ry}}Z[y*w+x]=KEYS.indexOf(BPD.zone(mx,ny))}}
  BPD.w=w;BPD.h=h;BPD.E=E;BPD.A=A;BPD.Q=Q;BPD.Z=Z;BPD.ready=true;BPD.lk=''},
 /* v7.27: a csukló helye (m, a rajz koordinátáiban) és a hátsó rész szöge; csukló nélkül null / 0 */
 jx(d){const A=W.ARTDATA;return A&&Number.isFinite(A.LF_M)&&d&&Number.isFinite(d.ART_RAD)?-A.LF_M:null},
 ja(d){return BPD.jx(d)===null?0:d.ART_RAD},
 /* a kész forrásrajz (c) kettébontása: elöl változatlanul, hátul a csukló körül elforgatva; harmonika, csapszeg, kormányhengerek, dörzspajzs */
 art(c,g,w,h,d){if(W.JSK&&JSK.on())return JSK.bp(g);/* js/jskin.js: egyenes gép, csukló és pajzsok a játékbeli rajzzal */const J=BPD.jx(d);if(J===null)return g;const o=document.createElement('canvas');o.width=w;o.height=h;const x=o.getContext('2d');if(!x)return g;
  const P=d.PPM,jx=(J-d.X0)*P,jy=((d.ART_Y||0)-d.Y0)*P,a=d.ART_RAD,A=W.ARTDATA,B=d.BODY;
  x.save();x.beginPath();x.rect(jx,0,w-jx,h);x.clip();x.drawImage(c,0,0);x.restore();
  x.save();x.translate(jx,jy);x.rotate(a);x.translate(-jx,-jy);x.beginPath();x.rect(0,0,jx,h);x.clip();x.drawImage(c,0,0);x.restore();
  x.setTransform(P,0,0,P,-d.X0*P,-d.Y0*P);x.lineJoin='round';x.lineCap='round';
  // harmonika (gumiharang) a két rész között
  const Bl=d.ART_BELLOW,bw=Bl[0],y0=Bl[1],hh=Bl[2],nf=Bl[3];for(let i=0;i<nf;i++){x.fillStyle=i%2?'#f0f0f0':'#202020';x.fillRect(J-bw+i*2*bw/nf,y0,2*bw/nf+.01,hh)}x.strokeStyle='#101010';x.lineWidth=.08;x.strokeRect(J-bw,y0,2*bw,hh);
  // csapszeg
  x.beginPath();x.arc(J,d.ART_Y||0,d.ART_PIN_R,0,7);x.fillStyle='#d8d8d8';x.fill();x.beginPath();x.arc(J,d.ART_Y||0,d.ART_PIN_R*.45,0,7);x.fillStyle='#5a5a5a';x.fill();
  // kormányhengerek a csukló fölött és alatt (a hátsó végük a hátsó résszel fordul)
  for(const q of d.ART_CYL){const yy=q[0],x1=J+q[2]*.45,xr=J+q[1],dy=yy-(d.ART_Y||0),rx=J+(xr-J)*Math.cos(a)-dy*Math.sin(a),ry=(d.ART_Y||0)+(xr-J)*Math.sin(a)+dy*Math.cos(a);
   x.strokeStyle='#e6e6e6';x.lineWidth=.22;x.beginPath();x.moveTo(rx,ry);x.lineTo(J-.2,yy+(ry-yy)*.4);x.stroke();x.strokeStyle='#9a9a9a';x.lineWidth=.12;x.beginPath();x.moveTo(J-.2,yy+(ry-yy)*.4);x.lineTo(x1,yy);x.stroke()}
  // dörzspajzs az elülső rész oldalán (a csukló és a fúrófej között; data/joint.js SH_POS_M, SH_L_M)
  if(A&&Number.isFinite(A.SH_POS_M)&&Number.isFinite(A.SH_L_M)){const s=d.ART_SH,a0=-A.SH_POS_M-A.SH_L_M/2,a1=-A.SH_POS_M+A.SH_L_M/2,yy=s[0],hs=s[1]-s[0];
   x.fillStyle='#8c8c8c';x.beginPath();if(x.roundRect)x.roundRect(a0,yy,a1-a0,hs,s[3]);else x.rect(a0,yy,a1-a0,hs);x.fill();x.strokeStyle='#e0e0e0';x.lineWidth=s[2];x.stroke();
   x.fillStyle='#e8e8e8';for(let i=0;i<7;i++){x.beginPath();x.arc(a0+.35+i*(a1-a0-.7)/6,yy+hs/2,.07,0,7);x.fill()}}
  return x},
 /* a két vászon kifestése az állapotból (a Műhely minden újrarajzolása után): sík szín fokozatokban + sötét vonal; a kiválasztott a felső vásznon */
 paint(){if(typeof document==='undefined')return;const cm=document.getElementById('bpdM');let cb=document.getElementById('bpdC'),ct=document.getElementById('bpdS');
  /* v7.83: ha a nagy rajz nincs kint, a „Teljes gép” kártya kis vászna (bpdM) kap másolatot */if(!cb||!ct){if(!cm)return;const o=BPD.off||(BPD.off=[document.createElement('canvas'),document.createElement('canvas')]);cb=o[0];ct=o[1]}
  /* v8.11: a játék mostani gépe; ez a sík rajz csak WebGL nélkül él */if(W.BPM&&BPM.paint(W.BP?BP.sel:'d')){BPD.hit(ct,W.BP?BP.sel:'d');return}
  if(!BPD.ready){BPD.load();return}const d=D(),w=BPD.w,h=BPD.h,st=BPD.st(W.BP?BP.sel:'d');
  for(const c of[cb,ct]){if(c.width!==w)c.width=w;if(c.height!==h)c.height=h}
  const gb=cb.getContext('2d'),gt=ct.getContext('2d');if(!gb||!gt)return;
  const ib=gb.createImageData(w,h),it=gt.createImageData(w,h),pb=ib.data,pt=it.data,E=BPD.E,A=BPD.A,Q=BPD.Q,Z=BPD.Z,nk=KEYS.length;
  // zónánként és fokozatonként előre kiszámolt szín (3 fokozat × 3 csatorna) és vonalszín
  const CF=new Float32Array(nk*9),CI=new Float32Array(nk*3),SEL=new Uint8Array(nk),SH=d.SHADE,IK=d.INK_K;
  for(let z=0;z<nk;z++){const c=BPD.lift(BPD.col(KEYS[z],st)),k=BPD.lum(KEYS[z],st);SEL[z]=KEYS[z]===st.sel?1:0;
   for(let q=0;q<3;q++)for(let ch=0;ch<3;ch++)CF[z*9+q*3+ch]=c[ch]*SH[q]*k;for(let ch=0;ch<3;ch++)CI[z*3+ch]=c[ch]*IK*k}
  const n=w*h;
  for(let i=0,j=0;i<n;i++,j+=4){const a=A[i],e=E[i];if(a===0&&e<.01)continue;const z=Z[i],o=z*9+Q[i]*3,u=z*3,P=SEL[z]?pt:pb;
   P[j]=CF[o]+(CI[u]-CF[o])*e;P[j+1]=CF[o+1]+(CI[u+1]-CF[o+1])*e;P[j+2]=CF[o+2]+(CI[u+2]-CF[o+2])*e;P[j+3]=Math.max(a,e*255)}
  gb.putImageData(ib,0,0);gt.putImageData(it,0,0);if(cm){cm.width=w;cm.height=h;const gm=cm.getContext('2d');if(gm){gm.drawImage(cb,0,0);gm.drawImage(ct,0,0)}}BPD.lk=BPD.key(st);
  BPD.hit(ct,st.sel)},
 /* v7.25.2: a felvillanás a telefon „kevesebb mozgás” beállítását követi */
 hit(ct,sel){const d=D();const calm=!!(W.NAT&&NAT.reduced&&NAT.reduced()),fl=!calm&&BPD.flash&&Date.now()-BPD.flash<(d.FLASH_MS||700)&&BPD.flashK===sel;ct.classList.toggle('fl',!!fl);if(fl)BPD.flash=0},
 /* fejlesztés után: a következő kifestés egyszer felvillantja a csoportot („kevesebb mozgás” beállításnál nem) */
 mark(k){BPD.flash=Date.now();BPD.flashK=k},
 /* koordináta-átváltás az SVG-réteghez (viewBox: VB_W egység széles) */
 vx(x){const d=D();return(x-d.X0)*d.VB_W/(d.X1-d.X0)},
 vy(y){const d=D();return(y-d.Y0)*d.VB_W/(d.X1-d.X0)},
 vh(){const d=D();return(d.Y1-d.Y0)*d.VB_W/(d.X1-d.X0)}
};
W.BPD=BPD;
})(typeof window!=='undefined'?window:globalThis);
