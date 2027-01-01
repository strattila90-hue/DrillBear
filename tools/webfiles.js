// A játék statikus fájljainak listája és másolása a csomagokhoz (mobile/copy-web.js: Android, iOS; tools/pack.js: webes próba, Windows).
// Forrás: a sw.js gyorsítótár-listái – így új modulnál csak a sw.js-t kell bővíteni.
'use strict';
const fs=require('fs'),path=require('path'),ROOT=path.resolve(__dirname,'..');
// a célmappát kiüríti, majd feltölti; visszaadja a fájlok számát
exports.copy=OUT=>{
const sw=fs.readFileSync(path.join(ROOT,'sw.js'),'utf8');
const m=sw.match(/A=\[([^\]]*)\]/);if(!m)throw new Error('sw.js: az A lista nem található');
const files=JSON.parse('['+m[1].replace(/'/g,'"')+']').filter(f=>f&&f!=='./');
// a nyelvcsomagok és betűik (külön előtöltő lista): az APK-ban hálózat nélkül is kellenek
const ml=sw.match(/LANG_PRE=\[([^\]]*)\]/);if(!ml)throw new Error('sw.js: a LANG_PRE lista nem található');files.push(...JSON.parse('['+ml[1].replace(/'/g,'"')+']'));
// a kisfilm képrétegei (v7.42)
const ms=sw.match(/STORY_PRE=\[([^\]]*)\]/);if(!ms)throw new Error('sw.js: a STORY_PRE lista nem található');files.push(...JSON.parse('['+ms[1].replace(/'/g,'"')+']'));
// a Műhely alkatrész-rajzai (v7.83)
const mw=sw.match(/WS_PRE=\[([^\]]*)\]/);if(!mw)throw new Error('sw.js: a WS_PRE lista nem található');files.push(...JSON.parse('['+mw[1].replace(/'/g,'"')+']'));
// a tervlapok képei és betűi (v7.90)
const mk=sw.match(/SKIN_PRE=\[([^\]]*)\]/);if(!mk)throw new Error('sw.js: a SKIN_PRE lista nem található');files.push(...JSON.parse('['+mk[1].replace(/'/g,'"')+']'));
const mt=sw.match(/SHEET_PRE=\[([^\]]*)\]/);if(!mt)throw new Error('sw.js: a SHEET_PRE lista nem található');files.push(...JSON.parse('['+mt[1].replace(/'/g,'"')+']'));
// a gép 3D-s, körbejárható oldala (v8.05)
const mv=sw.match(/WALK_PRE=\[([^\]]*)\]/);if(!mv)throw new Error('sw.js: a WALK_PRE lista nem található');files.push(...JSON.parse('['+mv[1].replace(/'/g,'"')+']'));
// a Depó 2.0 képei (v8.07)
const md=sw.match(/DEP2_PRE=\[([^\]]*)\]/);if(!md)throw new Error('sw.js: a DEP2_PRE lista nem található');files.push(...JSON.parse('['+md[1].replace(/'/g,'"')+']'));
// a Depó felvett hangjai (v8.65)
const mh=sw.match(/SND_PRE=\[([^\]]*)\]/);if(!mh)throw new Error('sw.js: a SND_PRE lista nem található');files.push(...JSON.parse('['+mh[1].replace(/'/g,'"')+']'));
fs.rmSync(OUT,{recursive:true,force:true});
for(const f of files){const src=path.join(ROOT,f),dst=path.join(OUT,f);
 if(!fs.existsSync(src))throw new Error('Hiányzó fájl: '+f);
 fs.mkdirSync(path.dirname(dst),{recursive:true});fs.copyFileSync(src,dst)}
// a webes index.html-ben hivatkozott, de a listában nem szereplő szkriptek ellenőrzése
const html=fs.readFileSync(path.join(ROOT,'index.html'),'utf8');
const miss=[...html.matchAll(/<script src="([^"]+)"/g)].map(x=>x[1]).filter(s=>!files.includes(s));
for(const s of miss){if(!fs.existsSync(path.join(ROOT,s)))throw new Error('Hiányzó szkript: '+s);
 fs.mkdirSync(path.dirname(path.join(OUT,s)),{recursive:true});fs.copyFileSync(path.join(ROOT,s),path.join(OUT,s))}
// a PixiJS végleges textúrái (assets/gfx/*.png, *.webp): a PWA nem tölti elő őket (csak a WebGL mód kéri, majd a sw.js futás közben eltárolja),
// az APK-ba viszont mind bekerül, hogy telepítés után hálózat nélkül is meglegyenek
const GX=path.join(ROOT,'assets/gfx');let ngx=0;
if(fs.existsSync(GX))for(const f of fs.readdirSync(GX)){if(!/\.(png|webp)$/i.test(f))continue;const d=path.join(OUT,'assets/gfx',f);fs.mkdirSync(path.dirname(d),{recursive:true});fs.copyFileSync(path.join(GX,f),d);ngx++}
return files.length+miss.length+ngx};
