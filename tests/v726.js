'use strict';
/* v7.26 – multifunkciós lemezkar, 2. lépés: tiszta fizika (core/physics/blade.js, core/terrain/cutprof.js, data/blade.js) – docs/TERV_v726_lemezkar.md.
   A tesztek valódi körív-pályán futtatják a fordulót (a fix lépés 1/60 s), böngésző nélkül. */
module.exports=({group,t,eq,near,ok})=>{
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
 ok(Object.isFrozen(D)&&Object.isFrozen(D.LV));eq(D.LV.length,6);eq(D.LV[0][4],0);for(const l of D.LV){ok(typeof l[0]==='string'&&typeof l[1]==='string'&&/lemezkar/.test(l[0])&&/plate arm/.test(l[1]));ok(l[2]>0&&l[3]>0)}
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
  for(let k=0;k<R.length&&!hit;k+=5){const dx=x-R[k],dy=y-R[k+1],hx=R[k+2],hy=R[k+3],a=dx*hx+dy*hy,b=dx*(-hy*sd)+dy*(hx*sd);if(a>=-D.L_M-1e-6&&a<=1e-6&&b>=D.HALF_W_M-D.PLATE_T_M-1e-6&&b<=D.HALF_W_M+R[k+4]+1e-6)hit=true}if(!hit)bad++}
 ok(chk>300,'mintázott cellák '+chk);eq(bad,0,'rögzített lemezhelyzeten kívüli cella');
 CUTP.reset();const j=CUTP.add(-5,-5,5,5,0);eq(CUTP.carve(j,0,0,0,1,1,-D.L_M,0,D.HALF_W_M,D.HALF_W_M),0,'0 kinyúlás');eq(CUTP.count(j),0);
 const z=run(9,1,{v:0,tmax:5});eq(z.cells,0,'marási teljesítmény nélkül nincs marás');ok(!z.done&&Number.isFinite(z.st.eIn)&&z.st.eIn===0)});
t('sebesség: puha kőzetben (5 MPa, 0. szint) az R9 ~1,6× az egyenes idejének (1,4–1,8); keményebben lassabb, a határ 10× fölött is véges időben végigér',()=>{
 const a=run(9,1,{sig:5}),b=run(9,1,{sig:120}),c=run(9,1,{sig:600,tmax:3000});ok(a.ratio>=1.4&&a.ratio<=1.8,'puha: '+a.ratio.toFixed(2));ok(b.t>a.t*1.15,'kemény: '+b.t.toFixed(1)+' > '+a.t.toFixed(1));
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
};
