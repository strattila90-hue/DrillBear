/* Drill Up v6.13 – színszöveg-gyorsítótár a zero-GC rajzoláshoz.
   COLC.rgb(r,g,b): egész 0–255 komponensekből 'rgb(r,g,b)' szöveg; azonos színre mindig ugyanazt a (már kész)
   szöveget adja, így a képkockánkénti `rgba(${…})` sablonszövegek helyett nem keletkezik új objektum.
   Az átlátszóságot a hívó globalAlpha-val állítja (COLC.a: a régi toFixed(3) kerekítés, szöveg nélkül). */
(function(W){
'use strict';
const C=new Map(),MAX=8192;
const COLC={
 rgb(r,g,b){r=r<0?0:r>255?255:r|0;g=g<0?0:g>255?255:g|0;b=b<0?0:b>255?255:b|0;const k=r<<16|g<<8|b;let s=C.get(k);
  if(s===undefined){s='rgb('+r+','+g+','+b+')';if(C.size>=MAX)C.clear();C.set(k,s)}return s},
 a(v){v=Math.round(v*1000)/1000;return v>1?1:v>0?v:0},
 size(){return C.size}
};
W.COLC=COLC;
})(typeof window!=='undefined'?window:globalThis);
