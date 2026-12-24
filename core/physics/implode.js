/* core/physics/implode.js – a géptest összeroppanása külső nyomásra. Tiszta, determinisztikus, SI; nincs DOM, hang, játékállapot.
     teherbírás   P_t = P_névl · CAP_SF · ép · lágy(T/T_névl)
     keresztmetszet (a kőzet együtt mozog a héjjal)   (m_héj + ρ·r)·r″ = −(P − P_bent),   P_bent = P0·(r0/r)^(2γ)
     a behorpadás terjedése   c = √(P/ρ)            energia   E = P·ΔV            bent rekedt levegő   T = T0·(r0/r)^(2(γ−1))
   A solve() egyszeri esemény: a hívó objektumába és előre lefoglalt Float32Array-ébe ír. A lam() képkockánként hívható. */
(function(W){
'use strict';
const K=W.WRECK,X=W.PHX;
const pos=v=>Math.max(0,X.fin(v,0));
// pLim: névleges nyomáshatár, Pa; hp: a pajzs épsége 0..1; tq: T / névleges hőhatár
function capacity(pLim,hp,tq){const q=X.clamp((pos(tq)-1)/(K.CAP_T1-1),0,1);
 return pos(pLim)*K.CAP_SF*X.clamp(pos(hp),0,1)*(1-(1-K.CAP_T_MIN)*q)}
/* o: ok, closeS (egy keresztmetszet záródása), rEnd (végsugár / r0), vMax, energyJ, frontMps, gasC; tab: r/r0 egyenletesen 0..closeS között */
function solve(o,tab,p,rho){
 const n=tab.length,r0=K.HULL_R_M;p=pos(p);rho=pos(rho);tab.fill(1);
 o.ok=false;o.closeS=0;o.rEnd=1;o.vMax=0;o.energyJ=0;o.frontMps=0;o.gasC=K.T0_K-273;
 if(!(p>K.P0_PA*1.01)||!(rho>0))return o;
 const dt=K.IMP_TCH*r0*Math.sqrt((rho+K.SHELL_KGM2/r0)/(p-K.P0_PA))/K.IMP_STEPS,rMin=r0*K.CRUSH_MIN;
 // két menet: az első az időt adja, a második a mintákat (nincs köztes tömb)
 let end=0;
 for(let pass=0;pass<2;pass++){let r=r0,v=0,k=1;const N=pass?end:K.IMP_STEPS;
  for(let i=1;i<=N;i++){v-=(p-K.P0_PA*Math.pow(r0/r,2*K.GAMMA))/(K.SHELL_KGM2+rho*r)*dt;if(v>=0){if(!pass)end=i-1;break}
   r=Math.max(rMin,r+v*dt);
   if(pass)while(k<n&&k*end<=i*(n-1))tab[k++]=r/r0;
   else{end=i;if(-v>o.vMax)o.vMax=-v;o.rEnd=r/r0;if(r<=rMin)break}}
  if(pass)while(k<n)tab[k++]=o.rEnd}
 o.ok=true;o.closeS=end*dt;o.frontMps=Math.sqrt(p/rho);
 o.energyJ=p*Math.PI*r0*r0*K.HULL_L_M*(1-o.rEnd*o.rEnd);
 o.gasC=K.T0_K*Math.pow(1/o.rEnd,2*(K.GAMMA-1))-273;
 return o}
// a keresztmetszet r/r0 aránya t idővel a behorpadás kezdete után, attól dx méterre
function lam(o,tab,t,dx){if(!o.ok)return 1;const s=X.fin(t-Math.abs(dx)/o.frontMps,0);if(s<=0)return 1;
 const n=tab.length-1,q=s/o.closeS*n;if(q>=n)return tab[n];const i=q|0;return tab[i]+(tab[i+1]-tab[i])*(q-i)}
W.IMPL=Object.freeze({capacity,solve,lam});
})(typeof window!=='undefined'?window:globalThis);
