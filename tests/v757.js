'use strict';
/* v7.57: a HAZA gomb átmenete – rövid emelés, elsötétülés, egyből a felszínen (data/hoist.js, core/game/hoist.js, js/winch.js). */
module.exports=({group,t,eq,near,ok,boot})=>{
const mk=(d,o={})=>{const g=boot({pace:1}),S=g.T.S;g.engineOn();S.set.auto=0;S.fuel=500;S.x=o.x==null?80:o.x;S.depth=d;S.tr=[['R',S.x],['D',d]];S.tn=[[S.x,0,S.x,d]];g.frames(2);return{g,S,W:g.sb.WIN,C:g.sb.HOISTC,D:g.sb.HOISTDATA}};
const run=(q,f)=>{let n=0;for(;n<900&&(q.S.st==='H'||q.W.on());n++){q.g.frames(1);f&&f(n)}return n};
group('Z181) v7.57: HAZA átmenettel');
t('HOISTC: emelkedés folytonos, a váltásnál teljes sötétség; sekélyről nincs sötét; 0, NaN és a Föld közepe véges',()=>{const{C,D}=mk(50),o={};
 for(const d of[0,5,D.SHORT_M,D.SHORT_M+.01,300,6371000]){let p=0;const T=C.dur(d);for(let s=0;s<T-1e-6;s+=.01){C.rise(s,d,o);ok(o.up>=p-1e-9&&o.up<=d+1e-9&&o.a>=0&&o.a<=1&&!o.end,'d='+d+' s='+s);p=o.up}C.rise(T-1e-6,d,o);ok(d>D.SHORT_M?o.a>.999:o.a===0);C.rise(T,d,o);ok(o.end&&o.up===d)}
 C.rise(NaN,NaN,o);ok(o.up===0&&o.a===0&&!o.end);C.rise(1e9,Infinity,o);ok(Number.isFinite(o.up));eq(C.light(1),1);eq(C.light(0),0);eq(C.light(NaN),0)});
t('bármilyen mélyről 3 mp alatt a felszínen fekszik, a kép közben elsötétül, a végén világos; üzemanyag nem fogy, a hely marad',()=>{for(const d of[25,1200,2e6]){const q=mk(d),f=q.S.fuel;let mx=0;q.g.T.go('H');ok(q.W.on());const n=run(q,()=>{mx=Math.max(mx,q.W.dark())});ok(n*16.7<3000,d+' m: '+n);eq(q.S.depth,0);eq(q.S.x,80);eq(q.S.tr,[['R',80]]);eq(q.S.st,'idle');ok(mx>.95,'sötét: '+mx);near(q.S.fuel,f,.05);q.g.frames(60);eq(q.W.dark(),0)}});
t('sekélyről végig látszik, nincs ugrás',()=>{const q=mk(12);let p=12,j=0,mx=0;q.g.T.go('H');run(q,()=>{j=Math.max(j,Math.abs(q.S.depth-p));p=q.S.depth;mx=Math.max(mx,q.W.dark())});eq(q.S.depth,0);eq(mx,0);ok(j<1,'ugrás '+j)});
t('közben az irányparancs hatástalan, utána azonnal indul; az új állapotban nem marad sötét a kép',()=>{const q=mk(400);q.g.T.go('H');q.g.frames(40);q.g.T.go('D');ok(q.W.seq&&q.S.st==='H');run(q);q.g.T.go('R');eq(q.S.st,'R');
 const r=mk(400);r.g.T.go('H');r.g.frames(55);r.S.win=0;r.S.st='idle';r.S.depth=0;r.S.tr=[];r.g.frames(60);ok(!r.W.on());eq(r.W.dark(),0)});
t('szünetben áll a menet, utána ott folytatja',()=>{const q=mk(400);q.g.T.go('H');q.g.frames(30);const p=q.W.seq.p;q.g.sb.PAU.set(1);q.g.advance(6e4);q.g.frames(3);ok(q.W.seq);q.g.sb.PAU.set(0);q.g.frames(1);ok(q.W.seq&&q.W.seq.p-p<.05)});
t('a Depó képe előre készül: csak álló gépnél, érintés után várva; mozgás közben nem',()=>{const q=mk(50),R=q.g.sb.DRIG,w0=R.warm;let n=0;R.warm=()=>{n++};try{R.on=false;R.tp=0;R.wt=0;q.S.st='idle';R.tick(1e6);eq(n,1);R.tick(1e6+10);eq(n,1);q.S.st='D';R.tick(2e6);eq(n,1);q.S.st='idle';R.tp=3e6;R.tick(3e6+5);eq(n,1);R.tick(3e6+5000);eq(n,2)}finally{R.warm=w0}});
};
