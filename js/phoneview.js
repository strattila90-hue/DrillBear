/* js/phoneview.js – v8.77 (tulajdonosi kérés): telefonos nézet akkor is, ha a telefon böngészőjében az „Asztali webhely” van bekapcsolva.
   Ilyenkor a böngésző 980 képpont széles lapot ad, és lekicsinyíti: a gombok fele akkorák. A lap ezt nem tudja kikapcsolni, ezért az index.html rögtön a js/cv2d.js után, minden nehéz fájl előtt
   átlép a tel.html-re: az ugyanezt a játékot egy telefonméretű, felnagyított keretben nyitja meg. Odabent minden (elrendezés, @media, képélesség, érintés) a rendes telefonos módé, a mentés közös,
   a címsorban az eredeti cím marad. (A lap leállítása, window.stop() helyette nem jó: a keretben megáll a rajzolás.)
   Rendes telefonon, táblagépen, gépen, az appban és idegen oldal keretében (itch.io) nem csinál semmit. Szabályok core/gfx/phoneview.js; próba böngészőben: tools/perf/phoneview.js. */
(function(W){'use strict';
const C=W.PHVC,D=W.PHVD,d=W.document,KEY='tel=1';
const coarse=()=>{try{return!!W.matchMedia('(pointer:coarse)').matches}catch(e){return false}};
const tel=()=>{const h=d.documentElement;return!!(h&&h.hasAttribute&&h.hasAttribute('data-tel'))};
const PHV={on:false,tr:false,fr:null,f:null,
 see(){const s=W.screen||{},v=W.visualViewport||{},n=W.navigator||{};return{iw:W.innerWidth,ih:W.innerHeight,sw:s.width,sh:s.height,sc:v.scale,tp:n.maxTouchPoints,co:coarse()}},
 framed(){try{return W.self!==W.top}catch(e){return true}},
 // a mi keretünkben fut-e ez a lap; a tel.html PHV-je, vagy null
 host(){try{const P=PHV.framed()&&W.parent.PHV;return P&&P.on?P:null}catch(e){return null}},
 inside(){return!!PHV.host()},
 // index.html: átlépés a keretes oldalra, előzmény nélkül
 go(){const L=W.location;L.replace('tel.html?'+KEY+(L.search?'&'+L.search.slice(1):'')+L.hash)},
 // tel.html: a keret megnyitása. A jel (KEY) nélkül nyitott oldal a játékra visz, ott dől el, kell-e keret; így nem kerülhet körbe
 shell(fr){const L=W.location,q=L.search.slice(1).split('&');if(q[0]!==KEY)return L.replace('./'+L.search+L.hash);const s=q.slice(1).join('&');
  PHV.on=true;PHV.fr=fr;PHV.tr=!(W.CSS&&W.CSS.supports('zoom','2'));PHV.fit();W.addEventListener('resize',PHV.fit);if(W.visualViewport)W.visualViewport.addEventListener('resize',PHV.fit);
  fr.onload=()=>{PHV.fit();fr.focus()};fr.src='./?'+KEY+(s?'&'+s:'')+L.hash;try{W.history.replaceState(null,'','./'+(s?'?'+s:'')+L.hash)}catch(e){}},
 fit(){const f=PHV.f=C.fit(PHV.see()),s=PHV.fr.style;s.width=f.w+'px';s.height=f.h+'px';s.zoom=PHV.tr?'':String(f.k);s.transform=PHV.tr?'scale('+f.k+')':''},
 // a valódi képpontsűrűség: a böngésző a keretben a lap kicsinyítése nélkül adná meg (6,25 a 2,63 helyett), és a játék fölöslegesen nagy képekkel dolgozna
 dpr(){const v=W.visualViewport,s=v&&v.scale>0&&v.scale<1?v.scale:1;return(W.devicePixelRatio||1)*s*PHV.f.k},
 // a keretben induló játék jelentkezik: 128-as Chrome alatt a nagyítás nem jut be a keretbe, ott átméretezés kell
 join(w){PHV.fit();if(!PHV.tr&&Math.abs(w.innerWidth-PHV.f.w)>PHV.f.w*D.TOL){PHV.tr=true;PHV.fit()}
  Object.defineProperty(w,'devicePixelRatio',{configurable:true,get:PHV.dpr})}
};
W.PHV=PHV;
if(!d||!C||!W.location||tel())return;
try{const P=PHV.host();if(P)P.join(W);else if(!PHV.framed()&&C.need(PHV.see()))PHV.go()}catch(e){}
})(typeof window!=='undefined'?window:globalThis);
