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
 mix(o,a,c,u,b){const s=sm(u);o.z=a.z*Math.pow(c.z/a.z,s);if(s<=0){o.x=a.x;o.y=a.y}else if(s>=1){o.z=c.z;o.x=c.x;o.y=c.y}else{const w=Math.abs(1/a.z-1/c.z)<1e-6?s:(1/a.z-1/o.z)/(1/a.z-1/c.z);o.x=a.x+(c.x-a.x)*w;o.y=a.y+(c.y-a.y)*w}return DZMC.clamp(o,b)},
 /* ---- v8.20: a folyamatot követő kamera ----
    a soron következő kép: o.x, o.y a közepe, o.w a látható szélessége (m); hamis: az alapnézet. T: DEPOT2.CAM.SHOT; ph: az ürítés szakasza (DLFC), b0, b1: a kő vége és eleje a szalagon (0..1), load: vagontöltés, tm: mióta ér a kő a silóig (s) */
 shot(o,T,ph,b0,b1,load,tm){let a=null;if(b0<1&&b1>0){if(tm>T.SEE){a=T.ALL;o.x=a[0];o.y=a[1];o.w=a[2];return true}const u=sm((b1-T.F0)/(1-T.F0)),p=T.TILT,q=T.SILO;o.x=p[0]+(q[0]-p[0])*u;o.y=p[1]+(q[1]-p[1])*u;o.w=p[2]+(q[2]-p[2])*u;return true}
  a=ph===1||ph===2?T.LIFT:ph===3?T.TILT:ph===4||!load?null:T.LOAD;if(!a)return false;o.x=a[0];o.y=a[1];o.w=a[2];return true},
 // a kép közepe a megengedett területen belül (z: a nagyítás)
 hold(o,b){o.z=DZMC.z(o.z);const w=b.w/o.z/2,h=b.h/o.z/2;o.x=cl(fin(o.x)?o.x:b.l+w,b.l+w,Math.max(b.l+w,b.r-w));o.y=cl(fin(o.y)?o.y:b.t+h,b.t+h,b.t+b.h-h);return o},
 // kritikusan csillapított követés: s = {z, x, y, vz, vx, vy}, to = {z, x, y}, T: a mozgás ideje (s); bármekkora lépésnél stabil, nem lendül túl
 follow(s,to,T,dt){dt=fin(dt)&&dt>0?dt:0;const w=2/Math.max(1e-3,T),q=w*dt,e=1/(1+q+.48*q*q+.235*q*q*q);for(let i=0;i<3;i++){const k=i?i>1?'y':'x':'z',v=i?i>1?'vy':'vx':'vz',c=s[k]-to[k],m=(s[v]+w*c)*dt;s[v]=(s[v]-w*m)*e;s[k]=to[k]+(c+m)*e;if(!(fin(s[k])&&fin(s[v]))){s[k]=to[k];s[v]=0}}return s}
};
W.DZMC=Object.freeze(DZMC);
})(typeof window!=='undefined'?window:globalThis);
