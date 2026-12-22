'use strict';
/* v6.02: Dioráma gyorsjavítások – beállítás-felirat, éles pixelek, a vonat a depó telkén, névvel ellátott jelvények (Z48). */
module.exports=({group,t,eq,near,ok,boot})=>{
const vm=require('vm'),fs=require('fs'),rd=f=>fs.readFileSync(__dirname+'/../'+f,'utf8');
group('Z48) v6.02: Dioráma gyorsjavítások');
// a menü kapcsoló-sorát átalakító függvény (js/menu.js conv) önmagában
let conv=null;
try{const s=rd('js/menu.js'),E='return`<div class="mrw col">${h}</div>`};',i=s.indexOf('const conv=h=>'),j=s.indexOf(E,i);if(i>0&&j>i)conv=vm.runInNewContext(s.slice(i,j+E.length)+';conv',{})}catch(e){conv=null}
const row=txt=>{ok(conv,'a menü conv függvénye kiolvasható');const h=conv('<label><input type="checkbox"> 🎨 '+txt+'</label>'),b=/<b>([^<]*)<\/b>/.exec(h),m=/<small>([^<]*)<\/small>/.exec(h);return[b&&b[1],m&&m[1]]};
t('beállítás-felirat: „Cím (rövidítés): leírás” – a zárójeles rész a címben marad, a leírás ép (nincs csonka zárójel)',()=>{
 eq(row('Dioráma grafika (HD-2D): pixeles világ, térbeli fények'),['Dioráma grafika (HD-2D)','pixeles világ, térbeli fények']);
 eq(row('Diorama graphics (HD-2D): pixel world'),['Diorama graphics (HD-2D)','pixel world'])});
t('beállítás-felirat: a régi formák változatlanok („Cím: leírás”, „Cím (leírás)”, „Cím – leírás”, csak cím)',()=>{
 eq(row('Nyugodt kép: villogó effektek kikapcsolása'),['Nyugodt kép','villogó effektek kikapcsolása']);
 eq(row('Közeli nézet a fúrófejről (kisablak fúrás közben)'),['Közeli nézet a fúrófejről','kisablak fúrás közben']);
 eq(row('Élethű effektek – vignetta'),['Élethű effektek','vignetta']);eq(row('FPS-kijelző'),['FPS-kijelző',null]);
 ok(rd('js/theme.js').includes('setHTML(){return\'\'}'),'v7.14: a téma-sor megszűnt (csak Dioráma)')});
t('éles pixelek: Dioráma módban a játékvászon nem mosódik el (pixelated), a klasszikus téma vászna érintetlen',()=>{const css=require('./css').legacy();
 ok(/:root\[data-theme="hd2d"\] #cv\{[^}]*image-rendering:pixelated/.test(css));ok(!/^#cv\{[^}]*image-rendering/m.test(css),'klasszikus #cv változatlan')});
// a depó rajza egy kitalált vászonnal; a puffer és a vászon mérete visszaolvasható
const paint=(store,dpr,cw,ch,lv)=>{const g=boot({store});g.engineOn();const S=g.T.S,sb=g.sb;S.cash=1e12;g.T.tab=3;S.bd={s:lv,b:lv,v:lv,m:lv};sb.devicePixelRatio=dpr;
 const cv=sb.document.querySelector('#dpc');cv.clientWidth=cw;cv.clientHeight=ch;cv.width=0;cv.height=0;
 for(let i=0;i<6;i++)sb.DG.paint(.016);return{g,sb,cv}};
t('depó: a vászon a kijelző valódi sűrűségén (felső korláttal), a pixel-puffer egész számú nagyítással fedi le – minden képpont egyforma',()=>{
 for(const [dpr,w,h] of[[1,360,300],[2.625,412,520],[3,390,600],[1.5,1366,360],[9,360,300],[0,360,300],[NaN,360,300]]){const{sb,cv}=paint({du_theme:'hd2d'},dpr,w,h,3),D=sb.THEMEDATA.HDEP;
  ok(!sb.HDEP.err,sb.HDEP.err);const d=Math.min(D.DPR_MAX,Math.max(1,+dpr||1));eq(cv.width,w*d|0,'vászon '+dpr);const B=sb.HDEP.buf,n=Math.max(1,Math.round(d*D.PIX));
  ok(B.width*n>=cv.width&&(B.width-1)*n<cv.width,'egész nagyítás '+dpr+' '+B.width+'×'+n);ok(B.height*n>=cv.height&&(B.height-1)*n<cv.height)}});
t('depó: a teljes szerelvény (mozdony + legfeljebb 5 kocsi) itthon a telken áll, minden szinten; a jelvények a vásznon belül vannak',()=>{
 for(const lv of[0,2,4,6]){const{sb}=paint({du_theme:'hd2d'},2,360,300,lv),D=sb.THEMEDATA.HDEP,N=Math.min(5,3+lv),WL=Math.min(D.WAG_L,(D.PH-D.HOME_Y-D.LOCO_L-.5)/N);
  ok(D.HOME_Y>=0&&D.HOME_Y+D.LOCO_L+N*WL<=D.PH,'a szerelvény a telken '+lv);ok(WL>=4,'a kocsi nem zsugorodik el '+lv);
  const hs=sb.DX.hits;ok(hs.length>0);for(const h of hs)if(h.z===2)ok(h.x>=-1&&h.x+h.w<=360+1,'jelvény a vásznon '+h.k+' '+h.x)}});
t('depó-jelvény: az épület nevével és szintjével; nyelvváltáskor újraíródik, de képkockánként nem készül új szöveg',()=>{const s=rd('js/hd2ddepot.js');
 ok(/BT\[k\]=nm\+' · '\+l/.test(s));ok(/if\(BL\[k\]!==l\|\|BN\[k\]!==nm\)/.test(s),'csak változáskor');
 for(const [hu,en] of[['Raktár','Yard'],['Szalag','Belt'],['Vagonok','Wagons'],['Mozdony','Loco']])ok(s.includes(`L('${hu}','${en}')`),hu)});
t('B) depó éjjel-nappal: holdfényes szorzó-szín, meleg nappali tónus, lámpa-fényfolt és ablakfény – érvényes, korlátos értékek',()=>{const g=boot(),D=g.sb.THEMEDATA.HDEP,HEX=/^#[0-9a-f]{6}$/i;
 ok(HEX.test(D.NIGHT_MUL)&&HEX.test(D.DAY)&&HEX.test(D.NIGHT));for(const k of['NIGHT_A','DAY_A','POOL_A','WGLOW_A'])ok(D[k]>=0&&D[k]<=1,k);ok(D.POOL_R>0&&D.POOL_R<20&&D.WGLOW_R>0&&D.WGLOW_R<5)});
t('B) depó: a világító ablakok listája előre lefoglalt (Float32Array), betelve sem nő; a rögzítés képkockánként nem foglal',()=>{const s=rd('js/hd2ddepot.js');
 ok(/const EMX=\d+,EM=new Float32Array\(EMX\*4\)/.test(s));const i=s.indexOf('function rec('),b=s.slice(i,s.indexOf('\n',i));ok(/if\(emN>=EMX\)return/.test(b));ok(!/=>|\bnew\b|\[\s*\]|`/.test(b),b);
 ok(/emN=0;staticLayer\(g,t,ls,lb,lit\);emS=emN/.test(s),'a statikus réteg ablakai újraépítéskor');ok(/emN=emS;const c=B\.getContext/.test(s),'képkockánként a mozgó elemek ablakai újrakezdődnek')});
t('B) depó: Dioráma módban éjjel és nappal is hibátlan a rajz (minden szinten)',()=>{for(const lv of[0,3,6]){const{sb}=paint({du_theme:'hd2d'},2.625,412,520,lv);ok(!sb.HDEP.err,sb.HDEP.err);ok(!sb.DG.err,sb.DG.err)}});
t('B) felszíni fények: Dioráma módban a felszín közelében csak az előre néző kúp vág a sötétbe és világít, a gép lámpái gyengébben oszlatják az éjszakát; a klasszikus ág változatlan',()=>{const h=rd('index.html'),D=boot().sb.THEMEDATA.HMACH;
 ok(D.SURF_D>0&&D.SURF_D<=100&&D.CONE_FWD>0&&D.CONE_FWD<1&&D.CONE_DAY>=0&&D.CONE_DAY<=1&&D.HOLE_A>0&&D.HOLE_A<=1);
 ok(/if\(sf&&c\.dx\*hx\+c\.dy\*hy<HM\.CONE_FWD\)continue;cone\(c,d2,'rgba\(0,0,0,\.95\)'\)/.test(h),'sötétség-lyuk');ok(/if\(sf&&c\.dx\*hx\+c\.dy\*hy<HM\.CONE_FWD\)continue;cone\(c,x,HM\.CONE\)/.test(h),'fénykúp');
 ok(/else CN\.forEach\(c=>cone\(c,x,'rgba\(255,230,160,\.22\)'\)\)/.test(h),'klasszikus kúp változatlan');ok(/const HM=wbx&&window\.THEMEDATA\?THEMEDATA\.HMACH:null,sf=HM&&/.test(h),'klasszikusban nincs szűrés')});
t('B) felszíni fények: a Dioráma képkocka hibátlan felszínen éjjel és 140 m mélyen (a szűrt kúpok és a gyengített lámpák mellett)',()=>{for(const d of[0,140]){const g=boot({store:{du_theme:'hd2d'}});g.engineOn();const S=g.T.S;S.x=0;S.depth=d;S.tn=d?[[0,0,0,d]]:[];S.tr=d?[['D',d]]:[];S.fuel=5e4;S.st=d?'D':'idle';eq(g.frames(30,30),[],'mélység '+d)}});
};
