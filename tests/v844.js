'use strict';
/* v8.44: akadások – az eltakart égrétegek nem sülnek, a Depó gépképe két képkockában, és a napló kiírja, mi futott akadáskor */
const fs=require('fs'),path=require('path'),rd=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
module.exports=({group,t,eq,near,ok,boot})=>{
group('v8.44: akadások oka és ritkább sütés');
// az égsáv kamu Pixi-nézettel; a sütések számát méri
const sky=A=>{const g=boot(),W=g.sb,K=W.SKB,G=W.GSURF,x=new Proxy({canvas:{width:800,height:900},globalAlpha:1},{get:(o,k)=>k in o?o[k]:()=>{},set:(o,k,v)=>{o[k]=v;return true}});let n=0;
 K.on=true;G.sky0={};G.k=2;G.tx=()=>true;G.prep=()=>true;G.ly=[0,1,2,3].map(()=>({texture:{width:1024,height:256}}));W.SYARD.A=A;
 const f=o=>({c:{height:200},g:{},ok:true,dq:31,k:2,tw:300,th:150,n:4,w:900});K.L=[f(),f(),f(),f()];K.cld=f();K.moon=f();
 K.bakeL=(i,dq,zo,w)=>{n++;const o=K.L[i],q=K.dim(i,zo,W.THEMEDATA.HSKY,K.T2);o.ok=true;o.tw=K.T2.tw;o.th=K.T2.th;o.k=2;o.dq=dq;o.n=Math.ceil(w/o.tw)+1;o.w=(o.n-1)*o.tw;return true};
 return{K,n:()=>n,go:(w,zo)=>K.sky({x,w,h:800,Ys:400,rx:0,K:10,day:1,zo,dt:.016},false)}};
t('eltakart rétegek: a bázison nagyítás közben egy sütés sincs, hiányzó réteg sem kényszeríti a régi utat',()=>{const q=sky(1);for(const o of q.K.L)o.ok=false;for(let i=0;i<60;i++)eq(q.go(300+i*3,1.5-i*.008),true);eq(q.n(),0)});
t('látható rétegek: kizoomoláskor a ráhagyás elég, nem sül képkockánként; ha kell, a kép szélét is lefedi',()=>{const q=sky(0);for(let i=0;i<8;i++)q.go(300,1.3);const a=q.n();for(let i=0;i<60;i++)q.go(300+i,1.3-i*.004);ok(q.n()-a<=8,'sütések: '+(q.n()-a));
 for(const o of q.K.L)ok(o.w>=359*.9,'lefedés '+o.w);const b=q.n();for(let i=0;i<8;i++)q.go(5000,1);ok(q.n()>b,'széles képnél új sütés')});
t('Depó gépképe: a felvétel és a másolás külön lépés; közben készült új felvételnél eldobja',()=>{const g=boot({dp2:1}),W=g.sb,G=W.D2G;let side=null;const part=[];const J={caps:3,S:{s:10,ox:0,oy:0},cv:{},iso(...a){if(a[5]===true){side=a[5];J.caps++}else part.push(a[5].only);return true}};
 const c=()=>new Proxy({},{get:(o,k)=>k in o?o[k]:()=>{},set:(o,k,v)=>{o[k]=v;return true}});W.document.createElement=()=>{const x=c();return{width:1,height:1,getContext:()=>x}};
 let q=G.shot(J);eq(side,true,'csak az oldalkép');eq(q.i,-4);ok(!q.c,'még nincs másolat');/* v8.47: futómű, test, tető, két másolás – öt külön képkocka */for(let i=0;i<5;i++)eq(G.step(q),true);eq(part.join(),'0,1,2');ok(q.c&&q.w>0&&q.h>0);eq(q.i,0);
 q=G.shot(J);J.caps++;let er='';try{G.step(q)}catch(e){er=e.message}ok(er,'más felvétel: hiba, a kép nem készül el rosszul');J.iso=()=>false;eq(G.shot(J),false)});
t('HJOB: a legnagyobb munkát adja, a rövidet nem; a hibát továbbadja, a jelzőket és a visszatérő értéket megtartja',()=>{const H=boot().sb.HJOB;H.reset();eq(H.name(),'');H.add(0,H.MIN_MS-1);eq(H.name(),'');H.add(3,40);H.add(1,20);eq(H.name(),H.LIST[3][2]);H.reset();eq(H.ms,0);
 const o={k:5,f(a,b){return this.k+a+b},g(){throw new Error('x')}};o.f._feel=1;ok(H.wrap(o,'f',0));eq(o.f(1,2),8);eq(o.f._feel,1);eq(H.wrap(o,'f',0),false,'kétszer nem');H.wrap(o,'g',1);let e='';try{o.g()}catch(x){e=x.message}eq(e,'x');eq(H.wrap(null,'f',0),false);eq(H.wrap({},'f',0),false)});
t('napló: az akadás sorában a számítás ideje és a munka neve; összevonásnál a legnagyobbé; ok nélkül a régi sor',()=>{const W=boot().sb,L=W.DLOG,H=W.HJOB;L.clear();const t0=L.t0+10;H.reset();L.hitch(60,t0);ok(/60 ms-os képkocka$/.test(L.line(L.n-1,false)),L.line(L.n-1,false));
 L.clear();const t1=L.t0;H.reset();H.add(0,53);H.js=70;L.hitch(76,t1);H.reset();H.add(3,20);L.hitch(55,t1+100);let s=L.line(L.n-1,false);ok(/76 ms.*2 közül.*számítás 70 ms.*Depó gépképe.*53 ms/.test(s),s);H.reset();H.add(3,90);L.hitch(138,t1+200);s=L.line(L.n-1,true);ok(/138 ms.*sky: hills.*90 ms/.test(s),s)});
t('a figyelt munkák mind létező függvények',()=>{const g=boot({dp2:1}),W=g.sb;for(const q of W.HJOB.LIST)if(q[0]&&W[q[0]])eq(typeof W[q[0]][q[1]],'function',q[0]+'.'+q[1])});
t('lista: az új fájl betöltődik és a gyorsítótárba kerül',()=>{ok(rd('index.html').includes('"js/hitchjob.js"'));ok(rd('sw.js').includes("'js/hitchjob.js'"))});
};
