/* js/dlog.js – v7.13 F: folyamatos diagnosztikai napló (DLOG).
   A játék indulásától rögzít egy ELŐRE LEFOGLALT körkörös pufferbe (tipizált tömbök): a bejegyzés felvétele nem foglal memóriát
   (noGC, CLAUDE.md 2.4); a szöveg csak másoláskor/megnyitáskor áll össze. Személyes adatot nem tárol (nincs böngésző-azonosító,
   nincs mentés, nincs név) – csak motor-, teljesítmény- és játékállapot-eseményeket.
   DLOG.add(kód, a, b, s): kód = DLOG.C.*, a/b szám, s rövid ÁLLANDÓ szöveg (internált; dinamikus szöveget csak ritka eseménynél adj).
   A képkockánkénti figyelés (poll) primitív értékeket hasonlít össze – nem foglal. */
(function(W){
'use strict';
/* v7.14: az fps-határ a cél képfrissítéshez igazodik (FPS_FRAC × cél: 120 -> 100, 60 -> 50, 30 -> 25); a cél a képkocka-korlát (MOB.fps),
   korlát nélkül (0 = a kijelző saját frissítése) a mért legjobb 1 mp-es ablak, 30-asra kerekítve (legalább 60).
   PROF_*: fps-esésnél önműködő 3 mp-es alrendszer-bontás (FPR), legfeljebb PROF_GAP_MS-onként; a Diagnosztika (c) mérése alatt nem indul. */
/* v7.19 K0 D2/D3: N 2048 -> 4096 (a 32 perces telefonos napló a fordulat előtti részt már felülírta volna a vászon-mérleg soraival);
   CVS_*: vászon-mérleg forrásonként (legfeljebb CVS_MAX forrásfájl, a pillanatképben a CVS_TOP legnagyobb), változás után CVB_MS-mal később;
   CVP_*: vászon-gyorsítás próba – friss, eldobható vásznakon, visszaolvasás nélkül; alap indulás után CVP_BASE_MS-mal, utána a rajzmunka-őr
   jelzésekor legfeljebb CVP_GAP_MS-onként; CVP_S1 forrás-, CVP_S2 célvászon-oldal (képpont), CVP_N rajz körönként, CVP_R kör (a legkisebb idő számít) */
const D=W.DLOGDATA||{N:4096,SN:400,HITCH_MS:50,HITCH_K:1.6,FPS_FRAC:.83,FPS_WIN_MS:1000,FPS_GAP_MS:5000,ERR_MERGE_MS:2000,GAP_MS:1000,PROF_MS:3000,PROF_GAP_MS:60000,PROF_TOP:3,SNAP_MS:60000,HSNAP_MS:10000,
 CVS_MAX:48,CVS_TOP:5,CVB_MS:2000,CVB_ZOOM:.25,CVP_BASE_MS:20000,CVP_GAP_MS:60000,CVP_S1:256,CVP_S2:512,CVP_N:16,CVP_R:3,CX_LOG:32,CVM_TOP:3,CVP_SLOW_MS:3,CVP_FAST_K:.25};
const N=D.N,SN=D.SN;
const now=()=>{try{return W.performance&&W.performance.now?W.performance.now():Date.now()}catch(e){return Date.now()}};
// a bejegyzés-mezők: idő (ms a felvétel kezdetétől), kód, két szám, internált szöveg indexe
const T=new Float64Array(N),C=new Uint16Array(N),A=new Float64Array(N),B=new Float64Array(N),X=new Int16Array(N),HM=new Float32Array(N),HS=new Float32Array(N),HE=new Float64Array(N);/* HE: az akadás vége (performance.now) – ehhez keresi ki a böngésző jelentését (core/engine/longframe.js) *//* v8.44: akadásnál a legnagyobb munka és a képkocka teljes számítása (ms) */
const STR=new Array(SN);for(let i=0;i<SN;i++)STR[i]='';const SIX=new Map();let sn=1;// 0 = üres szöveg
function intern(s){if(s==null||s==='')return 0;if(typeof s!=='string')s=String(s);const k=SIX.get(s);if(k!==undefined)return k;
 if(sn>=SN)return SN-1;// betelt: az utolsó rekesz gyűjti a többit
 const i=sn++;STR[i]=s.length>120?s.slice(0,120):s;SIX.set(s,i);if(sn>=SN)STR[SN-1]='…';return i}
// eseménykódok és szövegük (HU, EN); {a} {b} {s} helyettesítés csak a szöveg összeállításakor
const C_={START:1,ENGINE:2,GSTATE:3,GAPH:4,GADEC:5,HITCH:6,FPS:7,RS:8,LR:9,Q:10,ERR:11,TURN:12,CAVE:13,GRAV:14,MODEL:15,M3D:16,ARMOR:17,
 SURF:18,CACHE:19,VIS:20,EMEM:21,VIEW:22,PREWARM:23,NOTE:24,LOST:25,PROF:26,PROFU:27,ARRIVE:28,FXG:29,RG:30,RGT:31,ST_TN:32,ST_CH:33,ST_SV:34,ST_FX:35,ST_POS:36,ST_CV:37,ST_CVN:38,ST_HEAP:39,RSCAP:40,DGB:41,DGE:42,DGX:43,DGR:44,ST_CVS:45,CVB:46,CVP:47,CVP0:48,CVPG:49,ST_HT:50,ST_HT0:51,ST_FR:52,ST_FRR:53,CXL:54,CXR:55,ST_CX:56,CVPW:57,ST_CVM:58,ACCD:59,LKT:60,LKX:61,LKC:62,WALK:63};
const MSG=[];
MSG[C_.START]=['Felvétel indul{s}','Recording started{s}'];
MSG[C_.ENGINE]=['Motor: {s}','Engine: {s}'];
MSG[C_.GSTATE]=['Pixi-állapot: {s}','Pixi state: {s}'];
MSG[C_.GAPH]=['Motorválasztó fázis: {a} ({s})','Engine chooser phase: {a} ({s})'];
MSG[C_.GADEC]=['Motorválasztás eredménye: {s}','Engine decision: {s}'];
MSG[C_.HITCH]=['Akadás: {a} ms-os képkocka{b}','Hitch: {a} ms frame{b}'];
MSG[C_.FPS]=['Fps-esés: {a} fps (1 mp átlag, cél {b}){s}','Fps drop: {a} fps (1 s average, target {b}){s}'];
MSG[C_.RS]=['Felbontás-lépcső: {b} -> {a}','Resolution step: {b} -> {a}'];
/* v7.19 K0: induláskor és változáskor – a kijelző DPR-je és a felbontás-szabályozó legkisebb lépcsője (1 = legfeljebb 2×, 0 = natív) */
/* v7.19 K0: a Diagnosztika mérései a naplóban – melyik mérés és mikor (az (f) visszaolvasása a 2026-12-19-i naplóban összemosódott egy összeomlással) */
MSG[C_.DGB]=['Diagnosztika: mérés indul – {s}','Diagnostics: measurement starts – {s}'];
MSG[C_.DGE]=['Diagnosztika: mérés vége – {s} ({a} fps, {b} képkocka)','Diagnostics: measurement ends – {s} ({a} fps, {b} frames)'];
MSG[C_.DGX]=['Diagnosztika: mérés megszakítva – {s}','Diagnostics: measurement cancelled – {s}'];
MSG[C_.DGR]=['Diagnosztika: játéktér-vászon újraépítve ({s})','Diagnostics: world canvas rebuilt ({s})'];
MSG[C_.RSCAP]=['Felbontás-felső határ: legkisebb lépcső {a}, DPR {s}','Resolution cap: lowest step {a}, DPR {s}'];
MSG[C_.LR]=['Takarékos szint (Auto képfrissítésnél 30 fps): {b} -> {a}','Saver level (30 fps with automatic frame rate): {b} -> {a}'];
MSG[C_.Q]=['Grafikai minőség: {b} -> {a}','Graphics quality: {b} -> {a}'];
MSG[C_.ERR]=['HIBA: {s}{a}','ERROR: {s}{a}'];
MSG[C_.TURN]=['Fordulás: {s} {a}{b}','Turn: {s} {a}{b}'];
/* v7.26: a lemezkar fordulónkénti összesítője (js/blade.js LK.done); {s} = '!' megszakított forduló */
MSG[C_.LKT]=['Csuklós forduló{s}: R {a} m, {b} s','Articulated turn{s}: R {a} m, {b} s'];
MSG[C_.LKX]=['   · lemez befelé {a} m, kifelé {b} m','   · plate in {a} m, out {b} m'];
MSG[C_.LKC]=['   · kimart mélység {a} m, legkisebb sebességtényező {b}','   · cut depth {a} m, lowest speed factor {b}'];
MSG[C_.CAVE]=['Barlang: {s} (#{a}, {b} m)','Cave: {s} (#{a}, {b} m)'];
MSG[C_.GRAV]=['Gravitáció: {s} ({a} m, {b} m/s)','Gravity: {s} ({a} m, {b} m/s)'];
MSG[C_.MODEL]=['Gépkép: {s}','Machine look: {s}'];
MSG[C_.WALK]=['Körbejárás 3D-ben: átlag {a} fps, 50 ms-nál hosszabb képkocka: {b} db, {s}','3D walk-around: average {a} fps, frames over 50 ms: {b}, {s}'];
MSG[C_.M3D]=['Fordulási 3D modell: {s} (u3 {a})','Turn 3D model: {s} (u3 {a})'];
MSG[C_.ARMOR]=['Páncélszint: {b} -> {a}','Armour level: {b} -> {a}'];
MSG[C_.SURF]=['Felszín-újrarajzolás: {s}, {a} ms','Surface redraw: {s}, {a} ms'];
MSG[C_.CACHE]=['Gyorsítótár: {s} ({a})','Cache: {s} ({a})'];
MSG[C_.VIS]=['Lap: {s} ({a} mp szünet)','Page: {s} ({a} s pause)'];
MSG[C_.EMEM]=['Motor-emlék: {s}','Engine memory: {s}'];
MSG[C_.VIEW]=['Állapot: {s} ({a} m)','State: {s} ({a} m)'];
MSG[C_.PREWARM]=['Előre-építés: {s} ({a} m, {b} ms)','Prewarm: {s} ({a} m, {b} ms)'];
MSG[C_.NOTE]=['{s}','{s}'];
MSG[C_.LOST]=['GÉPVESZTÉS ({a} m): {s}','MACHINE LOST ({a} m): {s}'];
const KL=Object.freeze({fuel:'üzemanyag/fuel',impact:'becsapódás/impact',heat:'hő-nyomás/heat-pressure',lava:'láva/lava',other:'egyéb/other'});
MSG[C_.PROF]=['Képkocka-bontás ({s}): {a} fps, JS {b} ms/képkocka','Frame breakdown ({s}): {a} fps, JS {b} ms/frame'];
MSG[C_.PROFU]=['   · {s}: {a} ms/képkocka','   · {s}: {a} ms/frame'];
MSG[C_.ARRIVE]=['Érkezés a felszínre: leghosszabb képkocka {a} ms ({b} képkocka mérve)','Arrival at the surface: longest frame {a} ms ({b} frames measured)'];
MSG[C_.FXG]=['Effekt-őr: {s} ({a} ms/képkocka; határ {b} ms)','Effect guard: {s} ({a} ms/frame; limit {b} ms)'];
MSG[C_.RG]=['Rajzmunka-őr: {s} (felgyűlt rajzmunka {a} ms/képkocka; határ {b} ms)','Raster guard: {s} (pending raster work {a} ms/frame; limit {b} ms)'];MSG[C_.RGT]=['Rajzmunka-őr: {s} (képkocka a próba előtt {b} ms, alatta {a} ms)','Raster guard: {s} (frame time before the trial {b} ms, during it {a} ms)'];/* v7.18: a próba eredménye – a két képkockaidő, nem a határ *//* v7.18: a világkép visszavehető rétegei (js/fxguard.js) */
/* v7.19 K0: állapotkép – 60 mp-enként, HAZA indulásakor és a bázisra érkezéskor; a felhalmozódó állapot (járatok, sütött darabok, mentés,
   részecskék, fények) menete és a sandbox–normál különbség a naplóból olvasható. Az {s} mindig állandó szöveg (nem tölti meg a szövegtárat). */
MSG[C_.ST_TN]=['Állapotkép{s}: járatok {a} szakasz, {b} m összesen','State snapshot{s}: tunnels {a} segments, {b} m in total'];
MSG[C_.ST_CH]=['   · sütött darabok: mélyben (A+B) {a}, felszín közelében (C) {b}','   · baked chunks: deep (A+B) {a}, near the surface (C) {b}'];
MSG[C_.ST_SV]=['   · mentés {a} KB, tartalék darab-vászon {b}','   · save {a} KB, spare chunk canvases {b}'];
MSG[C_.ST_FX]=['   · részecskék {a}, fények {b}, időjárás: {s}','   · particles {a}, lights {b}, weather: {s}'];
MSG[C_.ST_POS]=['   · gép x {a} m, mélység {b} m, {s}','   · machine x {a} m, depth {b} m, {s}'];
/* v7.19 K0: a lassú állapot az app újraindításával megszűnik (telefonos mérés) – a futó appban halmozódik fel. A vásznak élete és a JS-memória: */
MSG[C_.ST_CV]=['   · vásznak: élő {a}, összesen {b} MP','   · canvases: {a} alive, {b} MP in total'];
MSG[C_.ST_CVN]=['   · új vásznak: {a} az előző állapotkép óta, {b} a felvétel eleje óta','   · new canvases: {a} since the previous snapshot, {b} since the recording started'];
/* v7.19 K0 D3: vászon-mérleg forrásonként (a vászon létrehozásakor a hívó fájl neve, egyszer) – a pillanatképben és a takarékos szint,
   a felbontás-lépcső, a grafikai minőség és a nagyítás változása után CVB_MS-mal */
MSG[C_.ST_CVS]=['   · vászon-forrás {s}: {a} db, {b} MP','   · canvas source {s}: {a} alive, {b} MP'];
MSG[C_.CVB]=['Vászon-mérleg ({s} után): élő {a}, összesen {b} MP','Canvas balance (after {s}): {a} alive, {b} MP in total'];
/* v7.19 K0 D2: vászon-gyorsítás próba – friss, eldobható vásznakon (a játéktér egyetlen vásznáról sincs visszaolvasás, getImageData sehol);
   a 2D rajz és a WebGL->2D másolás külön, mindkettő a legkisebb idő CVP_R körből; -1 = nem mérhető (pl. nem fut a Pixi) */
MSG[C_.CVP]=['Vászon-gyorsítás próba ({s}): 2D rajz {a} ms, WebGL->2D másolás {b} ms','Canvas acceleration probe ({s}): 2D drawing {a} ms, WebGL->2D copy {b} ms'];
MSG[C_.CVP0]=['   · az indításkori alap: 2D rajz {a} ms, WebGL->2D másolás {b} ms','   · baseline at start: 2D drawing {a} ms, WebGL->2D copy {b} ms'];
MSG[C_.CVPG]=['   · játékbeli Pixi-beillesztés (JS-idő) {a} ms/képkocka, felgyűlt rajzmunka {b} ms/képkocka','   · in-game Pixi composite (JS time) {a} ms/frame, pending raster work {b} ms/frame'];
/* v7.20 H1–H2 (melegedés): az akkumulátor hőmérséklete és az Android hőállapota (js/heat.js, natív ThermalProbe), a rajzolt képkockák
   száma az előző állapotkép óta és ebből a nyugalmiak (js/mobfit.js R1: nyugalmi 30 fps) */
MSG[C_.ST_HT]=['   · akkumulátor {a} °C, töltöttség {b}%, hőállapot: {s}','   · battery {a} °C, charge {b}%, thermal status: {s}'];
MSG[C_.ST_HT0]=['   · akkumulátor-hő: {s}','   · battery temperature: {s}'];
MSG[C_.ST_FR]=['   · rajzolt képkockák {a} ({b} mp alatt)','   · frames drawn {a} (in {b} s)'];
MSG[C_.ST_FRR]=['   · ebből nyugalmi {a} ({b}%), nyugalmi korlát {s}','   · of which at rest {a} ({b}%), rest cap {s}'];
/* v7.22 M1: 2D-vászon környezetvesztése és visszaállása (contextlost / contextrestored) – a létrehozáskor bekötött és a lapon lévő
   vásznakon; az első CX_LOG esemény külön sorban, utána csak a számlálók (állapotképben) */
MSG[C_.CXL]=['2D-vászon környezete elveszett ({s}): {a}. vesztés, eddig {b} visszaállítás','2D canvas context lost ({s}): loss #{a}, {b} restores so far'];
MSG[C_.CXR]=['2D-vászon környezete visszaállt ({s}): {b}. visszaállítás, eddig {a} vesztés','2D canvas context restored ({s}): restore #{b}, {a} losses so far'];
MSG[C_.ST_CX]=['   · 2D-környezet: {a} vesztés, {b} visszaállítás; a játéktér vászna: {s}','   · 2D context: {a} losses, {b} restores; the play-area canvas: {s}'];
/* v7.22 M2: a próba második változata kifejezett willReadFrequently:false beállítással (a Chrome dokumentumszintű gyorsítás-tiltása
   csak a beállítás nélküli vásznakra hat) */
MSG[C_.CVPW]=['   · kifejezett willReadFrequently:false vásznon: 2D rajz {a} ms (indításkori alap {b} ms)','   · on an explicit willReadFrequently:false canvas: 2D drawing {a} ms (baseline at start {b} ms)'];
/* v7.22 M3: az előző állapotkép óta létrehozott vásznak forrásonként (a legtöbbet létrehozó CVM_TOP forrás) */
MSG[C_.ST_CVM]=['   · új vásznak forrása {s}: {a} db az előző állapotkép óta','   · new canvas source {s}: {a} since the previous snapshot'];
/* v7.23 F3: a Chrome dokumentumszintű gyorsítás-tiltása – az alap (beállítás nélküli) próbavászon lassú, a willReadFrequently:false gyors */
MSG[C_.ACCD]=['Chrome dokumentumszintű gyorsítás-tiltás észlelve: beállítás nélküli vásznon 2D rajz {a} ms, willReadFrequently:false vásznon {b} ms{s}',
 'Chrome document-wide acceleration switch-off detected: 2D drawing {a} ms on a canvas without the setting, {b} ms with willReadFrequently:false{s}'];
MSG[C_.ST_HEAP]=['   · JS-memória {a} MB (korlát {b} MB)','   · JS memory {a} MB (limit {b} MB)'];
const DGN=Object.freeze({quick:'gyors mérés / quick test',depot:'(a) depó / (a) depot',reopen:'(b) újranyitás / (b) reopen',play:'(c) tartós játék / (c) sustained play',gpu:'(e) GPU-bontás / (e) GPU breakdown',flush:'(f) öblítő bontás / (f) flushed breakdown'});
const CVBS=Object.freeze({lr:'takarékos szint / saver level',rs:'felbontás-lépcső / resolution step',q:'grafikai minőség / graphics quality',zoom:'nagyítás / zoom'});
const THS=Object.freeze(['nincs adat/no data','nincs/none','enyhe/light','közepes/moderate','súlyos/severe','kritikus/critical','vészhelyzet/emergency','leállás/shutdown']);
const THP=Object.freeze(THS.map(x=>x+' · töltőn/charging'));
const WXL=Object.freeze(['napsütés/sun','eső/rain','vihar/storm','havazás/snow']);
// a kódok 'jó' szövegei (állandók – nem foglalnak)
const LAB={turn:['ív','arc'],ev:['indul','start'],end:['vége','end']};
const DLOG={C:Object.freeze(C_),N,
 i:0,n:0,drop:0,t0:now(),w0:Date.now(),on:true,
 // a 3D ablak zárásakor (ui/screens/walk.js): f = {n képkocka, s összidő mp, j akadás}, q = képpont-szorzó
 walk(f,q){if(f&&f.n>0&&f.s>0)DLOG.add(C_.WALK,Math.round(f.n/f.s),f.j|0,'x'+(Math.round(q*100)/100||1))},
 // rövid megjegyzés ritka eseményről (js/revive.js)
 note(s){return DLOG.add(C_.NOTE,0,0,s)},
 add(code,a,b,s){if(!DLOG.on)return;const k=DLOG.i;T[k]=now()-DLOG.t0;C[k]=code|0;A[k]=+a||0;B[k]=+b||0;X[k]=intern(s);HM[k]=HS[k]=0;
  DLOG.i=(k+1)%N;if(DLOG.n<N)DLOG.n++;else DLOG.drop++;return k},
 // ugyanaz a hiba rövid időn belül: csak a számláló nő (az 'a' mező), új bejegyzés nem
 err(s){if(!s)return;const t=now()-DLOG.t0,l=(DLOG.i+N-1)%N,si=intern(s);
  if(DLOG.n&&C[l]===C_.ERR&&X[l]===si&&t-T[l]<D.ERR_MERGE_MS){A[l]++;T[l]=t;return l}return DLOG.add(C_.ERR,1,0,s)},
 // akadás: az 1 mp-en belüli egymás utáni akadások egy sorba kerülnek (a = a legnagyobb, b = darabszám), így a napló nem telik meg
 hitch(dt,t){const l=(DLOG.i+N-1)%N,tt=t-DLOG.t0;if(DLOG.n&&C[l]===C_.HITCH&&tt-T[l]<D.FPS_WIN_MS){if(dt>A[l]){A[l]=Math.round(dt);HE[l]=t;DLOG.job(l)}B[l]++;return l}const k=DLOG.add(C_.HITCH,Math.round(dt),1,'');if(k!==undefined){HE[k]=t;DLOG.job(k)}return k},
 // v8.44: mi futott közben (js/hitchjob.js)
 job(k){const H=W.HJOB;if(!H)return;const s=H.name();X[k]=intern(s);HM[k]=s?H.out:0;HS[k]=H.js},
 clear(){DLOG.i=0;DLOG.n=0;DLOG.drop=0;DLOG.t0=now();DLOG.w0=Date.now();DLOG.add(C_.START,0,0,'')},
 ver(){let v='?';try{v=String(VER)}catch(e){}return 'v'+v},
 // a k-adik legrégebbi bejegyzés (0 = legrégebbi) puffer-indexe
 at(k){return(DLOG.i-DLOG.n+k+N)%N},
 entry(k){const j=DLOG.at(k);return{t:T[j],c:C[j],a:A[j],b:B[j],s:STR[X[j]]||''}},// csak teszthez/másoláshoz (foglal)
 dur(){return Math.max(0,now()-DLOG.t0)},
 // --- szöveg (csak másoláskor) ---
 p2(v){return(v<10?'0':'')+v},
 clock(ms){const d=new Date(DLOG.w0+ms),p=DLOG.p2,m=d.getMilliseconds();return p(d.getHours())+':'+p(d.getMinutes())+':'+p(d.getSeconds())+'.'+(m<10?'00':m<100?'0':'')+m},
 /* v7.14: tizedmásodpercre kerekítve egész számokkal (a régi „+03:010.0” / „+00:60.0” hiba nélkül); 100 perc fölött is helyes */
 since(ms){const ds=Math.round((ms>0&&isFinite(ms)?ms:0)/100),m=Math.floor(ds/600),r=ds-m*600,sc=Math.floor(r/10);return '+'+(m<10?'0':'')+m+':'+(sc<10?'0':'')+sc+'.'+(r-sc*10)},
 span(ms){const s=Math.round(Math.max(0,ms)/1e3),h=Math.floor(s/3600),m=Math.floor(s%3600/60),r=s%60,p=DLOG.p2;return(h?h+':'+p(m):String(m))+':'+p(r)},
 num(v){return!isFinite(v)?'?':Math.abs(v)>=100||v===Math.round(v)?String(Math.round(v)):v.toFixed(Math.abs(v)<1?2:1)},
 line(k,en){const j=DLOG.at(k),m=MSG[C[j]]||['#{a}','#{a}'],s=STR[X[j]]||'',ci=en?1:0;let a=DLOG.num(A[j]);
  let b=DLOG.num(B[j]);if(C[j]===C_.HITCH)b=(B[j]>1?(en?' (worst of '+Math.round(B[j])+' within 1 s)':' (a legnagyobb '+Math.round(B[j])+' közül, 1 mp-en belül)'):'')+(HS[j]>0?(en?' · JS ':' · számítás ')+Math.round(HS[j])+' ms':'')+(s?(en?' · during: ':' · közben: ')+s+' '+Math.round(HM[j])+' ms':'')+(W.LFRC?LFRC.text(HE[j]-A[j],HE[j],en):'');
  if(C[j]===C_.ERR)a=A[j]>1?' (x'+Math.round(A[j])+')':'';else if(C[j]===C_.TURN){a=A[j]?LAB.ev[ci]:LAB.end[ci];b=!A[j]&&B[j]>0?(en?' – '+Math.round(B[j])+' state changes merged':' – '+Math.round(B[j])+' állapotváltás összevonva'):''}
  else if(C[j]===C_.FPS)b=DLOG.num(B[j]);
  else if(C[j]===C_.FPS&&!s)a=DLOG.num(A[j]);
  return '['+DLOG.clock(T[j])+'] '+DLOG.since(T[j])+'  '+m[ci].replace('{a}',a).replace('{b}',b).replace('{s}',s)},
 text(en){if(en==null)en=DLOG.en();const L=(h,e)=>en?e:h,d=DLOG.dur(),o=[];
  o.push(L('DrillBear™ diagnosztikai napló','DrillBear™ diagnostic log')+' – '+DLOG.ver());
  o.push(L('Felvétel kezdete: ','Recording started: ')+new Date(DLOG.w0).toISOString().replace('T',' ').slice(0,19)+' UTC');
  o.push(L('Felvétel teljes időtartama: ','Total recording time: ')+DLOG.span(d)+' ('+Math.round(d/1e3)+L(' mp',' s')+')');
  o.push(L('Bejegyzések: ','Entries: ')+DLOG.n+(DLOG.drop?L(' (a legrégebbi ',' (oldest ')+DLOG.drop+L(' felülírva)',' overwritten)'):'')+' / '+N);
  let g='';try{const G=W.GFX;g=(G?G.active+'/'+G.state:'?')+(W.Gov?' rs '+Gov.rs+' lr '+Gov.lr+' c60 '+(Gov.c60|0)+' q '+Gov.q:'')+(W.DBG?' · '+Math.round(DBG.fps)+' fps':'')}catch(e){}
  o.push(L('Most: ','Now: ')+g);
  {const tc=DLOG.turns();o.push(L('Fordulások: ','Turns: ')+'ARC '+tc[0]+' · GRID '+tc[1]+' · PIVOT '+tc[2]+L(' (összevont állapotváltás: ',' (merged state changes: ')+tc[3]+')')}
  o.push(L('(Személyes adatot nem tartalmaz.)','(Contains no personal data.)'));o.push('');
  for(let k=0;k<DLOG.n;k++)o.push(DLOG.line(k,en));return o.join('\n')},
 en(){try{return!!(W.I18N&&I18N.lang!=='hu')}catch(e){return false}},
 // v7.14: a fordulások összesítője: [ARC, GRID, PIVOT indulások, összevont állapotváltások] (csak másoláskor számol)
 turns(){const o=[0,0,0,0],a=intern('ARC'),g=intern('GRID'),p=intern('PIVOT');for(let k=0;k<DLOG.n;k++){const j=DLOG.at(k);if(C[j]!==C_.TURN)continue;if(A[j]){if(X[j]===a)o[0]++;else if(X[j]===g)o[1]++;else if(X[j]===p)o[2]++}else o[3]+=B[j]}return o},
 // v7.14: a cél képfrissítés (fps) – a képkocka-korlát, vagy korlát nélkül a mért legjobb ablak (legalább 60)
 /* akadás küszöbe (ms) p ms-os szándékos képkockaidőnél; 0: nincs korlát */
 hitchLim(p){return p>0?Math.max(D.HITCH_MS,p*D.HITCH_K):D.HITCH_MS},
 target(){let f=60;try{if(W.MOB&&MOB.fps)f=MOB.fps();/* v7.20 R1: nyugalomban a nyugalmi korlát a cél */if(W.MOB&&(MOB.rs||MOB.sv)&&MOB.lim){const l=MOB.lim();return f>0?Math.min(f,l):l}}catch(e){}if(f>0)return f;const h=DLOG.P.hz;return h>=60?h:60},
 // v7.14: gépvesztés (index.html strand) – ritka esemény, a szöveg az ok
 /* v7.15: az ok kategóriája (k) és becsapódásnál a sebesség (v, m/s) és a páncél tűrése (tol, m/s) is – a robbanás (DMG.explode) ágából is hívódik */
 lost(why,d,k,v,tol){const L=KL[k]||'';let s=String(why||'?');if(L)s='['+L+'] '+s;const vv=+v;if(vv>0&&isFinite(vv))s+=' (v '+(Math.round(vv*10)/10)+' m/s'+(+tol>0?', tűrés/tolerance '+(Math.round(+tol*10)/10)+' m/s':'')+')';DLOG.add(C_.LOST,Math.round(+d||0),0,s)},
 // v7.15: strand() szövegéből az ok kategóriája (a régi hívók k nélkül jönnek)
 kind(why){const w=String(why||'');return /üzemanyag/i.test(w)?'fuel':/becsapód/i.test(w)?'impact':/páncél|hő|nyomás/i.test(w)?'heat':'other'},
 // v7.14: fps-esésnél önműködő képkocka-bontás (FPR) – indítás / zárás és naplózás
 profStart(t){const F=W.FPR,P=DLOG.P;if(!F||F.on||P.pe>0||(W.DIAG&&DIAG.busy)||t-P.pt<D.PROF_GAP_MS&&P.pt>0)return false;try{F.start();P.pe=t+D.PROF_MS;P.pt=t;return true}catch(e){return false}},
 profEnd(){const F=W.FPR,P=DLOG.P;P.pe=0;if(!F||(W.DIAG&&DIAG.busy))return;/* közben a Diagnosztika átvette a profilozót: az övé marad */let r=null;try{r=F.stop()}catch(e){r=null}if(!r)return;
  for(const key of['fall','other']){const q=r[key];if(!q||!(q.frames>0))continue;DLOG.add(C_.PROF,Math.round(q.fps*10)/10,Math.round(q.jsMs*10)/10,key==='fall'?'zuhanás/falling':'egyéb/other');
   DLOG.add(C_.PROFU,Math.round(q.waitMs*10)/10,0,'GPU / böngésző / várakozás – GPU / browser / wait');const tp=q.top||[];for(let i=0;i<tp.length&&i<D.PROF_TOP;i++)DLOG.add(C_.PROFU,Math.round(tp[i].ms*100)/100,0,tp[i].k)}},
 copy(btn){const txt=DLOG.text(),en=DLOG.en(),ok=()=>{if(btn)btn.textContent=en?'Copied':'Másolva'},bad=()=>{if(btn)btn.textContent=en?'Cannot copy – select the text':'Nem másolható – jelöld ki a szöveget'};
  const fb=()=>{const d=W.document;try{const ta=d.createElement('textarea');ta.value=txt;ta.setAttribute('readonly','');ta.style.cssText='position:fixed;left:-9999px;top:0';d.body.appendChild(ta);ta.select();const r=d.execCommand&&d.execCommand('copy');ta.remove();if(r)ok();else bad()}catch(e){bad()}};
  try{const c=W.navigator&&W.navigator.clipboard;if(c&&c.writeText)c.writeText(txt).then(ok,fb);else fb()}catch(e){fb()}return txt},
 show(){const d=W.document;if(!d||!d.body||!d.createElement)return;let m=d.getElementById('dlogDlg');if(m)m.remove();const en=DLOG.en(),L=(h,e)=>en?e:h;
  m=d.createElement('div');m.id='dlogDlg';m.className='natDlgX';m.setAttribute('role','dialog');
  m.style.cssText='position:fixed;inset:0;z-index:400;display:flex;align-items:center;justify-content:center;background:#000a;padding:10px';
  m.innerHTML='<div class="nd" style="width:min(100%,620px);background:#15120e;border:1px solid #6b5636;border-radius:12px;padding:10px;color:#f0e6d2"><button type="button" class="du-btn du-btn--secondary du-btn--icon du-btn--compact xb" aria-label="Bezár" data-x2>{i:close}</button>'
   +'<div style="font-weight:600;margin-bottom:6px" data-h></div><pre data-t style="white-space:pre-wrap;font:12px/1.35 ui-monospace,monospace;max-height:60vh;overflow:auto;margin:0;user-select:text;-webkit-user-select:text"></pre>'
   +'<div class="nb" style="margin-top:8px;display:flex;gap:6px;flex-wrap:wrap"><button type="button" class="du-btn du-btn--primary b" data-c></button><button type="button" class="du-btn du-btn--secondary b" data-r></button><button type="button" class="du-btn du-btn--secondary b" data-x></button></div></div>';
  d.body.appendChild(m);const P=m.querySelector('[data-t]'),H=m.querySelector('[data-h]'),bc=m.querySelector('[data-c]'),br=m.querySelector('[data-r]'),bx=m.querySelector('[data-x]');
  const fill=()=>{P.textContent=DLOG.text(en);H.textContent=L('Diagnosztikai napló – ','Diagnostic log – ')+DLOG.span(DLOG.dur())+' · '+DLOG.n+L(' bejegyzés',' entries');P.scrollTop=P.scrollHeight};
  bc.textContent=L('Másolás','Copy');br.textContent=L('Frissítés','Refresh');bx.textContent=L('Bezár','Close');
  bc.onclick=()=>DLOG.copy(bc);br.onclick=fill;bx.onclick=()=>m.remove();const b2=m.querySelector('[data-x2]');if(b2)b2.onclick=bx.onclick;m.onclick=e=>{if(e&&e.target===m)m.remove()};fill();return m},
 /* v7.19 K0: állapotkép (ritka: 60 mp-enként és eseménykor) – a járatlista egyszeri bejárása, foglalás nélkül; tag: állandó szöveg */
 /* v7.19 K0: a Diagnosztika hívja (nem képkockánként): k = 'b' indul, 'e' vége, 'x' megszakítva, 'r' vászon-újraépítés */
 diag(k,mode,a,b){const n=DGN[mode]||'?';if(k==='b')DLOG.add(C_.DGB,0,0,n);else if(k==='e')DLOG.add(C_.DGE,+a||0,+b||0,n);else if(k==='x')DLOG.add(C_.DGX,0,0,n);else if(k==='r')DLOG.add(C_.DGR,0,0,mode==='w'?'világpuffer, effekt-pufferek, látható vászon / world buffer, effect buffers, visible canvas':'világpuffer, effekt-pufferek / world buffer, effect buffers')},
 /* ---- v7.19 K0 D3: vászon-mérleg ---- */
 cvq(t,s){if(!CVR.on)return;DLOG.P.cbT=(t>0?t:now())+D.CVB_MS;DLOG.P.cbS=s},
 cvbal(s){if(!CVR.on||!DLOG.cvs)return;const c=DLOG.cvs();DLOG.add(C_.CVB,c[0],Math.round(c[1]/1e5)/10,s||'');DLOG.cvtop()},
 /* a legtöbb képpontot foglaló CVS_TOP forrás (a cvs() után; előre lefoglalt tömbök, rendezés és foglalás nélkül) */
 /* v7.22 M3: az előző állapotkép óta létrehozott vásznak forrásonként – a legtöbbet létrehozó CVM_TOP forrás, utána nullázás (nincs foglalás) */
 cvnew(){const mk=CVR.mk,pm=CVR.pm,m=CVR.nm.length;pm.fill(0);
  for(let j=0;j<D.CVM_TOP;j++){let bi=-1;for(let i=0;i<m&&i<D.CVS_MAX;i++)if(!pm[i]&&mk[i]>0&&(bi<0||mk[i]>mk[bi]))bi=i;if(bi<0)break;pm[bi]=1;DLOG.add(C_.ST_CVM,mk[bi],0,CVR.nm[bi])}
  mk.fill(0)},
 cvtop(){const an=CVR.an,ap=CVR.ap,pk=CVR.pk,m=CVR.nm.length;pk.fill(0);
  for(let q=0;q<D.CVS_TOP;q++){let bi=-1,bv=-1;for(let i=0;i<m;i++){if(pk[i]||!an[i])continue;if(ap[i]>bv){bv=ap[i];bi=i}}if(bi<0)break;pk[bi]=1;DLOG.add(C_.ST_CVS,an[bi],Math.round(ap[bi]/1e5)/10,CVR.nm[bi])}},
 /* ---- v7.19 K0 D2: vászon-gyorsítás próba ----
    Mit mér: mennyibe kerül egy FRISS 2D vászonra kiadott rajzmunka végrehajtása (2D), ill. a futó Pixi WebGL-vásznának egy darabja
    egy friss 2D vászonra (WebGL->2D). A Chrome a 2D vászon rajzparancsait halasztva hajtja végre; a végrehajtást itt nem visszaolvasás,
    hanem rajzolási lánc kényszeríti: a mért vásznat egy 1×1-es friss nyelővászonra másoljuk (forrásként használva a böngészőnek a
    felgyűlt munkát végre kell hajtania). Gyorsított vásznon ez a parancsok átadása a GPU-nak (olcsó), gyorsítás nélküli vásznon a
    raszterezés a fő szálon fut le, a WebGL-kép pedig GPU->CPU másolással jön át (drága) – az indításkori alaphoz mért ugrás ezt mutatja.
    Biztonság: minden vászon friss, eldobható, független (a végén width = 0); getImageData / toBlob / toDataURL sehol; a játéktér,
    a világpuffer és az effekt-pufferek egyikét sem használja; a Pixi-vászon csak forrás (ugyanaz a művelet, mint a GW.draw beillesztése,
    egy kisebb darabbal), új WebGL-környezetet nem nyit (futó Pixi mellett mobilon a Pixi elveszítheti a sajátját, vö. js/diag.js gpu()).
    A (c)/(e) mérés alatt és háttérben nem fut; a futás a képkockán kívül (setTimeout), percenként legfeljebb egyszer. */
 Q:{base:false,b2:-1,bg:-1,bw:-1,pend:false,lt:-1e9,n:0},
 /* a 2D-rajz időzítése: CVP_R kör × CVP_N elforgatott rajz a célvászonra, majd a célvászon 1×1-es nyelőre (a legkisebb idő, ms) */
 cvt(src,dx,dst,kx,S1,S2){let t2=Infinity;for(let k=0;k<D.CVP_R;k++){const t0=now();
   for(let i=0;i<D.CVP_N;i++){const a=(i+k*D.CVP_N)*.37,c=Math.cos(a)*1.5,s=Math.sin(a)*1.5;dx.setTransform(c,s,-s,c,S2/2,S2/2);dx.globalAlpha=.6;dx.drawImage(src,-S1/2,-S1/2)}
   dx.setTransform(1,0,0,1,0,0);dx.globalAlpha=1;kx.drawImage(dst,0,0,1,1,0,0,1,1);const e=now()-t0;if(e<t2)t2=e}return t2},
 cvp(kind){const Q=DLOG.Q,t=now(),d=W.document;if(Q.pend)return false;if(kind!=='base'&&(!Q.base||t-Q.lt<D.CVP_GAP_MS))return false;
  if(W.DIAG&&DIAG.busy)return false;if(!d||!d.createElement||d.hidden)return false;Q.pend=true;Q.lt=t;
  const run=()=>{Q.pend=false;try{DLOG.cvpRun(kind)}catch(e){}};if(typeof W.setTimeout==='function')W.setTimeout(run,0);else run();return true},
 cvpRun(kind){const Q=DLOG.Q,d=W.document;if(!d||!d.createElement||d.hidden||(W.DIAG&&DIAG.busy))return null;const S1=D.CVP_S1,S2=D.CVP_S2,cs=[];
  const mk=(w,h)=>{const c=d.createElement('canvas');c.width=w;c.height=h;cs.push(c);return c};
  let r=null;CVR.tag='D2 próba/probe';
  try{const src=mk(S1,S1),dst=mk(S2,S2),snk=mk(1,1),dg=mk(S2,S2);CVR.tag='';
   /* v7.23 F3: az alap változat a js/cv2d.js burkolóját megkerülve, beállítás nélkül kéri a 2D-környezetet (ez mutatja a tiltást) */
   const G2=c=>W.CV2D&&CV2D.raw?CV2D.raw(c):c.getContext('2d'),sx=G2(src),dx=G2(dst),kx=G2(snk),gx=G2(dg);if(!sx||!dx||!kx||!gx)return null;
   // állandó forráskép: színátmenet és foltok (a próba minden futásnál ugyanazt rajzolja)
   const gr=sx.createLinearGradient(0,0,S1,S1);gr.addColorStop(0,'#6b4a2a');gr.addColorStop(1,'#c9a56a');sx.fillStyle=gr;sx.fillRect(0,0,S1,S1);
   for(let i=0;i<24;i++){sx.fillStyle=i&1?'rgba(0,0,0,.25)':'rgba(255,255,255,.2)';sx.beginPath();sx.arc((i*37)%S1,(i*53)%S1,8+(i%5)*4,0,6.2832);sx.fill()}
   // előkészítés a mérés előtt: a forrás rajza lefut, a cél- és nyelővásznak tárhelye létrejön (az első használat költsége nem számít)
   kx.drawImage(src,0,0,1,1,0,0,1,1);dx.fillRect(0,0,1,1);kx.drawImage(dst,0,0,1,1,0,0,1,1);gx.fillRect(0,0,1,1);kx.drawImage(dg,0,0,1,1,0,0,1,1);
   const t2=DLOG.cvt(src,dx,dst,kx,S1,S2);
   /* v7.22 M2: ugyanez kifejezett willReadFrequently:false vásznakon (külön, friss forrás-, cél- és nyelővászon) */
   let tw=-1;{const o={willReadFrequently:false};CVR.tag='D2 próba/probe';const s2=mk(S1,S1),d2=mk(S2,S2),k2=mk(1,1);CVR.tag='';
    const sy=s2.getContext('2d',o),dy=d2.getContext('2d',o),ky=k2.getContext('2d',o);
    if(sy&&dy&&ky){sy.drawImage(src,0,0);ky.drawImage(s2,0,0,1,1,0,0,1,1);dy.fillRect(0,0,1,1);ky.drawImage(d2,0,0,1,1,0,0,1,1);tw=DLOG.cvt(s2,dy,d2,ky,S1,S2)}}
   let tg=-1;const G=W.GFX,v=G&&G.state==='run'?G.view:null;
   if(v&&v.width>=2&&v.height>=2){const w=Math.min(S2,v.width|0),h=Math.min(S2,v.height|0);tg=Infinity;
    for(let k=0;k<D.CVP_R;k++){const t0=now();gx.drawImage(v,0,0,w,h,0,0,w,h);kx.drawImage(dg,0,0,1,1,0,0,1,1);const e=now()-t0;if(e<tg)tg=e}}
   r={d2:Math.round(t2*100)/100,gl:tg>=0&&isFinite(tg)?Math.round(tg*100)/100:-1,dw:tw>=0&&isFinite(tw)?Math.round(tw*100)/100:-1}}
  catch(e){r=null}
  finally{CVR.tag='';for(let i=0;i<cs.length;i++){try{cs[i].width=cs[i].height=0}catch(e){}}}
  if(!r||!isFinite(r.d2))return null;Q.n++;
  if(kind==='base'){Q.base=true;Q.b2=r.d2;Q.bg=r.gl;Q.bw=r.dw;DLOG.add(C_.CVP,r.d2,r.gl,'alap, indításkor / baseline at start');DLOG.add(C_.CVPW,r.dw,r.dw,'')}
  else{DLOG.add(C_.CVP,r.d2,r.gl,kind==='rg'?'rajzmunka-őr jelzése / raster guard alert':'kézi / manual');DLOG.add(C_.CVP0,Q.b2,Q.bg,'');DLOG.add(C_.CVPW,r.dw,Q.bw,'');
   if(r.d2>=D.CVP_SLOW_MS&&r.dw>=0&&r.dw<=r.d2*D.CVP_FAST_K)DLOG.add(C_.ACCD,r.d2,r.dw,W.CV2D&&CV2D.on?' – a játék vásznai (js/cv2d.js) gyorsítva maradnak / the game canvases stay accelerated':' – a js/cv2d.js burkoló NEM fut / the js/cv2d.js wrapper is NOT active')}
  let gb=-1,fw=-1;try{const g=W.GW;if(g&&g.bn>0&&isFinite(g.bl))gb=Math.round(g.bl*100)/100}catch(e){}try{const f=W.FXG;if(f&&isFinite(f.w))fw=Math.round(f.w*10)/10}catch(e){}
  DLOG.add(C_.CVPG,gb,fw,'');return r},
 snap(tag,t){const P=DLOG.P;P.sn=t>0?t:now();const S_=typeof S!=='undefined'?S:W.S;if(!S_)return;
  const tn=Array.isArray(S_.tn)?S_.tn:null;let n=0,len=0;if(tn)for(let i=0;i<tn.length;i++){const g=tn[i];if(!g)continue;n++;const d=Math.abs(g[2]-g[0])+Math.abs(g[3]-g[1]);if(d>0&&isFinite(d))len+=d}
  DLOG.add(C_.ST_TN,n,Math.round(len),tag||'');
  const H=W.WCH;DLOG.add(C_.ST_CH,H?H.A.map.size+H.B.map.size:-1,H&&H.C?H.C.map.size:-1,'');
  const sv=W.Save&&Save.len>0?Math.round(Save.len/1024):-1;DLOG.add(C_.ST_SV,sv,H&&H.pn?H.pn():-1,'');
  let np=-1;try{if(typeof pr!=='undefined'&&pr)np=pr.length}catch(e){np=-1}
  let B=null;try{B=typeof DBG!=='undefined'?DBG:W.DBG}catch(e){B=null}const X_=W.HWX;let wx=-1;if(X_&&typeof X_.cur==='number')wx=X_.nxt>=0&&X_.f>.5?X_.nxt:X_.cur;
  DLOG.add(C_.ST_FX,np,B&&B.ltn>=0?B.ltn:-1,wx>=0&&wx<4?WXL[wx]:'-');
  let sb=false;try{sb=!!(W.SBX&&SBX.on())}catch(e){sb=false}DLOG.add(C_.ST_POS,Math.round(+S_.x||0),Math.round(+S_.depth||0),sb?'sandbox':'normál mód/normal mode');
  const R=DLOG.CVR;if(R&&R.on&&DLOG.cvs){const c=DLOG.cvs();DLOG.add(C_.ST_CV,c[0],Math.round(c[1]/1e5)/10,'');DLOG.add(C_.ST_CVN,R.made-R.last,R.made,'');R.last=R.made;DLOG.cvtop();DLOG.cvnew()}
  {const X=DLOG.CX;let cs='nincs / none';try{const c=W.document&&W.document.getElementById?W.document.getElementById('cv'):null;const x=c&&c.getContext?c.getContext('2d',{alpha:false}):null;
   if(x&&typeof x.isContextLost==='function')cs=x.isContextLost()?'elveszett / lost':'ép / intact';else if(x)cs='nem mérhető / not measurable'}catch(e){cs='nem mérhető / not measurable'}
   DLOG.add(C_.ST_CX,X.lost,X.rest,cs)}
  let hm=null;try{hm=W.performance&&W.performance.memory}catch(e){hm=null}if(hm&&hm.usedJSHeapSize>0)DLOG.add(C_.ST_HEAP,Math.round(hm.usedJSHeapSize/1048576),Math.round((hm.jsHeapSizeLimit||0)/1048576),'');
  const Hh=W.HEAT;if(Hh){if(Hh.ok){const k=Hh.st+1;DLOG.add(C_.ST_HT,Hh.temp,Hh.lvl,(Hh.plug?THP:THS)[k>=0&&k<THS.length?k:0])}else DLOG.add(C_.ST_HT0,0,0,Hh.av?'még nincs mérés / no reading yet':'nem mérhető (böngésző vagy régi app) / not measurable (browser or old app)')}
  const M=W.MOB;if(M&&M.fr>=0){const tt=P.sn,el=P.frT>0?Math.round((tt-P.frT)/1e3):0;P.frT=tt;DLOG.add(C_.ST_FR,M.fr,el,'');DLOG.add(C_.ST_FRR,M.frR,M.fr>0?Math.round(100*M.frR/M.fr):0,M.lim?M.lim()+' fps':'-');M.fr=0;M.frR=0}},
 // --- képkockánkénti figyelés: csak primitív összehasonlítás, nincs foglalás ---
 P:{rr:0,frT:0,hz:0,dt:0,pe:0,pt:0,vc:0,ga:'',gs:'',gph:-1,rs:-1,lr:-1,q:-1,err:'',arc:0,grn:0,piv:0,ut:0,cave:0,fall:0,gm:-1,m3:-1,h:-1,st:'',lt:0,ft:0,fn:0,fw:0,fl:0,res:'',sn:0,bs:-1,rc:-1,az:0,cbT:0,cbS:'',cpT:0,hs:-1e9},
 poll(t){const P=DLOG.P;if(!(t>0))t=now();
  // képkocka-idő: akadás és fps-esés (a háttérbe tett lap kiesését a VIS esemény jelzi, nem akadás)
  let hm=D.HITCH_MS;/* v8.59: a szándékosan ritkított kép (takarékos mód, nyugalom) nem akadás: ott a korlát képkockaidejéhez mérünk; a váltás képkockája még a régi ütemé */
  {const rr=W.MOB?MOB.sv?2+MOB.sv:MOB.rs?1:0:0,pr=rr>0&&MOB.period?MOB.period():0;hm=DLOG.hitchLim(Math.max(pr,P.rp||0));P.rp=pr;if(rr!==P.rr){P.rr=rr;P.fn=0;P.fw=0}}/* v7.20 R1: nyugalmi váltáskor új fps-ablak (nincs hamis fps-esés) */
  if(P.lt>0){const dt=t-P.lt;P.dt=dt<D.GAP_MS?dt:0;if(dt<D.GAP_MS&&dt>hm)DLOG.hitch(dt,t);/* GAP_MS fölött szünet: nem akadás */
   if(dt<D.GAP_MS){P.fn++;P.fw+=dt;if(P.fw>=D.FPS_WIN_MS){const f=1e3*P.fn/P.fw,hz=Math.round(f/30)*30;if(hz>P.hz&&hz<=240)P.hz=hz;const tg=DLOG.target();
    if(f<tg*D.FPS_FRAC&&t-P.fl>=D.FPS_GAP_MS){P.fl=t;DLOG.add(C_.FPS,Math.round(f),tg,'');DLOG.profStart(t)}P.fn=0;P.fw=0}}}
  P.lt=t;if(W.HJOB)HJOB.reset();if(P.pe>0&&t>=P.pe)DLOG.profEnd();
  const G=W.GFX;if(G){if(G.active!==P.ga){P.ga=G.active;DLOG.add(C_.ENGINE,0,0,G.active+(G.reason?' ('+G.reason+')':''))}
   if(G.state!==P.gs){P.gs=G.state;DLOG.add(C_.GSTATE,0,0,G.state)}}
  const V=W.Gov;if(V){if(V.rs!==P.rs){if(P.rs>=0||V.rs)DLOG.add(C_.RS,V.rs,P.rs<0?0:P.rs,'');if(P.rs>=0)DLOG.cvq(t,CVBS.rs);P.rs=V.rs}
   if(V.lr!==P.lr){if(P.lr>=0||V.lr)DLOG.add(C_.LR,V.lr,P.lr<0?0:P.lr,'');if(P.lr>=0)DLOG.cvq(t,CVBS.lr);P.lr=V.lr}
   if(V.q!==P.q){if(P.q>=0){DLOG.add(C_.Q,V.q,P.q,'');DLOG.cvq(t,CVBS.q)}P.q=V.q}
   if(V.rsMin){const rm=V.rsMin(),dp=Math.round((+W.devicePixelRatio||1)*100)/100,au=V.mode==='a',k=rm+(V.natV?2:0)+(au?0:4)+Math.round(dp*100)*8;
    if(k!==P.rc){P.rc=k;DLOG.add(C_.RSCAP,rm,0,dp+' – '+(V.natV?'natív felbontás kényszerítve (kézi beállítás) / native resolution forced (manual setting)':!au?'kézi minőségi fokozat / manual quality level':rm?'natív tiltva, legfeljebb 2× / native blocked, at most 2×':'natív engedve / native allowed'))/* csak változáskor (ritka): a DPR két tizedessel, a szövegtárba legfeljebb néhány új elem kerül */}}}
  /* v7.19 K0 D3: nagyításváltás (25 %-nál nagyobb lépés) -> vászon-mérleg; a mérleg a változás után CVB_MS-mal (addigra az új vásznak létrejönnek) */
  {const Z=W.ZM,az=Z&&Z.az>0?+Z.az:0;if(az>0){if(!(P.az>0))P.az=az;else if(Math.abs(az/P.az-1)>D.CVB_ZOOM){P.az=az;DLOG.cvq(t,CVBS.zoom)}}}
  if(P.cbT>0&&t>=P.cbT){P.cbT=0;DLOG.cvbal(P.cbS)}
  /* v7.19 K0 D2: a vászon-gyorsítás alapmérése egyszer, CVP_BASE_MS-mal azután, hogy a Pixi fut és a játékvilág már kirajzolódott
     (a Pixi-vászon valódi méretű – a főmenüben 1×1-es, ott a WebGL->2D rész nem volna mérhető) */
  if(!DLOG.Q.base&&G&&G.state==='run'&&G.view&&G.view.width>=2&&G.view.height>=2){if(!(P.cpT>0))P.cpT=t+D.CVP_BASE_MS;else if(t>=P.cpT&&DLOG.cvp('base'))P.cpT=t+D.CVP_GAP_MS}
  const B=W.DBG;if(B&&B.err&&B.err!==P.err){P.err=B.err;DLOG.err(B.err)}
  const S_=typeof S!=='undefined'?S:W.S;if(!S_)return;
  /* v7.14: fordulás közben az állapot (L/D) váltakozása nem kerül külön sorba – a fordulás végén egy számláló (b) jelzi */
  const ar=W.ARC&&ARC.pl?1:0;if(ar!==P.arc){P.arc=ar;DLOG.add(C_.TURN,ar,ar?0:P.vc,'ARC');if(!ar)P.vc=0}
  const gn=W.GRN&&GRN.act?1:0;if(gn!==P.grn){P.grn=gn;DLOG.add(C_.TURN,gn,gn?0:P.vc,'GRID');if(!gn)P.vc=0}
  const pv=W.GRN&&GRN.piv?1:0;if(pv!==P.piv){P.piv=pv;DLOG.add(C_.TURN,pv,0,'PIVOT')}
  const cg=W.CAVG;if(cg){const c=cg.cid|0;if(c!==P.cave){DLOG.add(C_.CAVE,c||P.cave,Math.round(S_.depth||0),c?cg.ct+' be/enter':'ki/exit');P.cave=c}}
  const fl=(W.NET&&NET.falling?1:0)|(cg&&cg.fall?2:0)|(cg&&cg.sink?4:0);if(fl!==P.fall){
   DLOG.add(C_.GRAV,Math.round(S_.depth||0),W.NET?Math.round(((fl?NET.vz:NET.lv)||0)*10)/10:0,/* v7.15: földet érésnél a becsapódás pillanatának sebessége (NET.lv) */fl&2?'barlangi esés/cave fall':fl&4?'süllyedés tóban/lake sink':fl&1?'zuhanás/fall':P.fall?'földet ért/landed':'nyugalom/rest');P.fall=fl}
  const gm=W.GMACH?GMACH.cur|0:0;if(gm!==P.gm){P.gm=gm;DLOG.add(C_.MODEL,gm,0,gm===2?'festett/painted (Pixi)':'régi rajz/legacy drawing')}
  const mv=W.MV||(typeof MV!=='undefined'?MV:null),m3=mv&&(mv.jt||mv.u3>.001)?1:0;/* jt: a festett gép térben (js/jturn.js); u3: a tartalékmodell */if(m3!==P.m3){P.m3=m3;DLOG.add(C_.M3D,mv?mv.u3:0,0,m3?'be/on':'ki/off')}
  const h=S_.u?S_.u.h|0:0;if(h!==P.h){if(P.h>=0)DLOG.add(C_.ARMOR,h,P.h,'');P.h=h}
  if(S_.st!==P.st){P.st=S_.st;if(P.arc||P.grn)P.vc++;else DLOG.add(C_.VIEW,Math.round(S_.depth||0),0,String(S_.st));if(S_.st==='H'&&!(t-P.hs<D.HSNAP_MS))/* v7.21 P2: a HAZA-állapotkép legfeljebb 10 mp-enként */{P.hs=t;DLOG.snap(' (HAZA/home)',t)}}
  /* v7.19 K0: állapotkép a bázisra érkezéskor és 60 mp-enként */
  const bs=typeof base==='function'&&base()?1:0;if(bs!==P.bs){if(bs&&P.bs===0)DLOG.snap(' (bázis/base)',t);P.bs=bs}
  if(t-P.sn>=D.SNAP_MS)DLOG.snap('',t)}
};
DLOG.add(C_.START,0,0,'');
W.DLOG=DLOG;
/* v7.19 K0: vászon-nyilvántartás – minden létrehozott <canvas> és OffscreenCanvas gyenge hivatkozással (WeakRef); csak létrehozáskor fut
   (képkockánként nem), az állapotkép (60 mp) számolja össze az élőket és a képpontjaikat. A dlog.js a rajzoló modulok előtt töltődik be. */
const CVR=DLOG.CVR={refs:[],made:0,last:0,on:false,
 /* v7.19 K0 D3: a vászon forrása (a létrehozó fájl neve – a hívási veremből, csak létrehozáskor); src[i] a refs[i]-hez tartozó forrás indexe */
 src:[],nm:['?'],ix:new Map([['?',0]]),an:new Int32Array(D.CVS_MAX),ap:new Float64Array(D.CVS_MAX),pk:new Uint8Array(D.CVS_MAX),tag:'',
 /* v7.22 M3: forrásonként az előző állapotkép óta létrehozott vásznak (mk), a kiválasztás jelzője (pm); M1: a bekötött vásznak forrása (wm) */
 mk:new Int32Array(D.CVS_MAX),pm:new Uint8Array(D.CVS_MAX),wm:typeof W.WeakMap==='function'?new W.WeakMap():null,
 id(f){let i=CVR.ix.get(f);if(i!==undefined)return i;if(CVR.nm.length>=D.CVS_MAX)return 0;i=CVR.nm.length;CVR.nm.push(f);CVR.ix.set(f,i);return i},
 /* a verem első, nem a dlog.js-ből jövő sora: a fájlnév (Chrome: „at f (…/js/wchunk.js:12:3)”, Firefox: „f@…/js/wchunk.js:12:3”);
    a lap beágyazott szkriptje (URL „/”-re végződik) index.html */
 who(){if(CVR.tag)return CVR.id(CVR.tag);let s='';try{s=String(new Error().stack||'')}catch(e){s=''}const L=s.split('\n');
  for(let i=0;i<L.length;i++){const m=/([^\/\s()@]*?)(?:\?[^\s()@]*)?:\d+:\d+\)?\s*$/.exec(L[i]);if(!m)continue;const f=m[1]||'index.html';if(f==='dlog.js')continue;return CVR.id(f)}return 0}};
/* v7.22 M1: 2D-környezet vesztése / visszaállása. A létrehozott vásznakra a létrehozáskor kerül egy közös (nem vásznanként új) figyelő;
   a lapon lévő, nem createElement-tel készült vásznak (pl. a játéktér #cv vászna, amely innerHTML-ből jön) eseménye a dokumentum
   elfogó (capture) szakaszában érkezik – a kettő nem számol kétszer (wm). Csak esemény esetén fut, képkockánként nem. */
const CX=DLOG.CX={lost:0,rest:0,n:0,
 ev(e){try{const v=e&&e.target,lo=e.type==='contextlost';if(lo){CX.lost++;if(W.GHEAL)GHEAL.lose()/* v8.76: a képek helyreállítása (js/gpuheal.js) */}else CX.rest++;if(CX.n>=D.CX_LOG)return;CX.n++;
  const w=v&&CVR.wm?CVR.wm.get(v):undefined;const s=w!==undefined?CVR.nm[w]||'?':v&&v.id?'#'+v.id:'lap/page';DLOG.add(lo?C_.CXL:C_.CXR,CX.lost,CX.rest,s)}catch(x){}},
 doc(e){try{const v=e&&e.target;if(v&&CVR.wm&&CVR.wm.has(v))return;CX.ev(e)}catch(x){}}};
CVR.cx=(c,w)=>{if(!c||!c.addEventListener)return;if(CVR.wm)CVR.wm.set(c,w);c.addEventListener('contextlost',CX.ev);c.addEventListener('contextrestored',CX.ev)};
try{if(typeof W.WeakRef==='function'&&W.Document&&W.Document.prototype&&W.Document.prototype.createElement){const ce=W.Document.prototype.createElement;
 W.Document.prototype.createElement=function(t,o){const e=ce.apply(this,arguments);try{if(typeof t==='string'&&(t==='canvas'||t.toLowerCase()==='canvas')){const w=CVR.who();CVR.made++;CVR.refs.push(new W.WeakRef(e));CVR.src.push(w);CVR.mk[w]++;CVR.cx(e,w)}}catch(x){}return e};CVR.on=true;
 if(typeof W.OffscreenCanvas==='function'){const OC=W.OffscreenCanvas,F=function(w,h){const c=new OC(w,h);try{const w=CVR.who();CVR.made++;CVR.refs.push(new W.WeakRef(c));CVR.src.push(w);CVR.mk[w]++;CVR.cx(c,w)}catch(x){}return c};F.prototype=OC.prototype;W.OffscreenCanvas=F}}}catch(e){CVR.on=false}
/* élő vásznak és képpontjaik; a tömb helyben tömörödik (nincs új tömb) */
/* v7.19 K0 D3: forrásonként is (CVR.an darab, CVR.ap képpont); a forrás-tömb a refs-szel együtt tömörödik */
DLOG.cvs=()=>{const r=CVR.refs,sr=CVR.src,an=CVR.an,ap=CVR.ap;an.fill(0);ap.fill(0);let n=0,px=0,k=0;
 for(let i=0;i<r.length;i++){const v=r[i].deref();if(!v)continue;const si=(sr[i]|0)<D.CVS_MAX?sr[i]|0:0;r[k]=r[i];sr[k]=si;k++;n++;an[si]++;const p=(v.width|0)*(v.height|0);if(p>0){px+=p;ap[si]+=p}}
 r.length=k;sr.length=k;return[n,px]};
if(W.addEventListener){try{W.addEventListener('error',e=>{try{DLOG.err((e&&e.message||'error')+' @'+((e&&e.filename||'').split('/').pop())+':'+(e&&e.lineno))}catch(x){}});
 W.addEventListener('unhandledrejection',e=>{try{DLOG.err('promise: '+String(e&&e.reason).slice(0,100))}catch(x){}})}catch(e){}}
const doc=W.document;let hid=0;
if(doc&&doc.addEventListener)try{doc.addEventListener('contextlost',CX.doc,true);doc.addEventListener('contextrestored',CX.doc,true)}catch(e){}
if(doc&&doc.addEventListener)try{doc.addEventListener('visibilitychange',()=>{const t=now();if(doc.hidden){hid=t;DLOG.add(C_.VIS,0,0,'háttérbe/hidden')}else{DLOG.add(C_.VIS,hid?Math.round((t-hid)/100)/10:0,0,'előtérbe/visible');hid=0;DLOG.P.lt=0}})}catch(e){}
if(W.on)on('frame',()=>{try{DLOG.poll(now())}catch(e){}});
})(typeof window!=='undefined'?window:globalThis);
