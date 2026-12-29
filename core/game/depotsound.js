/* core/game/depotsound.js – Depó, a hangok helye (DSNC), v8.14: a forrás x helyéből és a nézetből hangerő és balra–jobbra arány; egyszerre legfeljebb VOICES hang. Tiszta számítás. */
(function(W){
'use strict';
const S=W.DYDATA.SOUND,fin=Number.isFinite,cl=(v,a,b)=>v>a?(v<b?v:b):a;
const DSNC={
 // balra–jobbra: a nézet szélein PAN; l a nézet bal széle, w a szélessége
 pan(x,l,w){return fin(x)&&w>0?cl(((x-l)/w-.5)*2*S.PAN,-S.PAN,S.PAN):0},
 // hangerő: a képen belül 1 (nagyítva 1 + ZOOM-ig a közepén), a képen kívül távolsággal csökken; a másik szint (rakodó, udvar) nagyítva halkabb
 gain(x,y,l,w,t,h,z){if(!fin(x)||!(w>0))return 0;z=fin(z)?cl(z,1,2):1;const u=(x-l)/w-.5,v=fin(y)&&h>0?(y-t)/h-.5:0,o=Math.max(0,Math.abs(u)-.5),q=Math.max(0,Math.abs(v)-.5),d=Math.hypot(o,q),n=Math.max(0,1-Math.hypot(u,v)*1.6);
  return cl((1+S.ZOOM*(z-1)*n)*Math.exp(-d/S.FALL)*(1-.12*(z-1)),0,2)},
 // szól-e: p elsőbbség; P a most szóló hangok elsőbbségei, n a számuk. Visszaadja a felszabadítandó helyet, n-et ha van szabad, -1-et ha kimarad
 slot(p,P,n){if(n<S.VOICES)return n;let m=0;for(let i=1;i<n;i++)if(P[i]<P[m])m=i;return P[m]<p?m:-1}
};
W.DSNC=Object.freeze(DSNC);
})(typeof window!=='undefined'?window:globalThis);
