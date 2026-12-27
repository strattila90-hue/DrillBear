/* DrillUp – önfrissítés: csak a GitHubról letölthető appban (APK / iOS). A Google Play-változatba NEM kerül be (a Play tiltja).
   A copy-web.js illeszti be a www/index.html elejére a native-common.js után, a weboldalra nem kerül.
   - Frissítés gomb: a GitHub legújabb kiadásából letölti az új játék-csomagot (web-bN.zip) és újraindul vele (mentés megmarad);
     ha a játék friss, felajánlja az app (APK) frissítését is (ApkUpdater natív bővítmény -> Android telepítő)
   - automatikus frissítés (v6.04, v7.76): induláskor, visszatéréskor és játék közben 5 percenként ellenőriz, a háttérben letölti az új
     csomagot, és csak a nyugvó főmenüben vagy a háttérben vált át rá: játék, mérés és üzenetírás közben soha. A hibás csomagot
     egy napig nem próbálja újra, a félbeszakadt váltást igen, naponta legfeljebb háromszor (különben a régi és az új verzió felváltva töltődne be)
   - az app (APK) magától is frissül (v7.70), ha a natív rész változott: Android 12-től a háttérben letölti, és csendben telepíti, amikor az app
     a háttérben van; ha ez nem megy (régebbi Android, nincs engedély, a rendszer jóváhagyást kér), a játék verziónként egyszer felajánlja
   - kényszerített frissítés: a kiadásban lévő policy-w<minWeb>-a<minApk>.txt szerint a túl régi csomag/app nem indul frissítés nélkül */
(function(W){
'use strict';
const N=W.NAPP;if(!N)return;/* a közös rész: mobile/shim/native-common.js */
const NA=N,C=N.C,P=N.P,t=N.t;
const REPO='strattila90-hue/DrillBear';
const UPD=P('CapacitorUpdater');
const say=m=>{try{if(typeof W.toast==='function')W.toast(m)}catch(e){}};

const LS={get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}}};
// a frissítő tudja: ez a csomag rendben elindult (különben 30 mp után visszaáll az előzőre)
// v7.81: addig jelzünk, amíg a frissítő vissza nem igazolja (status: success). A jelzés elveszhet, vagy a frissítő (8.54) a lap
// sorszáma (loadGeneration) miatt szó nélkül eldobhatja; ilyenkor, ha tényleg ez a csomag fut, sorban végigpróbáljuk a sorszámokat.
// A válasz a jelzés előtti állapot, ezért a siker csak a következő jelzésből látszik: a próba a GEN_FROM-adik jelzéssel indul.
const READY_MS=1e3,READY_MAX=28,GEN_FROM=3;let gone=false,acked=false,mine=false,pings=0,pingT=0;/* csomagváltás után a régi lap már nem jelezhet az új helyett */
const ready=()=>{pingT=0;if(gone||acked||!UPD||pings>=READY_MAX)return;const n=++pings,g=n-GEN_FROM+1;let o;
 if(g>0&&mine){W.__CAPGO_READY_GEN=g;o={loadGeneration:g}}
 try{UPD.notifyAppReady(o).then(r=>{const b=r&&r.bundle;if(!b)return;mine=b.version==='b'+NA.build;if(b.status==='success')acked=true;
  if(mine)LS.set('cq-upd-rdy',NA.build+':'+(acked?'igen':'nem')+':'+n)}).catch(()=>{})}catch(e){}
 pingT=setTimeout(ready,READY_MS)};
ready();

// --- a legújabb kiadás: játékcsomag (web-bN.zip), app (DrillBear.apk) és a kényszer-szabály (policy-w<minWeb>-a<minApk>.txt) ---
const APK=P('ApkUpdater');
const android=()=>{try{return C.getPlatform()==='android'}catch(e){return false}};
async function newest(){
 const r=await fetch('https://api.github.com/repos/'+REPO+'/releases/latest',{cache:'no-store',headers:{Accept:'application/vnd.github+json'}});
 if(!r.ok)throw new Error('HTTP '+r.status);
 const rel=await r.json();let best=null,apk='',minWeb=0,minApk=0,nat=0;const sums={};
 for(const a of rel.assets||[]){const n=a.name||'';let m;
  if(m=/^web-b(\d+)\.zip$/.exec(n)){if(!best||+m[1]>best.n)best={n:+m[1],url:a.browser_download_url}}
  else if(n==='DrillBear.apk'||n==='CoreQuest.apk'&&!apk)apk=a.browser_download_url;/* a régi név a korábbi kiadásokhoz */
  else if(m=/^websum-b(\d+)-([0-9a-f]{64})\.txt$/.exec(n))sums[m[1]]=m[2];
  else if(m=/^policy-w(\d+)-a(\d+)\.txt$/.exec(n)){minWeb=+m[1];minApk=+m[2]}
  else if(m=/^native-[0-9a-f]+-b(\d+)\.txt$/.exec(n))nat=+m[1]}// v7.31: ettől a buildtől változatlan a natív app
 return best&&Object.assign(best,{apk,minWeb,minApk,nat,sum:sums[best.n]||''});
}
// az app (APK) saját sorszáma; régi app (a bővítmény előtti) -> 0
async function nativeCode(){if(!APK||!android())return 0;try{return +(await APK.info()).versionCode||0}catch(e){return 0}}
NA.native=0;nativeCode().then(v=>NA.native=v);

// --- teljes képernyős, nem bezárható ablak a kötelező frissítéshez ---
function wall(title,body,btns){let o=document.getElementById('updWall');if(!o){o=document.createElement('div');o.id='updWall';
  o.style.cssText='position:fixed;inset:0;z-index:200;display:flex;align-items:center;justify-content:center;padding:24px;background:rgba(8,6,4,.94);color:#f3e7d2;font:15px Georgia,serif;text-align:center';document.body.appendChild(o)}
 o.innerHTML='<div style="max-width:340px"><div style="font-size:42px;margin-bottom:8px">{i:arrU}</div><b style="font-size:20px;color:#ffc65a">'+title+'</b><p id="updMsg" style="opacity:.9;line-height:1.45">'+body+'</p><div style="display:flex;flex-direction:column;gap:10px">'+
  (btns||[]).map((b,i)=>'<button data-i="'+i+'" style="padding:14px;border-radius:12px;border:0;font:700 15px Georgia,serif;'+(i?'background:#3a3129;color:#f3e7d2':'background:linear-gradient(#ffcd5a,#e8860f);color:#2a1604')+'">'+b[0]+'</button>').join('')+'</div></div>';
 o.querySelectorAll('button').forEach(el=>el.onclick=()=>btns[+el.dataset.i][1]());return o}
const wmsg=m=>{const e=document.getElementById('updMsg');if(e)e.textContent=m};

// --- játékcsomag: letöltés és azonnali indítás ---
let busy=false,pending=null;
// a csomag letöltése; ha ez a verzió már le van töltve (pl. az automatikus frissítés már behozta), azt használja – a frissítő a dupla letöltést elutasítja
async function getBundle(best){const v='b'+best.n;
 try{const l=await UPD.list();const ex=((l&&l.bundles)||[]).find(b=>b.version===v&&b.status!=='error'&&b.status!=='deleted');if(ex)return ex}catch(e){}
 if(!best.sum)throw new Error(t('a kiadásban nincs ellenőrzőösszeg','the release has no checksum'));
 try{return await UPD.download({url:best.url,version:v,checksum:best.sum})}
 catch(e){try{const l=await UPD.list();const ex=((l&&l.bundles)||[]).find(b=>b.version===v);if(ex)return ex}catch(_){}throw e}}
async function applyWeb(best){try{if(typeof W.save==='function')W.save()}catch(e){}const b=await getBundle(best);gone=true;await UPD.set({id:b.id})}
// érthető hibaüzenet a valódi okkal
function why(e){const m=String(e&&(e.message||e.code||e)||'');if(/403|rate/i.test(m))return t('a GitHub átmenetileg korlátozza a lekérdezéseket – próbáld pár perc múlva','GitHub is rate-limiting requests – try again in a few minutes');
 if(/HTTP 404/.test(m))return t('nincs kiadás','no release found');if(!navigator.onLine)return t('nincs internetkapcsolat','no internet connection');return t('hiba: ','error: ')+m.replace(/https?:\/\/\S+/g,'').slice(0,120)}

// --- app (APK): letöltés + Android telepítő; régi appban (bővítmény nélkül) a böngésző tölti le ---
NA.apk=async(url,forced)=>{
 url=url||'https://github.com/'+REPO+'/releases/latest/download/DrillBear.apk';
 try{if(typeof W.save==='function')W.save()}catch(e){}
 if(!APK||!android()){location.href=url;return}
 let h=null;try{h=await APK.addListener('progress',e=>wmsg(t('Letöltés: ','Downloading: ')+Math.round(e.p*100)+'%'))}catch(e){}
 wall(t('App frissítése','Updating the app'),t('Letöltés…','Downloading…'),forced?[]:[[t('Mégse','Cancel'),()=>document.getElementById('updWall').remove()]]);
 try{await APK.install({url});wmsg(t('Erősítsd meg a telepítést az Android ablakában. A mentésed megmarad. Ha az Android „nincs telepítve” hibát ír, a régi app más kulccsal készült: mentsd ki az állást, töröld az appot, és telepítsd az újat.','Confirm the installation in the Android dialog. Your save is kept. If Android says “app not installed”, the old app was signed with another key: export your save, uninstall, then install the new one.'))}
 catch(e){const perm=/PERMISSION|permission/.test(String(e&&(e.code||e.message)));
  wall(t('App frissítése','Updating the app'),perm?t('Engedélyezd: „Telepítés ismeretlen forrásból” ennél az appnál, majd lépj vissza és próbáld újra.','Allow “Install unknown apps” for this app, then come back and try again.'):
   // v7.31: ide csak a letöltés hibája jut (az Android telepítője még el sem indult) – a valódi okot írjuk ki, és böngészős letöltést is felajánlunk
   t('Az új app letöltése nem sikerült (','The new app could not be downloaded (')+why(e)+t('). Gyenge kapcsolatnál próbáld újra Wi-Fin, vagy töltsd le a böngészővel, és nyisd meg a letöltött fájlt – a mentésed megmarad.','). On a weak connection try again on Wi-Fi, or download it in the browser and open the downloaded file – your save is kept.'),
   [[t('Újra','Retry'),()=>NA.apk(url,forced)],[t('Letöltés böngészőben','Download in browser'),()=>{location.href=url}],[t('Mentés exportálása','Export save'),()=>{try{W.expSave()}catch(_){}}]].concat(forced?[]:[[t('Később','Later'),()=>document.getElementById('updWall').remove()]]))}
 finally{try{h&&h.remove()}catch(e){}}
};

// --- kényszer: ha a kiadás szabálya szerint ez a csomag/app túl régi, nem lehet tovább játszani frissítés nélkül ---
async function enforce(rel){
 if(rel.minApk&&android()&&(NA.native=await nativeCode())<rel.minApk){
  wall(t('Kötelező app-frissítés','App update required'),t('Ehhez a verzióhoz új app (APK) kell. A mentésed megmarad.','This version needs a new app (APK). Your save is kept.'),[[t('Letöltés és telepítés','Download and install'),()=>NA.apk(rel.apk,true)],[t('Mentés exportálása','Export save'),()=>{try{W.expSave()}catch(_){}}]]);return true}
 if(rel.minWeb&&NA.build<rel.minWeb&&UPD){wall(t('Kötelező frissítés','Update required'),t('Új játékcsomag letöltése…','Downloading the new game package…'),[]);
  try{await applyWeb(rel)}catch(e){wall(t('Kötelező frissítés','Update required'),t('A letöltés nem sikerült – kapcsold be az internetet.','Download failed – please go online.'),[[t('Újra','Retry'),()=>enforce(rel)]])}return true}
 return false}

// --- Frissítés gomb: azonnal (szabály, játékcsomag, majd felajánlja az app frissítését is) ---
NA.update=async()=>{
 if(!UPD)return location.reload();
 if(busy)return;busy=true;
 try{
  say(t('Keresés…','Searching…'));
  const best=await newest();if(!best)return say(t('{i:check} Ez a legfrissebb verzió.','{i:check} You have the latest version.'));
  if(await enforce(best))return;
  if(best.n>NA.build){say(t('{i:arrD} Új verzió letöltése…','{i:arrD} Downloading the new version…'));await applyWeb(best);return}
  const nc=await nativeCode();
  if(nc&&best.apk&&nc<(best.nat||best.n)&&typeof W.NAT==='object'&&W.NAT.ask)/* v7.31: csak ha a natív app tényleg újabb */W.NAT.ask(t('A játék a legfrissebb. Az app (APK) is frissíthető (b'+nc+' -> b'+best.n+'). Telepíted?','The game is up to date. The app (APK) can be updated too (b'+nc+' -> b'+best.n+'). Install it?'),t('Telepítés','Install'),()=>NA.apk(best.apk));
  else say(t('{i:check} Ez a legfrissebb verzió.','{i:check} You have the latest version.'));
 }catch(e){const w=why(e);say('{i:warn} '+t('A frissítés nem sikerült','Update failed')+' – '+w);
  try{if(android()&&typeof W.NAT==='object'&&W.NAT.ask)W.NAT.ask(t('A gyors frissítés nem sikerült ('+w+'). Letöltöd a teljes appot (APK)? A mentésed megmarad.','The quick update failed ('+w+'). Download the full app (APK)? Your save is kept.'),t('Letöltés','Download'),()=>NA.apk())}catch(_){}}
 finally{busy=false}
};

// --- automatikus frissítés: induláskor, visszatéréskor és játék közben EVERY ms-onként ellenőriz;
//     a kötelezőt azonnal alkalmazza, a többit a háttérben letölti, és biztonságos pillanatban (álló gép) vagy háttérbe kerüléskor átvált rá ---
const EVERY=5*60e3;// GitHub: névtelenül 60 lekérdezés/óra/IP – 5 percenként 12
// a teszt közben (nyitott jelentés, futó mérés) a háttérbe kerülő app sem tölthető újra: elveszne az üzenet vagy a mérés
const testing=()=>{try{return !!(W.DIAG&&W.DIAG.busy||W.MM2&&W.MM2.cur==='teszt')}catch(e){return false}};
// a főmenü nyugalomban: nincs nyitott ablak, nem indul és nem érkezik a gép
const menu=()=>{try{return !!(W.MM2&&W.MM2.on()&&!W.MM2.cur&&!(W.MMD&&W.MMD.mode))}catch(e){return false}};
// biztonságos pillanat: a gép nem fúr/mozog, nincs folyamatban kirakodás, nincs nyitott kötelező-frissítés ablak
const safe=()=>{try{const G=typeof S==='object'&&S;/* a játék állapota (S: a játék globális let-je) */return !!G&&(G.st==='idle'||G.st==='dead')&&!(W.DEP&&W.DEP.job)&&!document.getElementById('updWall')}catch(e){return false}};
let applying=false,waiting=false;
// --- az app (APK) magától: csak ha a natív rész tényleg újabb (best.nat), és a kiadásban már ott az APK ---
let apkReady=0,apkBusy=false,apkFail=0;
async function apkAuto(best){
 if(!APK||!android()||!best||!best.apk||!best.nat||apkReady>=best.n||apkBusy||apkFail>2)return;
 apkBusy=true;
 try{const i=await APK.info();NA.native=+i.versionCode||0;if(!NA.native||NA.native>=best.nat)return;
  if(i.silent&&!(+i.tried>=best.nat)){// a letöltés hibája után a következő ellenőrzésnél újra próbálja, indításonként legfeljebb háromszor
   try{/* v7.81: a kiadás saját APK-ja kell: egy korábban letöltött régebbi a beépített régi játékot hozná vissza */await APK.fetch({url:best.apk,code:best.n});apkReady=best.n;if(document.hidden)apkCommit()}catch(e){apkFail++}return}
  apkAsk(best)}
 catch(e){}finally{apkBusy=false}}
function apkCommit(){if(apkReady<Math.max(NA.build,pending?pending.n:0)){apkReady=0;return}/* v7.81: a futó vagy váró játéknál régebbi APK visszaállítaná a régi verziót */
 try{if(typeof W.save==='function')W.save()}catch(e){}
 // sikernél a rendszer lecseréli az appot; ha a játékos közben visszajött, legközelebb újra próbálja
 APK.commit().then(r=>{if(!r||r.why!=='visible')apkReady=0}).catch(()=>{apkReady=0})}
function apkAsk(best){const k=String(best.nat);if(LS.get('cq-apk-ask')===k)return;
 if(!safe()||document.hidden||pending||applying||!(W.NAT&&W.NAT.ask)||document.getElementById('natDlg')){setTimeout(()=>apkAsk(best),5e3);return}
 LS.set('cq-apk-ask',k);W.NAT.ask(t('Új app (APK) érhető el. Telepíted? A mentésed megmarad.','A new app (APK) is available. Install it? Your save is kept.'),t('Telepítés','Install'),()=>NA.apk(best.apk))}
function applySafe(){if(!pending||!UPD||applying)return;if(!safe()||!menu()||testing()){if(!waiting){waiting=true;setTimeout(()=>{waiting=false;applySafe()},5e3)}return}
 applying=true;const p=pending;say(t('{i:arrU} Új verzió – frissítés…','{i:arrU} New version – updating…'));
 setTimeout(()=>{applying=false;if(pending!==p)return;if(!menu()||testing())return applySafe();/* közben elindult a játék */swap(p)},1500)}
// v7.78: a frissítőt megkérdezzük, tényleg hibázott-e az új csomag. A hibásat egy napig nem próbálja újra; a félbeszakadt váltást
// (pl. az Android közben leállította az appot, vagy újratelepítették) GAP után igen, de egy nap alatt legfeljebb MAX_TRY-szor
const TRY_K='cq-upd-try',BAD_K='cq-upd-bad',RETRY=24*36e5,GAP=10*60e3,MAX_TRY=3;
const ticket=k=>{const a=String(LS.get(k)||'').split(':');return{n:+a[0]||0,age:Math.abs(Date.now()-(+a[1]||0)),c:+a[2]||1}};
const tried=n=>{const b=ticket(BAD_K),a=ticket(TRY_K);return b.n===n&&b.age<RETRY||a.n===n&&(a.age<GAP||a.c>=MAX_TRY&&a.age<RETRY)};
let why0='';
const failed=Promise.race([new Promise(r=>setTimeout(r,1500)),(async()=>{try{const r=UPD&&UPD.getFailedUpdate&&await UPD.getFailedUpdate(),n=+String(r&&r.bundle&&r.bundle.version||'').replace(/^b/,'')||0;
 if(n>NA.build){LS.set(BAD_K,n+':'+Date.now());why0='nem jelzett időben'}}catch(e){}})()]);
function swap(p){const a=ticket(TRY_K);pending=null;gone=true;LS.set(TRY_K,p.n+':'+Date.now()+':'+(a.n===p.n&&a.age<RETRY?a.c+1:1));try{if(typeof W.save==='function')W.save()}catch(e){}
 UPD.set({id:p.id}).catch(e=>{LS.set('cq-upd-err',String(e&&e.message||e).slice(0,120))})}
// ha a frissítő visszaállt a régi csomagra, a napló (és így a tesztelő jelentése) megmutatja, az okkal együtt
setTimeout(()=>{try{const a=ticket(TRY_K);if(a.n>NA.build&&W.DLOG)W.DLOG.add(W.DLOG.C.NOTE,0,0,'frissítés visszaállt: b'+a.n+' -> b'+NA.build+' ('+(why0||LS.get('cq-upd-err')||'félbeszakadt')+', '+a.c+'. próba, app: b'+NA.native+', jelzés: '+(LS.get('cq-upd-rdy')||'-')+')')}catch(e){}},5e3);
async function autoUpd(force){
 if(!UPD||busy||!navigator.onLine)return;
 const now=Date.now();if(!force&&now-(+LS.get('cq-upd-last')||0)<EVERY-5e3)return;
 busy=true;let best=null;
 try{
  LS.set('cq-upd-last',String(now));
  best=await newest();if(!best)return;
  if(await enforce(best)){best=null;return}
  await failed;
  if(best.n<=NA.build||tried(best.n)||(pending&&pending.n>=best.n))return;
  const b=await getBundle(best);
  pending={n:best.n,id:b.id};
  applySafe();
 }catch(e){}
 finally{busy=false;apkAuto(best)}
}
setTimeout(()=>autoUpd(true),2000);setInterval(()=>{if(!document.hidden)autoUpd()},EVERY);
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){if(apkReady)apkCommit();/* a natív rész várja ki a háttérben maradást, ezért a játékcsomag váltása nem zavarja */
  if(pending&&UPD&&!testing())swap(pending)}
 else{setTimeout(autoUpd,1500);if(!acked&&!pingT){pings=0;ready()}}});/* a frissítő visszatéréskor újra mér: ha még nem igazolt vissza, újra jelzünk */

})(window);
