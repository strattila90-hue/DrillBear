/* DensityCore (MCORE) – a motor vékony kerete: egyetlen átadó felület a meglévő részekhez. Saját állapota, sora, másolata nincs:
   minden hívás a meglévő objektumhoz megy, a hívás pillanatában. DOM nélkül, Node alatt is fut. Hiányzó résznél null, illetve hatástalan
   hívás (false), kivétel nélkül. A régi hívások (on, EV, Gov, Save, GFX) változatlanul élnek; új kód az MCORE-t használja. */
(function(W){'use strict';
const D=W.MCOREDATA,P=D.PARTS,fn=f=>typeof f==='function';
let ev=null,au=null;// az EV és az AC az index.html belső változói, ezért onnan kapjuk
const part=n=>W[P[n]]||null;
const MCORE={NAME:D.NAME,VERSION:D.VERSION,
 link(o){if(o&&fn(o.emit))ev=o.emit;if(o&&fn(o.audio))au=o.audio},
 // események: a HK listái (js/base.js); a hibázó hallgatót az EV fogja meg, a többi lefut
 on(e,f){if(!fn(f)||!fn(W.on))return false;W.on(e,f);return true},
 off(e,f){if(!fn(W.off))return false;W.off(e,f);return true},
 emit(e,a,b){if(!ev)return false;ev(e,a,b);return true},
 quality(){return part('quality')},
 gfx(){return part('gfx')},
 save(){return part('save')},
 // az első érintésig nincs hangrendszer: addig null
 audio(){if(!au)return null;try{return au()||null}catch(_){return null}},
 has(n){return n==='events'?!!ev&&fn(W.on)&&fn(W.off):n==='audio'?MCORE.audio()!==null:Object.prototype.hasOwnProperty.call(P,n)&&part(n)!==null}};
W.MCORE=Object.freeze(MCORE);
})(typeof window!=='undefined'?window:globalThis);
