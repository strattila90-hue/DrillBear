/* core/terrain/veins.js – determinisztikus érctelér-mező (v6.15 E). CLAUDE.md 2.1 core/terrain, 3.
   A világ (x vízszintes, d mélység; m) mélységsávokra oszlik: a b. sáv d < VEIN_D0_M·2^(b+1), cellamérete
   cs = VEIN_CELL0_M·2^b (mélyebben arányosan nagyobb erek – a szonár hatótávja is így nő). Minden cellában
   VEIN_P eséllyel egy ér van: egy ferde szakasz (telér) a cella belsejében, fél hossza hl, fél vastagsága w,
   fokozata g. Egy pont érctartalma: g·(1 − dist/w)², ha a szakasztól mért távolság < w (különben 0).
   A cella tartalma a világ magjából (seed) és a cella egész koordinátáiból hash-sel adódik: nem kell menteni,
   ugyanaz a seed mindig ugyanazt a mezőt adja. Tiszta, DOM nélkül; az at() nem foglal memóriát. */
(function(W){
'use strict';
const K=W.PHYSDATA;
const SG=new Float64Array(8);   // az utolsó cella ere: cx, cd, ux, ud, hl, w, g, r
// 32 bites egész hash -> [0, 1)
function hs(i,j,b,s,k){let h=Math.imul(i|0,0x27d4eb2d)^Math.imul(j|0,0x165667b1)^Math.imul(b+1|0,0x9e3779b1)^Math.imul(s|0,0x85ebca77)^Math.imul(k+7|0,0xc2b2ae3d);
 h^=h>>>15;h=Math.imul(h,0x2c1b3c6d);h^=h>>>12;h=Math.imul(h,0x297a2d39);h^=h>>>15;return (h>>>0)/4294967296}
const VEINS={SG,
 r:0,id:0,b:0,       // az utolsó at() eredményének ér-választója (0…1), azonosítója és sávja
 band(d){if(!(d>=0)||!Number.isFinite(d))return 0;const q=d/K.VEIN_D0_M;return q<2?0:Math.min(30,Math.floor(Math.log2(q)))},
 cs(d){return K.VEIN_CELL0_M*Math.pow(2,VEINS.band(d))},
 // a (i, j, b) cella ere az SG-be; false, ha a cellában nincs ér
 cell(i,j,b,s){if(hs(i,j,b,s,0)>=K.VEIN_P)return false;const cs=K.VEIN_CELL0_M*Math.pow(2,b),L=K.VEIN_L_K,G=K.VEIN_G,a=hs(i,j,b,s,3)*Math.PI;
  SG[0]=(i+.2+.6*hs(i,j,b,s,1))*cs;SG[1]=(j+.2+.6*hs(i,j,b,s,2))*cs;SG[2]=Math.cos(a);SG[3]=Math.sin(a);
  SG[4]=cs*(L[0]+(L[1]-L[0])*hs(i,j,b,s,4));SG[5]=cs*K.VEIN_W_K*(.6+.8*hs(i,j,b,s,5));SG[6]=G[0]+(G[1]-G[0])*hs(i,j,b,s,6);SG[7]=hs(i,j,b,s,7);return true},
 // a pont érctartalma 0…1 (a mag: seed); mellékhatás: VEINS.r / id / b
 at(x,d,seed){VEINS.r=0;VEINS.id=0;if(!Number.isFinite(x)||!Number.isFinite(d)||d<K.VEIN_DMIN_M||d>K.VEIN_DMAX_M)return 0;
  const b=VEINS.band(d),cs=K.VEIN_CELL0_M*Math.pow(2,b),i0=Math.floor(x/cs),j0=Math.floor(d/cs),s=seed|0;let best=0;
  for(let i=i0-1;i<=i0+1;i++)for(let j=j0-1;j<=j0+1;j++){if(!VEINS.cell(i,j,b,s))continue;
   const px=x-SG[0],pd=d-SG[1],t=Math.max(-SG[4],Math.min(SG[4],px*SG[2]+pd*SG[3])),ex=px-t*SG[2],ed=pd-t*SG[3],q=Math.sqrt(ex*ex+ed*ed)/Math.max(SG[5],1e-6);
   if(q>=1)continue;const g=SG[6]*(1-q)*(1-q);if(g>best){best=g;VEINS.r=SG[7];VEINS.id=(Math.imul(i,73856093)^Math.imul(j,19349663)^Math.imul(b+1,83492791))|0;VEINS.b=b}}
  return best>1?1:best}
};
W.VEINS=VEINS;
})(typeof window!=='undefined'?window:globalThis);
