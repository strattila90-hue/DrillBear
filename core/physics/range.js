/* core/physics/range.js – hány méter fúrásra elég az üzemanyag (v7.77). Tiszta, determinisztikus, allokációmentes; SI.
     kg/m = ṁ · k / (v · max(1, pk))      ṁ: a motor fogyasztása (kg/s), k: a terhelés szorzója, v: fizikai fúrási sebesség (m/s), pk: a látható tempó szorzója
     s    = üzemanyag / (kg/m)            ugyanaz a fogyasztás, amit az index.html step() a fúrásnál levon */
(function(W){
'use strict';
const X=W.PHX,D=W.RANGEDATA;
function perM(fr,k,v,pk){return v>0?X.div(X.fin(fr,0)*k,v*Math.max(1,X.fin(pk,1))):0}
// 0, ha nincs üzemanyag vagy a gép nem halad
function metres(fuelKg,fr,k,v,pk){const q=perM(fr,k,v,pk);return q>0&&fuelKg>D.EMPTY_KG?X.clamp(X.fin(fuelKg/q,0),0,D.MAX_M):0}
// a motor állandósult terhelése fúráskor: r = kőzet / fej-határ, cf = a raktér telítettsége; o.spd: sebesség-, o.fuel: fogyasztás-szorzó
function load(o,r,cf){const ld=D.LD0+D.LDR*Math.min(D.RMAX,X.fin(r,0))+D.LDC*X.clamp(X.fin(cf,0),0,1),rpm=1-D.RPMK*Math.max(0,ld-D.RPM0);
 o.spd=X.clamp((ld>D.LDS?1-D.SPDK*(ld-D.LDS):1)*Math.min(1,rpm),.3,1);o.fuel=D.F0+D.F1*Math.min(ld,D.RMAX);return o}
// a tartály szintje: 0 rendben, 1 fogytán, 2 alig van, 3 üres
function stage(fuelKg,tankKg){if(!(fuelKg>D.EMPTY_KG))return 3;const f=X.div(fuelKg,tankKg);return f<D.CRIT?2:f<D.LOW?1:0}
// az üzemi töltet, kg: AUTO_H motoróra teljes terhelésen, legfeljebb a tartály. Szénnel, gázolajjal a teli tartály ennél kevesebb, uránnal töredéke.
//   m = P / (η · e) · t      P: a motor teljesítménye (W), η: hatásfok, e: fűtőérték (J/kg)
function full(tankKg,powerW,eff,jkg){const t=Math.max(0,X.fin(tankKg,0)),q=X.fin(eff*jkg,0);return powerW>0&&q>0?Math.min(t,X.fin(powerW/q*D.AUTO_H*3600,t)):t}
W.RANGE=Object.freeze({perM,metres,load,stage,full});
})(typeof window!=='undefined'?window:globalThis);
