/* DrillBear – az önfrissítés tiszta szabályai (UPCORE): hibaok, százalék, újrapróbálás, kiadás-leíró. Hálózatot, DOM-ot nem használ, Node alatt tesztelhető.
   A copy-web.js a native-app.js elé illeszti; a Google Play-változatba nem kerül be. */
(function(W){
'use strict';
const HEX=/^[0-9a-f]{64}$/,num=v=>Number.isFinite(+v)&&+v>0?+v:0;
const C={
 DL_MAX:70,          // a frissítő (capgo 8) a letöltést 10–70% között jelzi: 70 fölött már csomagol ki
 STALL_MS:60e3,      // ennyi mozdulatlanság után szólunk, hogy áll a letöltés
 ABORT_MS:10*60e3,   // ennyi után feladjuk, és a következő ellenőrzés elölről kezdi
 SPACE_K:3,          // a tömörített csomag, a kibontott másolat és tartalék
 WAIT_MS:[30e3,60e3,120e3,240e3], // hiba után ennyivel később próbálja újra; utána a szokásos 5 percenként
 wait:n=>n>0?C.WAIT_MS[n-1]||0:0,
 // a hiba oka rövid kóddal; a szövege: ui/screens/update.js
 code(e,on){const m=String(e&&(e.message||e.code)||e||'');
  if(on===false)return'net';
  if(/no space|ENOSPC|left on device/i.test(m))return'space';
  if(/HTTP (403|429)|rate limit/i.test(m))return'limit';
  if(/checksum|bad package/i.test(m))return'sum';
  if(/stalled|time(d)? ?out|timeout/i.test(m))return'time';
  if(/HTTP \d+/.test(m))return'http';
  if(/unzip/i.test(m))return'zip';
  if(/Failed to download|incomplete|connection|reset|unexpected end|abort/i.test(m))return'dl';
  if(/fetch|resolve host|network|unreachable/i.test(m))return'net';
  return'unk'},
 // a részlet a tesztjelentésbe: cím nélkül, röviden
 det:e=>String(e&&(e.message||e.code)||e||'').replace(/https?:\/\/\S+/g,'').replace(/\s+/g,' ').trim().slice(0,120),
 /* a kijelzett letöltési százalék (0…99). A frissítő 70-nél megáll, pedig a letöltés még tart: onnan az addigi sebességből becsüljük.
    p: a frissítő jelzése, t: eltelt idő, t70: mikor érte el a 70-et (ms, a kezdéstől) */
 pct(p,t,t70){p=num(p);if(p<C.DL_MAX)return Math.round(p);return t70>0&&t>t70?Math.min(99,Math.round(C.DL_MAX*t/t70)):C.DL_MAX},
 // latest.json ellenőrzése; hibás vagy idegen címre mutató leírónál null
 manifest(o,base){const w=o&&o.web;if(!w||!Number.isInteger(w.n)||w.n<=0||!HEX.test(w.sum)||!C.own(w.url,base))return null;
  return{n:w.n,url:w.url,sum:w.sum,size:num(w.size),tag:/^v[\w.\-]+$/.test(o.tag)?o.tag:'',apk:'',minWeb:num(o.minWeb),minApk:num(o.minApk),nat:num(o.nat)}},
 apk(o,base){return o&&Number.isInteger(o.n)&&o.n>0&&HEX.test(o.sum)&&C.own(o.url,base)?{n:o.n,url:o.url,sum:o.sum,size:num(o.size)}:null},
 own:(u,base)=>typeof u==='string'&&u.startsWith(base+'/releases/download/')
};
W.UPCORE=Object.freeze(C);
})(typeof window!=='undefined'?window:globalThis);
