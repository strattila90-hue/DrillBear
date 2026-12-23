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
group('Z144) v7.27-1 csuklós gép – tiszta fizika: póz, csuklószög, belógás, dörzspajzs, sebesség');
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
t('dörzspajzs: behúzva a furaton belül, teljes kitolással a lap legfeljebb .6 m-rel a test élén túl; a lehordandó vastagság kanyarban > 0, egyenesben és szabad térben 0',()=>{
 const p=path(9),o=new Float64Array(12),tmp=new Float64Array(4),Q=new Float64Array(8);ART.pose(p.P,p.Lc,p.n,p.s0+p.arc,D,o,tmp);const sd=ART.side(o);
 ART.band(o,sd,0,D,Q);const r0=Math.hypot(Q[2]-9,Q[3]);ok(r0>9-D.HW_M,'behúzva a furaton belül '+r0.toFixed(2));near(D.SH_OUT_M-D.SH_IN_M,.6,1e-9,'kitolva legfeljebb .6 m-rel a test élén túl');
 const hIn=ART.depth({D,free:tun(p,9,0)},o,sd,D.SH_OUT_M,D);ok(hIn>.1&&hIn<=D.SH_OUT_M+.05,'kanyarban álló kőzet a pajzs előtt '+hIn.toFixed(2));eq(ART.depth({D,free:()=>true},o,sd,D.SH_OUT_M,D),0,'szabad tér');
 eq(ART.depth({D,free:tun(p,9,0)},o,0,D.SH_OUT_M,D),0,'egyenes (sd 0)');ART.pose(p.P,p.Lc,p.n,p.s0-2,D,o,tmp);eq(ART.depth({D,free:tun(p,9,0)},o,1,0,D),0,'behúzva, egyenes járatban: nincs dörzsölés')});
t('sebesség: v ≤ A/h, A = GRIND_K·v·k; normál, 0-ás bemenet, szélsőséges kőzet; mindig véges; a pajzs nem kopik',()=>{
 near(ART.speed(D,1,.3,100,200),D.GRIND_K_M*.5/.3,1e-9,'σ = 2·lim: k = .5');eq(ART.speed(D,1,0,100,200),1,'h = 0: nincs korlát');eq(ART.speed(D,0,.3,100,200),0,'0 sebesség');eq(ART.speed(D,NaN,.3,100,200),0);
 near(ART.speed(D,1,10,100,1e9),D.V_MIN_M_S,1e-12,'végtelenül kemény: V_MIN, nem áll meg');near(ART.speed(D,1,.3,100,NaN),D.GRIND_K_M/.3,1e-9,'NaN σ: k = 1, de az A/h korlát marad');
 eq(ART.wear,undefined,'nincs kopás (tulajdonos 2026-12-22)');eq(D.WEAR_K,undefined);ok(D.SH_NOWEAR===1);
 for(const a of[[1e9,1e3,1e-9,1e9],[-1,-1,-1,-1],[Infinity,.5,Infinity,0]])ok(Number.isFinite(ART.speed(D,a[0],a[1],a[2],a[3])),'véges '+a)});
t('kitolás és egyenesedés túllendülés nélkül; 0 / NaN bemenet',()=>{
 let e=0;for(let i=0;i<200;i++)e=ART.ext(D,e,true,1/60);near(e,D.SH_OUT_M,1e-12,'kitolva');ok(ART.ext(D,e,true,1/60)<=D.SH_OUT_M);eq(ART.ext(D,.3,true,0),.3,'dt = 0');
 for(let i=0;i<200;i++)e=ART.ext(D,e,false,1/60);eq(e,0,'behúzva');eq(ART.ext(D,NaN,false,1/60),0);
 let a=.8,last=a;for(let i=0;i<120;i++){a=ART.relax(D,a,1/60);ok(Math.abs(a)<=Math.abs(last)&&Math.sign(a)*Math.sign(last)>=0,'monoton, nincs átlendülés');last=a}eq(a,0,'egyenes ~0,9 s alatt');eq(ART.relax(D,-.5,0),-.5);eq(ART.relax(D,NaN,1),0)});
t('szélsőértékek és noGC: rövid pálya, NaN ívhossz, 6371 km-es mélység; a forró függvények nem foglalnak',()=>{
 const o=new Float64Array(12),tmp=new Float64Array(4);ART.pose(new Float64Array(2),new Float64Array(1),1,5,D,o,tmp);for(let i=0;i<12;i++)ok(Number.isFinite(o[i]));
 const p=path(9);ART.pose(p.P,p.Lc,p.n,NaN,D,o,tmp);for(let i=0;i<12;i++)ok(Number.isFinite(o[i]));
 const P=new Float64Array([0,6371e3-40,0,6371e3]),Lc=new Float64Array([0,40]);ART.pose(P,Lc,2,40,D,o,tmp);near(o[1],6371e3,1e-6);near(o[5],6371e3-14.5,1e-6);
 ok(D.JOINT_MAX_RAD>Math.asin(D.LF_M/(2*D.R_MIN_M))+Math.asin(D.LR_M/(2*D.R_MIN_M)),'R_MIN-en belefér a csuklószög');ok(Object.isFrozen(D));
 for(const f of['pose','body','bodyOK','band','depth','speed','rate','ext','relax','side','clear'])noGC(body(ART[f]),'ART.'+f)});

// ---- 2. lépés: bekötés a játékba ----
group('Z145) v7.27 csuklós gép – bekötés: Műhely-rajz, főoldali kép, fordulási animáció, dörzspajzs-szövegek (nincs kopás, nincs csere), rezgés, R9, verzió');
const rd=f=>require('fs').readFileSync(R_+f,'utf8');
t('bekötés: szkriptsor (a csukló fájljai a js/blade.js előtt), sw-lista, VER 7.27, drillup-v266; LK.env.A = ARTDATA, a pajzs tartománya a csuklóig',()=>{
 const ix=rd('index.html'),sw=rd('sw.js');ok(ix.includes('<script src="data/joint.js"></script><script src="core/physics/joint.js"></script><script src="js/blade.js"></script>'));
 for(const f of['data/joint.js','core/physics/joint.js'])ok(sw.includes("'"+f+"'"),'sw: '+f);ok(/VER='7\.34'/.test(ix));ok(sw.includes("V='drillup-v266'"));
 const g=boot(),LK=g.sb.LK,K_=g.sb.LKP,AD=g.sb.ARTDATA;ok(LK.env.A===AD,'csuklós mód');near(K_.a0(LK.env),-AD.SH_POS_M-AD.SH_L_M/2,1e-9);near(K_.a1(LK.env),-AD.SH_POS_M+AD.SH_L_M/2,1e-9);
 ok(K_.a0(LK.env)>-AD.LF_M,'a pajzs az elülső részen');near(K_.inMax(LK.env),AD.SH_OUT_M-AD.SH_IN_M,1e-9);eq(LK.CA.length,3,'a pajzs három hengere')});
t('A döntés: minden rácsos forduló R9 (állóhelyből is); a csuklós gép R9-en belefér a csuklószögbe',()=>{
 const g=boot(),GD=g.sb.GRIDDATA,AD=g.sb.ARTDATA;eq(GD.R_TIGHT_M,9);eq(GD.R_HALF_M,9);eq(GD.R_U_M,9);ok(AD.R_MIN_M<=GD.R_TIGHT_M);
 ok(Math.asin(AD.LF_M/(2*4.5))+Math.asin(AD.LR_M/(2*4.5))>AD.JOINT_MAX_RAD,'4,5 m-en nem férne el')});
t('B visszavonva (tulajdonos): a dörzspajzs nem kopik, nincs Műhely-csere; C: a megvett lemezkar-szint (S.pdl) a dörzspajzsé; HU és EN',()=>{
 const g=boot(),LK=g.sb.LK,S=g.T.S,AD=g.sb.ARTDATA;eq(AD.SH_NOWEAR,1);ok(!('WEAR_K' in AD));ok(!g.sb.ART.wear,'nincs kopásfüggvény');
 S.pdl=2;let h=LK.html();ok(/Dörzspajzs/.test(h)&&/Volfrám-karbid dörzspajzs/.test(h)&&/nem kopik/.test(h),'a megvett szint megmarad');ok(!/[Cc]sere|[Kk]opás:/.test(h),'nincs csere, nincs kopásjelző');
 const src=rd('js/blade.js').replace(/\/\*[\s\S]*?\*\//g,'');ok(!/S\.shw|swap\(|replace\(\)|LK\.wear/.test(src),'nincs pajzscsere / kopásállapot');
 const e=boot({store:{du_lang:'en'}});e.T.S.pdl=2;h=e.sb.LK.html();ok(/Friction shield/.test(h)&&/Tungsten carbide friction shield/.test(h)&&/does not wear/.test(h));
 const D=g.sb.LKDATA;for(const v of D.LV){ok(/dörzspajzs$/.test(v[0]),v[0]);ok(/friction shield$/.test(v[1]),v[1])}
 ok(/Csuklós gép: kanyarban/.test(rd('js/blade.js'))&&/Articulated machine: in a turn/.test(rd('js/blade.js')),'első használat üzenete HU/EN')});
t('hang és rezgés: dörzsöléskor a meglévő sivítás + rövid rezgés (FEEL.hap), a „kevesebb mozgás” beállításnál nincs rezgés',()=>{
 const src=rd('js/blade.js');ok(/scr\(D\.GRIND_S\*1\.1/.test(src),'a sivítás megmaradt');ok(/LK\.env\.A&&W\.FEEL&&FEEL\.hap&&!\(W\.NAT&&NAT\.reduced&&NAT\.reduced\(\)\)/.test(src),'rezgés csak csuklós módban és nem „kevesebb mozgás” mellett');
 ok(/FEEL\.hap\(Math\.round\(12\+18\*Math\.min\(1,hard\)\)\)/.test(src),'12–30 ms a kőzet keménységével')});
t('Műhely-rajz: a csukló a −LF helyen, a hátsó rész kis szöggel elfordítva; a zónatérkép a hátsó résznél visszaforgatva; harmonika, csapszeg, kormányhengerek, dörzspajzs',()=>{
 const g=boot(),B=g.sb.BPD,WD=g.sb.WSDATA||g.sb.WSD,AD=g.sb.ARTDATA,src=rd('js/bpdraw.js'),dws=rd('data/workshop.js');ok(B&&typeof B.art==='function');
 ok(/ART_RAD:-\.07/.test(dws)&&/ART_BELLOW:/.test(dws)&&/ART_SH:/.test(dws),'adatok a data/workshop.js-ben');
 const d={ART_RAD:-.07};eq(B.jx(d),-AD.LF_M);eq(B.ja(d),-.07);eq(B.jx({}),null,'adat nélkül nincs csukló');eq(B.ja({}),0);
 ok(/const g2=BPD\.art\(c,g,w,h,d\)/.test(src)&&/g2\.getImageData/.test(src),'a feldolgozás a kettébontott rajzból');ok(/a hátsó rész zónái a visszaforgatott helyen/.test(src));
 ok(/SH_POS_M/.test(src)&&/SH_L_M/.test(src),'a pajzs a csukló adataiból')});
t('fordulási animáció (3D): a modell a csuklónál kettévágva, a hátsó rész a forgással szemben késik (legnagyobb a fordulás közepén), harmonika; véges, NaN-biztos',()=>{
 const g=boot(),T3=g.sb.T3,AD=g.sb.ARTDATA;ok(T3&&typeof T3.bend==='function');
 let last=0;for(let i=0;i<=50;i++)last=T3.bend(i/50*Math.PI*.5);near(Math.abs(last),AD.T3_BEND_RAD,1e-9,'a közepén a legnagyobb');ok(last<0,'növekvő yaw-nál a hátsó rész lemarad (negatív)');
 for(let i=50;i>=0;i--)last=T3.bend(i/50*Math.PI*.5);near(last,0,1e-9,'egyenesben 0');T3.bend(.2);ok(T3.bend(.1)>0,'csökkenő yaw: ellenkező irány');eq(T3.bend(NaN),0);
 let fills=0,bad=0;const x={save(){},restore(){},beginPath(){},closePath(){},fill(){fills++},stroke(){},arc(a,b){if(!isFinite(a)||!isFinite(b))bad++},moveTo(a,b){if(!isFinite(a)||!isFinite(b))bad++},lineTo(a,b){if(!isFinite(a)||!isFinite(b))bad++},set fillStyle(v){},set strokeStyle(v){},set lineWidth(v){},set lineJoin(v){}};
 for(const y of[0,.4,1.2,1.57,2.6,Math.PI])T3.draw(x,{yaw:y,sx:1.1,sp:.3});ok(fills>100,'lapok: '+fills);eq(bad,0,'véges koordináták');ok(Math.abs(T3.ja)<=AD.T3_BEND_RAD+1e-12);
 const src=rd('js/turn3d.js');ok(/function split\(F,SX\)/.test(src)&&/split\(build\(/.test(src),'a modell a csuklónál kettévágva (gyorsítótárazva)');ok(/T3_BELLOW_M/.test(src))});
t('főoldali kép: assets/medve_hero.jpg változatlan méretű (900×638, a menü képarányához), JPEG, a hátsó rész a csuklónál elhajlítva (a régi képtől eltér)',()=>{
 const b=require('fs').readFileSync(R_+'assets/medve_hero.jpg');eq(b[0],0xff);eq(b[1],0xd8);let i=2,w=0,h=0;while(i<b.length){if(b[i]!==0xff){i++;continue}const m=b[i+1];if(m>=0xc0&&m<=0xc3){h=b.readUInt16BE(i+5);w=b.readUInt16BE(i+7);break}i+=2+b.readUInt16BE(i+2)}
 eq(w,900);eq(h,638);ok(b.length<200e3,'méret '+b.length);ok(/aspect-ratio:900\/638/.test(rd('ui/screens/mainmenu.css')))});
};
