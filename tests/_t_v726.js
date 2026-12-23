'use strict';
// v5.88: a fejlesztési ágak 10 szintesek; a régi i. szint most i+UP[k] (alájuk rozsdás kezdőszintek kerültek – index.html UPOFF)
const UP={d:2,h:3,f:3,t:2,c:2,g:2};
/* Futtatás: node tests/run.js   (nincs külső függőség). Logikát és kivételeket ellenőriz – megjelenést, érintést, hangot nem. */
const {boot:boot0}=require('./harness');
// a mechanika-tesztek a régi kezdőgéppel (gőzgép, acélpáncél, acélfogas fej …) indulnak; a rozsdás 1. szintű kezdést a {rusty:1} kéri
// rögzített világmag (gáz- és vízzsebek): a teszt-világ determinisztikus; a betöltött mentés (o.store) a saját magját tartja (7b-4)
const {GAS_FREE_SEED}=require('./harness');
const boot=(o={})=>{if(!o.store&&o.seed===undefined)o=Object.assign({},o,{seed:GAS_FREE_SEED});const g=boot0(o);if(!o.store&&!o.rusty){const S=g.T.S;for(const k in UP)S.u[k]=UP[k];S.hf=S.u.f}return g};
let pass=0,fail=0;const only=process.argv[2]&&!/^\d+\/\d+$/.test(process.argv[2])?process.argv[2]:undefined;let grp='',gi=-1;const SH=(process.env.SHARD||(/^\d+\/\d+$/.test(process.argv[2]||'')?process.argv[2]:'')).split('/').map(Number);const shardOn=SH.length===2&&SH[1]>0;
const group=n=>{grp=n;gi++;console.log('\n'+n)};
function t(name,fn){if(only&&!grp.toLowerCase().includes(only.toLowerCase()))return;if(shardOn&&gi%SH[1]!==SH[0])return;try{fn();pass++;console.log('  ✓',name)}catch(e){fail++;console.log('  ✗',name,'→',e.message)}}
const eq=(a,b,m)=>{if(JSON.stringify(a)!==JSON.stringify(b))throw new Error((m||'')+' várt: '+JSON.stringify(b)+' kapott: '+JSON.stringify(a))};
const near=(a,b,e,m)=>{if(!(Math.abs(a-b)<=e))throw new Error((m||'')+' várt ≈ '+b+' kapott: '+a)};
const ok=(c,m)=>{if(!c)throw new Error(m||'feltétel hamis')};
const legacy=(x={})=>JSON.stringify(Object.assign({cash:123456,depth:0,st:'idle',fuel:250,hp:93,u:{d:1,h:1,t:1,c:1},cg:{'Kőszén':12.5},fin:{},disc:{'Római ezüstdénár':1},max:812,t:1.7e12,log:['régi'],set:{vol:30,sc:600,auto:0},won:0,x:0,tr:[],tn:[[0,0,0,812]]},x));

require('./v726')({group,t,eq,near,ok,boot});console.log('v726',pass,'ok',fail,'hiba')
