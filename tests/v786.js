'use strict';
/* v7.86 – találkozás Gro'Morral fúrás közben, 5150 km-en. Terv: docs/TERV_talalkozas.md; a lopakodás tesztjei: v787.js */
module.exports=({group,t,eq,ok,near,boot})=>{
group('v7.86) találkozás 5150 km-en');
const g0=boot(),C=g0.sb.GMOC,D=g0.sb.GROMOR.MEET,A=D.AT_M;
t('v7.86 sérülés: legfeljebb 8%, 50% alá sosem viszi, ami alatta van, nem sérül; a kristály a hő veszteségének negyedét veszi el',()=>{eq(C.hurt(100),92);eq(C.hurt(55),50);eq(C.hurt(50),50);eq(C.hurt(30),30);eq(C.hurt(NaN),0);near(C.heatSpd(.7,.25),.775,1e-9);near(C.heatWear(4,.25),3.25,1e-9);eq(C.heatSpd(1,.25),1);eq(C.heatWear(1,.25),1);eq(C.heatSpd(.7,0),.7)});
t('v7.86 a szívdobbanás a határ felé sűrűsödik',()=>{eq(C.near(-3000),0);near(C.near(-1000),.5,1e-9);eq(C.near(0),1);eq(C.near(5),0);eq(C.near(NaN),0);ok(C.beat(1)<C.beat(0))});
const mk=require('./gm787')({boot,ok}).mk;
t('v7.86 távollétben, nagy lépésekkel átfutva nem indul messze a határtól: továbbengedte, a kristály jár',()=>{for(const d of[A+9e5,A+D.SKIP_M+1]){const{S,G,W,f}=mk();S.st='D';S.mode='drill';S.gr={n:0,k:0,a:1};S.depth=S.max=d;S.tr=[['D',d]];S.tn=[[0,0,0,d,0]];G.pd=d;f(.1);ok(!G.on);eq(S.gr.k,1);eq(S.gr.n,1);eq(S.gr.a,0);ok(S.depth>=d)}});
t('v7.86 régi mentés: aki már túl van rajta, megkapja a kristályt; új játéknál és sérült mezőnél nincs hiba; kikapcsolt átvezetővel is jár a kristály',()=>{const b=o=>{const g=boot({store:{drillup1:JSON.stringify(Object.assign({v:7,cash:1,depth:0,st:'idle',max:812,t:1.7e12},o))}});return g.sb.GMO.st()};eq(b({max:5.2e6}).k,1);eq(b({}).k,0);eq(b({ep:{m:255}}).k,1);eq(b({max:5.2e6,ep:{m:31},gr:'rossz'}).k,0);const z=b({gr:{n:-3,k:'x',a:77}});eq(z.n,0);eq(z.a,0);
 const{S,G,W,til,f,win}=mk();S.set.ep=0;let n=0;W.GMOU.card=()=>{n++};til(()=>G.on,20);win();ok(!G.on);f(1);eq(n,1);f(2);eq(n,1);eq(S.gr.k,1)});
t('v7.86 a 6. jelenet csak az átjutás után indul',()=>{const{S,G,W,g}=mk();let n=[];W.EPI.pre=()=>{W.EPI.rdy=true};W.EPI.start=i=>{n.push(W.SCENES.LIST[i].id);S.ep.m=255;return true};S.max=S.depth=A+1;S.st='idle';S.gr={n:0,k:0,a:0};G.st();for(let i=0;i<200;i++)W.EPI.frame(.05);eq(n,[]);S.gr.k=1;for(let i=0;i<200&&!n.length;i++)W.EPI.frame(.05);eq(n,['meet'])});
};
