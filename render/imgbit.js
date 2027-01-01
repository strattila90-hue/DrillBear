/* render/imgbit.js – v8.47: egy betöltött kép kicsomagolt mása (ImageBitmap) a háttérszálról (IMGB).
   A createImageBitmap(<img>) a fő szálon bontja ki a képet (mérve 176 ms a felszín lapjaira), a fájl adataiból (Blob) viszont a háttérben: ezért a fájlt
   kérjük el újra – a böngésző vagy az offline gyorsítótár adja, hálózat nem kell. Ha nem megy, a hívó a rendes képpel rajzol tovább. */
(function(W){
'use strict';
W.IMGB={ok(){return typeof W.createImageBitmap==='function'&&typeof W.fetch==='function'},
 // ígéret: a kép mása, vagy hiba
 get(im){return W.fetch(im.currentSrc||im.src).then(r=>{if(!r.ok)throw new Error('http '+r.status);return r.blob()}).then(b=>W.createImageBitmap(b)).then(b=>{if(b.width!==im.width||b.height!==im.height){b.close();throw new Error('méret')}return b})}};
})(typeof window!=='undefined'?window:globalThis);
