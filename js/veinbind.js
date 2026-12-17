/* DrillUp – az érctelér-mező bekötése a fúrásba (v6.15 E).
   Az index.html step() a réteg ásványai után hívja: VEINB.drill(x0, d0, x1, d1, dist, L).
   • A lépés szakaszát legfeljebb VEIN_SUB mintára bontja (a vékony ér nagy lépésnél se maradjon ki), mintánként
     VEINS.at() -> érfokozat g. Hozam: a réteg ásványa (az ér választója szerint a legértékesebb, vagy egy másik)
     kg/m × VEIN_BONUS × Σ g·Δs – a raktér szabad helyéig. Ugyanaz a mező, amit a szonár mutat.
   • Új ér (más azonosító) elérésekor egyszer: napló + koppanás + rezgés; statisztika: S.vein = {n, kg} (mentésben,
     visszafelé kompatibilis: hiányzó/hibás érték -> 0).
   Zero-GC: nincs objektum, tömb vagy closure; a mag (seed) 2 s-onként frissül. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('veinbind');
const VB={cur:0,sd:12345,sdT:-1e9,last:0,lastKg:0,
 seed(){const now=typeof performance!=='undefined'?performance.now():0;if(now-VB.sdT>2000){VB.sdT=now;try{if(W.CAV&&CAV.seed)VB.sd=CAV.seed()|0}catch(e){}}return VB.sd},
 st(){try{let v=S.vein;if(!v||typeof v!=='object'||Array.isArray(v))v=S.vein={n:0,kg:0};if(!(v.n>=0)||!Number.isFinite(v.n))v.n=0;if(!(v.kg>=0)||!Number.isFinite(v.kg))v.kg=0;return v}catch(e){return null}},
 room(){try{return W.DEP&&DEP.room?DEP.room():cap()-cargoKg()}catch(e){return 0}},
 // a lépés ér-hozama (kg); L: a réteg sora (LY), L[5] = [[ásvány, kg/m, Ft/kg], …]
 drill(x0,d0,x1,d1,dist,L){const P=W.PHYSDATA;VB.last=0;VB.lastKg=0;if(!W.VEINS||!P||!(dist>0)||!Number.isFinite(dist)||!L||!L[5]||!L[5].length)return 0;
  const sd=VB.seed(),dm=(d0+d1)*.5,w=VEINS.cs(dm)*P.VEIN_W_K,n=Math.max(1,Math.min(P.VEIN_SUB,Math.ceil(dist/Math.max(w,1e-6))));let gs=0,r=0,id=0;
  for(let i=0;i<n;i++){const t=(i+.5)/n,g=VEINS.at(x0+(x1-x0)*t,d0+(d1-d0)*t,sd);if(g>P.VEIN_MIN_G){gs+=g*dist/n;r=VEINS.r;id=VEINS.id}}
  if(!(gs>0)){VB.cur=0;return 0}VB.last=gs/dist;
  const M=L[5];let ny=0;while(ny<M.length&&M[ny][1]>0)ny++;if(!ny)return 0;/* v7.09: csak a hozamot adó ásványok (a 0 kg/m-es zseb-ásványok a sor végén, js/orebind.js) */let best=0;for(let k=1;k<ny;k++)if(M[k][2]>M[best][2])best=k;const idx=r<.6?best:Math.min(ny-1,Math.floor((r-.6)/.4*ny));
  let kg=M[idx][1]*P.VEIN_BONUS*gs;kg=Math.max(0,Math.min(kg,VB.room()));if(!Number.isFinite(kg))kg=0;
  if(kg>0){try{if(W.DEP&&DEP.add)DEP.add(M[idx][0],kg);else S.cg[M[idx][0]]=(S.cg[M[idx][0]]||0)+kg}catch(e){}const v=VB.st();if(v)v.kg+=kg}VB.lastKg=kg;
  if(id!==VB.cur){VB.cur=id;const v=VB.st();if(v)v.n++;VB.found(M[idx][0])}return kg},
 found(name){try{if(typeof msg==='function')msg('{i:pick} Érctelér: '+name+' – extra hozam ×'+String(PHYSDATA.VEIN_BONUS).replace('.',','))}catch(e){}
  try{if(typeof ding==='function')ding()}catch(e){}try{if(W.FEEL&&FEEL.hap)FEEL.hap(40)}catch(e){}}
};
W.VEINB=VB;
})(typeof window!=='undefined'?window:globalThis);
