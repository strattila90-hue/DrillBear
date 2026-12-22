'use strict';
/* v7.12: képzeletbeli rácsháló és rácsos irányítás – data/grid.js, core/terrain/grid.js (csomópontok, rétegsorok, ívtervező),
   js/arc.js rács-ága (fél-U, szűk ív, teljes U), js/gridnav.js (koppintásos célzás, automatikus vezetés, helybenfordulás), noGC. */
module.exports=({group,t,eq,near,ok,boot})=>{
const fs=require('fs'),rd=f=>fs.readFileSync(__dirname+'/../'+f,'utf8');
group('Z88) v7.12: rácsháló – igazítás, fél-U / szűk ív / teljes U ívszámítás, koppintásos célzás, helybenfordulás, noGC');
const noGC=(b,w)=>{b=b.replace(/\/\*[\s\S]*?\*\//g,'').replace(/\/\/[^\n]*/g,'').replace(/catch\(\w*\)\{\}/g,'');const m=b.match(/=>|\bnew\b|\[\]|\{\s*\}|`|\bfunction\b|\+\s*'|'\s*\+|\.map\(|\.filter\(|\.forEach\(|\.slice\(|\.concat\(|\.push\(/);ok(!m,w+': foglalás ('+(m&&m[0])+')')};
const C=4.5,onNode=(v,w)=>near(Math.round(v/C)*C,v,.03,w+' csomóponton: '+v);
const G=()=>boot().sb.GRID;
// föld alatti helyzet (kész függőleges járat), rácsos irányítás be
const ug=(o)=>{const g=boot(),T=g.T,S=T.S;g.engineOn();S.depth=(o&&o.d)||63;S.x=0;S.tn=[[0,0,0,S.depth]];S.tr=[['D',S.depth]];S.st='idle';S.fuel=900;S.set.sc=60;S.cg={};S.en=1;S.ahd='D';S.set.grid=1;S.set.arc=0;g.sb.on('step',()=>{S.cg={}});/* a raktér ne teljen meg (az út a lényeg) */return g};
const until=(g,c,n)=>{let i=0;for(;i<n&&!c();i++)g.frames(1,30);return i};
/* v7.25.2: kanyarban a gép lassabb (PDLDATA.TURN_K), az ív egy képkocka közben is véget érhet – a végpontot abban a fix lépésben rögzítjük, amelyben a feltétel teljesül */
const untilAt=(g,c,n,S)=>{const r={x:NaN,d:NaN,st:'',n:0};let got=0;g.sb.on('step',()=>{if(!got&&c()){got=1;r.x=S.x;r.d=S.depth;r.st=S.st}});r.n=until(g,c,n);return r};

t('adat: GRIDDATA befagyasztott, a sugarak a cellához igazodnak (v7.27: szűk = fél-U = teljes U = 2 cella)',()=>{
 const g=boot(),D=g.sb.GRIDDATA;ok(Object.isFrozen(D));eq(D.CELL_M,C);eq(D.R_TIGHT_M,2*C,'v7.27 döntés A: állóhelyből is R9');eq(D.R_HALF_M,2*C);eq(D.R_U_M,2*C);
 const R=g.sb.GRID;eq(R.R(R.T_TIGHT),2*C);eq(R.R(R.T_HALF),2*C);eq(R.R(R.T_FULL),2*C)});

t('igazítás: snap, next, appr, ci; az akna (x = 0) és a felszín (d = 0) rácsvonal; NaN / Infinity helyett véges érték',()=>{
 const R=G();eq(R.snap(5),4.5);eq(R.snap(-2.3),-4.5);eq(R.snap(0),0);eq(R.ci(9.1),2);eq(R.ci(-9),-2);
 eq(R.next(4.5,1),4.5);eq(R.next(4.55,1),9);eq(R.next(4.5,-1),4.5);eq(R.next(4.45,-1),0);eq(R.next(4.505,1),4.5,'tűrésen belül');
 near(R.appr(5,60,'R'),4,1e-9);near(R.appr(5,60,'L'),.5,1e-9);near(R.appr(0,60.2,'D'),2.8,1e-9);near(R.appr(0,60.2,'U'),1.7,1e-9,'58,5-ig');eq(R.appr(0,63,'D'),0,'csomóponton: 0');eq(R.appr(1,1,'x'),0);
 for(const v of[NaN,Infinity,-Infinity,undefined]){ok(Number.isFinite(R.snap(v)));ok(Number.isFinite(R.next(v,1)));ok(Number.isFinite(R.appr(v,v,'R')))}});

t('rétegek: a 0–10-es rétegek cellasorai – a réteg első sora a réteg felső határa alatt, előtte a korábbi rétegben; layerAt egyezik a LY táblával',()=>{
 const g=boot(),R=g.sb.GRID,LY=g.T.LY;const n=R.lay();eq(n,LY.length);ok(n>=11);
 for(let i=0;i<n;i++){const r=R.lrow(i);ok(r*C>=LY[i][1]-1e-9,LY[i][0]+' első sora a rétegben');ok((r-1)*C<LY[i][1]+1e-9,LY[i][0]+' – egy sorral feljebb már nem');
  const mid=(LY[i][1]+LY[i][2])/2;eq(R.layerAt(mid),i)}
 eq(R.layerAt(-1),-1);eq(R.layerAt(NaN),-1);eq(R.lrow(-1),-1);eq(R.lrow(99),-1);eq(R.row(9.2),2);eq(R.row(-5),0)});

t('ásványzsebek: a zsebek közepe rácscsomópont (x és mélység), így szakaszos fúrással pontosan elérhető',()=>{
 const g=boot(),PK=g.sb.PK,SG=PK.SG;let n=0;for(let i=-20;i<20;i++)for(let j=0;j<40;j++){if(!PK.cell(i,j,5))continue;n++;onNode(SG[0],'x');onNode(SG[1],'d')}ok(n>50,'zsebek: '+n)});

t('ívtervező: egyenes, hátra, fél-U (menet közben), szűk ív (állóhelyből / közelről megállva), túlnyúló ív; az elérhető cél mindig csomópont',()=>{
 const R=G(),P={};
 R.plan(P,0,90,'D',true,0,117);eq(P.type,R.T_STRAIGHT);eq(P.s1,27);eq(P.ex,0);eq(P.ed,117);
 R.plan(P,0,90,'D',true,0,72);eq(P.type,R.T_BACK);eq(P.d1,'U');eq(P.s1,18);eq(P.stop,1);
 R.plan(P,0,90,'D',true,27,117);eq(P.type,R.T_HALF);eq(P.d1,'D');eq(P.d2,'R');eq(P.R,9);eq(P.s1,18);eq(P.s2,18);eq(P.ex,27);eq(P.ed,117);eq(P.stop,0);
 R.plan(P,0,90,'D',false,9,99);eq(P.type,R.T_TIGHT,'állóhelyből közel: R9-es ív (v7.27, döntés A)');eq(P.R,9);eq(P.s1,0);eq(P.s2,0);eq(P.ex,9);eq(P.ed,99);eq(P.stop,0);
 R.plan(P,0,90,'D',false,-27,117);eq(P.type,R.T_HALF,'állóhelyből messze: fél-U');eq(P.d2,'L');
 R.plan(P,0,90,'D',true,9,94.5);eq(P.type,R.T_HALF,'menet közben közelről: R9-es fél-U (v7.27: nincs 4,5 m-es ív)');eq(P.R,9);eq(P.ex,9);eq(P.ed,99,'az elérhető csomópont');
 R.plan(P,0,90,'D',true,9,90);eq(P.type,R.T_HALF,'a cél oldalt: túlnyúló fél-U');eq(P.s1,0);eq(P.s2,0);eq(P.ex,9);eq(P.ed,99);
 R.plan(P,0,90,'R',true,4.5,94.5);eq(P.type,R.T_HALF);eq(P.R,9);eq(P.ex,9);eq(P.ed,99);
 R.plan(P,0,90,'D',true,0.4,90.3);eq(P.type,R.T_NONE,'a gép csomópontja: nincs terv');
 R.plan(P,0,90,'',false,-18,90);eq(P.type,R.T_STRAIGHT,'irány nélkül a cél felé');eq(P.d1,'L');
 R.plan(P,0,4.5,'U',true,9,-9);ok(P.ed>=0,'a felszín fölé nem tervez');
 for(let k=0;k<400;k++){const x=(k%9)*4.5-18,d=27+((k*7)%11)*4.5,tx=x+((k*5)%13-6)*4.5,td=d+((k*3)%11-5)*4.5,cur='LRUD'[k%4],mv=k%3>0;R.plan(P,x,d,cur,mv,tx,td);
  if(P.type===R.T_NONE)continue;onNode(P.ex,'ex '+k);onNode(P.ed,'ed '+k);for(const v of[P.s1,P.s2,P.R])ok(Number.isFinite(v)&&v>=0)}
 R.plan(P,NaN,Infinity,'D',true,NaN,NaN);for(const k of['s1','s2','R','ex','ed'])ok(Number.isFinite(P[k]),k)});

t('előnézeti ív: path / qarc / upath végpontjai; a fél-U ív sima negyedkör (minden pont R-re a középponttól); a teljes U 2R-rel arrébb ér vissza',()=>{
 const R=G(),P={},B=new Float32Array(144);
 R.plan(P,0,90,'D',true,27,117);const n=R.path(B,P);ok(n>=14&&n<=72,'pontok: '+n);near(B[0],0,1e-6);near(B[1],90,1e-6);near(B[(n-1)*2],27,1e-4);near(B[(n-1)*2+1],117,1e-4);
 // a negyedív középpontja: (R, 108) – a 2. ponttól a 2+N. pontig R távolságra
 for(let i=1;i<=13;i++)near(Math.hypot(B[i*2]-9,B[i*2+1]-108),9,1e-3,'ívpont '+i);
 R.plan(P,0,90,'D',true,0,117);eq(R.path(B,P),2);
 eq(R.qarc(B,0,10,20,'R','D',4.5,12),12);near(B[22],14.5,1e-5);near(B[23],24.5,1e-5);
 const m=R.upath(B,10,50,'R','D',9);eq(m,25);near(B[(m-1)*2],10,1e-4);near(B[(m-1)*2+1],68,1e-4);
 let maxX=-1e9;for(let i=0;i<m;i++)maxX=Math.max(maxX,B[i*2]);near(maxX,19,1e-4,'a teljes U legtávolabbi pontja R');
 eq(R.upath(B,0,0,'x','D',9),0);eq(R.path(B,{type:0}),0);eq(R.path(new Float32Array(2),P),0,'kicsi puffer');
 eq(R.uside('R',30),'D');eq(R.uside('L',-30),'D');eq(R.uside('D',30),'L');eq(R.uside('U',-30),'R')});

t('ARC rács-ág: menet közben merőlegesen fél-U (R = 9) a következő csomópontig nekifutva, állóhelyből is R = 9 (v7.27, döntés A); az ív vége csomópont',()=>{
 let g=ug({d:61}),T=g.T,S=T.S,A=g.sb.ARC;T.go('D');ok(S.st==='D');T.go('R');ok(!!A.pl,'terv');eq(A.pl.R,9);eq(A.pl.a1,1,'nekifutás');eq(A.pl.legs[0][0],'D');near(A.pl.legs[0][1],2,1e-9,'61 -> 63');
 const e=untilAt(g,()=>!A.pl,6000,S);ok(e.n<6000,'az ív lefutott');eq(e.st,'R');onNode(e.x,'x');onNode(e.d,'d');near(e.x,9,.05);near(e.d,72,.05);
 g=ug();T=g.T;S=T.S;A=g.sb.ARC;T.go('L');ok(!!A.pl);eq(A.pl.R,9,'állóhelyből R9');eq(A.pl.a1,0);const e2=untilAt(g,()=>!A.pl,6000,S);eq(e2.st,'L');near(e2.x,-9,.05);near(e2.d,72,.05)});

t('ARC rács-ág: menet közben visszafordulás teljes U (két negyedív, R = 9), függőlegesen a bázis felé; felszínről lefelé egyenes indulás; kikapcsolva a régi viselkedés',()=>{
 let g=ug({d:90}),T=g.T,S=T.S,A=g.sb.ARC;S.x=27;S.tn=[[27,0,27,90]];T.go('D');T.go('U');ok(!!A.pl);eq(A.pl.next,'U');eq(A.pl.tgt,'L','a bázis (x = 0) felé');eq(A.pl.R,9);
 let endD=null;const af=A.after;A.after=d=>{const had=!!A.pl;af(d);if(had&&!A.pl&&endD===null)endD=S.depth};/* v7.26.2: az ív végpontja (utána a gép ugyanabban a képkockában tovább haladhat) */
 until(g,()=>!A.pl,9000);eq(S.st,'U');near(S.x,9,.05,'2R-rel arrébb');onNode(endD,'d');
 g=boot();T=g.T;S=T.S;A=g.sb.ARC;g.engineOn();S.depth=0;S.x=-5;S.tr=[];S.fuel=900;S.set.grid=1;S.st='idle';T.go('R');g.frames(20,30);T.go('idle');T.go('D');ok(!A.pl,'felszínről egyenesen le');
 g=ug();T=g.T;S=T.S;A=g.sb.ARC;S.set.grid=0;S.set.arc=0;T.go('L');ok(!A.pl,'rács ki, ív ki: régi viselkedés')});

t('koppintásos célzás: a gép a célcsomópontig magától eljut (egyenes – ív – egyenes); a kézi nyíl azonnal átveszi; távoli koppintás elutasítva',()=>{
 let g=ug(),T=g.T,S=T.S,N=g.sb.GRN;g.frames(3,30);ok(N.target(18,81),'cél elfogadva');eq(N.act,1);ok(N.nB>2,'előnézeti ív');
 const n=until(g,()=>!N.act,12000);ok(n<12000,'megérkezett');eq(S.st,'idle');near(S.x,18,.06);near(S.depth,81,.06);
 g=ug();T=g.T;S=T.S;N=g.sb.GRN;g.frames(3,30);N.target(0,99);eq(N.P.type,g.sb.GRID.T_STRAIGHT);until(g,()=>!N.act,8000);near(S.depth,99,.05,'egyenesen pontosan a célig');eq(S.st,'idle');
 g=ug();T=g.T;S=T.S;N=g.sb.GRN;g.frames(3,30);N.target(18,90);g.frames(20,30);ok(N.act);T.go('L');eq(N.act,0,'a kézi nyíl átvette');
 g=ug();T=g.T;S=T.S;N=g.sb.GRN;g.frames(3,30);const v=N.v;ok(v[4]>0,'nézet tárolva');const px=(v[0]+(S.x+200-v[2])*v[4])*v[5],py=(v[1]+(S.depth-v[3])*v[4])*v[5];eq(N.tap(px,py),4,'túl messze');eq(N.act,0);
 const qx=(v[0]+(S.x+9-v[2])*v[4])*v[5],qy=(v[1]+(S.depth+9-v[3])*v[4])*v[5];N.tap(qx,qy);eq(N.act,1);near(N.P.ex,9,1e-6);near(N.P.ed,72,1e-6);
 g=boot();N=g.sb.GRN;g.T.S.depth=0;eq(N.tap(10,10),2,'a felszínen nincs célzás');g.T.S.set.grid=0;eq(N.tap(10,10),1)});

t('pontos megállás: cap/after a hátralévő szakaszra korlátoz; az ív alatt az ARC korlátoz',()=>{
 const g=ug(),S=g.T.S,N=g.sb.GRN,A=g.sb.ARC;N.act=1;N.stage=1;N.P.d1='D';N.rem=2;S.st='D';eq(N.cap(5),2);eq(A.cap(5),2,'ARC.cap -> GRN.cap ív nélkül');N.after(1.5);near(N.rem,.5,1e-12);
 S.st='R';eq(N.cap(5),5,'más irányban nem korlátoz');N.cancel();eq(N.cap(5),5);eq(N.act,0)});

t('helybenfordulás: a tájolás PIVOT_S alatt simán (gyorsulva–lassulva) éri el a célt; a lánctalpszemek fázisa közben halad, irány szerint előjelesen',()=>{
 const g=boot(),N=g.sb.GRN,D=g.sb.GRIDDATA,dt=1/60;N.piv=0;N.tp=0;let y=0;const ys=[];const steps=Math.ceil(D.PIVOT_S/dt)+2;
 for(let i=0;i<steps;i++){y=N.yaw(y,Math.PI,dt);ys.push(y)}near(y,Math.PI,1e-9);eq(N.piv,0);ok(N.tp>0,'talpfázis: '+N.tp);
 for(let i=1;i<ys.length;i++)ok(ys[i]>=ys[i-1]-1e-12,'monoton');const q=Math.round(steps*.25),h=Math.round(steps*.5);
 ok(ys[1]-ys[0]<ys[h]-ys[h-1],'lassan indul');ok(ys[steps-3]-ys[steps-4]<ys[h]-ys[h-1],'lassan áll meg');ok(ys[q]>0&&ys[q]<Math.PI/2);
 const tp0=N.tp;N.piv=0;for(let i=0;i<steps;i++)y=N.yaw(y,0,dt);near(y,0,1e-9);ok(N.tp<tp0,'visszafelé fordulva a fázis visszafelé fut');
 N.piv=0;eq(N.yaw(1,1.01,dt),1.01,'apró eltérés: azonnal');ok(Number.isFinite(N.yaw(0,1,NaN)));
 const T3=rd('js/turn3d.js');ok(/o\.tp/.test(T3)&&/s\*tp/.test(T3),'turn3d: ellentétes talpszemek')});

t('noGC: a rács és a vezérlés képkockánkénti függvényei nem foglalnak; rajz és por a játékban hiba nélkül',()=>{
 const g=ug(),R=g.sb.GRID,N=g.sb.GRN;for(const f of['plan','qarc','path','upath','snap','next','appr','ci','row','layerAt','lrow','uside','R'])noGC(R[f].toString(),'GRID.'+f);
 for(const f of['sync','cap','after','yaw','draw','frame','mv','takeR','cancel'])noGC(N[f].toString(),'GRN.'+f);
 g.T.S.set.gridv=1;N.target(18,81);const e=g.frames(40,30);eq(e,[]);N.piv=1;N.pf=0;N.pt=3;const e2=g.frames(10,30);eq(e2,[])});

t('bekötés: index.html és sw.js listák, beállítások (alapból be / rácsháló alapból ki), angol szövegek',()=>{
 const H=require('./css').page(),SW=rd('sw.js'),EN=rd('lang/en.js');
 for(const f of['data/grid.js','core/terrain/grid.js','js/gridnav.js']){ok(H.includes('<script src="'+f+'"'),f+' index.html');ok(SW.includes("'"+f+"'"),f+' sw.js')}
 ok(H.indexOf('data/grid.js')<H.indexOf('core/terrain/grid.js')&&H.indexOf('core/terrain/grid.js')<H.indexOf('core/terrain/pockets.js'),'sorrend');ok(H.indexOf('js/arc.js')<H.indexOf('js/gridnav.js'));
 ok(/S\.set\.grid!==0\?'checked'/.test(H)&&/S\.set\.gridv===1\?'checked'/.test(H));
 ok(EN.includes('"Rácsháló megjelenítése": "Show grid"')&&EN.includes('"Rácsos irányítás: íves fordulók'));
 const g=boot();ok(g.sb.GRN.on(),'alapból be');ok(!g.sb.GRN.gv(),'rácsháló alapból ki')});
};
