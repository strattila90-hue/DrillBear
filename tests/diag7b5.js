'use strict';
/* v7.0 7b-5: a diagnosztika bővítése a valós mobilos GPU-méréshez (js/diag.js). A böngésző (rAF, WebGL, PIXI) itt kamu:
   a valós számokat a tulajdonos méri a készüléken – ezek a tesztek a logikát, a képleteket és a zero-GC szabályt védik. */
module.exports=({group,t,eq,near,ok,boot})=>{
const fs=require('fs'),rd=f=>fs.readFileSync(__dirname+'/../'+f,'utf8');
group('Z76) v7.0 7b-5: diagnosztika – GPU, textúramemória, környezetvesztés, depó, képkockaidő-mérés');
const noGC=(b,w)=>{b=b.replace(/catch\(\w*\)\{\}/g,'');const m=b.match(/=>|\bnew\b|\[\]|\{\s*\}|`|\bfunction\b|\+\s*'|'\s*\+|\.toFixed\(|\.map\(|\.filter\(|\.forEach\(|\.slice\(|\.concat\(|\.push\(|\.subarray\(|\.sort\(/);ok(!m,'zero-GC: '+w+(m?' → '+b.slice(Math.max(0,m.index-30),m.index+30):''))};
// kamu rAF: a visszahívást eltesszük, a teszt adja a ts-t
const rig=(o={})=>{const g=boot(),sb=g.sb,D=sb.DIAG;let cb=null,nr=0;sb.requestAnimationFrame=f=>{cb=f;return ++nr};sb.cancelAnimationFrame=()=>{cb=null};
 const step=(ts)=>{const f=cb;cb=null;if(f)f(ts);return!!f};
 const run=(t0,dt,n,hook)=>{let ts=t0;for(let i=0;i<n;i++){if(hook)hook(i,ts);if(!step(ts))return ts;ts+=dt}return ts};
 return{g,sb,D,step,run,pending:()=>!!cb}};
const BT=(w,h,o={})=>Object.assign({realWidth:w,realHeight:h,_glTextures:{1:{mipmap:!!o.mip}},destroyed:false},o.rt?{framebuffer:{}}:{},o.x||{});

t('zero-GC: a képkockánkénti DIAG.tick és a rögzítés kezdete nem foglal; a pufferek előre lefoglalt Float32Array-ek; a mérés csak kérésre fut',()=>{const {D,sb}=rig();
 noGC(D.tick.toString(),'DIAG.tick');noGC(D.begin.toString(),'DIAG.begin');
 ok(Object.prototype.toString.call(D.RING)==='[object Float32Array]','RING Float32Array');eq(D.RING.length,D.C.CAP);ok(D.C.CAP>=60*120,'≥ 60 mp 120 Hz-en');
 eq(D.M.on,false,'betöltéskor nem mér');const src=rd('js/diag.js');ok(!/on\('frame'/.test(src),'nincs állandó frame-kampó');ok(/requestAnimationFrame\(DIAG\.tick\)/.test(src),'a visszahívás maga a DIAG.tick (nincs új closure)')});

t('gyors mérés (6 mp): átlag, p95, max, akadás a gyűrűpufferből; a puffer ugyanaz marad; a régi run(cb) felület a teljes jelentést adja',()=>{const {D,run,pending}=rig();const R0=D.RING;let got=null;
 ok(D.run(r=>got=r));ok(D.busy);ok(!D.arm('depot'),'egyszerre egy mérés');
 run(1000,1000/60,500,(i,ts)=>{});// 6 mp ≈ 360 képkocka
 ok(got,'kész');ok(!pending(),'a mérés után nincs több rAF');eq(D.busy,false);ok(D.RING===R0);
 near(got.fps,60,.5);near(got.avgMs,16.7,.1);eq(D.res.quick.hitch,0);ok(got.frames>=355&&got.frames<=362,'képkockák: '+got.frames);ok(got.gpu&&got.tex&&got.gl&&got.eng,'teljes jelentés');
 // egy akadás (80 ms) és egy alvás (2 s – nem minta)
 const {D:D2,step}=rig();let r2=null;D2.arm('quick',r=>r2=r);let ts=0;for(let i=0;i<400&&!r2;i++){ts+=i===100?80:i===200?2000:10;step(ts)}
 ok(r2);eq(r2.hitch,1);eq(r2.maxMs,80);near(r2.avgMs,10,0.3);near(r2.p95Ms,10,.01)});

t('(a) depó-mérés: csak a depó 30 mp-es nyitva tartása után indul, 20 mp-ig rögzít; a Pixi-depó képkockák aránya és a sütés/tartás-számlálók különbsége a jelentésben',()=>{const {D,sb,step}=rig();let vis=false;D.dvis=()=>vis;
 sb.GDEP.drew=true;let r=null;ok(D.arm('depot',q=>r=q));let ts=0;for(let i=0;i<600;i++){ts+=16;step(ts)}eq(D.M.ph,0,'zárt depónál vár');
 vis=true;const tv=ts;while(D.M.ph===0&&ts-tv<40000){ts+=16;step(ts)}ok(D.M.ph===1);ok(ts-tv>=D.C.DEP_SETTLE_MS-D.C.POLL_MS-20&&ts-tv<=D.C.DEP_SETTLE_MS+D.C.POLL_MS+20,'30 mp után: '+(ts-tv));
 const s=sb.GDEP.st,b0=s.bake;const t1=ts;while(!r&&ts-t1<30000){ts+=16;if(ts-t1>5000&&ts-t1<5017)s.bake++;step(ts)}ok(r);eq(r.mode,'depot');eq(r.durS,20);eq(r.dBake,1);ok(r.pixiDep>=99,'Pixi-arány: '+r.pixiDep);eq(D.res.depot,r);
 // a vizsgálat zárt depónál megszakad, ha a felhasználó leállítja
 const {D:D3}=rig();D3.dvis=()=>false;D3.arm('depot');D3.cancel();eq(D3.M.on,false);eq(D3.busy,false)});

t('(b) újranyitás-mérés: zárt depó → a 60 mp-es felszabadítás (GDEP.st.rel) → újranyitás pillanatától rögzít; Canvas2D-ben (nincs felszabadítás-jel) a zárva tartott idő számít',()=>{
 const {D,sb,step}=rig();let vis=true;D.dvis=()=>vis;const s=sb.GDEP.st;let r=null;D.arm('reopen',q=>r=q);let ts=0;
 for(let i=0;i<100;i++){ts+=16;step(ts)}eq(D.M.ph,0);vis=false;for(let i=0;i<100;i++){ts+=16;step(ts)}eq(D.M.rel,false);s.rel++;ts+=16;step(ts);ok(D.M.rel,'felszabadult');
 eq(D.M.ph,0,'zárt depónál még nem mér');vis=true;ts+=300;step(ts);eq(D.M.ph,1,'újranyitáskor indul');const t1=ts;while(!r&&ts-t1<30000){ts+=16;step(ts)}ok(r);eq(r.mode,'reopen');eq(r.dRel,0,'a felszabadítás a rögzítés előtt volt');
 const {D:E,step:st2}=rig();let v2=false;E.dvis=()=>v2;E.arm('reopen');let u=0;for(let i=0;i<5000&&!E.M.rel;i++){u+=16;st2(u)}ok(E.M.rel);ok(u>=E.relMs()+E.C.REL_SLACK_MS-E.C.POLL_MS,'C2D: '+u);eq(E.relMs(),sb.GDDATA.RELEASE_S*1000)});

t('(c) tartós játék: csak a látható fúrás nézetben indul (3 mp után), 60 mp-ig rögzít, a látható képkockák aránya a jelentésben; Nyugodt képben ugyanúgy mér',()=>{const {D,sb,run}=rig();let vis=false;D.wvis=()=>vis;sb.CALM.v=true;let r=null;D.arm('play',q=>r=q);
 run(0,16,1000);eq(D.M.ph,0,'beállítások / menü: nem indul');vis=true;run(16000,16,150);eq(D.M.ph,0,'3 mp még nem telt el');run(18400,16,100);eq(D.M.ph,1);ok(!r);
 let ts=20000,i=0;while(!r&&i++<5000){if(i===1000)vis=false;if(i===1500)vis=true;run(ts,16,1);ts+=16}ok(r);eq(r.durS,60);eq(r.calm,true);near(r.fps,62.5,.2);ok(r.inView>=85&&r.inView<=93,'látható: '+r.inView);
 ok(D.text(D.report(),'hu').includes('a mért nézet látszott: '+r.inView+'%'));ok(D.text(D.report(),'hu').includes('Értékelés ((c) alapján)'));sb.CALM.v=false});
t('a gyors mérés a beállítások képernyőjén fut: a felirat jelzi, és az értékelés nem ebből készül; a fúrás nézet felismerése (#v.dr + #cv, főmenü és párbeszéd nélkül)',()=>{const {D,sb,run}=rig();D.arm('quick');run(0,16,500);
 const h=D.text(D.report(),'hu'),e=D.text(D.report(),'en');ok(h.includes('a beállítások képernyőjén – nem játék közben')&&e.includes('on the settings screen – not during play'));ok(h.includes('Értékelés: a (c) tartós játék mérése után')&&!/Kiváló/.test(h));
 const els={v:{className:'dr'},cv:{clientWidth:400,clientHeight:800}},gi=sb.document.getElementById;sb.document.getElementById=k=>els[k]||null;ok(D.wvis());
 els.v.className='';ok(!D.wvis(),'nem a fúrás fül');els.v.className='dr';els.mm={clientHeight:500};ok(!D.wvis(),'főmenü');delete els.mm;els.natDlg={};ok(!D.wvis(),'párbeszéd');sb.document.getElementById=gi});

t('becsült textúramemória: realWidth × realHeight × 4 B, mipmappel × 4/3, a sütött RenderTexture külön; ismétlődés és megsemmisített textúra nem számít; tartalék forrás a textúra-gyorsítótár',()=>{const {D,sb}=rig();
 eq(D.tex().ok,false,'Pixi nélkül nincs becslés');
 const img=BT(1024,512),mip=BT(512,512,{mip:true}),rt=BT(2048,1024,{rt:true}),dead=BT(4096,4096,{x:{destroyed:true}}),zero=BT(0,0);
 sb.PIXI={MIPMAP_MODES:{OFF:0,POW2:1,ON:2},utils:{}};sb.GFX.app={renderer:{CONTEXT_UID:1,texture:{managedTextures:[img,mip,rt,img,dead,zero]}}};sb.GDEP.rt={baseTexture:rt};
 const x=D.tex();ok(x.ok);eq(x.src,'gpu');eq(x.nImg,2);eq(x.nRt,1);eq(x.mip,1);near(x.img,2+4/3,1e-9);near(x.rt,8,1e-9);eq(x.named.length,1);eq(x.named[0].k,'depot');near(x.named[0].mb,8,1e-9);
 sb.GFX.app={renderer:{CONTEXT_UID:1,texture:{}}};sb.PIXI.utils.BaseTextureCache={a:img,b:img,c:BT(256,256,{x:{_glTextures:null,mipmap:2}})};const y=D.tex();eq(y.src,'cache');eq(y.nImg,2);near(y.img,2+.25*4/3,1e-9);eq(y.nRt,1,'a depó-sütés a tartalék forrásnál is');
 sb.GFX.app=null;sb.PIXI=undefined;sb.GDEP.rt=null});

t('GPU-név: WEBGL_debug_renderer_info, tartalékként gl.RENDERER; futó Pixi mellett nem nyit új WebGL-környezetet; eszköz: OS/böngésző/modell egyedi azonosító és nyers UA nélkül',()=>{const {D,sb}=rig();
 const gl=(ext)=>({getExtension:k=>k==='WEBGL_debug_renderer_info'&&ext?{UNMASKED_RENDERER_WEBGL:1,UNMASKED_VENDOR_WEBGL:2}:null,getParameter:p=>p===1?'Adreno (TM) 730':p===2?'Qualcomm':p===7937?'WebKit WebGL':p===7936?'WebKit':'',RENDERER:7937,VENDOR:7936});
 sb.GFX.app={renderer:{gl:gl(true)}};let g=D.gpu();eq([g.gpu,g.vendor,g.src],['Adreno (TM) 730','Qualcomm','unmasked']);
 D.gpuInfo=null;sb.GFX.app={renderer:{gl:gl(false)}};g=D.gpu();eq([g.gpu,g.src],['WebKit WebGL','renderer']);
 D.gpuInfo=null;let made=0;const ce=sb.document.createElement;sb.document.createElement=k=>{if(k==='canvas')made++;return ce.call(sb.document,k)};sb.GFX.app={renderer:{}};g=D.gpu();eq(made,0,'futó Pixi mellett nincs próbavászon');eq(g.src,'none');sb.document.createElement=ce;sb.GFX.app=null;
 const ua=s=>{sb.navigator.userAgent=s;return D.dev()};
 let d=ua('Mozilla/5.0 (Linux; Android 14; Pixel 7 Build/UQ1A.240205.004; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/131.0.6778.135 Mobile Safari/537.36');eq([d.os,d.br,d.model,d.mobile,d.wv],['Android 14','Chrome 131','Pixel 7',true,true]);
 d=ua('Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36');eq([d.os,d.model],['Android 10',''],'csökkentett UA: nincs modell');
 d=ua('Mozilla/5.0 (iPhone; CPU iPhone OS 17_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.2 Mobile/15E148 Safari/604.1');eq([d.os,d.br],['iOS 17','Safari 17']);
 sb.navigator.userAgent='Mozilla/5.0 (Linux; Android 14; SM-S911B Build/UP1A.231005.007) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.6778.135 Mobile Safari/537.36';
 const tx=D.text(D.report(),'hu');ok(tx.includes('SM-S911B'));ok(!tx.includes('UP1A')&&!tx.includes('6778')&&!tx.includes('Mozilla'),'nyers UA / build-szám nincs a jelentésben');
 D.hint={model:'Pixel 8',pv:'15.0.0'};d=ua('Mozilla/5.0 (Linux; Android 10; K) Chrome/131.0.0.0 Mobile');eq([d.model,d.os],['Pixel 8','Android 15']);D.hint=null});

t('WebGL környezetvesztés: GFX.nl számol, GFX.gen a helyreállítás; az eltelt idő „még nem volt” amíg nem veszett el; a depó sütési ideje (GDEP.bms/bat) a sütésben mérődik',()=>{const {D,sb}=rig(),G=sb.GFX;
 let s=D.glst();eq([s.lost,s.gen,s.ago],[0,0,-1]);ok(D.text(D.report(),'hu').includes('utolsó: még nem volt'));ok(D.text(D.report(),'en').includes('last: none yet'));
 G.state='run';G.onLost({preventDefault(){}});eq(G.nl,1);G.onRestored();eq(G.gen,1);s=D.glst();eq([s.lost,s.gen],[1,1]);ok(s.ago>=0);G.state='off';
 const src=rd('js/gfxdepot.js');ok(/const t0=pn\(\);/.test(src)&&/GDEP\.bms=pn\(\)-t0;GDEP\.bat=now\(\);return true\}/.test(src),'sütési idő');
 sb.GDEP.st.bake=3;sb.GDEP.st.rel=1;sb.GDEP.bms=34.25;sb.GDEP.bat=require('vm').runInContext('Date.now()',sb)-62000;sb.GDEP.rt=null;sb.GDEP.built=false;const p=D.dep();eq([p.rt,p.bake,p.rel],['released',3,1]);
 const h=D.text(D.report(),'hu'),e=D.text(D.report(),'en');ok(h.includes('felszabadítva (60 mp-cel a bezárás után)')&&h.includes('újrasütések: 2')&&h.includes('34.3 ms, 1 p 2 mp ezelőtt'),h);ok(e.includes('released (60 s after closing)')&&e.includes('re-bakes: 2')&&e.includes('1 min 2 s ago'))});

t('jelentés HU/EN: minden szakasz kétnyelvű; becslés-jelölés; aktív motor + hiba oka, beillesztés-mérés (v7.14: nincs visszaváltás), Nyugodt kép; a négy mérési sor; a régi teszt-felület (caps + text) változatlan',()=>{const {D,sb}=rig(),G=sb.GFX;
 G.state='fail';G.reason='slow: 9.1 ms';G.want='pixi';sb.CALM.v=true;sb.PIXI={MIPMAP_MODES:{}};G.app=null;
 const r=D.report(),h=D.text(r,'hu'),e=D.text(r,'en');
 for(const k of['— Eszköz —','GPU:','— Rajzolómotor —','PixiJS nem indult – ok: slow: 9.1 ms','Pixi-beillesztés (csak mérés, nincs motorváltás)','Nyugodt kép: be','WebGL környezetvesztés','(BECSLÉS, nem mért érték)','— Depó (GDEP) —','(a) Depó megnyitva: nincs mérés','(b) Újranyitás a 60 mp-es felszabadítás után','(c) Tartós játék','Gyors mérés (6 mp, a beállítások képernyőjén'])ok(h.includes(k),'HU: '+k);
 for(const k of['— Device —','— Renderer —','PixiJS did not start – reason: slow: 9.1 ms','Pixi compositing (measurement only, no engine switch)','Calm display: on','WebGL context loss','(ESTIMATED, not measured)','— Depot (GDEP) —','(a) Depot open: not measured','(b) Reopen after the 60 s release','(c) Sustained play','Quick measurement (6 s, on the settings screen'])ok(e.includes(k),'EN: '+k);
 eq(h.split('\n').length,e.split('\n').length,'soronként párban');
 ok(!/\b(nincs|mérés|átlag|képkocka|sütés)\b/.test(e),'az angol jelentésben nincs magyar szó');
 sb.CALM.v=false;G.state='off';G.reason='';sb.PIXI=undefined;
 const c=D.caps();ok(!('ua' in c),'a nyers UA nincs a képességek között');const r2=Object.assign(c,{fps:60,avgMs:16.7,p95Ms:20,maxMs:30,frames:300,qStart:2,ver:'x',depth:0,save:1,verdict:'ok'});ok(D.text(r2).includes('FPS: 60'))});
t('offline-sor: az APK-ban (Capacitor, SW szándékosan nincs) „az APK-ba csomagolva”, böngészőben a service worker állapota; HU/EN',()=>{const {D,sb}=rig();
 let h=D.text(D.report(),'hu');ok(h.includes('offline: SW nem'),h);sb.Capacitor={};h=D.text(D.report(),'hu');const e=D.text(D.report(),'en');
 ok(h.includes('offline: az APK-ba csomagolva (SW nélkül)')&&e.includes('offline: bundled in the APK (no SW)'));delete sb.Capacitor;
 sb.navigator.userAgent='Mozilla/5.0 (Linux; Android 17; 2506BPN68G Build/CP2A.260605.016; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/140.0.0.0 Mobile Safari/537.36';
 const d=D.dev();eq([d.os,d.model,d.wv],['Android 17','2506BPN68G',true]);ok(!D.text(D.report(),'hu').includes('CP2A'),'build-szám nincs a jelentésben')});
};
