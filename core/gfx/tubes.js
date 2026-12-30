/* core/gfx/tubes.js – v8.37: a képszéli csőműszerek tiszta szabályai (TUBC). Node alatt is fut. Számok: data/tubes.js. */
(function(W){
'use strict';
const D=W.TUBD||(typeof require==='function'?require('../../data/tubes.js'):null),fin=v=>typeof v==='number'&&isFinite(v);
const TUBC={
 // csöves elrendezés jár-e az ablaknak (álló telefon)
 on(w,h){return fin(w)&&fin(h)&&w>0&&w<D.W_MAX&&h>=D.H_MIN&&h>w},
 lvl(v){return fin(v)?v<0?0:v>1?1:v:v===Infinity?1:0},
 // a szint lágyan követi az értéket; hibás bemenetnél véges marad
 ease(a,v,dt){v=TUBC.lvl(v);if(!fin(a))return v;const n=a+(v-a)*Math.min(1,Math.max(0,fin(dt)?dt:0)*D.EASE);return Math.abs(n-v)<D.EPS?v:n},
 // egy jel vízszintes helye a két cső között; szűk képen középen
 keep(x,w,r){const e=D.INSET+(fin(r)?r:0);if(!(w>2*e))return w/2;return x<e?e:x>w-e?w-e:x}
};
W.TUBC=Object.freeze(TUBC);if(typeof module!=='undefined'&&module.exports)module.exports=W.TUBC;
})(typeof window!=='undefined'?window:globalThis);
