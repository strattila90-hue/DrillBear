/* Drill Up – v7.26: multifunkciós lemezkar – bekötés (docs/TERV_v726_lemezkar.md 2.–7., 11.). Kiváltja a v7.24 C oldalmaró lapátot (js/paddle.js).
   Adat: data/blade.js (LKDATA). Fizika: core/physics/blade.js (LKP), kimart cellák: core/terrain/cutprof.js (CUTP), húrgeometria: core/physics/paddle.js (PDLG).
   • Lépés (index.html step()): LK.cap(dist, dt, back) – a fix lépésben előbb az állapotgép lép (LKP.tick az orr mostani helyén), aztán a gép
     legfeljebb st.sMax-ig, st.kv-szeres sebességgel halad. Forduló közben a gép csak akkor lép, ha a következő póz teste szabad térben fér el.
   • A szabad tér a forduló pályája (a fej úgyis kifúrja), a meglévő járatok (NET.free) és a kimart cellák (CUTP) uniója. A CUTP NEM kerül a
     globális NET.free-be: a szabad haladás (travel) és a zuhanás a régi járathálózaton marad (a kimart sarló csak a forduló szabad tere és rajza).
   • Megszakítás: más irány, HAZA, visszafelé, OFF_M-nél messzebb a pályától, vagy beragadás (STUCK_S) -> kifutás (a gép szabadon mozog).
     Zuhanáskor a marás azonnal leáll, a lemezek a fék szervei (a fékfizika a NET-ben változatlan, a négy teleszkóp helyett a két lemez rajzolódik).
   • F4: a lemezkar nem termel rétegbevételt; ásványzseb csak ott gyűlik be (ORB.chain), ahol a lánc ebben a lépésben friss kőzetet mart.
   • Mentés: S.lk = a kimart rekordok (CUTP.save), S.apl = az ív terve (ARC.pl) – betöltéskor ellenőrizve; S.pdl = a szint (a régi lapáté).
   Képkockánként és lépésenként nincs foglalás (a pályaépítés és a mentés eseményalapú). */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('lk');
const D=W.LKDATA,K_=W.LKP,C=W.CUTP,G=W.PDLG,TAU=Math.PI*2;
const L=(hu,en)=>{try{return W.I18N&&I18N.lang!=='hu'?en:hu}catch(e){return hu}};
const cl=(v,a,b)=>v<a?a:v>b?b:v,fin=Number.isFinite,LWD=(x,w,K)=>{x.lineWidth=Math.max(1,w*K)};
const VX={L:-1,R:1,U:0,D:0},VY={L:0,R:0,U:-1,D:1},LRUD='LRUD';
const HOT=[];for(let i=0;i<16;i++){const h=i/15;HOT.push('rgb('+Math.round(120+135*h)+','+Math.round(60+50*(1-h))+',30)')}
const LK={pend:false,eIn0:0,seen:null,ghost:false,on:false,arm:false,still:false,off:false,ld:false,S0:null,pl:null,R:0,kv:1,v:0,tt:0,cut0:0,ore0:0,stuck:0,rec:-1,
 st:K_.mk(),env:null,P:new Float64Array(D.PATH_MAX*2),Lc:new Float64Array(D.PATH_MAX),T2:new Float64Array(2),BX:new Float64Array(4),
 last:{R:0,t:0,maxIn:0,maxOut:0,depth:0,cells:0,kMin:1,wait:0,steps:0,pIn:0,pOut:0,ab:0,n:0},kMin:1,
 ch:0,spA:0,gT:0,o0:0,p0:0,told:false,
 // a kimart cellák rajza: rekordonként sor-futamok (világ-méter), előre lefoglalva
 SX0:new Float32Array(D.CUT_MAX*D.SPAN_MAX),SX1:new Float32Array(D.CUT_MAX*D.SPAN_MAX),SY:new Float32Array(D.CUT_MAX*D.SPAN_MAX),SN:new Int32Array(D.CUT_MAX),
 DIRTY:new Uint8Array(D.CUT_MAX),rbT:0,FT:[0,0,0,0,0],RS:new Float64Array(8),rn:0,
 lv(){try{return cl((S.pdl|0),0,D.LV.length-1)}catch(e){return 0}},
 // ---- betöltés (S csak a modulok után jön létre; új S – betöltés, import – újratölt) ----
 boot(){if(typeof S==='undefined'||!S)return false;if(LK.ld&&LK.S0===S)return true;LK.ld=true;LK.S0=S;C.init(D);try{C.load(S.lk)}catch(e){C.reset()}LK.dirtyAll();LK.kill();LK.pend=true;return true},
 /* a terv visszaállítása az első képkockában / lépésben (a betöltés utáni indulás még törölheti az ARC.pl-t); addig a mentés a betöltött S.apl-t tartja */
 pending(){if(LK.pend){LK.pend=false;LK.restore()}},
 dirtyAll(){LK.DIRTY.fill(1);LK.rbT=0},
 /* S.apl: az ív terve. Csak akkor áll vissza, ha minden mező érvényes, és a gép a terv pályáján (OFF_M-en belül) van; különben elvetődik */
 restore(){const a=S.apl;S.apl=null;if(!a||!W.ARC||ARC.pl)return false;try{if(!Array.isArray(a.legs)||!a.legs.length||a.legs.length>D.PATH_MAX-6)return false;
   for(const l of a.legs)if(!Array.isArray(l)||LRUD.indexOf(l[0])<0||l[0].length!==1||!(+l[1]>=0)||!fin(+l[1]))return false;
   const i=a.i|0;if(i<0||i>=a.legs.length||!(+a.rem>=0)||+a.rem>+a.legs[i][1]+1e-6||LRUD.indexOf(a.tgt)<0||LRUD.indexOf(a.cur)<0||(a.next!=null&&LRUD.indexOf(a.next)<0)||(a.pd!=null&&(typeof a.pd!=='string'||a.pd.length!==1||LRUD.indexOf(a.pd)<0||!(+a.th>0&&+a.th<=Math.PI/2+1e-9))))return false;
   if(!(S.depth>D.MIN_D_M)||(S.st!==a.legs[i][0]&&S.st!=='idle'))return false;/* betöltés után a gép áll: a terv megmarad, a cél irányával folytatódik */
   const pl={legs:a.legs.map(l=>[l[0],+l[1]]),i,rem:+a.rem,tgt:a.tgt,cur:a.cur,R:+a.R>0?+a.R:undefined};if(a.a1)pl.a1=a.a1|0;if(a.next)pl.next=a.next;if(a.pd){pl.pd=a.pd;pl.th=+a.th}
   if(a.sg>=0&&a.sg<W.DRVC.NT)pl.sg=a.sg|0;if(a.j>0&&a.j<=a.legs.length&&+a.p0>=0&&+a.p0<=Math.PI/2&&+a.dr>=0&&+a.dr<1){pl.j=a.j|0;pl.p0=+a.p0;pl.dr=+a.dr}/* v7.95: a kézi kanyar fokozata, a szűkítés helye */
   if(!LK.begin(pl))return false;if(W.NET&&NET.free&&!NET.free(LK.P[2],LK.P[3])){LK.kill();return false}/* az ív kezdőpontja meglévő járatban (sérült mentés: elvetve) */ARC.pl=pl;LK.pl=pl;return true}catch(e){LK.kill();return false}},
 save(){if(!LK.boot())return;S.lk=C.save();if(LK.pend&&!(W.ARC&&ARC.pl))return;const p=W.ARC&&ARC.pl;S.apl=p&&p.legs&&S.depth>D.MIN_D_M?{legs:p.legs,i:p.i,rem:p.rem,tgt:p.tgt,cur:p.cur,a1:p.a1|0,R:p.R,next:p.next,pd:p.pd,th:p.th,sg:p.sg,j:p.j,p0:p.p0,dr:p.dr}:null},
 // ---- forduló ----
 /* az ív kezdőpontja: az orr most, visszaszámolva a terv már megtett részével; a pálya és a környezet kanyaronként egyszer */
 begin(pl){LK.kill();LK.seen=pl;if(!pl||!pl.legs||!pl.legs.length||typeof S==='undefined')return false;let x=+S.x,y=+S.depth;
  for(let j=0;j<=pl.i&&j<pl.legs.length;j++){const l=pl.legs[j],dn=j<pl.i?+l[1]:Math.max(0,+l[1]-Math.max(0,+pl.rem||0));x-=VX[l[0]]*dn;y-=VY[l[0]]*dn}
  if(!(S.depth>D.MIN_D_M)||!(y>D.MIN_D_M-1e-6)||(W.NET&&NET.falling))return false;
  try{if(W.CAV&&CAV.edge&&CAV.edge(S.x,S.depth))return false}catch(e){}/* barlangban (az üreg nem járat): a régi ív, lemezkar nélkül */
  let legs=pl.legs;if(pl.next&&W.ARC&&ARC.legs)legs=legs.concat(ARC.legs(pl.tgt,pl.next,pl.R||ARC.R,ARC.qn(pl.R||ARC.R)));
  const e=LK.env,n=G.build(LK.P,LK.Lc,x,y,legs,D.EXT_M);if(n<3)return false;e.n=n;
  const td=pl.pd||pl.tgt,sd=K_.side(VX[pl.cur],VY[pl.cur],VX[td],VY[td]);if(!sd)return false;e.sd=sd;
  const a1=pl.a1|0;let sa=D.EXT_M;for(let j=0;j<a1;j++)sa+=+pl.legs[j][1];e.sArc=sa;e.sAE=LK.Lc[n-1]-D.EXT_M;e.eT=e.A&&W.ART?ART.need(e.A,+(pl.R||(W.ARC&&ARC.R))||0):0;e.sEnd=e.sAE+D.L_M+D.TAIL_M;e.rec=-1;
  /* v7.40: S-kanyar – a közbülső egyenes (sM0 … sM1), és ahol a pajzs közepe a második ívbe ér, a belső oldal átvált (sSw) */
  e.sSw=e.sM0=e.sM1=0;if(pl.pd){const m=pl.legs.length-a1,n2=m>>2<<1;let q=sa;for(let j=0;j<n2;j++)q+=+pl.legs[a1+j][1];e.sM0=q;if(m>2*n2)q+=+pl.legs[a1+n2][1];e.sM1=q;e.sSw=q-e.sM0>D.S_CUT_M?q:q+D.SW_M;LK.sd2=-sd}LK.swN=0;LK.swS=0;LK.stT=0;LK.stS=0;
  G.locate(LK.P,LK.Lc,n,+S.x,+S.depth,LK.T2);if(LK.T2[1]>D.OFF_M)return false;
  if(W.LKV)try{LKV.build(x,y,legs)}catch(err){LKV.on=false}/* v7.53: a rajz sima pályája */
  LK.pl=pl;LK.R=+(pl.R||(W.ARC&&ARC.R))||0;LK.still=!a1&&LK.R>0&&LK.R<=D.R_STILL_M+1e-6;LK.st.s=LK.T2[0];LK.on=true;LK.arm=true;LK.gx=true;LK.fcL=pl.tgt==='L'?-1:pl.tgt==='R'?1:pl.cur==='L'?-1:1;LK.off=false;LK.tt=0;LK.kMin=1;LK.stuck=0;LK.rec=-1;
  if(!LK.told&&!S.lkm){LK.told=true;try{S.lkm=1;msg(LK.env.A?L('{i:arc} Csuklós gép: kanyarban a két rész a csuklónál behajlik, a belső dörzspajzs lehordja a kőzetet, ahol a test belógna, a külső pajzs a falnak támaszkodik – a gép lelassul, és csak akkor lép tovább, ha elfér.','{i:arc} Articulated machine: in a turn the two halves bend at the joint, the inner friction shield grinds away the rock where the body would cut in, and the outer shield braces against the wall – the machine slows down and only moves on once it fits.'):L('{i:arc} Lemezkar: kanyarban a belső lemez vedersor-lánca kimarja a kőzetet, a külső lemez a falnak támaszkodva tol – a gép csak akkor lép tovább, ha a teste elfér.','{i:arc} Plate arm: in a turn the bucket chain of the inner plate mills the rock and the outer plate pushes off the wall – the machine only moves on once its body fits.'),true)}catch(e){}}
  return true},
 // a kimart rekord a tényleges indulásnál (a doboz az indulástól a farok kiéréséig)
 go(){const st=LK.st,e=LK.env;K_.start(st,LK.still);LK.arm=false;LK.seg();LK.cut0=0;LK.ore0=0},
 /* v7.95: a következő kimart rekord. Nagy sugarú kanyarnál a rekord 30 m-es korlátja miatt CUT_SPAN_M haladásonként új nyílik (sn: a következő helye) */
 sn:Infinity,
 seg(){const e=LK.env,s=LK.st.s,V=W.DRIVEDATA,to=e.sSw>0?Math.min(e.sSw,e.sM0+D.S_CUT_M):e.sEnd,cut=LK.R>V.TURN_R[V.TURN_R.length-1]&&to-s>V.CUT_SPAN_M*1.2;LK.sn=cut?s+V.CUT_SPAN_M:Infinity;LK.cut(cut?LK.sn+D.STEP_M:to)},
 /* v7.95: a kanyar menet közben szűkült (ARC.tight): a pálya újraépül, a már kinyúlt pajzsok és a fázis megmaradnak */
 redo(pl){const st=LK.st,k=[st.ph,st.sub,st.eIn,st.eOut,st.op,st.chain,st.pIn,st.pOut,st.kv],tt=LK.tt;if(!LK.begin(pl))return false;[st.ph,st.sub,st.eIn,st.eOut,st.op,st.chain,st.pIn,st.pOut,st.kv]=k;st.lastS=NaN;st.sMax=st.s;LK.tt=tt;LK.arm=false;LK.seg();return true},
 // új kimart rekord az orr mostani helyétől s1-ig
 cut(s1){const st=LK.st,e=LK.env;K_.box(e,st.s,s1,st.o,st.tmp,LK.BX);
  if(LK.pl&&LK.pl.pd){const b=LK.BX,x0=b[0],y0=b[1],x1=b[2],y1=b[3];e.sd=-e.sd;K_.box(e,st.s,s1,st.o,st.tmp,b);e.sd=-e.sd;b[0]=Math.min(b[0],x0);b[1]=Math.min(b[1],y0);b[2]=Math.max(b[2],x1);b[3]=Math.max(b[3],y1)}/* v7.40: az S-ben a pajzs mindkét oldalon marhat */
  e.rec=C.add(LK.BX[0],LK.BX[1],LK.BX[2],LK.BX[3],TNL.now(),+S.x,+S.depth);LK.rec=e.rec;LK.ghost=e.rec<0;if(e.rec>=0){LK.DIRTY[e.rec]=1;LK.rbT=0}},
 // v7.40: az S második íve az ellenkező oldalra görbül – a dörzspajzs oldalt vált
 flip(){const e=LK.env,st=LK.st;e.sd=-e.sd;st.eIn=0;st.eOut=0;st.lastS=NaN;LK.eIn0=0;LK.stuck=0},
 // a két rész körvonala a következő pózban: a pajzs által el nem ért sarkok
 trim(){const st=LK.st,e=LK.env,q=LK.PA,A=e.A;if(!A||!W.ART||e.rec<0)return;ART.pose(LK.P,LK.Lc,e.n,st.tgt,A,q,LK.TM);const b=D.HALF_W_M+D.S_TRIM_M,t=D.S_TRIM_M;let n=0;
  for(let sd=-1;sd<=1;sd+=2){n+=C.carve(e.rec,q[0],q[1],q[6],q[7],sd,-A.LF_M-t,t,0,b);n+=C.carve(e.rec,q[2],q[3],q[8],q[9],sd,-A.LR_M-t,t,0,b)}st.cut+=n;st.lastS=NaN},
 swN:0,swS:0,stT:0,stS:0,sd2:0,
 abort(why){if(!LK.on)return;if(LK.arm){LK.kill();return}LK.last.ab=why|0;K_.abort(LK.st);LK.env.rec=-1},
 // azonnali vég (zuhanás, új terv, betöltés): a lemezek behúzva, a fázisgép 0-ban, a kimart profil megmarad
 kill(){const st=LK.st,was=LK.on&&!LK.arm;st.ph=0;st.sub=0;st.eIn=0;st.eOut=0;st.op=0;st.chain=0;st.pIn=0;st.pOut=0;st.kv=1;st.sMax=Infinity;
  LK.on=false;LK.arm=false;LK.pl=null;LK.gx=false;LK.kv=1;if(LK.env)LK.env.rec=-1;if(was)LK.done()},
 // egy forduló vége: összesítő (diagnosztika és napló) – fordulónként egyszer, nem a főhurokban
 done(){const st=LK.st,o=LK.last;o.R=LK.R;o.t=LK.tt;o.maxIn=st.maxIn;o.maxOut=st.maxOut;o.wait=st.wait;o.steps=st.steps;o.kMin=LK.kMin;o.n++;
  o.cells=LK.rec>=0&&C.U[LK.rec]?C.count(LK.rec):0;o.depth=LK.rec>=0?K_.depth(LK.env,LK.rec):0;
  if(W.DLOG&&DLOG.C&&DLOG.C.LKT){try{DLOG.add(DLOG.C.LKT,o.R,o.t,o.ab?'!':'');DLOG.add(DLOG.C.LKX,o.maxIn,o.maxOut,'');DLOG.add(DLOG.C.LKC,o.depth,o.kMin,'')}catch(e){}}o.ab=0;LK.on=false},
 /* a step()-ből, minden fix lépésben: követés, megszakítás. Visszaad: fut-e a forduló */
 sync(back){if(!LK.boot()||!W.ARC)return false;if(LK.pend)LK.pending();if(W.NET&&NET.falling){if(LK.on||LK.st.ph)LK.kill();return false}
  const pl=ARC.pl;
  if(pl&&pl!==LK.pl&&pl!==LK.seen){const cont=LK.on&&!LK.arm&&LK.pl&&LK.pl.next&&pl.cur===LK.pl.tgt&&pl.tgt===LK.pl.next;if(cont){LK.pl=pl;LK.seen=pl}else if(pl.re&&LK.on&&!LK.arm&&LK.st.ph>0&&LK.st.ph<3)LK.redo(pl);else{if(LK.on&&!LK.arm&&LK.st.ph>0&&LK.st.ph<3)LK.kill();LK.begin(pl)}}
  if(!LK.on)return false;const e=LK.env,st=LK.st;
  if(!pl&&(LK.arm||(st.ph>0&&st.ph<3&&st.s<e.sAE-.05)))LK.abort(1);
  if(back&&LK.on)LK.abort(2);if(!LK.on)return false;
  G.locate(LK.P,LK.Lc,e.n,+S.x,+S.depth,LK.T2);if(LK.T2[1]>D.OFF_M){if(st.ph===3||LK.arm){LK.kill();return false}LK.abort(3);LK.off=true}else st.s=LK.T2[0];
  return true},
 // a kőzet, a szint és a sebesség a környezetbe (lépésenként, foglalás nélkül)
 envUp(v){const e=LK.env,c=D.LV[LK.lv()];e.v=v;e.lim=c[2];e.nomP=c[3];let sig=0;try{const Ln=layer(S.depth),i=LY.indexOf(Ln);sig=+HR[i]||0}catch(err){sig=0}e.sig=sig},
 /* a step() lépéshossza (dist: a sebesség × dt, m). Kívül a fordulón változatlan */
 cap(dist,dt,back){if(!LK.sync(back))return dist;const st=LK.st,e=LK.env;if(!(dt>0)||!fin(dt)||!fin(dist))return dist;
  LK.v=dist>0&&dt>0?PHX.fin(dist/dt,0):0;LK.envUp(LK.v);
  if(LK.arm){if(LK.still||st.s>=e.sArc-D.APPR_M)LK.go();else return dist}
  if(e.sSw>0&&st.ph===2&&st.s>=e.sSw){e.sSw=0;const sd=LK.sd2;if(e.sd!==sd)LK.flip();LK.seg()}else if(st.ph===2&&st.s>=LK.sn)LK.seg();
  K_.tick(st,e,dt);LK.post(dt);
  if(st.ph===0){LK.done();return dist}/* LK.pl (és LK.seen) marad: ugyanaz a terv nem indul újra */
  const m=Math.max(0,st.sMax-st.s);let d=dist*st.kv;if(d>m)d=m;if(st.ph===2&&LK.pl&&LK.pl.pd&&d>D.S_STEP_M)d=D.S_STEP_M;LK.kv=st.kv;return d},
 // a lépés után: beragadás-őr, idő, ásványzseb (F4), a rekord ideje és rajza
 post(dt){const st=LK.st,e=LK.env;LK.tt+=dt;if(st.ph===2){const k=K_.k(e.lim,e.sig,D.MIN_K);if(k<LK.kMin)LK.kMin=k}
  if(st.ph===3)e.rec=-1;
  if(st.ph===2&&LK.pl&&LK.pl.pd){if(st.s>LK.stS+1e-6||st.cut!==LK.cut0){LK.stS=st.s;LK.stT=0}else if((LK.stT+=dt)>D.S_STALL_S){LK.stT=0;LK.abort(4)}}
  if(st.ph===2&&st.sMax<=st.s&&st.cut===LK.cut0&&Math.abs(st.eIn-LK.eIn0)<1e-6){LK.stuck+=dt;if(LK.pl&&LK.pl.pd&&st.s>LK.swS+1e-6)LK.swN=0;if(LK.pl&&LK.pl.pd&&LK.stuck>D.SW_S&&LK.swN<=D.SW_N){LK.swS=st.s;if(LK.swN++<D.SW_N)LK.flip();else LK.trim()}else if(LK.stuck>D.STUCK_S){LK.stuck=0;LK.abort(4)}}else LK.stuck=0;LK.eIn0=st.eIn;
  if(st.cut!==LK.cut0){LK.cut0=st.cut;if(LK.rec>=0){C.touch(LK.rec,TNL.now());LK.DIRTY[LK.rec]=1}
   if(W.ORB&&ORB.chain&&st.eIn>0){const o=st.o,sd=e.sd,px=-o[5]*sd,py=o[4]*sd,b=D.HALF_W_M+st.eIn;try{ORB.chain(o[0]-o[4]*D.L_M+px*b,o[1]-o[5]*D.L_M+py*b,o[0]+px*b,o[1]+py*b,D.ORE_REACH_M)}catch(err){}}}},
 /* a kirajzolás tájolása (index.html: a gép szöge és arca) – a merev test húrja a pályán: az orr az s ívhosszon, a farok L-lel hátrébb
    (PDLG.pose). Egyetlen forrás a kanyar elejétől addig, amíg a farok is ki nem ér az ívből: nincs váltás az ARC.hd orr-iránya és a húr között
    (v7.26.1: a váltás és a rugós simítás adta a kanyar előtti és utáni kilengést). A pálya elhagyásakor (OFF_M), zuhanáskor: null */
 pz:{ang:0,fc:1,ja:0},gx:false,fcL:1,PO:new Float64Array(6),TM:new Float64Array(4),PA:new Float64Array(12),ja:0,
 pose(){if(!LK.gx||(W.NET&&NET.falling)||typeof S==='undefined')return null;const e=LK.env;if(!e||e.n<3){LK.gx=false;return null}
  G.locate(LK.P,LK.Lc,e.n,+S.x,+S.depth,LK.T2);const s=LK.T2[0];if(!(LK.T2[1]<=D.OFF_M)||!fin(s)){LK.gx=false;return null}
  if(s-D.L_M>e.sAE){LK.gx=false;return null}/* a farok is kiért az ívből: a gép egyenes, a szokásos tájolás */
  let hx,hy;const z=LK.pz;if(e.A&&W.ART){const q=LK.PA;ART.pose(LK.P,LK.Lc,e.n,s,e.A,q,LK.TM);hx=q[6];hy=q[7];z.ja=q[10]}/* v7.27: csuklós – az elülső rész iránya, a csuklószög külön (rajz) */
  else{G.pose(LK.P,LK.Lc,e.n,s,D.L_M,LK.PO,LK.TM);hx=LK.PO[4];hy=LK.PO[5];z.ja=0}if(!fin(hx)||!fin(hy)||hx*hx+hy*hy<1e-6)return null;
  /* az arc (tükrözés) csak határozott vízszintes összetevőnél vált: függőleges húrnál a kerekítési előjel nem villogtatja (hiszterézis) */
  const fc=hx>D.FC_HYS?1:hx<-D.FC_HYS?-1:LK.fcL;LK.fcL=fc;z.fc=fc;z.ang=fc>0?Math.atan2(hy,hx):Math.atan2(-hy,-hx);return z},
 // ---- képkockánként: hang, lánc, behúzás álló gépnél, öregedés ----
 frame(dt){if(!(dt>0)||!LK.boot())return;if(LK.pend)LK.pending();const st=LK.st,fall=!!(W.NET&&NET.falling);if(dt>.1)dt=.1;
  /* v7.27: a rajzolt csuklószög (világ-rad): kanyarban a póz adja, utána / zuhanáskor egyenletesen egyenesedik (ART.relax) */
  {const e=LK.env;if(e&&e.A&&W.ART){const z=!fall&&LK.gx?(W.LKV?LKV.pose():LK.pose()):null;LK.ja=z?z.ja:ART.relax(e.A,LK.ja,dt)}else LK.ja=0}
  if(LK.on&&st.ph===3&&S.st==='idle'&&!fall){K_.tick(st,LK.env,dt);if(st.ph===0)LK.done()}
  LK.ch=(LK.ch+dt*D.CHAIN_V*st.chain)%D.BUCKET_M;
  if(LK.o0<.02&&st.op>=.02){try{hiss(.18)}catch(e){}}if(LK.p0<.98*(LK.env.nomP||1)&&st.pOut>=.98*(LK.env.nomP||1)&&st.pOut>0){try{clank(.42)}catch(e){}}LK.o0=st.op;LK.p0=st.pOut;
  const cutting=LK.on&&st.ph===2&&st.eIn>0&&st.sMax<=st.s&&S.st!=='idle';
  if(cutting){LK.gT-=dt;const hard=cl((LK.env.sig||0)/Math.max(1,LK.env.lim||1),0,1.5);
   if(LK.gT<=0){LK.gT=D.GRIND_S;try{scr(D.GRIND_S*1.1,2400+1400*Math.min(1,hard),900+500*Math.min(1,hard),.08+.14*hard,0)}catch(e){}
    /* v7.27: dörzsöléskor rövid rezgés (a kőzet keménységével), a „kevesebb mozgás” beállítást és a rezgés kapcsolót követve */if(LK.env.A&&W.FEEL&&FEEL.hap&&!(W.NAT&&NAT.reduced&&NAT.reduced()))try{FEEL.hap(Math.round(12+18*Math.min(1,hard)))}catch(e){}}
   LK.spA+=dt*D.SPARK_HZ*(.4+.6*Math.min(1,hard));if(LK.spA>6)LK.spA=6}else LK.spA=0},
 tick(){LK.boot()},/* v7.50: a kimart zseb a járatával együtt omlik be (js/collapse.js cuts) */
 // ---- rajz: a kimart cellák (world.back, a járatbelső kitöltésével) ----
 rebuild(i){const o=i*D.SPAN_MAX,c=C.D.CELL_M,w=C.W[i],h=C.H[i],x0=C.X0[i],y0=C.Y0[i];let k=0;
  for(let cj=0;cj<h&&k<D.SPAN_MAX;cj++){let a=-1;for(let ci=0;ci<=w;ci++){const v=ci<w?C.get(i,ci,cj):0;if(v&&a<0)a=ci;else if(!v&&a>=0){if(k<D.SPAN_MAX){LK.SX0[o+k]=x0+a*c;LK.SX1[o+k]=x0+ci*c;LK.SY[o+k]=y0+cj*c;k++}a=-1}}}
  LK.SN[i]=k;LK.DIRTY[i]=0},
 back(V){if(!LK.ld||!C.B||!V||!V.x||!(V.K>0))return;const now=V.ts||0;
  if(now-LK.rbT>=D.REDRAW_S*1e3||LK.rbT>now){let any=0;for(let i=0;i<C.M;i++)if(LK.DIRTY[i]){if(C.U[i])LK.rebuild(i);else{LK.SN[i]=0;LK.DIRTY[i]=0}any=1}if(any)LK.rbT=now}
  if(!C.n)return;
  const x=V.x,K=V.K,cx=V.cx,cy=V.cy,rx=V.rx,ry=V.ry,wx0=rx-cx/K,wx1=rx+(V.w-cx)/K,wy0=ry-cy/K,wy1=ry+(V.h-cy)/K,c=C.D.CELL_M,hp=Math.max(1,c*K)+.5;let drawn=0;
  for(let i=0;i<C.M;i++){if(!C.U[i]||!LK.SN[i])continue;const bx0=C.X0[i],by0=C.Y0[i];if(bx0>wx1||by0>wy1||bx0+C.W[i]*c<wx0||by0+C.H[i]*c<wy0)continue;
   if(!drawn){x.save();if(W.SCN&&SCN.o)SCN.o(cx-rx*K,cy-ry*K)}drawn=1;LK.FT[4]=C.T[i];x.globalAlpha=W.TNL&&TNL.fade?cl(TNL.fade(LK.FT),0,1):1;x.fillStyle='#0e0a07';x.beginPath();
   const o=i*D.SPAN_MAX,n=LK.SN[i];for(let k=0;k<n;k++){const y=LK.SY[o+k];if(y+c<wy0||y>wy1)continue;const a=LK.SX0[o+k],b=LK.SX1[o+k];if(b<wx0||a>wx1)continue;x.rect((a-rx)*K+cx,(y-ry)*K+cy,(b-a)*K+.5,hp)}
   if(!(W.SCN&&SCN.tun&&SCN.tun(x)))x.fill()}
  if(drawn)x.restore()},
 // ---- rajz: a két lemez (world.front) – talp- és tetőoldal; a tetőoldali a felépítmény alatt megszakad (F5) ----
 /* a tetőoldali lemez darabjai a [-L, 0] tengelyszakaszon, a kivágások (a0..a1, a2..a3 …) + pad nélkül. out: [s0, e0, s1, e1, …]; visszaad: darabszám */
 roofSegs(Ln,cuts,pad,out){let a=-Ln,k=0;for(let i=0;i+1<cuts.length;i+=2){const lo=cuts[i]-pad,hi=cuts[i+1]+pad;if(lo>a&&k*2+1<out.length){out[k*2]=a;out[k*2+1]=Math.min(lo,0);k++}if(hi>a)a=hi}
  if(a<0&&k*2+1<out.length){out[k*2]=a;out[k*2+1]=0;k++}return k},
 cuts(){const w=W.WSDATA;if(w&&w.BOILER&&w.MAST){const b=w.BOILER,m=w.MAST,c=[b[0],b[0]+b[2],m[0]-m[3],m[0]+m[3]];if(c[0]>c[2]){const t0=c[0],t1=c[1];c[0]=c[2];c[1]=c[3];c[2]=t0;c[3]=t1}return c}return D.ROOF_CUT},
 inCut(a){const r=LK.RS;for(let i=0;i<LK.rn;i++)if(a>=r[i*2]&&a<=r[i*2+1])return false;return true},
 /* az oldal (σ: +1 talp, −1 tető) lemeze e kinyúlással: henger, lemez, lánc és kanalak; hot 0..1 (fékhő), cut: marás (izzó fogak) */
 /* v7.26.1: a lemez láncfűrész-penge formában (a tulajdonos referenciaképe): sötét acél, lekerekített végű penge a test hosszanti élén,
    a két végén lánckerék (a lánc sebességével forog), középen rézvezeték, szegecsek; a külső élen a vedersor-lánc fogai – maráskor izzó
    narancs, fékezéskor a fékhő színe. A hengerek (rézcső + krómrúd) a testtől a penge belső éléig. Csak rajz: a fizikai lemez (PLATE_T_M) változatlan */
 plate(V,sg,e,hot,cut){const x=V.x,lw=V.lw,K=V.K||8,b1=sg*(D.HALF_W_M+e),bw=D.BAR_W_M,b0=b1-sg*bw,bm=(b0+b1)/2,r=bw/2,AR=LK.env&&LK.env.A,roof=!AR&&sg<0,ns=roof?LK.rn:1,pa0=AR?K_.a0(LK.env):-D.L_M,pa1=AR?K_.a1(LK.env):0;/* v7.27: csuklós gép – a dörzspajzs (rövid lap az elülső részen) */
  let p;
  // hidraulikus hengerek: a testtől (b = HALF_W − CYL_IN) a penge belső éléig
  {const A=AR?LK.CA:D.CYL_A_M,ba=sg*(D.HALF_W_M-D.CYL_IN_M);for(let i=0;i<A.length;i++){const a=A[i];if(roof&&LK.inCut(a))continue;p=lw(a,ba);const ax=p[0],ay=p[1];p=lw(a,b0+sg*r*.3);const bx=p[0],by=p[1],mx=ax+(bx-ax)*.55,my=ay+(by-ay)*.55;
    x.strokeStyle='#1a1410';LWD(x,.42,K);x.beginPath();x.moveTo(ax,ay);x.lineTo(mx,my);x.stroke();x.strokeStyle='#9a6232';LWD(x,.3,K);x.beginPath();x.moveTo(ax,ay);x.lineTo(mx,my);x.stroke();
    x.strokeStyle='#e3e7ec';LWD(x,.13,K);x.beginPath();x.moveTo(mx,my);x.lineTo(bx,by);x.stroke();x.fillStyle='#c98a4a';x.beginPath();x.arc(ax,ay,Math.max(1,.2*K),0,TAU);x.fill()}}
  for(let si=0;si<ns;si++){const a0=roof?LK.RS[si*2]:pa0,a1=roof?LK.RS[si*2+1]:pa1;if(!(a1-a0>2*r+.1))continue;const c0=a0+r,c1=a1-r;
   // a penge teste: stadion (két félkör + két egyenes), helyi méterben, a képernyőre lw-vel
   x.beginPath();p=lw(c0,b1);x.moveTo(p[0],p[1]);p=lw(c1,b1);x.lineTo(p[0],p[1]);
   for(let k=1;k<=D.END_N;k++){const t=Math.PI*k/D.END_N;p=lw(c1+r*Math.sin(t),bm+(b1-bm)*Math.cos(t));x.lineTo(p[0],p[1])}
   p=lw(c0,b0);x.lineTo(p[0],p[1]);for(let k=1;k<=D.END_N;k++){const t=Math.PI*k/D.END_N;p=lw(c0-r*Math.sin(t),bm-(b1-bm)*Math.cos(t));x.lineTo(p[0],p[1])}x.closePath();
   if(cut){x.strokeStyle='rgba(255,120,30,.35)';LWD(x,.55,K);x.stroke()}
   x.fillStyle='#25272b';x.fill();x.strokeStyle=hot>.2?HOT[Math.round(cl(hot,0,1)*15)]:cut?'#ff9a3c':'#0c0d0f';LWD(x,hot>.2||cut?.14:.08,K);x.stroke();
   // rézvezeték és szegecsek a penge közepén
   x.strokeStyle='#7a4c26';LWD(x,.16,K);x.beginPath();p=lw(c0,bm);x.moveTo(p[0],p[1]);p=lw(c1,bm);x.lineTo(p[0],p[1]);x.stroke();
   x.fillStyle='#b9824c';const rv=Math.max(1,.07*K);for(let a=c0+1;a<c1-.6;a+=D.RIVET_M){p=lw(a,bm+(b1-bm)*.55);x.beginPath();x.arc(p[0],p[1],rv,0,TAU);x.fill();p=lw(a,bm-(b1-bm)*.55);x.beginPath();x.arc(p[0],p[1],rv,0,TAU);x.fill()}
   // lánckerekek a két végen: tárcsa, agy, három küllő (a lánc útjával forog)
   const rr=Math.max(2,r*.72*K),ph=LK.ch/(r*.72);for(let q=0;q<2;q++){p=lw(q?c1:c0,bm);const cx=p[0],cy=p[1];x.fillStyle='#3d2a1c';x.beginPath();x.arc(cx,cy,rr,0,TAU);x.fill();x.strokeStyle='#c07a3a';LWD(x,.07,K);x.stroke();
    x.strokeStyle='#8f5a2c';LWD(x,.06,K);x.beginPath();const ca=q?c1:c0,rl=r*.6;for(let k=0;k<3;k++){const t=ph+k*TAU/3;x.moveTo(cx,cy);p=lw(ca+Math.cos(t)*rl,bm+Math.sin(t)*rl);x.lineTo(p[0],p[1])}x.stroke();x.fillStyle='#d9a066';x.beginPath();x.arc(cx,cy,rr*.25,0,TAU);x.fill()}
   // a lánc fogai a külső élen (kifelé mutató ék), a lánc sebességével
   x.fillStyle=cut?'#ffb347':hot>.4?'#ffe0a0':'#9ea4ab';const B=D.TOOTH_M,th=D.TOOTH_H_M*sg;for(let a=c0+((LK.ch-c0)%B+B)%B;a<c1-.1;a+=B){x.beginPath();p=lw(a,b1);x.moveTo(p[0],p[1]);p=lw(a+B*.55,b1);x.lineTo(p[0],p[1]);p=lw(a+B*.15,b1+th);x.lineTo(p[0],p[1]);x.closePath();x.fill()}}},
 /* v7.27: a csukló két kormányhengere (a test két oldalán, a csuklón át): rézcső az elülső részen, krómrúd a hátsón (lw a hátsó végét elforgatja) */
 steer(V){const x=V.x,lw=V.lw,K=V.K||8,J=LK.env.A.LF_M;let p;x.save();x.lineCap='round';
  for(let sg=-1;sg<=1;sg+=2){const b=sg*1.55;p=lw(-J+2.2,b);const ax=p[0],ay=p[1];p=lw(-J-.2,b);const mx=p[0],my=p[1];p=lw(-J-2.4,b);const bx=p[0],by=p[1];
   x.strokeStyle='#1a1410';LWD(x,.46,K);x.beginPath();x.moveTo(ax,ay);x.lineTo(mx,my);x.stroke();x.strokeStyle='#9a6232';LWD(x,.32,K);x.beginPath();x.moveTo(ax,ay);x.lineTo(mx,my);x.stroke();
   x.strokeStyle='#e3e7ec';LWD(x,.14,K);x.beginPath();x.moveTo(mx,my);x.lineTo(bx,by);x.stroke();x.fillStyle='#c98a4a';x.beginPath();x.arc(ax,ay,Math.max(1,.22*K),0,TAU);x.fill();x.beginPath();x.arc(bx,by,Math.max(1,.22*K),0,TAU);x.fill()}
  x.restore()},
 /* zuhanáskor: a fal távolsága (m) – a fékfizikával egyezően (js/tunnels.js NET.physics): aknában a furat fala (HW − HALF_W), a barlang
    üregében (CAVG.cur) nincs fal a lemez előtt: −1 (nincs fék a falon, LKP.brake). Egy fékrendszer: a rajz nem dönt külön az érintkezésről */
 gap(){return W.CAVG&&CAVG.cur?-1:K_.brake(D.HW_M-D.HALF_W_M,D)},
 front(V){const A=W.ARM;if(A&&A.tele===false)A.pn=0;if(W.JSK&&JSK.dr){JSK.front(V);return}/* a csukló és a pajzsok pontos rajza: js/jskin.js */if(!LK.ld||!V||!V.lw||!V.x)return;const st=LK.st,n=W.NET,be=A?A.e:0,fall=be>=.03&&(!!(n&&n.falling)||st.op<.02)/* mint a js/brakearms.js: a fék kint marad, amíg a fékkar kint (ARM.e) */;
  if(LK.env.A&&Math.abs(LK.ja)>1e-3)LK.steer(V);/* v7.27: kormányhengerek a csuklón */
  if(!fall&&st.op<.02&&st.eIn<.005&&st.eOut<.005)return;const x=V.x,lw=V.lw,K=V.K||8,hot=A?A.hot||0:0;
  x.save();x.lineCap='round';x.lineJoin='round';
  if(fall){for(let si=0;si<2;si++){const sg=si?1:-1,g=LK.gap(),e=(g<0?D.EXT_OUT_MAX_M:g)*be;LK.plate(V,sg,e,g<0?0:hot,false);
    // a fékszikra pontjai (js/brakefx.js ARM.PC): két pont oldalanként a lemez külső élén
    if(g>=0&&A&&A.PC)for(let j=0;j<2;j++){const pc=A.pn*6;if(pc+5>=A.PC.length)break;const a=j?-11:-4,p=lw(a,sg*(D.HALF_W_M+e)),px=p[0],py=p[1],q=lw(a,sg*(D.HALF_W_M+e+1)),qx=q[0]-px,qy=q[1]-py,ql=Math.hypot(qx,qy)||1,r=lw(a+1,sg*(D.HALF_W_M+e)),rx=r[0]-px,ry=r[1]-py,rl=Math.hypot(rx,ry)||1;
     A.PC[pc]=px;A.PC[pc+1]=py;A.PC[pc+2]=qx/ql;A.PC[pc+3]=qy/ql;A.PC[pc+4]=rx/rl;A.PC[pc+5]=ry/rl;A.pn++}}x.restore();return}
  // forduló: a belső oldal a világ-normálisból (−hy·sd, hx·sd) a gép helyi b tengelyére vetítve
  const e=LK.env,o0=lw(0,0),ox=o0[0],oy=o0[1],o1=lw(0,1),bx=o1[0]-ox,by=o1[1]-oy,nx=-st.o[5]*(e.sd||1),ny=st.o[4]*(e.sd||1),inner=bx*nx+by*ny>=0?1:-1,cut=st.ph===2&&st.sMax<=st.s&&st.eIn>0&&S.st!=='idle';
  LK.plate(V,inner,st.eIn,0,cut);LK.plate(V,-inner,st.eOut,0,false);
  // szikra a lánc érintkezésénél (BFX készlet, világ-méter)
  if(cut&&W.BFX&&V.K>0)while(LK.spA>=1){LK.spA-=1;const a=-Math.random()*D.L_M,p=lw(a,inner*(D.HALF_W_M+st.eIn)),wx=V.rx+(p[0]-V.cx)/K,wy=V.ry+(p[1]-V.cy)/K,bl=Math.hypot(bx,by)||1,sp=2+Math.random()*4,q=(Math.random()*2-1)*3;
   BFX.add(wx,wy,bx/bl*inner*sp+st.o[4]*q,by/bl*inner*sp+st.o[5]*q-1.5,.2+Math.random()*.35)}
  x.restore()},
 // ---- Műhely -> Modulok kártya ----
 html(){const i=LK.lv(),Lv=D.LV,c=Lv[i],nx=Lv[i+1],b=typeof base==='function'&&base(),f=K_.force(c[3],D.PISTON_D_M,D.N_CYL)/1e3;
  return`<div class="card"><b>{i:arc} ${L('Dörzspajzs (csuklós gép)','Friction shield (articulated machine)')}</b> <span class="mu">${i}/${Lv.length-1}</span><br>${L(c[0],c[1])} – ${L('kőzethatár','rock limit')} <b>${c[2]} MPa</b> · ${L('nyomás','pressure')} ${c[3]} MPa (${D.N_CYL} ${L('henger','cylinders')}, ${Math.round(f)} kN)<br><span class="mu">${L('A gép két részből áll (7 m elöl, 7,5 m hátul), középen csuklóval; kanyarban mindkét rész az ívet követi. Az elülső rész belső oldalán a dörzspajzs lehordja a kőzetet, ahol a test belógna, a külső támasztópajzs a falnak támaszkodik; zuhanáskor mindkettő fékez. Egyenesben behúzva. Keményebb kőzetben lassabban kanyarodik. A pajzs nem kopik.','The machine has two halves (7 m front, 7.5 m rear) with a joint in the middle; in a turn both halves follow the arc. On the inner side of the front half the friction shield grinds away the rock where the body would cut in, and the outer support shield braces against the wall; when falling both brake. Retracted when drilling straight. In harder rock it turns more slowly. The shield does not wear.')}</span>${nx?`<br>${L('Következő','Next')}: ${L(nx[0],nx[1])} <span class="mu">(${nx[2]} MPa)</span><br><button class="du-btn du-btn--primary b" style="width:100%" ${b&&S.cash>=nx[4]?'':'disabled'} onclick="LK.buy()">${L('Fejlesztés','Upgrade')} – ${ft(nx[4])}</button>`:`<br><i>${L('Maximális szint','Maximum level')}</i>`}</div>`},
 buy(){const i=LK.lv(),nx=D.LV[i+1];if(!nx)return;if(typeof base==='function'&&!base())return toast(L('Fejleszteni csak a bázison lehet.','Upgrades only at base.'));if(S.cash<nx[4])return toast(L('Nincs elég pénzed.','Not enough money.'));
  S.cash-=nx[4];S.pdl=i+1;try{msg(L('{i:arc} Dörzspajzs: ','{i:arc} Friction shield: ')+L(nx[0],nx[1])+' – '+nx[2]+' MPa')}catch(e){}if(typeof view==='function')view()},
 // ---- Diagnosztika (js/diag.js) ----
 dtext(out,T){const st=LK.st,e=LK.env,o=LK.last,f=v=>fin(v)?v.toFixed(2):'?',c=D.LV[LK.lv()],F=K_.force(c[3],D.PISTON_D_M,1)/1e3;
  out.push('— '+T('Dörzspajzs (csuklós gép)','Friction shield (articulated machine)')+' —');if(LK.env.A)out.push(T('Csuklószög','Joint angle')+' '+(LK.ja*180/Math.PI).toFixed(1)+'° · '+T('cél-kitolás','target extension')+' '+(+LK.env.eT||0).toFixed(2)+' m');
  out.push(T('Szint','Level')+' '+LK.lv()+' ('+c[2]+' MPa, '+c[3]+' MPa, '+D.N_CYL+' × '+Math.round(F)+' kN) · '+T('állapot','state')+': '+(LK.on?(LK.arm?T('vár az ívre','waiting for the arc'):T('fázis','phase')+' '+st.ph+(st.ph===3?'.'+st.sub:'')):T('behúzva','retracted'))+(LK.on?' · R '+f(LK.R)+' m':''));
  if(LK.on&&!LK.arm)out.push(T('Most','Now')+': '+T('befelé','in')+' '+f(st.eIn)+' m, '+T('kifelé','out')+' '+f(st.eOut)+' m · '+T('nyomás','pressure')+' '+f(st.pIn)+' / '+f(st.pOut)+' MPa · '+T('sebességtényező','speed factor')+' '+f(K_.k(e.lim,e.sig,D.MIN_K))+' · '+T('benyomulás','intrusion')+' '+f(K_.intrude(e,st.o))+' m');
  if(o.n)out.push(T('Utolsó forduló','Last turn')+': R '+f(o.R)+' m, '+f(o.t)+' s, '+o.steps+' '+T('lépés','steps')+', '+T('várakozás','waiting')+' '+f(o.wait)+' s · '+T('befelé','in')+' '+f(o.maxIn)+' m, '+T('kifelé','out')+' '+f(o.maxOut)+' m · '+T('kimart mélység','cut depth')+' '+f(o.depth)+' m ('+f(o.cells*C.D.CELL_M*C.D.CELL_M)+' m²) · '+T('legkisebb tényező','lowest factor')+' '+f(o.kMin));
  out.push(T('Kimart rekordok','Cut records')+': '+(C.n|0)+' / '+D.CUT_MAX)}
};
// a környezet: egyszer, a free a pálya ∪ a meglévő járatok ∪ a kimart cellák (closure csak itt, betöltéskor)
LK.env={P:LK.P,Lc:LK.Lc,n:0,D,sd:0,sArc:0,sAE:0,sEnd:0,v:0,lim:60,sig:5,nomP:12,rec:-1,
 free(x,y){return LK.ghost||G.inPath(LK.P,LK.env.n,x,y,D.HW_M)||!!(W.NET&&NET.free(x,y))||C.free(x,y)}};
/* v7.27: csuklós gép (docs/TERV_v727_csuklo.md) – a test két része, a belső lemez helyén a dörzspajzs; ARTDATA nélkül a régi merev lemezkar */
if(W.ARTDATA&&W.ART){LK.env.A=W.ARTDATA;{const a0=K_.a0(LK.env),a1=K_.a1(LK.env);LK.CA=new Float64Array([a0+.8,(a0+a1)/2,a1-.8])}LK.env.AO=new Float64Array(12);LK.env.AE={D:W.ARTDATA,free:LK.env.free}}
LK.rn=LK.roofSegs(D.L_M,LK.cuts(),D.ROOF_PAD_M,LK.RS);
W.LK=LK;
if(W.ARM)ARM.tele=false;
if(W.on){on('frame',dt=>{try{LK.frame(dt)}catch(e){if(W.DBG)DBG.err='lk: '+(e.message||e)}});on('tick',()=>LK.tick());on('save',()=>{try{LK.save()}catch(e){if(W.DBG)DBG.err='lk-save: '+(e.message||e)}});
 on('world.back',V=>{try{LK.back(V)}catch(e){if(W.DBG)DBG.err='lk-back: '+(e.message||e)}});on('world.front',V=>{try{LK.front(V)}catch(e){if(W.DBG)DBG.err='lk: '+(e.message||e)}})}
if(W.BP)BP.extras.push(()=>LK.html());
})(typeof window!=='undefined'?window:globalThis);
