'use strict';
/* v8.24: a fúrás és a napkelte zenéje, új üledékréteg (a nagy összegek helyett: tests/muhely3.js) */
const fs=require('fs'),path=require('path'),R=path.join(__dirname,'..'),rd=f=>fs.readFileSync(path.join(R,f),'utf8');
module.exports=({group,t,eq,near,ok,boot})=>{
group('v8.24: zene, kavicsos üledék');
const G=boot(),X=G.sb;
t('v8.24 kép: az üledékréteg ismételhető méretű',()=>{const b=fs.readFileSync(path.join(R,'assets/gfx/layer_01_uledek.png'));eq(b.readUInt32BE(16),512);eq(b.readUInt32BE(20),512);ok(b.length<6e5)});
const C=X.SCOREC,Z=X.SCOREDATA,I=X.FINST.I;
t('v8.24 zene: fúrás az első; napkelte csak a felszínen, hajnalban, naponta egyszer',()=>{eq(C.mode(true,500,6,false),'dock');eq(C.mode(false,0,6,false),'dawn');eq(C.mode(false,0,6,true),'amb');eq(C.mode(false,0,12,false),'amb');eq(C.mode(false,0,5,false),'amb');eq(C.mode(false,300,6,false),'amb');eq(C.mode(true,0,6,false),'amb');eq(C.mode(false,0,NaN,false),'amb')});
t('v8.24 kotta: minden hang létező hangszer, véges, a hallható tartományban; szélső ütemek üresek; ugyanaz az ütem ugyanaz',()=>{
 const own={org:1,tck:1},chk=(o,k)=>{for(const e of o){ok(own[e[1]]||I[e[1]],k+' '+e[1]);for(const q of[e[0],e[2],e[3],e[4]])ok(Number.isFinite(q),k+JSON.stringify(e));ok(e[0]>=0&&e[0]<16&&e[3]>0&&e[4]>0&&e[4]<=1,k+JSON.stringify(e));if(/^(org|str|stc|brs|chr|hrp|flt)$/.test(e[1]))ok(e[2]>=20&&e[2]<=105,k+JSON.stringify(e))}};
 for(let b=0;b<Z.dock.BARS*4;b++){const o=C.dock(b,b%2);ok(o.length>4&&o.length<70,'dock '+b+' '+o.length);chk(o,'dock '+b)}
 for(let b=0;b<Z.dawn.BARS;b++){const o=C.dawn(b);ok(o.length>3);chk(o,'dawn '+b)}
 let fb=0;for(const f of Z.dawn.FORM){fb+=f[1];ok(Z.dawn.CH[f[0]].length>=f[1]&&Z.dawn.MEL[f[0]],f[0])}eq(fb,Z.dawn.BARS);for(const f of[C.dock,C.dawn])for(const b of[-1,NaN,Infinity])eq(f(b).length,0);eq(C.dawn(Z.dawn.BARS).length,0);eq(JSON.stringify(C.dock(35)),JSON.stringify(C.dock(35)))});
t('v8.24 lejátszó: egyszerre kevés hang, semmi nem marad ki; alvás után nem zúdul; a napkelte véget ér',()=>{const Q=X.SCORE,P=Q.play,B=Q.bus;let n=0,mx=0,late=0;Q.bus=()=>({gain:{value:0}});let now=0;Q.play=(c,o,e,t)=>{n++;if(t<=now)late++};Q.dst=null;Q.out=null;
 try{Q.bk=0;Q.begin('dock',.3);const T=40;for(;now<T;now+=.12){const a=n;Q.feed({},{},now);mx=Math.max(mx,n-a)}ok(mx<=Z.MAX_N);ok(late<2,'késik '+late);let all=0;const bar=16*C.stepS('dock');for(let b=0;(b+1)*bar<T;b++)all+=C.dock(b).length;ok(n>=all,n+'<'+all);
  now+=3600;const a=n;Q.feed({},{},now);ok(n-a<=Z.MAX_N);Q.begin('dock',now+.3);eq(Q.bar%4,0);
  Q.begin('dawn',now+.3);let e=false,k=0;for(;k<1200&&!e;k++,now+=.12)e=Q.feed({},{},now);ok(e);near(k*.12,Z.dawn.BARS*16*C.stepS('dawn'),2)}finally{Q.play=P;Q.bus=B;Q.out=null;Q.k=''}});
};
