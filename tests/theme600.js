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
 const p=T.pd(3,400,800);near(p,1/D.PIX_CSS,1e-9);ok(p>=D.PIX_MIN_DP&&p<=D.PIX_MAX_DP);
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
};
