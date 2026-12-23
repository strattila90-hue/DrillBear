'use strict';
/* Újradizájn F2 (2. rész): az emojik kivezetése. A felület forrásában nincs emoji / piktogram-karakter; helyettük
   {i:név} jelölő áll, amit a felület SVG-ikonná, a vászon rajzolt ikonná, a sima szöveges kimenet címkévé alakít. */
module.exports=({group,t,eq,ok,boot})=>{
const fs=require('fs'),path=require('path'),vm=require('vm'),ROOT=path.join(__dirname,'..'),rd=f=>fs.readFileSync(path.join(ROOT,f),'utf8');
const ls=d=>fs.readdirSync(path.join(ROOT,d)).filter(f=>/\.(js|css)$/.test(f)).map(f=>d+'/'+f);
const walk=d=>fs.readdirSync(path.join(ROOT,d),{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(d+'/'+e.name):/\.js$/.test(e.name)?[d+'/'+e.name]:[]);
// a felület forrása: oldalak, stíluslapok, szkriptek, adatok, fizikai mag, a mobil héj kiegészítője
const UI=()=>['index.html','lang/en.js','privacy.html','mobile/shim/native-app.js'].concat(ls('ui'),ls('ui/theme'),ls('ui/components'),ls('ui/screens'),ls('lang'),ls('js'),ls('data'),walk('core'));
// emoji és piktogram: a teljes Emoji-blokk, Misc Symbols / Dingbats, nyilak, műszaki jelek, geometriai formák (▲▼▶■●…)
const EMOJI=/[\u{1F000}-\u{1FAFF}\u2600-\u27BF\u27F0-\u27FF\u2B00-\u2BFF\u2300-\u23FF\u2190-\u21FF\u25A0-\u25FF\u2122\u2139\uFE0F]/gu;
// az egyetlen kivétel: a régi mentések emojijait ikonná fordító táblázat (ICONDATA.EMO) kulcsai
const noEMO=(f,s)=>f==='data/icons.js'?s.replace(/const EMO=\{[\s\S]*?\};/,''):s;
group('Z80) Újradizájn F2: emoji-mentes felület – jelölők, egy központi megjelenítő');
t('bizonyítás: a felület forrásában (index.html, privacy.html, ui/, lang/, js/, data/, core/, mobil héj) 0 emoji / piktogram; kivétel csak az ICONDATA.EMO kulcsai',()=>{
 const files=UI();ok(files.length>150,'fájlok: '+files.length);const hit=[];
 for(const f of files){const s=noEMO(f,rd(f)).replace(/\u2122/g,'');/* a ™ jogi jelölés, nem piktogram */const m=s.match(EMOJI);if(m)hit.push(f+': '+[...new Set(m)].join(''))}
 eq(hit,[],'emoji maradt');const e=rd('data/icons.js').match(/const EMO=\{[\s\S]*?\};/);ok(e&&(e[0].match(EMOJI)||[]).length>=160,'az EMO-táblázat megvan (régi mentések)')});
t('minden {i:név} jelölő létező ikonra mutat (szövegben és fordítási mintában is); a jelölők száma a csere nagyságrendjét mutatja',()=>{const D=boot().sb.ICONDATA.I;let n=0;const bad=[];
 for(const f of UI()){const s=rd(f);for(const m of s.matchAll(/\\?\{i:([A-Za-z0-9]*)\\?\}/g)){n++;if(!D[m[1]])bad.push(f+': '+m[0])}}
 eq(bad,[]);ok(n>1400,'jelölők: '+n)});
t('I18N.plain: a sima szöveges kimenetben címke (OK, X, !, ->) vagy semmi; I18N.legacy: a régi mentett emoji jelölővé válik',()=>{const I=boot().sb.I18N;
 eq(I.plain('{i:check} Másolva'),'OK Másolva');eq(I.plain('{i:warn} hiba'),'! hiba');eq(I.plain('{i:fuel} Tankolás'),'Tankolás');eq(I.plain('a {i:arr} b'),'a -> b');eq(I.plain('nincs jelölő'),'nincs jelölő');eq(I.plain(5),5);
 const E=boot().sb.ICONDATA.EMO,k=Object.keys(E).find(x=>E[x]==='nut');eq(I.legacy('12:00 '+k+' Fúrófej cserélve'),'12:00 {i:nut} Fúrófej cserélve');eq(I.legacy(k+'\uFE0F x'),'{i:nut} x');eq(I.legacy('sima'),'sima')});
t('angolul: a jelölős szöveg a szótárból fordul (pontos kulcs, mintás és jelölő nélküli változat is); a jelölő megmarad',()=>{const I=boot({store:{du_lang:'en'}}).sb.I18N;
 eq(I.tr('{i:down} LE · fúrás'),'{i:down} DOWN · drilling');eq(I.tr('{i:up} FEL'),'{i:up} UP');ok(/^\{i:volcano\} Volcan/.test(I.tr('{i:volcano} Vulkánok')),I.tr('{i:volcano} Vulkánok'));
 ok(/Volcan/.test(I.tr('Vulkánok')),'jelölő nélkül is');ok(/^\{i:pick\} Ore vein/.test(I.tr('{i:pick} Érctelér: Arany – extra hozam ×2,5')));
 // F0-ban talált hiány: a Beállítások „Közeli kamera fúráskor” sora angolul
 ok(!/Közeli/.test(I.tr('{i:camera} Közeli kamera fúráskor')),I.tr('{i:camera} Közeli kamera fúráskor'))});
// a vászon-réteg önállóan: egy kis környezetben a js/i18n.js a CanvasRenderingContext2D prototípusát bővíti
function canvasEnv(lang){const calls=[];let mt=0;
 function C(){this.font='bold 20px X';this.textAlign='left';this.textBaseline='alphabetic';this.fillStyle='#abc';this.strokeStyle='#000'}
 C.prototype.fillText=function(s,x,y){calls.push(['t',s,Math.round(x),this.textAlign])};C.prototype.strokeText=function(s){calls.push(['st',s])};
 C.prototype.measureText=function(s){mt++;return{width:s.length*10,actualBoundingBoxAscent:15,actualBoundingBoxDescent:5,fontBoundingBoxAscent:16,fontBoundingBoxDescent:6}};
 C.prototype.save=C.prototype.restore=C.prototype.translate=C.prototype.scale=function(){};
 const W={CanvasRenderingContext2D:C,localStorage:{getItem:()=>lang,setItem(){}},ICN:{draw:(x,n,px,py,sz,col)=>{calls.push(['i',n,Math.round(px),Math.round(sz),col]);return true}}};
 W.window=W;vm.createContext(W);vm.runInContext(rd('js/i18n.js'),W);return{W,C,calls,mt:()=>mt}}
t('vászon: a jelölő helyén rajzolt ikon (betűmérethez és kitöltőszínhez igazodva), igazítás a teljes szélességre; a darabolás és a mérés gyorsítótárból',()=>{
 const {C,calls,mt}=canvasEnv('hu'),x=new C();x.fillText('{i:warn} AB',100,50);
 eq(calls[0][0],'i');eq(calls[0][1],'warn');eq(calls[0][4],'#abc');ok(calls[0][3]>=17&&calls[0][3]<=19,'ikonméret ~ betűméret');eq(calls[1],['t',' AB',122,'left']);eq(x.textAlign,'left');
 const m0=mt();calls.length=0;x.textAlign='center';x.fillText('{i:warn} AB',100,50);eq(mt(),m0,'második rajzolás: nincs újramérés');const w=x.measureText('{i:warn} AB').width;
 near2(calls[0][2],Math.round(100-w/2)+2);eq(x.textAlign,'center','az igazítás visszaáll');
 calls.length=0;x.fillText('sima szöveg',1,2);eq(calls,[['t','sima szöveg',1,'center']]);
 calls.length=0;x.strokeText('{i:warn} AB',0,0);ok(calls.every(c=>c[0]==='st'),'körvonalnál ikon nincs (a kitöltés rajzolja)')});
function near2(a,b){ok(Math.abs(a-b)<=1,a+' ≈ '+b)}
t('vászon angolul: előbb fordít, aztán rajzol; a rajzolási ág zero-GC (gyorsítótárazott darabok, Float32Array szélességek)',()=>{
 const {C,calls,W}=canvasEnv('en');W.I18N_DICT={'{i:compass} VEZÉRLŐHÍD':'{i:compass} BRIDGE'};const x=new C();x.fillText('{i:compass} VEZÉRLŐHÍD',0,0);
 eq(calls.map(c=>c[1]),['compass',' BRIDGE']);const src=rd('js/i18n.js'),f=src.slice(src.indexOf('function tokDraw'),src.indexOf('\ntry{const P=W.CanvasRenderingContext2D'));
 ok(f.length>200);const body=f.slice(f.indexOf('if(o===null)'));ok(!/\bnew\b|=>|\[\]|\{\}|`/.test(body),'a rajzolási ágban nincs foglalás');ok(/new Float32Array/.test(src))});
t('DOM-réteg: szinkron megfigyelő (a festés előtt), jelölő → SVG; option / textarea / title alatt szöveges címke; attribútumban címke; régi emoji ikonná',()=>{const s=rd('js/i18n.js');
 ok(/new MutationObserver\(ms=>\{for\(const m of ms\)/.test(s)&&!/requestAnimationFrame/.test(s),'nincs rAF-késleltetés');ok(/PLAINP=new Set\(\['OPTION','TEXTAREA','TITLE'/.test(s));
 ok(/t=plain\(t\);if\(t!==v\)n\.setAttribute/.test(s));ok(/I\.legacy\(v\)/.test(s));ok(/document\.title=plain\(/.test(s))});
t('sima szöveges kimenet: a debug-panel hibasora és a vágólapra másolt diagnosztika jelölő nélküli; a fúróállomás nem írja újra változatlan tartalmát',()=>{
 ok(/'\\n! '\+String\(D\.err\)/.test(rd('js/perf.js')),'debug-panel hibasora: ! jel');const d=rd('js/diag.js'),tx=d.slice(d.indexOf('text(r,lang)'),d.indexOf('text(r,lang)')+3000);ok(tx.length>100&&!/\{i:/.test(tx),'DIAG.text');
 ok(/function setHTML\(el,h\)\{if\(el&&el\._h!==h\)\{el\._h=h;el\.innerHTML=h\}\}/.test(rd('js/rig.js')))});
t('CSS: a joystick lakat-jele és az elforgatási kérés emoji nélkül (maszkolt SVG-ikon / szöveg)',()=>{const c=require('./css').legacy();ok(/\.joy \.jLk::before\{content:'';[^}]*mask:url\("data:image\/svg\+xml/.test(c));ok(/content:"Fordítsd álló helyzetbe/.test(c));
 // JS-be ágyazott stíluslapban sem marad jelölő a content: mezőben (azt a böngésző nem alakítja ikonná)
 const bad=UI().filter(f=>/content:[^;}]{0,16}\{i:/.test(rd(f)));eq(bad,[]);ok(/\.wsx>summary::after\{content:'';[^}]*mask:var\(--mask-caret\)/.test(rd('ui/screens/workshop.css')));ok(/--mask-caret:url\("data:image\/svg\+xml/.test(rd('ui/tokens.css')),'F3: a nyíl-maszk a tokenekben')});
};
