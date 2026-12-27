// A játék statikus fájljainak bemásolása a natív csomagba (mobile/www).
// Forrás: a sw.js gyorsítótár-listája (A) – így új modulnál csak a sw.js-t kell bővíteni.
const fs=require('fs'),path=require('path');
const OUT=path.join(__dirname,'www'),n=require('../tools/webfiles').copy(OUT);
// natív kiegészítés: Capacitor-mag + native-app.js a <head> elejére, és a csomag sorszáma (frissítés-ellenőrzéshez)
const BUILD=parseInt(process.env.BUILD_NUMBER||'0',10)||0;
fs.copyFileSync(path.join(__dirname,'node_modules/@capacitor/core/dist/capacitor.js'),path.join(OUT,'capacitor.js'));
// PLAY_BUILD=1: Google Play-változat – az önfrissítő (update-core.js, native-app.js) nem kerül a csomagba
const PLAY=process.env.PLAY_BUILD==='1',SHIM=['native-common.js'].concat(PLAY?[]:['update-core.js','native-app.js']);
for(const f of SHIM)fs.copyFileSync(path.join(__dirname,'shim',f),path.join(OUT,f));
const ix=path.join(OUT,'index.html');let h=fs.readFileSync(ix,'utf8');
if(!/<head>/.test(h))throw new Error('index.html: nincs <head>');
h=h.replace('<head>','<head><script src="capacitor.js"></script><script>window.APPBUILD='+BUILD+''+';window.FULLBUILD=1'+(PLAY?';window.PLAYBUILD=1':'')+'</script>'+SHIM.map(f=>'<script src="'+f+'"></script>').join(''));
fs.writeFileSync(ix,h);
console.log('www: '+n+' fájl');
