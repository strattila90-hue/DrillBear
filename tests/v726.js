'use strict';
/* v7.26 – multifunkciós lemezkar, 2. lépés: tiszta fizika (core/physics/blade.js, core/terrain/cutprof.js, data/blade.js) – docs/TERV_v726_lemezkar.md.
   A tesztek valódi körív-pályán futtatják a fordulót (a fix lépés 1/60 s), böngésző nélkül. */
module.exports=({group,t,eq,near,ok,boot})=>{
const R_=__dirname+'/../';
const noGC=(b,w)=>{b=b.replace(/\/\*[\s\S]*?\*\//g,'').replace(/\/\/[^\n]*/g,'');b=b.replace(/catch\s*\(\w*\)\s*\{\s*\}/g,'');const m=b.match(/=>|\bnew\b|\[\]|\{\s*\}|`|\bfunction\b|\+\s*'|'\s*\+|\.map\(|\.filter\(|\.forEach\(|\.slice\(|\.concat\(|\.push\(/);ok(!m,'zero-GC: '+w+(m?' → '+b.slice(Math.max(0,m.index-40),m.index+20):''))};
const body=f=>{const s=f.toString();return s.slice(s.indexOf('{'))};
// a modulok a globális névtérben (mint a böngészőben)
const g0=globalThis;const had=g0.window;
require(R_+'data/blade.js');require(R_+'data/paddle.js');const PG=require(R_+'core/physics/paddle.js');const CUTP=require(R_+'core/terrain/cutprof.js');const LKP=require(R_+'core/physics/blade.js');
const D=g0.LKDATA;
/* körív-pálya: kezdő irány (hx, hy), fordulás tr = ±1 (a belső oldal normálisa (−hy·tr, hx·tr)), q negyedív, ext m nekifutás és kifutás */
function path(R,q,hx,hy,tr,ext){ext=ext||24;const P=[[-hx*ext,-hy*ext],[0,0]],px=-hy*tr,py=hx*tr,cx=px*R,cy=py*R,st=Math.PI/2/64;let a=0;
 for(let k=0;k<q;k++)for(let i=1;i<=64;i++){a+=st;const ux=hx*Math.sin(a)-px*Math.cos(a),uy=hy*Math.sin(a)-py*Math.cos(a);P.push([cx+ux*R,cy+uy*R])}
 const ex=hx*Math.cos(a)+px*Math.sin(a),ey=hy*Math.cos(a)+py*Math.sin(a),l=P[P.length-1];P.push([l[0]+ex*ext,l[1]+ey*ext]);
 const n=P.length,PP=new Float64Array(n*2),Lc=new Float64Array(n);P.forEach((p,i)=>{PP[i*2]=p[0];PP[i*2+1]=p[1]});for(let i=1;i<n;i++)Lc[i]=Lc[i-1]+Math.hypot(PP[i*2]-PP[i*2-2],PP[i*2+1]-PP[i*2-1]);
 return{P:PP,Lc,n,ext,arc:Math.PI/2*R*q,ex,ey}}
function mkEnv(pa,hx,hy,tr,o){const env={P:pa.P,Lc:pa.Lc,n:pa.n,D,sd:LKP.side(hx,hy,pa.ex,pa.ey)||tr,sArc:pa.ext,sEnd:pa.ext+pa.arc+D.L_M+D.TAIL_M,v:o.v==null?1:o.v,lim:o.lim||60,sig:o.sig||5,nomP:12,rec:-1,
  free(x,y){return PG.inPath(this.P,this.n,x,y,D.HW_M)||CUTP.free(x,y)}};return env}
/* a forduló futtatása: a hívó szerepében mozgatja az orrot (legfeljebb sMax-ig, kv-szeres sebességgel); ellenőrzi a testet és a lemezeket */
function run(R,q,o){o=o||{};const hx=o.hx==null?0:o.hx,hy=o.hy==null?1:o.hy,tr=o.tr||1,pa=path(R,q,hx,hy,tr);CUTP.init(D);CUTP.reset();const env=mkEnv(pa,hx,hy,tr,o);
 const st=LKP.mk(),bx=new Float64Array(4),Q=new Float64Array(64),o2=new Float64Array(6),tmp=new Float64Array(2);LKP.box(env,pa.ext-D.APPR_M-1,env.sEnd,st.o,st.tmp,bx);env.rec=CUTP.add(bx[0],bx[1],bx[2],bx[3],0,0,0);
 const still=!!o.still;st.s=still?pa.ext:pa.ext-D.APPR_M;LKP.start(st,still);const dt=1/60,tmax=o.tmax||900;
 const r={env,st,pa,t:0,viol:0,pv:0,ph:''+st.ph,sub:'',cellsBeforeContact:0,stepMaxDs:0,stepMaxDeg:0,firstDeg:-1,movedInOpen:0,sRet:NaN,rects:[],done:false};
 let lastStepS=st.s,lastSteps=0;PG.pose(env.P,env.Lc,env.n,st.s,D.L_M,o2,tmp);let lastA=Math.atan2(o2[5],o2[4]);
 while(st.ph!==0&&r.t<tmax){const ph0=st.ph,s0=st.s;LKP.tick(st,env,dt);
  if(r.ph[r.ph.length-1]!==''+st.ph)r.ph+=st.ph;if(st.ph===3&&r.sub[r.sub.length-1]!==''+st.sub)r.sub+=st.sub;if(st.ph===3&&st.sub===2&&isNaN(r.sRet))r.sRet=st.s;
  if(st.ph===1)r.cellsBeforeContact=CUTP.count(env.rec);if(ph0===1&&st.ph===2){lastStepS=st.s;PG.pose(env.P,env.Lc,env.n,st.s,D.L_M,o2,tmp);lastA=Math.atan2(o2[5],o2[4])}
  if(st.ph>0&&st.ph<3){if(st.eIn>0&&LKP.plateBad(env,st.o,env.sd,st.eIn,0,D.CUT_TOL_M,Q))r.pv++;if(st.eOut>0&&LKP.plateBad(env,st.o,-env.sd,st.eOut,D.CLR_M,0,Q))r.pv++;}if(o.rects&&st.eIn>0)r.rects.push(st.o[0],st.o[1],st.o[4],st.o[5],st.eIn)
  if(st.steps!==lastSteps){const ds=st.s-lastStepS;PG.pose(env.P,env.Lc,env.n,st.s,D.L_M,o2,tmp);const a=Math.atan2(o2[5],o2[4]);let da=Math.abs(a-lastA);if(da>Math.PI)da=2*Math.PI-da;da*=180/Math.PI;
   if(ds>r.stepMaxDs)r.stepMaxDs=ds;if(da>r.stepMaxDeg)r.stepMaxDeg=da;if(r.firstDeg<0)r.firstDeg=da;lastStepS=st.s;lastA=a;lastSteps=st.steps}
  const mv=Math.min(env.v*st.kv*dt,Math.max(0,st.sMax-st.s));if(mv>0){st.s+=mv;if(ph0===1&&still)r.movedInOpen+=mv;PG.pose(env.P,env.Lc,env.n,st.s,D.L_M,o2,tmp);if(!LKP.bodyOK(env,o2,Q))r.viol++}
  r.t+=dt}
 r.done=st.ph===0;r.straight=(env.sEnd-(still?pa.ext:pa.ext-D.APPR_M))/env.v;r.ratio=r.t/r.straight;r.cells=CUTP.count(env.rec);return r}
// a geometria: a test belső élének legnagyobb benyomulása a pályán végig
function intr(R,q){const hx=0,hy=1,tr=1,pa=path(R,q,hx,hy,tr),env=mkEnv(pa,hx,hy,tr,{}),o=new Float64Array(6),tmp=new Float64Array(2),Q=new Float64Array(64);let m=0;
 for(let s=pa.ext-1;s<=pa.ext+pa.arc+D.L_M;s+=.05){PG.pose(env.P,env.Lc,env.n,s,D.L_M,o,tmp);const v=LKP.intrude(env,o);if(v>m)m=v}return m}
const DIRS=[['lefelé, jobbra',0,1,1],['lefelé, balra',0,1,-1],['vízszintesen jobbra, lefelé',1,0,1],['vízszintesen balra, felfelé',-1,0,1],['vízszintesen jobbra, felfelé',1,0,-1],['vízszintesen balra, lefelé',-1,0,-1]];

group('Z140) v7.26 lemezkar – 2. lépés: tiszta fizika (forduló, kimart cellák, fék, mentés)');
t('adat: a lemezkar-adatok befagyasztva, 6 szint (HU/EN név, kőzethatár, nyomás, ár), a 0. ingyenes; a test és a furat mérete a lapáttal azonos',()=>{
 ok(Object.isFrozen(D)&&Object.isFrozen(D.LV));eq(D.LV.length,6);eq(D.LV[0][4],0);for(const l of D.LV){ok(typeof l[0]==='string'&&typeof l[1]==='string'&&/dörzspajzs/.test(l[0])&&/friction shield/.test(l[1])/* v7.27 C: a lemezkar-szint a dörzspajzsé */);ok(l[2]>0&&l[3]>0)}
 const P0=g0.PDLDATA;eq([D.L_M,D.HALF_W_M,D.HW_M,D.HEAD_M],[P0.L_M,P0.HALF_W_M,P0.HW_M,P0.HEAD_M]);for(let i=0;i<6;i++)eq([D.LV[i][2],D.LV[i][3],D.LV[i][4]],[P0.LV[i][2],P0.LV[i][3],P0.LV[i][4]],'a régi S.pdl szint ugyanaz')});
t('geometria: a legnagyobb benyomulás R9 3,47 m, R4,5 4,44 m, U (2 × R9) 3,62 m (±5 cm)',()=>{near(intr(9,1),3.47,.05);near(intr(4.5,1),4.44,.05);near(intr(9,2),3.62,.05)});
t('R9 menet közben, mind a hat irányban: végigér, a test minden mozgáskor ≥5 cm szabad térben, a lemezek pontjai rendben, lépés ≤0,25 m és ≤2°',()=>{
 for(const [nm,hx,hy,tr] of DIRS){const r=run(9,1,{hx,hy,tr});ok(r.done,nm+': végigér');eq(r.viol,0,nm+': test');eq(r.pv,0,nm+': lemez');eq(r.ph,'1230',nm+': fázisok');
  ok(r.stepMaxDs<=D.STEP_M+1e-6,nm+': lépés '+r.stepMaxDs);ok(r.stepMaxDeg<=D.STEP_DEG+.05,nm+': fok '+r.stepMaxDeg.toFixed(3));ok(r.st.maxIn<=D.EXT_IN_MAX_M&&r.st.maxIn>.15,nm+': belső kinyúlás '+r.st.maxIn.toFixed(2));ok(r.st.maxOut<=D.EXT_OUT_MAX_M,nm)}});
t('R4,5 állóhelyből (nekifutás nélkül), a hat irányban: a nyitás alatt a gép nem mozdul, az első lépés ≤2°, végigér ütközés nélkül',()=>{
 for(const [nm,hx,hy,tr] of DIRS){const r=run(4.5,1,{hx,hy,tr,still:true});ok(r.done,nm+': végigér');eq(r.movedInOpen,0,nm+': nyitás alatt áll');ok(r.firstDeg>=0&&r.firstDeg<=D.STEP_DEG+.05,nm+': első lépés '+r.firstDeg.toFixed(2)+'°');
  eq(r.viol,0,nm);eq(r.pv,0,nm);ok(r.stepMaxDeg<=D.STEP_DEG+.05,nm);ok(r.stepMaxDs<D.STEP_M,nm+': a 2°-os határ köt ('+r.stepMaxDs.toFixed(3)+' m)')}});
t('U-forduló (2 × R9): végigér, a kimart mélység a benyomulás körül (3,6–3,8 m), ütközés nélkül; a diagnosztikai mélység véges',()=>{
 const r=run(9,2,{});ok(r.done);eq(r.viol,0);eq(r.pv,0);const d=LKP.depth(r.env,r.env.rec);ok(d>3.5&&d<3.9,'mélység '+d.toFixed(2));ok(r.cells>5000)});
t('csak érintkezésre mar: a közelítés alatt nincs kimart cella; minden kimart cella egy rögzített lemezhelyzet téglalapjában van; 0 kinyúlással nincs marás',()=>{
 const r=run(9,1,{rects:true});eq(r.cellsBeforeContact,0);const R=r.rects,C=CUTP,c=D.CELL_M,i=r.env.rec,sd=r.env.sd;let bad=0,chk=0;
 for(let cj=0;cj<C.H[i];cj+=3)for(let ci=0;ci<C.W[i];ci+=3){if(!C.get(i,ci,cj))continue;chk++;const x=C.X0[i]+(ci+.5)*c,y=C.Y0[i]+(cj+.5)*c;let hit=false;
  for(let k=0;k<R.length&&!hit;k+=5){const dx=x-R[k],dy=y-R[k+1],hx=R[k+2],hy=R[k+3],a=dx*hx+dy*hy,b=dx*(-hy*sd)+dy*(hx*sd);if(a>=-D.L_M-D.CUT_TOL_M-1e-6&&a<=D.CUT_TOL_M+1e-6/* a lánc a végeken fogmélységnyit mar */&&b>=D.HALF_W_M-D.PLATE_T_M-1e-6&&b<=D.HALF_W_M+R[k+4]+1e-6)hit=true}if(!hit)bad++}
 ok(chk>300,'mintázott cellák '+chk);eq(bad,0,'rögzített lemezhelyzeten kívüli cella');
 CUTP.reset();const j=CUTP.add(-5,-5,5,5,0);eq(CUTP.carve(j,0,0,0,1,1,-D.L_M,0,D.HALF_W_M,D.HALF_W_M),0,'0 kinyúlás');eq(CUTP.count(j),0);
 const z=run(9,1,{v:0,tmax:5});eq(z.cells,0,'marási teljesítmény nélkül nincs marás');ok(!z.done&&Number.isFinite(z.st.eIn)&&z.st.eIn===0)});
t('sebesség: puha kőzetben (5 MPa, 0. szint) az R9 ~1,2× az egyenes idejének (1,05–1,4; v7.39 előtt ~1,6×); keményebben lassabb, a határ 10× fölött is véges időben végigér',()=>{
 const a=run(9,1,{sig:5}),b=run(9,1,{sig:120}),c=run(9,1,{sig:600,tmax:3000});ok(a.ratio>=1.05&&a.ratio<=1.4,'puha: '+a.ratio.toFixed(2));ok(b.t>a.t*1.08,'kemény: '+b.t.toFixed(1)+' > '+a.t.toFixed(1));
 ok(c.done,'10× határ: végigér ('+c.t.toFixed(0)+' s)');ok(c.t>b.t);eq(c.viol,0);near(LKP.k(60,600,D.MIN_K),D.MIN_K,1e-12)});
t('kifutás: a behúzás csak a farok + 1 m után indul; a sorrend nyomásleengedés → lánclepörgés → behúzás → sebesség-visszaállás; végül minden 0, kv 1',()=>{
 const r=run(9,1,{});ok(r.sRet>=r.env.sEnd-1e-9,'behúzás: '+r.sRet.toFixed(2)+' ≥ '+r.env.sEnd.toFixed(2));eq(r.sub,'0123');const s=r.st;eq([s.ph,s.eIn,s.eOut,s.pIn,s.pOut,s.chain,s.kv,s.op],[0,0,0,0,0,0,1,0]);
 const st=LKP.mk();st.ph=2;LKP.abort(st);eq([st.ph,st.sub,st.sMax],[3,0,Infinity],'megszakítás: azonnal kifutás')});
t('behúzott állapot: 0 kinyúlásnál a lemez minden pontja ≤2,2 m a tengelytől (mindkét oldalon, minden irányban); 0. fázisban nincs korlát, kv 1',()=>{
 const Q=new Float64Array(64);for(const [hx,hy] of[[0,1],[1,0],[-1,0],[0,-1],[.6,.8]]){const o=new Float64Array([3,7,0,0,hx,hy]);for(const sd of[-1,1]){const k=LKP.plate(o,sd,0,D,Q);for(let j=0;j<k;j++){const dx=Q[j*2]-3,dy=Q[j*2+1]-7,lat=Math.abs(dx*-hy+dy*hx);ok(lat<=D.HW_M+1e-9,'oldalirány '+lat)}}}
 const st=LKP.mk(),env={D};LKP.tick(st,env,1/60);eq([st.sMax,st.kv],[Infinity,1])});
t('zuhanási fék: a lemez a falig nyúlik (legfeljebb 1 m); távolabbi falnál nincs érintkezés (−1); a hengerek ereje p·A·n; szélsőértékek',()=>{
 eq(LKP.brake(.4,D),.4);eq(LKP.brake(1,D),1);eq(LKP.brake(1.2,D),-1);eq(LKP.brake(NaN,D),0);eq(LKP.brake(-1,D),0);
 near(LKP.force(12,.12,5),12e6*Math.PI*.0144/4*5,1e-3);eq(LKP.force(0,.12,5),0);eq(LKP.force(NaN,.12,5),0);eq(LKP.force(12,.12,0),0);
 near(LKP.pIn(12,5,60,.2),2.4,1e-12);near(LKP.pIn(12,600,60,.2),12,1e-12);eq(LKP.pIn(NaN,5,60,.2),0)});
t('kimart rekordok: legfeljebb CUT_MAX; betelve a legrégebbi esik ki, a gép közelében lévő nem; öregedés csak a bázison, 0 élettartamnál soha',()=>{
 CUTP.reset();for(let i=0;i<D.CUT_MAX;i++)ok(CUTP.add(i*40,0,i*40+5,5,1000+i)>=0);eq(CUTP.n,D.CUT_MAX);
 const j=CUTP.add(5000,0,5005,5,9999,1,1);eq(j,1,'a legrégebbi (0.) a gép mellett van, az 1. esik ki');eq(CUTP.n,D.CUT_MAX);ok(CUTP.U[0]===1);
 eq(CUTP.age(60e3,1e9,false),0,'a mélyben nem töröl');eq(CUTP.age(0,1e9,true),0,'soha');eq(CUTP.age(60e3,1e9,true),D.CUT_MAX,'a bázison mind');eq(CUTP.n,0);
 const m=CUTP.M;for(let i=0;i<m;i++)CUTP.add(0,0,5,5,0,2.5,2.5);eq(CUTP.add(0,0,5,5,0,2.5,2.5),-1,'mind a gép mellett: nincs hely, nem töröl');eq(CUTP.add(NaN,0,1,1,0),-1)});
t('mentés: oda-vissza azonos cellák; egy R9-es rekord < 2 kB, a teljes korlát < 24 × 3 kB; hibás adat kimarad',()=>{
 const r=run(9,1,{});const i=r.env.rec,n=CUTP.count(i),sv=CUTP.save(),js=JSON.stringify(sv);ok(js.length<2048,'méret '+js.length);ok(D.CUT_MAX*3072<80e3);
 const bits=[];for(let cj=0;cj<CUTP.H[i];cj++)for(let ci=0;ci<CUTP.W[i];ci++)bits.push(CUTP.get(i,ci,cj));
 eq(CUTP.load(JSON.parse(js)),1);const k=CUTP.U.indexOf(1);eq(CUTP.count(k),n);let same=true,b=0;for(let cj=0;cj<CUTP.H[k];cj++)for(let ci=0;ci<CUTP.W[k];ci++)if(CUTP.get(k,ci,cj)!==bits[b++])same=false;ok(same,'bitre azonos');
 eq(CUTP.load([[0,0,10,10,0,'z.z.z'],[0,0,0,5,0,'5'],'x',null,[0,0,2,2,0,'4'],[NaN,0,2,2,0,'4']]),1,'csak az ép rekord');eq(CUTP.load(null),0);eq(CUTP.load({}),0);eq(CUTP.n,0)});
t('szélsőértékek: NaN idő és hely, 0 sebesség, ismeretlen kőzet – véges kimenet, nincs NaN',()=>{
 const r=run(9,1,{tmax:2});const st=r.st;LKP.tick(st,r.env,NaN);st.s=NaN;LKP.tick(st,r.env,1/60);for(const k of['s','eIn','eOut','pIn','pOut','kv','chain','sMax'])ok(!Number.isNaN(st[k]),k);
 eq(LKP.rate(D,NaN,60,5),0);eq(LKP.rate(D,1,60,NaN),D.CUT_K_M);eq(LKP.k(NaN,5,.15),.15);eq(LKP.k(60,0,.15),1);eq(LKP.side(0,1,0,-1),0);ok(!CUTP.free(NaN,1));eq(CUTP.carve(0,NaN,0,0,1,1,-1,0,0,1),0)});
t('zero-GC: a fix lépés (tick, exit, plates) és a segédfüggvények, a kimart cellák lekérdezése és marása nem foglal',()=>{
 for(const k of['tick','exit','plates','ds','body','plate','clear','bodyOK','plateBad','fit','contact','k','rate','pIn','force','brake','intrude','dpath','side'])noGC(body(LKP[k]),'LKP.'+k);
 for(const k of['free','carve','get','set','dist','touch','age','del'])noGC(body(CUTP[k]),'CUTP.'+k);
 ok(!/document|window\.|canvas|S\.\w/.test(require('fs').readFileSync(R_+'core/physics/blade.js','utf8').replace(/\/\*[\s\S]*?\*\//g,'')),'nincs DOM / S');ok(!/document|canvas|\bS\.\w/.test(require('fs').readFileSync(R_+'core/terrain/cutprof.js','utf8').replace(/\/\*[\s\S]*?\*\//g,'')))});

// ==================== 3. lépés: bekötés a játékba (js/blade.js, LK) ====================
group('Z141) v7.26 lemezkar – 3. lépés: bekötés (forduló a játékban, mentés, rajz, fék, kártya, napló, verzió)');
const rd=f=>require('fs').readFileSync(R_+f,'utf8');
/* egy forduló a valódi játékciklusban (index.html step() -> LK.cap, ARC): a legjobb fúrófejjel, időgyorsítással; minden elfogadott pózban a test szabad */
function gturn(dirs,d,o){o=o||{};const g=boot({seed:1,oldv:1}),T=g.T,S=T.S,A=g.sb.ARC,LK=g.sb.LK,LP=g.sb.LKP,PG2=g.sb.PDLG,DD=g.sb.LKDATA;S.u.f=Math.max(0,T.HD.length-1);g.engineOn();
 S.depth=d;S.x=0;S.tn=[[0,0,0,d]];S.tr=[['D',d]];S.st='idle';S.fuel=1e6;S.set.sc=60;S.cg={};S.ahd='D';S.set.grid=o.old?0:1;S.set.arc=o.old?1:0;
 let cg=0;g.sb.on('step',()=>{for(const k in S.cg)cg+=S.cg[k];S.cg={}});let ore=0;if(o.ore){const oc=g.sb.ORB.chain;g.sb.ORB.chain=function(){ore++;return oc.apply(this,arguments)}}
 if(dirs[0])T.go(dirs[0]);g.frames(40,30);const s0=S.x;T.go(dirs[1]);const r={g,S,A,LK,R:A.pl&&(A.pl.R||A.R),still:LK.still,ph:'',viol:0,poses:0,errs:[],ore:0,moveOpen:0};
 const Q=new Float64Array(64),o2=new Float64Array(6),tmp=new Float64Array(4);let px=S.x,py=S.depth;
 for(let i=0;i<9000&&(A.pl||LK.on||i<5);i++){const e=g.frames(1,30);for(const x of e)r.errs.push(x);const st=LK.st;if(r.ph.slice(-1)!==''+st.ph)r.ph+=st.ph;
  if(LK.on&&!LK.arm&&LK.still)r.still=true;if(st.ph===1&&LK.still)r.moveOpen+=Math.hypot(S.x-px,S.depth-py);px=S.x;py=S.depth;
  if(LK.on&&!LK.arm&&st.ph>0&&st.ph<3){r.poses++;LP.pz(LK.env,st.s,o2,tmp);if(!LP.fits(LK.env,o2,Q))r.viol++/* v7.27: a csuklós test (két rész) */}}
 r.cg=cg;r.ore=ore;r.last=LK.last;return r}
t('játékban (v7.27 csuklós): rácsos fél-ív R9 lefelé jobbra és balra, a régi ív (R12): végigér, minden pózban a két rész szabad térben, a dörzspajzs mélysége ~1 m (a merev lemezkaré 3,7 m volt), kitolás ≤0,6 m',()=>{
 for(const[dirs,d,o]of[[['D','R'],61,{}],[['D','L'],61,{}],[['D','R'],61,{old:1}]]){const r=gturn(dirs,d,o),tag=dirs.join('>')+(o.old?' (régi ív)':''),L1=r.last;
  ok(r.R>0,tag+': ív');ok(r.poses>100,tag+': pózok '+r.poses);eq(r.viol,0,tag+': ütközés');eq(r.errs,[],tag+': hiba');ok(!r.LK.on&&!r.A.pl,tag+': véget ért');eq(L1.n,1,tag+': egy forduló');eq(L1.ab,0,tag+': nem szakadt meg');
  const AD=r.g.sb.ARTDATA;ok(L1.maxIn>.1&&L1.maxIn<=AD.SH_OUT_M-AD.SH_IN_M+1e-9,tag+': pajzs '+L1.maxIn.toFixed(2));ok(L1.maxOut<=AD.SUP_OUT_M+1e-9,tag+': támasz');ok(L1.depth>(o.old?.2:.6)&&L1.depth<1.6,tag+': mélység '+L1.depth.toFixed(2));ok(L1.cells>(o.old?100:1000),tag+': cellák '+L1.cells);ok(/^1?23/.test(r.ph.replace(/^0/,'')),tag+': fázisok '+r.ph);
  eq(r.LK.pose(),null,'a forduló után a szokásos tájolás')}});
t('F2 (v7.27, döntés A): állóhelyből is R9-es ív (a csuklós gép 4,5 m-en ~107°-ot csuklana), végigér ütközés nélkül',()=>{
 const r=gturn([null,'L'],63,{});eq(r.R,9);ok(!r.still,'nem helyben forduló szűk ív');eq(r.viol,0);ok(!r.LK.on&&!r.A.pl);eq(r.last.ab,0);ok(r.last.depth>.5,'mélység '+r.last.depth.toFixed(2))});
t('F4: a lemezkar nem termel rétegbevételt (csak a fúrófej útja); ásványzseb csak friss marásnál, a lánc 0,3 m-es sávjából (ORB.chain)',()=>{
 const src=rd('js/blade.js').replace(/\/\*[\s\S]*?\*\//g,'');ok(!/S\.cg\b|DEP\.add|VEINB|FD\.forEach/.test(src),'nincs rétegbevétel a lemezkarban');ok(/ORB\.chain\(/.test(src)&&/st\.cut!==LK\.cut0/.test(src),'zseb csak új cellánál');
 ok(/chain\(x0,d0,x1,d1,r\)\{[^}]*ORB\.scan\(x0,d0,x1,d1,ORB\.seed\(\),true,r\)/.test(rd('js/orebind.js')),'ugyanaz a nyilvántartás (S.pk), szűkebb sáv');eq(D.ORE_REACH_M,.3);
 const r=gturn(['D','R'],61,{ore:1});ok(r.ore>10,'hívás friss marásnál: '+r.ore);ok(r.ore<=r.last.steps*40,'nem minden lépésben')});
t('megszakítás: zuhanáskor azonnal behúz (a marás leáll, a profil marad); felszín közelében nincs lemezkar; elvetett tervvel nem próbálkozik újra; más irány -> kifutás',()=>{
 const g=boot(),sb=g.sb,LK=sb.LK,S=g.T.S;LK.boot();S.depth=61;S.x=0;S.st='R';const pl={legs:[['D',2],['R',2],['D',2]],i:0,rem:2,tgt:'R',cur:'D',R:9};ok(LK.begin(pl),'indul');LK.go();LK.st.eIn=.3;LK.st.op=1;
 sb.NET.falling=true;ok(!LK.sync(false));eq(LK.st.eIn,0);eq(LK.st.ph,0);ok(!LK.on);sb.NET.falling=false;
 S.depth=1.5;ok(!LK.begin({legs:[['D',3],['R',3]],i:0,rem:3,tgt:'R',cur:'D'}),'felszín közelében nincs');
 S.depth=61;S.x=0;sb.ARC.pl=pl;LK.sync(false);ok(LK.on&&LK.seen===pl);LK.go();LK.st.ph=2;S.x=50;LK.sync(false);eq(LK.st.ph,3,'messze a pályától: kifutás');ok(LK.off,'nincs húrhelyzet');eq(LK.pose(),null);const P0=LK.P[2];LK.sync(false);eq(LK.seen,pl,'ugyanazt a tervet nem kezdi újra');eq(LK.P[2],P0);sb.ARC.pl=null;
 S.x=0;ok(LK.begin(pl));LK.go();LK.st.ph=2;sb.ARC.pl=null;LK.sync(false);eq(LK.st.ph,3,'terv nélkül, az ív előtt: kifutás');eq(LK.st.sMax,Infinity,'a gép szabad');
 ok(LK.begin(pl));LK.go();LK.st.ph=2;sb.ARC.pl=pl;LK.sync(true);eq(LK.st.ph,3,'visszafelé: kifutás')});
t('mentés: a kimart rekordok (S.lk) és az ív terve (S.apl) oda-vissza; hibás terv elvetve; régi mentés (S.pdl, S.lk nélkül) betölt',()=>{
 const g=boot(),sb=g.sb,LK=sb.LK,C2=sb.CUTP,S=g.T.S;LK.boot();const i=C2.add(0,60,10,70,Date.now(),0,0);C2.carve(i,5,69,0,1,1,-5,0,0,2);const n0=C2.count(i);ok(n0>100);
 S.depth=61;S.x=0;S.st='D';S.tn=[[0,0,0,62]];sb.ARC.pl={legs:[['D',2],['R',2],['D',2]],i:0,rem:1.5,tgt:'R',cur:'D',a1:0,R:9};S.pdl=2;g.T.save();const sv=JSON.parse(g.store.drillup1);ok(Array.isArray(sv.lk)&&sv.lk.length===1);ok(sv.apl&&sv.apl.legs.length===3);
 const h=boot({store:{drillup1:g.store.drillup1}});h.sb.LK.boot();h.sb.LK.frame(.016);eq(h.sb.CUTP.n,1);eq(h.sb.CUTP.count(0),n0,'azonos cellák');eq(h.T.S.pdl,2);ok(h.sb.ARC.pl&&h.sb.ARC.pl.rem===1.5,'a terv visszaállt');ok(h.sb.LK.on,'a forduló folytatódik');
 const bad=JSON.parse(g.store.drillup1);bad.apl={legs:[['X',2]],i:0,rem:1,tgt:'R',cur:'D'};const b=boot({store:{drillup1:JSON.stringify(bad)}});b.sb.LK.boot();b.sb.LK.frame(.016);eq(b.sb.ARC.pl,null,'hibás terv elvetve');ok(!b.sb.LK.on);
 const far=JSON.parse(g.store.drillup1);far.x=30;far.tn=[[0,0,0,62]];const f=boot({store:{drillup1:JSON.stringify(far)}});f.sb.LK.boot();f.sb.LK.frame(.016);eq(f.sb.ARC.pl,null,'a gép nincs a pályán: elvetve');
 const old=JSON.parse(g.store.drillup1);delete old.lk;delete old.apl;old.pdl=1;const o2=boot({store:{drillup1:JSON.stringify(old)}});o2.sb.LK.boot();eq(o2.sb.CUTP.n,0);eq(o2.T.S.pdl,1);eq(o2.sb.LK.lv(),1)});
t('beomlás: a kimart rekord a járatával együtt tűnik el (js/collapse.js); amíg van járata vagy a gép közel van, marad',()=>{
 const g=boot(),sb=g.sb,LK=sb.LK,C2=sb.CUTP,S=g.T.S;LK.boot();const i=C2.add(0,60,10,70,1,0,0);C2.carve(i,5,69,0,1,1,-5,0,0,2);LK.rebuild(i);ok(LK.SN[i]>0);
 S.depth=300;S.x=0;sb.CLP.cuts([[5,40,5,65,0]]);eq(C2.n,1,'van járata');S.depth=75;sb.CLP.cuts([]);eq(C2.n,1,'a gép közelében');S.depth=300;sb.CLP.cuts([]);eq(C2.n,0);ok(LK.DIRTY[i]);LK.back({x:new Proxy({},{get:()=>()=>{}}),K:8,cx:0,cy:0,rx:0,ry:0,w:10,h:10,ts:1e6});eq(LK.SN[i],0)});
t('rajz: behúzva nincs lemez; a kimart cellák a járatbelső kitöltésével; F5: a tetőoldali lemez a kazán és az árboc alatt megszakad (WSDATA)',()=>{
 const g=boot(),sb=g.sb,LK=sb.LK,W2=sb.WSDATA;LK.boot();let n=0;const x=new Proxy({},{get:(o,k)=>k==='canvas'?{}:()=>{n++}});LK.st.op=0;LK.st.eIn=0;LK.st.eOut=0;sb.NET.falling=false;
 LK.front({x,lw:(a,b)=>[a,b],K:8,cx:0,cy:0,rx:0,ry:0});eq(n,0,'behúzva nem rajzol');
 const RS=LK.RS,cut=[[W2.BOILER[0],W2.BOILER[0]+W2.BOILER[2]],[W2.MAST[0]-W2.MAST[3],W2.MAST[0]+W2.MAST[3]]];ok(LK.rn>=2&&LK.rn<=3,'darabok '+LK.rn);let tot=0;
 for(let k=0;k<LK.rn;k++){const a=RS[k*2],b=RS[k*2+1];ok(b>a);tot+=b-a;for(const c of cut)ok(b<=c[0]||a>=c[1],'a darab nem fedi a felépítményt: '+a.toFixed(2)+'..'+b.toFixed(2))}ok(tot>9,'a lemez nagyobb része látszik: '+tot.toFixed(1));
 const o=new Float64Array(8);eq(LK.roofSegs(14.5,[-12,-9,-8,-7],0,o),3);eq(Array.from(o.slice(0,6)),[-14.5,-12,-9,-8,-7,0]);eq(LK.roofSegs(14.5,[],0,o),1);
 // rajzolt lemez: a tetőoldalon (b < 0) egyetlen pont sem esik a kivágásba
 const P=[];const rx={get:(o2,k)=>k==='moveTo'||k==='lineTo'?(a,b)=>P.push([a,b]):()=>{}};LK.st.op=1;LK.st.eIn=.3;LK.st.eOut=.5;LK.env.sd=1;LK.st.o[4]=1;LK.st.o[5]=0;
 LK.plate({x:new Proxy({},rx),lw:(a,b)=>[a,b],K:8},-1,.5,0,false);ok(P.length>20);for(const p of P)if(p[1]<0)for(const c of cut)ok(!(p[0]>c[0]+.01&&p[0]<c[1]-.01),'tetőpont a kivágásban: '+p[0]);
 const src=rd('js/blade.js');ok(/SCN\.tun\(x\)/.test(src)&&/'#0e0a07'/.test(src),'a járatbelső kitöltése')});
t('fék: zuhanáskor a két lemez a falnak nyomódik (a négy teleszkóp helyett, ARM.tele = false), a betétpontokból szikra (ARM.PC); a fékfizika a NET-ben',()=>{
 const g=boot(),sb=g.sb,LK=sb.LK,A=sb.ARM,S=g.T.S;LK.boot();eq(A.tele,false);S.depth=100;S.x=0;S.tn=[[0,0,0,200]];sb.NET.falling=true;A.e=1;let n=0;const x=new Proxy({},{get:()=>()=>{n++}});
 LK.front({x,lw:(a,b)=>[S.x+b,S.depth+a],K:1,cx:0,cy:0,rx:0,ry:0});ok(n>20,'rajzol');ok(A.pn>=2,'szikrapontok '+A.pn);near(LK.gap(),D.HW_M-D.HALF_W_M,1e-12,'akna: a furat fala');
 sb.CAVG.cur={t:'x'};eq(LK.gap(),-1,'barlang üregében nincs fal: nincs fék a falon (mint a NET)');sb.CAVG.cur=null;sb.NET.falling=false;
 ok(/if\(e>\.03&&ARM\.tele!==false\)/.test(rd('js/brakearms.js')),'a teleszkóp rajza kapcsolható, a rácsszárny marad')});
t('Műhely-kártya HU/EN, vásárlás (S.pdl, a régi lapát szintje), diagnosztika-blokk és naplósorok',()=>{
 const g=boot(),sb=g.sb,LK=sb.LK,S=g.T.S;let h=LK.html();ok(/Dörzspajzs/.test(h)&&/Alap hidraulikus dörzspajzs/.test(h)&&/60 MPa/.test(h)&&/5 henger/.test(h)&&/nem kopik/.test(h)&&!/csere|Csere/.test(h),'v7.27: dörzspajzs, nem kopik, nincs csere');
 const e=boot({store:{du_lang:'en'}});h=e.sb.LK.html();ok(/Friction shield/.test(h)&&/Basic hydraulic friction shield/.test(h)&&/Upgrade/.test(h)&&/cylinders/.test(h)&&/does not wear/.test(h),'angol');
 S.cash=2e5;S.depth=0;S.x=0;S.st='idle';LK.buy();eq(S.pdl,1);near(S.cash,5e4,1e-6);LK.buy();eq(S.pdl,1,'nincs elég pénz');
 const out=[];LK.last.n=1;LK.last.R=9;LK.dtext(out,(a,b)=>a);ok(out.join('\n').includes('Dörzspajzs')&&/Csuklószög/.test(out.join('\n'))&&/Utolsó forduló: R 9/.test(out.join('\n')));const oe=[];LK.dtext(oe,(a,b)=>b);ok(/Friction shield/.test(oe.join('\n')));
 ok(/LK\.dtext\(out,T\)/.test(rd('js/diag.js')));const DL=sb.DLOG;ok(DL&&DL.C.LKT&&DL.C.LKX&&DL.C.LKC);DL.add(DL.C.LKT,9,31.5,'');ok(/Csuklós forduló: R 9 m, 32 s|Csuklós forduló: R 9 m, 31\.5 s/.test(DL.line(DL.n-1,false)));ok(/Articulated turn/.test(DL.line(DL.n-1,true)))});
t('zero-GC a lépésben és a rajzban (cap, sync, post, envUp, pose, frame, back, front, plate, gap, rebuild); bekötés: szkriptsor, sw, VER 7.26.1, drillup-v379',()=>{
 const g=boot(),LK=g.sb.LK,nc=f=>body(f).replace(/catch\((e|err)\)\{\}/g,'catch(e){0}');for(const k of['cap','sync','post','envUp','pose','frame','back','front','plate','gap','rebuild','inCut','abort','go'])noGC(nc(LK[k]).replace(/LK\.begin\(pl\)/,''),'LK.'+k);
 const ix=rd('index.html'),sw=rd('sw.js'),F=['data/blade.js','core/terrain/cutprof.js','core/physics/blade.js','js/blade.js'];
 ok(ix.includes('<script src="core/physics/paddle.js"></script><script src="data/blade.js"></script><script src="core/terrain/cutprof.js"></script><script src="core/physics/blade.js"></script><script src="data/joint.js"></script><script src="core/physics/joint.js"></script><script src="js/blade.js"></script>'),'v7.27: a csukló fájljai a lemezkar előtt');
 for(const f of F)ok(sw.includes("'"+f+"'"),'sw: '+f);ok(!sw.includes("'js/paddle.js'"));ok(ix.includes('if(window.LK)dist=LK.cap(dist,dt,back);')&&ix.includes('const _lk=window.LK?(window.LKV?LKV.pose():LK.pose()):null,_ah=_lk')&&/if\(_lk\)\{\/\* v8\.43[^*]*\*\/if\(yaw!==yawT&&/.test(ix)&&ix.includes('const fY=Math.cos(yaw)>=0?1:-1;let tA=fY===faceT?angT:angT+Math.PI;'));
 ok(/VER='8\.43'/.test(ix));ok(sw.includes("V='drillup-v379'"));ok(g.sb.MODS.includes('lk'))});
group('Z142) v7.26.1 lemezkar – javítás: egyetlen tájolás-forrás (nincs kilengés), nincs szabadesés a lépcsős íven, holtpont-mentes marás, láncfűrész-penge rajz');
// vízszintes járatból fordul (a = a menetirány, b = az új irány); a forduló végéig figyeli a zuhanást, a megszakítást, a pályától való távolságot és a tájolást
function hturn(a,b,d){const g=boot({seed:1,oldv:1}),T=g.T,S=T.S,A=g.sb.ARC,LK=g.sb.LK,N=g.sb.NET;S.u.f=Math.max(0,T.HD.length-1);g.engineOn();const vx=a==='R'?1:-1;
 S.tn=[[0,0,0,d],[0,d,30*vx,d]];S.tr=[['D',d],[a,30]];S.x=30*vx;S.depth=d;S.st='idle';S.fuel=1e6;S.set.sc=60;S.cg={};S.set.grid=1;S.set.arc=0;g.sb.on('step',()=>{S.cg={}});
 T.go(a);g.frames(10,30);T.go(b);const r={g,S,A,LK,ab:[],falls:0,used:0,maxOff:0,gaps:0,jump:0,n:0,errs:[]};const ab0=LK.abort;LK.abort=w=>{r.ab.push(w);return ab0(w)};let pa=null,seenNull=false;
 for(let i=0;i<6000&&(A.pl||LK.on||i<5);i++){const e=g.frames(1,30);for(const x of e)r.errs.push(x);if(N.falling)r.falls++;if(LK.on&&!LK.arm)r.used=1;if(LK.on)r.maxOff=Math.max(r.maxOff,LK.T2[1]);
  const z=LK.pose();if(z){if(seenNull&&pa!==null)r.gaps++;r.n++;const v=z.ang+(z.fc<0?Math.PI:0);if(pa!==null){const dd=Math.abs(((v-pa)%(2*Math.PI)+3*Math.PI)%(2*Math.PI)-Math.PI);if(dd>r.jump)r.jump=dd}pa=v}else if(pa!==null)seenNull=true}
 r.last=LK.last;return r}
t('vízszintesből lefelé (jobbra és balra menetből): nincs szabadesés a lépcsős íven, nincs megszakítás, a gép a pályán marad, a forduló végigér és mar',()=>{
 for(const a of['R','L']){const r=hturn(a,'D',150),tag=a+'>D';eq(r.errs.length,0,tag+' hibák');eq(r.falls,0,tag+': nincs szabadesés (a járat alsó fele nem üres tér a gép alatt)');eq(r.used,1,tag+': a lemezkar dolgozott');
  eq(JSON.stringify(r.ab),'[]',tag+': nincs megszakítás (sem pályaelhagyás, sem beragadás)');ok(r.maxOff<=.05,tag+': a pályán marad '+r.maxOff);ok(!r.A.pl&&!r.LK.on,tag+': végigért');ok(r.last.depth>.6,tag+': dörzsölt '+r.last.depth)}});
t('tájolás: a kanyar elejétől a farok kiéréséig egyetlen forrás (a húr), szakadás nélkül; lépésenként kis szögváltozás; utána null (a szokásos tájolás)',()=>{
 const r=hturn('R','D',150);ok(r.n>100,'pózok '+r.n);eq(r.gaps,0,'nincs ki-be kapcsolás (a régi orr-irány és a húr nem váltakozik)');ok(r.jump<.2,'legnagyobb szögugrás egy képkockán (60× gyorsítás) '+r.jump.toFixed(3));eq(r.LK.pose(),null,'a forduló után null');
 const g=boot(),LK=g.sb.LK;eq(LK.pose(),null,'forduló nélkül null');const ix=rd('index.html');ok(/if\(_lk\)\{\/\* v8\.43[^*]*\*\/if\(yaw!==yawT&&/.test(ix)&&ix.includes('const fY=Math.cos(yaw)>=0?1:-1;let tA=fY===faceT?angT:angT+Math.PI;'),'a húr szöge simítás nélkül (nincs túllendülés)')});
t('NET.arcHeld: íves terv mellett a lefelé lépés nem indít szabadesést; terv nélkül igen; barlangban (CAV.edge) a régi szabály',()=>{
 const g=boot(),S=g.T.S,N=g.sb.NET,A=g.sb.ARC;g.engineOn();S.tn=[[0,0,0,100],[0,100,30,100]];S.tr=[['D',100],['R',30]];S.x=30;S.depth=100;S.st='D';
 A.pl={legs:[['D',.5]],i:0,rem:.5,tgt:'D',cur:'R'};eq(N.arcHeld(),true);N.physics(1/60);eq(N.falling,false,'íven nem zuhan');
 const ce=g.sb.CAV.edge;g.sb.CAV.edge=()=>true;eq(N.arcHeld(),false,'barlangban a régi szabály');g.sb.CAV.edge=ce;
 A.pl=null;eq(N.arcHeld(),false);N.physics(1/60);eq(N.falling,true,'terv nélkül a nyitott alj szabadesés (változatlan)')});
t('marás holtpont nélkül: ha a behúzott lemez síkja kőzetzugba ér, a lánc fogmélységig (CUT_TOL_M) helyben mar; szabad térben a kinyúlás változatlan',()=>{
 const st=LKP.mk(),Hw=D.HALF_W_M,env={D,sd:1,rec:-1,free:(x,y)=>y<Hw-.15};st.o[0]=0;st.o[1]=0;st.o[4]=1;st.o[5]=0;st.eIn=.05;st.lastS=NaN;LKP.plates(st,env,0);near(st.eIn,.05,1e-12,'fogmélységen belül megmarad');
 st.eIn=.4;st.lastS=NaN;LKP.plates(st,env,0);near(st.eIn,D.CUT_TOL_M,1e-12,'legfeljebb fogmélység');const e2={D,sd:1,rec:-1,free:()=>true};st.eIn=.3;st.lastS=NaN;LKP.plates(st,e2,0);near(st.eIn,.3,1e-12,'szabad térben változatlan');
 st.eIn=0;st.lastS=NaN;LKP.plates(st,env,0);eq(st.eIn,0,'0-ás bemenet: 0')});
t('penge-rajz (referenciakép): lekerekített penge, két forgó lánckerék, szegecsek, fogak a külső élen; maráskor izzó él; nincs NaN, noGC',()=>{
 const g=boot(),LK=g.sb.LK,DD=g.sb.LKDATA;let arcs=0,fills=0,bad=0;const cols=new Set();const x={set fillStyle(v){cols.add(v)},get fillStyle(){return''},set strokeStyle(v){cols.add(v)},get strokeStyle(){return''},lineWidth:1,beginPath(){},closePath(){},stroke(){},fill(){fills++},
  moveTo(a,b){if(!isFinite(a)||!isFinite(b))bad++},lineTo(a,b){if(!isFinite(a)||!isFinite(b))bad++},arc(a,b,r){arcs++;if(!isFinite(a)||!isFinite(r))bad++}};
 LK.plate({x,lw:(a,b)=>[a*8,b*8],K:8},1,.3,0,true);ok(arcs>=2+3+3,'lánckerekek, hengertövek (v7.27: a pajzs 3 hengere), szegecsek: '+arcs);ok(fills>20,'fogak (v7.27: a rövidebb pajzson kevesebb) '+fills);ok(cols.has('#ffb347')&&cols.has('rgba(255,120,30,.35)'),'maráskor izzó fogak és él');eq(bad,0,'véges koordináták');
 for(const k of['BAR_W_M','CYL_IN_M','END_N','RIVET_M','TOOTH_M','TOOTH_H_M','FC_HYS'])ok(DD[k]>0,k);noGC(body(LK.plate),'LK.plate');noGC(body(LK.pose),'LK.pose')});
t('arc (tükrözés) hiszterézissel: közel függőleges húrnál a korábbi arc marad; határozott vízszintes összetevőnél vált',()=>{
 const g=boot(),LK=g.sb.LK,DD=g.sb.LKDATA,S=g.T.S;S.depth=100;S.x=0;const n=g.sb.PDLG.build(LK.P,LK.Lc,0,80,[['D',20],['L',20]],0);LK.env.n=n;LK.env.sAE=1e9;LK.gx=true;LK.fcL=1;
 S.x=0;S.depth=99;let z=LK.pose();eq(z&&z.fc,1,'függőleges: a korábbi arc');near(z.ang,Math.PI/2,1e-9);S.x=-15;S.depth=100;z=LK.pose();eq(z&&z.fc,-1,'balra húr: vált');ok(isFinite(z.ang))});
};
