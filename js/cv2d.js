/* v7.23 F1: kifejezett willReadFrequently minden 2D-vásznon.
   A v7.22-es telefonos mérés (2026-12-20): az összeomlás után a beállítás nélkül kért 2D-vásznak szoftveresen rajzolnak (próba 8,9–15,6 ms),
   a kifejezett willReadFrequently:false vásznak gyorsítva maradnak (0–0,1 ms). A Chrome HTMLCanvasElement::ShouldAccelerate() egyetlen
   ponton különbözteti meg a kettőt: a dokumentumszintű, egyirányú „gyorsítás tiltva” kapcsoló csak a beállítás nélküli (kUndefined)
   vásznakra hat. Ez a burkoló a hiányzó willReadFrequently helyére false-t tesz – a játék és a Pixi minden 2D-vásznára.
   - csak '2d' esetén; a WebGL / WebGL2 / bitmaprenderer kérést nem érinti;
   - a kifejezett true / false érintetlen (pl. a Pixi szövegvásznai és az fprof 1×1-es vászna true);
   - nem foglal: beállítás nélkül egy közös, fagyasztott objektum megy tovább; a hívó saját objektumába (pl. a képkockánkénti
     {alpha:false}) a mező beíródik; fagyasztott, idegen objektumot nem módosít (azt a böngésző kapja meg változatlanul).
   CV2D.raw(c): az eredeti getContext('2d') beállítás nélkül – csak a js/dlog.js gyorsítás-próbája használja (a tiltás jelzésére).
   Az index.html szkriptlistájában elsőként töltődik (minden getContext-hívás előtt). */
(function(W){'use strict';
const DEF=Object.freeze({willReadFrequently:false});
const CV2D={DEF,on:false,raw:null,
 /* egy prototípus getContext-jének burkolása; visszaadja az eredetit (vagy null-t, ha nincs mit burkolni) */
 wrap(P){if(!P||typeof P.getContext!=='function')return null;if(P.getContext.__cv2d)return P.getContext.__cv2d;const g=P.getContext;
  const f=function(t,o){if(t==='2d'){if(o==null)return g.call(this,t,DEF);
    if(typeof o==='object'&&o.willReadFrequently===undefined&&Object.isExtensible(o))o.willReadFrequently=false}
   return g.apply(this,arguments)};
  f.__cv2d=g;try{P.getContext=f}catch(e){return null}return g}};
try{const H=W.HTMLCanvasElement&&W.HTMLCanvasElement.prototype,g=CV2D.wrap(H);
 if(g){CV2D.on=true;CV2D.raw=c=>{try{return g.call(c,'2d')}catch(e){return null}}}
 if(W.OffscreenCanvas&&W.OffscreenCanvas.prototype)CV2D.wrap(W.OffscreenCanvas.prototype)}catch(e){CV2D.on=false}
W.CV2D=CV2D;
})(typeof window!=='undefined'?window:globalThis);
