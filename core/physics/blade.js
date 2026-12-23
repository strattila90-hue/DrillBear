/* Drill Up – v7.26: multifunkciós lemezkar – tiszta fordulási fizika (docs/TERV_v726_lemezkar.md 1.–5., 11.). Node alatt is fut, UI/DOM nélkül.
   Adatok: data/blade.js (LKDATA). Geometria: core/physics/paddle.js (PDLG: húrhelyzet – az orr és a farok a pályán, a test egyenes).
   Koordináták: x (m, jobbra +), y = mélység (m, lefelé +). Az oldal (sd = ±1) normálisa: (−hy·sd, hx·sd).
   A környezet (env) a hívótól jön, egyszer lefoglalva: P, Lc, n (a pálya), D, sd (a belső oldal), sArc (az ív eleje), sEnd (a farok kiért +
   TAIL_M), v (az orr névleges sebessége, m/s), lim (a lemezkar kőzethatára, MPa), sig (a kőzet szilárdsága, MPa), nomP (MPa), rec (a kimart
   rekord indexe) és free(x, y) – a szabad tér (járat ∪ kimart cellák).
   • Lépés: legfeljebb STEP_M orr-előrehaladás vagy STEP_DEG elfordulás. A gép csak akkor léphet, ha a következő póz teste (25 pont) körül
     legalább CLR_M szabad tér van; addig áll (st.sMax = s), és a belső lemez kinyúlva mar.
   • Marás: A = CUT_K · v · k (m²/s), k = clamp(lim / σ, MIN_K, 1); a lemez előtolása A / érintkezési hossz. Kemény kőzetben lassul, nem áll meg.
   • A lemezek pontjai: a belső lemez legfeljebb CUT_TOL_M-re a szabad tér mögött (a lánc fogai), a külső lemez CLR_M-rel a falon belül.
   • Fázisok: 0 behúzva, 1 nyitás / közelítés, 2 fordulás, 3 kifutás (nyomásleengedés, majd lánclepörgés, majd behúzás, majd sebesség-visszaállás).
   Minden kimenet véges; a tick és a segédfüggvények nem foglalnak (a próbapontok a st.Q-ban). 
   v7.27 (docs/TERV_v727_csuklo.md): ha env.A (ARTDATA) adott, a test csuklós: két rész (ART.pose), a belső lemez helyén a dörzspajzs
   (az elülső rész belső oldalán, SH_POS körül SH_L hosszon), a külső lemez helyén a támasztópajzs; a marás a pajzs sávjában, a lépés
   feltétele a két rész teste (ART.bodyOK). env.A nélkül a régi merev lemezkar (tesztek, kompatibilitás). */
(function(W){
'use strict';
const fin=Number.isFinite,cl=(v,a,b)=>v<a?a:v>b?b:v;
const G=()=>W.PDLG||(typeof require==='function'?require('./paddle.js'):null);
const LKP={
 // a belső oldal a fordulás irányából: a kezdő és a záró irány vektoriális szorzata (+1 / −1; egyenesben 0)
 side(hx0,hy0,hx1,hy1){const c=hx0*hy1-hy0*hx1;return c>1e-9?1:c<-1e-9?-1:0},
 // a sokszögvonal pálya legközelebbi pontjának távolsága
 dpath(P,n,x,y){const g=G();let d=Infinity;for(let i=0;i+1<n;i++){const v=g.dseg(P[i*2],P[i*2+1],P[i*2+2],P[i*2+3],x,y);if(v<d)d=v}return d},
 /* v7.27: a póz – csuklós (env.A) esetén ART.pose (env.AO: a teljes póz), o az elülső rész [orr, csukló, irány]; különben a merev húr */
 pz(env,s,o,tmp){const A=env.A,AR=W.ART;if(A&&AR){const q=env.AO;AR.pose(env.P,env.Lc,env.n,s,A,q,tmp);o[0]=q[0];o[1]=q[1];o[2]=q[2];o[3]=q[3];o[4]=q[6];o[5]=q[7];return o}return G().pose(env.P,env.Lc,env.n,s,env.D.L_M,o,tmp)},
 // a test elfér-e (a legutóbbi pz póza)
 fits(env,o,Q){return env.A&&W.ART?W.ART.bodyOK(env.AE,env.AO,Q):LKP.bodyOK(env,o,Q)},
 // a lemez (pajzs) tengely-szakasza: [a0, a1] (csuklós: a dörzspajzs helye az orr mögött)
 a0(env){const A=env&&env.A;return A?-A.SH_POS_M-A.SH_L_M/2:-env.D.L_M},
 a1(env){const A=env&&env.A;return A?-A.SH_POS_M+A.SH_L_M/2:0},
 inMax(env){const A=env.A;return A?A.SH_OUT_M-A.SH_IN_M:env.D.EXT_IN_MAX_M},
 outMax(env){const A=env.A;return A?A.SUP_OUT_M:env.D.EXT_OUT_MAX_M},
 // egy fordulási lépés hossza az s-nél: legfeljebb STEP_M, és az elfordulás legfeljebb STEP_DEG (felezéssel)
 ds(env,s,o,o2,tmp){const D=env.D;LKP.pz(env,s,o,tmp);const a0=Math.atan2(o[5],o[4]),lim=D.STEP_DEG*Math.PI/180;let d=D.STEP_M;
  for(let k=0;k<12;k++){LKP.pz(env,s+d,o2,tmp);let da=Math.abs(Math.atan2(o2[5],o2[4])-a0);if(da>Math.PI)da=2*Math.PI-da;if(da<=lim+1e-9||d<=D.STEP_MIN_M)break;d*=.5}
  return Math.max(D.STEP_MIN_M,d)},
 // a test próbapontjai: két hosszanti él (BODY_N+1 pont), a fúrófej csúcsa. Visszaad: pontszám
 body(o,D,Q){const nx=o[0],ny=o[1],hx=o[4],hy=o[5],N=D.BODY_N,L=D.L_M,b=D.HALF_W_M;let k=0;
  for(let sd=-1;sd<=1;sd+=2){const px=-hy*sd,py=hx*sd;for(let i=0;i<=N;i++){const a=-L+L*i/N;Q[k++]=nx+hx*a+px*b;Q[k++]=ny+hy*a+py*b}}
  Q[k++]=nx+hx*D.HEAD_M;Q[k++]=ny+hy*D.HEAD_M;return k>>1},
 // a lemez próbapontjai (sd oldal, e kinyúlás): a külső lap (lánc) és a belső lap PLATE_N+1 pontja, a két vég közepe. Visszaad: pontszám
 plate(o,sd,e,D,Q,env){const nx=o[0],ny=o[1],hx=o[4],hy=o[5],px=-hy*sd,py=hx*sd,N=D.PLATE_N,A0=env&&env.A?LKP.a0(env):-D.L_M,A1=env&&env.A?LKP.a1(env):0,L=A1-A0,b1=D.HALF_W_M+e,b0=b1-D.PLATE_T_M,bm=(b0+b1)/2;let k=0;
  for(let i=0;i<=N;i++){const a=A0+L*i/N;Q[k++]=nx+hx*a+px*b1;Q[k++]=ny+hy*a+py*b1}
  for(let i=0;i<=N;i++){const a=A0+L*i/N;Q[k++]=nx+hx*a+px*b0;Q[k++]=ny+hy*a+py*b0}
  Q[k++]=nx+hx*A0+px*bm;Q[k++]=ny+hy*A0+py*bm;Q[k++]=nx+hx*A1+px*bm;Q[k++]=ny+hy*A1+py*bm;return k>>1},
 // (x, y) körül m sugáron belül szabad-e (öt pont)
 clear(env,x,y,m){return env.free(x,y)&&(m<=0||(env.free(x+m,y)&&env.free(x-m,y)&&env.free(x,y+m)&&env.free(x,y-m)))},
 bodyOK(env,o,Q){const D=env.D,k=LKP.body(o,D,Q),m=D.CLR_M-1e-6;for(let j=0;j<k-1;j++)if(!LKP.clear(env,Q[j*2],Q[j*2+1],m))return false;return env.free(Q[(k-1)*2],Q[(k-1)*2+1])},
 /* a lemez pontjai rendben: szabadok m-rel, vagy (tol > 0) a test felé tol-lal visszább szabadok. Visszaad: a hibás pontok száma */
 plateBad(env,o,sd,e,m,tol,Q){const D=env.D,k=LKP.plate(o,sd,e,D,Q,env),px=-o[5]*sd,py=o[4]*sd;let bad=0;
  for(let j=0;j<k;j++){const x=Q[j*2],y=Q[j*2+1];if(LKP.clear(env,x,y,m))continue;if(tol>0&&env.free(x-px*tol,y-py*tol))continue;bad++}return bad},
 // a legnagyobb kinyúlás (lo … hi között, felezéssel), amelynél a lemez rendben van; ha a lo sem jó: 0
 fit(env,o,sd,lo,hi,m,tol,Q){if(!(hi>lo))return LKP.plateBad(env,o,sd,Math.max(0,hi),m,tol,Q)?0:Math.max(0,hi);if(!LKP.plateBad(env,o,sd,hi,m,tol,Q))return hi;if(LKP.plateBad(env,o,sd,lo,m,tol,Q))return 0;
  for(let i=0;i<env.D.EXT_ITER;i++){const c=(lo+hi)/2;if(LKP.plateBad(env,o,sd,c,m,tol,Q))hi=c;else lo=c}return lo},
 // a külső lap érintkező hossza (m): a nem szabad lánc-pontok
 contact(env,o,sd,e,Q){const D=env.D;LKP.plate(o,sd,e,D,Q,env);let c=0;for(let j=0;j<=D.PLATE_N;j++)if(!env.free(Q[j*2],Q[j*2+1]))c++;return c*(LKP.a1(env)-LKP.a0(env))/D.PLATE_N},
 k(lim,sig,minK){const mk=fin(minK)?cl(minK,0,1):.15;if(!(sig>0)||!fin(sig))return 1;if(!(lim>0)||!fin(lim))return mk;return cl(lim/sig,mk,1)},
 // marási teljesítmény (m²/s)
 rate(D,v,lim,sig){return fin(v)&&v>0?D.CUT_K_M*v*LKP.k(lim,sig,D.MIN_K):0},
 // a belső lemez nyomása (MPa): puha kőzetben P_IN_MIN × névleges, a határnál keményebben a névleges
 pIn(nom,sig,lim,pmin){if(!(nom>0)||!fin(nom))return 0;const r=sig>0&&lim>0&&fin(sig)&&fin(lim)?sig/lim:0;return nom*cl(r,fin(pmin)?pmin:.2,1)},
 // a hengerek együttes ereje (N): p (MPa) × dugattyúfelület × darab
 force(pMPa,d,n){if(!(pMPa>0)||!(d>0)||!(n>0)||!fin(pMPa)||!fin(d)||!fin(n))return 0;return pMPa*1e6*Math.PI*d*d/4*n},
 // zuhanási fék: a kinyúlás a falig (gap m); ha a fal a legnagyobb kinyúláson túl van: −1 (nincs érintkezés, nincs fékerő)
 brake(gap,D){if(!fin(gap)||gap<0)return 0;return gap>D.EXT_OUT_MAX_M?-1:gap},
 // a test belső élének legnagyobb benyomulása a furaton túl (m) – geometria, diagnosztika és teszt (INTR_N pont, Q nélkül)
 intrude(env,o){const D=env.D,N=D.INTR_N,L=D.L_M,sd=env.sd,px=-o[5]*sd,py=o[4]*sd,b=D.HALF_W_M;let m=0;
  for(let i=0;i<=N;i++){const a=-L+L*i/N,x=o[0]+o[4]*a+px*b,y=o[1]+o[5]*a+py*b,d=LKP.dpath(env.P,env.n,x,y)-D.HW_M;if(d>m)m=d}return m},
 /* a kimart rekord doboza: a belső lemez (legnagyobb kinyúlással) sarkai az s0 … s1 pózokban (0,5 m-enként) + BOX_PAD_M. out: [x0,y0,x1,y1] */
 box(env,s0,s1,o,tmp,out){const D=env.D,A0=LKP.a0(env),A1=LKP.a1(env),sd=env.sd,b0=D.HALF_W_M-D.PLATE_T_M,b1=D.HALF_W_M+LKP.inMax(env);let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
  for(let s=s0;s<=s1+.25;s+=.5){LKP.pz(env,Math.min(s,s1),o,tmp);const px=-o[5]*sd,py=o[4]*sd;
   for(let c=0;c<4;c++){const a=c&1?A1:A0,b=c&2?b1:b0,x=o[0]+o[4]*a+px*b,y=o[1]+o[5]*a+py*b;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}}
  const p=D.BOX_PAD_M,C=D.CELL_M;out[0]=Math.floor((x0-p)/C)*C;out[1]=Math.floor((y0-p)/C)*C;out[2]=x1+p;out[3]=y1+p;return out},
 // ---- állapot ----
 mk(){return{ph:0,sub:0,t:0,still:false,s:0,tgt:-1,sMax:Infinity,eIn:0,eOut:0,pIn:0,pOut:0,chain:0,kv:1,op:0,
  maxIn:0,maxOut:0,cut:0,cutN:0,wait:0,steps:0,lastS:NaN,lastE:NaN,o:new Float64Array(6),o2:new Float64Array(6),tmp:new Float64Array(4),Q:new Float64Array(64)}},
 start(st,still){st.ph=1;st.sub=0;st.t=0;st.still=!!still;st.tgt=-1;st.sMax=still?st.s:Infinity;st.eIn=0;st.eOut=0;st.pIn=0;st.pOut=0;st.chain=0;st.kv=still?1:0;st.op=0;
  st.maxIn=0;st.maxOut=0;st.cut=0;st.wait=0;st.steps=0;st.lastS=NaN;st.lastE=NaN},
 // megszakítás (más irány, HAZA, zuhanás): azonnal kifutás, a gép szabadon mozoghat
 abort(st){if(st.ph===0)return;if(st.ph<3){st.ph=3;st.sub=0;st.t=0}st.tgt=-1;st.sMax=Infinity},
 /* egy fix lépés. A hívó előtte beírja az orr helyét (st.s); utána legfeljebb st.sMax-ig, st.kv-szeres sebességgel mozgathatja */
 tick(st,env,dt){const D=env.D,g=G();if(!(dt>0)||!fin(dt))dt=0;if(!fin(st.s))st.s=0;
  if(st.ph===0){st.sMax=Infinity;st.kv=1;return st}
  if(st.ph===3)return LKP.exit(st,env,dt);
  const o=st.o,o2=st.o2,tmp=st.tmp,Q=st.Q,sd=env.sd;LKP.pz(env,st.s,o,tmp);
  st.chain=Math.min(1,st.chain+dt/D.OPEN_S);
  if(st.ph===1){st.t+=dt;st.op=Math.min(1,st.t/D.OPEN_S);
   if(st.still){st.kv=1;st.sMax=st.s;if(st.op>=1){st.ph=2;st.t=0}}
   else{st.kv=D.V_APPR;st.sMax=Infinity;if(st.s>=env.sArc){st.ph=2;st.t=0}else{const d=LKP.ds(env,st.s,o,o2,tmp);LKP.pz(env,st.s+d,o2,tmp);if(!LKP.fits(env,o2,Q)){st.ph=2;st.t=0}}}}
  if(st.ph===2){st.t+=dt;st.kv=st.s>=env.sArc&&st.s<env.sAE&&!(st.s>=env.sM0&&st.s<env.sM1)?D.TURN_V:1;/* sM0 … sM1 (v7.40): az S-kanyar közbülső egyenese *//* v7.39: az ívben TURN_V (a lépcsős pálya hosszabb az ívnél); a lassulást a marás adja (a gép áll, amíg a hely nincs kimarva) */
   if(st.tgt<0||st.s>=st.tgt-1e-9){if(st.tgt>=0&&st.s>=st.tgt-1e-9)st.steps++;st.tgt=st.s+LKP.ds(env,st.s,o,o2,tmp)}
   LKP.pz(env,st.tgt,o2,tmp);
   const arc=env.A&&env.eT>0&&st.s>=env.sArc&&st.s<env.sAE&&!(st.s>=env.sM0+env.A.LF_M&&st.s<env.sM1)&&st.eIn<env.eT-1e-3;/* v7.27: az ívben a pajzs előbb a hátsó résznek is elég mélyen darál (env.eT), addig a gép áll */
   if(!arc&&LKP.fits(env,o2,Q))st.sMax=st.tgt;
   else{st.sMax=st.s;st.wait+=dt;const ell=Math.max(.5,LKP.contact(env,o,sd,st.eIn,Q));st.eIn=Math.min(LKP.inMax(env),st.eIn+LKP.rate(D,env.v,env.lim,env.sig)/ell*dt)}
   st.pIn=Math.min(LKP.pIn(env.nomP,env.sig,env.lim,D.P_IN_MIN),st.pIn+env.nomP*dt/D.PRESS_S);
   st.pOut=Math.min(env.nomP>0?env.nomP:0,st.pOut+env.nomP*dt/D.PRESS_S);
   if(st.s>=env.sEnd){st.ph=3;st.sub=0;st.t=0;st.tgt=-1;st.sMax=Infinity}}
  LKP.plates(st,env,1);return st},
 // a lemezek illesztése és a marás (csak ha a póz vagy a kinyúlás változott); grow: a külső lemez a falig nyúlhat
 plates(st,env,grow){const D=env.D,o=st.o,Q=st.Q,sd=env.sd;if(st.s===st.lastS&&st.eIn===st.lastE)return;
  if(st.eIn>0){const f=LKP.fit(env,o,sd,0,st.eIn,0,D.CUT_TOL_M,Q);st.eIn=f>0?f:Math.min(st.eIn,D.CUT_TOL_M)}/* v7.26.1: ha a behúzott lemez síkja már kőzetzugba ér, a lánc fogai fogmélységig (CUT_TOL_M) helyben marnak – különben holtpont (a lemez nem nyúlhat, így sosem mar) */
  const hi=grow?LKP.outMax(env)*st.op:st.eOut,eo=LKP.fit(env,o,-sd,0,hi,D.CLR_M,0,Q);st.eOut=eo<D.EXT_OUT_MIN_M?0:eo;
  if(st.eIn>0&&env.rec>=0&&W.CUTP){const n=W.CUTP.carve(env.rec,o[0],o[1],o[4],o[5],sd,LKP.a0(env)-D.CUT_TOL_M,LKP.a1(env)+D.CUT_TOL_M,D.HALF_W_M-D.PLATE_T_M,D.HALF_W_M+st.eIn);st.cutN=n;/* a lánc a lemez végein a lánckerekek körül fordul: a kanalak a végeken is fogmélységnyit marnak (különben a végen átlógó cella sosem maródik ki, és a merev lemez nem nyúlhat tovább) */st.cut+=n;if(n)st.lastE=NaN}
  if(st.eIn>st.maxIn)st.maxIn=st.eIn;if(st.eOut>st.maxOut)st.maxOut=st.eOut;st.lastS=st.s;st.lastE=st.eIn},
 // kifutás: nyomásleengedés, majd lánclepörgés, majd behúzás, majd sebesség-visszaállás
 exit(st,env,dt){const D=env.D;st.sMax=Infinity;st.t+=dt;LKP.pz(env,st.s,st.o,st.tmp);
  if(st.sub===0){const f=Math.max(0,1-dt/Math.max(1e-6,D.RELIEF_S-st.t+dt));st.pIn*=f;st.pOut*=f;st.kv=D.V_APPR;if(st.t>=D.RELIEF_S){st.sub=1;st.t=0;st.pIn=0;st.pOut=0}}
  else if(st.sub===1){st.chain=Math.max(0,1-st.t/D.SPIN_S);st.kv=D.V_APPR;if(st.t>=D.SPIN_S){st.sub=2;st.t=0;st.chain=0}}
  else if(st.sub===2){const f=Math.max(0,1-dt/Math.max(1e-6,D.CLOSE_S-st.t+dt));st.eIn*=f;st.eOut*=f;st.op=Math.max(0,1-st.t/D.CLOSE_S);st.kv=D.V_APPR;if(st.t>=D.CLOSE_S){st.sub=3;st.t=0;st.eIn=0;st.eOut=0;st.op=0}}
  else{st.kv=D.V_APPR+(1-D.V_APPR)*Math.min(1,st.t/D.RAMP_S);if(st.t>=D.RAMP_S){st.ph=0;st.sub=0;st.t=0;st.kv=1}}
  if(st.sub<2){st.lastS=NaN;LKP.plates(st,env,0)}return st},
 // a kimart rekord legnagyobb mélysége a furaton túl (m) – a forduló végén, diagnosztikához (nem a főhurokban)
 depth(env,i){const C=W.CUTP;if(!C||i<0||!C.U[i])return 0;const c=C.D.CELL_M;let m=0;
  for(let cj=0;cj<C.H[i];cj++)for(let ci=0;ci<C.W[i];ci++)if(C.get(i,ci,cj)){const d=LKP.dpath(env.P,env.n,C.X0[i]+(ci+.5)*c,C.Y0[i]+(cj+.5)*c)-env.D.HW_M;if(d>m)m=d}return m}
};
W.LKP=LKP;
if(typeof module!=='undefined'&&module.exports)module.exports=LKP;
})(typeof window!=='undefined'?window:globalThis);
