/* Segéd a tesztekhez: a legacy réteg stílusfájljai (v7.32 előtt: ui.css + a modulok beinjektált stílusai) betöltési sorrendben, egy szövegként.
   A lista az index.html @import soraiból jön, így új fájlnál nem kell itt módosítani. */
'use strict';
const fs=require('fs'),path=require('path'),ROOT=path.join(__dirname,'..');
const files=()=>[...fs.readFileSync(path.join(ROOT,'index.html'),'utf8').matchAll(/@import url\("([^"]+)"\) layer\(legacy\)/g)].map(m=>m[1]);
const legacy=()=>files().map(f=>fs.readFileSync(path.join(ROOT,f),'utf8')).join('\n');
/* az oldal teljes felületforrása: index.html + a képernyők tartalma (ui/screens/*.js) + a legacy stílusok */
const page=()=>['index.html'].concat(fs.readdirSync(path.join(ROOT,'ui/screens')).filter(f=>/\.js$/.test(f)).map(f=>'ui/screens/'+f)).map(f=>fs.readFileSync(path.join(ROOT,f),'utf8')).join('\n')+legacy();
module.exports={files,legacy,page};
