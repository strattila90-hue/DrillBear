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
 const b=rd('js/base.js');ok(/str=JSON\.stringify\(S,Save\.rnd\)\}catch\(e\)\{[^}]*\}Save\.len=str\.length;/.test(b),'a meglévő szövegből, új stringify nélkül (v7.20: a kerekítő replacerrel)');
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
 const c=require('./css').legacy();ok(/#natDlg\{align-items:flex-start;overflow-y:auto;[^}]*padding:calc\(env\(safe-area-inset-top,0px\) \+ 16px\)[^}]*env\(safe-area-inset-bottom,0px\)/.test(c));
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

t('verzió és listák: VER 7.26.1, sw drillup-v296 (a v7.19-es listák megmaradtak)',()=>{ok(/VER='7\.63'/.test(rd('index.html')));ok(/V='drillup-v296'/.test(rd('sw.js')))});

/* ---- v7.19 K0 D-kör (tulajdonosi jóváhagyás): diagnosztika a +04:01-es fordulat rétegére – H1 (vászon-gyorsítás elvesztése),
   H2 (Pixi-beillesztés), H3 (sütött darabok) igazolására vagy cáfolására; javítás nincs benne ---- */
group('Z114) v7.19 K0 D-kör: WCH külön mérése, vászon-gyorsítás próba, vászon-mérleg, (e) pix/wch, rajzmunka-őr diagnosztikai lépései');

t('D1: a profilozó a sütött darabokat külön méri (WCH.frame, WCH.draw, WCH.paint) – a mérés végén az eredeti függvények visszaállnak',()=>{
 const{sb}=mk(),F=sb.FPR,W=sb.WCH,o=[W.frame,W.draw,W.paint];F.start();ok(W.frame.__fpr&&W.draw.__fpr&&W.paint.__fpr,'burkolva');
 ok(F.names.includes('WCH.frame')&&F.names.includes('WCH.draw')&&F.names.includes('WCH.paint'));F.stop();eq(W.frame,o[0]);eq(W.draw,o[1]);eq(W.paint,o[2])});

/* hamis vászon: minden hívást rögzít; tiltott hívás (visszaolvasás, WebGL-környezet) külön listába */
const fk=()=>{const L={n:0,cs:[],ops:[],bad:[]};const mkc=()=>{const cv={id:++L.n,width:0,height:0};
  const cx=new Proxy({},{get:(o,k)=>{if(k==='canvas')return cv;if(k==='getImageData')return()=>{L.bad.push('getImageData')};if(k==='createLinearGradient'||k==='createRadialGradient')return()=>({addColorStop(){}});
   if(typeof k!=='string')return undefined;return(...a)=>{L.ops.push([cv.id,k,a[0]&&a[0].id!==undefined?a[0].id:null])}},set:()=>true});
  cv.getContext=t=>{if(t!=='2d'){L.bad.push('getContext:'+t);return null}return cx};cv.toDataURL=()=>{L.bad.push('toDataURL')};cv.toBlob=()=>{L.bad.push('toBlob')};L.cs.push(cv);return cv};return{L,mkc}};
const prig=()=>{const{sb,D}=mk(),d=sb.document,oc=d.createElement,oh=d.hidden,G=sb.GFX,os=G.state,ov=G.view,op=sb.performance,ot=sb.setTimeout,F=fk();let T=1000;
 d.createElement=()=>F.mkc();sb.performance={now:()=>(T+=.25)};sb.setTimeout=null;G.state='run';G.view={id:'pixi',width:900,height:700};
 const done=()=>{d.createElement=oc;d.hidden=oh;G.state=os;G.view=ov;sb.performance=op;sb.setTimeout=ot;if(sb.DIAG)sb.DIAG.busy=false};
 return{sb,D,F,G,adv:ms=>{T+=ms},done}};

t('D2: vászon-gyorsítás próba – csak friss, eldobható vásznak; getImageData / toDataURL / toBlob és új WebGL-környezet sehol; a Pixi-vászon csak forrás',()=>{
 const{sb,D,F,done}=prig();try{const r=D.cvpRun('base');ok(r&&r.d2>0&&r.gl>0,JSON.stringify(r));eq(F.L.bad,[],'tiltott hívás');eq(F.L.cs.length,7,'hét friss vászon (v7.22 M2: +3 willReadFrequently:false)');
  ok(F.L.cs.every(c=>c.width===0&&c.height===0),'a végén mind eldobva');
  const pix=F.L.ops.filter(o=>o[2]==='pixi');ok(pix.length>0&&pix.every(o=>o[1]==='drawImage'),'a Pixi-vászon csak drawImage-forrás');
  const sink=F.L.cs.find(c=>c.width===0&&F.L.ops.some(o=>o[0]===c.id&&o[1]==='drawImage'&&o[2]===F.L.cs[1].id));ok(sink,'a célvászon végrehajtását rajzolási lánc (nyelővászon) kényszeríti');
  ok(/Vászon-gyorsítás próba \(alap, indításkor \/ baseline at start\): 2D rajz [\d.]+ ms, WebGL->2D másolás [\d.]+ ms/.test(D.text(false)),D.text(false).slice(-400));
  ok(/Canvas acceleration probe \(alap, indításkor \/ baseline at start\): 2D drawing [\d.]+ ms, WebGL->2D copy [\d.]+ ms/.test(D.text(true)));
  ok(/játékbeli Pixi-beillesztés \(JS-idő\) -?[\d.]+ ms\/képkocka, felgyűlt rajzmunka -?[\d.]+ ms\/képkocka/.test(D.text(false)));
  const r2=D.cvpRun('rg');ok(r2);ok(/Vászon-gyorsítás próba \(rajzmunka-őr jelzése \/ raster guard alert\)/.test(D.text(false)));
  ok(new RegExp('az indításkori alap: 2D rajz '+r.d2.toFixed(r.d2<1?2:1).replace('.','\\.')+' ms').test(D.text(false)),D.text(false).slice(-300));ok(/baseline at start: 2D drawing/.test(D.text(true)))}finally{done()}});

t('D2: a 2D rajz és a WebGL->2D másolás külön érték; nem futó Pixi mellett a WebGL-rész -1 (nem mérhető), a 2D mérés megmarad',()=>{
 const{sb,D,F,G,done}=prig();try{G.state='off';const r=D.cvpRun('base');ok(r&&r.d2>0);eq(r.gl,-1);ok(!F.L.ops.some(o=>o[2]==='pixi'),'a Pixi-vászonhoz nem nyúl');
  ok(/2D rajz [\d.]+ ms, WebGL->2D másolás -1 ms/.test(D.text(false)));eq(F.L.bad,[])}finally{done()}});

t('D2: ütemezés – alap 20 mp-cel azután, hogy a Pixi fut és a világ kirajzolódott; utána csak a rajzmunka-őr jelzésére, percenként legfeljebb egyszer; (c)/(e) mérés alatt és háttérben nem',()=>{
 const{sb,D,F,G,adv,done}=prig();try{ok(!D.cvp('rg'),'alap nélkül nincs őr-próba');G.view.width=1;D.P.cpT=0;D.poll(100);D.poll(30000);eq(D.Q.base,false,'a főmenüben (1×1-es Pixi-vászon) nem indul');eq(D.P.cpT,0);G.view.width=900;D.poll(1000);eq(D.Q.base,false);D.poll(15000);eq(D.Q.base,false,'20 mp előtt nem');D.poll(21500);eq(D.Q.base,true,'alap megvolt');
  const n=()=>(D.text(false).match(/Vászon-gyorsítás próba/g)||[]).length,a=n();ok(!D.cvp('rg'),'percen belül nem');adv(61000);sb.DIAG.busy=true;ok(!D.cvp('rg'),'mérés alatt nem');sb.DIAG.busy=false;
  sb.document.hidden=true;ok(!D.cvp('rg'),'háttérben nem');sb.document.hidden=false;ok(D.cvp('rg'));eq(n(),a+1);ok(!D.cvp('rg'));
  const fx=rd('js/fxguard.js');ok(/pending world raster work \(not an effect; raster guard\)'\)\}catch\(e\)\{\}\s*\/\*[^*]*\*\/try\{if\(W\.DLOG&&DLOG\.cvp\)DLOG\.cvp\('rg'\)\}catch\(e\)\{\}\}/.test(fx),'a rajzmunka-őr jelzése indítja');
  const dl=rd('js/dlog.js').replace(/\/\*[\s\S]*?\*\//g,'');ok(!/getImageData|toDataURL|toBlob|convertToBlob/.test(dl),'a dlog.js sehol nem olvas vissza');ok(!/getContext\('webgl/.test(dl),'új WebGL-környezet nincs');ok(/W\.setTimeout\(run,0\)/.test(dl),'a képkockán kívül')}finally{done()}});

t('D3: vászon-forrás a létrehozó fájlból (hívási verem, csak létrehozáskor); címke a próbának; túl sok forrásnál „?”',()=>{
 const{sb,D}=mk(),R=D.CVR;eq(R.nm[R.who()],'v719.js','a hívó fájl (a dlog.js kimarad)');R.tag='D2 próba/probe';eq(R.nm[R.who()],'D2 próba/probe');R.tag='';
 const n0=R.nm.length;for(let i=0;i<80;i++)R.id('f'+i+'.js');eq(R.nm.length,sb.DLOG.CVR.an.length,'legfeljebb CVS_MAX forrás');eq(R.id('tul.js'),0);eq(R.nm[0],'?');ok(n0>=1)});

t('D3: vászon-mérleg forrásonként (darab, MP), a legtöbb képpontot foglaló 5 forrás sorrendben – a pillanatképben és a változás után 2 mp-cel',()=>{
 const{sb,S,D}=mk(),R=D.CVR,on=R.on;S.tn=[];const live=(w,h)=>{const o={width:w,height:h};return{deref:()=>o}},dead={deref:()=>undefined};
 try{R.on=true;R.refs.length=0;R.src.length=0;const iw=R.id('wchunk.js'),it=R.id('theme.js'),ip=R.id('pixi.min.js');
  const add=(r,i)=>{R.refs.push(r);R.src.push(i)};add(live(512,512),iw);add(live(512,512),iw);add(dead,it);add(live(1000,1000),it);add(live(512,512),iw);add(live(64,64),ip);
  const c=D.cvs();eq(c[0],5);eq(R.refs.length,5);eq(R.src.length,5,'a forrás-tömb együtt tömörödik');eq(R.an[iw],3);eq(R.ap[it],1e6);
  D.cvbal('takarékos szint / saver level');const h=D.text(false),e=D.text(true);
  ok(/Vászon-mérleg \(takarékos szint \/ saver level után\): élő 5, összesen 1\.8 MP/.test(h),h.slice(-500));ok(/Canvas balance \(after takarékos szint \/ saver level\): 5 alive/.test(e));
  const a=h.indexOf('vászon-forrás theme.js: 1 db, 1 MP'),b=h.search(/vászon-forrás wchunk\.js: 3 db, 0\.80? MP/);ok(a>0&&b>a,'MP szerint csökkenő sorrend');ok(/canvas source pixi\.min\.js: 1 alive/.test(e));
  /* változás után 2 mp-cel (addigra az új vásznak létrejönnek): takarékos szint */
  const G=sb.Gov,cnt=()=>(D.text(false).match(/Vászon-mérleg/g)||[]).length,k0=cnt();D.P.lr=G.lr;D.poll(5000);G.lr=G.lr?0:1;D.poll(5100);eq(cnt(),k0,'azonnal még nem');D.poll(7200);eq(cnt(),k0+1);ok(/Vászon-mérleg \(takarékos szint/.test(D.text(false)));
  /* nagyítás: 25 %-nál nagyobb lépés */
  const oz=sb.ZM;sb.ZM={az:1};D.P.az=0;D.poll(8000);sb.ZM.az=1.1;D.poll(8100);D.poll(10500);eq(cnt(),k0+1,'kis nagyítás: nincs');sb.ZM.az=1.6;D.poll(10600);D.poll(12700);eq(cnt(),k0+2);ok(/Vászon-mérleg \(nagyítás \/ zoom után\)/.test(D.text(false)));sb.ZM=oz;
  D.snap('',13000);ok(/vásznak: élő \d+[\s\S]*vászon-forrás/.test(D.text(false).slice(-1500)),'a pillanatképben is (v7.22: utána M3 és 2D-környezet sorok)')}finally{R.on=on}});

t('D4: (e) GPU-bontás – „Pixi-világ ki” és „sütött darabok ki” szakasz a felbontás-szakaszok előtt; a sütött darabok az (e) alatt is futnak; HU/EN',()=>{
 const g=boot(),G=g.sb.GPUB,k=G.EL.map(e=>e[0]);ok(k.indexOf('pix')>0&&k.indexOf('wch')===k.indexOf('pix')+1&&k.indexOf('dpr15')===k.indexOf('wch')+1,k.join());
 eq(G.name(k.indexOf('pix'),'hu'),'Pixi-világ ki (render + beillesztés; a 2D rajzol, darabok nélkül)');eq(G.name(k.indexOf('wch'),'en'),'baked chunks off (live drawing)');
 G.start();G.at((2*k.indexOf('wch')+1)*4000+10);ok(G.off('wch')&&!G.off('pix'));G.stop();
 const ix=rd('index.html');ok(/GFX\.state==='run'&&!\(window\.GPUB&&GPUB\.off\('pix'\)\)&&!\(window\.FXG&&FXG\.wd&&FXG\.wd\('pix'\)\)/.test(ix),'a Pixi-világ feltétele');
 const wc=rd('js/wchunk.js');ok(/if\(W\.GPUB&&GPUB\.off\('wch'\)\)return false;if\(W\.FXG&&FXG\.wd&&FXG\.wd\('wch'\)\)return false;/.test(wc));ok(!/if\(W\.GPUB&&GPUB\.on\)return false/.test(wc),'nem a teljes bontás alatt');
 ok(/\(e\) GPU-bontás \(132 mp/.test(rd('js/diag.js'))&&/\(e\) GPU breakdown \(132 s/.test(rd('js/diag.js')))});

/* rajzmunka-őr modell (mint a Z112-ben): alap + felgyűlt rajzmunka; 'hlp' kulcs esetén a próba alatt a rajzmunka eltűnik */
const fxw2=()=>{const g=boot(),sb=g.sb,F=sb.FXG,S=g.T.S;S.set.fps=0;sb.DLOG.P.hz=120;F.reset();sb.DLOG.clear();return{g,sb,F}};
const wf2=(F,hlp,n,see)=>{for(let i=0;i<n;i++){const w=hlp&&F.wd(hlp)?0:60;F.wait(w);F.end(6+w);if(see)see(6+w)}};
t('D5: a rajzmunka-őr a játékbeli lépések után kipróbálja a sütött darabok és a Pixi-világ kikapcsolását – csak naplóz, a próba végén mindig visszaáll, egyszer fut',()=>{
 const{sb,F}=fxw2(),D=sb.FXGDATA,iw=D.W_STEPS.indexOf('wch'),ip=D.W_STEPS.indexOf('pix');ok(iw>=2&&ip===iw+1,'a játékbeli lépések után');
 let sw=0,sp=0;wf2(F,null,6000,()=>{if(F.wd('wch'))sw++;if(F.wd('pix'))sp++});ok(sw>10&&sp>10,'mindkét próba lefutott: '+sw+'/'+sp);
 eq(F.won[iw],0);eq(F.won[ip],0);eq(F.wbad[iw],1);eq(F.wbad[ip],1);ok(!F.wd('wch')&&!F.wd('pix'));
 const x=sb.DLOG.text(false),e=sb.DLOG.text(true);ok(/Rajzmunka-őr: diag\. próba: sütött darabok ki \(élő rajz\)/.test(x),x.slice(-900));ok(/darabok nélkül nem javult, visszaállítva [^\n]*\(képkocka a próba előtt [\d.]+ ms, alatta [\d.]+ ms\)/.test(x));
 ok(/diag\. próba: Pixi-világ ki \(Canvas2D rajzol\)/.test(x));ok(/Pixi-világ nélkül nem javult, visszaállítva/.test(x));ok(/Raster guard: diag\. próba: Pixi-világ ki[^\n]*\/ diag\. trial: Pixi world off \(Canvas2D draws\)/.test(e),e.slice(-600));
 const n=(sb.DLOG.text(false).match(/diag\. próba/g)||[]).length;wf2(F,null,3000);eq((sb.DLOG.text(false).match(/diag\. próba/g)||[]).length,n,'nem fut újra')});

t('D5: ha a próba alatt a képkockaidő javul, akkor is azonnal visszaáll (nincs megtartás) – a napló „JAVULT” sort ír; reset() után újra futhat',()=>{
 const{sb,F}=fxw2(),D=sb.FXGDATA,iw=D.W_STEPS.indexOf('wch');let on=0,maxRun=0,run=0;
 wf2(F,'wch',6000,fm=>{if(F.wd('wch')){on++;run+=fm;if(run>maxRun)maxRun=run}else run=0});ok(on>0);ok(maxRun<=D.SETTLE_MS+70,'a próba legfeljebb SETTLE_MS-ig tart (játékidő, ms): '+maxRun);
 eq(F.won[iw],0,'javulás után is visszaállt');eq(F.wbad[iw],1);ok(/darabok nélkül JAVULT, visszaállítva/.test(sb.DLOG.text(false)),sb.DLOG.text(false).slice(-600));ok(/IMPROVED without chunks, restored/.test(sb.DLOG.text(true)));
 F.reset();eq(F.wbad[iw],0);const s=rd('js/fxguard.js');ok(/if\(WDI\[i\]\)\{FXG\.won\[i\]=0;FXG\.wbad\[i\]=1;FXG\.wapply\(\);FXG\.wlog\(i,FXG\.fe<=FXG\.wtF\*D\.IMPROVE\?4:5,FXG\.fe,FXG\.wtF\);return\}/.test(s))});

group('Z115) v7.19: vonatindító teli depónál (kényszerített eladás), a teljesítmény-jelvény nem takarja a depó gombsorát');
const dpg=o=>{const g=boot();g.engineOn();const S=g.T.S;S.depth=0;S.x=0;S.st='idle';S.cash=1e6;S.bd={s:0,b:0,v:0,m:0};S.dp=o.dp||{};S.dq={};S.dpf={};S.dpp={};S.cg=o.cg||{};S.cq={};S.fin={};S.tw=o.tw||null;return g};
t('teli depó, rakomány a gépen, a vonat otthon: a fő gomb a vonatot indítja, eladás után visszavált kirakodásra',()=>{
 const g=dpg({dp:{'Homok':5000},cg:{'Homok':500}}),S=g.T.S,D=g.sb.DEP;eq(D.stock(),5000);const a=D.act();eq(a.k,'sell');eq(a.dis,0);ok(/^\{i:loco\} Vonat indítása – eladás /.test(a.t),a.t);
 const c0=S.cash;D.primary();ok(D.trainAway(),'a vonat elindult');ok(D.stock()<5000,'a depó készlete csökkent');ok(S.cash>c0,'kifizetve');eq(S.cg['Homok'],500,'a gép rakománya marad');
 const b=D.act();eq(b.k,'start','van hely: kirakodás');ok(/Kirakodás/.test(b.t))});
t('teli depó, a vonat úton: letiltott gomb a visszaérésig; nem teli depó: kirakodás; üres gép: eladás (régi viselkedés)',()=>{
 const n=Date.now();let g=dpg({dp:{'Homok':5000},cg:{'Homok':500},tw:{t0:n,t1:n+6e4,kg:1,cash:1}}),D=g.sb.DEP;let a=D.act();eq(a.k,'away');eq(a.dis,1);ok(/^\{i:loco\} A depó tele – a vonat úton… \d+ mp$/.test(a.t),a.t);
 g=dpg({dp:{'Homok':1000},cg:{'Homok':500}});a=g.sb.DEP.act();eq(a.k,'start');
 g=dpg({dp:{'Homok':1000},cg:{}});a=g.sb.DEP.act();eq(a.k,'sell');ok(/Vonat indítása – eladás/.test(a.t))});
t('határesetek: nincs eladható anyag, NaN és 0 kg-os készlet – nincs kivétel, mindig van szöveg',()=>{
 let g=dpg({dp:{'Nincs ilyen anyag':5000},cg:{'Homok':500}}),a=g.sb.DEP.act();eq(a.k,'none');eq(a.dis,1);eq(a.t,'A depó tele – nincs eladható anyag');
 g=dpg({dp:{'Homok':NaN},cg:{'Homok':500}});a=g.sb.DEP.act();ok(typeof a.t==='string'&&a.t.length>3);
 g=dpg({dp:{'Homok':0},cg:{'Homok':500}});a=g.sb.DEP.act();eq(a.k,'start');ok(/dpAct/.test(g.sb.DEP.bar()))});
t('angol szövegek és a jelvény helye a depó fülön',()=>{
 const g=boot(),en=g.sb.I18N_DICT;for(const k of['Vonat indítása – eladás','Vonat indítása – elszállítás','A depó tele – a vonat úton','A depó tele – nincs eladható anyag'])ok(typeof en[k]==='string'&&en[k].length>3,'EN: '+k);
 ok(/html\.dpon #perfC\.fx\{bottom:auto;top:calc\(env\(safe-area-inset-top,0px\) \+ 275px\);left:20px\}/.test(require('./css').legacy()))});
group('Z116) v7.19: kamera-korlát – a húzás legfeljebb 1,5 képernyő, a távolítás összesítve legalább 0,5×');
const lk=()=>{const g=boot(),L=g.sb.LOOK,C=g.sb.CAM,G=g.sb.Gov;L.reset();L.W0=400;L.H0=700;L.zo=1;L.z=1;L.cz=0;C.z=1;G.q=2;return{g,L,C,G}};
t('1,5 képernyőnél tovább húzva a kép a határon áll meg, mindkét irányban; kicsinyítve a határ világegységben nő, képernyőben 1,5 marad',()=>{
 const{L}=lk();eq(L.PAN_K,1.5);eq(L.ZMIN_TOT,.5);L.pan(5000,-5000);eq(L.px,600);eq(L.py,-1050);L.pan(-20000,20000);eq(L.px,-600);eq(L.py,1050);
 L.reset();L.zo=.5;L.pan(5000,5000);eq(L.px,1200);eq(L.py,2100);near(L.px*L.zo,1.5*L.W0,1e-9,'képernyőben 1,5');
 L.reset();L.zo=2;L.pan(5000,5000);eq(L.px,300);eq(L.py,525);L.reset();L.zo=1;L.pan(100,-50);eq(L.px,100);eq(L.py,-50,'a határon belül változatlan')});
t('W0 = H0 = 0 (első képkocka előtt): a LIM érvényes; NaN / Infinity bemenet után a kamera véges',()=>{
 const{L}=lk();L.W0=0;L.H0=0;L.pan(1e5,-1e5);eq(L.px,L.LIM);eq(L.py,-L.LIM);
 L.reset();L.W0=400;L.H0=700;L.zo=NaN;L.pan(1e5,0);eq(L.px,600,'hibás zo -> 1');L.zo=1;
 L.reset();L.pan(NaN,Infinity);eq(L.px,0);eq(L.py,1050);ok(isFinite(L.px)&&isFinite(L.py));
 L.reset();const z=L.z;L.zoomAt(NaN,10,10);eq(L.z,z);L.zoomAt(0,10,10);eq(L.z,z);L.zoomAt(-2,10,10);eq(L.z,z);
 L.zoomAt(1.5,NaN,Infinity);ok(isFinite(L.px)&&isFinite(L.py)&&isFinite(L.z)&&isFinite(L.zo));L.zoomAt(Infinity,10,10);eq(L.z,L.MAX);ok(isFinite(L.px)&&isFinite(L.py))});
t('összesített kicsinyítés: normál 0,5, távoli nézet (0,55×) 0,5/0,55, közeli kamera (2×) 0,25; gyenge minőségen a szigorúbb régi határ',()=>{
 const{L,C,G}=lk();eq(L.minZ(),.5);C.z=.55;near(L.minZ(),.5/.55,1e-12);L.zoomAt(1e-4,200,300);near(L.z*C.zoom(),.5,1e-9,'összesítve 0,5');
 C.z=2;eq(L.minZ(),.25);L.reset();L.zoomAt(1e-4,200,300);eq(L.z,.25);G.q=1;C.z=1;eq(L.minZ(),.5);G.q=0;eq(L.minZ(),.6);C.z=2;eq(L.minZ(),.3);
 G.q=2;C.z=.3;eq(L.minZ(),1,'legfeljebb 1: a nézelődés magától nem nagyít');C.z=NaN;eq(L.minZ(),.5,'hibás kamera -> 1');C.z=0;eq(L.minZ(),.5);C.z=Infinity;eq(L.minZ(),.5);C.z=1;L.reset()});
t('a ténylegesen kirajzolt kameraszorzó (LOOK.cz, Dioráma: CAM_ZMAX) számít, nem a nyers CAM.zoom(); a rajz írja',()=>{
 const{L,C}=lk();C.z=1.71;L.cz=1.14;near(L.minZ(),.5/1.14,1e-12);L.zoomAt(1e-4,200,300);near(L.z*L.cz,.5,1e-9,'összesítve 0,5 a kirajzolt kamerával');
 L.cz=NaN;near(L.minZ(),.5/1.71,1e-12,'hibás cz -> CAM.zoom()');L.cz=0;C.z=1;L.reset();
 ok(/LOOK\.zo=zo;LOOK\.W0=W0;LOOK\.H0=H0;LOOK\.cz=zo\/Math\.max\(1e-6,ds\*LOOK\.z\)/.test(rd('index.html')))});
t('a képkocka tartja a határt (forgatás / átméretezés / távoli nézet után), és visszahozza a távolítást a határig',()=>{
 const{L,C}=lk();L.pan(500,900);eq(L.px,500);eq(L.py,900);L.last=Date.now();L.W0=200;L.H0=300;L.frame(.016);eq(L.px,300);eq(L.py,450);
 C.z=.55;L.z=.5;L.last=Date.now();for(let i=0;i<120;i++)L.frame(.05);ok(L.z>.5/.55-.002&&L.z<=.5/.55+1e-9,'a határig visszajön');L.z=NaN;L.frame(.016);ok(isFinite(L.z));C.z=1;L.reset()});
t('noGC: a clampP, a minZ és a frame forrásában nincs foglalás; a mellékhatás leírva',()=>{
 const{L}=lk();for(const f of['clampP','minZ','frame']){const src=String(L[f]);ok(!/=>|\bnew\b|\[\]|\{\}/.test(src),f)}
 const h=rd('js/look.js');ok(/PAN_K/.test(h)&&/ZMIN_TOT/.test(h)&&/minitérkép/.test(h))});
group('Z117) v7.19 J3: a barlang fenekéről le lehet fúrni – nincs esés-hurok, az íves forduló végigmegy, a járatlista nem hízik');
/* a 2026-12-20-i telefonos mérés (kristálybarlang #22268): a fenék alá fúrt lyukból a CAVG.settle visszahúzott, a NET.physics D-ben visszaejtette */
const cry=g=>g.sb.CAV.near(-6000,6000,100,3000).find(k=>k.t==='cry');
const onFloor=(d,arc)=>{const g=boot({oldv:1}),S=g.T.S,c=cry(g),F=g.sb.CFL;S.u.d=d;g.engineOn();S.fuel=1e9;S.sbx=1;S.set.cut=0;S.set.arc=arc?1:0;S.set.abk=1;
 const x=c.x+3,f0=F.floor(c,x);S.x=x;S.depth=f0-.05;S.st='idle';S.ahd='D';S.tr=[['D',S.depth]];S.tn=[];S.hp=100;g.sb.CAVG.reset();g.sb.NET.falling=false;g.sb.NET.vz=0;g.sb.ARC.pl=null;
 g.frames(5,33.3);return{g,S,c,x,f0,N:g.sb.NET,A:g.sb.ARC}};
const fallN=(o,n)=>{let fb=0,pf=false;for(let i=0;i<n;i++){o.g.frames(1,33.3);const f=!!o.N.falling;if(f&&!pf)fb++;pf=f}return fb};
t('lefelé fúrás a fenékről gyenge, közepes és erős fúróval: 10 mp alatt nincs szabadesés, a gép halad, a járatlista legfeljebb 20 darabbal nő',()=>{
 for(const d of[3,5,7]){const o=onFloor(d,0),S=o.S;ok(o.c,'van kristálybarlang');o.g.T.go('D');const fb=fallN(o,300);
  eq(fb,0,'d='+d+': esések');ok(S.depth-o.f0>1,'d='+d+': lefelé haladt '+(S.depth-o.f0).toFixed(2)+' m');ok(S.tn.length<=20,'d='+d+': járatdarabok '+S.tn.length);ok(isFinite(S.depth)&&isFinite(S.x))}});
t('íves forduló a fenékről (függőlegesből balra): nincs szabadesés; közepes fúróval 10 mp alatt véget ér, gyenge fúróval is halad',()=>{
 {const o=onFloor(5,1),S=o.S;o.g.T.go('L');ok(o.A.pl,'ív indult');const fb=fallN(o,300);eq(fb,0,'esések');ok(!o.A.pl,'a forduló véget ért');ok(o.x-S.x>5,'balra haladt '+(o.x-S.x).toFixed(1)+' m');ok(S.tn.length<=40,'járatdarabok '+S.tn.length)}
 {const o=onFloor(3,1),S=o.S;o.g.T.go('L');const fb=fallN(o,300);eq(fb,0,'gyenge: esések');ok(S.depth-o.f0>1,'gyenge: haladt '+(S.depth-o.f0).toFixed(2)+' m')}});
t('a saját lyuka fölött álló gép: a lyukba egyszer esik, utána fúr, nincs ciklus; felfelé eső ív-szakaszon a régi szabály marad',()=>{
 const o=onFloor(5,0),S=o.S;o.g.T.go('D');o.g.frames(8,33.3);o.g.T.go('idle');o.g.frames(20,33.3);const d1=S.depth;o.g.T.go('D');const fb=fallN(o,300);
 ok(fb<=1,'esések: '+fb);ok(S.depth-d1>1,'fúr tovább');
 const p=onFloor(3,1),C=p.g.sb.CAVG;p.S.depth=p.f0+.2;p.S.st='L';p.A.pl={legs:[['L',1],['D',1]],i:0,rem:1,tgt:'D',cur:'L'};eq(C.settle(1/60),false,'lefelé ívben nem húz vissza');near(p.S.depth,p.f0+.2,1e-12);
 p.A.pl={legs:[['L',1],['U',1]],i:1,rem:1,tgt:'U',cur:'L'};p.S.st='U';p.S.tr=[['L',3]];C.settle(1/60);eq(p.S.st,'idle','felfelé eső ív-szakasz: a barlang megállítja (régi szabály)');p.A.pl=null;
 p.S.st='idle';p.S.depth=p.f0+.2;ok(C.settle(1/60)&&p.S.depth<p.f0+.2,'álló gépet a fenékre húz (régi szabály)')});
};
