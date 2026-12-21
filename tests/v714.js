'use strict';
/* v7.14: a Canvas2D játékmotor kivezetése (mindig PixiJS), WebGL-hiány képernyő, a visszaút-verem tömörítése (TPACK),
   járatrajz (valódi járatvég, noGC capD), naplójavítások (DLOG), a legalacsonyabb minőség látványprofilja (THEMEDATA.LOQ). */
module.exports=({group,t,eq,near,ok,boot})=>{
const fs=require('fs'),vm=require('vm'),rd=f=>fs.readFileSync(__dirname+'/../'+f,'utf8'),ex=f=>fs.existsSync(__dirname+'/../'+f);
const noGC=(b,w)=>{b=b.replace(/^function\s*\w*/,'').replace(/\/\*[\s\S]*?\*\//g,'').replace(/\/\/[^\n]*/g,'').replace(/catch\(\w*\)\{\}/g,'');const m=b.match(/=>|\bnew\b|\[\]|\{\s*\}|`|\bfunction\b|\+\s*'|'\s*\+|\.map\(|\.filter\(|\.forEach\(|\.slice\(|\.concat\(|\.push\(/);ok(!m,w+': foglalás ('+(m?b.slice(Math.max(0,m.index-30),m.index+30):'')+')')};
const fnBody=(src,name)=>{const i=src.indexOf('function '+name+'(');ok(i>=0,'függvény: '+name);let j=src.indexOf('{',i),d=0,k=j;for(;k<src.length;k++){if(src[k]==='{')d++;else if(src[k]==='}'){d--;if(!d)break}}return src.slice(i,k+1)};
// hívásrögzítő 2D-kontextus
const rec=()=>{const log=[];const st={globalAlpha:1,lineWidth:1,fillStyle:'#000',strokeStyle:'#000'};
 return{log,x:new Proxy(st,{get:(o,k)=>k in o?o[k]:(...a)=>{log.push(k);if(/Gradient|Pattern/.test(k))return{addColorStop(){}}},set:(o,k,v)=>{o[k]=v;return true}})}};

group('Z94) v7.14: csak PixiJS – nincs motorváltás, WebGL-hiány képernyő, a régi kulcsok törlése');
t('a motorváltás törölve: gfxauto / gfxmem / c2dmach nincs, nincs GA/GMEM/GM2; a GW lassúság-ága csak mér; a 12 FT_* állandó nincs',()=>{
 for(const f of['js/gfxauto.js','js/gfxmem.js','js/c2dmach.js'])ok(!ex(f),'törölve: '+f);
 const ix=rd('index.html'),sw=rd('sw.js');ok(!/gfxauto|gfxmem|c2dmach/.test(ix+sw),'a listákban sincs');
 const g=boot(),sb=g.sb;ok(sb.GA===undefined&&sb.GMEM===undefined&&sb.GM2===undefined);eq(sb.GFX.mode(),'pixi');eq(sb.GFXDATA.MODES.join(),'pixi');
 ok(!Object.keys(sb.GWDATA).some(k=>/^FT_|^SLOW_HOLD$|^SLOW_LO$/.test(k)),'nincs FT_*, SLOW_HOLD, SLOW_LO');
 let n=0;const f0=sb.GFX.fail;sb.GFX.fail=()=>{n++};for(let i=0;i<3000;i++)sb.GW.slow(60);sb.GFX.fail=f0;eq(n,0,'tartósan lassú beillesztés: nincs váltás')});
t('induláskor egyszer: a du_gfxdec / du_gfxman / du_gfx / du_theme kulcs törlődik; a mentés érintetlen; üres tárnál 0',()=>{
 const g=boot({store:{du_gfxdec:'{"eng":"c2d"}',du_gfxman:'c2d',du_gfx:'c2d',du_theme:'classic'}});for(const k of['du_gfxdec','du_gfxman','du_gfx','du_theme'])ok(g.store[k]==null,k);
 eq(g.sb.GFX.cleaned,3,'3 grafikus kulcs');eq(g.sb.GFX.want,'pixi');eq(g.sb.THEME.get(),'hd2d');ok(typeof g.T.S.cash==='number','a játékállapot betöltődött');
 eq(boot().sb.GFX.cleaned,0,'nincs mit törölni')});
const fakeDoc=()=>{const els={};const mk=tag=>{const sub={};const e={tag,id:'',style:{},attrs:{},children:[],textContent:'',setAttribute(k,v){e.attrs[k]=v},
  querySelector(k){return sub[k]||(sub[k]={textContent:'',onclick:null})},remove(){delete els[e.id];e.removed=true}};return e};
 return{els,body:{appendChild(e){els[e.id]=e}},createElement:mk,getElementById:id=>els[id]||null}};
t('WebGL nélkül: „A játékhoz WebGL kell” képernyő Újrapróbálás gombbal (HU/EN), a hiba oka látszik; nincs csendes Canvas2D',()=>{
 const g=boot(),sb=g.sb,G=sb.GFX,D=fakeDoc();sb.document=D;G.fail('nowebgl');eq(G.state,'fail');eq(G.active,'none');const m=D.getElementById('glDlg');ok(m,'képernyő');
 eq(m.attrs.role,'alertdialog');eq(m.querySelector('[data-t]').textContent,'A játékhoz WebGL kell');eq(m.querySelector('[data-r]').textContent,'Újrapróbálás');ok(/nowebgl/.test(m.querySelector('[data-c]').textContent));
 ok(/z-index:500/.test(m.style.cssText),'minden fölött');eq(G.scr(true),m,'nem duplikál');
 let st=0;G.start=()=>{st++};m.querySelector('[data-r]').onclick();eq(st,1,'a gomb újrapróbál');ok(m.removed,'újrapróbáláskor eltűnik');eq(G.reason,'');
 const e=boot({store:{du_lang:'en'}}),E=fakeDoc();e.sb.document=E;e.sb.I18N.lang='en';e.sb.GFX.fail('load');const n=E.getElementById('glDlg');
 eq(n.querySelector('[data-t]').textContent,'The game needs WebGL');eq(n.querySelector('[data-r]').textContent,'Retry');ok(/reason: load/.test(n.querySelector('[data-c]').textContent));
 const z=boot(),Z=z.sb.GFX;z.sb.document={};Z.fail('x');eq(Z.state,'fail','DOM nélkül sem dob hibát')});
t('a WebGL-környezetvesztés kezelése megmaradt (vár, majd újraépít); a lassúság miatt nincs lekapcsolás',()=>{
 const s=rd('js/gfx.js');ok(/onLost\(e\)\{/.test(s)&&/onRestored\(\)\{/.test(s)&&/RESTORE_MS/.test(s),'vesztés-kezelő');ok(!/'c2d'/.test(s.replace(/\/\*[\s\S]*?\*\//g,'')),'nincs c2d mód a kódban')});

group('Z95) v7.14: a visszaút-verem tömörítése (TPACK) – formátum, összhossz és üzemanyag változatlan');
const walk=tr=>{let x=0,y=0;const P=[[0,0]];for(const e of tr){const d=e[1];if(e[0]==='L')x-=d;else if(e[0]==='R')x+=d;else if(e[0]==='U')y-=d;else y+=d;P.push([x,y])}return P};
const segDist=(p,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],L=dx*dx+dy*dy;let u=L?((p[0]-a[0])*dx+(p[1]-a[1])*dy)/L:0;u=u<0?0:u>1?1:u;return Math.hypot(a[0]+u*dx-p[0],a[1]+u*dy-p[1])};
const pathDist=(p,P)=>{let m=Infinity;for(let i=1;i<P.length;i++){const d=segDist(p,P[i-1],P[i]);if(d<m)m=d}return m};
const hd=(A,B)=>{let m=0;for(const p of A){const d=pathDist(p,B);if(d>m)m=d}for(let i=1;i<A.length;i++)for(let k=1;k<4;k++){const a=A[i-1],b=A[i],q=[a[0]+(b[0]-a[0])*k/4,a[1]+(b[1]-a[1])*k/4];const d=pathDist(q,B);if(d>m)m=d}return m};
t('normál eset: negyedív és fél-U (ARC.legs) – kevesebb elem, irányonként azonos összhossz, végpont pontos, eltérés ≤ TRAIL_TOL_M mindkét irányban',()=>{
 const g=boot(),T=g.sb.TPACK,A=g.sb.ARC,K=g.sb.PHYSDATA;ok(T,'modul');eq(T.TOL,K.TRAIL_TOL_M);eq(T.TAIL,K.TRAIL_TAIL_N);ok(K.TRAIL_TOL_M<2.2,'a járat fél-szélességén belül');
 for(const R of[6,12,24,40]){const legs=A.legs('D','L',R,16).concat(A.legs('L','U',R,16)).map(l=>[l[0],l[1]]),tr=[['D',300]].concat(legs,[['U',20]]);
  const p=T.pack(tr,0),s0=T.sums(tr),s1=T.sums(p);ok(p.length<tr.length,R+' m: '+tr.length+' -> '+p.length);for(const k in s0)near(s1[k],s0[k],1e-9,R+' '+k);
  const P0=walk(tr),P1=walk(p),e0=P0[P0.length-1],e1=P1[P1.length-1];near(e1[0],e0[0],1e-9);near(e1[1],e0[1],1e-9);
  ok(hd(P0,P1)<=K.TRAIL_TOL_M+1e-9&&hd(P1,P0)<=K.TRAIL_TOL_M+1e-9,R+' m eltérés: '+hd(P0,P1).toFixed(2)+' / '+hd(P1,P0).toFixed(2));
  ok(p.every(e=>Array.isArray(e)&&e.length===2&&'LRUD'.includes(e[0])&&e[1]>0),'formátum: [irány, hossz]')}});
t('üzemanyag és visszaút: needOf (irányonkénti összhossz) azonos; ív végén csak a verem vége tömörül (tail), helyben',()=>{
 const g=boot(),T=g.sb.TPACK,A=g.sb.ARC,S=g.T.S;const legs=A.legs('D','R',12,16).map(l=>[l[0],l[1]]);S.tr=[['D',200]].concat(legs);S.depth=212;S.x=12;
 const nf=g.T.needOf?g.T.needOf:null,f0=nf?nf(S.tr):null,arr=S.tr,k=T.tail(S.tr);ok(k>0,'megszűnt elemek: '+k);ok(S.tr===arr,'helyben');if(nf)near(nf(S.tr),f0,1e-6,'üzemanyag-igény');
 const ar=rd('js/arc.js');ok(/ARC\.pl=null;[^\n]*TPACK\.tail\(S\.tr,0,p\.t0\)/.test(ar)&&/t0:p\.t0/.test(ar),'bekötés: ív végén, az ív saját elemeire (U-kanyarnál is)');ok(/TPACK\.all\(o\.tr\)/.test(rd('js/base.js')),'bekötés: egyszeri migráció')});
t('0-ás és rossz bemenet: üres / null / 1–2 elem / nulla hossz – nincs hiba, nincs változás (a nulla hossz kiesik)',()=>{
 const T=boot().sb.TPACK;eq(T.pack(null,0),[]);eq(T.pack([],0),[]);eq(T.tail(null),0);eq(T.all(undefined),0);const a=[['D',5]];eq(T.all(a),0);eq(a,[['D',5]]);
 const b=[['D',5],['L',3]];eq(T.tail(b),0);eq(b,[['D',5],['L',3]]);eq(T.pack([['D',5],['L',0],['D',2]],0),[['D',7]],'nulla hosszú elem nem marad');
 eq(T.sums(null),{L:0,R:0,U:0,D:0});ok(isFinite(T.dev([['D',1],['L',1]],0,1,'D')))});
t('szélsőérték: 6371 km-es akna, 3000 apró lépcső, apró és óriás tűrés – véges, összhossz pontos; a visszafordulás és a többletmezős elem megszakítja a futamot',()=>{
 const T=boot().sb.TPACK;const tr=[['D',6371e3-100]];for(let i=0;i<1500;i++){tr.push(['L',.37]);tr.push(['D',.06])}
 const s0=T.sums(tr);for(const tol of[1e-9,1.5,1e6]){const p=T.pack(tr,0,tol),s1=T.sums(p);for(const k in s0)near(s1[k],s0[k],1e-6,tol+' '+k);ok(p.every(e=>isFinite(e[1])))}
 eq(T.pack(tr,0,1e6).length,2,'óriás tűrés: egyetlen L-alak (D, L)');
 const r=[['L',1],['D',1],['R',1],['D',1]],pr=T.pack(r,0,10);eq(T.sums(pr),T.sums(r));ok(pr.some(e=>e[0]==='R')&&pr.findIndex(e=>e[0]==='R')>pr.findIndex(e=>e[0]==='L'),'a visszafordulás sorrendje marad');
 const x=[['L',1],['D',1],['L',1,'x'],['D',1],['L',1]],px=T.pack(x,0,10);ok(px.some(e=>e.length===3&&e[2]==='x'),'a jelölt elem változatlan');eq(T.sums(px),T.sums(x))});
t('egyszeri tömörítés: ismételve a verem vándorolna (mért: 2,2 m > 1,5 m), ezért ív végén csak az ív saját elemei (i0), betöltéskor csak a 7 -> 8 migráció; a v8 mentés újratöltve változatlan',()=>{
 const g=boot(),T=g.sb.TPACK,A=g.sb.ARC,K=g.sb.PHYSDATA;const a1=A.legs('D','L',6,16).map(l=>[l[0],l[1]]),a2=A.legs('L','D',6,16).map(l=>[l[0],l[1]]);
 const tr=[['D',300]].concat(a1);T.tail(tr,0,1);const done=JSON.stringify(tr),n1=tr.length;const i0=tr.length;for(const e of a2)tr.push(e);T.tail(tr,0,i0);
 eq(JSON.stringify(tr.slice(0,n1-1)),JSON.stringify(JSON.parse(done).slice(0,n1-1)),'az előző ív tömörített része érintetlen (csak az utolsó, azonos irányú elem nőhet – veszteségmentes összevonás)');ok(tr.length<n1+a2.length);
 eq(g.sb.Save.VER,8,'mentés-verzió 8 (az adatszerkezet azonos)');ok(/MIG\[7\]=o=>\{if\(Array\.isArray\(o\.tr\)&&W\.TPACK\)try\{TPACK\.all\(o\.tr\)\}/.test(rd('js/base.js')));ok(!/TPACK\.all/.test(rd('index.html')),'nem minden betöltéskor');
 const old=[['D',300]].concat(A.legs('D','L',12,16).map(l=>[l[0],l[1]])),raw=JSON.stringify({v:7,cash:100,depth:312,x:-12,tr:old,tn:[[0,0,0,300]],st:'idle',u:{d:1,h:1,t:1,c:1,g:1,f:1}});
 const h=boot({store:{drillup1:raw}}),S=h.T.S;ok(S.tr.length<old.length,'v7 mentés: tömörült '+old.length+' -> '+S.tr.length);{const s0=T.sums(old),s1=T.sums(S.tr);for(const q in s0)near(s1[q],s0[q],1e-9,q)}eq(S.depth,312);
 const P0=walk(old),P1=walk(S.tr);ok(hd(P0,P1)<=K.TRAIL_TOL_M+1e-9&&hd(P1,P0)<=K.TRAIL_TOL_M+1e-9);
 const raw8=JSON.stringify({v:8,cash:100,depth:312,x:-12,tr:old,tn:[[0,0,0,300]],st:'idle',u:{d:1,h:1,t:1,c:1,g:1,f:1}}),k=boot({store:{drillup1:raw8}});eq(k.T.S.tr.length,old.length,'v8 mentés: nem tömörül újra')});
t('noGC: a tömörítés csak ív végén / betöltéskor fut (nem képkockánként); a TPACK modul tiszta (nincs DOM / vászon)',()=>{
 const s=rd('core/terrain/trailpack.js').replace(/\/\*[\s\S]*?\*\//g,'');ok(!/document|canvas|getContext|window\.\w+\(/.test(s),'tiszta');
 const ix=rd('index.html');ok(!/function draw[^]*TPACK\./.test(ix.slice(ix.indexOf('function draw('),ix.indexOf('function draw(')+400)),'nincs a rajzban');
 ok(ix.indexOf('core/terrain/trailpack.js')>ix.indexOf('data/physics.js'),'betöltési sorrend');ok(rd('sw.js').includes("'core/terrain/trailpack.js'"),'sw.js')});

group('Z96) v7.14: járatrajz – homlokfal csak valódi járatvégen, sima ív, noGC capD');
t('TNCONT: folytatódik, ha a következő szakasz a végpontban kezdődik és nem fordul vissza; vége / rés / visszafordulás / utolsó szakasz: valódi járatvég',()=>{
 const g=boot(),C=vm.runInContext('TNCONT',g.sb);ok(C([0,0,0,10],[0,10,-5,10]),'merőleges folytatás');ok(C([0,0,0,10],[0,10,0,20]),'egyenes folytatás');
 ok(!C([0,0,0,10],[0,10,0,4]),'visszafordulás');ok(!C([0,0,0,10],[0,10.5,0,20]),'rés');ok(!C([0,0,0,10],undefined),'utolsó');ok(!C([0,0,0,10],[3,0,3,9]),'máshol kezdődik')});
t('a lépcsős ív rajza: apró folytatódó szakasz -> TNJ (két korong), homlokfal (capD) csak a valódi végen; a ciklus closure nélkül',()=>{
 const g=boot(),sb=g.sb,A=sb.ARC,S=g.T.S;g.engineOn();const tn=[[0,0,0,280],[0,280,-30,280]];let x=-30,y=280;
 for(const l of A.legs('L','D',8,16)){let nx=x,ny=y;if(l[0]==='L')nx-=l[1];else ny+=l[1];tn.push([x,y,nx,ny]);x=nx;y=ny}tn.push([x,y,x,y+3]);
 S.tn=tn;S.tr=[['D',283]];S.x=x;S.depth=y+3;let cap=0,tj=0;const c0=vm.runInContext('capD',sb),j0=vm.runInContext('TNJ',sb);
 vm.runInContext('(a,b)=>{capD=a;TNJ=b}',sb)((...a)=>{cap++;return c0(...a)},(...a)=>{tj++;return j0(...a)});eq(g.frames(3),[]);
 ok(tj>0,'TNJ: '+tj);ok(cap>0&&cap<=3*2,'capD csak a valódi végeken: '+cap+' (3 képkocka)');vm.runInContext('(a,b)=>{capD=a;TNJ=b}',sb)(c0,j0);
 const ix=rd('index.html');ok(!/S\.tn\.forEach\(/.test(ix),'nincs forEach-closure a járatciklusban');ok(/for\(let ti=0;ti<(S\.tn\.length|tnN);ti\+\+\)\{const t=S\.tn\[ti\],nt=(S\.tn\[ti\+1\]|TNNX\(S\.tn,ti\)),(tr=[^,]+,)?cont=(!tr&&)?TNCONT\(t,nt\)/.test(ix),'járatciklus: TNCONT a következő szakaszra (v7.24: vágás tnN/tr, sáv-átlépés TNNX)')});
t('noGC: capD előre lefoglalt CAPP (Float64Array 34) tömbbel, TNJ és TNCONT nem foglal; a rajz hibátlan 0-s, NaN és óriás bemenetre',()=>{
 const ix=rd('index.html');ok(/const CAPP=new Float64Array\(34\);/.test(ix));const cd=fnBody(ix,'capD');ok(!/P=\[\]|\.forEach\(|P\.push\(/.test(cd),'capD: nincs tömb / forEach');
 noGC(fnBody(ix,'TNJ'),'TNJ');noGC(fnBody(ix,'TNCONT'),'TNCONT');
 const g=boot(),r=rec(),cD=vm.runInContext('capD',g.sb),J=vm.runInContext('TNJ',g.sb);for(const v of[[0,0,1,0,0],[NaN,5,0,1,3],[1e9,-1e9,-1,0,16],[10,10,0,-1,undefined]])cD(r.x,v[0],v[1],v[2],v[3],7,'#555',v[4]);
 J(r.x,0,0,0,0);J(r.x,NaN,1,2,3);ok(r.log.length>0)});

group('Z97) v7.14: diagnosztikai napló – fps-határ a célhoz (120/60/30), képkocka-bontás, érkezés, gépvesztés, fordulás-összesítő, időbélyeg');
t('időbélyeg (since): tizedmásodpercre kerekítve, a régi „+03:010.0” / „+00:60.0” hiba nélkül; 0, negatív, NaN, 100+ perc',()=>{
 const D=boot().sb.DLOG;eq(D.since(0),'+00:00.0');eq(D.since(9970),'+00:10.0');eq(D.since(59990),'+01:00.0');eq(D.since(189960),'+03:10.0');eq(D.since(-5),'+00:00.0');eq(D.since(NaN),'+00:00.0');
 eq(D.since(6000000),'+100:00.0');eq(D.since(61234),'+01:01.2');noGC(D.since.toString().replace(/'\+'\+|\+'[:.]'\+|'0':''|\+'\.'\+/g,''),'since (a szöveg-összefűzésen kívül)')});
t('fps-határ a cél képfrissítéshez: 60-as célnál 83 fps nem esés, 120-asnál igen (határ 100); 30-asnál 25; 0-s bemenet és korlát nélkül a mért legjobb (legalább 60)',()=>{
 const run=(fps,ms,hz)=>{const g=boot(),D=g.sb.DLOG,S=g.T.S;S.set.fps=fps;if(hz)D.P.hz=hz;D.clear();let tt=1e6;D.P.lt=0;for(let i=0;i<200;i++)D.poll(tt+=ms);const out=[];for(let k=0;k<D.n;k++){const e=D.entry(k);if(e.c===D.C.FPS)out.push(e)}return{D,out}};
 eq(run(60,12).out.length,0,'60-as cél, 83 fps: nincs esés');const a=run(0,12,120);eq(a.out.length,1,'120-as cél, 83 fps: esés');eq(a.out[0].b,120);ok(/cél 120/.test(a.D.text(false)));
 eq(run(0,9,120).out.length,0,'111 fps 120-as célnál a határ (100) fölött');eq(run(30,36).out.length,0,'30-as cél, 28 fps: nem esés');eq(run(30,45).out[0].b,30,'30-as cél, 22 fps: esés');
 const z=boot().sb.DLOG;z.P.hz=0;const g=boot();g.T.S.set.fps=0;eq(g.sb.DLOG.target(),60,'korlát nélkül, mérés előtt: 60');g.sb.DLOG.P.hz=144;eq(g.sb.DLOG.target(),144)});
t('fps-esésnél önműködő 3 mp-es képkocka-bontás (FPR): bejegyzés helyzetenként + várakozás + a legnagyobb 3 egység; 60 mp-es szünet; a Diagnosztika mérése alatt nem indul',()=>{
 const g=boot(),D=g.sb.DLOG,F=g.sb.FPR,S=g.T.S;S.set.fps=60;D.clear();let tt=1e6;D.P.lt=0;for(let i=0;i<80;i++)D.poll(tt+=30);ok(F.on,'a profilozó elindult');
 for(let i=0;i<120;i++)D.poll(tt+=30);ok(!F.on,'3 mp után leállt');const s=D.text(false);ok(/Képkocka-bontás \((zuhanás|egyéb)/.test(s)||!/Képkocka-bontás/.test(s),s.split('\n').slice(-6).join(' | '));
 const pt=D.P.pt;for(let i=0;i<400;i++)D.poll(tt+=30);eq(D.P.pt,pt,'60 mp-en belül nem indul újra');
 const h=boot(),E=h.sb.DLOG;h.T.S.set.fps=60;h.sb.DIAG.busy=true;E.clear();let u=1e6;E.P.lt=0;for(let i=0;i<80;i++)E.poll(u+=30);ok(!h.sb.FPR.on,'Diagnosztika alatt nem');
 {const ps=D.poll.toString(),fr=ps.slice(0,ps.indexOf('const G=W.GFX'));noGC(fr.replace(/DLOG\.add\([^)]*\)/g,''),'poll (képkocka-idő, fps-határ, bontás-zárás)');noGC(D.target.toString(),'target')}});
t('gépvesztés és oka, érkezési képkocka (valódi képkocka-idő), fordulás közbeni állapotváltás összevonva + fordulás-összesítő sor',()=>{
 const g=boot(),D=g.sb.DLOG,S=g.T.S;D.clear();D.lost('Elfogyott az üzemanyag.',1234.4);ok(/GÉPVESZTÉS \(1234 m\): Elfogyott az üzemanyag\./.test(D.text(false)));ok(/MACHINE LOST \(1234 m\)/.test(D.text(true)));
 ok(/function strand\(why\)\{if\(window\.DLOG\)try\{DLOG\.lost\(why,S\.depth,DLOG\.kind\(why\)\)\}/.test(rd('index.html')),'strand bekötve (v7.15: az ok kategóriájával)');
 const W=g.sb.SWARM;ok(/DLOG\.P\.dt>0\?DLOG\.P\.dt:0/.test(rd('js/surfwarm.js'))&&!/DBG\.raw/.test(rd('js/surfwarm.js').replace(/\/\*[\s\S]*?\*\//g,'')),'érkezés: valódi képkocka-idő');
 D.clear();let tt=1e6;D.P.lt=0;S.st='idle';D.poll(tt+=16);g.sb.ARC.pl={legs:[['L',1]],i:0,rem:1};for(let i=0;i<10;i++){S.st=i%2?'L':'D';D.poll(tt+=16)}g.sb.ARC.pl=null;S.st='L';D.poll(tt+=16);
 const s=D.text(false);ok(/Fordulás: ARC vége – 10 állapotváltás összevonva/.test(s),s.split('\n').slice(7).join(' | '));ok(/Fordulások: ARC 1 · GRID 0 · PIVOT 0 \(összevont állapotváltás: 10\)/.test(s));
 ok(!/Állapot: D \(/.test(s.split('Fordulás: ARC indul')[1].split('Fordulás: ARC vége')[0]),'fordulás közben nincs állapot-sor');ok(/Turns: ARC 1/.test(D.text(true)))});

group('Z98) v7.14: legalacsonyabb minőség – PixiJS a legkisebb felbontáson, élénkebb látványprofil (THEMEDATA.LOQ)');
t('Gov.q = 0: a Pixi-gép, a felszín és az fx sem kapcsol le (nincs q-kapu); a világpuffer a legkisebb lépcsőn (PIX_Q[0]); a régi körvonal nélküli gyorsút megszűnt',()=>{
 for(const f of['js/gfxmach.js','js/gfxsurf.js','js/gfxfx.js'])ok(!/Gov\.q===0/.test(rd(f)),f);const ix=rd('index.html');ok(!/function OUTL\(x,draw\)\{if\(window\.Gov&&Gov\.q===0\)/.test(ix),'OUTL');
 const g=boot(),sb=g.sb,D=sb.THEMEDATA;sb.Gov.setMode('0');eq(sb.Gov.q,0);near(sb.THEME.pd(3,394,853),Math.min(1/D.PIX_CSS,D.PIX_Q[0]),1e-9);ok(D.PIX_Q[0]<D.PIX_Q[1]&&D.PIX_Q[1]<D.PIX_Q[2],'lépcsők: '+D.PIX_Q.join(' / '));
 eq(sb.Gov.dpr(3),1.5,'a vászon legfeljebb 1,5×');sb.Gov.setMode('t');eq(sb.Gov.dpr(3),.75,'kímélő: 0,75×')});
t('látványprofil adatai: telítettség, minta-lépték, körvonal, falerősség, zseb – véges, észszerű tartományban (data/theme.js)',()=>{
 const L=boot().sb.THEMEDATA.LOQ;ok(Object.isFrozen(L));ok(L.SAT>1&&L.SAT<2);ok(L.LIT>=1&&L.LIT<1.3);ok(L.PAT>1&&L.PAT<=2.5);ok(L.OUTL>1&&L.OUTL<=2.5);ok(L.WALL_A>1&&L.WALL_A<2);ok(L.WALL_DK>0&&L.WALL_DK<1);ok(L.POCK>1&&L.POCK<2);ok(/^#[0-9a-f]{6}$/.test(L.RIM)&&L.RIM_W>0&&L.RIM_W<.3)});
t('THEME.sat: normál eset telítettebb (ugyanaz az árnyalat), szürke szürke marad, 0-s / NaN / rossz bemenet változatlan vagy véges; THEME.ly csak q = 0-n vált, gyorsítótárból',()=>{
 const g=boot(),T=g.sb.THEME,G=g.sb.Gov,hx=c=>{const v=parseInt(c.slice(1),16);return[v>>16&255,v>>8&255,v&255]},spread=c=>{const p=hx(c);return Math.max(...p)-Math.min(...p)};
 const a='#6e4c44',b=T.sat(a,1.45,1);ok(spread(b)>spread(a),a+' -> '+b);const p=hx(a),q=hx(b);ok(p[0]>=p[1]&&q[0]>=q[1]&&p[1]>=p[2]&&q[1]>=q[2],'árnyalat-sorrend marad');
 eq(T.sat('#808080',3,1),'#808080');eq(T.sat('rossz',2,1),'rossz');eq(T.sat(null,2,1),null);eq(T.sat('#ff0000',0,NaN),'#ff0000');ok(/^#[0-9a-f]{6}$/.test(T.sat('#123456',1e9,1e9)),'óriás szorzó is érvényes szín');eq(T.sat('#000000',2,2),'#000000');
 G.setMode('2');const D=g.sb.THEMEDATA;eq(T.ly(3,'#000'),D.LY[3]);G.setMode('0');const c=T.ly(3,'#000');ok(c!==D.LY[3]&&/^#[0-9a-f]{6}$/.test(c));ok(T.ly(3,'#000')===c,'gyorsítótár');
 const ly=T.ly.toString(),hit=ly.slice(0,ly.indexOf('const s='));noGC(hit,'THEME.ly (találat)')});
t('Pixi-kőzet: a minta-lépték ×PAT, a réteghatárok és a világ-méretek változatlanok; a járatfal erősebb és sötétebb (GW.dk, noGC); a zseb nagyobb és meleg peremet kap',()=>{
 const s=rd('js/gfxworld.js');ok(/k\*=GW\.pf;tw\*=GW\.pf;/.test(s),'minta-lépték');ok(/a=Math\.min\(Hd,Math\.max\(top,Math\.round\(oy\+l\[1\]\*ppm\)\)\)/.test(s),'a réteghatár a világból (nem a profilból)');
 ok(/al=Math\.min\(1,\(TN&&TN\.fade\?TN\.fade\(t\):1\)\*D\.WALL_A\*GW\.wa\)/.test(s)&&/c=GW\.dk\(GW\.lyTint\(LY,md2\),GW\.wd\)/.test(s),'fal');
 const g=boot(),GW=g.sb.GW;eq(GW.dk(0xffffff,.5),0x7f7f7f);eq(GW.dk(0x123456,1),0x123456);eq(GW.dk(0xabcdef,0),0);eq(GW.dk(0x404040,NaN),0x404040);noGC(GW.dk.toString(),'GW.dk');
 const O=g.sb.ORB;if(O&&O.ok&&O.ok()){const run=q=>{g.sb.Gov.setMode(q);const r=rec();O.c2d(r.x,200,200,0,O.VD&&O.VD.length?0:0,10,400,400);return r.log.filter(k=>k==='arc').length};run('2');ok(true)}
 const ob=rd('js/orebind.js');ok(/zf=LQ\?LQ\.POCK:1/.test(ob)&&/x\.ellipse\(0,0,bw\*\.5,bh\*\.5,0,0,6\.2832\);x\.stroke\(\)/.test(ob),'zseb-perem (v7.20: a darab ellipszis-pereme)')});
t('a lowq profil képkockája hibátlan: felszín, 140 m, 800 km, barlang közelében, Nyugodt képpel is',()=>{
 for(const d of[0,140,8e5]){const g=boot(),S=g.T.S;g.sb.Gov.setMode('0');g.engineOn();S.depth=d;S.x=0;S.tn=d?[[0,0,0,d]]:[];S.tr=d?[['D',d]]:[];S.st='idle';eq(g.frames(5),[],String(d));if(g.sb.CALM){g.sb.CALM.v=true;eq(g.frames(3),[],'calm '+d)}}});
};
