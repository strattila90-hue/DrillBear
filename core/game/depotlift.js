/* core/game/depotlift.js – Depó: az emelő hidraulikája (DLFC). Tiszta, determinisztikus számítás, Node alatt is fut; futás közben nem foglal. SI: kg, m, N, Pa.
   A csere, a körbuktató és a vonat menete: core/game/depotswap.js (SWPC). Számok: data/depot2.js LIFT. */
(function(W){
'use strict';
const D=W.DEPOT2.LIFT,P=W.PHYSDATA,G=P&&P.G>0?P.G:9.81,fin=Number.isFinite,cl=(v,a,b)=>v>a?(v<b?v:b):a;
const mass=m=>D.TARE+(fin(m)&&m>0?Math.min(m,1e13):0),grav=g=>g>0&&fin(g)?g:G;
const DLFC={
 // m: a rakomány tömege; a tartály saját tömege hozzáadódik. area: egy henger felülete, force: az ereje, press: a nyomása
 area(m){return D.A0*Math.pow(mass(m)/D.M0,D.A_EXP)},
 force(m,g){return mass(m)*grav(g)/D.N_CYL},
 press(m,g){return cl(DLFC.force(m,g)/DLFC.area(m),0,D.P_MAX)}
};
W.DLFC=Object.freeze(DLFC);
})(typeof window!=='undefined'?window:globalThis);
