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
const D=W.DLOGDATA||{N:2048,SN:400,HITCH_MS:50,FPS_FRAC:.83,FPS_WIN_MS:1000,FPS_GAP_MS:5000,ERR_MERGE_MS:2000,GAP_MS:1000,PROF_MS:3000,PROF_GAP_MS:60000,PROF_TOP:3,SNAP_MS:60000};
const N=D.N,SN=D.SN;
const now=()=>{try{return W.performance&&W.performance.now?W.performance.now():Date.now()}catch(e){return Date.now()}};
// a bejegyzés-mezők: idő (ms a felvétel kezdetétől), kód, két szám, internált szöveg indexe
const T=new Float64Array(N),C=new Uint16Array(N),A=new Float64Array(N),B=new Float64Array(N),X=new Int16Array(N);
const STR=new Array(SN);for(let i=0;i<SN;i++)STR[i]='';const SIX=new Map();let sn=1;// 0 = üres szöveg
function intern(s){if(s==null||s==='')return 0;if(typeof s!=='string')s=String(s);const k=SIX.get(s);if(k!==undefined)return k;
 if(sn>=SN)return SN-1;// betelt: az utolsó rekesz gyűjti a többit
 const i=sn++;STR[i]=s.length>120?s.slice(0,120):s;SIX.set(s,i);if(sn>=SN)STR[SN-1]='…';return i}
// eseménykódok és szövegük (HU, EN); {a} {b} {s} helyettesítés csak a szöveg összeállításakor
const C_={START:1,ENGINE:2,GSTATE:3,GAPH:4,GADEC:5,HITCH:6,FPS:7,RS:8,LR:9,Q:10,ERR:11,TURN:12,CAVE:13,GRAV:14,MODEL:15,M3D:16,ARMOR:17,
 SURF:18,CACHE:19,VIS:20,EMEM:21,VIEW:22,PREWARM:23,NOTE:24,LOST:25,PROF:26,PROFU:27,ARRIVE:28,FXG:29,RG:30,RGT:31,ST_TN:32,ST_CH:33,ST_SV:34,ST_FX:35,ST_POS:36,ST_CV:37,ST_CVN:38,ST_HEAP:39,RSCAP:40,DGB:41,DGE:42,DGX:43,DGR:44};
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
MSG[C_.CAVE]=['Barlang: {s} (#{a}, {b} m)','Cave: {s} (#{a}, {b} m)'];
MSG[C_.GRAV]=['Gravitáció: {s} ({a} m, {b} m/s)','Gravity: {s} ({a} m, {b} m/s)'];
MSG[C_.MODEL]=['Gépkép: {s}','Machine look: {s}'];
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
MSG[C_.ST_HEAP]=['   · JS-memória {a} MB (korlát {b} MB)','   · JS memory {a} MB (limit {b} MB)'];
const DGN=Object.freeze({quick:'gyors mérés / quick test',depot:'(a) depó / (a) depot',reopen:'(b) újranyitás / (b) reopen',play:'(c) tartós játék / (c) sustained play',gpu:'(e) GPU-bontás / (e) GPU breakdown',flush:'(f) öblítő bontás / (f) flushed breakdown'});
const WXL=Object.freeze(['napsütés/sun','eső/rain','vihar/storm','havazás/snow']);
// a kódok 'jó' szövegei (állandók – nem foglalnak)
const LAB={turn:['ív','arc'],ev:['indul','start'],end:['vége','end']};
const DLOG={C:Object.freeze(C_),N,
 i:0,n:0,drop:0,t0:now(),w0:Date.now(),on:true,
 add(code,a,b,s){if(!DLOG.on)return;const k=DLOG.i;T[k]=now()-DLOG.t0;C[k]=code|0;A[k]=+a||0;B[k]=+b||0;X[k]=intern(s);
  DLOG.i=(k+1)%N;if(DLOG.n<N)DLOG.n++;else DLOG.drop++;return k},
 // ugyanaz a hiba rövid időn belül: csak a számláló nő (az 'a' mező), új bejegyzés nem
 err(s){if(!s)return;const t=now()-DLOG.t0,l=(DLOG.i+N-1)%N,si=intern(s);
  if(DLOG.n&&C[l]===C_.ERR&&X[l]===si&&t-T[l]<D.ERR_MERGE_MS){A[l]++;T[l]=t;return l}return DLOG.add(C_.ERR,1,0,s)},
 // akadás: az 1 mp-en belüli egymás utáni akadások egy sorba kerülnek (a = a legnagyobb, b = darabszám), így a napló nem telik meg
 hitch(dt,t){const l=(DLOG.i+N-1)%N,tt=t-DLOG.t0;if(DLOG.n&&C[l]===C_.HITCH&&tt-T[l]<D.FPS_WIN_MS){if(dt>A[l])A[l]=Math.round(dt);B[l]++;return l}return DLOG.add(C_.HITCH,Math.round(dt),1,'')},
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
  let b=DLOG.num(B[j]);if(C[j]===C_.HITCH)b=B[j]>1?(en?' (worst of '+Math.round(B[j])+' within 1 s)':' (a legnagyobb '+Math.round(B[j])+' közül, 1 mp-en belül)'):'';
  if(C[j]===C_.ERR)a=A[j]>1?' (x'+Math.round(A[j])+')':'';else if(C[j]===C_.TURN){a=A[j]?LAB.ev[ci]:LAB.end[ci];b=!A[j]&&B[j]>0?(en?' – '+Math.round(B[j])+' state changes merged':' – '+Math.round(B[j])+' állapotváltás összevonva'):''}
  else if(C[j]===C_.FPS)b=DLOG.num(B[j]);
  else if(C[j]===C_.FPS&&!s)a=DLOG.num(A[j]);
  return '['+DLOG.clock(T[j])+'] '+DLOG.since(T[j])+'  '+m[ci].replace('{a}',a).replace('{b}',b).replace('{s}',s)},
 text(en){if(en==null)en=DLOG.en();const L=(h,e)=>en?e:h,d=DLOG.dur(),o=[];
  o.push(L('DrillUp diagnosztikai napló','DrillUp diagnostic log')+' – '+DLOG.ver());
  o.push(L('Felvétel kezdete: ','Recording started: ')+new Date(DLOG.w0).toISOString().replace('T',' ').slice(0,19)+' UTC');
  o.push(L('Felvétel teljes időtartama: ','Total recording time: ')+DLOG.span(d)+' ('+Math.round(d/1e3)+L(' mp',' s')+')');
  o.push(L('Bejegyzések: ','Entries: ')+DLOG.n+(DLOG.drop?L(' (a legrégebbi ',' (oldest ')+DLOG.drop+L(' felülírva)',' overwritten)'):'')+' / '+N);
  let g='';try{const G=W.GFX;g=(G?G.active+'/'+G.state:'?')+(W.Gov?' rs '+Gov.rs+' lr '+Gov.lr+' q '+Gov.q:'')+(W.DBG?' · '+Math.round(DBG.fps)+' fps':'')}catch(e){}
  o.push(L('Most: ','Now: ')+g);
  {const tc=DLOG.turns();o.push(L('Fordulások: ','Turns: ')+'ARC '+tc[0]+' · GRID '+tc[1]+' · PIVOT '+tc[2]+L(' (összevont állapotváltás: ',' (merged state changes: ')+tc[3]+')')}
  o.push(L('(Személyes adatot nem tartalmaz.)','(Contains no personal data.)'));o.push('');
  for(let k=0;k<DLOG.n;k++)o.push(DLOG.line(k,en));return o.join('\n')},
 en(){try{return!!(W.I18N&&I18N.lang==='en')}catch(e){return false}},
 // v7.14: a fordulások összesítője: [ARC, GRID, PIVOT indulások, összevont állapotváltások] (csak másoláskor számol)
 turns(){const o=[0,0,0,0],a=intern('ARC'),g=intern('GRID'),p=intern('PIVOT');for(let k=0;k<DLOG.n;k++){const j=DLOG.at(k);if(C[j]!==C_.TURN)continue;if(A[j]){if(X[j]===a)o[0]++;else if(X[j]===g)o[1]++;else if(X[j]===p)o[2]++}else o[3]+=B[j]}return o},
 // v7.14: a cél képfrissítés (fps) – a képkocka-korlát, vagy korlát nélkül a mért legjobb ablak (legalább 60)
 target(){let f=60;try{if(W.MOB&&MOB.fps)f=MOB.fps()}catch(e){}if(f>0)return f;const h=DLOG.P.hz;return h>=60?h:60},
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
  m.innerHTML='<div class="nd" style="width:min(100%,620px);background:#15120e;border:1px solid #6b5636;border-radius:12px;padding:10px;color:#f0e6d2">'
   +'<div style="font-weight:600;margin-bottom:6px" data-h></div><pre data-t style="white-space:pre-wrap;font:12px/1.35 ui-monospace,monospace;max-height:60vh;overflow:auto;margin:0;user-select:text;-webkit-user-select:text"></pre>'
   +'<div class="nb" style="margin-top:8px;display:flex;gap:6px;flex-wrap:wrap"><button type="button" class="du-btn du-btn--primary b" data-c></button><button type="button" class="du-btn du-btn--secondary b" data-r></button><button type="button" class="du-btn du-btn--secondary b" data-x></button></div></div>';
  d.body.appendChild(m);const P=m.querySelector('[data-t]'),H=m.querySelector('[data-h]'),bc=m.querySelector('[data-c]'),br=m.querySelector('[data-r]'),bx=m.querySelector('[data-x]');
  const fill=()=>{P.textContent=DLOG.text(en);H.textContent=L('Diagnosztikai napló – ','Diagnostic log – ')+DLOG.span(DLOG.dur())+' · '+DLOG.n+L(' bejegyzés',' entries');P.scrollTop=P.scrollHeight};
  bc.textContent=L('Másolás','Copy');br.textContent=L('Frissítés','Refresh');bx.textContent=L('Bezár','Close');
  bc.onclick=()=>DLOG.copy(bc);br.onclick=fill;bx.onclick=()=>m.remove();m.onclick=e=>{if(e&&e.target===m)m.remove()};fill();return m},
 setHTML(){return '<button class="du-btn du-btn--secondary b g" style="width:100%" onclick="DLOG.show()">{i:clip} Diagnosztikai napló (megnyitás, másolás)</button>'},
 /* v7.19 K0: állapotkép (ritka: 60 mp-enként és eseménykor) – a járatlista egyszeri bejárása, foglalás nélkül; tag: állandó szöveg */
 /* v7.19 K0: a Diagnosztika hívja (nem képkockánként): k = 'b' indul, 'e' vége, 'x' megszakítva, 'r' vászon-újraépítés */
 diag(k,mode,a,b){const n=DGN[mode]||'?';if(k==='b')DLOG.add(C_.DGB,0,0,n);else if(k==='e')DLOG.add(C_.DGE,+a||0,+b||0,n);else if(k==='x')DLOG.add(C_.DGX,0,0,n);else if(k==='r')DLOG.add(C_.DGR,0,0,mode==='w'?'világpuffer, effekt-pufferek, látható vászon / world buffer, effect buffers, visible canvas':'világpuffer, effekt-pufferek / world buffer, effect buffers')},
 snap(tag,t){const P=DLOG.P;P.sn=t>0?t:now();const S_=typeof S!=='undefined'?S:W.S;if(!S_)return;
  const tn=Array.isArray(S_.tn)?S_.tn:null;let n=0,len=0;if(tn)for(let i=0;i<tn.length;i++){const g=tn[i];if(!g)continue;n++;const d=Math.abs(g[2]-g[0])+Math.abs(g[3]-g[1]);if(d>0&&isFinite(d))len+=d}
  DLOG.add(C_.ST_TN,n,Math.round(len),tag||'');
  const H=W.WCH;DLOG.add(C_.ST_CH,H?H.A.map.size+H.B.map.size:-1,H&&H.C?H.C.map.size:-1,'');
  const sv=W.Save&&Save.len>0?Math.round(Save.len/1024):-1;DLOG.add(C_.ST_SV,sv,H&&H.pn?H.pn():-1,'');
  let np=-1;try{if(typeof pr!=='undefined'&&pr)np=pr.length}catch(e){np=-1}
  let B=null;try{B=typeof DBG!=='undefined'?DBG:W.DBG}catch(e){B=null}const X_=W.HWX;let wx=-1;if(X_&&typeof X_.cur==='number')wx=X_.nxt>=0&&X_.f>.5?X_.nxt:X_.cur;
  DLOG.add(C_.ST_FX,np,B&&B.ltn>=0?B.ltn:-1,wx>=0&&wx<4?WXL[wx]:'-');
  let sb=false;try{sb=!!(W.SBX&&SBX.on())}catch(e){sb=false}DLOG.add(C_.ST_POS,Math.round(+S_.x||0),Math.round(+S_.depth||0),sb?'sandbox':'normál mód/normal mode');
  const R=DLOG.CVR;if(R&&R.on&&DLOG.cvs){const c=DLOG.cvs();DLOG.add(C_.ST_CV,c[0],Math.round(c[1]/1e5)/10,'');DLOG.add(C_.ST_CVN,R.made-R.last,R.made,'');R.last=R.made}
  let hm=null;try{hm=W.performance&&W.performance.memory}catch(e){hm=null}if(hm&&hm.usedJSHeapSize>0)DLOG.add(C_.ST_HEAP,Math.round(hm.usedJSHeapSize/1048576),Math.round((hm.jsHeapSizeLimit||0)/1048576),'')},
 // --- képkockánkénti figyelés: csak primitív összehasonlítás, nincs foglalás ---
 P:{hz:0,dt:0,pe:0,pt:0,vc:0,ga:'',gs:'',gph:-1,rs:-1,lr:-1,q:-1,err:'',arc:0,grn:0,piv:0,ut:0,cave:0,fall:0,gm:-1,m3:-1,h:-1,st:'',lt:0,ft:0,fn:0,fw:0,fl:0,res:'',sn:0,bs:-1,rc:-1},
 poll(t){const P=DLOG.P;if(!(t>0))t=now();
  // képkocka-idő: akadás és fps-esés (a háttérbe tett lap kiesését a VIS esemény jelzi, nem akadás)
  if(P.lt>0){const dt=t-P.lt;P.dt=dt<D.GAP_MS?dt:0;if(dt<D.GAP_MS&&dt>D.HITCH_MS)DLOG.hitch(dt,t);/* GAP_MS fölött szünet: nem akadás */
   if(dt<D.GAP_MS){P.fn++;P.fw+=dt;if(P.fw>=D.FPS_WIN_MS){const f=1e3*P.fn/P.fw,hz=Math.round(f/30)*30;if(hz>P.hz&&hz<=240)P.hz=hz;const tg=DLOG.target();
    if(f<tg*D.FPS_FRAC&&t-P.fl>=D.FPS_GAP_MS){P.fl=t;DLOG.add(C_.FPS,Math.round(f),tg,'');DLOG.profStart(t)}P.fn=0;P.fw=0}}}
  P.lt=t;if(P.pe>0&&t>=P.pe)DLOG.profEnd();
  const G=W.GFX;if(G){if(G.active!==P.ga){P.ga=G.active;DLOG.add(C_.ENGINE,0,0,G.active+(G.reason?' ('+G.reason+')':''))}
   if(G.state!==P.gs){P.gs=G.state;DLOG.add(C_.GSTATE,0,0,G.state)}}
  const V=W.Gov;if(V){if(V.rs!==P.rs){if(P.rs>=0||V.rs)DLOG.add(C_.RS,V.rs,P.rs<0?0:P.rs,'');P.rs=V.rs}
   if(V.lr!==P.lr){if(P.lr>=0||V.lr)DLOG.add(C_.LR,V.lr,P.lr<0?0:P.lr,'');P.lr=V.lr}
   if(V.q!==P.q){if(P.q>=0)DLOG.add(C_.Q,V.q,P.q,'');P.q=V.q}
   if(V.rsMin){const rm=V.rsMin(),dp=Math.round((+W.devicePixelRatio||1)*100)/100,au=V.mode==='a',k=rm+(V.natV?2:0)+(au?0:4)+Math.round(dp*100)*8;
    if(k!==P.rc){P.rc=k;DLOG.add(C_.RSCAP,rm,0,dp+' – '+(V.natV?'natív felbontás kényszerítve (kézi beállítás) / native resolution forced (manual setting)':!au?'kézi minőségi fokozat / manual quality level':rm?'natív tiltva, legfeljebb 2× / native blocked, at most 2×':'natív engedve / native allowed'))/* csak változáskor (ritka): a DPR két tizedessel, a szövegtárba legfeljebb néhány új elem kerül */}}}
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
  const mv=W.MV||(typeof MV!=='undefined'?MV:null),m3=mv&&mv.u3>.001?1:0;if(m3!==P.m3){P.m3=m3;DLOG.add(C_.M3D,mv?mv.u3:0,0,m3?'be/on':'ki/off')}
  const h=S_.u?S_.u.h|0:0;if(h!==P.h){if(P.h>=0)DLOG.add(C_.ARMOR,h,P.h,'');P.h=h}
  if(S_.st!==P.st){P.st=S_.st;if(P.arc||P.grn)P.vc++;else DLOG.add(C_.VIEW,Math.round(S_.depth||0),0,String(S_.st));if(S_.st==='H')DLOG.snap(' (HAZA/home)',t)}
  /* v7.19 K0: állapotkép a bázisra érkezéskor és 60 mp-enként */
  const bs=typeof base==='function'&&base()?1:0;if(bs!==P.bs){if(bs&&P.bs===0)DLOG.snap(' (bázis/base)',t);P.bs=bs}
  if(t-P.sn>=D.SNAP_MS)DLOG.snap('',t)}
};
DLOG.add(C_.START,0,0,'');
W.DLOG=DLOG;
/* v7.19 K0: vászon-nyilvántartás – minden létrehozott <canvas> és OffscreenCanvas gyenge hivatkozással (WeakRef); csak létrehozáskor fut
   (képkockánként nem), az állapotkép (60 mp) számolja össze az élőket és a képpontjaikat. A dlog.js a rajzoló modulok előtt töltődik be. */
const CVR=DLOG.CVR={refs:[],made:0,last:0,on:false};
try{if(typeof W.WeakRef==='function'&&W.Document&&W.Document.prototype&&W.Document.prototype.createElement){const ce=W.Document.prototype.createElement;
 W.Document.prototype.createElement=function(t,o){const e=ce.apply(this,arguments);try{if(typeof t==='string'&&(t==='canvas'||t.toLowerCase()==='canvas')){CVR.made++;CVR.refs.push(new W.WeakRef(e))}}catch(x){}return e};CVR.on=true;
 if(typeof W.OffscreenCanvas==='function'){const OC=W.OffscreenCanvas,F=function(w,h){const c=new OC(w,h);try{CVR.made++;CVR.refs.push(new W.WeakRef(c))}catch(x){}return c};F.prototype=OC.prototype;W.OffscreenCanvas=F}}}catch(e){CVR.on=false}
/* élő vásznak és képpontjaik; a tömb helyben tömörödik (nincs új tömb) */
DLOG.cvs=()=>{const r=CVR.refs;let n=0,px=0,k=0;for(let i=0;i<r.length;i++){const v=r[i].deref();if(!v)continue;r[k++]=r[i];n++;const p=(v.width|0)*(v.height|0);if(p>0)px+=p}r.length=k;return[n,px]};
if(W.addEventListener){try{W.addEventListener('error',e=>{try{DLOG.err((e&&e.message||'error')+' @'+((e&&e.filename||'').split('/').pop())+':'+(e&&e.lineno))}catch(x){}});
 W.addEventListener('unhandledrejection',e=>{try{DLOG.err('promise: '+String(e&&e.reason).slice(0,100))}catch(x){}})}catch(e){}}
const doc=W.document;let hid=0;
if(doc&&doc.addEventListener)try{doc.addEventListener('visibilitychange',()=>{const t=now();if(doc.hidden){hid=t;DLOG.add(C_.VIS,0,0,'háttérbe/hidden')}else{DLOG.add(C_.VIS,hid?Math.round((t-hid)/100)/10:0,0,'előtérbe/visible');hid=0;DLOG.P.lt=0}})}catch(e){}
if(W.on)on('frame',()=>{try{DLOG.poll(now())}catch(e){}});
})(typeof window!=='undefined'?window:globalThis);
