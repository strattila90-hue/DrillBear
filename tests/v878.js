'use strict';
/* v8.78 – „Telepítés appként” gomb a webes főmenüben (ui/screens/install.js, core/game/install.js) és a WOB-sor két rögzített sora a telefonos pulton (ui/screens/compact.css). */
const fs=require('fs'),path=require('path'),ROOT=path.join(__dirname,'..'),rd=f=>fs.readFileSync(path.join(ROOT,f),'utf8');
module.exports=({group,t,eq,ok,near,boot})=>{
group('v8.78) telepítő gomb, WOB-sor');
const G=boot().sb,C=G.INSTC,AND='Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 Chrome/130.0.0.0 Mobile Safari/537.36',IOS='Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 Version/17.5 Mobile/15E148 Safari/604.1',MAC='Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/17.5 Safari/605.1.15',WIN='Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/130.0.0.0 Safari/537.36';

t('szabály: Androidon az APK, iPhone-on és iPaden a kezdőképernyő, számítógépen csak a böngésző telepítője',()=>{
 eq(C.way({ua:AND,tp:5}),'apk');eq(C.way({ua:AND,tp:5,ask:true}),'apk');eq(C.way({ua:IOS,tp:5}),'ios');eq(C.way({ua:MAC,pf:'MacIntel',tp:5}),'ios','iPad');
 eq(C.way({ua:WIN,tp:0}),'');eq(C.way({ua:WIN,tp:10,ask:true}),'ask');eq(C.way({ua:MAC,pf:'MacIntel',tp:0}),'');eq(C.way({ua:MAC,pf:'MacIntel',tp:0,ask:true}),'ask');
 eq(C.way({ua:'Mozilla/5.0 (X11; Linux x86_64) Chrome/130.0.0.0',tp:5,tel:true}),'apk','telefon „Asztali webhely” módban');eq(C.way({ua:'Mozilla/5.0 (Windows Phone 10.0; Android 6.0.1)',tp:5}),'')});

t('szabály: az appban, a bolti, asztali, teljes csomagban és a próbaverzióban nincs gomb; hiányzó adatnál sem dob hibát',()=>{
 for(const ua of[AND,IOS,WIN])for(const k of['app','pack','demo'])eq(C.way({ua,tp:5,ask:true,[k]:true}),'',k);for(const o of[undefined,null,{},{ua:null},{ua:5,tp:NaN}])eq(C.way(o),'')});

const on=(ua,o={})=>{const g=boot(o),n=g.sb.navigator;n.userAgent=ua;n.maxTouchPoints=5;return g};
t('főmenü: Androidon egy gomb a logó alatt; az ablakban az APK linkje, három lépés, mentésnél az exportálás is',()=>{const g=on(AND),W=g.sb;eq(W.INST.way(),'apk');const h=W.MM2.html();eq(h.split('class="du-btn du-btn--primary inT').length-1,1);ok(h.indexOf('m3plq')<h.indexOf(' inT ')&&h.indexOf(' inT ')<h.indexOf('m3f"'),'a felirat és a gép között');
 g.T.S.max=0;let b=W.INST.html();ok(b.includes('href="'+W.INSTD.APK+'"')&&/target="_blank" rel="noopener"/.test(b));eq(b.split('<li>').length-1,3);ok(!/expSave/.test(b),'mentés nélkül nincs mit exportálni');g.T.S.max=10;ok(/expSave\(\)/.test(W.INST.html()));
 ok(/^https:\/\/github\.com\/strattila90-hue\/DrillBear\/releases\/latest\/download\/DrillBear\.apk$/.test(W.INSTD.APK))});
t('iPhone: a lépések APK-link nélkül; az appban, a bolti csomagban és a próbaverzióban üres',()=>{const W=on(IOS).sb,b=W.INST.html();ok(!/\.apk/.test(b)&&/Safari/.test(b)&&/\{i:share\}/.test(b));eq(b.split('<li>').length-1,3);
 W.NAT.app=true;eq(W.INST.btn(),'');W.NAT.app=false;ok(W.INST.btn());W.PLAYBUILD=1;eq(W.INST.btn(),'');ok(!/ inT /.test(W.MM2.html()));W.PLAYBUILD=0;W.FULLBUILD=1;eq(W.INST.btn(),'');eq(on(AND,{demo:1}).sb.INST.btn(),'')});
t('számítógép: a gomb csak a böngésző jelzése után van, egyszer kérdez, hibánál sem dob',()=>{const g=on(WIN),W=g.sb,ev=s=>require('vm').runInContext(s,W);eq(W.INST.way(),'');ev('__n=0;ip={prompt(){__n++;return Promise.reject(new Error("nem"))}}');eq(W.INST.way(),'ask');W.INST.go();eq(ev('__n'),1);eq(W.INST.way(),'');W.INST.sync();
 const s=rd('ui/screens/install.js');ok(/'beforeinstallprompt','appinstalled'/.test(s)&&/MM2\.bg\.key=''/.test(s))});
t('az ablak nyitása: MM2.open("inst"); a Vissza gomb a többi főmenü-ablakkal együtt zárja',()=>{ok(/k==='inst'&&W\.INST\?modal\(INST\.title\(\)/.test(rd('js/mm2.js')));ok(/MM2&&MM2\.cur\)\{MM2\.close\(\)/.test(rd('js/backnav.js')))});
t('minden nyelven lefordul a gomb és az ablak szövege (a MB-os sablon is)',()=>{const X=['Install as an app','Download the app (about 42 MB).','Open this page in Safari.','Tap the Share button: {i:share}','Choose Add to Home Screen, then Add.','Download APK'];for(const k of['de','sk','cs','uk','ar','zh','ja','hi','es','ru']){const tr=boot({store:{du_lang:k}}).sb.I18N.tr;for(const x of X)ok(tr(x)!==x,k+': '+x);ok(tr(X[1]).includes('42'),k)}});

t('WOB: a legnagyobb terhelés is legfeljebb négyjegyű kN; a pulton két rögzített sor, tördelés nélkül, mindkét módban',()=>{const g=boot(),W=g.sb,S=g.T.S,ev=s=>require('vm').runInContext(s,W);for(const k in S.u)S.u[k]=ev('U')[k]?ev('U')[k][1].length-1:S.u[k];
 const kn=W.PHYSDATA.WOB_THRUST_FRAC*W.FOLD.outer(ev('massIn()')+ev('cap()')+ev('tank()'))*W.PHYSDATA.G/1e3;ok(kn>1000&&kn<9999.5,String(kn));
 const c=rd('ui/screens/compact.css').replace(/\/\*[\s\S]*?\*\//g,'');ok(/\.c-drl>\.dWb\{[^}]*display:grid!important;[^}]*grid-template-rows:15px 15px!important/.test(c));ok(/\.dWb>\.dWbK\{grid-area:1\/1\/2\/3!important/.test(c));ok(/\.dWb>#dWbM\{grid-area:2\/1!important/.test(c));ok(/\.dWb>\.dWbG,[^{]*\.dWb>input\{grid-area:2\/2!important/.test(c))});

t('lista: az új fájlok betöltődnek és a gyorsítótárba kerülnek; VER 8.78, drillup-v414',()=>{const h=rd('index.html'),w=rd('sw.js');for(const f of['data/install.js','core/game/install.js','ui/screens/install.js','ui/screens/install.css']){ok(h.includes('"'+f+'"'),f);ok(w.includes("'"+f+"'"),f)}ok(h.indexOf('data/install.js')<h.indexOf('core/game/install.js')&&h.indexOf('core/game/install.js')<h.indexOf('ui/screens/install.js'));ok(/VER='8\.78'/.test(h));ok(w.includes("V='drillup-v414'"))});
};
