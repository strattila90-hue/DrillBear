/* core/game/contract.js – a határidő és a kötbér tiszta számításai (CTRC). Node alatt is fut; UI, DOM és S nélkül. */
(function(W){
'use strict';
const D=W.CTRDATA,num=v=>Number.isFinite(+v)?+v:0,pos=v=>Math.max(0,num(v));
const CTRC={
 // az eltelt idő (s) két óraállás (ms) között: visszaállított óra 0, egy kihagyás legfeljebb AWAY_S
 adv(last,now){return last>0&&now>0?Math.min(D.AWAY_S,pos((now-last)/1000)):0},
 day(t){return Math.floor(pos(t)/D.DAY_S)},              // hány teljes projektnap telt el
 left(t,dl){return Math.max(0,Math.ceil(num(dl)-pos(t)/D.DAY_S))},
 rate(n){n=Math.floor(num(n));return n>=1?Math.min(D.KMAX,D.K0+D.KD*(n-1)):0}, // n: a késés napja
 // átlagos napi bevétel: inc = gyűrű AVG_D nappal, days = a gyűrűbe került napok száma
 avg(inc,days){const n=Math.min(D.AVG_D,Math.floor(num(days)));if(n<1||!inc)return 0;let s=0;for(let i=0;i<D.AVG_D;i++)s+=pos(inc[i]);const v=s/n;return Number.isFinite(v)?v:0},
 // egy teljes út üzemanyaga (kg): amíg a raktár megtelik (capKg / perKgM méter, drillKgM kg/m), és az út lefelé (d m, downKgM kg/m); legfeljebb egy teli tank
 trip(capKg,perKgM,drillKgM,d,downKgM,tankKg){const v=D.TRIP_K*(pos(capKg)/Math.max(1e-6,pos(perKgM))*pos(drillKgM)+pos(d)*pos(downKgM));return Math.min(pos(tankKg),Number.isFinite(v)?v:pos(tankKg))},
 // a levonás: a pénz nem csökken floor alá
 charge(n,avg,cash,floor){return Math.min(CTRC.rate(n)*pos(avg),Math.max(0,pos(cash)-pos(floor)))}
};
W.CTRC=CTRC;
})(typeof window!=='undefined'?window:globalThis);
