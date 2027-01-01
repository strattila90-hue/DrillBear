#!/usr/bin/env node
/* A GitHub-kiadás feltöltése (.github/workflows/mobile.yml). A „legfrissebb” jelzést a kiadás csak akkor kapja meg, amikor minden fájlja fent van
   és ép; addig a releases/latest/download/… linkek és az appok frissítője az előző, teljes kiadást látják. Átmeneti GitHub-hibánál magától újrapróbálja.
   Használat (GH_TOKEN, GITHUB_REPOSITORY, GITHUB_SHA mellett):
     node mobile/release.js add <címke> <fájl…>        a kiadás létrehozása, ha még nincs (szövege: NOTES), és a fájlok feltöltése
     node mobile/release.js latest <címke> <fájlnév…>  ha a felsorolt fájlok mind fent vannak, ez lesz a legfrissebb kiadás */
'use strict';
const cp=require('child_process'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const TRIES=5,WAIT_MS=10e3,CALL_MS=10*60e3;   // próbálkozás, a szünet lépcsője, egy gh-hívás leghosszabb ideje
// a build sorszáma a címkéből (v8.68-b324 → 324)
const num=tag=>+(/-b(\d+)$/.exec(tag||'')||[])[1]||0;
const sha256=f=>'sha256:'+crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
/* gh(…paraméterek) → a kimenete, hibánál kivétel; wait(ms); log(szöveg) */
const make=({gh,wait,log,repo,sha})=>{
 const get=p=>{try{return JSON.parse(gh('api','repos/'+repo+'/releases/'+p))}catch(e){if(/HTTP 404/.test(e.message))return null;throw e}};
 const retry=(what,f)=>{for(let i=1;;i++){try{return f()}catch(e){if(i>=TRIES)throw e;
  const s=WAIT_MS*i;log('::warning::'+what+' nem sikerült ('+String(e.message).trim().split('\n').pop().slice(0,200)+'), újra '+s/1e3+' mp múlva');wait(s)}}};
 const asset=(r,n)=>(r&&r.assets||[]).find(a=>a.name===n&&a.state==='uploaded');
 return{
  add(tag,files,notes){
   retry('A kiadás létrehozása',()=>{if(!get('tags/'+tag))gh('release','create',tag,'-R',repo,'--target',sha,'--title','DrillBear™ '+tag,'--notes',notes||'','--latest=false')});
   for(const f of files){const n=path.basename(f),size=fs.statSync(f).size,sum=sha256(f);
    retry(n+' feltöltése',()=>{gh('release','upload',tag,f,'-R',repo,'--clobber');const a=asset(get('tags/'+tag),n);
     if(!a||a.size!==size||a.digest&&a.digest!==sum)throw new Error('a feltöltött fájl hiányzik vagy nem ép')});
    log('fent van: '+n+' ('+size+' bájt)')}},
  latest(tag,names){retry('A „legfrissebb” jelzés',()=>{
   const r=get('tags/'+tag),miss=names.filter(n=>!asset(r,n));if(miss.length)throw new Error('hiányzik a kiadásból: '+miss.join(', '));
   const now=(get('latest')||{}).tag_name;if(now===tag)return;
   if(num(now)>num(tag)){log('::notice::A legfrissebb kiadás már újabb ('+now+'), ezt nem írom felül.');return}
   gh('release','edit',tag,'-R',repo,'--latest');
   if((get('latest')||{}).tag_name!==tag)throw new Error('a jelzés még nem állt át');
   log('a legfrissebb kiadás: '+tag)})}}};
module.exports={make,num};
if(require.main===module){
 const [cmd,tag,...rest]=process.argv.slice(2),E=process.env;
 if(!['add','latest'].includes(cmd)||!num(tag)||!rest.length||!E.GITHUB_REPOSITORY||!E.GITHUB_SHA){console.error('Használat: node mobile/release.js add|latest <címke> <fájl…>');process.exit(2)}
 const R=make({repo:E.GITHUB_REPOSITORY,sha:E.GITHUB_SHA,log:s=>console.log(s),wait:ms=>Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0,ms),
  gh:(...a)=>cp.execFileSync('gh',a,{encoding:'utf8',timeout:CALL_MS,maxBuffer:1e8,stdio:['ignore','pipe','pipe']})});
 try{R[cmd](tag,rest,E.NOTES)}catch(e){console.error('::error::'+String(e.message).trim().replace(/\n/g,' | '));process.exit(1)}
}
