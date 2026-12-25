'use strict';
/* v7.41 – fekvő / alacsony ablakos főmenü két oszlopban, forgatási kérés csak játék közben, ép ikonjelek a fordításban */
module.exports=({group,t,eq,ok,boot})=>{
const fs=require('fs'),path=require('path'),vm=require('vm'),ROOT=path.join(__dirname,'..'),rd=f=>fs.readFileSync(path.join(ROOT,f),'utf8');
group('Z157) v7.41: fekvő főmenü, ép ikonjelek');
const TK=/\{i:[^}]*\}/g;
t('fordító: a szavankénti csere nem nyúl az {i:név} ikonjel belsejéhez',()=>{const w={};w.window=w;vm.createContext(w);vm.runInContext(rd('js/i18n_tr.js'),w);
 const f=w.I18N_TR.make({'temp':'Wärme','Rock':'Fels'},{loc:'de-DE'});eq(f('Zz Rock qq {i:temp} 15–15 °C'),'Zz Fels qq {i:temp} 15–15 °C');eq(f('Zz temp qq'),'Zz Wärme qq')});
t('mind a 9 nyelven minden ikonjel ép marad, mondat elején, közepén és végén is',()=>{const N=new Set(),D=['js','ui/screens','ui/components','data'];for(const d of D)for(const f of fs.readdirSync(path.join(ROOT,d)))if(/\.js$/.test(f))for(const m of rd(d+'/'+f).matchAll(/\{i:(\w+)\}/g))N.add(m[1]);for(const m of rd('index.html').matchAll(/\{i:(\w+)\}/g))N.add(m[1]);ok(N.size>30,'ikonok: '+N.size);
 const bad=[];for(const l of['en','de','sk','cs','uk','ar','zh','ja','hi','es','ru']){const I=boot({store:{du_lang:l}}).sb.I18N;eq(I.lang,l);for(const n of N)for(const s of[`Zzq {i:${n}} 15–15 °C xyq`,`{i:${n}} Zzq xyq`,`Zzq xyq {i:${n}}`]){const o=I.tr(s);if((o.match(TK)||[]).join()!=='{i:'+n+'}')bad.push(l+': '+o)}}eq(bad.slice(0,12),[])});
t('alacsony, széles ablakban a főmenü két oszlopos: a fúrófej a gombokkal a jobb oldal teljes magasságát kapja; a gombsorok 320 px magasan sem csúsznak egymásra',()=>{const c=rd('ui/screens/mainmenu.css'),i=c.indexOf('@media (max-height:640px) and (min-aspect-ratio:5/4)');ok(i>0);const b=c.slice(i,c.indexOf('\n}',i));
 ok(/#mm\.v3 \.m3s\{display:grid/.test(b));ok(/#mm\.v3 \.m3dz\{grid-area:1\/2\/4\/3/.test(b));
 const M=boot().sb.MMDDATA;/* a sorok osztásköze a teljes magasságból: legalább a gomb legkisebb magassága */const d=(320-12)/(M.H+M.RIDER.HEAD);for(let r=1;r<M.ROWS.length;r++)ok((M.ROWS[r][0]-M.ROWS[r-1][0])*d>=46,'sorköz '+(M.ROWS[r][0]-M.ROWS[r-1][0])*d)});
t('fekvő telefonon a forgatási kérés nem takarja el a menüt, játék közben megjelenik',()=>{const c=rd('ui/components/controls.css'),m=/@media \(orientation:landscape\) and \(max-height:500px\) and \(pointer:coarse\)\{\s*([^{]+)\{content:"Fordítsd/.exec(c);ok(m);eq(m[1].trim(),'body:not([data-mm="1"])::after');ok(/setAttribute\('data-mm','1'\)/.test(rd('ui/screens/mainmenu.js')))});
};
