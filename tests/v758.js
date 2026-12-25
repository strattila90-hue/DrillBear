'use strict';
/* v7.58: nyomásálló teherlift (data/liftshell.js, core/physics/liftshell.js, render/lift.js). */
module.exports=({group,t,eq,near,ok,boot})=>{
group('Z182) v7.58: nyomásálló teherlift');
const g=()=>boot({pace:1}).sb;
t('LSH: a fal a nyomással nő, anyagváltásig; a feszültség a megengedett alatt marad',()=>{const{LSH:L,LSHDATA:D}=g();let pt=0;for(let p=1e5;p<3.65e11;p*=1.15){const i=L.tier(p),w=L.wall(p);ok(i>=pt);pt=i;ok(w>=D.WALL_MIN&&w<=D.WALL_MAX,'p='+p+' w='+w);ok(L.stress(p,w)<=D.MAT[i].Y/D.SF*1.0001,'p='+p)}eq(pt,3);eq(L.tier(5e7),0);
 const w=L.need(1e8,1.5e9);near(L.stress(1e8,w),1e9,1e4)});
t('LSH: 0, NaN, Infinity, negatív bemenetre is véges',()=>{const{LSH:L}=g(),o={};for(const v of[0,NaN,Infinity,-5,1e30])for(const m of[0,NaN,1e5]){L.eval(v,v,m,2000,o);for(const k in o)ok(Number.isFinite(o[k])&&o[k]>=0,k+'='+o[k]+' v='+v)}});
t('LSH: kötelek – legalább hatszoros tartalék, páros szám, a saját súlyukkal együtt',()=>{const{LSH:L,LSHDATA:D}=g(),o={};for(const p of[1e6,1e8,9e8,2e10,3.6e11]){L.eval(p,p,1.5e5,2000,o);ok(o.sfr>=D.ROPE_SF-1e-9,'sf='+o.sfr);eq(o.n%2,0);ok(o.load>(1.5e5+o.mass)*9.8)}
 L.eval(1e8,5e7,1e5,2000,o);const a=o.sfw;L.eval(1e8,1e8,1e5,2000,o);ok(a>o.sfw&&o.sfw>=D.SF-1e-9)});
const mk=n=>{const g=boot({pace:1}),S=g.T.S;for(const k in S.u)S.u[k]=6;S.hf=6;g.engineOn();S.set.auto=0;S.fuel=1e4;S.hp=100;S.depth=0;S.x=0;S.tr=[];S.tn=[];S.max=n*2000;S.cash=1e9;S.lf={n,s:0,k:0};g.frames(3);return{g,S,L:g.sb.LIFT,D:g.sb.LIFTDATA,R:g.sb.LIFTR}};
t('a kabin fokozata a legmélyebb megállóhoz igazodik; a kártyán nyomás, fal, kötél, tartalék',()=>{let p=-1;for(const n of[1,3,60,800,3185]){const q=mk(n),i=q.L.tier();ok(i>=p,'n='+n+' tier='+i);p=i;const h=q.L.html();for(const k of['Kabin','Külső nyomás','Falvastagság','Kötélterhelés','Kötelek','Biztonsági tartalék'])ok(h.includes(k),k);ok(!/NaN|Infinity|undefined/.test(h));eq(q.S.depth,0)}eq(p,3)});
t('a gép teljes hosszában a kabinban áll, kémény és árboc behúzva; menetben a zsilipkapu zár, érkezéskor nyílik',()=>{const q=mk(3);for(let i=0;i<200;i++)q.g.frames(1);near(Math.abs(q.S.x),q.D.NOSE,1e-6);ok(q.L.bay());ok(q.R.shut()<.01,'álló: '+q.R.shut());q.g.sb.go('D');let mx=0;for(let i=0;i<300;i++){q.g.frames(1);mx=Math.max(mx,q.R.shut())}ok(mx>.99);eq(q.S.depth,6000);ok(q.R.shut()<.01)});
t('sérült gépet a lift nem visz oda, ahol összeroppanna; javítva vagy sekélyebbre igen',()=>{const q=mk(7);for(const k in q.S.u)q.S.u[k]=4;for(let i=0;i<150;i++)q.g.frames(1);ok(q.L.safe(7)&&q.L.holds(7));q.S.hp=30;ok(q.L.safe(7)&&!q.L.holds(7));q.g.sb.go('D');eq(q.L.seq,null);eq(q.S.depth,0);near(q.g.sb.SHD.sq,0,1e-9);ok(q.L.holds(1));q.S.lf.s=1;q.g.sb.go('D');ok(!!q.L.seq)});
t('v7.56-os mentés: a régi méretű csarnok továbbra is a lifté, és belépéskor kiszélesedik',()=>{const q=mk(1),g=[-7,2000,9.2,2000,0];q.S.tn=[g];ok(q.L.own(g)&&q.g.sb.CLP.safe(g));q.L.room(1);eq(q.S.tn.length,1);eq(g[0],-q.D.NOSE);eq(g[2],q.D.HALL_W);ok(q.L.own(g));
 q.S.tn=[[-7,2000,9.2,2000,0]];q.S.lf.k=1;q.S.depth=2000;q.S.x=7;q.S.st='idle';q.g.frames(3);near(q.S.x,q.D.NOSE,1e-9);eq(q.S.depth,2000);eq(q.S.lf.k,1);eq(q.S.tn.length,1);eq(q.S.tn[0][2],q.D.HALL_W)});
};
