'use strict';
/* v7.46: 30 hibakereső kör javításai – memória, sérült mentések, a pálya széle, fizetés, félig lefordított mondatok, kis képernyők. */
module.exports=({group,t,eq,near,ok,boot})=>{
const fs=require('fs'),path=require('path'),vm=require('vm'),ROOT=path.join(__dirname,'..'),rd=f=>fs.readFileSync(path.join(ROOT,f),'utf8');
const run=(g,c)=>vm.runInContext(c,g.sb);
const LG=['de','sk','cs','uk','ar','zh','ja','hi','es','ru'],TRS={};const tr=l=>TRS[l]||(TRS[l]=boot({store:{du_lang:l}}).sb.I18N.tr);
group('Z162) v7.46: hibajavítások');
t('rajztömbök tartaléka korlátos: ürítés után legfeljebb POOL_MAX vászon marad; a tisztító és a járatvágó külön néven él',()=>{const g=boot(),C=g.sb.WCH,s=rd('js/wchunk.js');
 eq((s.match(/^ trim\(/gm)||[]).length,1);const T={map:new Map(),max:4};for(let i=0;i<40;i++)T.map.set(i,{u:0,cv:{width:512,height:512},c:{}});C.clear(T);eq(T.map.size,0);const m=g.sb.WCHDATA&&g.sb.WCHDATA.POOL_MAX;ok(C.pn()<=(m==null?4:m),'maradt: '+C.pn())});
t('robbanáskor a páncél 0, nem negatív',()=>{const g=boot(),S=g.T.S;S.depth=S.max=5000;S.tr=[['D',5000]];S.tn=[[0,0,0,5000]];S.hp=-3.5;run(g,'DMG.explode()');ok(S.hp>=0,'hp '+S.hp)});
t('sérült mentés: képtelen verziószám nem fagyaszt le, a hibás lánctalp- és kihívásadat pótlódik; az ép adat megmarad',()=>{const g=boot();
 for(const v of[-1e9,2.5,'x',{}]){const o=JSON.parse(JSON.stringify(g.T.S));o.v=v;o.cash=777;g.store.drillup1=JSON.stringify(o);const s=run(g,'S=Save.load(init,sanitizeSave)');eq(s.cash,777,'v='+v)}
 const S=run(g,'S');g.sb.TRK.st();S.trk.m=.5;S.trk.sk=1.5;const o=g.sb.TRK.st();eq(o.m,0);eq(o.sk,0);S.trk.m=0;
 g.sb.QS.html();const k=JSON.stringify(S.qs.d);g.sb.QS.html();eq(JSON.stringify(S.qs.d),k,'ép lista nem készül újra');S.qs.d=[null,{k:'nincs'}];S.qs.w=[{k:1,r:'x'}];const h=g.sb.QS.html();ok(!/NaN|undefined/.test(h));ok(S.qs.d.every(q=>q&&Number.isFinite(q.r)))});
t('a pálya szélén túl, a mélyben a HAZA gomb: nem ugrik át a gép több száz métert',()=>{const g=boot(),S=g.T.S;g.engineOn();for(const k in S.u)S.u[k]=8;S.fuel=5e6;S.set.sc=60;S.x=1400;S.depth=S.max=200;S.tr=[['D',200],['R',1400]];S.tn=[[1400,0,1400,200]];
 g.T.go('H');ok(!g.sb.WIN.seq,'nem csörlőz a szélen túl');let px=S.x,mv=0;for(let i=0;i<400;i++){g.frames(1,33);const d=Math.abs(S.x-px);mv+=d;ok(d<60,'ugrás '+px+' -> '+S.x);px=S.x}ok(mv>100,'hazafelé tart');ok(Math.abs(S.x)<=1150)});
t('fizetés: a generátor töltése az utolsó forintig sem visz mínuszba; a legfelső fokozaton nincs hiba',()=>{const g=boot(),S=g.T.S;for(let i=0;i<200;i++){S.cash=(i*7919%1000)/7;S.fuel=0;S.gf=0;run(g,'GEN.fill(1)');ok(S.cash>=0,'pénz '+S.cash)}
 S.cash=1e15;for(const a of g.sb.UPMAT.MAT)if(a)S.mt.m[a[0]]=1e9;for(const k in S.u)for(let i=0;i<14;i++){run(g,`buy('${k}')`);for(const n in S.dp){S.mt.m[n]=1e9;delete S.dp[n]}}for(const k in S.u)ok(run(g,`U['${k}'][1][S.u['${k}']]`),k)});
t('mondat zárójellel, ikonnal vagy időbélyeggel is egészben fordul, minden nyelven (nem marad benne angol)',()=>{
 const X=['66 millió éve: a Chicxulub-becsapódás és a dinoszauruszok vége. (140 m–170 m)','{i:lens} Lelet: Trilobita – Kambrium, ~500 millió év.','{i:lens} Lelet: Mamutagyar – Pleisztocén, kb. 30 ezer éves.','9:05:07 {i:box} A raktér megtelt – indulj haza ({i:home}) eladni!','Következő szint: generátor-fogyasztás −15%, erősebb bázisfény',
  '{i:micro} Geológiai labor 1. szint.','{i:moon} Távollétedben 24,0 óra telt el: +48 m mélység, +0 Ft','{i:moon} Távollétedben 60 perc telt el: a gép 48 m-rel feljebb jött, +0 Ft','A fejlesztés és a szerviz csak a bázison (a felszínen) érhető el.'];
 const EN=/(?<![\p{L}])(the|of|with|ago|years?|level|while|away|find|next|is|full|hold|only|million|lab)(?![\p{L}])/iu,HU=/(?<!\p{L})(telt|szint|mélység|éve|gép|csak|bázisfény)(?!\p{L})/u;
 for(const l of LG){const f=tr(l);for(const x of X){const y=f(x);ok(y!==x&&!EN.test(y.replace(/\{i:\w+\}/g,''))&&!HU.test(y),l+': '+y)}ok(f(X[3]).startsWith('9:05:07 {i:box} '),l)}
 const e=tr('en');for(const x of X)ok(!HU.test(e(x)),'en: '+e(x));eq(e(X[4]),'Next level: generator consumption −15%, stronger base lights')});
t('fordító: a másképp írt szám („66 million” – „6600万”) a hosszabb szövegen belül is jó, a szám nem tűnik el, kétszer fordítva sem változik',()=>{const w=boot().sb,M=w.I18N_TR.make({'66 million years ago here':'6600万年前','Find: {0} – {1}':'発見:{0} – {1}'},{loc:'ja-JP'});
 eq(M('Find: X – 66 million years ago here (5 m)'),'発見:X – 6600万年前 (5 m)');const y=M('Find: X – 66 million years ago here (5 m)');eq(M(y),y);eq(M('5 and 7'),'5 and 7')});
t('minden csúszkának van neve; a térkép gombjai alacsony képernyőn egymás mellett; listák és verzió',()=>{for(const f of['ui/screens/settings.js','ui/screens/menu.js'])for(const m of rd(f).match(/<input type="range"[^>]*/g)||[])ok(/aria-label=/.test(m),f);
 ok(/max-height:700px\)\{#sciMap \.smB\{flex-direction:row/.test(rd('ui/screens/science.css')));ok(!/m3pulse|m3shine/.test(rd('ui/screens/mainmenu.css')));ok(/VER='8\.52'/.test(rd('index.html'))&&/drillup-v388/.test(rd('sw.js')))});
};
