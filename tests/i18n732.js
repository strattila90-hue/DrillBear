/* v7.32: nyelvcsomagok, nyelvválasztó, szétválasztott felület */
'use strict';
module.exports=({group,t,eq,ok,boot})=>{
const fs=require('fs'),path=require('path'),vm=require('vm'),ROOT=path.join(__dirname,'..'),rd=f=>fs.readFileSync(path.join(ROOT,f),'utf8'),ex=f=>fs.existsSync(path.join(ROOT,f));
const sbx=files=>{const w={};w.window=w;vm.createContext(w);for(const f of files)vm.runInContext(rd(f),w);return w};
const LD=sbx(['data/langs.js']).LANGDATA,TR=LD.LIST.map(l=>l.k).filter(k=>k!=='hu'&&k!=='en'),PK={},UN={};for(const k of TR){const w=sbx(['lang/'+k+'.js']);PK[k]=w.I18N_PACK;UN[k]=w.I18N_UNITS}
const ph=s=>(s.match(/\{(?:\d|i:\w+)\}/g)||[]).sort().join(' ');
group('Z150) v7.32: nyelvcsomagok, nyelvválasztó, szétválasztott felület');

t('12 nyelv: saját név, számformátum, zászló nélkül; a választott nyelv fájlja létezik',()=>{eq(LD.LIST.map(l=>l.k).sort(),['ar','cs','de','en','es','hi','hu','ja','ru','sk','uk','zh']);
 for(const l of LD.LIST){ok(l.n&&l.loc&&l.th&&l.dc&&!l.flag,l.k);ok(l.k==='hu'||ex('lang/'+l.k+'.js'),l.k)}});

t('minden nyelvben minden szöveg megvan, üres fordítás nincs',()=>{const all=new Set();for(const k of TR)for(const x in PK[k])all.add(x);ok(all.size>2000,'szövegek: '+all.size);
 const bad=[];for(const k of TR)for(const x of all)if(!(typeof PK[k][x]==='string'&&PK[k][x].trim()))bad.push(k+': '+x.slice(0,60));eq(bad.slice(0,20),[])});

t('a helyőrzők ({0}, {i:ikon}) a fordításban is megvannak; a pénznem nem Ft',()=>{const bad=[];for(const k of TR)for(const x in PK[k]){if(ph(x)!==ph(PK[k][x]))bad.push(k+': '+x.slice(0,60));if(/(^|[\s\d])Ft\b/.test(PK[k][x]))bad.push(k+' Ft: '+x.slice(0,60))}eq(bad.slice(0,20),[])});

t('fordító: pontos egyezés, sablon, összetett felirat, ismeretlen és üres szöveg',()=>{const w=sbx(['js/i18n_tr.js']),M=w.I18N_TR.make({'Depot':'Depo','Drill':'Bohrer','level {0}':'Stufe {0}'},{loc:'de-DE'}),f=typeof M==='function'?M:M.tr;
 eq(f('Depot'),'Depo');eq(f('level 3'),'Stufe 3');eq(f('Depot · Drill'),'Depo · Bohrer');eq(f('Xyzzy'),'Xyzzy');eq(f(''),'');eq(f(f('Depot')),'Depo')});

t('v7.69: a kettősponttal végződő címke a felirat elején is egészben fordul; a gramm és a fejkopás is lefordul',()=>{const f=l=>boot({store:{du_lang:l}}).sb.I18N.tr;
 eq(f('ru')('Ore vein: Copper ore – extra yield ×2.5').split(':')[0],'Рудная жила');eq(f('es')('Ore vein: Gold').split(':')[0],'Veta de mineral');eq(f('ru')('300 g / 600 kg'),'300 г / 600 кг');eq(f('ru')('{i:nut} bit wear 3%'),'{i:nut} износ головки 3%')});

t('a kiválasztott nyelv érvényesül a játékban; hiányzó vagy hibás beállításnál angol',()=>{
 const g=boot({store:{du_lang:'de'}}),I=g.sb.I18N;eq(I.lang,'de');eq(I.tr('Műhely'),'Werkstatt');eq(I.tr('Beállítások'),'Einstellungen');ok(!/Ft/.test(I.tr('1 000 Ft')));
 eq(boot({store:{du_lang:'xx'}}).sb.I18N.lang,'en');const h=boot({store:{du_lang:'hu'}}).sb.I18N;eq(h.lang,'hu');eq(h.tr('Műhely'),'Műhely')});

t('nyelvválasztó: 12 gomb egyforma betűjellel és saját névvel, zászló nélkül, a jelenlegi kijelölve; ugyanarra koppintva nincs újratöltés, ismeretlen kód nem vált',()=>{
 const g=boot({store:{du_lang:'sk'}}),L=g.sb.LANGUI,h=L.grid();eq((h.match(/<button/g)||[]).length,12);eq((h.match(/class="lngBd"/g)||[]).length,12);ok(!/<svg/.test(h));for(const l of LD.LIST)ok(h.includes('>'+l.k.toUpperCase()+'<'),l.k);eq((h.match(/aria-pressed="true"/g)||[]).length,1);
 ok(/lang="sk" aria-pressed="true"/.test(h));ok(L.btn('x').includes('SK'));let n=0;g.sb.I18N.set=()=>{n++};eq(L.pick('sk'),false);eq(L.pick('zz'),false);eq(n,0);eq(L.pick('ja'),true);eq(n,1)});

t('kis-nagybetű: a csak nagybetűvel szótárazott szó kis-nagybetűs felirata nem lesz nagybetűs, a nagybetűs igen; a „Fúrás” fül minden nyelven fordított',()=>{const M=sbx(['js/i18n_tr.js']).I18N_TR.make({'BOILER':'KESSEL','OFF':'AUS'},{loc:'de-DE'}),f=typeof M==='function'?M:M.tr;eq(f('Boiler'),'Kessel');eq(f('boiler'),'kessel');eq(f('BOILER'),'KESSEL');eq(f('OFF'),'AUS');
 for(const k of TR)ok(/"Drill":"[^"]+"/.test(rd('lang/'+k+'.js')),k);const g=boot({store:{du_lang:'de'}});eq(g.sb.I18N.tr('Fúrás'),'Bohren')});

t('offline: minden nyelvfájl és betű az előtöltő listákban van, a hivatkozott betűfájlok léteznek; a mobil csomag is viszi',()=>{const sw=rd('sw.js');for(const k of TR)ok(sw.includes("'lang/"+k+".js'"),k);
 const c=rd('ui/theme/fonts-lang.css');for(const m of c.matchAll(/url\(\.\.\/\.\.\/([^)]+)\)/g)){ok(ex(m[1]),m[1]);ok(sw.includes("'"+m[1]+"'"),'sw: '+m[1])}ok(/LANG_PRE/.test(rd('mobile/copy-web.js')))});

t('szétválasztott felület: az index.html-ben nincs stílusszabály, a ui.css megszűnt; minden képernyőnek saját stílusfájlja van és az sw is előtölti',()=>{const h=rd('index.html'),sw=rd('sw.js'),F=require('./css').files();
 ok(!ex('ui.css'),'ui.css');const st=[...h.matchAll(/<style>([\s\S]*?)<\/style>/g)].map(m=>m[1].replace(/@layer [^;{]*;|@import [^;]*;/g,'').trim()).join('');eq(st,'');
 for(const n of['hud','depot','workshop','knowledge','settings','mainmenu','topbar'])ok(F.includes('ui/screens/'+n+'.css'),n);for(const f of F){ok(ex(f),f);ok(sw.includes("'"+f+"'"),'sw: '+f)}
 for(const f of['settings','mainmenu','store','knowledge','menu'])ok(h.includes('<script src="ui/screens/'+f+'.js"></script>')&&sw.includes("'ui/screens/"+f+".js'"),f);
 for(const f of['js/mm2.js','js/mmhd.js','js/blueprint.js','js/kncard.js','js/deepanom.js'])ok(!/createElement\('style'\)/.test(rd(f)),f)});
};
