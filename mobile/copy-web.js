// A játék statikus fájljainak bemásolása a natív csomagba (mobile/www).
// Forrás: a sw.js gyorsítótár-listája (A) – így új modulnál csak a sw.js-t kell bővíteni.
const fs=require('fs'),path=require('path');
const ROOT=path.resolve(__dirname,'..'),OUT=path.join(__dirname,'www');
const sw=fs.readFileSync(path.join(ROOT,'sw.js'),'utf8');
const m=sw.match(/A=\[([^\]]*)\]/);if(!m)throw new Error('sw.js: az A lista nem található');
const files=JSON.parse('['+m[1].replace(/'/g,'"')+']').filter(f=>f&&f!=='./');
// a nyelvcsomagok és betűik (külön előtöltő lista): az APK-ban hálózat nélkül is kellenek
const ml=sw.match(/LANG_PRE=\[([^\]]*)\]/);if(!ml)throw new Error('sw.js: a LANG_PRE lista nem található');files.push(...JSON.parse('['+ml[1].replace(/'/g,'"')+']'));
// a kisfilm képrétegei (v7.42)
const ms=sw.match(/STORY_PRE=\[([^\]]*)\]/);if(!ms)throw new Error('sw.js: a STORY_PRE lista nem található');files.push(...JSON.parse('['+ms[1].replace(/'/g,'"')+']'));
fs.rmSync(OUT,{recursive:true,force:true});
for(const f of files){const src=path.join(ROOT,f),dst=path.join(OUT,f);
 if(!fs.existsSync(src))throw new Error('Hiányzó fájl: '+f);
 fs.mkdirSync(path.dirname(dst),{recursive:true});fs.copyFileSync(src,dst)}
// a webes index.html-ben hivatkozott, de a listában nem szereplő szkriptek ellenőrzése
const html=fs.readFileSync(path.join(ROOT,'index.html'),'utf8');
const miss=[...html.matchAll(/<script src="([^"]+)"/g)].map(x=>x[1]).filter(s=>!files.includes(s));
for(const s of miss){if(!fs.existsSync(path.join(ROOT,s)))throw new Error('Hiányzó szkript: '+s);
 fs.mkdirSync(path.dirname(path.join(OUT,s)),{recursive:true});fs.copyFileSync(path.join(ROOT,s),path.join(OUT,s))}
// a PixiJS végleges textúrái (assets/gfx/*.png): a PWA nem tölti elő őket (csak a WebGL mód kéri, majd a sw.js futás közben eltárolja),
// az APK-ba viszont mind bekerül, hogy telepítés után hálózat nélkül is meglegyenek
const GX=path.join(ROOT,'assets/gfx');let ngx=0;
if(fs.existsSync(GX))for(const f of fs.readdirSync(GX)){if(!/\.png$/i.test(f))continue;const d=path.join(OUT,'assets/gfx',f);fs.mkdirSync(path.dirname(d),{recursive:true});fs.copyFileSync(path.join(GX,f),d);ngx++}
// natív kiegészítés: Capacitor-mag + native-app.js a <head> elejére, és a csomag sorszáma (frissítés-ellenőrzéshez)
const BUILD=parseInt(process.env.BUILD_NUMBER||'0',10)||0;
fs.copyFileSync(path.join(__dirname,'node_modules/@capacitor/core/dist/capacitor.js'),path.join(OUT,'capacitor.js'));
// PLAY_BUILD=1: Google Play-változat – az önfrissítő (native-app.js) nem kerül a csomagba
const PLAY=process.env.PLAY_BUILD==='1',SHIM=['native-common.js'].concat(PLAY?[]:['native-app.js']);
for(const f of SHIM)fs.copyFileSync(path.join(__dirname,'shim',f),path.join(OUT,f));
const ix=path.join(OUT,'index.html');let h=fs.readFileSync(ix,'utf8');
if(!/<head>/.test(h))throw new Error('index.html: nincs <head>');
h=h.replace('<head>','<head><script src="capacitor.js"></script><script>window.APPBUILD='+BUILD+''+';window.FULLBUILD=1'+(PLAY?';window.PLAYBUILD=1':'')+'</script>'+SHIM.map(f=>'<script src="'+f+'"></script>').join(''));
fs.writeFileSync(ix,h);
console.log('www: '+(files.length+miss.length+ngx)+' fájl'+(miss.length?' (sw.js-ből hiányzott: '+miss.join(', ')+')':''));
