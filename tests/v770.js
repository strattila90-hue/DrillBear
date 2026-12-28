'use strict';
/* v7.70: az app (APK) magától frissül (mobile/shim/native-app.js, ApkUpdater.java). A shimet csonkolt Capacitorral, igazi hálózat nélkül futtatjuk.
   A shim aszinkron, a tests/run.js viszont szinkron: ezért ezek külön folyamatban futnak (node tests/v770.js), az eredményt innen olvassuk. */
const fs=require('fs'),path=require('path'),vm=require('vm'),cp=require('child_process'),rd=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
module.exports=({group,t,ok})=>{
group('Z190) v7.70: az app magától frissül');
const r=cp.spawnSync(process.execPath,[__filename],{encoding:'utf8',timeout:60e3});let R=[];try{R=JSON.parse(r.stdout)}catch(e){}
t('a frissítő próbái lefutottak',()=>ok(R.length>=8,(r.stderr||'').slice(0,300)));
for(const [n,e] of R)t(n,()=>{if(e)throw new Error(e)});
t('natív rész: engedély csak a GitHubos appban, saját csomag és nagyobb sorszám ellenőrizve, a rendszer kérdésénél visszalép',()=>{const j=rd('mobile/android/app/src/github/java/hu/strattila90/corequest/ApkUpdater.java'),E='UPDATE_PACKAGES_WITHOUT_USER_ACTION';
 ok(rd('mobile/android/app/src/main/AndroidManifest.xml').includes(E));ok(new RegExp(E+'" tools:node="remove"').test(rd('mobile/android/app/src/play/AndroidManifest.xml')));ok(rd('mobile/play-check.sh').includes(E));
 ok(/getPackageName\(\)\.equals\(p\.packageName\)/.test(j));ok(/c <= installed\(\)/.test(j));ok(/STATUS_PENDING_USER_ACTION\) drop/.test(j));ok(/USER_ACTION_NOT_REQUIRED/.test(j));ok(j.indexOf('putLong(TRIED')<j.indexOf('s.commit('));ok(!/http:\/\//.test(j))});
};
// ---- külön folyamatban: a próbák
const T=[],eq=(a,b,m)=>{if(JSON.stringify(a)!==JSON.stringify(b))throw new Error((m||'')+' várt: '+JSON.stringify(b)+' kapott: '+JSON.stringify(a))},ok=(c,m)=>{if(!c)throw new Error(m||'feltétel hamis')};
const tick=async()=>{for(let i=0;i<60;i++)await Promise.resolve()};
// o: a telefon és a kiadás állapota; a visszaadott napló (log) a natív hívásokat és a kérdéseket gyűjti
const mk=async(o={})=>{const log=[],LSV=o.ls||{},tm=[],ev={};let now=0;const st={native:217,silent:true,tried:0,hidden:false,apk:true,nat:219,build:221,web:221,commit:'status 1',idle:true,...o};
 const APK={info:async()=>({free:st.free,versionCode:st.native,silent:st.silent,tried:st.tried}),fetch:async a=>{log.push('fetch '+a.code);if(st.fail)throw new Error('HTTP 500');st.sum=a.sum;return{versionCode:st.web}},commit:async()=>{log.push('commit');return{ok:false,why:st.commit}},install:async()=>log.push('install'),addListener:async()=>null};
 const UPD={getFailedUpdate:async()=>st.hang?new Promise(()=>{}):st.failed?{bundle:{version:st.failed}}:null,notifyAppReady:async a=>{st.ready=(st.ready||0)+1;const b={version:'b'+(st.cur0||st.build),status:st.sts||'pending'};/* a bővítmény a jelzés ELŐTTI állapotot adja vissza (8.54.2) */
  const g=sb.__CAPGO_READY_GEN!==undefined?sb.__CAPGO_READY_GEN:a&&a.loadGeneration;if(!st.gen||g===st.gen)st.sts='success';return{bundle:b}},addListener:async(n,f)=>{st.dlev=f},list:async()=>({bundles:st.bundles||[]}),delete:async a=>log.push('delete '+a.id),download:async()=>{if(st.dl)return st.dl(st);return{id:'x'}},next:async()=>log.push('next'),set:async()=>log.push('set')};
 const assets=[{name:'web-b'+st.web+'.zip',browser_download_url:'w'},{name:'websum-b'+st.web+'-'+'a'.repeat(64)+'.txt'},{name:'policy-w0-a0.txt'},{name:'native-00ff-b'+st.nat+'.txt'}];if(st.apk)assets.push({name:'DrillBear.apk',browser_download_url:'https://x/a.apk'});
 const document={get hidden(){return st.hidden},getElementById:()=>null,addEventListener:(n,f)=>{ev[n]=f}};
 const sb={console,document,navigator:{onLine:!o.off},Date,Promise,Object,String,Error,localStorage:{getItem:k=>k in LSV?LSV[k]:null,setItem:(k,v)=>{LSV[k]=v}},setTimeout:(f,d)=>{const x=[f,now+d];tm.push(x);return x},clearTimeout:x=>{const i=tm.indexOf(x);if(i>=0)tm.splice(i,1)},setInterval:()=>{},fetch:async()=>{log.api=(log.api||0)+1;if(o.off)throw new TypeError('Failed to fetch');return st.api?{ok:false,status:st.api}:{ok:true,status:200,json:async()=>({assets})}},
  MM2:{on:()=>st.menu!==false,get cur(){return st.cur||null}},DIAG:{get busy(){return !!st.diag}},
  S:{get st(){return st.idle?'idle':'D'}},save:()=>log.push('save'),toast:()=>{},NAT:{ask:(m,k,f)=>{log.push('ask');sb.yes=f}},
  NAPP:{build:st.build,C:{getPlatform:()=>st.ios?'ios':'android'},P:n=>n==='ApkUpdater'?(st.noApk?null:APK):n==='CapacitorHttp'?(st.http?{get:async a=>st.http(a.url)}:null):UPD,t:hu=>hu}};
 sb.window=sb;vm.createContext(sb);vm.runInContext(rd('mobile/shim/update-core.js')+rd('mobile/shim/native-app.js'),sb);
 const run=async()=>{for(let i=0;i<60&&tm.length;i++){tm.sort((a,b)=>a[1]-b[1]);const x=tm.shift();now=x[1];x[0]();await tick()}};/* időrendben, képzelt órával */
 await run();return{log,st,ev,run,LSV,sb,hide:async()=>{st.hidden=true;ev.visibilitychange();await tick()}}};
module.exports.mk=mk;if(require.main!==module)return;
T.push(['új natív rész, Android 12+: a háttérben letölti, kérdés nélkül; telepíteni csak akkor kezdi, amikor az app a háttérbe kerül, mentés után',async()=>{const g=await mk();eq(g.log.join(),'fetch 221');await g.hide();eq(g.log.join(),'fetch 221,save,commit')}]);
T.push(['ha a natív rész változatlan, vagy az APK még nincs a kiadásban, vagy iOS / régi app fut: nem történik semmi',async()=>{for(const o of[{native:219},{native:221},{apk:false},{ios:true},{noApk:true},{nat:0}]){const g=await mk(o);eq(g.log.join(),'',JSON.stringify(o));await g.hide();ok(!g.log.includes('commit'),JSON.stringify(o))}}]);
T.push(['ha a csendes telepítés nem lehetséges, verziónként egyszer kérdez; igennél a szokásos telepítő nyílik',async()=>{const ls={},g=await mk({silent:false,ls});eq(g.log.join(),'ask');g.sb.document.body={appendChild(){}};eq(ls['cq-apk-ask'],'219');
 eq((await mk({silent:false,ls})).log.join(),'','másodszor nem kérdez');eq((await mk({silent:false,ls,nat:230,web:230,build:230})).log.join(),'ask','újabb verziónál ismét')}]);
T.push(['fúrás közben nem kérdez, csak ha a gép áll',async()=>{const g=await mk({silent:false,idle:false});eq(g.log.join(),'');g.st.idle=true;await g.run();eq(g.log.join(),'ask')}]);
T.push(['ha a rendszer jóváhagyást kért volna (tried), nem próbálja újra csendben, hanem kérdez',async()=>{eq((await mk({tried:219})).log.join(),'ask');eq((await mk({tried:218})).log.join(),'fetch 221')}]);
T.push(['ha a játékos gyorsan visszajön, a következő háttérbe kerüléskor újra próbálja; más hibánál nem ismétli',async()=>{let g=await mk({commit:'visible'});await g.hide();await g.hide();eq(g.log.filter(x=>x==='commit').length,2);g=await mk();await g.hide();await g.hide();eq(g.log.filter(x=>x==='commit').length,1)}]);
T.push(['hibás letöltés: nem telepít, nem kérdez és nem dob hibát',async()=>{const g=await mk({fail:1});eq(g.log.join(),'fetch 221');await g.hide();ok(!g.log.includes('commit'))}]);
T.push(['a játékcsomag frissítése változatlan: letölti, és álló gépnél átvált',async()=>{const g=await mk({build:200,native:219});eq(g.log.join(),'save,set')}]);
// v7.76: a régi és az új verzió nem váltogathatja egymást
T.push(['v7.78: a hibás csomagot aznap nem próbálja újra; másnap és újabb verziónál igen',async()=>{const ls={},o={build:200,native:219,ls};eq((await mk(o)).log.join(),'save,set');
 eq((await mk({...o,failed:'b221'})).log.join(),'','hibás');eq(ls['cq-upd-bad'].split(':')[0],'221');ls['cq-upd-try']='221:'+(Date.now()-60*60e3)+':1';for(let i=0;i<3;i++)eq((await mk(o)).log.join(),'','később is '+i);
 eq((await mk({...o,web:222})).log.join(),'save,set','újabb verzió');const y=Date.now()-25*36e5;ls['cq-upd-try']='221:'+y+':1';ls['cq-upd-bad']='221:'+y;eq((await mk(o)).log.join(),'save,set','másnap')}]);
T.push(['v7.78: a félbeszakadt váltást 10 perc múlva újra próbálja, naponta legfeljebb háromszor; régi és sérült jegy sem akasztja meg',async()=>{const ls={},o={build:200,native:219,ls},back=()=>{const a=ls['cq-upd-try'].split(':');a[1]=Date.now()-11*60e3;ls['cq-upd-try']=a.join(':')};
 for(let i=1;i<4;i++){eq((await mk(o)).log.join(),'save,set',i+'. próba');eq(ls['cq-upd-try'].split(':')[2],String(i));eq((await mk(o)).log.join(),'','rögtön utána');back()}eq((await mk(o)).log.join(),'','negyedszer nem');
 ls['cq-upd-try']='221:'+(Date.now()-60*60e3);eq((await mk(o)).log.join(),'save,set','a v7.76 jegye');ls['cq-upd-try']='hibás';eq((await mk(o)).log.join(),'save,set','sérült jegy');
 eq((await mk({...o,ls:{},hang:1})).log.join(),'save,set','ha a frissítő nem válaszol')}]);
T.push(['játék közben, nyitott ablaknál és mérésnél nem vált; a főmenüben vagy a háttérben igen',async()=>{for(const o of[{menu:false},{cur:'set'},{diag:true},{cur:'teszt'}]){const g=await mk({build:200,native:219,...o});eq(g.log.join(),'',JSON.stringify(o));await g.hide();eq(g.log.join(),o.diag||o.cur==='teszt'?'':'save,set','háttérben '+JSON.stringify(o));
 g.st.hidden=false;g.st.menu=true;g.st.cur=null;g.st.diag=false;await g.run();eq(g.log.join(),'save,set','utána a menüben '+JSON.stringify(o))}}]);
T.push(['v7.81: az „elindultam” jelzést addig küldi, amíg a frissítő el nem fogadja; csomagváltás után a régi lap már nem jelez',async()=>{eq((await mk({native:219})).st.ready,2,'a második válasz már igazolja');ok((await mk({build:200,native:219})).st.ready<=2)}]);
T.push(['v7.81: ha a frissítő a lap sorszáma miatt nem fogadja el a jelzést, a játék megtalálja a jót, és nem áll vissza a régi verzió',async()=>{for(const gen of[1,2,7]){const g=await mk({native:219,gen});eq(g.st.sts,'success','sorszám '+gen);ok(g.st.ready<16,'időben')}
 const g=await mk({native:219,gen:3,cur0:999});ok(g.st.sts!=='success','másik csomag nevében nem jelezhet')}]);
T.push(['v7.81: a csendes APK-csere nem hozhat vissza régebbi játékot: a futó és a váró csomagnál régebbi APK-t nem telepít',async()=>{const g=await mk();eq(g.log.join(),'fetch 221','a kiadás saját APK-ját kéri, nem a natív rész legkisebbikét');
 const h=await mk({build:221,web:222,menu:false});eq(h.log.join(),'fetch 222');h.sb.NAPP.build=223;await h.hide();ok(!h.log.includes('commit'),'régebbi APK')}]);
(async()=>{const R=[];for(const [n,f] of T){let e='';try{await f()}catch(x){e=x.message}R.push([n,e])}process.stdout.write(JSON.stringify(R))})();
