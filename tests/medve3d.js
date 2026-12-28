/* Körbejárható gép: a /medve/ oldal, amelyre a Facebook-bejegyzés visz. A játéktól független: saját betűi, képei, 3D modellje és magyar–angol szövege van.
   A játék sw.js-e a megnyitott oldalt is eltárolja: a medve/ mappa módosításakor is emeld a V-t, különben a visszatérő játékos a régit látja. */
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm'),D=path.join(__dirname,'..','medve'),rd=f=>fs.readFileSync(path.join(D,f),'utf8'),size=f=>fs.statSync(path.join(D,f)).size;
const all=(s,re)=>[...s.matchAll(re)].map(m=>m[1]),SITE='https://drillbear.vercel.app/medve/';
const glb=()=>{const b=fs.readFileSync(path.join(D,'model/medve.web.glb'));return{b,J:JSON.parse(b.subarray(20,20+b.readUInt32LE(12)))}};
// a modulokból csak a tiszta rész kell: import nélkül, sima szkriptként
const load=(f,names)=>{const c=vm.createContext({Math,Array,Matrix4:function(){},Vector3:function(){}});vm.runInContext(rd(f).replace(/^import .*$/gm,'').replace(/^export /gm,'')+'\n;OUT={'+names+'}',c);return c.OUT};
module.exports=({group,t,eq,near,ok,boot})=>{
group('v8.04) Körbejárható gép: a /medve/ oldal');
t('minden hivatkozott fájl megvan, és az oldal kizárólag a saját mappájából tölt',()=>{const bad=[],see=(dir,u,from)=>{const p=path.posix.normalize(path.posix.join(dir,u.split(/[?#]/)[0]));if(/^(https?:)?\/\//.test(u)||p.startsWith('..')||!fs.existsSync(path.join(D,p)))bad.push(from+' → '+u)};
 for(const u of all(rd('index.html'),/(?:src|data-model)="([^"]+)"/g).concat(all(rd('index.html'),/<link[^>]+href="([^"]+)"/g).filter(u=>!u.startsWith('https://drillbear.vercel.app/'))))see('',u,'index.html');
 for(const u of all(rd('medve.css'),/url\(([^)]+)\)/g))see('',u,'medve.css');for(const f of fs.readdirSync(path.join(D,'js')))for(const u of all(rd('js/'+f),/(?:from|import\()\s*'([^']+)'/g))see('js',u,'js/'+f);
 for(const u of all(rd('js/app.js'),/'(img\/[^']+)'/g))see('',u,'js/app.js');eq(bad,[])});
t('a linkre készülő nagy kép magyarul és angolul is létezik, 1200 × 630-as',()=>{for(const f of['index.html','en.html']){const u=(/property="og:image" content="([^"]+)"/.exec(rd(f))||[])[1]||'';ok(u.startsWith(SITE),f+': '+u);const b=fs.readFileSync(path.join(D,u.slice(SITE.length)));
 let i=2;while(i<b.length&&!(b[i+1]>=0xC0&&b[i+1]<=0xC2))i+=2+b.readUInt16BE(i+2);eq([b.readUInt16BE(i+7),b.readUInt16BE(i+5)],[1200,630],u)}});
t('a betöltés százaléka a fájlok valódi méretéből számol; a modell ép glTF 2.0',()=>{const m=/data-model="([^"]+)" data-size="(\d+)"/.exec(rd('index.html'));eq(+m[2],size(m[1]));
 const L=[...rd('js/app.js').matchAll(/\['(img\/[^']+)', (\d+)\]/g)];ok(L.length>=3);for(const q of L)eq(+q[2],size(q[1]),q[1]);
 const {b,J}=glb();eq([b.toString('latin1',0,4),b.readUInt32LE(4),b.readUInt32LE(8)],['glTF',2,b.length]);for(const x of['plate_hu','plate_en'])ok(J.images.some(i=>i.name===x),x)});
t('magyar és angol szöveg: ugyanazok a kulcsok, üres szöveg nélkül',()=>{const T=load('js/text.js','T:TEXT').T,keys=(o,p='')=>Object.keys(o).flatMap(k=>{const v=o[k];if(typeof v==='string')ok(v.trim(),p+k);return v&&typeof v==='object'?keys(v,p+k+'.'):[p+k+':'+typeof v]});eq(keys(T.en),keys(T.hu));ok(keys(T.hu).length>40)});
t('a csúszkák a modell létező részeit mozgatják; a futómű számai végig végesek, és a test legfeljebb süllyed',()=>{const {J}=glb(),N=new Set(J.nodes.map(n=>n.name)),s=rd('js/pose.js');for(const n of new Set(all(s,/set\('(\w+)', /g)))ok(N.has(n),n);
 const K=J.scenes[0].extras.kin,kin=load('js/pose.js','kin').kin;let last=Infinity;for(let q=0;q<=1.0001;q+=.05){const k=kin(K,q);for(const x in k)ok(Number.isFinite(k[x]),x+' '+q);ok(k.hull<=last+1e-9,'süllyed '+q);last=k.hull}ok(kin(K,0).axle-kin(K,1).axle>1.6,'1,6 m emelés, utána még behúzódik a testbe')});
};
