'use strict';
/* v7.90 – leírások a Tudás fülön, tervlapok nézője, elírt lelet-név javítása a mentésben */
const fs=require('fs'),path=require('path'),vm=require('vm'),ROOT=path.join(__dirname,'..'),rd=f=>fs.readFileSync(path.join(ROOT,f),'utf8');
module.exports=({group,t,eq,ok,boot})=>{
group('v7.90) leírások, tervlapok');
const LN=['de','sk','cs','uk','ru','ar','zh','ja','hi','es'],OLD='K–Pg iridiumréteg',NEW='K–Pg irídiumréteg';
const ev=f=>{const w={};w.window=w;vm.createContext(w);vm.runInContext(rd(f),w);return w};
t('v7.90 minden ásványnak, leletnek és lávakincsnek van leírása, és nincs gazdátlan leírás',()=>{const D=ev('data/desc.js').DESCD,c=ev('data/units.js');vm.runInContext(rd('data/catalog.js')+';this.__L=LY;this.__F=FD',c);
 eq(Object.keys(D.M).sort(),[...new Set(c.__L.flatMap(l=>l[5].map(x=>x[0])))].sort());eq(Object.keys(D.F).sort(),c.__F.map(f=>f[0]).sort());
 const lv=[...rd('js/lavalake.js').matchAll(/^ \['([^']+)'/gm)].map(m=>m[1]);eq(Object.keys(D.L),lv,'a bitek sorrendje a leletlistáé')});
t('v7.90 az elért réteg ásványánál és a megtalált leletnél látszik a leírás, a többinél nem',()=>{const g=boot(),w=g.sb,S=g.T.S,D=w.DESCD,vl=()=>vm.runInContext('vLog()',w);S.max=1;S.disc={};let h=w.KN.html();ok(h.includes(D.M.Humusz));ok(!h.includes(D.M['Gyémánt']));ok(!vl().includes(D.F[NEW]));
 S.max=6371e3;S.disc[NEW]=1;h=vl();ok(h.includes(D.M['Gyémánt'])&&h.includes(D.F[NEW]));ok(!h.includes(D.F.Mamutagyar));eq(w.DSC.m('nincs'),'');eq(w.DSC.f('toString'),'')});
t('v7.90 láva kincsei: a megtalált bekerül a mentésbe, a hibás érték nem ront el semmit; különleges anyagok csak megszerezve',()=>{const g=boot(),w=g.sb,S=g.T.S,D=w.DESCD,X=w.DSC;S.lvk='x';ok(!X.html().includes(D.L['Pele haja']));ok(X.lava('Pele haja'));eq(S.lvk,2);ok(X.lava('Kimberlit-csepp'));eq(S.lvk,130);X.lava('Pele haja');eq(S.lvk,130);eq(X.lava('nincs ilyen'),false);
 let h=X.html();ok(h.includes('(2/8)')&&h.includes(D.L['Pele haja'])&&!h.includes(D.L['Kéntűk']));
 S.max=0;S.u.h=S.u.f=S.u.c=S.u.t=0;S.cav={};delete S.gr;for(const k in D.X)eq(X.seen(k),false,k);S.max=400;S.u.h=9;S.u.c=5;S.cav={'cry_1_2_0':1};S.gr={n:1,k:1,r:1};for(const k in D.X)eq(X.seen(k),true,k);
 S.lvk=0;w.LAVA.kind='vent';const c=S.cash;w.LAVA.find();ok(S.lvk>0&&S.cash>c)});
t('v7.90 régi mentés: az elírt nevű lelet megmarad a rakományban, a depóban, a naplóban és a túloldal raktárában is; a darabszám összeadódik',()=>{const g=boot(),w=g.T,i=w.init,o=i();o.fin={[OLD]:2,[NEW]:1};o.disc={[OLD]:1};o.dpf={[OLD]:3};o.far={w:{dpf:{[OLD]:4}}};o.lvk=999;w.sanitizeSave(o,i);
 eq(o.fin,{[NEW]:3});eq(o.disc,{[NEW]:1});eq(o.dpf,{[NEW]:3});eq(o.far.w.dpf,{[NEW]:4});ok(!('lvk' in o));o.lvk=5;w.sanitizeSave(o,i);eq(o.fin,{[NEW]:3});eq(o.lvk,5);
 const p=i();p.fin=p.disc=p.dpf='x';w.sanitizeSave(p,i);eq(p.fin,{});ok(!Array.isArray(p.disc))});
t('v7.90 adatjavítás: volfrámérc és ringwoodit sűrűsége',()=>{const w=boot().sb;eq(w.KN.get('Ringwoodit')[2],'3,56–3,90');ok(/'Wolfram':\['CaWO₄',6,/.test(rd('index.html')))});
t('v7.90 tervlapok: négy lap, minden felirat a lapon belül van, véges számokkal; képek és betűk az előtöltő listán',()=>{const D=ev('data/sheets.js').SHEETD,sw=rd('sw.js');eq(D.L.length,4);D.L.forEach((l,i)=>{ok(l.length>30);for(const q of l){eq(q.length,12);for(let k=0;k<12;k++)if(k!==3)ok(Number.isFinite(q[k]),i+' '+q[3]);ok(q[0]>=40&&q[0]<=D.W-20&&q[1]>40&&q[1]<=D.H-20,q[3]);ok(q[9]>0&&q[10]>=1&&q[11]>0,q[3]);if(q[4]===0)ok(q[0]+q[9]<=D.W+20,'kilóg: '+q[3])}
  const f="'"+D.DIR+'s'+(i+1)+".webp'";ok(sw.includes(f)&&fs.existsSync(path.join(ROOT,f.slice(1,-1))),f)});
 for(const m of rd('ui/screens/sheets.css').matchAll(/url\(\.\.\/\.\.\/([^)]+)\)/g))ok(sw.includes("'"+m[1]+"'")&&fs.existsSync(path.join(ROOT,m[1])),m[1]);ok(/SHEET_PRE/.test(rd('tools/webfiles.js')));ok(fs.existsSync(path.join(ROOT,'assets/fonts/OFL-Caveat-PatrickHand.txt')))});
t('v7.90 minden új szöveg megvan mind a 11 idegen nyelven, a mértékegységes számok kivételével',()=>{const en=ev('lang/en.js').I18N_DICT,P=LN.map(k=>[k,ev('lang/'+k+'.js').I18N_PACK]),K=new Set(),D=ev('data/desc.js').DESCD;for(const g in D)for(const k in D[g]){K.add(k);K.add(D[g][k])}
 for(const l of ev('data/sheets.js').SHEETD.L)for(const q of l)if(/[a-záéíóöőúüű]{4}/i.test(q[3].replace(/DrillBear|MPa|GPa/g,'')))K.add(q[3]);
 for(const f of['desc','sheets']){const s=rd('ui/screens/'+f+'.js').replace(/^\/\/.*|\/\*[\s\S]*?\*\//gm,'');for(const k of['Tervlapok','Tervlap','Előző lap','Következő lap','Nagyítás','Kicsinyítés','Bezárás','A lap képe nem töltődött be. Ellenőrizd a hálózatot, és próbáld újra.','A láva kincsei','Más érdekes anyagok','A láva ritka képződményei: fúrj át egy lávatavon vagy magmavezetéken.'])if(s.includes(k))K.add(k)}
 ok(K.size>220,'szövegek '+K.size);const bad=[];for(const k of K){const e=en[k];if(!e){bad.push('en: '+k);continue}for(const [l,p] of P)if(!(e in p||e.toLowerCase() in p||e.toUpperCase() in p))bad.push(l+': '+e.slice(0,40))}eq(bad.slice(0,10),[])});
t('v7.90 bekötés: Tudás fül, Vissza gomb, szünet; a néző nem fut képkockánként, a kép csak nyitáskor töltődik',()=>{const s=rd('ui/screens/sheets.js'),h=rd('index.html'),g=boot(),w=g.sb;for(const f of['data/desc.js','ui/screens/desc.js','data/sheets.js','ui/screens/sheets.js','ui/screens/sheets.css'])ok(h.includes('"'+f+'"')&&rd('sw.js').includes("'"+f+"'"),f);
 ok(!/on\('frame'|requestAnimationFrame|setInterval/.test(s));const c=w.SHT.html();eq((c.match(/<button/g)||[]).length,4);ok(!/<img|webp/.test(c));w.SHT.on=true;ok(w.PAU.cover());let n=0;w.SHT.close=()=>{n++;w.SHT.on=false};ok(w.NAT.back());eq(n,1)});
};
