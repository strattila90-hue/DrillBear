/* core/game/hoist.js – a HAZA átmenet tiszta számításai (HOISTC). Node alatt is fut; UI, DOM és S nélkül. */
(function(W){
'use strict';
const D=W.HOISTDATA,num=v=>Number.isFinite(+v)?+v:0,c1=v=>v>0?(v<1?v:1):0,sm=u=>u*u*(3-2*u);
const HOISTC={
 dur(dist){return num(dist)>D.SHORT_M?D.T_UP:D.T_SHORT},
 // t mp után, dist: út a felszínig (m); o: {up: emelkedés (m), a: sötétség 0..1, p: 0..1, end: a gép a felszínre kerül}
 rise(t,dist,o){t=Math.max(0,num(t));dist=Math.max(0,num(dist));const u=c1(t/HOISTC.dur(dist)),far=dist>D.SHORT_M;
  o.p=u;o.end=u>=1;o.up=o.end?dist:far?D.TRAVEL_M*u*u:dist*sm(u);o.a=far?sm(c1((u-D.DARK[0])/(D.DARK[1]-D.DARK[0]))):0;return o},
 // kivilágosodás: k 1-ről 0-ra lineárisan fogy, a sötétség lágy
 light(k){return sm(c1(num(k)))}
};
W.HOISTC=HOISTC;
})(typeof window!=='undefined'?window:globalThis);
