'use strict';
/* v8.13: gáztartály (GTK) és a két óra élő képekkel (DIAL) */
module.exports=({group,t,eq,near,ok,boot})=>{
const fs=require('fs'),rd=f=>fs.readFileSync(__dirname+'/../'+f,'utf8');
group('v8.13) Gáztartály: képletek');
t('kőzetből 5 perc, közepes gázzsebben 40 mp alatt telik meg; a nyomás sosem lépi át a 16 bart',()=>{const X=boot().sb,C=X.GTKC,D=X.GTKDATA,sec=ppm=>{let p=0,s=0;while(C.stage(p)<2&&s<1e4){p=C.fill(p,.1,ppm);s+=.1}return s};
 near(sec(0),300,3);near(sec(D.PPM_REF),40,.5);ok(sec(1000)<40);eq(C.fill(D.P_MAX,1e9,1000),D.P_MAX);near(C.dp(1,D.T_K,D.V_M3),D.R*D.T_K/D.V_M3,1e-9)});
t('0-s, negatív és hibás bemenet: véges eredmény, nincs osztás nullával',()=>{const X=boot().sb,C=X.GTKC,D=X.GTKDATA;eq(C.fill(0,0,0),0);eq(C.fill(0,-5,900),0);
 for(const v of[NaN,Infinity,-1,undefined,'x',null]){for(const f of[C.fill(v,1,v),C.vent(v,1,v),C.vent(1e6,v,.5),C.frac(v),C.gas(v,v),C.speed(v),C.flow(v),C.dp(v,v,v),C.dp(1,D.T_K,0),C.dp(1,0,2),C.fix(v)])ok(Number.isFinite(f)&&f>=0,String(v)+' '+f)}
 eq(C.dp(1,0,2),0);eq(C.vent(1e6,1,0),0)});
t('lefúvatás kb. 2 mp alatt üresre fogy, monoton, lépésköztől függetlenül',()=>{const X=boot().sb,C=X.GTKC,D=X.GTKDATA;let p=D.P_MAX,s=0;while(p>0&&s<10){const q=C.vent(p,1/60,D.TAU_S);ok(q<p);p=q;s+=1/60}ok(s>1.5&&s<2.6,s+' mp');
 near(C.vent(C.vent(1e6,.2,.5),.2,.5),C.vent(1e6,.4,.5),1e-3)});
t('amíg van hely, a gázzsebben sincs gyulladásveszély; tele: a mai gáz és 20%-kal lassabb fúrás',()=>{const X=boot().sb,C=X.GTKC,D=X.GTKDATA;ok(D.PPM_HOLD<300);eq(C.gas(900,0),D.PPM_HOLD);eq(C.gas(120,0),120);eq(C.gas(900,D.P_MAX),900);eq(C.speed(D.P_MAX),.8);eq(C.speed(D.P_MAX*.9),1);eq([0,.79,.85,1].map(f=>C.stage(f*D.P_MAX)),[0,0,1,2])});

group('v8.13) Gáztartály a játékban');
// fúró gép 2 km-en, gázzseb nélkül
const mk=(p,o={})=>{const g=boot(o),W=g.sb,S=g.T.S;S.depth=2000;S.x=0;S.mode='drill';S.st='D';S.tr=[['D',2000]];S.tn=[[0,0,0,2000]];S.hp=100;S.gt={p:p||0};W.DRV.gasAt=()=>o.gas||0;return{g,W,S,D:W.GTKDATA,K:W.GTK,go(s,dt=.1){for(let i=0;i<s/dt;i++)W.GTK.step(dt)}}};
t('fúrás közben telik; állva, haladva és a felszín közelében nem; a bázison magától kiürül',()=>{const q=mk();q.go(30);near(q.K.v(),.1,.005);const p=q.S.gt.p;q.S.st='idle';q.go(10);eq(q.S.gt.p,p);q.S.st='D';q.S.mode='travel';q.go(10);eq(q.S.gt.p,p);q.S.mode='drill';q.S.depth=1;q.S.x=500;q.go(1);eq(q.S.gt.p,p);q.S.x=0;
 q.S.depth=0;q.S.st='idle';q.S.tr=[];ok(require('vm').runInContext('base()',q.W));q.go(8);eq(q.S.gt.p,0)});
t('tele: 20%-kal lassabb valódi tempó, a látható határ után is; ürítve azonnal visszaáll',()=>{const q=mk(0,{pace:1}),v=()=>require('vm').runInContext('PACE.here(calc())',q.W),a=v();q.S.gt.p=q.D.P_MAX;const b=v();ok(a>0);near(b/a,.8,1e-9);q.S.gt.p=0;near(v(),a,1e-9)});
t('koppintás: lefúvat ~2 mp alatt, közben nem telik; másodszor koppintva nem indul újra; üresen is rövidet fúj (v8.38)',()=>{const q=mk();q.S.gt.p=q.D.P_MAX;let n=0;const v0=q.W.DRV.vent;q.W.DRV.vent=function(){n++;return v0.call(this)};eq(q.K.tap(),true);eq(q.K.on,true);eq(q.K.tap(),false);ok(q.K.jet()>.9);q.go(3,1/60);eq(q.S.gt.p>0&&q.K.v()>.02,false);eq(q.K.on,false);eq(q.K.jet(),0);eq(n,1);
 q.S.gt.p=0;eq(q.K.tap(),true);eq(n,2);ok(q.K.jet()>.4);q.go(.3,1/60);eq(q.K.on,true);q.go(1,1/60);eq(q.K.on,false);eq(q.K.jet(),0);ok(q.S.gt.p<1e4)});
t('gázzseb: a tartály elszívja a gázt, tele tartálynál a járatban marad és riaszt; a gombja lefúvat',()=>{const q=mk(0,{gas:900});eq(q.W.DRV.env().gasT,q.D.PPM_HOLD);q.S.gt.p=q.D.P_MAX;eq(q.W.DRV.env().gasT,900);const a=q.W.CDK.alarms().find(x=>x.id==='gtk');ok(a&&a.lv===1&&a.act);a.act();eq(q.K.on,true);q.go(3);ok(!q.W.CDK.alarms().some(x=>x.id==='gtk'))});
t('megteléskor egyszer szól; szünetben, háttérben és hatalmas időlépésnél nem ugrik',()=>{const q=mk();q.S.gt.p=q.D.P_MAX*.995;q.g.toasts.length=0;q.go(20);const n=q.g.toasts.filter(x=>/Megtelt a gáztartály/.test(x)).length;ok(n<=1);eq(q.K.stage(),2);eq(q.S.gt.p,q.D.P_MAX);
 q.S.gt.p=0;require('vm').runInContext("EV('sim',0)",q.W);eq(q.S.gt.p,0);require('vm').runInContext("EV('sim',9e5)",q.W);near(q.K.v(),1/300,.001);q.W.GM.paused=()=>true;const p=q.S.gt.p;require('vm').runInContext("EV('sim',.5)",q.W);eq(q.S.gt.p,p);eq(q.K.tap(),false)});
t('mentés: megmarad; régi, hibás vagy túl nagy érték sem okoz bajt',()=>{const q=mk(5e5);q.g.T.save();const b=boot({store:q.g.store});eq(b.T.S.gt.p,5e5);for(const v of[undefined,null,'x',{},{p:NaN},{p:'9'},{p:-3},{p:1e99}]){q.S.gt=v;ok(q.K.v()>=0&&q.K.v()<=1);ok(Number.isFinite(q.S.gt.p))}});
group('v8.13) Két óra élő képekkel, a tartály a pulton és a gépen');
t('a pulton Nyomás–Hő, gáztartály, Raktár–Fej sorrendben; összecsukva a tartály is lapka; gombja koppintható',()=>{const g=boot(),h=require('vm').runInContext('vDrill()',g.sb),i=s=>h.indexOf(s);ok(i('data-k="pres"')>0&&i('data-k="pres"')<i('id="dGt"')&&i('id="dGt"')<i('data-k="cargo"'));ok(/<button type="button" class="du-ctl dGt" id="dGt" aria-label="[^"]+">/.test(h)&&h.includes('id="dIv_gas"'));
 const s=rd('js/drillui.js');ok(/closest\('#dGt'\)/.test(s)&&/NTF\.cls\(GTK\.stage\(\)===2/.test(s),'a közös lüktető jelzés');ok(/k==='gas'&&o\.s===2&&W\.NTF\?NTF\.cls\(!GTK\.on\)/.test(s),'összecsukva a lapka is lüktet');const o=g.sb.CDK.insData();ok(/bar$/.test(o.gas.t));eq(o.gas.s,0)});
t('nincs külön Szellőztetés gomb és szöveg; az adatlapon is a tartály marad',()=>{for(const f of['js/drivehaz.js','js/drillui.js'])ok(!/\{i:wind\} Szellőztetés|ventBtn/.test(rd(f)),f)});
t('képek: a raktár a legnehezebb anyagokból áll össze, csak változásra jelez; a fej képe a felszerelt szinté',()=>{const g=boot(),W=g.sb,S=g.T.S,P=W.DIALP;S.cg={'Kavics':5,'Arany':90,'Humusz':0,'Vasérc':40,'Kősó':30,'Mészkő':20};P.MX.t=0;const a=P.mix(0);eq(P.MX.n,4);eq(P.MX.name.slice(0,4),['Arany','Vasérc','Kősó','Mészkő']);P.MX.t=0;eq(P.mix(0),a);S.cg['Kavics']=500;P.MX.t=0;eq(P.mix(0),a+1);eq(P.MX.name[0],'Kavics');S.cg={};P.MX.t=0;P.mix(0);eq(P.MX.n,0);
 S.u.f=3;eq(P.sig('bit',{s:0},0),4);const o=[0,0,0];for(const v of[-1,0,.5,1,9]){P.ramp(W.DIALDATA.HEAT,v,o);ok(o.every(c=>c>=0&&c<=255))}});
t('a gép oldalán az ajtó és az oxigénpalack szabadon marad; a forduló gép képére is rákerül; képkockánként nincs új tömb',()=>{const W=boot().sb,A=W.GTKDATA.AT,H=W.HATCHDATA;ok(A.A1<H.X-H.RX&&A.A0>-14.5,'az ajtó mögött');ok(/if\(W\.GTKR\)GTKR\.mach\(q\)/.test(rd('js/jturn.js')));const s=rd('render/gastank.js'),f=n=>{const i=s.indexOf('\n '+n+'('),j=s.indexOf('\n /*',i+5);return s.slice(i,j)};for(const n of['steam','jet'])ok(!/createElement|Gradient|new |=\{|=\[/.test(f(n)),n)});
t('lista: az új fájlok betöltődnek és a gyorsítótárba kerülnek',()=>{const h=rd('index.html'),w=rd('sw.js');for(const f of['data/gastank.js','core/physics/gastank.js','js/gastank.js','render/gastank.js','audio/gastank.js','data/dials.js','render/dialpics.js','render/dials.js','ui/screens/dials.css']){ok(h.includes('"'+f+'"'),f);ok(w.includes("'"+f+"'"),f)}});
t('kiadás: VER 8.40, drillup-v411',()=>{ok(/VER='8\.75'/.test(rd('index.html')));ok(rd('sw.js').includes("V='drillup-v411'"))});
};
