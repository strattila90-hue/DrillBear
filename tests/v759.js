'use strict';
/* v7.59: határidő és kötbér (data/contract.js, core/game/contract.js, js/contract.js) – egyetlen sor a Depóban. */
module.exports=({group,t,eq,near,ok,boot})=>{
const DAY=86400e3,mk=(o={})=>{const g=boot(Object.assign({pace:1},o.boot)),S=g.T.S,C=g.sb.CTR;S.depth=0;S.x=0;S.st='idle';S.cash=o.cash==null?1e12:o.cash;C.tick(g.now());return{g,S,C,F:g.sb.CTRC,D:g.sb.CTRDATA}};
// n nap telik el, naponta kétszer ránézve; naponta v bevétel
const days=(q,n,v=0)=>{for(let i=0;i<n;i++){if(v){q.S.cash+=v;q.C.add(v)}for(let k=0;k<2;k++){q.g.advance(DAY/2);q.C.tick(q.g.now())}}};
group('Z182) v7.59: határidő és kötbér');
t('CTRC: kihagyás legfeljebb 48 óra, visszaállított óra 0; kötbér 20%-tól naponta +5, legfeljebb 60%; 0, NaN, végtelen véges',()=>{const{F,D}=mk();
 eq(F.adv(1000,61000),60);eq(F.adv(1000,1000+30*DAY),D.AWAY_S);eq(F.adv(5000,1000),0);eq(F.adv(0,1e12),0);eq(F.adv(NaN,1),0);eq(F.adv(1,NaN),0);
 eq(F.rate(0),0);eq(F.rate(-5),0);eq(F.rate(NaN),0);near(F.rate(1),.2,1e-9);near(F.rate(2),.25,1e-9);near(F.rate(9),.6,1e-9);near(F.rate(1e9),.6,1e-9);
 eq(F.avg([7,0,0,0,0,0,0],1),7);eq(F.avg([7,0,0,0,0,0,0],100),1);eq(F.avg([NaN,Infinity,-5,0,0,0,0],7),0);eq(F.avg(null,3),0);
 eq(F.charge(1,1000,1e6,0),200);eq(F.charge(1,1000,100,50),50);eq(F.charge(1,1000,10,50),0);eq(F.charge(1,0,1e6,0),0);eq(F.charge(5,NaN,NaN,NaN),0);eq(F.left(0,30),30);eq(F.left(29.5*86400,30),1);eq(F.left(99*86400,30),0)});
t('új és régi mentés az 1. napon, teljes határidővel indul; sérült adat javul; mentés és betöltés megőrzi',()=>{const q=mk();delete q.S.pc;q.C.tick(q.g.now());eq(q.S.pc.d,0);eq(q.S.pc.dl,q.D.DEADLINE_D);for(const v of[5,'x',[],{t:NaN},{t:1,last:1,dl:0,d:0,inc:[]},{t:-1,last:1,dl:3,d:0,inc:[0,0,0,0,0,0,0]}]){q.S.pc=v;const s=q.C.st();eq([s.t,s.d,s.dl],[0,0,q.D.DEADLINE_D])}
 days(q,3,500);q.g.T.save();const h=boot({pace:1,store:q.g.store,now:q.g.now()+5e3});eq(h.T.S.pc.d,3);eq(h.T.S.pc.inc[2],500)});
t('a határidőig nincs levonás; utána a napi bevétel 20%-a, naponta több; egy nap csak egyszer',()=>{const q=mk(),n=q.D.DEADLINE_D,v=1e6;q.S.cash=1e13;const c0=q.S.cash;days(q,n,v);near(q.S.cash,c0+n*v,1);days(q,1,v);near(q.S.cash,c0+(n+1)*v-.2*v,1);for(let i=0;i<50;i++)q.C.tick(q.g.now());near(q.S.cash,c0+(n+1)*v-.2*v,1);days(q,1,v);near(q.S.cash,c0+(n+2)*v-.45*v,1)});
t('hosszú kihagyás után legfeljebb két nap számít',()=>{const q=mk(),n=q.D.DEADLINE_D;days(q,n,1e6);const d=q.S.pc.d;q.g.advance(60*DAY);q.C.tick(q.g.now());eq(q.S.pc.d,d+2)});
t('teli tank és teljes javítás ára mindig megmarad; üres kasszánál nincs mínusz; bevétel nélkül nincs kötbér',()=>{const q=mk(),n=q.D.DEADLINE_D,f=q.C.floor();ok(f>0&&Number.isFinite(f));days(q,n,1e12);q.S.cash=f+10;days(q,2);near(q.S.cash,f,1e-3);q.S.cash=5;days(q,2);eq(q.S.cash,5);const r=mk();days(r,n+8);eq(r.S.cash,1e12)});
t('Sandboxban és a Föld közepe után nincs sor és levonás',()=>{for(const k of['sbx','won']){const q=mk();days(q,q.D.DEADLINE_D+1,1e6);q.S[k]=1;const c=q.S.cash;for(let i=0;i<5;i++){q.g.advance(DAY);q.C.tick(q.g.now())}eq(q.S.cash,c);eq(q.C.row(),'')}});
t('csak a Depóban, egyetlen sor; az eladás bevétele a naphoz kerül',()=>{const q=mk(),D=q.g.sb.DEP;eq((D.html().match(/id="dpDl"/g)||[]).length,1);ok(!/dpDl|határidő/.test(q.g.sb.CDK.dock()));q.S.dp={Homok:2000};q.S.dq={};const c=q.S.cash;D.ship();ok(q.S.cash>c);near(q.S.pc.inc[0],q.S.cash-c,.01);
 days(q,q.D.DEADLINE_D+1,1e6);ok(/kötbér: −/.test(q.C.row())&&/late/.test(q.C.row()))});
t('a sor minden nyelven lefordul, a számok benne maradnak',()=>{for(const l of['en','de','sk','cs','uk','ar','zh','ja','hi']){const q=mk({boot:{store:{du_lang:l}}}),tr=s=>q.g.sb.I18N.tr(s.replace(/<[^>]*>/g,''));const a=tr(q.C.row());ok(!/határidő|nap /.test(a)&&a.includes('1')&&a.includes(String(q.D.DEADLINE_D)),l+': '+a);if(l!=='en')ok(!/deadline/.test(a),l+': '+a);days(q,q.D.DEADLINE_D+1);const z=tr(q.C.row());ok(z.includes(String(q.S.pc.d+1))&&!/határidő|nap /.test(z)&&(l==='en'||!/deadline|Day/.test(z)),l+': '+z);q.S.pc.inc.fill(1e6);const y=tr(q.C.row());ok(/%|−/.test(y)&&!/kötbér|nap /.test(y)&&(l==='en'||!/penalty/.test(y)),l+': '+y)}});
t('elkopott fúrófej pénz nélkül: a műhely a bázison ingyen megélezi 60%-ra – a játék nem ragad be; pénzzel, készlettel, lent nem',()=>{
 const go=f=>{const q=mk({cash:0}),S=q.S;S.hw=100;S.cg={};S.fin={};S.dp={};S.dq={};S.hs=[];S.fuel=q.g.T.tank();if(f)f(S,q);q.g.advance(1000);q.g.T.sim();q.g.frames(3);q.g.sb.BIT.rescue();return S};
 eq(go().hw,60);eq(go().cash,0);eq(go(S=>S.hw=99).hw,99);eq(go(S=>S.cash=1e12).hw,100);eq(go(S=>S.cg={Homok:50}).hw,100);eq(go(S=>S.dp={Homok:5e5}).hw,100);eq(go(S=>S.hs=[[0,10]]).hw,100);eq(go((S,q)=>{S.depth=50;S.tr=[['D',50]];S.tn=[[0,0,0,50]];q.g.sb.HYD.pose=1}).hw,100)});
const sumX=S=>S.tr.reduce((a,t)=>a+(t[0]==='R'?t[1]:t[0]==='L'?-t[1]:0),0);
t('hazaút: a vulkán forró zónája és a pálya széle visszatolja a gépet, a meredek lejtőn megcsúszik – a visszaút a valódi helyről számol',()=>{
 for(const sg of[1,-1]){const g=boot({pace:1}),S=g.T.S,sb=g.sb;g.engineOn();S.depth=0;S.x=940*sg;S.tr=[[sg>0?'R':'L',940]];S.fuel=g.T.tank();sb.VOL.gearOk=()=>false;sb.go(sg>0?'R':'L');for(let i=0;i<900&&S.st!=='idle';i++)g.frames(1,i%9?17:300);const s=sb.VOL.nearest(S.x);ok(s[1]>10,'x='+S.x);near(sumX(S)+(S.tr.length?0:S.x),S.x,.6);
  S.depth=1.5;S.x=1300*sg;S.tr=[['D',1.5],[sg>0?'R':'L',1300]];g.frames(2);near(sumX(S),S.x,1e-6)}
 const g=boot({pace:1}),S=g.T.S,sb=g.sb;g.engineOn();S.depth=0;S.x=30;S.tr=[['R',30]];S.fuel=g.T.tank();const o=sb.HILL.drive;let n=0;sb.HILL.drive=function(){const r=o.apply(this,arguments);r.s=Math.max(0,arguments[3]*.4);n++;return r};sb.go('R');g.frames(150);ok(n>0&&S.x>31,'x='+S.x+' '+n);near(sumX(S),S.x,1e-6);sb.go('H');g.frames(60);near(sumX(S),S.x,1e-6)});
};
