'use strict';
/* v7.28 – kezdő játékosok és kezelőfelület (tulajdonos): frissített tutorial kiemeléssel, tele raktérnél villogó Depó / HAZA gomb,
   kitöltő ikonok és feliratok az alsó gombsoron, egységes piros bezárás-gombok a jobb felső sarokban. */
module.exports=({group,t,eq,near,ok,boot})=>{
const R_=__dirname+'/../',rd=f=>require('fs').readFileSync(R_+f,'utf8');
group('Z146) v7.28 – tutorial, tele raktér jelzése, alsó gombsor, bezárás-gombok');
t('tutorial: 9 lépés HU és EN, a mai játékmenet (Auto fúrás, fék, raktér és HAZA, Depó, Műhely, csuklós kanyar, kazán); kiemelés, kihagyáskor nincs kiemelés',()=>{
 const g=boot({menu:true}),T=g.sb.TUT;eq(T.steps,9);const src=rd('js/tutorial.js');
 for(const w of['AUTO','FÉK','HAZA','Depó','Műhely','csuklós','Kazán','dörzspajzs'])ok(src.includes(w),'HU: '+w);
 for(const w of['AUTO','BRAKE','HOME','Depot','Workshop','articulated','Boiler','friction shield'])ok(src.includes(w),'EN: '+w);
 ok(!/csúszkával állítod a fúró fordulatát/.test(src),'nincs elavult csúszka-szöveg');ok(/#homeBig/.test(src)&&/#joy/.test(src)&&/nth-child\(4\)/.test(src),'kiemelt gombok');
 ok(typeof T.hi==='function');T.hi('');T.skip();ok(!T.on);ok(/\.tutHi\{outline:3px solid var\(--accent-hi\)/.test(rd('ui/screens.css')))});
t('tele raktér: HUDDATA küszöb; a Depó gomb villog, a föld alatt a HAZA is („tele a raktér” HU/EN); „kevesebb mozgás” mellett állandó keret',()=>{
 const g=boot(),H=g.sb.HUDDATA,D=g.sb.DESK,S=g.T.S;ok(Object.isFrozen(H));eq(H.FULL_K,.98);eq(H.NAV_DEPOT_I,3);ok(typeof D.full==='function'&&typeof D.flash==='function');
 S.cg={};eq(D.full(),false,'üres raktér');const c=require('vm').runInContext('cap()',g.sb);S.cg={granite:c};eq(D.full(),true,'tele');S.cg={granite:c*.5};eq(D.full(),false);S.cg={granite:NaN};eq(D.full(),false,'NaN nem tele');
 const ds=rd('js/desk.js');ok(/nvFull/.test(ds)&&/hFull/.test(ds)&&/tele a raktér/.test(ds));ok(/"tele a raktér":"hold full"/.test(rd('lang/en.js')));
 const css=rd('ui/screens.css');ok(/#nv \.du-btn--nav\.nvFull\{[^}]*animation:duFull/.test(css)&&/#homeBig\.hFull\{animation:duFull/.test(css));ok(/@media \(prefers-reduced-motion:reduce\)\{#nv \.du-btn--nav\.nvFull,#homeBig\.hFull\{animation:none/.test(css));
 ok(/if\(window\.DESK&&DESK\.flash\)DESK\.flash\(\)/.test(rd('index.html')),'a gombsor újrarajzolása után is');
 const ix=rd('index.html'),sw=rd('sw.js');ok(ix.includes('<script src="data/hud.js"></script><script src="js/tutorial.js"></script>'));ok(sw.includes("'data/hud.js'"))});
t('alsó gombsor: minden lapon ikon + felirat, a gombot kitöltve (28 px ikon, a szélességhez igazodó felirat, 56 px magas)',()=>{
 const css=rd('ui/screens.css');ok(/#nv \.du-btn--nav\{min-height:56px/.test(css));ok(/#nv \.du-btn--nav \.ni svg\{width:28px;height:28px\}/.test(css));ok(/#nv \.du-btn--nav \.nl\{display:block;width:100%;font-size:clamp\(10px,3\.2vw,14px\)/.test(css))});
t('bezárás-gombok: közös szabály a jobb felső sarokba, középre igazított X, lekerekített piros kitöltött négyzet; hex nélkül (tokenek)',()=>{
 const css=rd('ui/screens.css'),X='.m3x,.srx,.upX,.rgX,.bbX,.aX,.kncX,.shX,.xb';ok(css.includes(X+'{margin-left:auto;flex:0 0 auto;align-self:flex-start;padding:0;display:inline-flex;align-items:center;justify-content:center}'));
 ok(css.includes(X+'{width:44px;height:44px')&&/background:linear-gradient\(180deg,var\(--c-redcopper-600\),var\(--c-redcopper-800\)\);color:var\(--c-parchment-100\)/.test(css));ok(/\.m3mh h2\{flex:1 1 auto;min-width:0\}/.test(css));
 const tail=css.slice(css.indexOf('v7.28'));ok(!/#[0-9a-fA-F]{3,6}\b/.test(tail),'nincs hex literál az új szabályokban')});
t('verzió: VER 7.29, drillup-v384',()=>{ok(/VER='8\.48'/.test(rd('index.html')));ok(rd('sw.js').includes("V='drillup-v384'"))});
};
