// A webes játék a tárolt példányból indul (sw.js), az új változatot a böngésző csak az sw.js V értékének változásából veszi észre.
// Használat: node tools/swcheck.js <git-hivatkozás> – hibával áll meg, ha játékfájl változott azóta, de a V nem.
'use strict';
const cp=require('child_process'),fs=require('fs'),path=require('path'),ROOT=path.join(__dirname,'..');
const ver=s=>(/const V='([^']+)'/.exec(s)||[])[1]||'';
// az előtöltött listák fájljai közül a változottak; üres, ha a V is változott
exports.stale=(oldSw,newSw,changed)=>{if(ver(oldSw)!==ver(newSw))return[];const L=new Set([...newSw.matchAll(/'([\w./-]+\.\w+)'/g)].map(m=>m[1]));return changed.filter(f=>L.has(f))};
if(require.main===module){const base=process.argv[2],git=(...a)=>cp.execFileSync('git',a,{cwd:ROOT,encoding:'utf8',maxBuffer:1e8});
 const bad=exports.stale(git('show',base+':sw.js'),fs.readFileSync(path.join(ROOT,'sw.js'),'utf8'),git('diff','--name-only',base,'HEAD').split('\n').filter(Boolean));
 if(bad.length){console.error('::error::Játékfájl változott, de az sw.js V értéke nem: a játékosok nem kapnák meg. Emeld a V-t. Fájlok: '+bad.slice(0,10).join(', '));process.exit(1)}
 console.log('sw.js: rendben ('+ver(fs.readFileSync(path.join(ROOT,'sw.js'),'utf8'))+')')}
