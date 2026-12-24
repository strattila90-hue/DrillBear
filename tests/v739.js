'use strict';
/* v7.39 – nagy, saját rajzolású ikonok a főmenüben (data/mmicons.js) és gyorsabb föld alatti kanyar (data/blade.js TURN_V, CUT_K_M; ARC.shown) */
module.exports=({group,t,eq,near,ok,boot})=>{const rd=f=>require('fs').readFileSync(__dirname+'/../'+f,'utf8');
group('Z155) v7.39: nagy menüikonok, gyorsabb kanyar');
t('ikonok: mind a hét megvan, 64-es rács, a színátmenetek azonosítói egyediek és a hivatkozások léteznek; a menü ezeket használja',()=>{const g=boot(),I=g.sb.MMICONS,ids=new Set();
 for(const k of['newg','sav','miss','set','ref','abo','back']){const s=I[k];ok(/^<svg viewBox="0 0 64 64"/.test(s)&&!/undefined|NaN/.test(s),k);const own=[...s.matchAll(/ id="([^"]+)"/g)].map(m=>m[1]);for(const i of own){ok(!ids.has(i),'egyedi: '+i);ids.add(i)}for(const m of s.matchAll(/url\(#([^)]+)\)/g))ok(own.includes(m[1]),k+': '+m[1])}
 g.T.S.max=500;const h=g.sb.MM2.html();for(const k of['newg','sav','miss','set','ref','abo'])ok(h.includes(I[k]),'a menüben: '+k);
 const ix=rd('index.html');ok(ix.indexOf('"data/mmicons.js"')>0&&ix.indexOf('"data/mmicons.js"')<ix.indexOf('"js/mm2.js"'),'sorrend');ok(rd('sw.js').includes("'data/mmicons.js'"))});
// egy lefelé -> jobbra forduló a valódi játékciklusban, 1× időgyorsítással; v0: az egyenes fúrás sebessége
function turn(){const g=boot({seed:1,oldv:1}),T=g.T,S=T.S,A=g.sb.ARC,LK=g.sb.LK;S.u.f=T.HD.length-1;S.u.d=9;S.u.h=8;S.u.t=5;g.engineOn();S.depth=671;S.x=0;S.tn=[[0,0,0,671]];S.tr=[['D',671]];S.st='idle';S.fuel=1e6;S.set.sc=1;S.cg={};S.ahd='D';S.set.grid=1;S.set.arc=0;g.sb.on('step',()=>{S.cg={}});
 const F=n=>g.frames(n,1000/30);T.go('D');F(150);const a=S.depth;F(60);const v0=(S.depth-a)/2;T.go('R');const r={v0,arc:0,shown:new Set(),st:new Set(),all:0};
 while(r.all<45*30&&(A.pl||LK.on||r.all<5)){if(A.pl){r.shown.add(A.shown(S.st));r.st.add(S.st);r.arc++}F(1);r.all++}r.arc/=30;r.all/=30;r.ab=LK.last.ab;r.after=A.shown(S.st);return r}
t('kanyar: 671 m-en, ~2,2 m/s-nál az ív 14 mp alatt kész (v7.38: 18,9 mp), nem szakad meg; a kijelzett irány végig az új irány, miközben a lépcső váltakozik',()=>{const r=turn();ok(r.v0>1.8&&r.v0<2.6,'egyenes: '+r.v0.toFixed(2));ok(r.arc>5&&r.arc<14,'ív: '+r.arc.toFixed(1)+' s');ok(r.all<23,'teljes: '+r.all.toFixed(1)+' s');eq(r.ab,0);eq([...r.shown],['R']);eq([...r.st].sort(),['D','R']);eq(r.after,'R')});
t('ARC.shown: terv nélkül a valódi irány; U-fordulónál a végső irány; állva és hazaúton nem ír felül',()=>{const A=boot().sb.ARC;A.pl=null;for(const s of['L','R','U','D','idle','H'])eq(A.shown(s),s);A.pl={tgt:'R',cur:'D',next:'U'};eq(A.shown('D'),'U');A.pl={tgt:'R',cur:'D'};eq(A.shown('D'),'R');eq(A.shown('idle'),'idle');eq(A.shown('H'),'H');A.pl=null});
t('TURN_V = 4/π (a lépcsős pálya és az ív hosszaránya), csak az ívben hat',()=>{const D=boot().sb.LKDATA;near(D.TURN_V,4/Math.PI,.01)})};
