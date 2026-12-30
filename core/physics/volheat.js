/* core/physics/volheat.js – v8.34: a páncél kopása hőtől és nyomástól (VHT). Tiszta, nem foglal, Node alatt is fut.
   r = túllépés a páncél határa fölött (0 = a határon), d = mélység (m); a játék (index.html step) és a figyelmeztetés (js/warn.js) közös képlete. */
(function(W){
'use strict';
const D=W.VHTDATA;
const VHT={
 // %/játékmásodperc; soft: a túllépést a vulkán okozza (nem a mélység hője vagy a nyomás)
 rate(r,d,soft){if(!(r>0))return 0;const v=Math.min(1e3,D.BASE+D.PER*r);if(!soft||!(d<D.SOFT_M))return v;const u=Math.max(0,d)/Math.max(1e-6,D.SOFT_M);return Math.min(v,D.CAP+u*u)},
 // a vulkán okozza-e: a réteg saját hője (tt) és a nyomás (pr = P / határ) a páncél határán belül van
 vol(x,d,tt,lim,pr){return d<D.SOFT_M&&tt<=lim&&!(pr>1)}
};
W.VHT=Object.freeze(VHT);
})(typeof window!=='undefined'?window:globalThis);
