'use strict';
/* v7.27 – csuklós gép hibrid dörzspajzzsal, 1. lépés: tiszta fizika (core/physics/joint.js, data/joint.js) – docs/TERV_v727_csuklo.md.
   Valódi körív-pályán, böngésző nélkül: póz, csuklószög, belógás, szabad tér, dörzsölési sebesség, kopás, kitolás, egyenesedés. */
module.exports=({group,t,eq,near,ok,boot})=>{
const R_=__dirname+'/../';
const noGC=(b,w)=>{b=b.replace(/\/\*[\s\S]*?\*\//g,'').replace(/\/\/[^\n]*/g,'');const m=b.match(/=>|\bnew\b|\[\]|\{\s*\}|`|\bfunction\b|\.map\(|\.filter\(|\.forEach\(|\.slice\(|\.concat\(/);ok(!m,w+': nincs allokáció ('+(m&&m[0])+')')};
const body=f=>{const s=f.toString();return s.slice(s.indexOf('{'))};
const g0=globalThis;require(R_+'data/joint.js');require(R_+'core/physics/paddle.js');const ART=require(R_+'core/physics/joint.js');const D=g0.ARTDATA,PG=g0.PDLG;
// lefelé indul (0, 1), R sugarú negyedív jobbra (+x), ext m nekifutás és kifutás
function path(R,ext){ext=ext||30;const P=[[0,-ext],[0,0]];for(let i=1;i<=128;i++){const a=i/128*Math.PI/2;P.push([R-R*Math.cos(a),R*Math.sin(a)])}P.push([R+ext,R]);
 const n=P.length,PP=new Float64Array(n*2),Lc=new Float64Array(n);P.forEach((p,i)=>{PP[i*2]=p[0];PP[i*2+1]=p[1]});for(let i=1;i<n;i++)Lc[i]=Lc[i-1]+Math.hypot(PP[i*2]-PP[i*2-2],PP[i*2+1]-PP[i*2-1]);return{P:PP,Lc,n,s0:ext,arc:Math.PI/2*R}}
const dpath=(p,x,y)=>{let d=Infinity;for(let i=0;i+1<p.n;i++)d=Math.min(d,PG.dseg(p.P[i*2],p.P[i*2+1],p.P[i*2+2],p.P[i*2+3],x,y));return d};
// szabad tér: a pálya körüli ±HW sáv (+ extra a kanyar belső oldalán, ha in > 0)
const tun=(p,R,inX)=>(x,y)=>{if(dpath(p,x,y)<=D.HW_M)return true;if(inX>0&&x>-D.HW_M-inX&&y>-1&&y<R+D.HW_M+1){const r=Math.hypot(x-R,y);return r>=R-D.HW_M-inX&&r<=R+D.HW_M&&x<=R+.5&&y>=-.5}return false};
group('Z144) v7.27-1 csuklós gép – tiszta fizika: póz, csuklószög, belógás, dörzspajzs, sebesség, kopás');
t('póz R9-en: az orr, a csukló és a farok a pályán; a részek hossza LF, LR; egyenesben 0 csuklószög, teljesen az ívben ≈ 47,5°',()=>{
 const p=path(9),o=new Float64Array(12),tmp=new Float64Array(4);ART.pose(p.P,p.Lc,p.n,p.s0-1,D,o,tmp);near(o[10],0,1e-6,'egyenes');eq(ART.side(o),0);
 const sm=p.s0+p.arc;ART.pose(p.P,p.Lc,p.n,sm,D,o,tmp);near(Math.hypot(o[0]-o[2],o[1]-o[3]),D.LF_M,1e-6,'LF');near(Math.hypot(o[2]-o[4],o[3]-o[5]),D.LR_M,1e-6,'LR');
 ok(dpath(p,o[0],o[1])<1e-6&&dpath(p,o[2],o[3])<1e-3&&dpath(p,o[4],o[5])<1e-3,'a pályán');const want=Math.asin(D.LF_M/18)+Math.asin(D.LR_M/18);near(Math.abs(o[10]),want,.01,'csuklószög '+(Math.abs(o[10])*180/Math.PI).toFixed(1)+'°');
 eq(ART.side(o),-1,'jobbra kanyarodva a belső oldal a −x felé (a bal normál ellentéte)');ok(Math.abs(o[10])<=D.JOINT_MAX_RAD,'a határon belül')});
t('folytonosság: az orr 0,05 m-es lépéseire a csuklószög és a csukló helye kicsit változik (nincs ugrás); a farok kiérése után 0',()=>{
 const p=path(9),o=new Float64Array(12),tmp=new Float64Array(4);let pa=null,px=null,py=null,mj=0,mp=0;for(let s=p.s0-5;s<p.s0+p.arc+20;s+=.05){ART.pose(p.P,p.Lc,p.n,s,D,o,tmp);if(pa!==null){mj=Math.max(mj,Math.abs(o[10]-pa));mp=Math.max(mp,Math.hypot(o[2]-px,o[3]-py))}pa=o[10];px=o[2];py=o[3]}
 ok(mj<.02,'csuklószög-lépés '+mj.toFixed(4));ok(mp<.08,'csukló-lépés '+mp.toFixed(4));ART.pose(p.P,p.Lc,p.n,p.s0+p.arc+D.LF_M+D.LR_M+1,D,o,tmp);near(o[10],0,1e-6,'kiérve egyenes')});
t('belógás (terv 2.): f(7) = 0,71 m, f(7,5) = 0,82 m R9-en; a csak-járat szabad térben a test nem fér el, a pajzs sávjával igen',()=>{
 near(ART.sag(9,7),.708,.002);near(ART.sag(9,7.5),.818,.002);eq(ART.sag(0,7),0);eq(ART.sag(9,0),0);eq(ART.sag(2,7),2,'a sugárnál hosszabb húr: korlátos');
 const p=path(9),o=new Float64Array(12),tmp=new Float64Array(4),Q=new Float64Array(80);ART.pose(p.P,p.Lc,p.n,p.s0+p.arc,D,o,tmp);
 eq(ART.bodyOK({D,free:tun(p,9,0)},o,Q),false,'csak a 4,4 m-es járat: a belső oldal belóg');eq(ART.bodyOK({D,free:tun(p,9,.9)},o,Q),true,'0,9 m lehordva: elfér');
 // a külső sarkok a külső falon belül (11,0 < 11,2 m)
 for(const [x,y] of [[o[2],o[3]]]){ok(Math.hypot(x-9,y)<=9+1e-3)}});
t('dörzspajzs: behúzva a furaton belül, teljes kitolással a lap .59 m-rel a test élén túl; a lehordandó vastagság kanyarban > 0, egyenesben és szabad térben 0',()=>{
 const p=path(9),o=new Float64Array(12),tmp=new Float64Array(4),Q=new Float64Array(8);ART.pose(p.P,p.Lc,p.n,p.s0+p.arc,D,o,tmp);const sd=ART.side(o);
 ART.band(o,sd,0,D,Q);const r0=Math.hypot(Q[2]-9,Q[3]);ok(r0>9-D.HW_M,'behúzva a furaton belül '+r0.toFixed(2));near(D.HALF_W_M-D.SH_IN_M+D.SH_OUT_M-D.HALF_W_M,.27,1e-9,'kitolva a test élén túl: .27 + vastagság');
 const hIn=ART.depth({D,free:tun(p,9,0)},o,sd,D.SH_OUT_M,D);ok(hIn>.1&&hIn<=D.SH_OUT_M+.05,'kanyarban álló kőzet a pajzs előtt '+hIn.toFixed(2));eq(ART.depth({D,free:()=>true},o,sd,D.SH_OUT_M,D),0,'szabad tér');
 eq(ART.depth({D,free:tun(p,9,0)},o,0,D.SH_OUT_M,D),0,'egyenes (sd 0)');ART.pose(p.P,p.Lc,p.n,p.s0-2,D,o,tmp);eq(ART.depth({D,free:tun(p,9,0)},o,1,0,D),0,'behúzva, egyenes járatban: nincs dörzsölés')});
t('sebesség: v ≤ A/h, A = GRIND_K·v·k; normál, 0-ás bemenet, szélsőséges kőzet, kopott pajzs; mindig véges',()=>{
 near(ART.speed(D,1,.3,100,200,0),D.GRIND_K_M*.5/.3,1e-9,'σ = 2·lim: k = .5');eq(ART.speed(D,1,0,100,200,0),1,'h = 0: nincs korlát');eq(ART.speed(D,0,.3,100,200,0),0,'0 sebesség');eq(ART.speed(D,NaN,.3,100,200,0),0);
 near(ART.speed(D,1,10,100,1e9,0),D.V_MIN_M_S,1e-12,'végtelenül kemény: V_MIN, nem áll meg');near(ART.speed(D,1,.3,100,NaN,0),D.GRIND_K_M/.3,1e-9,'NaN σ: k = 1, de az A/h korlát marad');
 ok(ART.speed(D,1,.3,100,200,1)<ART.speed(D,1,.3,100,200,0),'kopott pajzs lassabb');near(ART.rate(D,1,100,200,1)/ART.rate(D,1,100,200,0),1-D.WEAR_SLOW,1e-9);ok(ART.speed(D,1,.3,100,200,1)>=D.V_MIN_M_S);
 for(const a of[[1e9,1e3,1e-9,1e9,5],[-1,-1,-1,-1,-1],[Infinity,.5,Infinity,0,NaN]])ok(Number.isFinite(ART.speed(D,a[0],a[1],a[2],a[3],a[4])),'véges '+a)});
t('kopás (döntés B): arányos a lehordott területtel és σ-val; 0 / NaN bemenet 0; kitolás és egyenesedés túllendülés nélkül',()=>{
 near(ART.wear(D,.4,.25,200),D.WEAR_K*.1*2,1e-12);eq(ART.wear(D,0,.25,200),0);eq(ART.wear(D,.4,0,200),0);eq(ART.wear(D,NaN,.25,200),0);ok(Number.isFinite(ART.wear(D,1,1,Infinity)),'végtelen σ: korlátos');
 let e=0;for(let i=0;i<200;i++)e=ART.ext(D,e,true,1/60);near(e,D.SH_OUT_M,1e-12,'kitolva');ok(ART.ext(D,e,true,1/60)<=D.SH_OUT_M);eq(ART.ext(D,.3,true,0),.3,'dt = 0');
 for(let i=0;i<200;i++)e=ART.ext(D,e,false,1/60);eq(e,0,'behúzva');eq(ART.ext(D,NaN,false,1/60),0);
 let a=.8,last=a;for(let i=0;i<120;i++){a=ART.relax(D,a,1/60);ok(Math.abs(a)<=Math.abs(last)&&Math.sign(a)*Math.sign(last)>=0,'monoton, nincs átlendülés');last=a}eq(a,0,'egyenes ~0,9 s alatt');eq(ART.relax(D,-.5,0),-.5);eq(ART.relax(D,NaN,1),0)});
t('szélsőértékek és noGC: rövid pálya, NaN ívhossz, 6371 km-es mélység; a forró függvények nem foglalnak',()=>{
 const o=new Float64Array(12),tmp=new Float64Array(4);ART.pose(new Float64Array(2),new Float64Array(1),1,5,D,o,tmp);for(let i=0;i<12;i++)ok(Number.isFinite(o[i]));
 const p=path(9);ART.pose(p.P,p.Lc,p.n,NaN,D,o,tmp);for(let i=0;i<12;i++)ok(Number.isFinite(o[i]));
 const P=new Float64Array([0,6371e3-40,0,6371e3]),Lc=new Float64Array([0,40]);ART.pose(P,Lc,2,40,D,o,tmp);near(o[1],6371e3,1e-6);near(o[5],6371e3-14.5,1e-6);
 ok(D.JOINT_MAX_RAD>Math.asin(D.LF_M/(2*D.R_MIN_M))+Math.asin(D.LR_M/(2*D.R_MIN_M)),'R_MIN-en belefér a csuklószög');ok(Object.isFrozen(D));
 for(const f of['pose','body','bodyOK','band','depth','speed','rate','wear','ext','relax','side','clear'])noGC(body(ART[f]),'ART.'+f)});
};
