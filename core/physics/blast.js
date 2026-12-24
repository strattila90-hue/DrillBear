/* core/physics/blast.js – nukleáris jellegű robbanás látható hatásai a játékhoz. Tiszta, determinisztikus, allokációmentes.
     tűzgömb     R = 1,033·(E·t²/ρ)^(1/5), simán átmegy a végső méretbe (~ W^0,4)
     villanás    két csúcs: a lökéshullám rövid időre eltakarja a tűzgömböt (minimum), majd P/P_max = 2τ²/(1 + τ⁴)
     túlnyomás   Brode (1955): Z = R/W^(1/3) [m/kg^(1/3)];  6,7/Z³ + 1  ill.  0,975/Z + 1,455/Z² + 5,85/Z³ − 0,019  [bar]
     föld alatt  R_üreg = C·W^(1/3)/(ρ·h)^(1/4);  h < 120·W^(1/3) m: feltör a felszínre;  mb = 4,45 + 0,75·lg W
   A hatóerő W kt-ban (megjelenítési egység), minden más SI. */
(function(W){
'use strict';
const K=W.WRECK,X=W.PHX,BAR=1e5,Z1=.5,Z2=10,ZMIN=.05,W_MAX=1e6,Z_EXP=1.2;// Z2 fölött hatvány szerint cseng le (a Brode-képlet ott érvényét veszti)
const pos=v=>Math.max(0,X.fin(v,0)),kt=w=>Math.min(W_MAX,pos(w));
const yieldKt=l=>K.YIELD_KT[X.clamp(X.fin(l,0)|0,0,K.YIELD_KT.length-1)];
const mid=z=>.975/z+1.455/(z*z)+5.85/(z*z*z)-.019;
// túlnyomás (Pa) wKg TNT-től r méterre, levegőben
function over(wKg,r){wKg=pos(wKg);if(!(wKg>0))return 0;const z=Math.max(ZMIN,pos(r)/Math.cbrt(wKg));
 return BAR*(z<Z1?6.7/(z*z*z)+1:z<Z2?mid(z):mid(Z2)*Math.pow(Z2/z,Z_EXP))}
function fireball(w,t){w=kt(w);t=pos(t);if(!(w>0&&t>0))return 0;
 const m=K.FB_MAX_M*Math.pow(w,K.FB_EXP),s=K.SEDOV*Math.pow(w*K.J_PER_KT*t*t/K.RHO_AIR,.2),j=K.FB_JOIN;
 return s/Math.pow(1+Math.pow(s/m,j),1/j)}
function pulse(o,w){w=kt(w);o.minS=K.TMIN_S*Math.pow(w,K.TMIN_EXP);o.maxS=K.TMAX_S*Math.pow(w,K.TMAX_EXP);return o}
const PU={minS:0,maxS:0};
// a tűzgömb fényessége 0..1
function light(w,t){t=pos(t);if(!(kt(w)>0&&t>0))return 0;pulse(PU,w);const a=t/PU.maxS;
 return X.clamp(Math.max(Math.exp(-2*t/PU.minS),2*a*a/(1+a*a*a*a)),0,1)}
// o: cavM üregsugár, growS a tágulás ideje, crackM repedezett zóna, vent 0..1 (0 = bent marad), mb magnitúdó
function under(o,w,rho,h){w=kt(w);h=pos(h);rho=pos(rho);const c=Math.cbrt(w),q=Math.max(1,rho/1e3*Math.max(K.CAV_H_MIN,h));
 o.cavM=K.CAV_C*c/Math.pow(q,.25);o.growS=K.CAV_GROW_S*c;o.crackM=K.CRACK_K*o.cavM;
 o.vent=w>0?X.clamp(1-h/(K.DOB_M*c),0,1):0;o.mb=w>0?Math.max(0,K.MB_A+K.MB_B*Math.log10(w)):0;return o}
function cavity(o,t){const a=X.clamp(X.div(pos(t),o.growS),0,1),b=1-a;return o.cavM*(1-b*b*b)}
// a jelenet u = 0..1 aránya -> valós idő (s), logaritmikusan lassítva, hogy a két villanás külön látszódjon
function real(w,u){w=kt(w);if(!(w>0))return 0;pulse(PU,w);const a=PU.minS*K.NK_R0,b=PU.maxS*K.NK_R1;return a*Math.pow(b/a,X.clamp(X.fin(u,0),0,1))}
// a kőzet izzása a jelenetben, 1 -> 0 (sugárzó hűlés: lassuló)
function heat(t){const a=1+pos(t)/K.NK_COOL_S;return 1/(a*a)}
const UN={cavM:0,growS:0,crackM:0,vent:0,mb:0};
// a játékban megmaradó üreg sugara, m; 0: a felszínhez túl közel beomlik
function room(w,rho,d){d=pos(d);under(UN,w,rho,d);const r=Math.min(UN.cavM,K.CAV_R_MAX,d-K.CAV_ROOF_M);return r>=K.CAV_R_MIN?r:0}
W.BLAST=Object.freeze({yieldKt,over,fireball,pulse,light,under,cavity,real,heat,room});
})(typeof window!=='undefined'?window:globalThis);
