'use strict';
/* v7.19 K0: állapotkép a diagnosztikai naplóban (js/dlog.js DLOG.snap) – a v7.18-as telefonos teszt felszíni összeomlásának méréséhez.
   60 mp-enként, HAZA indulásakor és a bázisra érkezéskor: járatszakaszok száma és összhossza, sütött darabok (A+B, C), mentésméret,
   tartalék darab-vászon, részecskék, fények, időjárás, a gép helye, sandbox vagy normál mód. HU/EN szöveg, a szövegtár nem telik meg. */
module.exports=({group,t,eq,near,ok,boot})=>{
const fs=require('fs'),rd=f=>fs.readFileSync(__dirname+'/../'+f,'utf8');
group('Z113) v7.19 K0: állapotkép-napló (járatok, sütött darabok, mentés, részecskék, fények, időjárás, mód)');
const lines=(sb,en)=>sb.DLOG.text(!!en).split('\n');
const mk=()=>{const g=boot(),sb=g.sb,S=g.T.S;sb.DLOG.clear();return{g,sb,S,D:sb.DLOG}};

t('a sorok szövege HU és EN: járatszám és összhossz, darabok, mentés, részecskék, fények, időjárás, mód',()=>{
 const{sb,S,D}=mk();S.tn=[[0,0,0,8586,1],[0,8586,-270,8586,1],[5,10,5,10,1]];S.x=12.4;S.depth=0;
 if(sb.HWX)sb.HWX.set(1);D.snap(' (HAZA/home)',1000);
 const h=lines(sb,false).join('\n'),e=lines(sb,true).join('\n');
 ok(/Állapotkép \(HAZA\/home\): járatok 3 szakasz, 8856 m összesen/.test(h),h.slice(-700));
 ok(/sütött darabok: mélyben \(A\+B\) \d+, felszín közelében \(C\) \d+/.test(h));ok(/mentés -?\d+ KB, tartalék darab-vászon -?\d+/.test(h));
 ok(/részecskék -?\d+, fények -?\d+, időjárás: eső\/rain/.test(h),h.slice(-300));ok(/gép x 12 m, mélység 0 m, normál mód\/normal mode/.test(h));
 ok(/State snapshot \(HAZA\/home\): tunnels 3 segments, 8856 m in total/.test(e));ok(/baked chunks: deep \(A\+B\)/.test(e));ok(/save -?\d+ KB, spare chunk canvases/.test(e));
 ok(/particles -?\d+, lights -?\d+, weather: eső\/rain/.test(e));ok(/machine x 12 m, depth 0 m/.test(e))});

t('sandboxban a mód „sandbox”; hiányzó vagy hibás szakasz nem rontja el (üres lista, NaN, null)',()=>{
 const{sb,S,D}=mk();S.tn=[null,[0,0,NaN,5,1],[1,1,1,4,1]];sb.SBX={on:()=>true};D.snap('',10);const h=lines(sb,false).join('\n');
 ok(/járatok 2 szakasz, 3 m összesen/.test(h),h.slice(-500));ok(/, sandbox$/m.test(h));
 S.tn=[];D.snap('',20);ok(/járatok 0 szakasz, 0 m összesen/.test(lines(sb,false).join('\n')))});

t('időzítés: 60 mp-enként egy állapotkép; HAZA indulásakor és a bázisra érkezéskor azonnal',()=>{
 const{sb,S,D}=mk();const n=()=>(sb.DLOG.text(false).match(/Állapotkép/g)||[]).length;S.st='idle';S.x=0;S.depth=500;
 D.P.sn=0;D.P.bs=-1;D.poll(100);const a=n();D.poll(30000);eq(n(),a,'30 mp-nél még nincs újabb');D.poll(60200);eq(n(),a+1,'60 mp után egy');
 S.st='H';D.poll(60300);eq(n(),a+2,'HAZA indulásakor');ok(/Állapotkép \(HAZA\/home\)/.test(sb.DLOG.text(false)));
 S.st='idle';S.depth=0;S.x=10;D.poll(60400);eq(n(),a+3,'a bázisra érkezéskor');ok(/Állapotkép \(bázis\/base\)/.test(sb.DLOG.text(false)));
 D.poll(60500);D.poll(61000);eq(n(),a+3,'a bázison állva nem ismétlődik')});

t('a szövegtár nem telik meg: az {s} mindig állandó szöveg (sok állapotkép után is ugyanannyi internált szöveg)',()=>{
 const{sb,S,D}=mk();S.tn=[[0,0,0,10,1]];D.snap('',1);D.snap(' (HAZA/home)',2);D.snap(' (bázis/base)',3);const t0=sb.DLOG.text(false).length;
 const before=sb.DLOG.n;for(let i=0;i<200;i++){S.x=i*7.3;S.tn.push([i,i,i,i+3,1]);D.snap('',1000+i)}
 ok(sb.DLOG.n>before);ok(!/…/.test(sb.DLOG.text(false).slice(t0)),'nincs betelt-jel')});

t('bekötés: a mentés mérete (Save.len), a tartalék vászon (WCH.pn), a fények száma (DBG.ltn) – foglalás nélküli számértékek',()=>{
 const{g,sb}=mk();ok(typeof sb.WCH.pn==='function'&&sb.WCH.pn()>=0);ok('len' in sb.Save);
 const b=rd('js/base.js');ok(/str=JSON\.stringify\(S\)\}catch\(e\)\{[^}]*\}Save\.len=str\.length;/.test(b),'a meglévő szövegből, új stringify nélkül');
 const ix=rd('index.html');ok(/DBG\.ltn=LT\.length;/.test(ix));ok(/const DBG=\{[^}]*ltn:-1\}/.test(ix));
 const dl=rd('js/dlog.js');ok(/if\(t-P\.sn>=D\.SNAP_MS\)DLOG\.snap\('',t\)/.test(dl));ok(/SNAP_MS:60000/.test(dl));
 ok(sb.DLOG.C.ST_TN>sb.DLOG.C.RGT,'új kódok a meglévők után')});

t('vászon-nyilvántartás: élő vásznak, képpontok (MP), új vásznak az előző állapotkép óta; a halottak helyben kiesnek; JS-memória',()=>{
 const{sb,S,D}=mk();const R=D.CVR;ok(R&&Array.isArray(R.refs),'DLOG.CVR');S.tn=[];
 const live=(w,h)=>{const o={width:w,height:h};return{deref:()=>o}},dead={deref:()=>undefined};
 R.on=true;R.refs.length=0;R.made=10;R.last=4;R.refs.push(live(512,512),dead,live(128,128),live(0,0),dead);
 const c=D.cvs();eq(c[0],3);eq(c[1],512*512+128*128);eq(R.refs.length,3,'a halottak kiestek');
 sb.performance=sb.performance||{};const om=sb.performance.memory;sb.performance.memory={usedJSHeapSize:50*1048576,jsHeapSizeLimit:512*1048576};
 D.snap('',5);const h=lines(sb,false).join('\n'),e=lines(sb,true).join('\n');sb.performance.memory=om;
 ok(/vásznak: élő 3, összesen 0\.30? MP/.test(h),h.slice(-500));ok(/új vásznak: 6 az előző állapotkép óta, 10 a felvétel eleje óta/.test(h));eq(R.last,10);
 ok(/canvases: 3 alive, 0\.30? MP in total/.test(e));ok(/new canvases: 6 since the previous snapshot, 10 since the recording started/.test(e));
 ok(/JS-memória 50 MB \(korlát 512 MB\)/.test(h)||!sb.performance.memory,h.slice(-300));
 R.on=false;const n0=(sb.DLOG.text(false).match(/vásznak: élő/g)||[]).length;D.snap('',6);eq((sb.DLOG.text(false).match(/vásznak: élő/g)||[]).length,n0,'nyilvántartás nélkül nincs vászon-sor');
 const dl=rd('js/dlog.js');ok(/Document\.prototype\.createElement=function/.test(dl));ok(/new W\.WeakRef\(e\)/.test(dl),'gyenge hivatkozás: nem tartja életben a vásznat');
 const ix=rd('index.html');ok(ix.indexOf('js/dlog.js')>0&&ix.indexOf('js/dlog.js')<ix.indexOf('js/wchunk.js'),'a dlog.js a vásznat készítő modulok előtt töltődik')});

t('a felugró ablak (#natDlg, pl. Diagnosztika) a biztonságos sávon belül marad és görgethető; ha elfér, középen áll',()=>{
 const c=rd('ui.css');ok(/#natDlg\{align-items:flex-start;overflow-y:auto;[^}]*padding:calc\(env\(safe-area-inset-top,0px\) \+ 16px\)[^}]*env\(safe-area-inset-bottom,0px\)/.test(c));
 ok(/#natDlg \.nd\{margin:auto;/.test(c),'rövid ablak középen')});

/* v7.19 K0 javítás: a telefonos naplók szerint mindkét összeomlást a natív felbontásra (0-s lépcső) lépés előzte meg – a depó gyors
   képkockái miatt a szabályozó felvitte a felbontást, a játéktérre visszatérve a 2D-s vászon elvesztette a grafikus gyorsítást */
const phone=(sb,dpr,touch)=>{sb.devicePixelRatio=dpr;const n=Object.assign({},sb.navigator||{});n.maxTouchPoints=touch?5:0;sb.navigator=n;sb.matchMedia=q=>({matches:!!touch&&/coarse/.test(q)})};
const run=(G,ms,n,world)=>{for(let i=0;i<n;i++){if(world)G.wf=1;G.tick(ms)}};
t('DPR 3,25-ös érintőképernyőn Auto módban tartósan gyors játéktérnél a lépcső nem megy 1 alá; a vászon legfeljebb 2×',()=>{
 const{sb}=mk(),G=sb.Gov;phone(sb,3.25,true);G.setNat(false);G.setMode('a');eq(G.tch,true);eq(G.rsMin(),1);eq(G.rs,1,'indulás 2×-en');
 G.rs=2;G.cool=0;run(G,4,40000,true);eq(G.rs,1,'gyors játéktér: 2 -> 1, de nem 0');eq(G.dpr(3.25),2,'legfeljebb 2×');
 G.rs=0;eq(G.dpr(3.25),2,'kívülről 0-ra állítva is 2× marad');G.wf=1;G.tick(4);eq(G.rs,1,'a következő játékteres képkocka visszaállítja')});

t('depó és menük: játéktér nélküli gyors képkockák nem emelik (és nem is csökkentik) a felbontást; a gyors szakasz számlálója nullázódik',()=>{
 const{sb}=mk(),G=sb.Gov;phone(sb,1,false);G.setNat(false);G.setMode('a');eq(G.rsMin(),0);G.rs=2;G.cool=0;
 run(G,4,40000,false);eq(G.rs,2,'depóban 160 mp gyors képkocka: nincs lépés');run(G,60,4000,false);eq(G.rs,2,'lassú depós képkocka sem lép');
 G.highT=0;run(G,4,2000,true);ok(G.highT>0);G.tick(4);eq(G.highT,0,'egy depós képkocka nullázza a gyors szakaszt');
 run(G,4,40000,true);eq(G.rs,0,'asztali gépen (DPR 1) a játékteres gyors szakasz továbbra is natívig léptet')});

t('asztali működés és határesetek: DPR 2-es érintőképernyőn és egérrel natív engedett; kézi natív és kézi fokozat változatlan; lassú játéktér lefelé léptet',()=>{
 const{sb}=mk(),G=sb.Gov;phone(sb,2,true);G.setNat(false);G.setMode('a');eq(G.rsMin(),0,'DPR 2 nem nagyobb a határnál');
 phone(sb,3,false);G.setMode('a');eq(G.tch,false);eq(G.rsMin(),0,'egérrel / érintés nélkül nincs határ');eq(G.rs,0);
 phone(sb,3.25,true);G.setMode('a');G.setNat(true);eq(G.rsMin(),0);eq(G.dpr(3.25),3.25,'kézi natív: a kijelzőé');G.setNat(false);
 G.setMode('2');eq(G.rsMin(),0);eq(G.dpr(3.25),2,'kézi fokozat: a régi sapka');
 G.setMode('a');G.rs=1;G.lowT=0;run(G,60,200,true);eq(G.rs,2,'lassú játéktér: 1 -> 2');
 sb.devicePixelRatio=NaN;eq(G.rsMin(),0,'hibás DPR -> 1, nincs határ');ok(isFinite(G.dpr(3.25)))});

t('bekötés: a draw() a Gov.tick-et hívja (két helyen), a drawF a játéktér rajzolásakor jelez; napló: DPR és felbontás-felső határ HU/EN',()=>{
 const ix=rd('index.html');eq((ix.match(/Gov\.tick\(/g)||[]).length,2);ok(!/Gov\.frame\(/.test(ix),'a draw nem hívja közvetlenül');
 ok(/if\(W0<10\)return;if\(window\.Gov\)Gov\.wf=1;/.test(ix),'a jelzés a korai kilépések után');
 const{sb}=mk(),G=sb.Gov,D=sb.DLOG;phone(sb,3.25,true);G.setNat(false);G.setMode('a');D.P.rc=-1;D.poll(100);
 ok(/Felbontás-felső határ: legkisebb lépcső 1, DPR 3\.25 – natív tiltva, legfeljebb 2×/.test(D.text(false)),D.text(false).slice(-400));
 ok(/Resolution cap: lowest step 1, DPR 3\.25 – .*native blocked, at most 2×/.test(D.text(true)));
 const n=()=>(D.text(false).match(/Felbontás-felső határ/g)||[]).length,a=n();D.poll(200);eq(n(),a,'változás nélkül nem ismétlődik');
 G.setNat(true);D.poll(300);eq(n(),a+1);ok(/natív felbontás kényszerítve/.test(D.text(false)));G.setNat(false)});

t('diagnosztika: a „Képfrissítés” sor a valós beállítást mutatja (Auto: a kijelző saját frekvenciáján), nem mindig „60 fps”',()=>{
 const dg=rd('js/diag.js');ok(/Auto – a kijelző saját frekvenciáján/.test(dg)&&/Auto – at the display rate/.test(dg));ok(/fps-es korlát/.test(dg)&&/cap:W\.MOB&&MOB\.fps\?MOB\.fps\(\)/.test(dg),'a tényleges korlát a MOB.fps()-ből');ok(/rögzített 60 fps/.test(dg)&&/fixed 60 fps/.test(dg));
 ok(!/T\('60 fps','60 fps'\)/.test(dg),'a régi, mindig 60-at mondó felirat eltűnt');ok(/natív tiltva, legfeljebb 2×/.test(dg))});

/* v7.19 K0, 2. kör (tulajdonosi jóváhagyás): az (f) nem olvas vissza a játéktér-vászonról; a mérések a naplóban; vászon-újraépítő gomb */
t('(f) öblítés: a játéktér-vászonról nincs getImageData – 1×1-es segédvásznon át olvas (a kivárás megmarad)',()=>{
 const{sb}=mk(),F=sb.FPR,c={w:0,d:0,g:0};const cv={width:10,height:10};F.fx={canvas:cv,getImageData:()=>{c.w++}};
 F.sx={drawImage:(v,...a)=>{c.d++;eq(v,cv);eq(a.join(),'0,0,1,1,0,0,1,1')},getImageData:()=>{c.g++}};
 F.flush();F.flush();eq(c.w,0,'a játéktér-vásznat nem olvassa vissza');eq(c.d,2);eq(c.g,2);
 F.fx={getImageData:()=>{c.w++}};F.flush();eq(F.fx,null,'vászon nélkül kikapcsol');eq(c.w,0);
 const fp=rd('js/fprof.js');ok(/willReadFrequently:true/.test(fp));ok(!/FPR\.fx\.getImageData/.test(fp))});

t('a Diagnosztika méréseinek indulása, vége és megszakítása a naplóban (melyik mérés, HU/EN)',()=>{
 const{sb}=mk(),D=sb.DLOG,G=sb.DIAG;sb.requestAnimationFrame=()=>1;sb.cancelAnimationFrame=()=>{};
 ok(G.arm('gpu'));G.begin(1000);ok(/Diagnosztika: mérés indul – \(e\) GPU-bontás \/ \(e\) GPU breakdown/.test(D.text(false)),D.text(false).slice(-300));
 G.finish(93000);ok(/Diagnosztika: mérés vége – \(e\) GPU-bontás .*\(\d+(\.\d+)? fps, \d+ képkocka\)/.test(D.text(false)),D.text(false).slice(-300));
 ok(/Diagnostics: measurement ends – \(e\) GPU-bontás \/ \(e\) GPU breakdown/.test(D.text(true)));
 ok(G.arm('flush'));G.cancel();ok(/Diagnosztika: mérés megszakítva – \(f\) öblítő bontás/.test(D.text(false)));
 const n=D.n;G.cancel();eq(D.n,n,'nem futó mérés megszakítása nem ír')});

t('vászon-újraépítő gomb: eldobja a világpuffert és az effekt-puffereket, fúrás nézetben a látható vásznat is újraépíti; naplózza; automatikusan nem fut',()=>{
 const{g,sb}=mk(),D=sb.DLOG,G=sb.DIAG,vm=require('vm');let fl=0;const of=sb.THEME.flush;sb.THEME.flush=()=>{fl++;of()};
 vm.runInContext('tab=0',sb);const w=G.rebuild();eq(fl,1);eq(sb.THEME.buf,null);eq(w,true,'fúrás nézetben a #cv is');
 ok(/Diagnosztika: játéktér-vászon újraépítve \(világpuffer, effekt-pufferek, látható vászon/.test(D.text(false)),D.text(false).slice(-200));
 vm.runInContext('tab=3',sb);eq(G.rebuild(),false);ok(/újraépítve \(világpuffer, effekt-pufferek \/ world buffer, effect buffers\)/.test(D.text(false)));vm.runInContext('tab=0',sb);sb.THEME.flush=of;
 const dg=rd('js/diag.js');ok(/data-rb/.test(dg)&&/Játéktér-vászon újraépítése \(próba\)/.test(dg)&&/Rebuild world canvas \(test\)/.test(dg));
 eq((dg.match(/DIAG\.rebuild\(\)/g)||[]).length,1,'csak a gomb hívja');ok(!/DIAG\.rebuild/.test(rd('index.html')))});

t('verzió és listák: VER 7.19, sw drillup-v233',()=>{ok(/VER='7\.19'/.test(rd('index.html')));ok(/V='drillup-v233'/.test(rd('sw.js')))});
};
