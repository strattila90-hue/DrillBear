'use strict';
/* A GitHub-kiadás sorrendje (mobile/release.js, .github/workflows/mobile.yml): a letöltési link mindig teljes kiadásra mutat.
   A gh parancsot egy emlékezetbeli GitHub helyettesíti, amely kérésre hibázik. */
const fs=require('fs'),path=require('path'),os=require('os'),ROOT=path.join(__dirname,'..'),rd=f=>fs.readFileSync(path.join(ROOT,f),'utf8');
module.exports=({t,ok,eq,group})=>{
const RL=require('../mobile/release.js');
group('Kiadás (mobile/release.js)');
const DIR=fs.mkdtempSync(path.join(os.tmpdir(),'db-rel-'));process.on('exit',()=>fs.rmSync(DIR,{recursive:true,force:true}));
const file=(n,s)=>{const f=path.join(DIR,n);fs.writeFileSync(f,s||n);return f};
const WEB=['latest.json','web-b324.zip'].map(n=>file(n)),APK=['DrillBear.apk','CoreQuest.apk','apk.json'].map(n=>file(n)),NEED=[...WEB,...APK].map(f=>path.basename(f)),T='v8.68-b324',OLD='v8.68-b323';
// fail(parancs) → igaz: ez a hívás hibázik; cut: az első feltöltés csonka
const hub=(o={})=>{const H={rel:{[OLD]:[]},latest:OLD,calls:[],waits:[],log:[]};
 const gh=(...a)=>{H.calls.push(a.join(' '));if(o.fail&&o.fail(a.join(' ')))throw new Error('gh: Server Error (HTTP 502)');
  const no=()=>{throw new Error('gh: Not Found (HTTP 404)')};
  if(a[0]==='api'){const p=a[1].replace('repos/x/y/releases/','');const tag=p==='latest'?H.latest:p.replace('tags/','');return H.rel[tag]?JSON.stringify({tag_name:tag,assets:H.rel[tag]}):no()}
  if(a[1]==='create'){if(H.rel[a[2]])throw new Error('already exists');H.rel[a[2]]=[];if(!a.includes('--latest=false'))H.latest=a[2];return''}
  if(a[1]==='upload'){const L=H.rel[a[2]]||no(),f=a[3],m=path.basename(f),s=fs.readFileSync(f);const i=L.findIndex(q=>q.name===m);if(i>=0)L.splice(i,1);
   const cut=o.cut&&!H.cut;if(cut)H.cut=1;L.push({name:m,state:'uploaded',size:cut?1:s.length,digest:'sha256:'+require('crypto').createHash('sha256').update(s).digest('hex')});return''}
  if(a[1]==='edit'){if(!H.rel[a[2]])no();if(a.includes('--latest'))H.latest=a[2];return''}
  throw new Error('ismeretlen: '+a.join(' '))};
 H.r=RL.make({gh,wait:ms=>H.waits.push(ms),log:s=>H.log.push(s),repo:'x/y',sha:'abc'});return H};
const bad=f=>{try{f()}catch(e){return e.message}return''};
t('a játékcsomag feltöltése után a link még az előző kiadásra mutat, az APK után vált át',()=>{const H=hub();H.r.add(T,WEB,'szöveg');eq(H.latest,OLD);H.r.add(T,APK);eq(H.latest,OLD);H.r.latest(T,NEED);eq(H.latest,T);eq(H.rel[T].length,5);eq(H.waits.length,0);ok(H.calls.some(c=>/^release create .*--target abc .*--latest=false/.test(c)))});
t('átmeneti GitHub-hibánál magától újrapróbálja, egyre hosszabb szünettel',()=>{const seen=new Set(),H=hub({fail:c=>!seen.has(c)&&!!seen.add(c)});/* minden művelet először hibázik */H.r.add(T,WEB,'x');H.r.add(T,APK);H.r.latest(T,NEED);eq(H.latest,T);eq(H.rel[T].length,5);ok(H.waits.length>=5&&H.log.some(s=>/^::warning::/.test(s)));const G=hub({fail:c=>/upload/.test(c)});bad(()=>G.r.add(T,WEB,'x'));eq(G.waits,[10e3,20e3,30e3,40e3])});
t('ha az APK feltöltése végleg elbukik, a lépés hibával áll meg, és a régi kiadás marad a legfrissebb',()=>{const H=hub({fail:c=>/upload .*DrillBear\.apk/.test(c)});H.r.add(T,WEB,'x');ok(/502/.test(bad(()=>H.r.add(T,APK))));eq(H.latest,OLD);ok(/DrillBear\.apk/.test(bad(()=>H.r.latest(T,NEED))),'hiányos kiadás nem lehet a legfrissebb');eq(H.latest,OLD)});
t('csonkán felért fájlt újra feltölt',()=>{const H=hub({cut:1});H.r.add(T,WEB,'x');eq(H.rel[T].length,WEB.length);for(const f of WEB)eq(H.rel[T].find(a=>a.name===path.basename(f)).size,fs.statSync(f).size);eq(H.waits.length,1)});
t('régi futás újraindítása nem írja felül az újabb kiadást; az első kiadás is működik',()=>{const H=hub();H.rel['v8.69-b330']=[];H.latest='v8.69-b330';H.r.add(T,WEB,'x');H.r.add(T,APK);H.r.latest(T,NEED);eq(H.latest,'v8.69-b330');const G=hub();delete G.rel[OLD];G.latest='';G.r.add(T,WEB,'x');G.r.add(T,APK);G.r.latest(T,NEED);eq(G.latest,T);eq([RL.num('v8.68-b324'),RL.num('v8.9-b1000'),RL.num(''),RL.num(undefined)],[324,1000,0,0])});
t('a munkafolyamat: csak az APK utáni lépés állítja a „legfrissebb” jelzést, teljes listával',()=>{const y=rd('.github/workflows/mobile.yml'),cut=(a,b)=>y.slice(y.indexOf('\n  '+a+':\n'),b?y.indexOf('\n  '+b+':\n'):undefined),w=cut('web','android'),a=cut('android','play'),i=cut('ios');
 ok(!/action-gh-release|make_latest/.test(y));for(const q of[w,a,i])ok(/node mobile\/release\.js add "\$TAG" dist\/\*/.test(q)&&/GH_TOKEN/.test(q)&&/if: env\.DO_RELEASE == 'true'/.test(q));ok(!/release\.js latest/.test(w+i));
 ok(a.indexOf('release.js latest')>a.indexOf('release.js add')&&a.indexOf('release.js add')>a.indexOf('gradlew'));for(const n of['latest.json','web-b$BUILD_NUMBER.zip','DrillBear.apk','CoreQuest.apk','apk.json'])ok(new RegExp('release\\.js latest .*'+n.replace(/[.$]/g,'\\$&')).test(a),n)});
};
