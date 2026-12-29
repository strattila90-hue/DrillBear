// A böngészős próba és a Windows-app játékfájljai. Használat: node tools/pack.js <demo|desktop> <célmappa>  (a célmappa tartalma törlődik)
// demo: az itch.io-ra feltölthető webes próba (4 000 m-ig); desktop: a teljes játék, a desktop/ héja tölti be.
'use strict';
const fs=require('fs'),path=require('path'),ROOT=path.resolve(__dirname,'..');
// jelzők: PLAYBUILD = nincs saját frissítő, Frissítés gomb és service worker (a bolt frissít)
const FLAGS={demo:'window.DEMOBUILD=1;window.PLAYBUILD=1',desktop:'window.FULLBUILD=1;window.PLAYBUILD=1;window.DESKTOP=1'};
const MAX_FILES=1000;/* az itch.io böngészős játékainak fájlkorlátja */
const mark=(html,kind)=>{if(!FLAGS[kind])throw new Error('Ismeretlen csomag: '+kind);if(!/<head>/.test(html))throw new Error('index.html: nincs <head>');return html.replace('<head>','<head><script>'+FLAGS[kind]+'</script>')};
// a cél nem lehet a játék mappája vagy annak szülője, mert a tartalma törlődik
const safe=OUT=>OUT!==ROOT&&!ROOT.startsWith(OUT.endsWith(path.sep)?OUT:OUT+path.sep);
module.exports={mark,safe,ROOT};
if(require.main===module){
 const[kind,dir]=process.argv.slice(2);if(!FLAGS[kind]||!dir)throw new Error('Használat: node tools/pack.js <demo|desktop> <célmappa>');
 const OUT=path.resolve(dir);if(!safe(OUT))throw new Error('A célmappa nem lehet a játék mappája: '+OUT);
 const ix=path.join(OUT,'index.html'),B=require('./bundle');require('./webfiles').copy(OUT);
 fs.writeFileSync(ix,mark(fs.readFileSync(ix,'utf8'),kind));if(kind==='demo')B.bundle(OUT);const n=B.count(OUT);/* összevonás: tools/bundle.js */
 if(kind==='demo'&&n>MAX_FILES)throw new Error('Túl sok fájl az itch.io-hoz: '+n);
 console.log(kind+': '+n+' fájl')}
