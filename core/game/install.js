/* core/game/install.js – v8.78: melyik telepítést kínálja a webes főmenü (INSTC). Tiszta függvény, Node alatt is fut.
   o = {app: már appként fut; pack: bolti, asztali vagy teljes csomag; demo: próbaverzió; ua, pf: a böngésző neve és a gép típusa; tp: érintőpontok száma; tel: telefonos keretben fut („Asztali webhely”); ask: a böngésző maga is tud telepíteni}
   eredmény: 'apk' (Android), 'ios' (iPhone, iPad: kezdőképernyőre tétel), 'ask' (a böngésző saját telepítője) vagy '' (nincs gomb) */
(function(W){'use strict';
W.INSTC=Object.freeze({
 way(o){if(!o||o.app||o.pack||o.demo)return'';const u=String(o.ua||'');
  /* az iPad és a gépes módú iPhone Macnek mondja magát, de több érintőpontja van; a Windowsos telefon az Androidot is beleírta a nevébe */
  if(/iphone|ipad|ipod/i.test(u)||o.pf==='MacIntel'&&o.tp>1)return'ios';
  if(/android/i.test(u)&&!/windows/i.test(u)||o.tel)return'apk';
  return o.ask?'ask':''}
});
})(typeof window!=='undefined'?window:globalThis);
