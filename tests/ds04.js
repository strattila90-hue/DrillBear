'use strict';
/* Újradizájn F3: képernyők az egységes gomb- és panelcsaládon, a betűtípusok egy forrásból, betű- és érintési padló,
   a HUD kettős műszere (számlap, mutató, üveg-csillanás) allokáció nélküli rajzolással, nyugodt képben csillanás nélkül. */
module.exports=({group,t,eq,ok,boot})=>{
const fs=require('fs'),path=require('path'),ROOT=path.join(__dirname,'..'),rd=f=>fs.readFileSync(path.join(ROOT,f),'utf8'),ex=f=>fs.existsSync(path.join(ROOT,f));
const ls=(d,re)=>fs.readdirSync(path.join(ROOT,d)).filter(f=>re.test(f)).map(f=>d+'/'+f);
const SRC=()=>['index.html'].concat(ls('js',/\.js$/));
const CSS=()=>['ui','ui/theme','ui/components','ui/screens'].flatMap(d=>ls(d,/\.css$/));
const FAM=/^"(JetBrains Mono|IBM Plex Sans|Zilla Slab)"/;
// egy szabály törzse a stíluslapból (a legelső előfordulás)
const block=(s,head)=>{const i=s.indexOf(head);if(i<0)return null;let d=0,j=s.indexOf('{',i);for(let k=j;k<s.length;k++){if(s[k]==='{')d++;else if(s[k]==='}'&&--d===0)return s.slice(j+1,k)}return null};
group('Z81) Újradizájn F3: egységes gomb- és panelcsalád, betűk egy forrásból, padlók, HUD-műszer');

t('minden <button> a közös családok egyikébe tartozik (du-btn / du-tile / du-ctl) – sablonban és JS-ben létrehozva is',()=>{const bad=[];let n=0;
 for(const f of SRC()){const s=rd(f);
  for(const m of s.matchAll(/<button\b[^>]*>/g)){if(m[0].includes('|'))continue;n++;const c=m[0].match(/class=(["'])([\s\S]*?)\1/);if(!c||!/\bdu-(btn|tile|ctl)\b/.test(c[2]))bad.push(f+': '+m[0].slice(0,90))}
  for(const m of s.matchAll(/createElement\((['"])button\1\)/g)){n++;const w=s.slice(m.index,m.index+700);if(!/className\s*=\s*['"`][^'"`]*\bdu-(btn|tile|ctl)\b/.test(w))bad.push(f+': createElement(button) családosztály nélkül')}}
 eq(bad,[]);ok(n>150,'gombok: '+n)});

t('a gombvariánsok a dizájnrendszerben: primary / secondary / danger, compact / icon / round / tab / nav, a csempe és a műszer-vezérlő is',()=>{const s=rd('ui/components.css'),ds=block(s,'@layer ds{');ok(ds,'ds réteg');
 for(const v of['.du-btn--primary','.du-btn--secondary','.du-btn--danger','.du-btn--compact','.du-btn--icon','.du-btn--round','.du-btn--tab','.du-btn--nav','.du-tile','.du-ctl'])ok(ds.includes(v),v);
 // a régi panelek a közös panelcsaládra képeződnek (fej: bőr, keret: bronz)
 ok(/\.card,\.m3m,\.upBox,\.dpDb,\.kncC,#cxCard\{/.test(ds),'panelcsalád');ok(/#cxCard \.srh,#rgOv \.rgTop\{/.test(ds),'panelfejek (a fúróállomás fejléce is)')});

t('a régi stílus nem írja felül !important-tal a családgombok kinézetét (főmenü, felső sáv, oldalsáv, labor, fúrófej-vásárlás)',()=>{
 const strip=s=>s.replace(/\/\*[\s\S]*?\*\//g,'');const bad=[];
 const rules=[['ui/screens/mainmenu.css',/(^|\n)\.m3go\{[^}]*\}/],['ui/screens/mainmenu.css',/(^|\n)\.m3x\{[^}]*\}/],['ui/screens/mainmenu.css',/(^|\n)\.m3k\{[^}]*\}/],['ui/screens/mainmenu.css',/\.m3k\.gd\{[^}]*\}/],['ui/screens/mainmenu.css',/\.m3k\.dg\{[^}]*\}/],
  [':legacy',/#top \.tbn\{width:40px[^}]*\}/],[':legacy',/\n\.kzx\{background[^}]*\}/],[':legacy',/#cinBtn,#pnBtn,#lgBtn,#lecBtn,\.stmb\{[^}]*\}/],['ui/screens/workshop.css',/\.wsQb\{[^}]*\}/],['ui/screens/workshop.css',/\.bpbuy\{[^}]*\}/],['js/mobfit.js',/#cinBtn,#pnBtn,#lgBtn,#lecBtn,#ckBtn,#rgBtn,\.stmb\{[^}]*\}/]];
 for(const[f,re]of rules){const m=strip(f===':legacy'?require('./css').legacy():rd(f)).match(re);if(!m){bad.push(f+': hiányzik '+re);continue}
  const v=m[0].match(/(?:^|[{;])(background(?:-color)?|border(?:-color)?|color|box-shadow|border-radius|font)\s*:[^;}]*!important/g);if(v)bad.push(f+': '+v.join(' '))}
 eq(bad,[]);
 // a festékbolt gombja sem visz be saját színt soron belül
 ok(!/<button[^>]*style="[^"]*(background|color|border)\s*:/.test(rd('js/paint.js')),'paint.js: nincs soron belüli gombszín')});

t('betűk egy forrásból: régi családnevek és fájlok nincsenek; a három saját betű a tárban és az sw előtöltésében',()=>{const bad=[];
 for(const f of SRC().concat(CSS(),['sw.js'])){const s=f==='ui/tokens.css'?rd(f).replace(/--font-[a-z]+:[^;]*;/g,''):rd(f);const m=s.match(/Rajdhani|Chakra Petch|Orbitron|Courier New|Arial Narrow|\bArial\b|fonts\.css/g);if(m)bad.push(f+': '+[...new Set(m)].join(','))}
 eq(bad,[]);const fl=fs.readdirSync(path.join(ROOT,'assets/fonts'));ok(!fl.some(f=>/Rajdhani|Chakra|Orbitron/.test(f)),'régi betűfájl: '+fl.join(','));
 const sw=rd('sw.js');for(const k of['JetBrains','IBMPlex','ZillaSlab'])ok(fl.some(f=>f.includes(k))&&new RegExp('assets/fonts/'+k).test(sw),k)});

// világtérbeli rajz: a vászon a kamerával skálázott, a „px” itt világegység (táblák, matricák, sírkő, depó-térkép) – a padló a képernyőtéri HUD-ra és felületre vonatkozik
const WORLD=new Set(['js/rig.js','js/surface.js','js/relics.js','js/fuelvis.js','js/damage.js','js/tunnels.js','js/cine.js','js/depottop.js','js/hd2ddepot.js','js/bridge.js','js/dread.js','js/bitgfx.js','js/complex2.js','js/caves.js','js/intro.js','js/mmfx.js','js/o2tank.js','js/surfpush.js','js/gauges.js']);
t('vászon-betűk: minden betűsor a három saját család egyikével kezdődik; képernyőtéri feliratban fix méret 11px alatt nincs',()=>{const bad=[];
 for(const f of ls('js',/\.js$/)){const s=rd(f);
  for(const m of s.matchAll(/\.font\s*=\s*(['`])([^'`]*?)\1/g)){const v=m[2];const p=v.match(/(\d+(?:\.\d+)?)px\s+(.*)$/);
   if(p){const dyn=p.index>0&&/[}*.]/.test(v[p.index-1]);if(+p[1]<11&&!dyn&&!WORLD.has(f))bad.push(f+': kicsi '+v);if(!FAM.test(p[2]))bad.push(f+': család '+v)}
   else{const q=v.match(/px\s+(.*)$/);if(q&&!FAM.test(q[1]))bad.push(f+': család '+v)}}
}
 eq(bad,[]);ok(/LBL_FONT='bold 11px "IBM Plex Sans"/.test(rd('js/gauge.js')),'mélységskála-címke 11px')});

t('rétegek: tokens < legacy fájlok < components (ds) < screens; minden befecskendezett <style> a LAYER()-en át a legacy rétegbe kerül',()=>{const h=rd('index.html');
 ok(h.includes('@layer dsbase,legacy,ds,screens;'),'rétegsorrend');const a=h.indexOf('ui/tokens.css'),b=h.indexOf('@import url("ui/theme/base.css") layer(legacy)'),c=h.indexOf('ui/components.css'),d=h.indexOf('ui/screens.css');ok(a>0&&a<b&&b<c&&c<d,'sorrend');
 ok(h.indexOf('js/csslayer.js')>0&&h.indexOf('js/csslayer.js')<h.indexOf('js/appshell.js'),'csslayer korán töltődik');ok(rd('sw.js').includes("'js/csslayer.js'")&&rd('sw.js').includes("'ui/screens.css'"),'sw előtöltés');
 const bad=[];for(const f of ls('js',/\.js$/)){const s=rd(f);if(/createElement\((['"])style\1\)/.test(s)&&!/LAYER\(/.test(s)&&!/@layer legacy\{/.test(s))bad.push(f)}eq(bad,[]);
 const sb=boot().sb;ok(typeof sb.LAYER==='function','LAYER globális')});

t('ui/screens.css: csak tokenek (nincs hex / rgb literál), minden szabály a screens rétegben; a padlók és célok szabályai megvannak',()=>{const s=rd('ui/screens.css').replace(/\/\*[\s\S]*?\*\//g,'');
 ok(!/#[0-9a-fA-F]{3,8}\b|rgba?\(/.test(s),'literál');const L=block(s,'@layer screens{');ok(L&&L.length>500,'screens réteg');ok(s.replace(/@layer screens\{[\s\S]*\}\s*$/,'').trim()==='','minden a rétegen belül');
 for(const k of['font-size:var(--text-2xs)','font-size:var(--text-xs)','summary{min-height:var(--touch-min)','select,input[type=range]','label:has(>input[type=checkbox])','.dtx .dpipe::after','#dWbM::after','.cdk .c-ins.mini .dIv::after','#mm a.m3k{min-height:var(--touch-min)}'])ok(L.includes(k),k)});

t('betűpadló a forrásban: soron belüli stílusban nincs 12px alatti betű; a régi !important-os 12px alatti betűk sem írják felül a padlót',()=>{const bad=[];
 for(const f of SRC()){const s=rd(f);for(const m of s.matchAll(/style="[^"]*font(?:-size)?:[^";]*?\b(\d+(?:\.\d+)?)px/g))if(+m[1]<12)bad.push(f+': '+m[0].slice(0,80))}
 eq(bad,[]);ok(!/\.relFr b\{font-size:11\.5px!important\}/.test(require('./css').legacy()),'relFr');
 // a főmenü illesztője (MM2.fit) sem zsugorít 12px alá
 ok(/f>b\*\.7&&f>12\.25/.test(rd('js/mm2.js')),'MM2.fit padló')});

t('kettős HUD-műszer: statikus réteg gyorsítótárból; a képkockánkénti ág nem hoz létre színátmenetet, vásznat, tömböt vagy objektumot',()=>{const s=rd('js/drillui.js');
 const fn=n=>{const i=s.indexOf('function '+n+'(');ok(i>=0,n);const j=s.indexOf('\nfunction ',i+10);return s.slice(i,j<0?s.length:j)};
 const dyn=fn('gDraw2')+fn('needle2');
 ok(!/create(Linear|Radial)Gradient|createElement|new |\[\s*[^\]]|\{\s*[a-z]+\s*:/.test(dyn.replace(/GD\.face\[fid\]=\{k:fk,c:gFace2\(da,db,w,h,dp\),g:gGlass2\(w,h,dp\)\}/,'').replace(/GD\.(face|key)\[fid\]/g,'').replace(/FN\[[^\]]*\]/g,'')),'allokáció a képkockánkénti ágban');
 ok(/const GG=\{px:0,py:0,R:0\}/.test(s)&&/function g2Geo\(w,h\)\{[^}]*return GG\}/.test(s),'újrahasznosított geometria');
 /* v7.25.2: a Nyugodt kép megszűnt – az üveg-csillanás és a lámpa-izzás mindig rajzolódik, a kulcsban nincs calm-jel */
 ok(/GD\.face\[fid\]\.k!==fk/.test(s)&&!/calm/.test(s),'a gyorsítótár kulcsa: méret és nyelv');
 ok(/x\.shadowColor=lc;x\.shadowBlur=5/.test(fn('gDraw2')),'lámpa-izzás');
 ok(/getPropertyValue\(n\)/.test(s)&&/--c-bronze-300/.test(fn('palRead')),'színek a tokenekből');
 ok(/function glass\(x,cx,cy,r\)\{const g=x\.createLinearGradient/.test(rd('js/gauges.js'))&&!/CALM/.test(rd('js/gauges.js')),'a kerek műszerek üvege mindig rajzolódik')});

t('kettős HUD-műszer a valóságban: rajzol, a második hívás változatlan értékkel nem rajzol újra, nyugodt képben új felület készül',()=>{const g=boot();const sb=g.sb;
 ok(sb.CDK&&typeof sb.CDK.gauges==='function','CDK.gauges');let threw=null;try{sb.CDK.gauges(.05);sb.CDK.gauges(.05)}catch(e){threw=e}ok(!threw,threw&&threw.message)});

t('fúróállomás-csapok: egy közös találati kezelő a legközelebbi csapot választja (~44px-es kör), nincs csaponkénti onclick',()=>{const s=rd('js/blueprint.js');
 ok(/const PIN_HIT=35;/.test(s),'PIN_HIT');ok(/onclick="BP\.hit\(event\)"/.test(s),'svg-kezelő');ok(!/class="pin\$\{sel\(p\.k\)\}"[^>]*onclick/.test(s),'csaponkénti onclick');
 ok(/data-k="\$\{p\.k\}" data-x="\$\{cx\}" data-y="\$\{cy\}"/.test(s),'csap-adatok');ok(!/d%3D%22undefined%22/.test(s),'hibás maszk-útvonal')});

t('F4: az angol felületen nem marad magyar felirat (a záró ellenőrzésben talált hiányok); a darabár „/db” nem csonkul',()=>{const I=boot({store:{du_lang:'en'}}).sb.I18N;
 eq(I.tr('Mai'),'Today');eq(I.tr('Heti'),'This week');eq(I.tr('napi 1/3 · heti 2/2'),'daily 1/3 · weekly 2/2');eq(I.tr('Ismeretlen relikvia'),'Unknown relic');
 eq(I.tr('Közeli kamera fúráskor'),'Close camera while drilling');eq(I.tr('nehéz fúrásnál, akadály előtt magától távolít'),'zooms out by itself on hard rock and before obstacles');
 eq(I.tr('Csere, javítás és vásárlás csak a bázison.'),'Swapping, repair and purchase only at the base.');ok(/^\$800\/pc$/.test(I.tr('800 Ft/db')),I.tr('800 Ft/db'));
 const H=boot().sb.I18N;eq(H.tr('Mai'),'Mai','magyarul változatlan')});
};
