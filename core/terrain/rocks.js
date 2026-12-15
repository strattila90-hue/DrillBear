/* core/terrain/rocks.js – rögprofil: kisebb kövek a felszínen (v6.15 A). CLAUDE.md 2.1 core/terrain.
   A futómű (core/physics/susp.js) görgői ezeken rugóznak, a világ hátsó rétege (js/suspbind.js) ugyanezeket rajzolja ki.
   Determinisztikus (rögzített hash, nem a mentés magja): ugyanott mindig ugyanaz a kő. A bázis körül (ROCK_FREE_M) nincs kő,
   onnan ROCK_RAMP_M alatt nő a teljes méretre. Alak: koszinusz-púp  h(d) = H·(1 + cos(π·d/hw))/2,  |d| < hw.
   Allokációmentes: a cella adatai a hívó Float32Array-ébe íródnak. Nincs DOM. */
(function(W){
'use strict';
const P=W.PHYSDATA;
const hs=i=>{const v=Math.sin(i*127.1+311.7)*43758.5453;return v-Math.floor(v)};
const sm=u=>{u=u<0?0:u>1?1:u;return u*u*(3-2*u)};
const ROCKS={
 // az i. cella köve: out[0]=középpont (m), out[1]=magasság (m), out[2]=fél szélesség (m); visszatér: van-e kő
 cell(i,out){i=Math.floor(i);if(!Number.isFinite(i))return false;const C=P.ROCK_CELL_M;
  if(hs(i*1.31+.17)>=P.ROCK_P)return false;
  const c=(i+.2+.6*hs(i*2.71+5.3))*C,env=sm((Math.abs(c)-P.ROCK_FREE_M)/P.ROCK_RAMP_M);if(env<=0)return false;
  const H=P.ROCK_H_M,HW=P.ROCK_HW_M,h=(H[0]+(H[1]-H[0])*hs(i*3.97+1.1))*env,hw=HW[0]+(HW[1]-HW[0])*hs(i*5.13+2.9);
  if(!(h>.005))return false;out[0]=c;out[1]=h;out[2]=hw;return true},
 // a talaj kövek okozta emelkedése a wx helyen (m, ≥ 0)
 h(wx){if(!Number.isFinite(wx))return 0;const C=P.ROCK_CELL_M,i0=Math.floor(wx/C);let m=0;
  for(let i=i0-1;i<=i0+1;i++){if(!ROCKS.cell(i,ROCKS._c))continue;const d=Math.abs(wx-ROCKS._c[0]),hw=ROCKS._c[2];if(d<hw){const v=ROCKS._c[1]*.5*(1+Math.cos(Math.PI*d/hw));if(v>m)m=v}}
  return m},
 _c:new Float32Array(3)
};
W.ROCKS=ROCKS;
})(typeof window!=='undefined'?window:globalThis);
