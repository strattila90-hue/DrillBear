'use strict';
/* v6.04 D1: Dioráma depó – szórt anyag (szalag, halom, kocsik), forgó toronydaru, depókamera (Z50). */
module.exports=({group,t,eq,near,ok,boot})=>{
const fs=require('fs'),rd=f=>fs.readFileSync(__dirname+'/../'+f,'utf8');
group('Z50) v6.04: Dioráma depó – szórt anyag és kamera');
const paint=(store,lv,set)=>{const g=boot({store});g.engineOn();const S=g.T.S,sb=g.sb;S.cash=1e12;g.T.tab=3;S.bd={s:lv,b:lv,v:lv,m:lv};sb.devicePixelRatio=2;
 const cv=sb.document.querySelector('#dpc');cv.clientWidth=412;cv.clientHeight=520;cv.width=0;cv.height=0;if(set)set(g,S,sb);
 for(let i=0;i<8;i++)sb.DG.paint(.05);return{g,sb,cv,S}};
t('regisztráció: az új fájlok az index.html-ben és az sw.js gyorsítótárában; a gomb szövege angolul is; a vászon csak Dioráma módban kap érintés-kezelést',()=>{
 const h=rd('index.html'),sw=rd('sw.js'),css=require('./css').legacy(),en=rd('lang/en.js');
 for(const f of['js/hd2dbulk.js','js/hd2dcam.js']){ok(h.includes('<script src="'+f+'"></script>'),f);ok(sw.includes("'"+f+"'"),f)}
 ok(h.indexOf('js/hd2dcam.js')<h.indexOf('js/hd2ddepot.js'),'a depórajz előtt töltődik');
 ok(/:root\[data-theme="hd2d"\] #dpc\{touch-action:none!important/.test(css));ok(/"Közeli":"Close-up"/.test(en)&&/"Áttekintés":"Overview"/.test(en))});
t('adatok: anyagszínek érvényesek, a halom és a daru korlátos értékei, a rézsűszög 25–45° között',()=>{const g=boot(),D=g.sb.THEMEDATA.HDEP,HEX=/^#[0-9a-f]{6}$/i,LY=g.T.LY;
 for(const k in D.MAT)ok(HEX.test(D.MAT[k]),k);for(const l of LY)for(const m of l[5])ok(D.MAT[m[0]],'minden ásványnak van színe: '+m[0]);
 ok(D.REPOSE>=25*Math.PI/180&&D.REPOSE<=45*Math.PI/180);ok(D.PILE_R>0&&D.PILE_R<5&&D.GRAIN_SP>0&&D.GRAIN_N>=8&&D.CYC>0&&D.GRABS>=1&&D.JIB>D.CJIB);
 ok(D.ZMIN>=1&&D.ZNEAR>D.ZMIN&&D.ZMAX>=D.ZNEAR&&D.ZFOLLOW>=D.ZMIN&&D.ZFOLLOW<=D.ZMAX&&D.CAM_EASE>0&&D.IDLE_S>0);
 // a daru minden kocsit elér (a vonat itthon), és a halmot is
 const cx=D.TCR[0]+.45,cy=D.TCR[1]+.45;ok(Math.hypot(D.PILE[0]-cx,D.PILE[1]-cy)<D.JIB-.6,'halom');for(const y of[D.HOME_Y+D.LOCO_L,D.PH-1])ok(Math.hypot(D.RAIL_X-cx,y-cy)<D.JIB-.6,'kocsi '+y)});
t('halom: térfogat-megmaradás (a kocsikba rakott rész már nincs a halomban), r ~ ∛térfogat, h = r·tg(φ); 0, NaN, 0 kapacitás',()=>{const g=boot(),B=g.sb.HBULK,D=g.sb.THEMEDATA.HDEP;
 near(B.pileFrac(300,1000,200,0),.3,1e-9);near(B.pileFrac(300,1000,200,.5),.2,1e-9);eq(B.pileFrac(300,1000,200,1),.1);eq(B.pileFrac(100,1000,200,1),0,'nem lehet negatív');
 eq(B.pileFrac(0,1000,200,0),0);eq(B.pileFrac(NaN,1000,200,0),0);eq(B.pileFrac(5e3,0,200,0),1,'0 kapacitás: korlát');eq(B.pileFrac(5e3,1000,NaN,NaN),1);
 near(B.pileR(1),D.PILE_R,1e-9);near(B.pileR(.125),D.PILE_R/2,1e-9);eq(B.pileR(0),0);eq(B.pileR(NaN),0);eq(B.pileR(9),D.PILE_R);
 near(B.pileH(2),2*Math.tan(D.REPOSE),1e-9);eq(B.pileH(-1),0);eq(B.pileH(NaN),0)});
t('daru-ciklus: itthon a cél töltöttségig rakodik (GRABS markolás / kocsi), nem lépi túl; úton üres; rossz bemenetre nem lesz NaN',()=>{const g=boot(),B=g.sb.HBULK,D=g.sb.THEMEDATA.HDEP;
 B.init=true;B.wf=0;B.ph=0;let n=0;for(let i=0;i<4000&&B.wf<.5-1e-6;i++){B.step(.05,true,.5,4);n++}near(B.wf,.5,1e-6);
 near(n*.05,.5*4*D.GRABS*D.CYC,D.CYC*1.2,'idő ≈ markolások × ciklus');for(let i=0;i<200;i++)B.step(.05,true,.5,4);ok(B.wf<=.5+1e-9,'nem tölt túl');
 B.step(.05,true,.2,4);eq(B.wf,.2,'kevesebb készlet: a cél csökken');B.step(.05,false,.9,4);eq(B.wf,0);eq(B.work,false);
 for(const [dt,tg,N] of[[NaN,.5,4],[.05,NaN,4],[.05,.5,0],[.05,7,NaN],[-1,.5,4],[1e9,.5,4]]){B.step(dt,true,tg,N);ok(Number.isFinite(B.wf)&&B.wf>=0&&B.wf<=1&&Number.isFinite(B.ph),dt+' '+tg+' '+N)}
 const B2=boot().sb.HBULK;B2.step(.016,true,.7,4);eq(B2.wf,.7,'betöltéskor nem játssza le újra a rakodást')});
t('anyagszínek: a szalagon érték szerint, a halomban tömeg szerint; kocsinként a vonat érték szerinti rakodási sorrendje; ismeretlen anyag is kap színt',()=>{const g=boot(),B=g.sb.HBULK,D=g.sb.THEMEDATA.HDEP;
 const P={n:['','',''],v:[0,0,0],m:[0,0,0],c:[null,null,null],k:0};B.top3({'Kavics':5e5,'Arany':10,'Vasérc':1e5},P,true);eq(P.n,['Arany','Vasérc','Kavics']);eq(P.k,3);
 B.top3({'Kavics':5e5,'Arany':10,'Vasérc':1e5},P,false);eq(P.n,['Kavics','Vasérc','Arany']);B.top3({},P,false);eq(P.k,0);B.top3(null,P,true);eq(P.k,0);
 const c=B.shade('Arany');eq(c.length,4);for(let i=0;i<3;i++)ok(/^rgb\(\d+,\d+,\d+\)$/.test(c[i]),c[i]);eq(c[3],1,'arany csillog');eq(B.shade('Kavics')[3],0);ok(B.shade('Ismeretlen-xyz')[1].startsWith('rgb('));
 // 4 kocsi, 400 t: 10 kg arany, 100 t vasérc, a többi kavics → 1. kocsi vasérc (a 0–100 t szakasz közepe 50 t), 2–4. kavics
 const S=g.T.S;S.dp={'Kavics':5e5,'Arany':10,'Vasérc':1e5};B.tm=99;B.refresh(1,true,4,4e5);eq(B.WGC[0],B.shade('Vasérc'));eq(B.WGC[1],B.shade('Kavics'));eq(B.WGC[3],B.shade('Kavics'));eq(B.WGC[4],null);
 S.dp={};B.tm=99;B.refresh(1,true,4,4e5);eq(B.WGC[0],null,'üres depó');B.wagCols(NaN,NaN);ok(true)});
t('kamera: a képernyő↔világ váltás oda-vissza pontos; nagyítás a mutató körül (a pont alatti világpont helyben marad); korlátok, NaN',()=>{const g=boot({store:{du_theme:'hd2d'}}),C=g.sb.HCAM,D=g.sb.THEMEDATA.HDEP;
 C.frame(.016,D,400,500,1.3,4,0,NaN);ok(C.ok);eq(C.z,D.ZMIN);
 C.inv(30,-12,5);const X=C.IX,Y=C.IY;near((X-Y)*5,30,1e-9);near((X+Y)*5*.5,-12,1e-9);
 const s0=C.s0,mx=120,my=200,wx=()=>{C.inv(mx*C.k-C.bw/2,my*C.k-C.bh/2,s0*C.z);return[C.fx+C.IX,C.fy+C.IY]};const a=wx();C.zoomAt(mx,my,1.8);const b=wx();near(b[0],a[0],1e-6);near(b[1],a[1],1e-6);near(C.z,1.8,1e-9);
 C.zoomAt(mx,my,1e3);eq(C.z,D.ZMAX);C.zoomAt(mx,my,1e-3);eq(C.z,D.ZMIN);C.zoomAt(NaN,NaN,NaN);ok(Number.isFinite(C.fx)&&Number.isFinite(C.fy)&&Number.isFinite(C.z));
 C.pan(1e6,-1e6);ok(C.fx>=0&&C.fx<=D.PW&&C.fy>=0&&C.fy<=D.PH,'a telken belül');C.pan(NaN,NaN);ok(Number.isFinite(C.fx))});
t('kamera: gomb (közeli ↔ áttekintés), követés kirakodáskor/rakodáskor/induláskor, a játékos mozgatása után IDLE_S-ig nem követ; mindig van gomb (v7.14)',()=>{
 const g=boot({store:{du_theme:'hd2d'}}),C=g.sb.HCAM,D=g.sb.THEMEDATA.HDEP;C.frame(.016,D,400,500,1,4,0,NaN);ok(C.btn().includes('dpZ'));
 C.toggle();eq(C.uz,D.ZNEAR);for(let i=0;i<300;i++)C.frame(.05,D,400,500,1,4,0,NaN);eq(C.z,D.ZNEAR);C.toggle();for(let i=0;i<300;i++)C.frame(.05,D,400,500,1,4,0,NaN);eq(C.z,D.ZMIN);eq(C.fx,D.FOCUS[0]);eq(C.fy,D.FOCUS[1]);
 C.last=-1e12;for(const ev of[1,2,3]){for(let i=0;i<300;i++)C.frame(.05,D,400,500,1,4,ev,10);eq(C.z,D.ZFOLLOW,'követés '+ev)}
 for(let i=0;i<300;i++)C.frame(.05,D,400,500,1,4,0,NaN);eq(C.z,D.ZMIN,'utána vissza');
 C.pan(5,5);for(let i=0;i<40;i++)C.frame(.05,D,400,500,1,4,1,NaN);ok(C.z<D.ZFOLLOW-.1,'a játékos mozgatása után nem ránt el');
 for(const bad of[NaN,-1,1e9])C.frame(bad,D,400,500,1,4,3,NaN);ok(Number.isFinite(C.z)&&Number.isFinite(C.fx)&&Number.isFinite(C.fy));
 const g2=boot({store:{du_theme:'classic'}});ok(g2.sb.HCAM.btn().includes('dpZ'),'v7.14: a régi klasszikus beállítás mellett is van gomb (mindig Dioráma)')});
t('depó-rajz: kirakodás, rakodás, úton lévő teli/üres vonat, üres és túltelt depó, közeli nézet – minden szinten hibátlan',()=>{
 const sc=[['kirak',(g,S,sb)=>{S.cg={'Rézérc':4e4,'Homok':3e4};S.dp={'Vasérc':2e5};sb.DEP.job=true}],['rakod',(g,S,sb)=>{S.dp={'Kavics':3e5,'Arany':5};sb.HBULK.init=true;sb.HBULK.wf=0}],
  ['úton teli',(g,S)=>{S.dp={'Kavics':1e5};S.tw={t0:Date.now()-1e3,t1:Date.now()+6e4,kg:3e5,cash:1}}],['úton üres',(g,S)=>{S.tw={t0:Date.now()-5e4,t1:Date.now()+1e4,kg:3e5,cash:1}}],
  ['üres',(g,S)=>{S.dp={};S.cg={}}],['túltelt',(g,S)=>{S.dp={'Kavics':1e12,'Ismeretlen':5}}],['közel',(g,S,sb)=>{S.dp={'Gyémánt':50};sb.HCAM.toggle()}]];
 for(const [n,f] of sc)for(const lv of[0,3,6]){const{sb}=paint({du_theme:'hd2d'},lv,f);ok(!sb.HDEP.err,n+' '+lv+': '+sb.HDEP.err);ok(!sb.DG.err,n+' '+sb.DG.err);ok(!sb.HBULK.err,sb.HBULK.err)}});
t('gyors automatikus frissítés: 5 percenként ellenőriz, álló gépnél azonnal átvált; a kiadásban a játékcsomag az APK-fordítás előtt jelenik meg',()=>{
 const n=rd('mobile/shim/native-app.js'),y=rd('.github/workflows/mobile.yml');ok(/const EVERY=5\*60e3/.test(n));ok(/setInterval\(\(\)=>\{if\(!document\.hidden\)autoUpd\(\)\},EVERY\)/.test(n));
 ok(/pending=\{n:best\.n,id:b\.id\};\s*applySafe\(\);/.test(n),'letöltés után biztonságos pillanatban vált');ok(/G\.st==='idle'/.test(n)&&/!\(W\.DEP&&W\.DEP\.job\)/.test(n),'fúrás és kirakodás közben nem');
 const iw=y.indexOf('\n  web:'),ia=y.indexOf('\n  android:');ok(iw>0&&ia>iw,'a web-job az első');const W=y.slice(iw,ia);ok(/web-b\$BUILD_NUMBER\.zip/.test(W)&&/websum-b/.test(W)&&/policy-\$P\.txt/.test(W)&&/action-gh-release/.test(W)&&!/gradlew/.test(W),'Gradle nélkül kiad');
 ok(/needs: web/.test(y.slice(ia)),'az APK utána')});
t('zero-GC: a képkockánkénti rajz és lépés (szalag, halom, rakomány, daru, kamera) nem hoz létre closure-t, tömböt vagy szöveget',()=>{const b=rd('js/hd2dbulk.js'),c=rd('js/hd2dcam.js'),d=rd('js/hd2ddepot.js');
 const body=(s,a,z)=>{const i=s.indexOf(a);ok(i>=0,a);const j=s.indexOf(z,i+a.length);ok(j>i,z);return s.slice(i,j)};
 for(const x of[body(b,' step(dt,home',' // a halomban'),body(b,' belt(c,PJ',' // a halom:'),body(b,' pile(c,PJ',' // a kocsi rakománya'),body(b,' load(c,PJ','\n};'),body(c,' frame(dt,t',"\n};"),body(d,'function craneState(','function worker(')])
  ok(!/=>|\bnew\b|`|\[\s*\]|=\[|\+'|'\+/.test(x),x.slice(0,40));
 ok(/function sm\(u\)\{return u<0\?0/.test(d),'a daru simítófüggvénye modulszintű')});
};
