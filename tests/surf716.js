'use strict';
/* v7.16 F1–F5: a felszín és a depó teljesítményterve (előre kisütött ég, noGC ég/domb, öblítő mérés). */
const vm=require('vm');
module.exports=({group,t,eq,near,ok,boot})=>{
group('Z108) v7.16 F: kisütött égsáv, foglalásmentes ég/domb, öblítő mérés');
t('domb-tömb: ugyanakkora méretnél ugyanaz a Float32Array-nézet (nincs foglalás), méretváltáskor új; felső korlát',()=>{
 const g=boot(),K=g.sb.SKB;const a=K.hpN(70),b=K.hpN(70);ok(a===b,'azonos nézet');ok(a.constructor.name==='Float32Array');eq(a.length,70);
 const c=K.hpN(71);ok(c!==a);eq(c.length,71);eq(K.hpN(1e6).length,2048);eq(K.hpN(-5).length,0);ok(K.tp.length===0)});
t('ég színátmenete: azonos napszak-lépcsőnél nem készül új színátmenet és szín (gyorsítótár), új lépcsőnél igen',()=>{
 const g=boot(),K=g.sb.SKB;let n=0;const x={fillRect(){},drawImage(){},set fillStyle(v){}};const mix=(a,b,t2)=>{n++;return a};
 ok(K.grad(x,300,360,640,.5,.4,null,mix));const n1=n;ok(n1>0);K.grad(x,280,360,640,.5,.4,null,mix);K.grad(x,250,360,640,.501,.4,null,mix);eq(n,n1,'nincs új mix');
 K.grad(x,250,360,640,.9,.4,null,mix);ok(n>n1,'új lépcső');
 const c1=K.bgCol(K.BG0,.3,mix);const c2=K.bgCol(K.BG0,.3,mix);ok(c1===c2&&c1.length===2);
 const z1=K.zoneCol(.3,.5,mix),z2=K.zoneCol(.3,.5,mix);eq(z1,z2)});
t('sütött ég Pixi nélkül: nem dob, nem rajzol (a régi út marad), a képkockák hibátlanok felszínen és dombon',()=>{
 const g=boot(),K=g.sb.SKB;eq(K.sky({x:{},w:360,h:640,Ys:300,rx:0,K:10,day:1,zo:1,dt:.016},false),false);
 g.engineOn();eq(g.frames(30),[]);g.T.S.x=420;eq(g.frames(60),[],'domb');g.T.S.x=-450;eq(g.frames(60),[]);g.T.S.x=0;eq(g.frames(30),[])});
t('a world.sky esemény objektuma képkockánként ugyanaz (nincs objektum-literál)',()=>{
 const g=boot(),K=g.sb.SKB;ok(K.SKV&&typeof K.SKV==='object');let seen=null,same=true;g.sb.HK=g.sb.HK||{};
 const h=V=>{if(seen&&seen!==V)same=false;seen=V};vm.runInContext('on',g.sb)('world.sky',h);g.engineOn();g.frames(20);ok(seen===K.SKV,'SKV');ok(same,'ugyanaz')});
t('öblítő mérés: bekapcsolva minden egység határán 1 képpont visszaolvasás, kikapcsolva egy sem',()=>{
 const g=boot(),F=g.sb.FPR;let n=0;/* v7.19 K0: a visszaolvasás egy 1×1-es segédvászonról (F.sx), nem a játéktér-vászonról */F.sx={drawImage(){},getImageData(){n++}};F.fx={canvas:{},getImageData(){throw new Error('a játéktér-vásznat nem olvashatja')}};F.fl=true;F.on=true;F.enter(F.slot('teszt'));F.leave();F.on=false;eq(n,2);
 F.fl=false;n=0;F.on=true;F.enter(F.slot('teszt'));F.leave();F.on=false;eq(n,0);
 F.fl=true;F.sx={drawImage(){throw new Error('x')},getImageData(){}};F.on=true;F.enter(F.slot('teszt'));F.leave();F.on=false;ok(F.fx===null,'hibánál kikapcsol');F.fl=false});
t('a felszín menetei külön mért egységek; a sütött ég az sw.js és az index.html listáján',()=>{
 const fs=require('fs'),R=__dirname+'/../';const f=fs.readFileSync(R+'js/fprof.js','utf8');ok(/\['SKB','sky'\]/.test(f)&&/\['GBASE','ground'\]/.test(f)&&/\['GSITE','hook'\]/.test(f));
 ok(fs.readFileSync(R+'sw.js','utf8').includes("'render/skybake.js'"));ok(fs.readFileSync(R+'index.html','utf8').includes('<script src="render/skybake.js"></script>'))});
t('Diagnosztika (f) öblítő bontás: módként indítható, a mérés alatt öblít, a végén kikapcsol; HU és EN felirat',()=>{
 const g=boot(),D=g.sb.DIAG,F=g.sb.FPR;ok(D.mname('flush','hu').includes('Öblítő'));ok(D.mname('flush','en').includes('Flushed'));
 const fs=require('fs'),src=fs.readFileSync(__dirname+'/../js/diag.js','utf8');ok(/data-m="flush"/.test(src)&&/flush:60000/.test(src));
 F.fl=true;F.fx={getImageData(){}};D.cancel();ok(F.fl===true||F.fl===false);vm.runInContext("DIAG.arm('flush')",g.sb);D.cancel();ok(F.fl===false&&F.fx===null,'leállításkor kikapcsol')});
t('fúrófej: nincs repedés (a sérülés-rajzban nincs izzó repedés és hiányzó darab), csiszolt fém térhatás: árnyalás (MULTIPLY) + fényél (ADD) a kúp alakjára sütve, egyszer, újrahasznált vásznakkal',()=>{
 const fs=require('fs'),dm=fs.readFileSync(__dirname+'/../js/damage.js','utf8'),gm=fs.readFileSync(__dirname+'/../js/gfxmach.js','utf8');
 ok(!/repedt|crk/.test(dm),'damage.js: nincs fej-repedés');ok(/cs\.blendMode=P\.BLEND_MODES\.MULTIPLY/.test(gm)&&/gl\.blendMode=P\.BLEND_MODES\.ADD/.test(gm)&&/GMACH\.shade\(\)/.test(gm));
 const g=boot(),D=g.sb.GMDATA,G=g.sb.GMACH;for(const k of['HEAD_SHADE','HEAD_GLOSS']){const a=D[k];ok(Array.isArray(a)&&a.length>2,k);for(let i=0;i<a.length;i++){ok(a[i][1]>=0&&a[i][1]<=1,k+' érték');ok(a[i][0]>=0&&a[i][0]<=1&&(!i||a[i][0]>a[i-1][0]),k+' növekvő')}}
 ok(D.HEAD_BASE_SH[1]>0&&D.HEAD_BASE_SH[1]<1&&D.HEAD_TIP_GL[1]>=0&&D.HEAD_TIP_GL[1]<=1);
 eq(G.shade(),false,'Pixi nélkül nem sül, nem dob');
 const tx=s=>({src:s,baseTexture:{n:0,update(){this.n++}}});G.P={Texture:{from:tx}};G.T.cone={src:{width:192,height:192},tex:null};let ok1=false;try{ok1=G.shade()}catch(e){ok1='hiba: '+e.message}
 if(ok1===true){const t0=G.ht[0],c0=G.hc[0];ok(t0&&G.ht[1]);G.shade();ok(G.ht[0]===t0&&G.hc[0]===c0,'újrasütéskor ugyanaz a textúra/vászon');eq(t0.baseTexture.n,1,'frissítés')}else ok(ok1===false,String(ok1))});
t('v7.16 F2 felszíni világítás ki: SFL.frame küszöb (gép és kamera is a felszínen), A/B kapcsoló, villogók állnak, sötétítés foglalás nélkül, véges bemenetek',()=>{
 const g=boot(),F=g.sb.SFL,D=g.sb.THEMEDATA.HMACH.SURF_D;ok(F&&F.on);eq(F.frame(0,0),true);eq(F.frame(D+1,0),false,'mélyen a gép');eq(F.frame(0,D+1),false,'mélyen a kamera');eq(F.frame(NaN,undefined),true,'hibás bemenet = felszín');
 F.frame(0,0);eq(F.blink(1234,600),0,'felszínen nem villog');F.frame(500,500);ok(F.blink(600,600)===1&&F.blink(0,600)===0,'mélyen villog');F.on=false;eq(F.frame(0,0),false,'A/B: régi világítás');F.on=true;
 let n=0,fr=0;const x={save(){},restore(){},set globalCompositeOperation(v){},set globalAlpha(v){ok(v>=0&&v<=1)},set fillStyle(v){ok(typeof v==='string')},fillRect(){fr++},beginPath(){},moveTo(){},lineTo(){n++},closePath(){},fill(){fr++}};
 ok(F.dark(x,400,800,300,.2,.34,.3,null,0));ok(fr>=2,'ég + föld: '+fr);fr=0;F.dark(x,400,800,300,1,.34,.3,null,0);eq(fr,1,'nappal csak a föld alatti');
 const hp=new Float32Array(70).fill(300);fr=0;F.dark(x,400,800,300,0,.34,.3,hp,0);eq(fr,2);ok(n>=138);eq(F.dark(null),false);
 const fs=require('fs'),src=fs.readFileSync(__dirname+'/../render/surflight.js','utf8');ok(!/`|=>|\bnew\b|\[\]/.test(src.slice(src.indexOf(' dark('),src.indexOf('W.SFL='))),'dark(): nincs foglalás');
 const ix=fs.readFileSync(__dirname+'/../index.html','utf8'),sw=fs.readFileSync(__dirname+'/../sw.js','utf8');ok(ix.includes('render/surflight.js')&&sw.includes('render/surflight.js'));
 ok(/const slo=window\.SFL\?SFL\.frame\(S\.depth,ry,\(!window\.GEN\|\|GEN\.running\(\)\)\?day:1\):false;/.test(ix)&&/if\(!slo&&px>-r/.test(ix)&&/lit:!slo\}/.test(ix)&&/if\(slo\)\{SFL\.dark\(/.test(ix),'bekötés');
 for(const f of['js/complex.js','js/complex2.js','js/pad.js','js/surface.js'])ok(/V\.lit!==false/.test(fs.readFileSync(__dirname+'/../'+f,'utf8')),f)});
t('v7.16 F2: felszíni képkockák hibátlanok éjjel és nappal, lámpa nélkül (LT üres), mélyen a régi világítás fut',()=>{
 const g=boot(),S=g.T.S;S.depth=0;S.x=0;g.T.S.gon=0;for(let i=0;i<4;i++)g.frames(1);ok(g.sb.SFL.cur,'felszín, generátor ki');/* v7.32: járó generátorral, sötétben a lámpák égnek (tests/play732.js) */S.depth=300;S.tr=[['D',300]];S.tn=[[0,0,0,300]];for(let i=0;i<8;i++)g.frames(1);ok(!g.sb.SFL.cur,'mélyen')});
t('v7.16 F3 K1/K4: felszíni épületek és labor befagyasztva (szint és hatás marad, nincs pénzlevonás), fix SG-3 torony, a fúrószár (cső) vehető; v7.19: a depó fül újra fejleszthető; HU/EN',()=>{
 const g=boot(),S=g.T.S,sb=g.sb,F=sb.FREEZE;ok(!F.SURF&&!F.DEPOT,'v7.34: a felszíni épületek fejleszthetők');F.SURF=true;/* a zár működése bekapcsolva; a feloldott állapot: tests/sci733.js */g.engineOn&&g.engineOn();S.depth=0;S.x=0;S.st='idle';S.cash=1e12;S.bl={ws:2,fu:3,tr:1,on:{}};S.bd={s:5,b:3,v:2,m:1};
 const R=sb.SRF,D=sb.DEP;const d0=R.disc('ws');R.up('ws');eq(R.lv('ws'),2,'műhely szint marad');eq(R.disc('ws'),d0,'hatás marad');eq(R.cost('ws'),0);eq(R.cost('lab'),0);eq(S.cash,1e12);
 eq(D.gain('s'),true,'v7.19: a depó fejleszthető');const c0=S.cash;D.upgrade('s');eq(S.bd.s,6,'raktártelep +1 szint');ok(S.cash<c0,'a fejlesztés pénzbe kerül');S.cash=1e12;
 F.DEPOT=true;const bd=JSON.stringify(S.bd);D.upgrade('s');D.upgradeMax('b',50);eq(JSON.stringify(S.bd),bd,'befagyasztva a depó szintek maradnak');eq(D.gain('s'),false);eq(S.cash,1e12);F.DEPOT=false;
 const lab0=sb.GEO.ens().lab.lv;sb.LAB.buy();eq(sb.GEO.ens().lab.lv,lab0);eq(S.cash,1e12);
 S.rg={lv:3};const RG=sb.RIG;eq(RG.st().lv,3,'elért toronyszint marad');ok(!RG.build,'toronyfejlesztés nincs');S.rg={lv:0};eq(RG.st().lv,1,'fix állomás');ok(RG.buy(2)&&RG.st().inv.s>=2,'fúrószár vehető');
 const en=sb.I18N_DICT;for(const k of['LOCK','TAG'])ok(typeof en[F.TXT[k]]==='string'&&en[F.TXT[k]].length>3,'EN: '+k);
 const fs=require('fs'),ix=fs.readFileSync(__dirname+'/../index.html','utf8'),sw=fs.readFileSync(__dirname+'/../sw.js','utf8');ok(ix.includes('data/freeze.js')&&sw.includes('data/freeze.js'))});
t('v7.16 F3b sütött bázis (SBK): zóna/szél/nagyítás/domb esetén a régi út, kulcs, LRU-hely, képkockánként legfeljebb egy sütés, foglalásmentes rajz; listák',()=>{
 const g=boot(),sb=g.sb,B=sb.SBK,C=sb.GSDATA.SBAKE;ok(B&&B.on&&C);ok(C.ZONE[0]<C.ZONE[1]&&C.K_REF>0&&C.MAX_T>=2&&C.TILE_M>0&&C.TILE_M*C.K_REF*3<=2048&&C.TOL>0);
 const V={K:C.K_REF,rx:60,cx:180,w:360,day:1,Ys:300,zo:1};const x={drawImage(){},fillRect(){}};
 eq(B.ground(null,V,false),false,'nincs vászon');eq(B.ground(x,null,false),false,'nincs nézet');
 B.on=false;eq(B.ground(x,V,false),false,'A/B: régi út');eq(B.act,false);B.on=true;
 const V2=Object.assign({},V,{K:C.K_REF*1.5});eq(B.ground(x,V2,false),false,'más nagyítás: régi út');
 const V3=Object.assign({},V,{rx:C.ZONE[0]});eq(B.ground(x,V3,false),false,'zóna bal szélén: régi út');
 const V4=Object.assign({},V,{rx:C.ZONE[1]});eq(B.ground(x,V4,false),false,'zóna jobb szélén: régi út');ok(!B.act);
 // kulcs: napszak-lépcső és nyelv szerint változik, egész szám
 const k0=B.key();ok(Number.isInteger(k0)&&k0>=0,'szerkezeti kulcs');g.sb.I18N&&(g.sb.I18N.lang='en');ok(B.key()!==k0,'nyelvváltás: új kulcs');g.sb.I18N&&(g.sb.I18N.lang='hu');
 B.k=2;ok(B.old({dq:3,k:2},4),'más napszak-lépcső: elavult');ok(!B.old({dq:3,k:2.05},3),'kis nagyításeltérés: jó');ok(B.old({dq:3,k:2.6},3),'nagy nagyításeltérés: elavult');
 // LRU-hely
 B.T.length=0;for(let i=0;i<3;i++)B.T.push({i:-1,hk:-1,dq:-1,k:0,use:i+1});B.T[1].i=5;ok(B.slot(5)===B.T[1],'meglévő');ok(B.slot(9)===B.T[0],'legrégebben használt');
 B.drop();ok(B.T.every(o=>o.i===-1&&o.hk===-1));B.T.length=0;
 // sík zóna domb nélkül
 ok(B.isFlat()===true||B.isFlat()===false);
 const fs=require('fs'),src=fs.readFileSync(__dirname+'/../render/surfbake.js','utf8'),gd=src.slice(src.indexOf(' ground(x,V,hill)'),src.indexOf('W.SBK='));
 ok(!/`|=>|\bnew\b|\[\]|\.push\(|function/.test(gd),'ground(): nincs foglalás');
 ok(/budget=1/.test(gd)&&/if\(budget>0\)\{budget--;/.test(gd),'képkockánként legfeljebb egy sütés');ok(/SBK\.twm=C\.TILE_M/.test(gd)&&!/SBK\.drop\(\)/.test(gd),'nagyításváltáskor nem dob el csempét (a régi rajzol, amíg az új elkészül)');
 const gb=fs.readFileSync(__dirname+'/../js/gfxbase.js','utf8');ok(/if\(W\.SBK&&SBK\.ground\(x,V,hill\)\)\{S\.gOn=true;return true\}/.test(gb)&&/lay\(V,hill\)\{/.test(gb),'bekötés: GBASE.ground előbb a sütött utat próbálja');
 const ix=fs.readFileSync(__dirname+'/../index.html','utf8'),sw=fs.readFileSync(__dirname+'/../sw.js','utf8');ok(ix.includes('<script src="render/surfbake.js"></script>')&&sw.includes("'render/surfbake.js'"));
 ok(/\['SBK','ground'\]/.test(fs.readFileSync(__dirname+'/../js/fprof.js','utf8')))});
t('v7.16 F3 K3: a daru futómacskája és a torony csigasora áll (nincs időfüggő lengés/emelés)',()=>{
 const fs=require('fs'),R=__dirname+'/../',pd=fs.readFileSync(R+'js/pad.js','utf8'),gs=fs.readFileSync(R+'js/gfxsite.js','utf8'),rg=fs.readFileSync(R+'render/sg3.js','utf8');
 const fr=pd.slice(pd.indexOf(' front(V){'));ok(/on=false/.test(fr.slice(0,300))&&/sw=0/.test(fr),'daru parkol, nincs lengés');ok(!/PAD\._w/.test(pd),'nincs lengés-állapot');
 ok(/f=\.55\/\* v7\.16 K3/.test(gs),'Pixi csigasor fix');ok(!/sin\(|\bT\b|now/.test(rg.slice(rg.indexOf(' tower('),rg.indexOf('stroke()',rg.indexOf(' tower(')))),'C2D torony áll')});
t('v7.16 F4/F5: olajtartály az SG-3 mellett, a depólánc fizikai sorrendben a meglévő épületek mögött (rakodógép -> garat -> szalag -> konténerudvar -> daru -> kocsik -> mozdony), fenyőmentes sáv, sütött zóna',()=>{
 const g=boot(),D=g.sb.GSDATA,O=D.OIL,Y=D.YARD,T=D.TRAIN,GT=g.sb.GTDATA;ok(O&&Y&&g.sb.GYARD,'adat és modul');
 const lab=GT.LAB.X+GT.LAB.BASE[0]+GT.LAB.BASE[1],rig=GT.RIG.X+GT.RIG.GND[0];ok(O.X-O.D/2>lab&&O.X+O.D/2<rig,'a tartály a labor és az SG-3 között: '+lab+' < '+O.X+' < '+rig);ok(O.PIPE[0]<=O.X+O.D/2+.01&&O.PIPE[1]>rig,'cső a kútfej-csarnokig');
 const ld=Y.LD.X+Y.LD.BUCKET[0]+Y.LD.BUCKET[2],hp0=Y.HOP.X-Y.HOP.W/2,hp1=Y.HOP.X+Y.HOP.W/2,cy0=Y.CY.X0,cy1=Y.CY.X0+Math.max(...Y.CY.STACK.map(s=>s[0]))+Y.CY.BOX[0];
 ok(Y.LD.X>=183,'a lánc az energiaközpont (161–183 m) mögött');ok(ld<hp0,'rakodógép -> garat');ok(Y.BELT.X0>=Y.HOP.X-Y.HOP.NECK/2&&Y.BELT.X0<=hp1,'a szalag a garat alól indul');
 ok(Y.BELT.X1>=cy0&&Y.BELT.Z1>Y.CY.BOX[1]*3,'a szalag a konténerek fölé ér');ok(cy1<Y.CR.X0+Y.CR.LEG,'konténerudvar -> daru');ok(T.HOME0>=Y.CR.X0&&T.HOME0<Y.CR.X1,'a kocsik a daru alatt');
 const N=3,pos=T.HOME0+(N+1)*T.WL;ok(pos>Y.CR.X1-2&&pos<=275,'mozdony elöl, kb. 260 m: '+pos);
 for(let i=0;i<Y.BAKE.length;i++){const b=Y.BAKE[i];ok(b[1]>0&&b[1]*96<=4096,'szelet-szélesség a textúrakorlát alatt')}ok(Y.BAKE[0][0]<=Y.LD.X+Y.LD.BODY[0]&&Y.BAKE[1][0]+Y.BAKE[1][1]>=Y.CR.X0+Y.CR.BEAM[0]+Y.CR.BEAM[1],'a szeletek lefedik a láncot');
 const Z=D.SBAKE.ZONE,PF=D.PINE_FREE;ok(PF[0]===Z[0]&&PF[1]===Z[1],'a sütött zóna = fenyőmentes sáv');ok(Z[1]>=pos+D.SBAKE.EDGE_M[1],'a mozdony a sütött zónán belül');
 ok(T.HOME0+T.RUN+(T.MAX+1)*T.WL<=D.RAIL_X[1]+T.MAX*T.WL,'a vonat a vágányon indul');
 const fs=require('fs'),R=__dirname+'/../',ix=fs.readFileSync(R+'index.html','utf8'),sw=fs.readFileSync(R+'sw.js','utf8'),gb=fs.readFileSync(R+'js/gfxbase.js','utf8'),gy=fs.readFileSync(R+'render/gfxyard.js','utf8');
 ok(ix.includes('<script src="render/gfxyard.js"></script>')&&sw.includes("'render/gfxyard.js'"),'listák');ok(/PFR=\(window\.GSDATA&&GSDATA\.PINE_FREE\)/.test(ix)&&/m>PFR\[0\]&&m<PFR\[1\]/.test(ix)&&/m>D\.PINE_FREE\[0\]&&m<D\.PINE_FREE\[1\]/.test(gb),'C2D és Pixi fenyők ugyanazt a sávot hagyják ki');
 ok(gb.indexOf('GYARD.build(P,r)')<gb.indexOf('GBASE.car=[]'),'a depólánc a vonat mögött');ok(/L\('OLAJ','OIL'\)/.test(gy)&&/L\('DEPÓ','DEPOT'\)/.test(gy),'HU/EN feliratok');
 const dr=gy.slice(gy.indexOf(' draw(V,tint,lg)'),gy.indexOf('// a sütő-függvények'));ok(!/`|=>|\bnew\b|\[\]|\.push\(|function/.test(dr),'draw(): nincs foglalás');ok(!/\bts\b|BLK|Date\.now|performance/.test(gy),'mozdulatlan, nem villog');
 eq(g.sb.GYARD.draw({K:10},0xffffff,0),1e9,'felépítés nélkül nem rajzol');
 ok(/TR\.HOME0/.test(fs.readFileSync(R+'js/depot.js','utf8')),'a C2D vonat is az új otthonból indul')});
t('v7.16: az indítóállás képen kívül nem hagy elavult horoghelyet (a daru horga nem lebeg máshol)',()=>{
 const g=boot(),P=g.sb.PAD;P._g={L:0,R:1,top:0,K:10,sx:0,Ys:0};P.back({x:{},Ys:1e5,h:800,K:10,SX:m=>m,w:400});eq(P._g,null)});
};
