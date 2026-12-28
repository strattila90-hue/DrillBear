'use strict';
/* v7.59-ből megmaradt tesztek: ingyenes élezés, hazaút, zuhanás indulása. A határidő és a kötbér v7.97-ben megszűnt (tests/v797.js). */
module.exports=({group,t,eq,near,ok,boot})=>{
const mk=(o={})=>{const g=boot({pace:1}),S=g.T.S;S.depth=0;S.x=0;S.st='idle';S.cash=o.cash==null?1e12:o.cash;return{g,S}};
group('Z182) v7.59: élezés, hazaút, zuhanás');
t('elkopott fúrófej pénz nélkül: a műhely a bázison ingyen megélezi 60%-ra – a játék nem ragad be; pénzzel, készlettel, lent nem',()=>{
 const go=f=>{const q=mk({cash:0}),S=q.S;S.hw=100;S.cg={};S.fin={};S.dp={};S.dq={};S.hs=[];S.fuel=q.g.T.tank();if(f)f(S,q);q.g.advance(1000);q.g.T.sim();q.g.frames(3);q.g.sb.BIT.rescue();return S};
 eq(go().hw,60);eq(go().cash,0);eq(go(S=>S.hw=99).hw,99);eq(go(S=>S.cash=1e12).hw,100);eq(go(S=>S.cg={Homok:50}).hw,100);eq(go(S=>S.dp={Homok:5e5}).hw,100);eq(go(S=>S.hs=[[0,10]]).hw,100);eq(go((S,q)=>{S.depth=50;S.tr=[['D',50]];S.tn=[[0,0,0,50]];q.g.sb.HYD.pose=1}).hw,100)});
const sumX=S=>S.tr.reduce((a,t)=>a+(t[0]==='R'?t[1]:t[0]==='L'?-t[1]:0),0);
t('hazaút: a vulkán forró zónája és a pálya széle visszatolja a gépet, a meredek lejtőn megcsúszik – a visszaút a valódi helyről számol',()=>{
 for(const sg of[1,-1]){const g=boot({pace:1}),S=g.T.S,sb=g.sb;g.engineOn();S.depth=0;S.x=940*sg;S.tr=[[sg>0?'R':'L',940]];S.fuel=g.T.tank();sb.VOL.gearOk=()=>false;sb.go(sg>0?'R':'L');for(let i=0;i<900&&S.st!=='idle';i++)g.frames(1,i%9?17:300);const s=sb.VOL.nearest(S.x);ok(s[1]>10,'x='+S.x);near(sumX(S)+(S.tr.length?0:S.x),S.x,.6);
  S.depth=1.5;S.x=1300*sg;S.tr=[['D',1.5],[sg>0?'R':'L',1300]];g.frames(2);near(sumX(S),S.x,1e-6)}
 const g=boot({pace:1}),S=g.T.S,sb=g.sb;g.engineOn();S.depth=0;S.x=30;S.tr=[['R',30]];S.fuel=g.T.tank();const o=sb.HILL.drive;let n=0;sb.HILL.drive=function(){const r=o.apply(this,arguments);r.s=Math.max(0,arguments[3]*.4);n++;return r};sb.go('R');g.frames(150);near(sumX(S),S.x,1e-6);g.frames(250);/* v8.10: a lassú indulás miatt később ér előre */ok(n>0&&S.x>31,'x='+S.x+' '+n);near(sumX(S),S.x,1e-6);sb.go('H');g.frames(60);near(sumX(S),S.x,1e-6)});
t('zuhanás indulása: képkockánként folytonos (nincs több méteres ugrás), barlangban és kész aknában is; a felálló gép nem esik be a felállítás vége előtt',()=>{
 const run=(x,erect)=>{const g=boot({pace:1,erect}),S=g.T.S,sb=g.sb;g.engineOn();S.set.abk=1;S.x=x;S.depth=0;S.tr=x?[['R',x]]:[];S.tn=[[0,0,0,300]];S.max=300;S.fuel=g.T.tank();sb.HYD.pose=0;sb.go('D');let mx=0,early=0,p=0;for(let i=0;i<900&&S.depth<60;i++){g.frames(1,16.7);mx=Math.max(mx,(S.depth-p)-Math.abs(sb.NET.vz)*.0334);p=S.depth;if(erect&&S.depth>.3&&sb.HYD.on())early++}return{mx,early,d:S.depth}};
 for(const[x,e]of[[0,1],[1.5,1],[3,1],[0,0],[1,0]]){const r=run(x,e);ok(r.d>=60,'nem esett: '+x+' '+e+' '+r.d);ok(r.mx<.3,'ugrás '+r.mx);eq(r.early,0)}
 const g=boot({pace:1}),S=g.T.S,sb=g.sb;g.engineOn();S.x=0;S.depth=95;S.tr=[['D',95]];S.tn=[[0,0,0,95],[0,97,0,200]];S.max=200;S.fuel=g.T.tank();sb.HYD.pose=1;sb.go('D');let p=95,mx=0;for(let i=0;i<1500&&S.depth<130;i++){g.frames(1,16.7);mx=Math.max(mx,S.depth-p-Math.max(.2,sb.NET.vz*.0334));p=S.depth}ok(S.depth>=130,'d='+S.depth);ok(mx<.3,'áttörés ugrás '+mx)});
};
