'use strict';
/* v5.91: a fizikai mag tesztjei (CLAUDE.md 4.3): normál eset, 0-ás bemenet, szélsőérték; SI-adatok, allokációmentes calc(o),
   fix időlépés (képfrissítéstől független haladás), NaN-védelem. Futtatás: npm test (a tests/run.js hívja). */
const vm=require('vm');
module.exports=({group,t,eq,near,ok,boot})=>{
const fin=o=>{for(const k of['v','fr','fm','vu','fh','vh'])if(!Number.isFinite(o[k]))throw new Error(k+' nem véges: '+o[k])};
// a v5.90-es calc() képletei változatlanul, megjelenítési egységekben (MW, MJ, GPa) – ehhez hasonlítjuk az SI-s magot
const legacy=(pm,d0,f,L3,P,m,G,A)=>{const d1=d0[1]*pm,e=L3*(1+P/100);return{v:Math.min(3,d1/(e*A)),fr:d0[1]/(d0[2]*f.e),fm:m*G/(.5*d0[2]*f.e*1e6),vu:Math.min(5,d1*1e6*.5/(m*G)),fh:m*G/(.5*d0[2]*f.e*1e6)*.1,vh:Math.min(5,d1*1e6*.5/(m*G*.1))}};
const rel=(a,b,m)=>{if(!(Math.abs(a-b)<=1e-12*Math.max(1,Math.abs(b))))throw new Error((m||'')+' várt ≈ '+b+' kapott: '+a)};

group('Z30) v5.91: fizikai mag (core/physics, data/) – SI, numerikus védelem, fix időlépés');
t('DRILL.motion normál eset: SI-ben ugyanazt adja, mint a régi (MW/MJ/GPa) képlet',()=>{const g=boot(),X=g.sb,K=X.PHYSDATA,U=X.UNIT,o={};
 const d0=['x',1.5,.15,'coal',35,0],f={e:24},L3=90,P=.5,m=4e4;X.DRILL.motion(o,d0[1]*U.MW,d0[1]*U.MW,d0[2],f.e*U.MJ,L3*U.MJ,P*U.GPA,m);fin(o);
 const r=legacy(1,d0,f,L3,P,m,K.G,K.FACE_AREA_M2);for(const k in r)rel(o[k],r[k],k)});
t('DRILL.motion 0-ás bemenetek: 0 teljesítmény, 0 tömeg, 0 hatásfok, 0 kőzetenergia – minden kimenet véges és korlátos',()=>{const g=boot(),X=g.sb,K=X.PHYSDATA,o={};
 X.DRILL.motion(o,0,0,.3,43e6,40e6,0,5e4);fin(o);eq([o.v,o.vu,o.vh,o.fr],[0,0,0,0]);
 X.DRILL.motion(o,6e6,6e6,.38,43e6,40e6,0,0);fin(o);eq(o.vu,K.V_TRAVEL_MAX);eq(o.vh,K.V_TRAVEL_MAX);eq(o.fm,0);
 X.DRILL.motion(o,6e6,6e6,0,43e6,40e6,0,5e4);fin(o);ok(o.fr>0);
 X.DRILL.motion(o,6e6,6e6,.38,43e6,0,0,5e4);fin(o);eq(o.v,K.V_DRILL_MAX)});
t('DRILL.motion szélsőérték: a Föld középpontjának nyomása (364 GPa), óriási teljesítmény – a sebességek a határon belül',()=>{const g=boot(),X=g.sb,K=X.PHYSDATA,o={};
 X.DRILL.motion(o,1e15,1e15,.4,3.9e12,1500e6,364e9,1e3);fin(o);eq(o.v,K.V_DRILL_MAX);eq(o.vu,K.V_TRAVEL_MAX);eq(o.vh,K.V_TRAVEL_MAX);
 X.DRILL.motion(o,2e5,2e5,.05,24e6,1500e6,364e9,1e6);fin(o);ok(o.v>0&&o.v<1e-3,'gyenge gép a magban alig halad: '+o.v)});
t('PHX: nullával osztás és NaN/Infinity elleni védelem',()=>{const X=boot().sb.PHX;ok(Number.isFinite(X.div(5,0)));eq(X.div(6,2),3);eq(X.fin(NaN,7),7);eq(X.fin(Infinity,1),1);eq(X.fin(-0.5,1),-0.5);eq(X.clamp(9,0,3),3);eq(X.clamp(-1,0,3),0)});
t('data/: az SI-táblákból képzett régi nézetek pontosan a korábbi értékek (HR MPa, PT GPa, TT °C)',()=>{const g=boot(),T=g.T,run=s=>vm.runInContext(s,g.sb);
 eq(run('HR'),[1,5,80,250,350,600,900,1500,2200,1000,4000]);eq(run('PT'),[[0,0],[35e3,1],[410e3,13.4],[660e3,23.8],[2890e3,135.8],[5150e3,328.9],[6371e3,364]]);
 eq(run('TT'),[[0,15],[35e3,900],[410e3,1500],[660e3,1700],[2890e3,3700],[5150e3,5000],[6371e3,5400]]);eq(run('[G,A,R]'),[9.81,Math.PI*.36,6371e3]);
 eq(T.LY.length,run('PHYSDATA.ROCK_UCS_PA.length'),'rétegenként egy szilárdság')});
t('calc(): minden gépen és mélységben egyezik a régi képlettel; calc(o) ugyanazt adja allokáció nélkül, ugyanabba az objektumba',()=>{const g=boot(),T=g.T,S=T.S,X=g.sb,run=s=>vm.runInContext(s,g.sb);
 const o=run('mkCalc()'),d=o.d;S.tr=[['D',500],['R',40],['U',20]];
 for(let u=0;u<T.D.length;u++)for(const dep of[0,2,350,3e3,15e3,4e5,2e6,6371e3]){S.u.d=u;S.depth=dep;const a=T.calc(),b=T.calc(o);ok(b===o&&o.d===d,'ugyanaz az objektum');
  const pm=(X.GEN?X.GEN.mult():1)*(X.STM?X.STM.mult():1),r=legacy(pm,T.D[u],T.F[T.D[u][3]],a.L[3],a.P,a.m,9.81,Math.PI*.36);
  for(const k in r){rel(a[k],r[k],k+' u='+u+' d='+dep);eq(b[k],a[k],k)}eq(b.d,a.d);eq(b.L,a.L);eq(b.Tm,a.Tm);rel(b.need,a.need,'need')}});
t('a calc() eredményét megtartó hívó nem sérül (a step() saját objektumba számol)',()=>{const g=boot(),T=g.T,S=T.S;S.u.d=2;const c=T.calc();S.u.d=6;const c2=T.calc();ok(c!==c2&&c.d[1]!==c2.d[1])});
/* v5.93: rögzített véletlenmag (a leletek/események Math.random-ot használnak) – a képfrissítés-összehasonlítás determinisztikus, nem villog a teszt */
const drill=(fps,sec)=>{const g=boot(),T=g.T,S=T.S;vm.runInContext('(()=>{let s=4242;Math.random=()=>((s=(s*1103515245+12345)%2147483648)/2147483648)})()',g.sb);g.engineOn();S.x=300;S.depth=50;S.tr=[['D',50]];S.u.f=6;S.set.sc=1;T.go('D');const n=Math.round(fps*sec);g.frames(n,1000/fps);return{d:S.depth,f:S.fuel,g}};
t('fix időlépés: 30, 60 és 144 fps mellett ugyanannyi idő alatt ugyanannyit fúr (±1 lépés)',()=>{const a=drill(60,3),b=drill(30,3),c=drill(144,3),dd=a.d-50;
 ok(dd>0,'halad: '+dd);/* ±1 fix lépés; a gép a 3 mp alatt gyorsul, így a záró lépés az átlagos lépés ~1,5-szerese – tűrés: 2 átlagos lépés */const step=dd/(3*60)*2;near(b.d,a.d,step,'30 fps');near(c.d,a.d,step,'144 fps')});
t('NaN-védelem: ha egy fizikai lépés nem véges értéket hoz, az utolsó érvényes állapot áll vissza és a gép megáll',()=>{const g=boot(),T=g.T,S=T.S;g.engineOn();S.x=300;S.depth=50;S.tr=[['D',50]];T.go('D');
 const W=g.sb.WIN,o=W.step;W.step=()=>{S.depth=NaN;S.fuel=Infinity;return true};const e=g.frames(3);W.step=o;
 eq(S.depth,50);ok(Number.isFinite(S.fuel));eq(S.st,'idle');ok(e.some(x=>/physics/.test(x)),'látszik a hibakeresőben')});
t('0-ás hajtásszorzó (leállt hajtás) mellett sincs NaN: az üzemanyag és a mélység véges, nincs hiba',()=>{const g=boot(),T=g.T,S=T.S;g.engineOn();S.x=300;S.depth=50;S.tr=[['D',50]];T.go('D');
 const E=g.sb.ENG,o=E.work;E.work=()=>({spd:0,fuel:1});const e=g.frames(20);E.work=o;ok(Number.isFinite(S.fuel)&&S.fuel>0,'véges: '+S.fuel);ok(Number.isFinite(S.depth)&&S.depth>=50);eq(S.st,'D');eq(e,[])});
t('új fájlok: betöltődnek az index.html-ben a fő szkript előtt, és offline gyorsítótárban vannak',()=>{const fs=require('fs'),h=fs.readFileSync(__dirname+'/../index.html','utf8'),sw=fs.readFileSync(__dirname+'/../sw.js','utf8');
 for(const f of['data/units.js','data/physics.js','data/catalog.js','core/physics/guard.js','core/physics/drill.js','core/physics/rop.js','core/physics/stickslip.js']){const i=h.indexOf('<script src="'+f+'"></script>');ok(i>0&&i<h.indexOf('<script>\nconst $='),f);ok(sw.includes("'"+f+"'"),f+' sw')}});
t('core/physics: nincs DOM-, canvas- vagy hangfüggőség (CLAUDE.md 2.1)',()=>{const fs=require('fs');for(const f of fs.readdirSync(__dirname+'/../core/physics')){const s=fs.readFileSync(__dirname+'/../core/physics/'+f,'utf8').replace(/\/\*[\s\S]*?\*\//g,'');ok(!/document|canvas|getContext|AudioContext|\bS\./.test(s),f)}});

group('Z31) v5.92: behatolási sebesség (ROP) fúrási terheléssel (WOB) – tiszta modul');
// a v5.91-es step() fúrási ága: v=min(3,c.v/((.55+.9·min(r,1.15))/HSP))·spd
const ropOld=(vPow,hsp,r,k)=>Math.min(3,vPow/((.55+.9*Math.min(r,1.15))/hsp))*k;
t('ROP.rate normál eset: automata terhelésnél (w = w_opt) a régi képletet adja, f_WOB = 1, nincs kopás-többlet',()=>{const X=boot().sb,o={};
 for(const[ucs,cap,hsp,k,vp]of[[80,120,1,1,.5],[350,300,1.35,.8,2],[1,500,1.7,1.2,9],[2200,2000,2.4,.6,.02],[4000,5000,3.3,1,40]]){
  X.ROP.rate(o,vp,hsp,ucs*1e6,cap*1e6,6e4,-1,k);eq(o.fWob,1);eq(o.wearK,1);eq(o.w,o.wOpt);rel(o.vRaw,ropOld(vp,hsp,ucs/cap,k),'v '+ucs+'/'+cap);eq(o.v,X.ROP.sat(o.vRaw,o.vLim),'v7.13: a szorzók után a furadék-kihordási korlát')}});
t('ROP.rate optimális terhelés: puha kőzetben nagyobb, keményben kisebb, a határok között',()=>{const X=boot().sb,K=X.PHYSDATA,o={};
 X.ROP.rate(o,1,1,1e6,500e6,5e4,-1,1);near(o.wOpt,.75-.35*.002,1e-12);X.ROP.rate(o,1,1,500e6,500e6,5e4,-1,1);near(o.wOpt,.4,1e-12);X.ROP.rate(o,1,1,600e6,500e6,5e4,-1,1);eq(o.wOpt,.35,'alsó határ');
 X.ROP.rate(o,1,1,1e12,1e6,5e4,-1,1);eq(o.wOpt,K.WOB_OPT_LO);ok(Number.isFinite(o.v))});
t('ROP.rate kézi terhelés: kevesebb → lassabb (nincs kopás-többlet), több → kicsit gyorsabb, de sokkal gyorsabban kopik',()=>{const X=boot().sb,o={};
 const a=X.ROP.rate(o,1,1,300e6,500e6,5e4,-1,1).vRaw;X.ROP.rate(o,1,1,300e6,500e6,5e4,o.wOpt/2,1);near(o.vRaw,a*Math.pow(.5,.8),1e-12);eq(o.wearK,1);
 X.ROP.rate(o,1,1,300e6,500e6,5e4,1,1);ok(o.vRaw>a&&o.vRaw<a*1.2,'kis nyereség');ok(o.wearK>4,'nagy kopás: '+o.wearK);near(o.wearK,5,1e-12,'w=1 → 1+4·1²')});
t('ROP.rate WOB newtonban: w · 0,6 · m · g',()=>{const X=boot().sb,o={};X.ROP.rate(o,1,1,100e6,500e6,4e4,.5,1);near(o.wobMaxN,.6*4e4*9.81,1e-9);near(o.wobN,.5*.6*4e4*9.81,1e-9)});
t('ROP.rate 0-ás bemenetek: w = 0, 0 fordulat (k = 0), 0 teljesítmény, 0 fej-szint, 0 határ, 0 tömeg – v = 0 vagy véges, nincs NaN',()=>{const X=boot().sb,o={},F=()=>{for(const k of['v','r','wOpt','w','fWob','wearK','wobN','wobMaxN'])ok(Number.isFinite(o[k]),k+'='+o[k])};
 X.ROP.rate(o,1,1,100e6,500e6,5e4,0,1);F();eq(o.v,0);X.ROP.rate(o,1,1,100e6,500e6,5e4,-1,0);F();eq(o.v,0);X.ROP.rate(o,0,1,100e6,500e6,5e4,-1,1);F();eq(o.v,0);
 X.ROP.rate(o,1,0,100e6,500e6,5e4,-1,1);F();eq(o.v,0);X.ROP.rate(o,1,1,100e6,0,5e4,-1,1);F();X.ROP.rate(o,1,1,100e6,500e6,0,.5,1);F();eq(o.wobN,0)});
t('ROP.rate szélsőérték: w = 1, r = 1,2, 4000 MPa, 100% kopott fej (határ −35%), óriási teljesítmény, NaN/Infinity bemenet',()=>{const X=boot().sb,K=X.PHYSDATA,o={};
 X.ROP.rate(o,1e9,3.3,4000e6,5000e6*.65,1e6,1,1);ok(Number.isFinite(o.v)&&o.v<=K.V_DRILL_MAX*(1+K.WOB_OVER_GAIN));
 X.ROP.rate(o,1,1,1.2*500e6,500e6,5e4,1,1);ok(o.v>0&&Number.isFinite(o.v));
 X.ROP.rate(o,NaN,1,100e6,500e6,5e4,-1,1);eq(o.v,0);X.ROP.rate(o,1,1,100e6,500e6,5e4,-1,Infinity);eq(o.v,0);X.ROP.rate(o,1,1,100e6,500e6,5e4,7,1);eq(o.w,1)});
t('ROP.rate allokációmentes és determinisztikus: ugyanabba az objektumba ír, ugyanarra a bemenetre ugyanazt adja',()=>{const X=boot().sb,o={},a=X.ROP.rate(o,2,1.35,350e6,300e6,6e4,.4,.9);const v=a.v;ok(a===o);eq(X.ROP.rate(o,2,1.35,350e6,300e6,6e4,.4,.9).v,v)});

group('Z32) v5.92: WOB bekötése – step(), kopás, pult, mentés');
// rögzített véletlenmag: a leletek (Math.random) a rakományon át a sebességre is hatnak, így két futás csak így hasonlítható össze
// és mindkét futás ugyanabból a mentett világból indul (a betöltéskor sorsolt paraméterek is azonosak)
let W0=null;const world=()=>{if(!W0){const g=boot();g.T.save();W0=Object.assign({},g.store)}return Object.assign({},W0)};
const dr=(o,setup,n)=>{const g=boot(Object.assign({store:world()},o||{})),T=g.T,S=T.S;vm.runInContext('(()=>{let s=12345;Math.random=()=>((s=(s*1103515245+12345)%2147483648)/2147483648)})()',g.sb);g.engineOn();S.x=300;S.depth=50;S.tr=[['D',50]];S.u.f=6;S.set.sc=1;S.hw=0;if(setup)setup(g);T.go('D');g.frames(n||180,1000/60);return g};
t('automata WOB: ugyanannyit fúr és kopik, mint a WOB-modul nélkül (a v5.91-es képlet)',()=>{const a=dr(),b=dr({skip:['js/wob.js']}),A=a.T.S,B=b.T.S;
 ok(A.depth>50.02,'halad: '+A.depth);rel(A.depth,B.depth,'mélység');rel(A.fuel,B.fuel,'üzemanyag');rel(A.hw,B.hw,'kopás');eq(a.sb.WOB.last.fWob,1);eq(a.sb.WOB.last.wearK,1)});
t('kézi WOB az optimumon = automata; kevesebb terhelés lassabb, több gyorsabban koptat',()=>{const a=dr(),wo=a.sb.WOB.last.wOpt;
 const m=dr(null,g=>{g.sb.WOB.set(0);g.T.S.wb=wo}),lo=dr(null,g=>g.sb.WOB.set(Math.round(wo*50))),hi=dr({skip:['js/slip.js']},g=>g.sb.WOB.set(100));/* v5.93: stick-slip nélkül; vele a túlterhelés lassíthat (Z35) */
 near(m.T.S.depth,a.T.S.depth,1e-6,'optimum');ok(lo.T.S.depth-50<(a.T.S.depth-50)*.8,'kevesebb terhelés lassabb');
 ok(hi.T.S.depth>=a.T.S.depth,'több terhelés nem lassabb');ok(hi.T.S.hw>a.T.S.hw*3,'gyorsabb kopás: '+hi.T.S.hw+' vs '+a.T.S.hw);ok(hi.sb.WOB.last.wobN>0)});
t('kézi túlterhelés: figyelmeztető üzenet (angolul is), hiba nélkül; AUTO-ra váltva megszűnik a többlet',()=>{const g=dr(null,g=>g.sb.WOB.set(100),240),S=g.T.S;
 ok(JSON.stringify(S.log).includes('WOB'),'üzenet');const en=require('fs').readFileSync(__dirname+'/../js/i18n_en2.js','utf8');ok(/Weight on bit \(WOB\) too high/.test(en));
 g.sb.WOB.toggle();ok(g.sb.WOB.auto());eq(g.frames(30),[]);eq(g.sb.WOB.last.wearK,1)});
t('mentés: a WOB-beállítás megmarad; régi mentés (mezők nélkül) automata módban indul',()=>{const g=boot(),S=g.T.S;eq(g.sb.WOB.auto(),true);eq(g.sb.WOB.w(),-1);g.sb.WOB.set(40);g.T.save();
 const g2=boot({store:g.store});eq(g2.T.S.set.wba,0);near(g2.T.S.wb,.4,1e-12);eq(g2.sb.WOB.auto(),false);near(g2.sb.WOB.w(),.4,1e-12);
 g2.T.S.wb='x';ok(Number.isFinite(g2.sb.WOB.w()),'hibás érték → véges')});
t('pult: a Fúrás csoportban ott a WOB-elem (AUTO kapcsoló, csúszka, kN); a fájl betöltődik és offline gyorsítótárban van',()=>{const g=boot(),h=g.sb.WOB.chip();ok(/id="dWbI"/.test(h)&&/WOB\.toggle\(\)/.test(h)&&/kN/.test(h));
 const fs=require('fs'),d=fs.readFileSync(__dirname+'/../js/drillui.js','utf8');ok(/WOB\.chip\(\)/.test(d));ok(fs.readFileSync(__dirname+'/../index.html','utf8').includes('<script src="js/wob.js"></script>'));ok(fs.readFileSync(__dirname+'/../sw.js','utf8').includes("'js/wob.js'"))});

group('Z33) v5.92 audit: beragadás 0 terhelésnél, allokáció a fúrási ciklusban');
t('kézi WOB alsó határa 10%: 0-ra húzva sem ragad be a gép (halad, lassan)',()=>{const g=dr(null,g=>g.sb.WOB.set(0),300);eq(g.sb.WOB.w(),.1);ok(g.T.S.depth>50,'halad: '+g.T.S.depth);
 g.T.S.wb=-3;eq(g.sb.WOB.w(),.1,'mentésből érkező negatív érték');ok(/min="10"/.test(g.sb.WOB.chip()))});
t('ENG.work ugyanazt az objektumot adja vissza (nincs allokáció lépésenként), a fordulat-szorzó továbbra is hat a fogyasztásra',()=>{const g=boot(),E=g.sb.ENG,T=g.T,S=T.S;g.engineOn();const c=T.calc();
 const a=E.work(c,{trav:0,r:.5}),f1=a.fuel,b=E.work(c,{trav:1,vert:true,dd:1});ok(a===b,'ugyanaz az objektum');eq(b.fuel,1,'haladásnál nincs fordulat-szorzó');
 S.rp=120;const h=E.work(c,{trav:0,r:.5}).fuel;S.rp=60;ok(h>f1,'nagyobb fordulat → több üzemanyag')});

group('Z34) v5.93: kőzetelakadás (stick-slip) és szárfáradás – tiszta modul');
const SK=['a','h','kRpm','vK','wearK','torqueNm','peakNm','rpmDrop','fatPerM'],sfin=o=>{for(const k of SK)ok(Number.isFinite(o[k]),k+'='+o[k])};
const W60=2*Math.PI;
t('SLIP.eval normál eset: nincs túlterhelés (automata WOB) → A = 0, minden szorzó 1, nincs fáradás; a nyomaték μ·WOB·D/3',()=>{const X=boot().sb,o={};
 for(const r of[0,.5,1,1.15])for(const om of[W60/3,W60,W60*2]){X.SLIP.eval(o,0,r,om,1e5,2000);eq([o.a,o.vK,o.wearK,o.rpmDrop,o.fatPerM],[0,1,1,0,0]);near(o.torqueNm,.2*1e5*1.2/3,1e-9);eq(o.peakNm,o.torqueNm)}});
t('SLIP.eval képlet: A = ov·(0,25 + 0,75·h)·k_rpm; a szorzók és a fáradás pontosan',()=>{const X=boot().sb,o={};X.SLIP.eval(o,.5,.65,W60,1e5,2000);
 const h=(.65-.3)/.7,a=.5*(.25+.75*h)*1;near(o.h,h,1e-12);near(o.kRpm,1,1e-12);near(o.a,a,1e-12);near(o.vK,1-.5*a,1e-12);near(o.wearK,1+2*a,1e-12);
 near(o.peakNm,o.torqueNm*(1+1.5*a),1e-9);near(o.rpmDrop,.4*a,1e-12);near(o.fatPerM,a*a/(.05*2000),1e-15)});
t('SLIP.eval sorrend: keményebb kőzet, nagyobb túlterhelés és alacsonyabb fordulat → erősebb elakadás',()=>{const X=boot().sb,A=(ov,r,om)=>X.SLIP.eval({},ov,r,om,1e5,2000).a;
 ok(A(.6,1,W60)>A(.6,.4,W60),'kemény > puha');ok(A(.8,.8,W60)>A(.3,.8,W60),'több terhelés');ok(A(.5,.8,W60/3)>A(.5,.8,W60)&&A(.5,.8,W60)>A(.5,.8,W60*2),'alacsony fordulat');
 ok(A(1,0,W60*2)<=.25,'puha kőzetben enyhe: '+A(1,0,W60*2))});
t('SLIP.eval küszöb: A ≤ 0,15 mellett nincs szárfáradás',()=>{const X=boot().sb,o={};X.SLIP.eval(o,.3,.3,W60*2,1e5,2000);ok(o.a>0&&o.a<=.15,'A='+o.a);eq(o.fatPerM,0);X.SLIP.eval(o,.9,1,W60,1e5,2000);ok(o.fatPerM>0)});
t('SLIP.eval 0-ás bemenetek: 0 fordulat, 0 WOB, 0 élettartam, 0 túlterhelés – minden véges',()=>{const X=boot().sb,o={};
 X.SLIP.eval(o,.5,.8,0,1e5,2000);sfin(o);eq(o.kRpm,1.6);X.SLIP.eval(o,.5,.8,W60,0,2000);sfin(o);eq(o.torqueNm,0);eq(o.peakNm,0);
 X.SLIP.eval(o,1,1,W60,1e5,0);sfin(o);ok(o.fatPerM>0,'0 élettartam: azonnal fárad, de véges');X.SLIP.eval(o,0,0,0,0,0);sfin(o);eq(o.a,0)});
t('SLIP.eval szélsőérték: w = 1, r = 1,15, 20 rpm → A = 1 (korlátos); NaN/Infinity bemenet → A = 0, véges',()=>{const X=boot().sb,o={};
 X.SLIP.eval(o,1,1.15,20*2*Math.PI/60,1e6,600);sfin(o);eq(o.a,1);eq(o.vK,.5);eq(o.wearK,3);near(o.fatPerM,1/(.05*600),1e-12);
 X.SLIP.eval(o,NaN,NaN,NaN,NaN,NaN);sfin(o);eq(o.a,0);X.SLIP.eval(o,Infinity,Infinity,Infinity,Infinity,Infinity);sfin(o);ok(o.a<=1&&o.a>=0);X.SLIP.eval(o,5,1,W60,1e5,2000);ok(o.a<=1)});
t('SLIP.eval allokációmentes és determinisztikus',()=>{const X=boot().sb,o={},r=X.SLIP.eval(o,.7,.9,W60,2e5,3000);ok(r===o);const a=o.a,f=o.fatPerM;X.SLIP.eval(o,.7,.9,W60,2e5,3000);eq([o.a,o.fatPerM],[a,f])});

group('Z35) v5.93: stick-slip bekötve – AUTO-ban nincs, kézi túlterhelés kemény kőzetben lassít, koptat, fáraszt');
t('AUTO WOB: A = 0, a fúrás ugyanaz, mint a stick-slip modul nélkül (és szárfáradás sincs)',()=>{const a=dr(),b=dr({skip:['js/slip.js']});
 eq(a.sb.SSL.last.a,0);rel(a.T.S.depth,b.T.S.depth,'mélység');rel(a.T.S.hw,b.T.S.hw,'kopás');eq(a.sb.SSL.f(),0)});
t('kézi túlterhelés kemény kőzetben (gyenge fej): elakadás lép fel, lassabb és jobban kopik, mint stick-slip nélkül, fárad a szár',()=>{
 const set=g=>{g.T.S.u.f=0;g.sb.WOB.set(100)},a=dr(null,set,240),b=dr({skip:['js/slip.js']},set,240),A=a.sb.SSL.last;
 ok(A.a>0,'A='+A.a);ok(A.torqueNm>0&&A.peakNm>=A.torqueNm);ok(a.T.S.depth<=b.T.S.depth,'lassabb: '+a.T.S.depth+' vs '+b.T.S.depth);
 if(A.a>.15){ok(a.sb.SSL.f()>0,'fáradás');ok(a.T.S.hw>=b.T.S.hw,'kopás')}});
t('szárfáradás 1-nél eltörik: a fej tönkremegy, a fúrás leáll; javítás/fejcsere nullázza',()=>{const g=dr(null,g=>g.sb.WOB.set(100),5),S=g.T.S,X=g.sb;
 X.SSL.last.fatPerM=1;S.ssf=.5;X.SSL.fatigue(.3);ok(X.SSL.f()>=.75&&X.SSL.f()<1);X.SSL.fatigue(1);eq(X.SSL.f(),1);eq(S.hw,100);eq(S.st,'idle');
 X.SSL.reset();eq(X.SSL.f(),0)});
t('mentés: a szárfáradás (ssf) megmarad, a hibás érték 0..1 közé kerül',()=>{const g=boot(),X=g.sb,S=g.T.S;S.ssf=.42;g.T.save();const h=boot({store:Object.assign({},g.store)});near(h.sb.SSL.f(),.42,1e-12);
 for(const v of[NaN,-1,'x',null,Infinity]){h.T.S.ssf=v;const f=h.sb.SSL.f();ok(f>=0&&f<=1&&Number.isFinite(f),String(v)+'→'+f)}eq((h.T.S.ssf=7,h.sb.SSL.f()),1)});
t('felzárkóztatás (offline/háttér) alatt a kézi terhelés automatára vált: nincs elakadás, nincs fáradás',()=>{const X=dr(null,g=>{g.T.S.u.f=0;g.sb.WOB.set(100)},2).sb;
 const r=require('vm').runInContext('(()=>{SIM_CU=1;try{return[WOB.w(),WOB.auto()]}finally{SIM_CU=0}})()',X);eq(r[0],-1);ok(X.WOB.w()>0,'utána újra kézi');ok(typeof X.WOB.away==='function');X.WOB.away(3600)});
t('felület: WOB-sorban stick-slip jelző, Műhely-sorban szárfáradás; a riasztás AUTO gombot ad; betöltés és gyorsítótár',()=>{const g=boot(),X=g.sb,fs=require('fs');
 ok(/id="dWbS"/.test(X.WOB.chip()));ok(/Szárfáradás|fatigue/.test(X.SSL.lineHTML()));const d=fs.readFileSync(__dirname+'/../js/drillui.js','utf8');ok(/add\('slip','fault'/.test(d)&&/add\('ssf','fault'/.test(d));
 ok(fs.readFileSync(__dirname+'/../index.html','utf8').includes('<script src="js/slip.js"></script>'));ok(fs.readFileSync(__dirname+'/../sw.js','utf8').includes("'js/slip.js'"));
 const en=fs.readFileSync(__dirname+'/../js/i18n_en2.js','utf8');for(const k of Object.values(X.SSL.TX))ok(en.includes(JSON.stringify(k)),'angol: '+k)});

group('Z36) v5.93: audit, Nyugodt kép, fülekre bontott beállítások, csendes vízbetörés');
t('audit: álló gépnél a WOB-sor stick-slip jelzője nem világít (a legutóbbi érték ellenére)',()=>{const g=dr(null,g=>{g.T.S.u.f=0;g.sb.WOB.set(100)},120),X=g.sb,S=g.T.S,D=X.document,E={},el=id=>E[id]||(E[id]={id,className:'',textContent:'',title:'',value:'',style:{}});
 const gi=D.getElementById;D.getElementById=el;try{ok(X.SSL.last.a>0,'fúrás közben van elakadás');X.WOB.upd(false);ok(/sl[12]/.test(E.dWb.className),'fúrás közben jelez: '+E.dWb.className);
  S.st='idle';S.mode='';X.SSL.last.a=1;X.WOB.upd(false);ok(!/sl[12]/.test(E.dWb.className),'álló gépnél nem: '+E.dWb.className);eq(E.dWbSI.style.height,'0%')}finally{D.getElementById=gi}});
t('Nyugodt kép: eszköz-szintű kapcsoló (du_calm, nem a mentésben), a „kevesebb mozgás” ágak követik; alapból ki',()=>{const g=boot(),X=g.sb,S=g.T.S;ok(X.CALM);eq(X.CALM.on(),false);
 X.CALM.set(true);eq(X.CALM.on(),true,'be');eq(g.store.du_calm,'1');ok(!('calm' in S.set),'a mentés változatlan');g.frames(70,1000/60);if(X.NAT&&X.NAT.reduced)eq(X.NAT.reduced(),true,'NAT.reduced');
 ok(/CALM\.set/.test(X.CALM.setHTML())&&/checked/.test(X.CALM.setHTML()));const h=boot({store:{du_calm:'1'}});eq(h.sb.CALM.on(),true,'újraindítás után');h.sb.CALM.set(false);eq(h.store.du_calm,'0');eq(h.sb.CALM.on(),false);
 eq(boot({store:{du_calm:'x'}}).sb.CALM.on(),false,'hibás érték = ki');
 const fs=require('fs');ok(fs.readFileSync(__dirname+'/../index.html','utf8').includes('<script src="js/calm.js"></script>'));ok(fs.readFileSync(__dirname+'/../sw.js','utf8').includes("'js/calm.js'"))});
t('beállítások (v5.93): fülek, minden vezérlő pontosan egyszer, a Sandbox nem a Nyelv alatt; a fülváltó és a háttér-vászon',()=>{const g=boot({menu:true}),X=g.sb,vm=require('vm'),raw=vm.runInContext('setBody()',g.sb),h=X.MNU.set(raw);
 ok(/class="mset v2"/.test(h)&&/class="mtabs"/.test(h));const tabs=(h.match(/role="tab"/g)||[]).length,secs=(h.match(/class="msec/g)||[]).length;ok(tabs>=6&&tabs===secs,'fülek: '+tabs+'/'+secs);eq((h.match(/class="msec on"/g)||[]).length,1);
 for(const k of['S.set.vol','S.set.mus','S.set.sc','S.set.auto','S.set.abk','S.set.fcl','S.set.tnl','FS.set','S.set.snap','S.set.arc','S.set.erect','S.set.amb','S.set.fpsb','S.set.rl','S.set.hap','DIAG.show','TUT.start','ERRLOG.send','S.set.dbg','Gov.setMode','expSave','impSave','I18N.set','SBX.enter',"MOB.set('uiz'","MOB.set('fps'",'CALM.set'])eq(h.split(k).length-1,raw.split(k).length-1,'egyszer: '+k);
 const lang=h.slice(h.indexOf('data-p="4"'));ok(!/SBX\.enter/.test(lang.slice(0,lang.indexOf('</section>'))),'a Sandbox nem a Nyelv fülön');
 ok(!/Egyéb|Other/.test(h),'nincs besorolatlan elem');const src=require('fs').readFileSync(__dirname+'/../index.html','utf8');ok(/sub=='set'\?'':'<canvas id="mc"><\/canvas>'/.test(src),'a beállítások mögött nincs élő vászon')});
t('vízbetörés: a jelenség (hűtés, ellenállás) megmarad, csak a szöveges riasztás és a sáv tűnt el',()=>{const fs=require('fs'),d=fs.readFileSync(__dirname+'/../js/drillui.js','utf8'),c=fs.readFileSync(__dirname+'/../js/cutscene.js','utf8');
 ok(!/add\('water'/.test(d));ok(!/on\('drv\.water'/.test(c));const X=boot().sb;ok(typeof X.DRV.waterAt==='function')});
t('bloom (v5.93): képkockánként frissül, nincs 3 képkockás lépcső és tárolt nagy kép',()=>{const r=require('fs').readFileSync(__dirname+'/../js/realism.js','utf8');ok(!/RZ\.bn/.test(r)&&!/RZ\.big/.test(r))});

group('Z37) v5.94: kompakt játékképernyő és raktár-jelző');
t('raktár-jelző: telítettség és színküszöbök (70% / 90%), felirat; üres és túltöltött raktér is véges',()=>{const g=boot(),X=g.sb,S=g.T.S,C=X.CG;ok(C);
 eq([C.lvl(0),C.lvl(.69),C.lvl(.7),C.lvl(.89),C.lvl(.9),C.lvl(1)],[0,0,1,1,2,2]);S.fin={};S.cg={};eq(C.fill(),0);
 const cp=g.T.cap();S.cg={Homok:cp*.5};near(C.fill(),.5,1e-9);S.cg={Homok:cp*3};eq(C.fill(),1);C.label(1);eq(C.txt,'100%');ok(/TELE/.test(C.sub));C.label(.42);eq(C.txt,'42%');eq(C.sub,'RAKTÁR')});
t('raktár-jelző koppintás: a bázison a Depó nyílik, lent hazaindul a gép',()=>{const g=boot(),X=g.sb,S=g.T.S;S.depth=0;S.x=0;X.CG.tap();eq(require('vm').runInContext('tab',X),3);
 const h=dr(null,null,30),Y=h.sb;ok(h.T.S.depth>50);Y.CG.tap();eq(h.T.S.st,'H')});
t('raktár-jelző rajzolás: hibátlan, elrejthető (👁 menü), betöltés és gyorsítótár',()=>{const g=boot(),X=g.sb,P=require('./harness').P;g.T.S.fin={};g.T.S.cg={Homok:g.T.cap()};
 X.CG.draw({x:P(),w:360,h:600,ts:1000});eq(X.CG.on,false,'v6.11: alapból rejtve');X.PN.set('cgo',1);X.CG.draw({x:P(),w:360,h:600,ts:1000});eq(X.CG.on,true);ok(X.CG.hit(X.CG.r.x+5,X.CG.r.y+5));X.PN.set('cgo',0);X.CG.draw({x:P(),w:360,h:600,ts:1000});eq(X.CG.on,false);ok(!X.CG.hit(X.CG.r.x+5,X.CG.r.y+5));
 const fs=require('fs');ok(fs.readFileSync(__dirname+'/../index.html','utf8').includes('<script src="js/cargohud.js"></script>'));ok(fs.readFileSync(__dirname+'/../sw.js','utf8').includes("'js/cargohud.js'"))});
t('kompakt fejléc: az állapotsor a fejlécbe kerül, a navigáció gombjai felirat nélkül is megnevezettek',()=>{const fs=require('fs'),d=fs.readFileSync(__dirname+'/../js/drillui.js','utf8'),h=fs.readFileSync(__dirname+'/../index.html','utf8'),c=fs.readFileSync(__dirname+'/../ui.css','utf8');
 ok(/t\.insertBefore\(s,rg\)/.test(d));ok(/aria-label="\$\{n\}"/.test(h));ok(/html\.cdkon #nv \.nl\{display:none\}/.test(c))});
group('Z38) v5.94: Depó egy képernyőn');
t('Depó: jelenet, tartályok, csempék és fő gomb egy keretben; a hosszú kártyák a Részletek lapon; azonosítók megvannak',()=>{const g=boot(),X=g.sb,S=g.T.S;S.depth=0;S.x=0;S.fin={};S.cg={Homok:g.T.cap()*.5};const h=X.DEP.html();
 ok(/^<div class="dpW">/.test(h));const top=h.slice(0,h.indexOf('id="dpDet"'));ok(/id="dpc"/.test(top));ok(/id="dtx"/.test(top));ok(/id="upS"/.test(top));ok(/id="dpAct"/.test(top));ok(!/Depó készlet|Tehervonat/.test(top));
 const det=h.slice(h.indexOf('id="dpDet"'));for(const id of['dtUse','dpj','dpt'])ok(det.includes('id="'+id+'"'),id);ok(/Kirakodás a gépből/.test(det));ok(!/class="card bad"/.test(h));ok(!/dpNB/.test(h))});
t('Depó Részletek lap: nyit/zár/vált, újrarajzolás után is nyitva marad; nem a bázison figyelmeztető sáv',()=>{const g=boot(),X=g.sb,S=g.T.S;S.depth=0;S.x=0;X.DEP.det(0);ok(!/dpDet on/.test(X.DEP.html()));
 X.DEP.det(1);eq(X.DEP.detOpen,true);ok(/dpDet on/.test(X.DEP.html()));X.DEP.det();eq(X.DEP.detOpen,false);S.x=900;ok(/class="dpNB"/.test(X.DEP.html()))});
t('Depó angolul: a gombok és a sáv szövege fordított; a nézet osztálya és a CSS megvan',()=>{const g=boot(),X=g.sb,S=g.T.S;require('vm').runInContext("I18N.lang='en'",X);S.x=900;const h=X.DEP.html();
 ok(/Details/.test(h));ok(/only at base/.test(h));ok(/Stored material loses/.test(h));require('vm').runInContext("I18N.lang='hu'",X);
 const fs=require('fs'),ix=fs.readFileSync(__dirname+'/../index.html','utf8'),c=fs.readFileSync(__dirname+'/../ui.css','utf8');ok(/tab==3&&window\.DEP\?'dp1'/.test(ix));ok(/#v\.dp1\{/.test(c));ok(/\.dpDet\.on\{display:flex\}/.test(c))});

group('Z39) v5.94: Műhely egy képernyőn és design audit');
t('Műhely: 5 ikonos alfül, a Gépészet két blokkra bontva (tervrajz + alkatrészek | kiválasztott kártya), szintpöttyök',()=>{const g=boot(),B=g.sb.BP,S=g.T.S;S.depth=0;S.x=0;B.sub='g';B.sel='d';const h=B.html();
 eq((h.match(/role="tab"/g)||[]).length,g.sb.TRK?5:4);ok(/<svg class="icn"/.test(h),'ikon');ok(/class="bpg"><div class="bpL">/.test(h),'bpg');ok(/class="bpd"/.test(h),'bpd');eq((h.match(/class="bpdt"/g)||[]).length,B.parts.length+(g.sb.TRK?1:0)/* v7.24 F: a lánctalp a 7. egység */);ok(/\d+\/\d+\. szint/.test(h),'szint');ok(!/MEGHAJTÁS · /.test(h),'a tervrajz nem ismétli a nevet')});
t('Műhely: a Szervizen csak szerviz, a Modulokon a felszerelés, a Haladás-kártyák a Tudás fülön',()=>{const g=boot(),B=g.sb.BP,S=g.T.S;S.depth=0;S.x=0;B.sub='k';let h=B.html();ok(!/<details class="card wsx"/.test(h));ok(!/Beszámolók|Mérföldkövek|Pályafutás/.test(h));
 B.sub='m';h=B.html();ok(/Szeizmográf/.test(h));ok(!/Beszámolók|Mérföldkövek|Pályafutás|Kihívások/.test(h));const pg=B.prog();ok(/Beszámolók/.test(pg)&&/Mérföldkövek/.test(pg)&&/Pályafutás/.test(pg)&&/Kihívások/.test(pg));ok(/^<h3 class="kgH">Haladás<\/h3>/.test(pg));
 ok(/BP\.prog\(\)/.test(require('fs').readFileSync(__dirname+'/../index.html','utf8')))});
t('Műhely angolul: alfül- és szintfeliratok; a lánctalp kopásaránya nem keveredik a kopással',()=>{const g=boot(),B=g.sb.BP,S=g.T.S,vm=require('vm');S.depth=0;S.x=0;vm.runInContext("I18N.lang='en'",g.sb);B.sub='g';const h=B.html();ok(/<span>Engine<\/span>/.test(h)&&/<span>Modules<\/span>/.test(h),'fülek');ok(/Level \d+\/\d+/.test(h),'level');vm.runInContext("I18N.lang='hu'",g.sb);
 if(g.sb.TRK){const t2=g.sb.TRK.html();ok(/Kopásarány/.test(t2),'K');ok(/kopásarány \d+%/.test(t2),'k');ok(/class="tkList"/.test(t2),'list')}});
t('audit: tömeg 0-nál „0 kg” (nem „0 g”), negatív előjeles; a mp/kör angolul s/round; a „?” jelölő a vonalzó előtt áll meg',()=>{const g=boot(),fk=g.T.fk||require('vm').runInContext('fk',g.sb);eq(fk(0),'0 kg');eq(fk(NaN),'0 kg');ok(/ g$/.test(fk(.5)));ok(/^−/.test(fk(-2)));
 const fs=require('fs');ok(/'s\/round'/.test(fs.readFileSync(__dirname+'/../js/i18n.js','utf8')));ok(!/s\/lap/.test(fs.readFileSync(__dirname+'/../js/i18n.js','utf8')));ok(/RULER_W/.test(fs.readFileSync(__dirname+'/../js/dread.js','utf8')))});
t('audit: egységes betű – a DOM-stílusokban Georgia csak a logónál és a filmes feliratoknál',()=>{const fs=require('fs'),c=fs.readFileSync(__dirname+'/../ui.css','utf8');const L=c.split('\n').filter(l=>/Georgia/.test(l));ok(L.every(l=>/#introSub|#cutSub|#top \.brand|#v \.ttl/.test(l)),L.map(l=>l.slice(0,40)).join(' | '));
 for(const f of fs.readdirSync(__dirname+'/../js')){const s=fs.readFileSync(__dirname+'/../js/'+f,'utf8');for(const l of s.split('\n'))if(/font:[^;'"`]*Georgia/.test(l)&&!/\.font\s*=/.test(l))ok(false,f+': '+l.slice(0,60))}
 ok(/--hd-font:var\(--font-display\)/.test(fs.readFileSync(__dirname+'/../ui/tokens.css','utf8')),'újradizájn F1: a címbetű a tokenekből (Zilla Slab)')});


group('Z40) v5.95: méretarányos depó-járművek, valósághű lánctalp, hibajavítások');
// rögzítő 2D-környezet: minden számargumentumnak végesnek kell lennie (NaN/Infinity nem juthat a rajzba)
const rec=()=>{const R={n:0,bad:[],fill:[]};const g={addColorStop(){}};return{R,ctx:new Proxy({},{get:(o,k)=>k in o?o[k]:k==='createLinearGradient'||k==='createRadialGradient'?()=>g:(...a)=>{R.n++;if(k==='fillRect')R.fill.push(a);for(const v of a)if(typeof v==='number'&&!Number.isFinite(v))R.bad.push(String(k))},set:(o,k,v)=>{o[k]=v;return true}})}};
t('lánctalp-előnézet: hajtó lánckerék fogakkal, feszítőkerék, egységenként 4 futógörgő + tartógörgő, kapaszkodó-bordák; minden anyagra és kinézetre',()=>{const g=boot(),T=g.sb.TRK;if(!T)return;
 for(let i=0;i<T.MAT.length;i++)for(let k=0;k<T.SKIN.length;k++){const h=T.svg(i,k,3,k%2);ok(/^<svg viewBox="0 0 220 84"/.test(h));ok(!/NaN|undefined/.test(h),i+'/'+k);
  eq((h.match(/r="6" fill="#2c2a26"/g)||[]).length,8,'futógörgők');eq((h.match(/r="3.2" fill="#2c2a26"/g)||[]).length,2,'tartógörgő');eq((h.match(/stroke-dasharray="2.2 1.9"/g)||[]).length,2,'lánckerék-fogak');eq((h.match(/stroke-dasharray="2.6 3.4"/g)||[]).length,4,'bordák')}});
t('Lánctalp fül: új lánctalpnál nincs külön kopás-kártya (a fejlécben áll), a két összecsukható sor egy rácsban; angolul is',()=>{const g=boot(),T=g.sb.TRK,S=g.T.S,vm=require('vm');if(!T||!g.sb.WEAR)return;S.depth=0;S.x=0;
 vm.runInContext('WEAR.tk=()=>0',g.sb);let h=T.html();ok(/kopás 0% – új állapot \{i:check\}/.test(h.slice(0,h.indexOf('tkStats'))));ok(!/\{i:track\} <b>Lánctalp<\/b>/.test(h));ok(/class="tkMore"/.test(h));
 vm.runInContext('WEAR.tk=()=>40',g.sb);h=T.html();ok(!/új állapot/.test(h.slice(0,h.indexOf('tkStats'))));
 eq(vm.runInContext('(window.I18N_DICT||{})["kopás 0% – új állapot {i:check}"]',g.sb),'wear 0% – like new {i:check}')});
t('audit: letiltott gomb felirata árnyék nélkül (nem maszatos); az első fejléc nem tolja le a lapot',()=>{const c=require('fs').readFileSync(__dirname+'/../ui.css','utf8');
 ok(/button\.b:disabled,\.mb:disabled,\.tb:disabled\{text-shadow:none\}/.test(c));ok(/#v>h3:first-child\{margin-top:0\}/.test(c))});

group('Z41) v5.96: HUD-hibajavítások és egységes vászon-betű');
t('kazán-panel: a bal oldali kijelzőoszlop (közelkép, páncél, raktár) legalsó pontja alá kerül; jobb oldali kártya nem számít',()=>{const g=boot(),X=g.sb;if(!X.STM||!X.PN)return;const P=X.PN;
 P.L={};eq(X.STM.leftBot(),0);P.reg('face',6,44,104,104);P.reg('cgo',6,153,96,40);P.reg('gg',249,48,96,47);eq(X.STM.leftBot(),193);
 P.L={};P.reg('hull',6,154,122,40);P.reg('cgo',134,154,96,40);eq(X.STM.leftBot(),194);P.L.hull.t=0;P.L.cgo.t=0;eq(X.STM.leftBot(),0,'elavult téglalap nem számít')});
t('páncél-kártya: a % jobb széle a bezáró ✕ (r = 9) előtt áll meg; a közelkép feliratai max. szélességgel',()=>{const fs=require('fs'),d=fs.readFileSync(__dirname+'/../js/damage.js','utf8'),f=fs.readFileSync(__dirname+'/../js/face.js','utf8');
 const m=/HULL_PCT_R=(\d+)/.exec(d);ok(m&&+m[1]>=10,'HULL_PCT_R');ok(/X\+w-HULL_PCT_R/.test(d));eq((f.match(/,sz-10\)/g)||[]).length,3)/* v5.98: + fordulat/terhelés sor */});
t('mélységskála: a HAZA gomb fölött ér véget (gyorsítótárazott helyzet, nem képkockánként), a réteg-kártya a feliratok előtt',()=>{const fs=require('fs'),gs=fs.readFileSync(__dirname+'/../js/gauge.js','utf8'),ds=fs.readFileSync(__dirname+'/../js/desk.js','utf8');
 ok(/DESK\.hb/.test(gs)&&/RULER_LBL/.test(gs)&&/right-\(V\.w>=GG_XGAP_MINW\?GG_XGAP:0\)-bw2/.test(gs));ok(/DESK\.hb=\{y:/.test(ds));ok(!/getBoundingClientRect/.test(gs),'a rajzolóban nincs elrendezés-olvasás')});
t('egységes betű: a HUD vásznas feliratai Chakra Petch / rendszer-betűvel; angolul „armor” (nem „armour”)',()=>{const fs=require('fs');
 for(const f of['damage','face','gauge','gauges','steam','seismo','lab','look','dread','drillui','power','cockpit','o2tank']){const s=fs.readFileSync(__dirname+'/../js/'+f+'.js','utf8');for(const m of s.matchAll(/([0-9.]+)px Georgia/g))ok(+m[1]<6,f+': '+m[0]);ok(!/px Georgia,serif/.test(s),f)}
 const ix=fs.readFileSync(__dirname+'/../index.html','utf8');ok(!/x\.font='(12px|bold 12px|10px) Georgia'/.test(ix),'HUD-felirat (az épület festett táblája marad)');
 for(const f of['i18n_rig','mm2','i18n_en','i18n_en2'])ok(!/[Aa]rmour/.test(fs.readFileSync(__dirname+'/../js/'+f+'.js','utf8')),f)});
t('toast (v7.10): egysoros, a végén „…”; nincs egysoros levágás-szabály a Depón (az új sor mindenütt ugyanaz)',()=>{const c=require('fs').readFileSync(__dirname+'/../ui.css','utf8');
 const m=/html:root body #toast#toast\{([^}]*)\}/.exec(c);ok(m,'végső szabály');ok(/white-space:nowrap!important/.test(m[1])&&/text-overflow:ellipsis!important/.test(m[1])&&/height:20px!important/.test(m[1]),'egy sor, 20 px');ok(!/html\.dpon body:not\(\[data-mm="1"\]\) #toast\{/.test(c),'a Depó egysoros szabálya megszűnt')});
group('Z42) v5.97: felugró üzenet a menüfüleken, keskeny telefon');
t('toast (v7.10, tulajdonosi kérés: ne takarjon el semmit): állandó 20 px-es sor a felső sáv alatt, a lap elrendezésében; üzenetnél sárga; átengedi a koppintást; a főmenüben kis lebegő címke',()=>{const c=require('fs').readFileSync(__dirname+'/../ui.css','utf8');
 const m=/html:root body #toast#toast\{([^}]*)\}/.exec(c);ok(m,'szabály');const r=m[1];ok(/position:relative!important/.test(r)&&/top:auto!important/.test(r)&&/flex:0 0 20px/.test(r),'a lapban, nem lebeg');
 ok(/font-size:12px!important/.test(r)&&/line-height:20px!important/.test(r),'12 px, egy sor');ok(/color:transparent!important/.test(r)&&/background:#140f09!important/.test(r),'üzenet nélkül sötét csík');ok(/html:root body #toast#toast\.tshow\{color:#1b1208!important;background:#f6c453!important\}/.test(c),'üzenetnél sárga');ok(/pointer-events:none!important/.test(r)&&/z-index:400!important/.test(r));ok(/html:root body\[data-mm="1"\] #toast#toast\{position:fixed!important/.test(c),'főmenü');
 ok(!/display:/.test(r),'a kisfilm / szerelde rejtését nem írja felül');ok(!/#toast\{top:auto!important;bottom:calc\(var\(--dk/.test(c),'nincs alsó szabály');ok(m.index<c.indexOf('v6.00: „Dioráma”'),'a Dioráma-rész előtt (az csak a témára vonatkozik)');const after=c.slice(m.index+m[0].length).split('\n').filter(l=>/#toast/.test(l)&&/\{/.test(l)&&!/^html:root body(\[data-mm="1"\])? #toast#toast/.test(l));/* v7.10: a sárga (.tshow) és a főmenü-változat a fő szabály része */ok(after.every(l=>/^:root\[data-theme="hd2d"\]/.test(l)&&!/!important/.test(l)),'utána csak a Dioráma szegélye, !important nélkül')});
t('keskeny telefon (≤ 400 px): kisebb rendszer-csempe és lánctalp-ikon, hogy a feliratok kiférjenek',()=>{const c=require('fs').readFileSync(__dirname+'/../ui.css','utf8');
 const m=/@media \(max-width:400px\)\{([^\n]*)\}\s*$/m.exec(c.slice(c.indexOf('v5.97: keskeny')));ok(m,'media');ok(/#v \.bpc\{[^}]*font-size:11\.5px/.test(m[1])&&/#v \.tkIc \.tkSvg\{width:48px\}/.test(m[1]))});

group('Z43) v5.98: közeli nézet a fúrás irányában, fúrás közbeni mozgás (törmelék, por, rázkódás)');
t('közeli nézet: minden irányban (le/fel/jobbra/balra/ív), kopott fejjel, forrón és elakadásban is véges koordinátákkal rajzol',()=>{const g=boot(),F=g.sb.FACE,S=g.T.S;S.depth=120;S.st='D';S.mode='drill';ok(F.active(),'fúrás közben aktív');
 for(const[ux,uy]of[[0,1],[0,-1],[1,0],[-1,0],[.6,.8]])for(const hw of[0,90]){F.ux=ux;F.uy=uy;S.hw=hw;if(g.sb.SSL)g.sb.SSL.last.a=hw?1:0;const{R,ctx}=rec();F.insetRaw({x:ctx,w:600,h:900,ts:5000+hw});eq(R.bad.length,0,R.bad.join(','));ok(R.n>60,'rajzolt '+R.n)}
 const{R,ctx}=rec();S.st='idle';F.insetRaw({x:ctx,w:600,h:900,ts:1});eq(R.n,0,'álló gépnél nem rajzol')});
t('közeli nézet: az irányt a gép tengelyéből veszi (V.lw), nulla hosszú tengelynél megtartja az előzőt',()=>{const g=boot(),F=g.sb.FACE;F.world({lw:(a,b)=>[100+0*a,200+10*a],x:null,dr:false});near(F.ux,0,1e-9);near(F.uy,1,1e-9);
 F.world({lw:()=>[5,5],x:null,dr:false});near(F.uy,1,1e-9,'megtartja');F.world({lw:(a,b)=>[100-10*a,200],x:null,dr:false});near(F.ux,-1,1e-9)});
t('fúrás közbeni mozgás: törmelék és por fúráskor keletkezik, a gép mentén hátrafelé halad, véges; álló gépnél nincs rázkódás',()=>{const g=boot(),X=g.sb.DFX,S=g.T.S;X.reset();S.depth=150;S.st='D';S.mode='drill';g.sb.rate=14;
 for(let i=0;i<120;i++)X.frame(1/60);let n=0,minA=0;for(let i=0;i<X.G.length/6;i++)if(X.G[i*6+3]>0){n++;minA=Math.min(minA,X.G[i*6]);ok(Math.abs(X.G[i*6+1])>=1.6&&Math.abs(X.G[i*6+1])<=2.25,'a résben')}
 ok(n>10,'szemcsék: '+n);ok(minA<-2,'hátrafelé áramlik');const v=X.vib();ok(Number.isFinite(v)&&v>=0);
 const{R,ctx}=rec();X.world({x:ctx,K:12,lw:(a,b)=>[200+a*12,300+b*12]});eq(R.bad.length,0,R.bad.join(','));ok(R.n>10);
 S.st='idle';S.mode='';eq(X.vib(),0);for(let i=0;i<400;i++)X.frame(1/60);let m=0;for(let i=0;i<X.G.length/6;i++)if(X.G[i*6+3]>0)m++;eq(m,0,'leállás után elfogynak');X.frame(NaN);X.frame(-1);ok(Number.isFinite(X.env))});
t('kőzetelakadás: a rántás ütemesen ismétlődik, erősebb elakadásnál sűrűbben, és lecseng',()=>{const g=boot(),X=g.sb.DFX,S=g.T.S;S.depth=150;S.st='D';S.mode='drill';const cnt=a=>{X.reset();X.st=0;g.sb.SSL.last.a=a;let k=0,pe=0;for(let i=0;i<600;i++){X.frame(1/60);if(X.env>pe+.5)k++;pe=X.env}return k};
 const lo=cnt(.2),hi=cnt(1);ok(lo>=5&&hi>lo,lo+' < '+hi);eq(cnt(0),0,'elakadás nélkül nincs rántás');g.sb.SSL.last.a=1;X.env=1;S.st='idle';for(let i=0;i<20;i++)X.frame(.1);ok(X.env<.01,'lecseng')});

group('Z44) v5.98: felfelé fúrás és felszínre tolás – fizika');
const upfin=o=>{for(const k in o)if(typeof o[k]==='number')ok(Number.isFinite(o[k]),k+'='+o[k])};
t('UPD.climb normál eset: k = e·A/(e·A + m·g/η), tartalék = 1 − m·g/(μ·p·A·n), többlet-üzemanyag m·g/(η·chem)',()=>{const X=boot().sb,K=X.PHYSDATA,o={};const m=1e5,eA=5e7,chem=.3*42e6;X.UPD.climb(o,eA,m,chem);
 const wN=m*K.G,eG=wN/K.CLIMB_EFF,F=K.GRIP_MU*K.GRIP_P_PA*K.GRIP_A_M2*K.GRIP_PADS;near(F,67.2e6,1);near(o.k,eA/(eA+eG),1e-12);near(o.hold,1-wN/F,1e-12);near(o.fmUp,wN/(K.CLIMB_EFF*chem),1e-9);eq(o.slip,false);eq(o.warn,false);ok(o.k>0&&o.k<1)});
t('UPD.climb sorrend: nehezebb gép lassabban fúr felfelé, keményebb kőzetben kisebb a relatív lassulás',()=>{const X=boot().sb,k=(e,m)=>X.UPD.climb({},e,m,1e7).k;
 ok(k(5e7,5e4)>k(5e7,5e5)&&k(5e7,5e5)>k(5e7,5e6),'tömeg');ok(k(5e8,1e6)>k(5e7,1e6),'kőzet');ok(k(5e7,0)===1,'súlytalan gép: nincs lassulás')});
t('UPD.climb szélsőérték: a talpak tartóerejénél nehezebb gép megcsúszik (k = 0); a határ közelében figyelmeztet; NaN/0/negatív bemenet véges',()=>{const X=boot().sb,K=X.PHYSDATA,F=K.GRIP_MU*K.GRIP_P_PA*K.GRIP_A_M2*K.GRIP_PADS,o={};
 X.UPD.climb(o,5e7,F/K.G*1.01,1e7);eq(o.slip,true);eq(o.k,0);eq(o.hold,0);upfin(o);X.UPD.climb(o,5e7,F/K.G*.9,1e7);eq(o.slip,false);eq(o.warn,true);ok(o.k>0);
 for(const a of[[0,0,0],[NaN,NaN,NaN],[-1,-5,-3],[Infinity,1e5,1e7],[5e7,Infinity,1e7]]){X.UPD.climb(o,...a);upfin(o);ok(o.k>=0&&o.k<=1)}X.UPD.climb(o,0,1e5,1e7);eq(o.k,0,'kőzet nélkül nem fúrás (szabad térben haladás)')});
t('UPD.arms: p = m·g/(n·π·D²/4); a határ fölött nem bírja; 0 és NaN tömeg véges',()=>{const X=boot().sb,K=X.PHYSDATA,o={};X.UPD.arms(o,1e5);const A=K.ARM_N*Math.PI*K.ARM_BORE_M**2/4;near(o.pPa,1e5*K.G/A,1e-6);eq(o.ok,true);
 X.UPD.arms(o,K.ARM_P_MAX_PA*A/K.G*1.01);eq(o.ok,false);ok(o.load>1);for(const m of[0,NaN,-1]){X.UPD.arms(o,m);upfin(o);eq(o.pPa,0);eq(o.ok,true)}});
t('UPD.surf: áttörés → kitolás → ledöntés → behajlás → kész; a kitolás és a dőlés monoton, a határokon pontos; rossz időre véges',()=>{const X=boot().sb,K=X.PHYSDATA,o={},T=X.UPD.TOTAL_S;near(T,K.SURF_CRACK_S+K.SURF_PUSH_S+K.SURF_TILT_S+K.SURF_FOLD_S,1e-12);
 X.UPD.surf(o,0);eq([o.phase,o.lift,o.tilt,o.arm,o.done],[0,0,0,0,false]);X.UPD.surf(o,T);eq(o.phase,4);near(o.lift,K.SURF_LIFT_M,1e-9);near(o.tilt,Math.PI/2,1e-12);near(o.arm,0,1e-12);eq(o.done,true);
 X.UPD.surf(o,K.SURF_CRACK_S+K.SURF_PUSH_S);near(o.lift,K.SURF_LIFT_M,1e-9);eq(o.tilt,0);eq(o.arm,1);
 let pl=-1,pt=-1,pp=-1;for(let s=0;s<=T+1;s+=.05){X.UPD.surf(o,s);ok(o.lift>=pl-1e-12&&o.tilt>=pt-1e-12&&o.phase>=pp);pl=o.lift;pt=o.tilt;pp=o.phase}
 for(const s of[-5,NaN,Infinity,1e9]){X.UPD.surf(o,s);upfin(o)}});
};
