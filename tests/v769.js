// v7.69 – 12 nyelv, zászló helyett betűjel, a főmenü ablakai nem érnek a telefon alsó gombsora alá
'use strict';
module.exports=({group,t,eq,ok})=>{const fs=require('fs'),r=f=>fs.readFileSync(__dirname+'/../'+f,'utf8');
group('v7.69 – orosz és spanyol, betűjelek zászló helyett');
t('spanyol és orosz csomag ugyanazokat a szövegeket tartalmazza, mint a német',()=>{const k=l=>{const w={};new Function('window',r('lang/'+l+'.js'))(w);return Object.keys(w.I18N_PACK).sort().join('\n')};const d=k('de');for(const l of['es','ru'])eq(k(l),d,l)});
t('a két új nyelv a gyorsítótár listájában és a leírásban is benne van',()=>{const sw=r('sw.js');for(const l of['es','ru'])ok(sw.includes("'lang/"+l+".js'"),l);ok(/"es", "ru"\]/.test(r('index.html')))});
t('a főmenü ablaka középen áll, és számol a telefon alsó sávjával; országzászló nincs a kódban',()=>{const c=r('ui/screens/mainmenu.css').match(/\n\.m3w\{[^}]*\}/)[0];ok(/align-items:center/.test(c));ok(/safe-area-inset-bottom/.test(c));ok(!/lngFl|\.flag/.test(r('ui/components/langpicker.css')+r('ui/components/langpicker.js')))});
};
