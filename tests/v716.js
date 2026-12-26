'use strict';
/* v7.16 A: a takarékos szint hiszterézise (nincs ki-be kapcsolgatás), az effekt-őr (FXG: naplózott, visszafordítható visszavétel),
   a gép körvonal-vásznának átméretezése (a géprajz kiugrása) és a felgyűlt rajzmunka külön mérési sora. */
module.exports=({group,t,eq,near,ok,boot})=>{
const fs=require('fs'),vm=require('vm'),rd=f=>fs.readFileSync(__dirname+'/../'+f,'utf8');

group('Z102) v7.16: a takarékos szint (30 fps) hiszterézise – nem kapcsolgat ki-be');
const gov=(fps,hz)=>{const g=boot(),sb=g.sb,G=sb.Gov,S=g.T.S;S.set.fps=fps;G.setNat(false);G.setMode('a');G.rs=G.RS.length-1;G.lr=0;G.cool=0;if(hz)sb.DLOG.P.hz=hz;return{g,sb,G,S}};
/* a munkaidő modellje: teljes sebességen a képkockaköz `full` ms; takarékos szinten a mért (munkaidő×1,3) érték `work` ms */
const sim=(G,sb,full,work,tot)=>{let n=0,last=G.lr;for(let t=0;t<tot;){const half=sb.MOB.half(),ms=half?work:full;G.frame(ms);t+=half?1000/30:ms;if(G.lr!==last){n++;last=G.lr}}return n};
t('120 Hz-es kijelzőn, ahol a gép csak ~50 fps-t bír (20 ms), és takarékos szinten a munka 14 ms: 5 percen át legfeljebb 1 váltás (eddig 30 mp-enként oda-vissza)',()=>{
 const a=gov(null,120);const n=sim(a.G,a.sb,20,14,300000);ok(n<=1,'váltások: '+n);eq(a.G.c60,1,'v7.78: egyenletes 60-as fokozat');eq(a.G.lr,0,'nem esik 30-ra');eq(a.sb.MOB.fps(),60)});
t('a kilépés a TELJES célhoz mér: ha a munka a teljes célidő HYST_K-szorosa alatt van, visszalép',()=>{
 const a=gov(null,60);a.G.lr=1;a.G.cool=0;for(let i=0;i<3000;i++)a.G.frame(8);eq(a.G.lr,0,'8 ms munka 60-as célnál: visszalép');
 const b=gov(null,60);b.G.lr=1;b.G.cool=0;for(let i=0;i<3000;i++)b.G.frame(14);eq(b.G.lr,1,'14 ms > 0,75×16,7: marad')});
t('minden újabb belépés duplázza a tartást (legfeljebb 2^LR_BK), új mód nullázza',()=>{
 const a=gov(null,60),G=a.G;for(let k=0;k<5;k++){G.lr=0;G.lowT=G.DN_MS+1;G.ema=99;G.frame(40)}
 ok(G.lrN<=G.LR_BK&&G.lrN>=1,'lrN '+G.lrN);ok(G.cool<=G.COOL_MS*(1<<G.LR_BK)+1,'felső korlát');G.setMode('a');eq(G.lrN,0)});
t('per(true): takarékos szinten is a kijelző célját adja (nem a 30-at)',()=>{const a=gov(null,120);a.G.lr=1;ok(a.sb.MOB.half());near(a.G.per(),1000/30,1e-9);near(a.G.per(true),1000/120,1e-9)});

group('Z103) v7.16: effekt-őr – a célidő felét túllépő effekt naplózott, visszafordítható visszavétele');
const fx=(hz)=>{const g=boot(),sb=g.sb,F=sb.FXG,S=g.T.S;S.set.fps=0;sb.DLOG.P.hz=hz||120;sb.DLOG.clear();F.reset();sb.DLOG.clear();return{g,sb,F}};
/* képkocka-modell: alap + az effektek költsége (szint szerint) */
const step=(F,base,tilt,bloom,n)=>{let fm=0;for(let i=0;i<n;i++){const tc=F.lv[0]===0?tilt:F.lv[0]===1?tilt/4:0,bc=F.lv[1]?0:bloom;F.cur[0]+=tc;F.cur[1]+=bc;fm=base+tc+bc;F.end(fm)}return fm};
t('a homály 30 ms-ot eszik 120 Hz-en (cél 8,3 ms): visszaveszi, majd kikapcsolja; a képkockaidő a célidő kétszerese alá esik és ott marad; napló HU/EN',()=>{
 const {sb,F}=fx(120),per=1000/120;let fm=step(F,6,30,1,1);ok(fm>2*per,'kiinduló: '+fm);
 fm=step(F,6,30,1,2000);ok(fm<=2*per,'utána: '+fm.toFixed(1)+' ms');eq(F.lv[0],2,'homály ki');eq(F.lv[1],0,'a bloom nem volt hibás');
 const x=sb.DLOG.text(false),e=sb.DLOG.text(true);ok(/Effekt-őr: makett-homály\/tilt-shift: visszavéve/.test(x),x.slice(-400));ok(/kikapcsolva/.test(x));ok(/megtartva/.test(x));ok(/Effect guard: .*switched off/.test(e))});
t('felszín (60 Hz) és mélyzóna (120 Hz), homály bekapcsolva, tartós túllépés: 3 mp-en belül a képkockaidő ≤ 2× cél',()=>{
 for(const hz of[60,120]){const {F}=fx(hz),per=1000/hz;step(F,per*.7,per*3,per*.1,Math.round(3000/per));const fm=step(F,per*.7,per*3,per*.1,30);ok(fm<=2*per,hz+' Hz: '+fm.toFixed(1))}});
t('ha a mért idő nem az effekté (a lépés után nem javul a képkockaidő): visszaállítja és naplózza, nem nyúl hozzá újra',()=>{
 const {sb,F}=fx(120);for(let i=0;i<4000;i++){F.cur[0]+=20;F.end(40)}
 eq(F.lv[0],0,'visszaállítva');eq(F.bad[0],1);ok(/nem ez volt a lassulás oka/.test(sb.DLOG.text(false)));ok(/not the cause/.test(sb.DLOG.text(true)))});
t('a célidő felén belül maradó effekt nem lép; reset() mindent visszaállít és naplóz; a beállítás-gomb HU/EN',()=>{
 const {sb,F}=fx(60);step(F,8,7,1,3000);eq(F.lv[0],0);eq(F.lv[1],0);F.lv[0]=2;F.bad[1]=1;F.reset();eq(F.lv[0],0);eq(F.bad[1],0);ok(/játékos kérésére/.test(sb.DLOG.text(false)));
 ok(/Visszavett effektek visszaállítása/.test(F.setHTML()));sb.I18N.lang='en';ok(/Restore reduced effects/.test(F.setHTML()));sb.I18N.lang='hu'});
t('a világkép felgyűlt rajzmunkája (nem effekt) naplózódik, legfeljebb WAIT_LOG_MS-onként, és nem kapcsol ki semmit',()=>{
 const {sb,F}=fx(120);for(let i=0;i<300;i++){F.wait(30);F.end(40)}eq(F.lv[0],0);eq(F.lv[1],0);const x=sb.DLOG.text(false);ok(/felgyűlt rajzmunkája \(nem effekt/.test(x),x.slice(-300));eq((x.match(/felgyűlt rajzmunkája/g)||[]).length,1,'egyszer')});
t('szélsőérték: 0, negatív, NaN, Infinity képkockaidő és költség nem rontja el az átlagot',()=>{
 const {F}=fx(120);for(const v of[0,-1,NaN,Infinity,1e9]){F.b();F.e(0);F.end(v)}ok(isFinite(F.fe)&&isFinite(F.ms[0])&&isFinite(F.ms[1]));eq(F.lv[0],0)});
t('bekötés: a homály és a bloom FXG-mérés alatt, visszavett homály kisebb homály-képpel, a post végén FXG.end; index/sw lista; napló kód',()=>{
 const s=rd('js/hd2dfx.js');ok(/fx\.tiltOff\(\)/.test(s)&&/fx\.bloomOff\(\)/.test(s)&&/FXG\.tiltK\(\)/.test(s)&&/fx\.end\(/.test(s));
 const h=require('./css').page(),w=rd('sw.js');for(const f of['data/fxguard.js','js/fxguard.js']){ok(h.includes('<script src="'+f+'">'),f);ok(w.includes("'"+f+"'"),f)}ok(/FXG\.setHTML\(\)/.test(h));
 const g=boot();ok(g.sb.DLOG.C.FXG>0)});
t('noGC: az FXG.b/e/end útvonalon nincs foglalás (nincs tömb-, objektum-literál, new, closure)',()=>{
 const s=rd('js/fxguard.js'),m=s.match(/ b\(\)\{[\s\S]*?\n reset\(\)/);ok(m);const body=m[0].replace(/'[^']*'/g,"''");
 ok(!/new |=\s*\[|\(\)=>|function\s*\(/.test(body.replace(/log\(i,[^;]*\)/g,'')),'foglalás az útvonalon')});

group('Z104) v7.16: a géprajz kiugrása (körvonal-vászon) és a felgyűlt rajzmunka külön sora');
t('forduláskor (0 -> 90°, 120 képkocka) és nagyításkor a körvonal-vászon legfeljebb néhányszor méreteződik át (eddig szinte minden képkockában)',()=>{
 const g=boot(),sb=g.sb,run=c=>vm.runInContext(c,sb);const before=run('OUTLN()');let n=0;
 const mk=(a,s)=>{const c=Math.cos(a)*s,si=Math.sin(a)*s;return{getTransform:()=>({a:c,b:si,c:-si,d:c,e:300,f:400}),save(){},restore(){},setTransform(){},drawImage(){},fillRect(){},clearRect(){},translate(){},scale(){},rotate(){},beginPath(){},fill(){},ellipse(){},createRadialGradient:()=>({addColorStop(){}})}};
 sb.__mk=mk;for(let i=0;i<=120;i++){sb.__i=i;try{run('OUTL(__mk(__i/120*Math.PI/2,'+(18)+'),()=>{})')}catch(e){}}
 for(let i=0;i<=60;i++){sb.__i=i;try{run('OUTL(__mk(0,18+__i*.3),()=>{})')}catch(e){}}
 n=run('OUTLN()')-before;ok(n<=4,'átméretezés: '+n)});
t('a befoglaló téglalap tömbök nélkül készül; a vászon lépcsős, négyzetes tartalékkal',()=>{
 const h=rd('index.html'),m=h.match(/function OUTL\(x,draw\)\{[\s\S]*?olC\.getContext/);ok(m);ok(!/pts\.map|\.\.\.pts/.test(m[0]));ok(/OLQ/.test(m[0])&&/OLG/.test(m[0]))});
t('Diagnosztika: a felgyűlt rajzmunka kivárása és a gép rajza külön szakasz; a GPU-bontás „gép ki” eleme mindkettőt némítja',()=>{
 const g=boot(),F=g.sb.FPR;ok(F);const p=rd('js/fprof.js');ok(/felgyűlt rajzmunka kivárása \/ pending raster wait/.test(p));ok(/gép rajza \/ machine body/.test(p));
 ok(/FPM\(11\)/.test(rd('index.html')));ok(/\['mach','gép ki','machine off',\(1<<6\)\|\(1<<11\),0\]/.test(rd('js/gpub.js')));ok(/FM\(4\);if\(fx\)fx\.b\(\);HDFX\.blx\.drawImage\(b,0,0,1,1,0,0,1,1\);if\(fx\)fx\.we\(\)/.test(rd('js/hd2dfx.js')))});
};
