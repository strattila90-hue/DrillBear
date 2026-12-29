'use strict';
/* A megmaradó roncsok képe: minden roncs egyszer sül, több látható roncsnál is (render/wreckfx.js). Tesztelői jelentés: két sekély roncs a bázis alatt
   képkockánként két új, 0,8 megapixeles vásznat készített, ettől akadozott a felszín. */
module.exports=({group,t,eq,near,ok,boot})=>{
group('Roncsok képe: egyszer sül, akárhány roncs látszik');
const V={K:20,SX:x=>x*20,SY:d=>d*20};
const env=n=>{const g=boot(),X=g.sb,S=g.T.S;S.tb=[];for(let i=0;i<n;i++)S.tb.push({d:9,t:100+i,x:i*20,w:30+i,wk:{a:1.57,g:1,s:1,o:0,x:i*20,d:30+i}});
 const D=X.document,ce=D.createElement;let made=0;D.createElement=function(k){if(k==='canvas')made++;return ce.apply(D,arguments)};const x=ce.call(D,'canvas').getContext('2d');
 const draw=()=>{const a=made;for(const c of X.NUK.list())X.CAV.d_wrk(x,c,V,0,0,100,80,20,1);return made-a};return{g,X,S,draw,undo(){D.createElement=ce}}};
t('egy, két és nyolc roncs: az első kép után egyetlen új vászon sem készül',()=>{for(const n of[1,2,8]){const e=env(n);eq(e.X.NUK.list().length,n);ok(e.draw()>=n,'az első rajz süt');for(let i=0;i<5;i++)eq(e.draw(),0,n+' roncs, '+i+'. képkocka');e.undo()}});
t('nukleáris üregben fekvő roncs (más fektetés, számolt adat) sem sül újra képkockánként',()=>{const e=env(2);e.S.tb=e.S.tb.concat([0,1].map(i=>({d:9,t:300+i,x:200+i*60,w:200,r:20,wk:{a:1.57,g:1,s:1,o:0}})));eq(e.X.NUK.list().filter(c=>c.t==='nuk'&&c.wk).length,2);ok(e.draw()>0);for(let i=0;i<5;i++)eq(e.draw(),0);e.undo()});
t('a tár nem nő korlátlanul: a sírkövek listájából kikerült roncs képe is kikerül',()=>{const e=env(8),W=e.X.WRFX,D=e.X.DOOMDATA;e.draw();for(let k=0;k<6;k++){e.S.tb=e.S.tb.slice(1).concat({d:9,t:200+k,x:300+k*20,w:40,wk:{a:0,g:1,s:1,o:0,x:300+k*20,d:40}});e.draw();ok(W.kept()<=D.KEEP,'tárolt képek: '+W.kept());eq(e.draw(),0)}W.drop();eq(W.kept(),0);e.undo()});
t('a gép új képe (új robbanás) után is minden roncs látszik, hiba nélkül; üres listánál nem süt',()=>{const e=env(2);e.draw();e.X.WRFX.prep();e.draw();eq(e.draw(),0);e.S.tb=[];eq(e.draw(),0);e.undo();eq(e.g.frames(5),[])});
group('Hibajelentés: a 3D nézet és a fordulás a naplóban; a javítás ára a Műhelyben');
t('a 3D ablak zárásakor egy sor kerül a naplóba (fps, akadások, felbontás); üres vagy hibás mérésnél semmi',()=>{const X=boot().sb,L=X.DLOG;L.on=true;const n=L.n;for(const f of[null,undefined,{n:0,s:0,j:0},{n:5,s:0,j:0},{n:NaN,s:1}])L.walk(f,2);eq(L.n,n);L.walk({n:120,s:4,j:3},1.654);eq(L.n,n+1);
 ok(/Körbejárás 3D-ben: átlag 30 fps, 50 ms-nál hosszabb képkocka: 3 db, x1[.,]65/.test(L.text(0)),L.text(0).slice(-200));ok(/3D walk-around: average 30 fps/.test(L.text(1)))});
t('fordulás a felszínen: a napló a látható térbeli gépet is jelzi, nem csak a tartalékmodellt',()=>{const X=boot().sb,L=X.DLOG,M=require('vm').runInContext('MV',X);L.on=true;const last=()=>L.text(0).split('\n').filter(s=>/Fordulási 3D modell/.test(s)).pop()||'';M.u3=0;M.jt=true;L.poll(1e6);ok(/be\/on/.test(last()),last());M.jt=false;L.poll(1e6+50);ok(/ki\/off/.test(last()),last())});
t('„Mindent rendbe”: millió fölött rövid ár, hogy a gomb felirata ne törjön szét; alatta a pontos összeg',()=>{const X=boot().sb,B=X.BP,S=B.svcList,q=c=>{B.svcList=()=>[{k:'h',ic:'',l:'páncél 50%',c,fn(){},tab:'k'}];const h=B.qs();B.svcList=S;return(/<small>(.*?)<\/small>/.exec(h)||[])[1].replace(/\s/g,' ')};eq(q(15367959120000),'15 368 Mrd Ft');eq(q(28638000),'28,6 M Ft');eq(q(355550),'355 550 Ft');eq(q(0),'0 Ft')});
};
