/* A stílusfájlok kapcsos zárójelei: egy hiányzó zárójel némán a szomszéd @media alá zárja a fájl többi részét (v8.30–v8.50: a 3D-ablak széles képernyőn szétesett). */
'use strict';
const fs=require('fs'),path=require('path'),R=path.join(__dirname,'..');
const strip=s=>s.replace(/\/\*[\s\S]*?\*\//g,'').replace(/"[^"\n]*"|'[^'\n]*'/g,'');
const bal=s=>{let d=0;for(const c of strip(s)){if(c==='{')d++;else if(c==='}'&&--d<0)return d}return d};
const list=(d,o=[])=>{for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name);if(e.isDirectory())list(p,o);else if(/\.css$/.test(e.name))o.push(p)}return o};
module.exports=({group,t,eq,ok})=>{group('Stílusfájlok zárójelei');
 t('a mérő: ép, hiányzó és fölösleges zárójel, megjegyzésben és szövegben nem számol',()=>eq([bal('a{b:c}'),bal('@media(x){a{b:c}'),bal('a{}}'),bal('/* { */a{content:"{"}'),bal('')],[0,1,-1,0,0]));
 t('minden stílusfájl zárójelei párban állnak',()=>{const L=list(path.join(R,'ui')).concat(list(path.join(R,'medve')));ok(L.length>20);eq(L.filter(p=>bal(fs.readFileSync(p,'utf8'))!==0).map(p=>path.relative(R,p)),[])})};
