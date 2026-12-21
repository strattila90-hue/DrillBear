'use strict';
/* v7.25.2 (docs/TERV_v7252.md, docs/HANDOFF_v7252.md): a Műhely Tesztüzeme (TST: ingyenes szintváltás, hőcsúszka, olvadás és robbanás –
   MELT fizika, MFX rajz), a Nyugodt kép és az Élethű effektek törlése (a SAFE marad, js/safe.js), a Sandbox-mentés verziója
   (a „10 szintes fejlesztési ágak” sáv forrása), a fúrófej-katalógus a gép jelenlegi fejformájával. */
module.exports=({group,t,eq,near,ok,boot})=>{
const fs=require('fs'),rd=f=>fs.readFileSync(__dirname+'/../'+f,'utf8'),ex=f=>fs.existsSync(__dirname+'/../'+f);
const noGC=(b,w)=>{b=b.replace(/\/\*[\s\S]*?\*\//g,'').replace(/\/\/[^\n]*/g,'');b=b.replace(/catch\s*\(\w*\)\s*\{\s*\}/g,'');const m=b.match(/=>|\bnew\b|\[\]|\{\s*\}|`|\bfunction\b|\+\s*'|'\s*\+|\.map\(|\.filter\(|\.forEach\(|\.slice\(|\.concat\(|\.push\(/);ok(!m,'zero-GC: '+w+(m?' → '+m[0]:''))};
const fnBody=f=>{const s=String(f);return s.slice(s.indexOf('{'))};
// Sandbox-játék a Tesztüzemhez (S.sbx = 1)
const sbx=()=>{const g=boot();g.T.S.sbx=1;return g};

group('Z138) v7.25.2: Tesztüzem (szintváltás, hőpróba, olvadás, robbanás), Nyugodt kép és Élethű effektek törlése, Sandbox-mentés, fúrófej-katalógus');

// ---- MELT: tiszta fizika ----
t('MELT: fázishatárok (0 nincs, 1 fehér izzás, 2 olvadás, 3 robbanás) és a kijelzett hő (1300 °C -> 1450 °C, utána hűlés)',()=>{const g=boot(),M=g.sb.MELT,D=g.sb.TSTDATA;M.reset();
 eq(M.phase(-1),0);eq(M.phase(0),1);eq(M.phase(D.WHITE_S-1e-3),1);eq(M.phase(D.WHITE_S),2);eq(M.phase(D.BOOM_S-1e-3),2);eq(M.phase(D.BOOM_S),3);
 near(M.temp(0),D.T_MAX,1e-9);near(M.temp(D.WHITE_S),D.MELT_T_C,1e-9);near(M.temp(D.BOOM_S),D.MELT_T_C,1e-6);
 ok(M.temp(D.BOOM_S+5)<M.temp(D.BOOM_S+1)&&M.temp(D.BOOM_S+1e4)>=D.T_AMB_C,'hűl, de nem a környezet alá');eq(D.T_MAX,1300);eq(D.MELT_T_C,1450)});
t('MELT: a töredékek energiája lecseng, a csarnok falai között a talajon nyugszanak; a fázis 4 (nyugalom)',()=>{const g=boot(),M=g.sb.MELT,D=g.sb.TSTDATA,N=M.N;M.reset();
 const cx=new Float32Array(N),cy=new Float32Array(N);for(let i=0;i<N;i++){cx[i]=-7+i*.5;cy[i]=-1+(i%4)*.5}
 M.start();M.t=D.BOOM_S;M.init(cx,cy,-6,1.6,2.2,7);const e0=M.ke();ok(e0>0,'repülnek');let e1=e0;
 for(let k=0;k<60*30&&!M.rest();k++){M.adv(1/60);if(k===60)e1=M.ke()}
 ok(e1<e0,'1 s után kisebb energia: '+e1.toFixed(1)+' < '+e0.toFixed(1));ok(M.rest(),'30 s alatt mind megáll');eq(M.phase(M.t),4);
 const S=M.S;for(let i=0;i<N;i++){const o=i*M.ST;ok(S[o]>=D.WALL_L-1e-6&&S[o]<=D.WALL_R+1e-6,'falak között: '+S[o]);ok(S[o+1]<=2.2+1e-6&&S[o+1]>=D.CEIL-1e-6,'talaj és mennyezet között');ok(Number.isFinite(S[o+4]))}
 near(M.ke(),0,1e-9)});
t('MELT: 0, NaN és ∞ bemenet – minden kimenet véges, korlátozott',()=>{const g=boot(),M=g.sb.MELT,O=new Float32Array(2);M.reset();
 for(const v of[NaN,Infinity,-Infinity,0]){ok(Number.isFinite(M.temp(v)));ok(Number.isFinite(M.mf(2,v)));ok(Number.isFinite(M.heat(v)));M.slump(v,v,v,v,v,O);ok(Number.isFinite(O[0])&&Number.isFinite(O[1])&&O[1]>=0,'slump('+v+')')}
 M.slump(10,20,40,0,.5,O);near(O[0],10,1e-6);near(O[1],20,1e-6);M.slump(10,20,40,1,.5,O);ok(O[1]<20&&O[0]+O[1]<=40+1e-6,'teljes olvadásnál lapul, a talaj fölött marad');
 const N=M.N,cx=new Float32Array(N).fill(NaN),cy=new Float32Array(N).fill(NaN);M.start();M.t=g.sb.TSTDATA.BOOM_S;M.init(cx,cy,NaN,NaN,NaN,1);M.step(NaN);M.step(0);M.adv(NaN);M.adv(1/60);
 for(let i=0;i<M.S.length;i++)ok(Number.isFinite(M.S[i]),'S['+i+']');const bi=M.band(NaN,NaN);ok(bi>=0&&bi<g.sb.TSTDATA.EL.length,'érvényes elem: '+bi)});
t('MELT: a képkocka-függvények (step, adv, slump, mf, ke, rest) nem foglalnak',()=>{const M=boot().sb.MELT;for(const k of['step','adv','slump','mf','ke','rest','temp','heat'])noGC(fnBody(M[k]),'MELT.'+k)});

// ---- TST: a Tesztüzem ----
t('TST: csak Sandboxban érhető el (éles játékban nincs gomb, az enter semmit nem csinál)',()=>{const g=boot(),T=g.sb.TST;ok(!T.can());eq(T.btn(),'');T.enter();ok(!T.on,'nem kapcsol be');ok(!g.sb.SAVE_LOCK,'a mentés nincs tiltva');
 g.T.S.sbx=1;ok(T.can());ok(/Tesztüzem/.test(T.btn()));T.enter();ok(T.on);eq(g.sb.SAVE_LOCK,1)});
t('TST: a szintváltás ingyenes, a határoknál megáll (a legalsó és a legfelső szint), foglalt olvadás alatt zárva',()=>{const g=sbx(),T=g.sb.TST,S=g.T.S,BP=g.sb.BP;T.enter();BP.sel='d';
 const c0=S.cash,mx=BP.part('d').t().length-1;S.u.d=mx;ok(!T.lv(1),'a tetején nem lép');eq(S.u.d,mx);ok(T.lv(-1));eq(S.u.d,mx-1);eq(S.cash,c0,'a pénz nem változik');
 S.u.d=0;ok(!T.lv(-1),'az alján nem lép');eq(S.u.d,0);ok(T.lv(1));eq(S.u.d,1);
 BP.sel='f';S.u.f=2;S.hw=50;ok(T.lv(1));eq(S.u.f,3);eq(S.hf,3,'a felszerelt fej követi');eq(S.hw,0);
 eq(T.lvOf('d')[1],mx);g.sb.MELT.start();ok(!T.lv(1),'olvadás alatt zárva');g.sb.MELT.reset();eq(S.cash,c0)});
t('TST: a mentés belépés után és kilépés után bájtra azonos (SAVE_LOCK; a kilépés újratölt)',()=>{const g=sbx(),T=g.sb.TST,S=g.T.S,BP=g.sb.BP;T.enter();const snap=JSON.stringify(g.store);
 BP.sel='h';T.lv(1);T.lv(1);T.heat(900);S.cash+=1;try{g.sb.save()}catch(e){}for(let i=0;i<30;i++)T.frame(1/30);eq(JSON.stringify(g.store),snap,'Tesztüzemben semmi nem íródik');
 T.exit();eq(g.sb.__reloaded,1,'újratöltés a belépés előtti mentésből');eq(JSON.stringify(g.store),snap,'kilépéskor sem');ok(typeof T.pre==='string'&&T.pre===g.store.drillup1,'TST.pre = a belépés előtti mentés')});
t('TST: a hőcsúszka azonnal izzít (GLW.snap), 0…1300 °C-ra korlátoz; a végponton HOLD_S után indul az olvadás',()=>{const g=sbx(),T=g.sb.TST,D=g.sb.TSTDATA,G=g.sb.GLW;T.enter();
 T.heat(700);eq(G.TE[0],700,'azonnal');T.heat(5000);eq(T.T,D.T_MAX);T.heat(-50);eq(T.T,D.T_MIN);T.heat('x');eq(T.T,0);
 T.heat(D.T_MAX);const n=Math.round(D.HOLD_S*60);for(let i=0;i<n-3;i++)T.frame(1/60);ok(!T.busy(),'még tart');for(let i=0;i<6;i++)T.frame(1/60);ok(T.busy(),'olvad');ok(g.sb.MELT.t>=0)});
t('TST: Sandboxból Tesztüzemben kilépve a Tesztüzem előtti állapot marad meg (TST.pre -> drillup1_sbx)',()=>{const g=sbx(),T=g.sb.TST,S=g.T.S;g.store.drillup1_main=JSON.stringify({cash:1});T.enter();
 g.sb.BP.sel='d';T.lv(-1);g.sb.SBX.exit();eq(g.store.drillup1_sbx,T.pre,'a szintpróba nem kerül a Sandbox-mentésbe')});

// ---- olvadás képe (v7.25.2-1) ----
t('olvadás képe: 4–6 képpontos oszlopok, simított csepp-zaj, foltos hőtérkép és tócsa – nincs egyszínű narancs kitöltés',()=>{const g=boot(),D=g.sb.TSTDATA,src=rd('js/meltfx.js');
 ok(D.COL_PX>=4&&D.COL_PX<=6,'COL_PX '+D.COL_PX);ok(D.NOISE_SPAN>=3,'a zaj több oszlopon át simul');ok(D.TINT_A1<=.4&&D.TINT_A0<D.TINT_A1,'gyengébb izzás-réteg');ok(D.DRIP_MIN>0&&D.DRIP_MIN<1);
 ok(!/fillStyle=t<D\.WHITE_S\?'#fff4c8':'#ffa040'/.test(src),'a régi egyenletes narancs kitöltés kikerült');ok(/heatMap\(w,h\);MFX\.pudMap\(\)/.test(src),'a hőtérkép és a tócsa a befagyáskor egyszer készül');
 noGC(fnBody(g.sb.MFX.meltDraw),'MFX.meltDraw')});

// ---- törlések ----
t('törlés: nincs Nyugodt kép (CALM, js/calm.js), nincs realism.js és industrial.js; a SAFE megmaradt (js/safe.js)',()=>{const g=boot(),h=rd('index.html'),sw=rd('sw.js');
 ok(!g.sb.CALM,'CALM');for(const f of['js/calm.js','js/realism.js','js/industrial.js']){ok(!ex(f),'fájl: '+f);ok(!h.includes('src="'+f+'"'),'index: '+f);ok(!sw.includes("'"+f+"'"),'sw: '+f)}
 ok(ex('js/safe.js')&&h.includes('<script src="js/safe.js"></script>')&&sw.includes("'js/safe.js'"),'js/safe.js bekötve');eq(typeof g.sb.SAFE,'function')});
t('törlés: a beállításokban nincs „Élethű” és „Nyugodt kép” kapcsoló (HU és EN)',()=>{const g=boot();let h='';try{h=g.sb.document.body?String(g.sb.document.body.innerHTML||''):''}catch(e){}
 const src=rd('index.html').replace(/\/\*[\s\S]*?\*\//g,'').replace(/\/\/[^\n]*/g,'');ok(!/Élethű effektek/.test(src),'index.html');ok(!/Nyugodt kép/.test(src),'index.html');ok(!/Élethű|Nyugodt kép/.test(h))});
t('régi mentés: set.rl = 0 és du_calm = 1 hibátlanul betöltődik, a du_calm kulcs törlődik',()=>{const g0=boot();const o=JSON.parse(JSON.stringify(g0.T.S));o.set=o.set||{};o.set.rl=0;
 const g=boot({store:{drillup1:JSON.stringify(o),du_calm:'1'}});ok(!('du_calm' in g.store),'du_calm törölve');ok(Number.isFinite(g.T.S.cash));ok(!g.sb.CALM)});

// ---- Sandbox-mentés: a sárga sáv forrása (v7.25.2-2) ----
t('Sandbox: az új Sandbox-világ mentés-verzióval íródik – betöltve a gép a csúcson marad, nincs „10 szintes ágak” sáv',()=>{const g=boot(),f=g.sb.SBX.fresh();eq(f.v,g.sb.Save.VER,'v = Save.VER');
 const mx=f.u.d;ok(mx>=9,'a meghajtás a csúcson: '+mx);const h=boot({store:{drillup1:JSON.stringify(f)}});eq(h.T.S.sbx,1);eq(h.T.S.u.d,mx,'nem esett vissza 1. szintre');ok(!h.T.S.lvReset,'nincs migrációs jelző');
 for(const fn of h.sb.__timers||[])try{fn()}catch(e){}const L=JSON.stringify(h.T.S.log||[])+JSON.stringify(h.toasts);ok(!/10 szintes/.test(L),'nincs sáv')});
t('Sandbox: a régi (verzió nélküli) Sandbox-mentés migrálódik, de a sáv Sandboxban nem jelenik meg',()=>{const g=boot(),f=g.sb.SBX.fresh();delete f.v;const h=boot({store:{drillup1:JSON.stringify(f)}});
 for(const fn of h.sb.__timers||[])try{fn()}catch(e){}const L=JSON.stringify(h.T.S.log||[])+JSON.stringify(h.toasts);ok(!/10 szintes/.test(L),'nincs sáv Sandboxban');
 ok(/if\(S\.sbx!==1\)setTimeout\(\(\)=>\{try\{msg\('\{i:nut\} Új, 10 szintes/.test(rd('index.html')),'a normál játékban a sáv megmarad')});

// ---- fúrófej-katalógus (v7.25.2-3) ----
t('fúrófej-katalógus: a gép jelenlegi fejformája (head_cone maszk + head_flutes csempe), szintenként a LVCOL anyagszínével',()=>{const g=boot(),B=g.sb.BIT,HD=g.sb.HD||[];
 const a=B._svg(0,0,false),b=B._svg(6,0,false),z=B._svg(9,0,true);for(const s of[a,b,z]){ok(s.includes('assets/gfx/head_cone.png')&&s.includes('assets/gfx/head_flutes.png'),'a játék fejképei');ok(/<mask /.test(s)&&/feColorMatrix/.test(s))}
 const cm=s=>(s.match(/<feColorMatrix values="([^"]+)"\/><\/filter><linearGradient/)||[])[1];ok(cm(a)&&cm(b)&&cm(a)!==cm(b),'eltérő anyagszín szintenként');
 ok(!/tricone|clipPath id="[^"]+"><path d="M28 17H41/.test(a),'a régi görgős rajz kikerült');ok(/bgsparks/.test(z)&&!/bgsparks/.test(a),'szikra csak a használt fejen');ok(/ molten/.test(z),'a legfelső szint olvadt');
 ok(B._svg(3,80,false).includes('feTurbulence'),'kopás: rozsda és kosz');ok(/@keyframes bgfl/.test(rd('js/bits.js'))&&/prefers-reduced-motion:reduce\)\{\.bgfl/.test(rd('js/bits.js')),'forgó hornyok, kevesebb mozgásnál állnak')});

// ---- lapát: egyenesben behúzva, kanyarban lassít, darál és tol (Straszi, 2026-12-21) ----
t('lapát: egyenes fúrásban behúzva (nincs rajz, nincs lassítás); kanyarban, amíg dolgozik, mindig lassabb (TURN_K, puha kőzetben is), keményben még lassabb, de nem áll meg',()=>{
 const g=boot(),sb=g.sb,P=sb.PDL,D=sb.PDLDATA,S=g.T.S;P.end(true);P.o=0;sb.ARC.pl=null;for(let i=0;i<30;i++){P.step(1/30);P.frame(1/30)}eq(P.o,0,'egyenesben zárva');eq(P.kv,1,'egyenesben teljes sebesség');
 let n=0;const x={};for(const k of['fillRect','arc','beginPath','fill','moveTo','lineTo','stroke','save','restore','translate','rotate'])x[k]=()=>{n++};P.draw({x,lw:(a,b)=>[a,b],K:8,ts:0});eq(n,0,'behúzva nem rajzol');
 ok(D.TURN_K>D.MIN_K&&D.TURN_K<1,'TURN_K '+D.TURN_K);S.depth=50;P.on=true;P.nb=1;P.B[4]=0;P.sOut=99;P.n=0;
 const kv=sig=>{const k=sb.PDLG.k(P.lim(),sig,D.MIN_K);return Math.max(D.MIN_K,D.TURN_K*k)};near(kv(1),D.TURN_K,1e-9,'puha kőzet');ok(kv(200)<D.TURN_K&&kv(1e6)>=D.MIN_K,'kemény kőzet: lassabb, de nem áll meg');
 ok(/PDL\.kv=gr\?Math\.max\(D\.MIN_K,D\.TURN_K\*G\.k\(/.test(rd('js/paddle.js')),'bekötve a lapát lépésébe');P.end(true)});

// ---- bekötés és verzió ----
t('bekötés: szkriptsor és sorrend, sw-lista, VER 7.25.2 és drillup-v249',()=>{const h=rd('index.html'),sw=rd('sw.js'),F=['data/testmode.js','core/physics/meltdown.js','js/testmode.js','js/meltfx.js'];
 for(const f of F){ok(h.includes('<script src="'+f+'"></script>'),'index: '+f);ok(sw.includes("'"+f+"'"),'sw: '+f)}
 const ix=f=>h.indexOf('src="'+f+'"');ok(ix('core/physics/grindmech.js')<ix('data/testmode.js')&&ix('data/testmode.js')<ix('core/physics/meltdown.js')&&ix('core/physics/meltdown.js')<ix('js/testmode.js')&&ix('js/testmode.js')<ix('js/meltfx.js'),'sorrend');
 ok(ix('core/physics/guard.js')<ix('core/physics/meltdown.js'),'PHX a MELT előtt');
 ok(/VER\s*=\s*'7\.25\.2'/.test(h),'VER 7.25.2');ok(sw.includes("V='drillup-v249'"),'sw v249')});
t('szövegek: a Tesztüzem feliratai magyarul és angolul',()=>{const g=sbx(),T=g.sb.TST;T.enter();const hu=T.ctl('d');ok(/Szint le/.test(hu)&&/Szint fel/.test(hu)&&/Hőpróba/.test(hu));
 g.sb.I18N.lang='en';const en=T.ctl('d');ok(/Level down/.test(en)&&/Level up/.test(en)&&/Heat test/.test(en));g.sb.I18N.lang='hu'});

group('Z139) v7.25.2 F1: zuhanás közben nincs 30 fps-es tartalék (120 fps zuhanás közben)');
const govF=()=>{const g=boot(),sb=g.sb,G=sb.Gov,S=g.T.S;S.set.fps=null;G.setNat(false);G.setMode('a');G.rs=G.RS.length-1;G.lr=0;G.cool=0;sb.DLOG.P.hz=120;return{g,sb,G,S}};
t('takarékos szinten (lr 1) zuhanás közben a rajzolás korlát nélküli (MOB.half hamis, MOB.fps 0), a zuhanás végén visszaáll 30-ra',()=>{
 const a=govF();a.G.lr=1;ok(a.sb.MOB.half(),'előtte 30 fps');eq(a.sb.MOB.fps(),30);
 a.sb.NET.falling=true;ok(!a.sb.MOB.half(),'zuhanás: nincs tartalék');eq(a.sb.MOB.fps(),0,'a kijelző saját frekvenciája');near(a.sb.MOB.period(),0,1e-9);near(a.G.per(),1000/120,1e-9,'a cél 120 fps');
 a.sb.NET.falling=false;ok(a.sb.MOB.half(),'utána újra 30 fps');eq(a.G.lr,1,'a szint megmaradt')});
t('zuhanás közben lassú képkockákból sem lép a 30 fps-es tartalékra; zuhanás nélkül igen (régi viselkedés)',()=>{
 const a=govF();a.sb.NET.falling=true;for(let i=0;i<3000;i++)a.G.frame(30);eq(a.G.lr,0,'zuhanás: nem lép');
 a.sb.NET.falling=false;a.G.cool=0;for(let i=0;i<3000;i++)a.G.frame(30);eq(a.G.lr,1,'zuhanás nélkül lép')});
t('rögzített képfrissítés (60/30/0) zuhanás közben változatlan; a valós zuhanás (NET.begin) alatt MOB.half hamis',()=>{
 for(const f of[60,30,0]){const a=govF();a.S.set.fps=f;a.sb.NET.falling=true;eq(a.sb.MOB.fps(),f,'fps='+f)}
 const b=govF();b.G.lr=1;const S=b.S;S.depth=200;S.x=0;b.sb.NET.begin();ok(b.sb.NET.falling,'zuhan');ok(!b.sb.MOB.half(),'nincs tartalék');b.sb.NET.grip();ok(b.sb.MOB.half(),'megfogva: újra tartalék')});
t('bekötés: a feltétel a MOB.half-ban és a Gov.frame lépésében; noGC',()=>{
 const m=rd('js/mobfit.js'),b=rd('js/base.js');ok(/half\(\)\{try\{return S\.set\.fps==null&&!!W\.Gov&&Gov\.mode==='a'&&Gov\.lr>=1&&!\(W\.NET&&NET\.falling\)\}/.test(m));
 ok(/Gov\.lr<Gov\.LR_MAX&&!\(W\.NET&&NET\.falling\)/.test(b));const g=boot();noGC(g.sb.MOB.half.toString(),'MOB.half');noGC(g.sb.Gov.frame.toString(),'Gov.frame')});
};
