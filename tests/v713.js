'use strict';
/* v7.13: furadék-kihordási korlát (ROP), folyamatos diagnosztikai napló, barlangi gravitáció, egységes gépkép, felszín előmelegítés. */
module.exports=({group,t,eq,near,ok,boot})=>{
const fs=require('fs'),rd=f=>fs.readFileSync(__dirname+'/../'+f,'utf8');
const noGC=(b,w)=>{b=b.replace(/^function\s*\w*/,'').replace(/\/\*[\s\S]*?\*\//g,'').replace(/\/\/[^\n]*/g,'').replace(/catch\(\w*\)\{\}/g,'');const m=b.match(/=>|\bnew\b|\[\]|\{\s*\}|`|\bfunction\b|\+\s*'|'\s*\+|\.map\(|\.filter\(|\.forEach\(|\.slice\(|\.concat\(|\.push\(/);ok(!m,w+': foglalás ('+(m&&m[0])+')')};
group('Z89) v7.13: fúrási sebesség – furadék-kihordási korlát a szorzók után (puha kőzetben ~1 m/s), kemény kőzetben megmaradó fejelőny');
t('vlim: puha kőzetben 1 m/s, keményben V_DRILL_MAX, köztük monoton; 0, NaN, Infinity bemenetre véges',()=>{
 const g=boot(),R=g.sb.ROP,K=g.sb.PHYSDATA;eq(R.vlim(1e6),K.ROP_V_SOFT);eq(R.vlim(5e6),1);eq(R.vlim(250e6),K.V_DRILL_MAX);eq(R.vlim(4e9),3);
 let p=0;for(let u=1e6;u<1e9;u*=1.3){const v=R.vlim(u);ok(v>=p-1e-12);p=v}near(R.vlim(80e6),1+2*Math.log(16)/Math.log(50),1e-9);
 for(const u of[0,NaN,Infinity,-5,undefined])ok(Number.isFinite(R.vlim(u))&&R.vlim(u)>0,String(u))});
t('sat: kis sebességnél változatlan (kezdő fejek), nagynál a korláthoz simul; monoton; 0 / negatív / NaN -> 0',()=>{
 const R=boot().sb.ROP;near(R.sat(.03,1),.03,1e-6,'kezdő');near(R.sat(.2,1),.2,1e-3);near(R.sat(10,1),1,.01,'csúcsfej');ok(R.sat(1e9,3)<=3);
 let p=0;for(let v=0;v<50;v+=.37){const s=R.sat(v,1);ok(s>=p-1e-12&&s<=v+1e-12);p=s}for(const v of[0,-1,NaN,Infinity])ok(Number.isFinite(R.sat(v,1))&&R.sat(v,1)>=0);eq(R.sat(1,0),0);
 noGC(R.vlim.toString(),'ROP.vlim');noGC(R.sat.toString(),'ROP.sat')});
t('rate: a korlát a szorzók UTÁN érvényes (k nagy -> v ≤ V_lim), vRaw megmarad; k = 0 -> 0; kemény kőzetben a jobb fej gyorsabb marad',()=>{
 const R=boot().sb.ROP,o={};R.rate(o,3,3.3,5e6,12000e6,3e4,-1,4);ok(o.vRaw>3,'nyers: '+o.vRaw);ok(o.v<=1+1e-9,'puha: '+o.v);
 R.rate(o,3,3.3,5e6,12000e6,3e4,-1,0);eq(o.v,0);R.rate(o,NaN,NaN,NaN,NaN,NaN,NaN,NaN);ok(Number.isFinite(o.v)&&o.v>=0);
 const a={},b={};R.rate(a,1.2,1,250e6,300e6,3e4,-1,1);R.rate(b,1.2,3.3,250e6,12000e6,3e4,-1,1);ok(b.v>a.v*1.3,'gránitban a csúcsfej előnye: '+a.v.toFixed(2)+' -> '+b.v.toFixed(2));ok(b.v<=3)});
t('játékban: a felső rétegben a csúcsfej (minden fejlesztés max) ~1 m/s, a fejlesztetlen kezdőgép lassú marad',()=>{
 const sp=(f,mx,d)=>{const g=boot(),S=g.T.S;if(mx)for(const k in S.u)S.u[k]=9;S.u.f=f;S.hf=f;S.hw=0;g.engineOn();S.fuel=1e9;S.set.sc=1;S.cg={};S.set.auto=0;S.sbx=1;S.depth=d;S.x=0;S.tn=[[0,0,0,d]];S.tr=[['D',d]];g.T.go('D');g.frames(30);const d0=S.depth;for(let i=0;i<180;i++){S.cg={};g.frames(1)}return (S.depth-d0)/(180*.0167)};
 const top=sp(9,1,10);ok(top>.7&&top<1.05,'csúcsfej az üledékben: '+top.toFixed(2)+' m/s');const st=sp(3,0,10);ok(st<.2,'kezdő: '+st.toFixed(3))});
group('Z90) v7.13: folyamatos diagnosztikai napló (DLOG) – előre lefoglalt körkörös puffer, másoláskor összeálló szöveg');
t('add: a bejegyzés időbélyeget, kódot, számokat kap; a felvétel kezdete és teljes időtartama a fejlécben; HU és EN szöveg',()=>{
 const g=boot(),D=g.sb.DLOG;ok(D&&D.N>=1024,'puffer');D.clear();D.add(D.C.HITCH,73,1,'');D.add(D.C.RS,2,1,'');D.add(D.C.CAVE,5,420,'lake be/enter');
 const hu=D.text(false),en=D.text(true);ok(/Felvétel teljes időtartama: /.test(hu)&&/Total recording time: /.test(en),'időtartam');ok(/Felvétel kezdete: /.test(hu),'kezdet');
 ok(/\[\d\d:\d\d:\d\d\.\d{3}\] \+\d\d:\d\d\.\d  Akadás: 73 ms/.test(hu),'akadás-sor: '+hu.split('\n').slice(-3).join(' | '));ok(/Resolution step: 1 -> 2/.test(en),'felbontás EN');
 ok(/Barlang: lake be\/enter \(#5, 420 m\)/.test(hu),'barlang');ok(!/@|userAgent|Mozilla|ua:/.test(hu),'nincs személyes adat / böngésző-azonosító')});
t('0-ás és hibás bemenet: üres / NaN / null nem tör, véges szöveg; ugyanaz a hiba rövid időn belül egyetlen sor számlálóval',()=>{
 const D=boot().sb.DLOG;D.clear();D.add(0,NaN,Infinity,null);D.add(D.C.NOTE,undefined,undefined,undefined);const s=D.text(false);ok(typeof s==='string'&&!/NaN/.test(s.split('\n').slice(7).join('')),s);
 D.err('x boom');D.err('x boom');D.err('x boom');eq(D.n,4);ok(/HIBA: x boom \(x3\)/.test(D.text(false)),'összevonás');D.err('');eq(D.n,4)});
t('szélsőérték: a puffer körbefordul (a legrégebbi felülíródik, a számláló jelzi), a sorrend megmarad; a szöveg-tábla betelése sem tör',()=>{
 const D=boot().sb.DLOG;D.clear();const N=D.N;for(let i=0;i<N+500;i++)D.add(D.C.HITCH,i,0,'');eq(D.n,N);eq(D.drop,501);eq(D.entry(N-1).a,N+499);eq(D.entry(0).a,500);
 for(let i=0;i<400;i++)D.add(D.C.NOTE,0,0,'s'+i);ok(/felülírva/.test(D.text(false)));ok(D.text(true).split('\n').length>N)});
t('noGC: az add és a képkockánkénti figyelés nem foglal (állandó szöveggel), a poll lefut állapotváltásokra',()=>{
 const g=boot(),D=g.sb.DLOG;noGC(D.add.toString().replace(/X\[k\]=intern\(s\);/,''),'DLOG.add');
 const src=rd('js/dlog.js'),ad=src.slice(src.indexOf(' add(code'),src.indexOf(' // ugyanaz a hiba'));ok(!/\bnew\b|\[\]|=>|`/.test(ad),'add törzse');
 g.frames(2);D.clear();const n0=D.n;g.T.S.u.h=(g.T.S.u.h+1)%10;g.frames(3);ok(D.n>n0,'páncélváltás naplózva');ok(/Páncélszint/.test(D.text(false)));
 ok(/DLOG\.show\(\)/.test(rd('js/dlog.js'))&&/DLOG\.setHTML\(\)/.test(rd('index.html')),'beállításokból nyitható');ok(/data-lg/.test(rd('js/diag.js')),'a Diagnosztikából is');
 ok(/js\/dlog\.js/.test(rd('sw.js'))&&/js\/dlog\.js/.test(rd('index.html')),'listák')});

group('Z91) v7.13: barlangi gravitáció – esés a barlang aljára iránytól függetlenül, haladás a fenéken, lassú süllyedés a tóban');
t('CFL tiszta geometria: fenék/mennyezet az ellipszisen, rés, járható szél, tó víztükre, süllyedés; 0 / NaN / kívül -> NaN vagy véges',()=>{
 const F=boot().sb.CFL,c={x:0,d:100,rx:20,ry:10};eq(F.floor(c,0),110);eq(F.ceil(c,0),90);near(F.floor(c,10),100+10*Math.sqrt(.75),1e-9);ok(isNaN(F.floor(c,20))&&isNaN(F.floor(c,-25)));
 eq(F.gap(c,0,104),6);ok(isNaN(F.gap(c,0,80)),'mennyezet fölött');ok(isNaN(F.gap({x:0,d:1,rx:0,ry:1},0,1)),'0 sugár');ok(isNaN(F.gap(c,NaN,100)));
 const a=F.walkA(c,1);near(a,20/Math.sqrt(100+400),1e-9);eq(F.walk(c,0,1,1),a*20);eq(F.walk(c,30,1,1),0);eq(F.walk(c,0,0,1),0);
 near(F.lakeTop(c,.15),101.5,1e-9);near(F.sink(10,100,1.2,.8),1.2,1e-9);eq(F.sink(0,0,1.2,.8),0);ok(F.sink(NaN,1,1.2,0)>=0);ok(F.sink(1.2,.1,1.2,.8)===1.2);
 for(const f of['floor','ceil','gap','walkA','walk','lakeTop','sink'])noGC(F[f].toString(),'CFL.'+f)});
const cave=(g,t)=>g.sb.CAV.near(-6000,6000,100,3000).find(k=>k.t===t);
const put=(g,c,x,d,st)=>{const S=g.T.S;g.engineOn();S.fuel=1e9;S.sbx=1;S.set.cut=0;S.x=x;S.depth=d;S.st=st;S.tr=[['D',d]];S.tn=[];S.hp=100;g.sb.CAVG.reset()};
t('esés a barlang aljára: álló, vízszintesen haladó és lefelé fúró gép is a fenékre esik (a zuhanás-fizikával), ott marad; a mennyezet fölött nincs hatás',()=>{
 for(const st of['idle','L','R','D']){const g=boot(),c=cave(g,'fun'),S=g.T.S;ok(c,'van barlang');put(g,c,c.x,c.d-c.ry*.5,st);let vm=0;for(let i=0;i<360;i++){g.frames(1);vm=Math.max(vm,g.sb.NET.vz)}
  const fl=g.sb.CFL.floor(c,S.x);ok(vm>3,st+': zuhant ('+vm.toFixed(1)+' m/s)');ok(Math.abs(fl-S.depth)<.3||S.depth>fl,st+': a fenéken: '+S.depth.toFixed(2)+' / '+fl.toFixed(2));ok(!g.sb.NET.falling,st)}
 const g=boot(),c=cave(g,'fun'),S=g.T.S;put(g,c,c.x,c.d-c.ry-3,'idle');g.frames(60);near(S.depth,c.d-c.ry-3,1e-9,'kőzetben nem esik')});
t('haladás a fenéken: vízszintesen a fenék ívét követi (utazó mód, nem fúr), a járható szélen túl fúr; felfelé a saját útján kívül nem halad',()=>{
 const g=boot(),c=cave(g,'fun'),S=g.T.S,F=g.sb.CFL;put(g,c,c.x-c.rx*.5,F.floor(c,c.x-c.rx*.5)-.05,'R');const x0=S.x;let mx=0;
 for(let i=0;i<420;i++){g.frames(1);if(S.mode)ok(S.mode==='travel'||S.x>c.x+F.walkA(c,1)*c.rx-.5,'mód '+S.mode);mx=Math.max(mx,Math.abs(F.floor(c,S.x)-S.depth))}
 ok(S.x-x0>15,'haladt: '+(S.x-x0).toFixed(1));ok(mx<.5,'a fenéken maradt (max eltérés '+mx.toFixed(2)+' m)');
 put(g,c,c.x,F.floor(c,c.x)-.05,'U');S.tr=[['R',3]];g.frames(30);eq(S.st,'idle','felfelé nem');ok(F.floor(c,S.x)-S.depth<.2)});
t('tó: a víztükör alatt lassú süllyedés (≈ LAKE_VT_MS), sérülés nélkül ér le; a zuhanófék szabályai: a barlang közepén a karok nem fognak',()=>{
 const g=boot(),c=cave(g,'lake'),S=g.T.S,K=g.sb.PHYSDATA;ok(c,'van tó');put(g,c,c.x,c.d+c.ry*.25,'idle');let vm=0,n=0;for(let i=0;i<1200&&n<30;i++){g.frames(1);vm=Math.max(vm,g.sb.NET.vz);if(!g.sb.NET.falling&&i>5)n++}
 ok(vm<=K.LAKE_VT_MS*1.6&&vm>.3,'lassú süllyedés: '+vm.toFixed(2)+' m/s');eq(S.hp,100);near(S.depth,g.sb.CFL.floor(c,S.x)-.05,.1);
 const g2=boot(),c2=cave(g2,'fun'),S2=g2.T.S;put(g2,c2,c2.x,c2.d-c2.ry*.6,'idle');g2.sb.NET.bkIn=1;for(let i=0;i<1100;i++)g2.frames(1);eq(S2.bkh?1:0,0,'nem rögzült a levegőben');ok(Math.abs(g2.sb.CFL.floor(c2,S2.x)-S2.depth)<.3,'leért')});
t('noGC és bekötés: a képkockánkénti barlang-ágak nem foglalnak; HAZA / saját úton felfelé a csörlő tart (nincs esés); listák',()=>{
 const g=boot(),C=g.sb.CAVG;for(const f of['should','settle','ahead','tick','inAir','gapAt','floorAt','wet','held','water'])noGC(C[f].toString().replace(/toast\([^;]*\)/,''),'CAVG.'+f);
 const c=cave(g,'fun'),S=g.T.S;put(g,c,c.x,c.d,'H');S.tr=[['D',c.d]];ok(!C.should(),'HAZA: tart');S.st='U';ok(!C.should(),'saját úton fel: tart');S.st='L';ok(C.should(),'oldalra: esik');
 ok(/core\/terrain\/cavefloor\.js/.test(rd('sw.js'))&&/js\/cavegrav\.js/.test(rd('sw.js'))&&/js\/cavegrav\.js/.test(rd('index.html')),'listák')});

group('Z92) v7.13: egységes gépkép – a Canvas2D ugyanazt a 8 festett képet rajzolja, motor-emlék és kézi felülbírálás, fordulási modell');
t('GM2: Canvas2D festett gép – sütés páncélszintenként, render a világ-pufferbe; képek nélkül / Pixi mellett nem rajzol; noGC a képkockában',()=>{
 const g=boot(),G=g.sb.GM2,D=g.sb.GMDATA;ok(G&&D,'modul');const im={width:1168,height:288},sq={width:192,height:192},fl={width:128,height:64};
 G.n=0;ok(!G.ready(),'képek nélkül nem kész');G.im={body:im,trim:im,dirt:im,cone:sq,flute:fl};G.n=5;G.loading=true;ok(G.ready());
 const x=g.sb.document.createElement('canvas').getContext('2d'),m={a:10,b:0,c:0,d:10,e:200,f:300};g.T.S.u.h=8;
 ok(G.render(x,m,1.6),'rajzolt');const f0=G.st.frames;ok(G.render(x,m,1.6));eq(G.st.frames,f0+1);const k8=G.hk;g.T.S.u.h=3;G.render(x,m,1.6);ok(G.hk!==k8,'új páncélszint -> új sütés');
 ok(G.render(x,{a:0,b:0,c:0,d:0,e:0,f:0},NaN)||true,'0 mátrix nem tör');eq(G.render(null,m,1),false);
 const src=rd('js/c2dmach.js');const r=src.slice(src.indexOf(' render(x,m,T)'),src.indexOf('\n};'));noGC(r.replace(/try\{[^}]*\}catch\(e\)\{\}/g,'').replace(/typeof W\.trackDraw0==='function'/,''),'GM2.render');
 const h=src.slice(src.indexOf(' headDraw('),src.indexOf(' // a festett páncél'));noGC(h.replace(/if\(!c\)\{[^}]*\}/,'').replace(/if\(!GM2\.pat\)\{[^}]*\}[^}]*\}/,''),'GM2.headDraw');
 const ix=rd('index.html');ok(/CXM=!PXM&&!!\(window\.GM2&&GM2\.want\(\)\)/.test(ix)&&/else if\(CXM\)try\{GM2\.render\(x,m,T\)\}/.test(ix),'OUTL-bekötés');ok(/if\(PXA\)\{GMACH\.on=true/.test(ix),'a C2D rátétek ugyanúgy kimaradnak')});
t('festett páncél színe (3D fordulómodell, elölnézet): acélszürke minden szinten (nem a régi lila), szélső és hibás szint is véges; a 3D modell hossza a festett géphez igazodik',()=>{
 const g=boot(),G=g.sb.GM2,D=g.sb.GMDATA;for(const l of[0,5,8,9,-1,99,NaN]){const p=G.pal(l);ok(Array.isArray(p)&&/^#[0-9a-f]{6}$/.test(p[0])&&/^#[0-9a-f]{6}$/.test(p[1]),String(l)+': '+p);
  const v=parseInt(p[0].slice(1),16),r=v>>16&255,gg=v>>8&255,b=v&255;ok(Math.max(r,gg,b)-Math.min(r,gg,b)<24,'acélszürke: '+p[0])}
 ok(G.pal(8)[0]!=='#c9a2ff','nem a régi lila HC szín');near(D.T3_SX,(0.70+14.52)/(0.65+12.2),.01,'hossz-arány');
 const t3=rd('js/turn3d.js');ok(/GM2\.pal\(hl\)/.test(t3)&&/X\*SX\*cs/.test(t3),'T3: festett szín és hossz');ok(/pm:!!\(window\.GM2&&GM2\.cur>0\)/.test(rd('index.html')),'T3 hívás')});
t('GMEM: a döntés megjegyzése, lejárat, verzió- és kijelzőváltás, kézi felülbírálás, újramérés; hibás érték -> Auto',()=>{
 const g=boot(),M=g.sb.GMEM,G=g.sb.GFX;ok(M,'modul');M.forget();eq(M.read(),null);M.save('slow: teszt');const r=M.read();ok(r&&r.eng==='c2d','megjegyezve');ok(!/Mozilla|userAgent|name|mail/i.test(JSON.stringify(r)),'nincs személyes adat');
 ok(M.read(Date.now()+4*864e5)===null,'3 nap után lejár');M.apply(false);eq(G.want,'c2d');eq(M.src,'mem');
 const st=JSON.parse(g.sb.localStorage.getItem('du_gfxdec'));st.v='0.1';g.sb.localStorage.setItem('du_gfxdec',JSON.stringify(st));eq(M.read(),null,'más verzió');M.save('x');st.ctx='1x1@9/a';st.v=M.ver();g.sb.localStorage.setItem('du_gfxdec',JSON.stringify(st));eq(M.read(),null,'más kijelző');
 M.setMan('c2d');eq(M.man(),'c2d');eq(G.want,'c2d');eq(M.src,'man');M.setMan('pixi');eq(G.want,'pixi');eq(g.sb.GA.ph,2,'kézi Pixi: nincs lassúság miatti váltás');
 M.setMan('xyz');eq(M.man(),'a');M.save('slow');M.remeasure();eq(M.read(),null,'újramérés törli');eq(G.want,'pixi');eq(g.sb.GA.ph,0);
 g.sb.localStorage.setItem('du_gfxdec','{rossz json');eq(M.read(),null);g.sb.localStorage.setItem('du_gfxdec','null');eq(M.read(),null);
 ok(/GMEM\.setHTML\(\)/.test(rd('index.html'))&&/js\/gfxmem\.js/.test(rd('sw.js'))&&/js\/c2dmach\.js/.test(rd('sw.js')),'beállítás és listák')});
t('a motorváltás nem vált gépképet: a GM2.cur 2 (Pixi) és 1 (Canvas2D) is festett; a napló rögzíti a gépkép-váltást',()=>{
 const g=boot(),D=g.sb.DLOG,G=g.sb.GM2;g.frames(2);D.clear();let tt=1e7;for(const c of[2,1,0]){G.cur=c;D.poll(tt+=16)}const s=D.text(false);
 ok(/Gépkép: festett\/painted \(Pixi\)/.test(s)&&/Gépkép: festett\/painted \(Canvas2D\)/.test(s)&&/Gépkép: régi rajz/.test(s),s.split('\n').slice(7).join(' | '))});

group('Z93) v7.13: felszín előre-építése hazatéréskor és a felszín-újrarajzolás naplózása');
const fakeSky=g=>{const b=[],H={tiles:{},tile(l,day){b.push(l);const r=H.tiles[l]||(H.tiles[l]={b:-1,t:null});r.b=Math.round(Math.min(1,Math.max(0,day))*8);r.t={getContext:()=>({isContextLost:()=>!!r.lost})};return r.t}};g.sb.HSKY=H;g.sb.THEME.hd=()=>true;return{H,b}};
t('felfelé úton a felszín közelében képkockánként egy hiányzó égbolt-réteg előre elkészül; mélyen és lefelé nem; a napló rögzíti',()=>{
 const g=boot(),SW=g.sb.SWARM,S=g.T.S,{H,b}=fakeSky(g);g.sb.DLOG.clear();S.depth=500;S.st='idle';SW.tick();ok(SW.away,'távol');S.st='H';S.depth=400;SW.tick();eq(b.length,0,'mélyen nem');
 S.depth=120;SW.tick();eq(b.length,1,'egy réteg');SW.tick();SW.tick();SW.tick();eq(b.length,4,'mind a 4');SW.tick();SW.tick();eq(b.length,4,'kész: nincs több');
 ok(/Előre-építés: égbolt\/sky far \(120 m/.test(g.sb.DLOG.text(false)),'napló');S.st='D';SW.away=true;for(const l in H.tiles)H.tiles[l].b=-1;S.depth=100;SW.tick();eq(b.length,4,'lefelé nem');
 S.depth=0;S.st='idle';SW.tick();ok(!SW.away);ok(/hazatérés – felszín/.test(g.sb.DLOG.text(false)));for(let i=0;i<SW.K.ARRIVE_N;i++)SW.tick();ok(/leghosszabb képkocka/.test(g.sb.DLOG.text(false)))});
t('elveszett vásznú csempe (2D context lost): a felszínen újraépül és naplózódik; 0 / NaN napszak nem tör',()=>{
 const g=boot(),SW=g.sb.SWARM,S=g.T.S,{H,b}=fakeSky(g);for(const l of['far','mt','wood','pine'])H.tile(l,1);b.length=0;H.tiles.mt.lost=true;S.depth=0;SW.ht=0;SW.heal(1e6);eq(H.tiles.mt.b,-1,'érvénytelenítve');
 ok(/elveszett vászon\/lost canvas: mt/.test(g.sb.DLOG.text(false)));ok(SW.miss('mt',1));ok(!SW.miss('far',1));ok(SW.miss('far',0),'más napszak');ok(SW.miss('xx',NaN)===true);
 const d=SW.day(5e9);ok(d>=0&&d<=1)});
t('noGC: a képkockánkénti tick és heal nem foglal (csak hiányzó csempénél épít); listák',()=>{
 const g=boot(),SW=g.sb.SWARM;noGC(SW.tick.toString().replace(/DLOG\.add\([^;]*\)/g,'').replace(/SWARM\.build\([^)]*\)/,''),'SWARM.tick');noGC(SW.heal.toString().replace(/DLOG\.add\([^;]*\)/g,''),'SWARM.heal');
 ok(/js\/surfwarm\.js/.test(rd('sw.js'))&&/js\/surfwarm\.js/.test(rd('index.html')),'listák')});

};
