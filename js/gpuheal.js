/* js/gpuheal.js – v8.76: a videokártya által eldobott képek helyreállítása (GHEAL).
   A telefon a háttérben (vagy memóriahiánynál) kiüríti a videokártya memóriáját: a sütött vásznak üresen térnek vissza, a gép fekete, a Depó csíkot húz.
   Ilyenkor a játék ment, az indítóképernyő mögött újratölti magát, és ugyanarra a lapra tér vissza, főmenü és film nélkül.
   Jelzések: a 2D-vásznak „contextlost” eseménye (js/dlog.js), ennek hiányában egy egyszínű szondavászon visszaolvasása, és a vissza nem térő WebGL (js/gfx.js).
   Ha az újratöltés nem segít vagy ártana (gyors ismétlődés, menthetetlen állás, hálózat és tárolt példány nélkül), a játékost kérdezi.
   Számok: data/gpuheal.js, szabályok: core/engine/gpuheal.js. Képkockánként nem fut. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('gpuheal');
const D=W.GHD,C=W.GHC,d=W.document;if(!D||!C)return;
const now=()=>W.performance&&performance.now?performance.now():Date.now(),L=(hu,en)=>W.I18N&&I18N.lang!=='hu'?I18N.tr(en):hu,hidden=()=>!!(d&&d.hidden),root=()=>d&&d.documentElement;
const get=()=>{try{return W.sessionStorage.getItem(D.KEY)}catch(e){return null}},put=r=>{try{const s=JSON.stringify(r);W.sessionStorage.setItem(D.KEY,s);return W.sessionStorage.getItem(D.KEY)===s}catch(e){return false}};
const st=[0,0];let spot=null,cv=null;
const GHEAL={t0:now(),on:false,pend:'',hid:false,asked:false,bad:false,rec:null,ret:null,low:false,tm:0,
 // ---- jelzések ----
 lose(){if(C.burst(st,now(),D))GHEAL.hit('2d')},
 hit(w){if(GHEAL.on||GHEAL.pend)return;GHEAL.pend=w;GHEAL.go()},
 // a vissza nem térő vagy újra meg újra elvesző WebGL: igaz, ha újratölt (különben a js/gfx.js hibaképernyője jön)
 gl(w){if(!hidden()&&!GHEAL.hold()&&GHEAL.heal(w))return true;GHEAL.again(D.RETRY_N);return false},
 // szonda: egyszínű vászon a videokártyán; visszaolvasás után új kerül a helyére, mert az olvasás a processzorra vihetné
 read(c){if(!spot){spot=d.createElement('canvas');spot.width=spot.height=4}const x=spot.getContext('2d',{willReadFrequently:true}),m=D.PX>>1;x.clearRect(0,0,4,4);x.drawImage(c,m,m,4,4,0,0,4,4);return C.same(x.getImageData(1,1,1,1).data,D)},
 mk(){const c=d.createElement('canvas'),q=D.COL;c.width=c.height=D.PX;const x=c.getContext('2d');x.fillStyle='rgb('+q[0]+','+q[1]+','+q[2]+')';x.fillRect(0,0,D.PX,D.PX);return c},
 plant(){if(GHEAL.bad)return false;try{/* ahol a böngésző a visszaolvasást meghamisítja (követés elleni védelem), ott a szonda nem használható */if(!GHEAL.read(GHEAL.mk())){GHEAL.bad=true;cv=null;return false}cv=GHEAL.mk()}catch(e){GHEAL.bad=true;cv=null}return !!cv},
 look(){if(!cv||GHEAL.bad||GHEAL.on||GHEAL.pend||hidden())return;let ok=true;try{ok=GHEAL.read(cv)}catch(e){return}if(ok)GHEAL.plant();else{cv=null;GHEAL.hit('probe')}},
 hide(){GHEAL.hid=true;GHEAL.asked=false},
 show(){if(GHEAL.pend)return GHEAL.go();for(const ms of D.LOOK_MS)W.setTimeout(GHEAL.look,ms)},
 // ---- helyreállítás ----
 // most ártana: mérés vagy hibajelentés írása, félbehagyott szöveg (pl. beillesztett mentés)
 hold(){try{if(W.UPDU&&UPDU.test())return true;const a=d.activeElement;return !!(a&&(a.tagName==='TEXTAREA'||a.tagName==='INPUT'&&/^(text|search|email)$/.test(a.type)))}catch(e){return false}},
 // van-e honnan újratölteni: hálózat nélkül, tárolt példány nélkül a böngésző hibalapja jönne
 src(){try{return !(W.navigator.onLine===false&&!W.Capacitor&&/^http/.test(W.location.protocol)&&!(W.navigator.serviceWorker&&W.navigator.serviceWorker.controller))}catch(e){return true}},
 go(){if(!GHEAL.pend||GHEAL.on||hidden())return;if(GHEAL.hold()){W.setTimeout(GHEAL.go,D.HOLD_MS);return}const w=GHEAL.pend;GHEAL.pend='';if(!GHEAL.heal(w))GHEAL.ask(w)},
 heal(w,force){if(GHEAL.on)return true;const up=now()-GHEAL.t0,p=C.plan(GHEAL.rec,up,GHEAL.hid,D);if(!force&&!(p.go&&GHEAL.src()))return false;
  const menu=!d||!d.getElementById||!!d.getElementById('mm'),r={n:p.n,lo:p.lo,b:1,at:Date.now(),tab:menu||typeof tab==='undefined'?-1:tab,f:typeof yaw!=='undefined'&&Math.cos(yaw)<0?-1:1,tx:L('Kép helyreállítása…','Restoring the picture…'),why:w,l:W.DLOG&&DLOG.CX?DLOG.CX.lost:0,up:Math.round(up/1e3)};
  if(!put(r)&&!force)return false;/* számláló nélkül végtelen újratöltés lehetne */GHEAL.on=true;GHEAL.cover(r.tx);
  W.setTimeout(()=>{try{if(typeof save==='function')save()}catch(e){}if(!force&&W.Save&&Save.err){/* az állás nem menthető: az újratöltéssel elveszne */GHEAL.on=false;put(Object.assign(r,{b:0}));GHEAL.open();GHEAL.ask(w);return}W.location.reload()},D.SETTLE_MS);return true},
 ask(w){if(GHEAL.asked)return;GHEAL.asked=true;const e=W.Save&&Save.err?' '+(W.I18N?I18N.tr(Save.err):Save.err):'';if(W.NAT&&NAT.ask)NAT.ask(L('A készülék törölte a játék képeit a memóriából, ezért hibás a kép. Az újratöltés rendbe teszi.','The device cleared the game images from its memory, so the picture is damaged. Reloading will fix it.')+e,L('Újratöltés','Reload'),()=>GHEAL.heal(w,true),L('Később','Later'))},
 // az indítóképernyő a hibás kép előtt (ui/theme/boot.css); az animáció elölről indul, hogy az időkorlát se járjon le idő előtt
 cover(t){const r=root();if(!r)return;try{r.classList.remove('boot');void r.offsetWidth;r.setAttribute('data-gh',t||'');r.classList.add('boot')}catch(e){}},
 open(){const r=root();if(!r)return;try{r.classList.remove('boot');r.removeAttribute('data-gh')}catch(e){}},
 // ---- visszatérés az újratöltés után ----
 init(){const r=GHEAL.rec=C.back(get(),Date.now(),D);if(!r)return;GHEAL.low=!!r.lo;put({n:r.n,lo:r.lo});/* a visszatérés egyszeri: a következő, kézi újratöltés a főmenübe visz */if(r.b){GHEAL.ret=r;try{root().setAttribute('data-gh',r.tx)}catch(e){}}},
 // az index.html végén: igaz, ha a játék a félbehagyott lapon folytatódik (főmenü nélkül, álló géppel)
 enter(){const r=GHEAL.ret;if(!r)return false;GHEAL.again(D.RETRY_N);if(W.DLOG&&DLOG.note)DLOG.note('kép helyreállítva / picture restored: '+r.why+', vászon / canvas: '+r.l+', '+r.up+' s, '+r.n+'.'+(r.lo?', kisebb felbontás / lower resolution':''));if(r.tab<0)return false;
  try{if(S.st&&S.st!=='idle'&&!(W.NET&&NET.falling))go('idle')}catch(e){}try{if(r.f<0&&!(S.depth>1.5)){/* a gép nézési iránya nincs a mentésben */lastD='L';hf=-1;W._fcH=-1;yaw=Math.PI}const shop=r.tab===1&&W.WBAY&&WBAY.need();tab=shop?0:r.tab;if(typeof nav==='function')nav();view();hideMM();if(shop)WBAY.ask();return true}catch(e){/* inkább a főmenü, mint üres képernyő */tab=0;r.tab=-1;return false}},
 // meddig maradjon az indítóképernyő: amíg a játéktér képei el nem készülnek
 wait(){if(!GHEAL.ret||GHEAL.ret.tab<0){GHEAL.ret=null;GHEAL.open();return}GHEAL.ret=null;const t=now(),f=()=>{const u=now()-t;if(u<D.WAIT_MAX_MS&&(u<D.WAIT_MIN_MS||!GHEAL.ready()))W.setTimeout(f,100);else GHEAL.open()};f()},
 ready(){const s=W.GFX?GFX.state:'run';if(s!=='run'&&s!=='fail')return false;const t=typeof tab==='undefined'?-1:tab;if(t===3&&W.D2S&&d.getElementById('dp2'))return D2S.n>0&&D2K.T>.1;
  /* a felszínen a homokos udvar képeit is megvárja, különben egy pillanatra a régi háttér látszana */return !(t===0&&s==='run'&&S.depth<D.SURF_M&&W.SYARD&&SYARD.ok()&&W.THEME&&THEME.hd&&THEME.hd())||SYARD.A>=1},
 // a hibák után a böngésző tiltja a WebGL-t (js/gfx.js hibaképernyője más szöveget kap)
 rest(w){return w==='nowebgl'&&!!(GHEAL.rec&&GHEAL.rec.n>0)},
 // az összeomlás után a böngésző egy ideig letilthatja a WebGL-t: amint lehet, magától elindul
 again(n){if(!(n>0)||!W.GFX)return;W.clearTimeout(GHEAL.tm);GHEAL.tm=W.setTimeout(()=>{if(GFX.state==='run')return;try{if(GFX.state==='fail'&&!hidden()&&GFX.webgl())GFX.retry()}catch(e){}GHEAL.again(n-1)},D.RETRY_MS)}
};
W.GHEAL=GHEAL;GHEAL.init();
W.setTimeout(GHEAL.plant,D.PLANT_MS);
if(d&&d.addEventListener)d.addEventListener('visibilitychange',()=>hidden()?GHEAL.hide():GHEAL.show());
if(W.addEventListener)W.addEventListener('pageshow',e=>{if(e&&e.persisted){GHEAL.hid=true;GHEAL.show()}});
})(typeof window!=='undefined'?window:globalThis);
