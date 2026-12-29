/* core/game/depotzoom.js – Depó, nézelődés 1x és 2x között (DZMC), v8.14. Tiszta számítás; az eredmény a hívó objektumába kerül: o = {z, x, y}, x és y a látható rész bal felső sarka (m).
   b = {l, t, w, h, r}: az alapnézet bal széle, teteje, szélessége, magassága és a legjobb szél. A nézet sosem hagyhatja el ezt a területet. */
(function(W){
'use strict';
const M=W.DYDATA.ZOOM.MAX,fin=Number.isFinite,cl=(v,a,b)=>v>a?(v<b?v:b):a,sm=u=>{u=cl(u,0,1);return u*u*(3-2*u)};
const DZMC={
 z(v){return fin(v)?cl(v,1,M):1},
 clamp(o,b){o.z=DZMC.z(o.z);const w=b.w/o.z,h=b.h/o.z;o.x=cl(fin(o.x)?o.x:b.l,b.l,Math.max(b.l,b.r-w));o.y=cl(fin(o.y)?o.y:b.t,b.t,b.t+b.h-h);return o},
 // nagyítás z-re úgy, hogy a (u, v) képhely (0..1) alatti pont helyben maradjon
 at(o,z,u,v,b){u=fin(u)?cl(u,0,1):.5;v=fin(v)?cl(v,0,1):.5;const wx=o.x+u*b.w/o.z,wy=o.y+v*b.h/o.z;o.z=DZMC.z(z);o.x=wx-u*b.w/o.z;o.y=wy-v*b.h/o.z;return DZMC.clamp(o,b)},
 // elhúzás a kép du, dv részével
 pan(o,du,dv,b){o.x-=(fin(du)?du:0)*b.w/o.z;o.y-=(fin(dv)?dv:0)*b.h/o.z;return DZMC.clamp(o,b)},
 // átúszás a-ból c-be; a nagyítás arányosan (nem egyenletesen) változik, így a mozgás simának látszik
 mix(o,a,c,u,b){const s=sm(u);o.z=a.z*Math.pow(c.z/a.z,s);if(s<=0){o.x=a.x;o.y=a.y}else if(s>=1){o.z=c.z;o.x=c.x;o.y=c.y}else{const w=Math.abs(1/a.z-1/c.z)<1e-6?s:(1/a.z-1/o.z)/(1/a.z-1/c.z);o.x=a.x+(c.x-a.x)*w;o.y=a.y+(c.y-a.y)*w}return DZMC.clamp(o,b)}
};
W.DZMC=Object.freeze(DZMC);
})(typeof window!=='undefined'?window:globalThis);
