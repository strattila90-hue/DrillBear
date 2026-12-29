'use strict';
/* Tesztelői jelentésből: a 3D nézet és a fordulás a naplóban, a javítás ára. (A megmaradó roncsok képének tesztjei v8.20-ban megszűntek: roncs a
   következő játékban nincs, lásd tests/boom.js.) */
module.exports=({group,t,eq,near,ok,boot})=>{
group('Hibajelentés: a 3D nézet és a fordulás a naplóban; a javítás ára a Műhelyben');
t('a 3D ablak zárásakor egy sor kerül a naplóba (fps, akadások, felbontás); üres vagy hibás mérésnél semmi',()=>{const X=boot().sb,L=X.DLOG;L.on=true;const n=L.n;for(const f of[null,undefined,{n:0,s:0,j:0},{n:5,s:0,j:0},{n:NaN,s:1}])L.walk(f,2);eq(L.n,n);L.walk({n:120,s:4,j:3},1.654);eq(L.n,n+1);
 ok(/Körbejárás 3D-ben: átlag 30 fps, 50 ms-nál hosszabb képkocka: 3 db, x1[.,]65/.test(L.text(0)),L.text(0).slice(-200));ok(/3D walk-around: average 30 fps/.test(L.text(1)))});
t('fordulás a felszínen: a napló a látható térbeli gépet is jelzi, nem csak a tartalékmodellt',()=>{const X=boot().sb,L=X.DLOG,M=require('vm').runInContext('MV',X);L.on=true;const last=()=>L.text(0).split('\n').filter(s=>/Fordulási 3D modell/.test(s)).pop()||'';M.u3=0;M.jt=true;L.poll(1e6);ok(/be\/on/.test(last()),last());M.jt=false;L.poll(1e6+50);ok(/ki\/off/.test(last()),last())});
t('„Mindent rendbe”: millió fölött rövid ár, hogy a gomb felirata ne törjön szét; alatta a pontos összeg',()=>{const X=boot().sb,B=X.BP,S=B.svcList,q=c=>{B.svcList=()=>[{k:'h',ic:'',l:'páncél 50%',c,fn(){},tab:'k'}];const h=B.qs();B.svcList=S;return(/<b class="amt[^>]*>(.*?)<\/b>/.exec(h)||[])[1].replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim()};eq(q(15367959120000),'15 368 Mrd Ft');eq(q(28638000),'28,6 M Ft');eq(q(355550),'355 550 Ft');eq(q(0),'0 Ft')});
};
