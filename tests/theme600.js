'use strict';
/* v6.00: választható „Dioráma” (HD-2D) grafikai téma – téma-kapcsoló, paletta, világpuffer, utófeldolgozás (Z47). */
module.exports=({group,t,eq,near,ok,boot})=>{
const vm=require('vm'),fs=require('fs'),rd=f=>fs.readFileSync(__dirname+'/../'+f,'utf8');
const HEX=/^#[0-9a-f]{6}$/i;
group('Z47) v6.00: Dioráma (HD-2D) téma');
t('téma: alapból klasszikus; ismeretlen / sérült tárolt érték is klasszikus; a választás eszköz-szinten megmarad',()=>{
 let g=boot();eq(g.sb.THEME.get(),'classic');ok(!g.sb.THEME.hd());
 g=boot({store:{du_theme:'xyz'}});eq(g.sb.THEME.get(),'classic');
 g=boot({store:{du_theme:'hd2d'}});eq(g.sb.THEME.get(),'hd2d');ok(g.sb.THEME.hd());
 g.sb.THEME.set('classic');eq(g.store.du_theme,'classic');g.sb.THEME.set('bogus');eq(g.sb.THEME.get(),'classic');g.sb.THEME.set('hd2d');eq(g.store.du_theme,'hd2d');
 g.st.quota=true;g.sb.THEME.set('classic');eq(g.sb.THEME.get(),'classic','tele tárhelynél is vált, nem dob hibát')});
t('a téma nem a mentés része: a játékállapot (S) változatlan a váltástól',()=>{const g=boot(),S=g.T.S,j=JSON.stringify(S);g.sb.THEME.set('hd2d');eq(JSON.stringify(S),j);ok(!('theme' in S))});
t('paletta: minden rétegnek van Dioráma-színe (érvényes hex), az égbolt és a háttér színei érvényesek; klasszikusban a katalógus színe',()=>{const g=boot(),D=g.sb.THEMEDATA,LY=g.T.LY;
 eq(D.LY.length,LY.length);for(const c of D.LY)ok(HEX.test(c),c);for(const k of['top','low','grass'])for(const c of D.SKY[k])ok(HEX.test(c),k+' '+c);
 for(const r of D.SKY.BG){ok(HEX.test(r[1])&&HEX.test(r[2])&&r[3]>0&&r[0]>0&&r[0]<1)}
 const T=g.sb.THEME;eq(T.ly(3,'#c46767'),'#c46767');T.set('hd2d');eq(T.ly(3,'#c46767'),D.LY[3]);eq(T.ly(99,'#123456'),'#123456','ismeretlen réteg: tartalék szín')});
t('világpuffer sűrűsége: a korlátok között, a kijelzőnél nem finomabb, nagy kijelzőn korlátos méretű; rossz bemenetre véges',()=>{const g=boot(),T=g.sb.THEME,D=g.sb.THEMEDATA;
 if(g.sb.Gov)g.sb.Gov.setMode('2');const p=T.pd(3,400,800);near(p,Math.min(1/D.PIX_CSS,D.PIX_Q[g.sb.Gov?g.sb.Gov.q:2]),1e-9);ok(p>=D.PIX_MIN_DP&&p<=D.PIX_MAX_DP);
 ok(T.pd(.5,400,800)<=.5+1e-12,'alacsony dpr mellett sem finomabb');const big=T.pd(2,7680,4320);ok(7680*4320*big*big<=D.MAX_BUF_PX*1.0001,'8K kijelzőn is korlátos');
 for(const [d,w,h] of [[0,400,800],[NaN,400,800],[2,0,0],[2,NaN,NaN],[Infinity,1e9,1e9],[-1,-5,7]]){const v=T.pd(d,w,h);ok(isFinite(v)&&v>0,`pd(${d},${w},${h})=${v}`)}});
t('world-puffer: klasszikusban nincs (a valódi vászonra rajzolunk); Dioráma módban puffer, véges sűrűséggel; 0 méretre nincs',()=>{const g=boot(),T=g.sb.THEME;eq(T.wctx(360,420,1),null);T.set('hd2d');ok(T.wctx(360,420,1)!=null);ok(isFinite(T.dpw)&&T.dpw>0);eq(T.wctx(0,420,1),null);eq(T.wctx(NaN,NaN,1),null)});
const run=(store,setup)=>{const g=boot({store});g.engineOn();const S=g.T.S;setup&&setup(g,S);return g};
t('Dioráma módban a képkocka hibátlan: felszín éjjel, fúrás 140 m, forró mélység 800 km, biolumineszcens zóna; a klasszikus is',()=>{
 for(const th of['hd2d','classic'])for(const d of[0,140,500e3,8e5]){const g=run({du_theme:th},(g,S)=>{S.x=0;S.depth=d;S.tn=d?[[0,0,0,d]]:[];S.tr=d?[['D',d]]:[];S.fuel=5e4;S.st=d?'D':'idle'});
  const e=g.frames(40,30);eq(e,[],th+' '+d+' m');if(th==='hd2d'){const H=g.sb.HDFX;ok(H.kind>=0,'részecske-fajta '+d);for(let i=0;i<H.p.length;i++)ok(isFinite(H.p[i]),'véges részecske')}}});
t('részecskék: a készlet előre lefoglalt (nem nő), Nyugodt képnél és gyenge gépen kevesebb; forró mélyben parázs, a 410–660 km-es zónában spóra, felszínen por',()=>{
 const g=run({du_theme:'hd2d'}),H=g.sb.HDFX,D=g.sb.THEMEDATA,len=H.p.length;eq(len,D.PART_N*6);eq(H.n(),D.PART_N);
 g.sb.CALM.set(true);ok(H.n()<D.PART_N);g.sb.CALM.set(false);
 eq(H.env(140,20),0);eq(H.env(800e3,1826),1);eq(H.env(500e3,1500),1,'a forróság erősebb');eq(H.env(500e3,300),2);eq(H.env(NaN,NaN),0);
 const S=g.T.S;S.depth=8e5;S.tn=[[0,0,0,8e5]];S.tr=[['D',8e5]];g.frames(60,30);eq(H.p.length,len,'a készlet mérete változatlan')});
t('téma-váltás menet közben: a gyorsítótárak ürülnek, a következő képkocka hibátlan; a ui.css szabályai csak a Dioráma témára vonatkoznak',()=>{const g=run({});g.frames(5,30);g.sb.THEME.set('hd2d');eq(g.frames(10,30),[]);g.sb.THEME.set('classic');eq(g.frames(10,30),[]);
 const css=rd('ui.css'),i=css.indexOf('v6.00: „Dioráma”');ok(i>0);const blk=css.slice(i).split('\n').filter(l=>/^[^\s/].*\{/.test(l));ok(blk.length>=8);for(const l of blk)ok(/^:root\[data-theme="hd2d"\]/.test(l),l.slice(0,50))});
t('beállítás: kapcsoló a Kijelző és grafika csoportban, magyarul és angolul; fájllisták (index.html sorrend, sw.js)',()=>{const g=boot({menu:true}),raw=vm.runInContext('setBody()',g.sb);ok(raw.includes("THEME.set(this.checked?'hd2d':'classic')"));
 const h=g.sb.MNU.set(raw);ok(h.includes('THEME.set'));ok(/\['thm','q','fps','calm'/.test(rd('js/menu.js')));
 ok(/Diorama graphics \(HD-2D\)/.test(rd('js/theme.js'))&&/Dioráma grafika \(HD-2D\)/.test(rd('js/theme.js')));
 const ix=rd('index.html'),a=ix.indexOf('<script src="data/theme.js">'),b=ix.indexOf('<script src="js/theme.js">'),c=ix.indexOf('<script src="js/hd2dfx.js">');ok(a>0&&a<b&&b<c,'betöltési sorrend');
 const sw=rd('sw.js');for(const f of['data/theme.js','js/theme.js','js/hd2dfx.js'])ok(sw.includes("'"+f+"'"),f)});
t('utófeldolgozás: a fő ciklusban nincs „new”/tömb-literál/closure (zero-GC); a Dioráma ág hibánál visszaáll a valódi vászonra',()=>{const s=rd('js/hd2dfx.js'),i=s.indexOf(' pre('),j=s.indexOf('// meleg halo-folt'),k=s.indexOf(' post('),body=s.slice(i,j)+s.slice(k,s.indexOf('return m}',k));
 ok(!/\bnew\b|=>|\bfunction\b|\[\]|\{\}/.test(body.replace(/\/\*[\s\S]*?\*\//g,'').replace(/\/\/.*$/gm,'')),'allokáció a képkockában');
 ok(/catch\(e\)\{DBG\.err='hd2d: '/.test(rd('index.html')))});

// ---- 2. szakasz: felszín és föld alatti világ
t('felszín: hegy- és fenyőcsempék napszak-fokozatonként gyorsítótárazva (ugyanaz a fokozat = ugyanaz a kép), váltáskor ürül; ismeretlen napszak véges',()=>{const g=boot({store:{du_theme:'hd2d'}}),H=g.sb.HSKY;
 for(const l of g.sb.THEMEDATA.HSKY.L){const a=H.tile(l,.5),b=H.tile(l,.52);ok(a&&a===b,l);ok(a.tw===g.sb.THEMEDATA.HSKY.TW&&a.th>0)}
 ok(H.tile('mt',0)!==H.tile('mt',1),'nappal más, mint éjjel');ok(H.tile('mt',NaN));g.sb.THEME.set('classic');eq(Object.keys(H.tiles).length,0)});
t('felszín: Dioráma ágak a hegyekre (complex.js), napra/holdra, fenyőkre és a téglafalra; klasszikusban a régi rajz',()=>{const ix=rd('index.html');
 ok(/if\(W\.HSKY&&W\.THEME&&THEME\.hd\(\)\)\{[^]*?try\{[^]*?(?:else )?HSKY\.para\(V\)\}finally\{V\.Ys=Ys\}return\}/.test(rd('js/complex.js')));ok(/if\(orb\)HSKY\.orb\(x,0,/.test(ix)&&/if\(orb\)HSKY\.orb\(x,1,/.test(ix));
 ok(/if\(SKY&&window\.HSKY\)\{HSKY\.pine\(x,tx2,Yt,hh,day\);continue\}/.test(ix));ok(/HSKY\.brick\(x,x0,Y0-90\)/.test(ix)&&/else\{x\.fillStyle='#7b6a58'/.test(ix))});
t('föld alatt: minden rétegnek pixeles csempéje van (216 képpont × Q = 320 CSS-képpont), izzás csak az alsó köpenyben és a D″ rétegben',()=>{const g=boot({store:{du_theme:'hd2d'}}),X=g.sb.HTEX,D=g.sb.THEMEDATA.HTEX,P=g.sb.P||null;const ctx=g.cv.getContext();
 for(let i=0;i<g.T.LY.length;i++){const t=X.tile(ctx,i);ok(t&&t.c,'csempe '+i);near(t.dp,D.TP*(D.Q||1)/D.TS,1e-12);eq(t.c.width,D.TP*(D.Q||1));ok(X.tile(ctx,i)===t,'gyorsítótár '+i)}
 for(let i=0;i<g.T.LY.length;i++)eq(!!X.glow(ctx,i),D.GLOW_LY.includes(i),'izzás '+i);eq(X.tile(ctx,99),null)});
t('izzás-sor: legfeljebb 8 hely, nem nő; üres vagy negatív magasság kimarad; a sötétítés-kivágás után kiürül',()=>{const g=boot({store:{du_theme:'hd2d'}}),X=g.sb.HTEX,c=g.cv.getContext();
 for(let i=0;i<20;i++)X.glowFill(c,7,null,0,0,100,50);eq(X.qn,8);eq(X.qL.length,8);X.glowFlush(c,0);eq(X.qd,8);X.glowHole(c,0);eq(X.qn,0);eq(X.qd,0);
 X.glowFill(c,7,null,0,0,100,0);X.glowFill(c,7,null,0,0,100,-5);X.glowFill(c,3,null,0,0,100,50);eq(X.qn,0,'nem izzó réteg / üres terület kimarad');X.glowHole(c,0);for(const p of[0,1e9,NaN])ok(isFinite(X.pulse(p))||isNaN(p))});
t('akna 2,5D fala: rövid vagy hiányzó pontsor nem dob hibát; a Dioráma ág a tunV/tunH-ban és a texP-ben; a puffer neve nem ütközik a rétegciklus wx változójával',()=>{const g=boot({store:{du_theme:'hd2d'}}),X=g.sb.HTEX,c=g.cv.getContext();
 X.wall(c,null,null,'#fff');X.wall(c,[[0,0]],[[1,1]],'#fff');X.wall(c,[[0,0],[0,10],[0,20]],[[40,0],[40,10],[40,20]],'#fff');const ix=rd('index.html');
 eq((ix.match(/HTEX\.wall\(x,/g)||[]).length,2);ok(/function texP\(x,li\)\{if\(window\.HTEX&&window\.THEME&&THEME\.hd\(\)\)/.test(ix));ok(!/[^a-zA-Z_.]wx\?THEME|if\(wx\)|wx&&window/.test(ix),'a régi wx név nem maradt')});
t('Dioráma föld alatt: fúrás 140 m-től a magig hibátlan képkocka, alagút oldalra is (tunH); a forró mélyben kevesebb sötétítés',()=>{
 for(const d of[30,140,3000,25e3,200e3,500e3,8e5,2.8e6,4e6,6e6]){const g=run({du_theme:'hd2d'},(g,S)=>{S.x=0;S.depth=d;S.tn=[[0,0,0,d],[0,d,40,d]];S.tr=[['D',d]];S.fuel=5e4;S.st='D'});eq(g.frames(20,30),[],d+' m')}
 ok(/HOT_LIGHT\*clamp\(\(lerp\(TT,ry\)-600\)\/1200,0,1\)/.test(rd('index.html')))});
t('2. szakasz zero-GC: az akna-fal, az izzás és a parallaxis képkockánként nem hoz létre closure-t vagy szöveget',()=>{const tx=rd('js/hd2dtex.js'),sk=rd('js/hd2dsky.js');
 const body=(s,a,b)=>{const i=s.indexOf(a);return s.slice(i,s.indexOf(b,i+a.length))};
 for(const b of[body(tx,' glowFill(',' qd:0'),body(tx,' glowFlush(',' pulse('),body(tx,' paint(',' /* az akna'),body(tx,' wall(','};\nW.HTEX'),body(sk,' para(V)',' // derengés')])
  ok(!/=>|\bfunction\b|\bnew\b|`|\+'|'\+/.test(b),b.slice(0,40))});
t('3. szakasz – gép: réz-acél adatok érvényesek; a rajzolók hibátlanok jó, rossz és 0-s bemenetre; klasszikusban ki vannak kapcsolva',()=>{
 const g=boot(),H=g.sb.HMACH,D=g.sb.THEMEDATA.HMACH,c=g.cv.getContext();ok(!H.on(),'klasszikusban nincs');g.sb.THEME.set('hd2d');ok(H.on());
 for(const k of['COPPER','WARM','RIM'])ok(HEX.test(D[k]),k);for(const a of[D.COP,D.BRS])for(const x of a)ok(HEX.test(x),x);
 for(const k of['COL_A','OV_A','RIM_A','WIN_A','STEAM_A','CONE0'])ok(D[k]>0&&D[k]<=1,k);ok(D.SURF_SFY>=0&&D.SURF_SFY<.17,'a horizont lejjebb, mint klasszikusban');
 ok(D.STACKS.every(s=>s[2]<s[1]&&s[3]>0),'kémény felfelé nő');ok(D.PIPE[0]<D.PIPE[2]&&D.FLANGE>0&&D.RIVET[2]>0,'véges ciklusok');
 const M={a:20,b:0,c:0,d:20,e:100,f:100};g.sb.TBM.on=()=>true;g.sb.TBM.L=1.6;
 H.props(c);H.grade(c,120,60,M);H.grade(c,0,0,M);H.grade(c,NaN,5,M);H.grade(c,50,50,{a:0,b:0,c:0,d:0,e:0,f:0});
 for(const ts of[0,1e9,NaN,undefined])for(const lit of[true,false])H.post(c,M,ts,lit);g.sb.TBM.on=()=>false;H.props(c);H.post(c,M,0,true)});
t('3. szakasz – bekötés: a körvonal-réteg (OUTL) Dioráma módban hívja; a gép lámpái nem kapnak halót és fényfoltot; a kúp a lámpától távolabb erősödik',()=>{const ix=rd('index.html'),fx=rd('js/hd2dfx.js');
 ok(/const HM=window\.HMACH&&HMACH\.on\(\)\?HMACH:null;if\(HM\)HM\.props\(c\);DOME\(c,m,bx,by\);if\(HM\)HM\.grade\(c,bw,bh,m\);/.test(ix));ok(/if\(HM\)HM\.post\(x,(?:window\.SUSPB\?SUSPB\.mrot\(m\):)?m,HM\.ts,HM\.lit\)\}/.test(ix),'v6.15 A: a fények a bólintott géppel forognak');
 ok(/if\(wbx\)\{HDFX\.lt0=lt0\+1;HDFX\.lt1=LT\.length\}/.test(ix));ok(/if\(wbx&&i>=HDFX\.lt0&&i<HDFX\.lt1\)return;/.test(ix));ok(/if\(HDFX\.lt1>0&&i>=HDFX\.lt0-1&&i<HDFX\.lt1\)continue;/.test(fx),'v6.03: az első fényszóró sem kap halót');ok(/HDFX\.lt0=HDFX\.lt1=0;/.test(fx));
 ok(/<script src="js\/hd2dmach\.js"><\/script>/.test(ix));ok(rd('sw.js').includes("'js/hd2dmach.js'"))});
t('3. szakasz – felszíni kamera: Dioráma módban a gép közelebb a kép közepéhez (több látszik a rétegekből), klasszikusban változatlan',()=>{
 const g=boot(),C=g.sb.CAM,S=g.T.S;g.sb.document.getElementById=()=>({clientHeight:600});S.depth=0;C.z=1;C.hvT=-1e15;const a=C.sfy();ok(a>0);g.sb.THEME.set('hd2d');C.hvT=-1e15;const b=C.sfy();ok(b<a&&b>=0,a+' > '+b);
 S.depth=50;eq(C.sfy(),0,'mélyben nincs eltolás')});
t('3. szakasz – Dioráma képkocka a géppel: felszín éjjel / nappal és fúrás közben hibátlan; utána a lámpa-tartomány kiürül',()=>{
 for(const d of[0,140,8e5]){const g=run({du_theme:'hd2d'},(g,S)=>{S.x=0;S.depth=d;S.tn=d?[[0,0,0,d]]:[];S.tr=d?[['D',d]]:[];S.fuel=5e4;S.st=d?'D':'idle';if(g.sb.Gov)g.sb.Gov.setMode(2)});
  eq(g.frames(30,30),[],d+' m');const H=g.sb.HDFX;eq(H.lt0,0);eq(H.lt1,0)}});
t('3. szakasz zero-GC: a gép kiegészítői, színezése és gőze képkockánként nem hoz létre closure-t, tömböt vagy szöveget',()=>{const s=rd('js/hd2dmach.js');
 const body=(a,b)=>{const i=s.indexOf(a);ok(i>=0,a);return s.slice(i,s.indexOf(b,i+a.length))};
 for(const b of[body(' props(c){',' // a kész gépréteg'),body(' grade(c,bw,bh,m,mask,nor){',' // a körvonal után'),body(' post(x,m,ts,lit){',' };\nW.HMACH')])ok(!/=>|\bfunction\b|\bnew\b|`|\+'|'\+|\[\s*[a-z]+\s*,|=\[/.test(b),b.slice(0,40))});
t('4. szakasz – izometrikus depó: Dioráma módban hibátlan minden szinten, éjjel-nappal, kirakodás és vonat közben; mind a négy kattintható terület megvan',()=>{
 for(const lv of[0,3,6])for(const job of[false,true])for(const tw of[null,'go']){const g=boot({store:{du_theme:'hd2d'}});g.engineOn();const S=g.T.S,sb=g.sb;S.cash=1e12;g.T.tab=3;S.bd={s:lv,b:lv,v:lv,m:lv};S.cg={'Kőszén':900};sb.DEP.job=job;
  if(tw){const n=g.now();S.tw={t0:n-1e3,t1:n+9e3}}g.cv.clientWidth=360;
  sb.$=q=>q==='#dpc'?{clientWidth:360,clientHeight:300,width:0,height:0,getContext:()=>g.cv.getContext()}:sb.document.querySelector(q);
  for(let i=0;i<12;i++)sb.DG.paint(.016);ok(!sb.HDEP.err,sb.HDEP.err);ok(!sb.DG.err,sb.DG.err);const ks=sb.DX.hits.map(h=>h.k).join('');for(const k of'sbv')ok(ks.includes(k),k+' '+ks);
  for(const h of sb.DX.hits)ok(isFinite(h.x)&&isFinite(h.y)&&isFinite(h.w)&&isFinite(h.h),'véges terület '+h.k);ok(sb.DX.hits.length<=8,'előre lefoglalt helyek')}});
t('4. szakasz – klasszikusban a felülnézet rajzol (a Dioráma ág ki van kapcsolva); a depó adatai érvényesek',()=>{const g=boot(),sb=g.sb,D=sb.THEMEDATA.HDEP;ok(!sb.HDEP.on());sb.THEME.set('hd2d');ok(sb.HDEP.on());
 ok(/DT\.paint\(dt\)/.test(String(sb.DG.paint)));for(const k of['DIRT','RAIL','TIE','BALLAST','WIN','WIN_D','NIGHT','BG'])ok(HEX.test(D[k]),k);
 for(const k of['GRASS','CONC','BRICK','ROOF','WOOD','ROOF2','IRON','COP','COP_D','BRS','ORE'])for(const c of D[k])ok(HEX.test(c),k+' '+c);for(const a of D.CC)for(const c of a)ok(HEX.test(c));
 ok(D.PW>0&&D.PH>0&&D.PIX>=1&&D.ZOOM_TALL>=1&&D.ZOOM_WIDE>=1);ok(D.TREES.every(q=>q[0]>=0&&q[0]<=D.PW&&q[1]>=0&&q[1]<=D.PH),'a fák a telken');
 ok(rd('index.html').includes('<script src="js/hd2ddepot.js"></script>')&&rd('sw.js').includes("'js/hd2ddepot.js'"))});
t('4. szakasz zero-GC: a depó mozgó elemei (szalag, vonat, daru, munkások, gőz, fény) képkockánként nem hoznak létre closure-t, tömböt vagy szöveget',()=>{const s=rd('js/hd2ddepot.js');
 const body=(a,b)=>{const i=s.indexOf(a);ok(i>=0,a);return s.slice(i,s.indexOf(b,i+a.length))};
 for(const b of[body('function puff(','function ore('),body('function ore(','function wagon('),body('function wagon(','const LBODY'),body('function loco(','// v6.04: forgó toronydaru'),body('function tower(','function worker('),body('function worker(','// ---- éjjeli fény'),body('function glow(','// ---- jelvények'),body('function P(','// doboz:'),body('function box(','// vízszintes')])
  ok(!/=>|\bnew\b|`|\[\s*[a-z]+\s*,|=\[|\+'|'\+/.test(b),b.slice(0,40))});
};
