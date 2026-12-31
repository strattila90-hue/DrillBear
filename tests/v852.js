'use strict';
/* v8.52: a Műhely és a Depó gépképe képkockánként egy rövid lépésben sül (render/bpmach.js step, render/depot2/rigob.js pass, js/jturn.js tiles) */
const fs=require('fs'),R=require('path').join(__dirname,'..')+'/',rd=f=>fs.readFileSync(R+f,'utf8');
module.exports=({group,t,eq,near,ok,boot})=>{
group('Z852) v8.52: a gépképek sütése több képkockára osztva');
const cv=W=>{const mk=()=>{const c={width:1,height:1,put:0,getContext:()=>x},x=new Proxy({canvas:c,getImageData:(a,b,w,h)=>({data:new Uint8ClampedArray(w*h*4)}),createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData(){c.put++}},{get:(o,k)=>k in o?o[k]:()=>{},set:(o,k,v)=>{o[k]=v;return true}});return c};W.document.createElement=mk},
 J=()=>{const o={caps:0,S:{s:10,ox:0,oy:0},cv:{},ob:null,isoOk:()=>true,iso(...a){o.ob=a[5];o.caps++;return true}};return o};
t('Műhely: a kép lépésenként készül el, csak az oldalkép felvételéből; addig az előző kép marad; kész után nincs több munka',()=>{const g=boot({dp2:1}),W=g.sb,M=W.BPM,j=J();cv(W);W.window.JTN=W.JTN=j;W.D2G.k=()=>'a';
 eq(M.sync(),true);eq(j.caps,0,'a megnyitás képkockájában nem sül');eq(M.pic,null);let n=0;while(!M.pic&&n<40){M.next();n++}eq(n,W.BPMDATA.BANDS+6);eq(j.caps,1);eq(j.ob,true);ok(M.line&&M.line.put===1);eq(M.stale(),false);const p=M.pic;eq(M.sync(),true);M.next();eq(M.pic,p);eq(j.caps,1);
 W.D2G.k=()=>'b';eq(M.sync(),true);M.next();M.next();eq(M.pic,p,'készülés közben a régi látszik');for(let i=0;i<20;i++)M.next();ok(M.pic!==p);eq(j.caps,2)});
t('Műhely: közben készült idegen felvételnél vagy hibánál eldobja; kép nélkül a sík rajz marad, később újrapróbálja',()=>{const g=boot({dp2:1}),W=g.sb,M=W.BPM,j=J();cv(W);W.window.JTN=W.JTN=j;W.D2G.k=()=>'a';M.sync();M.next();j.caps++;M.next();eq(M.pic,null);ok(M.err);eq(M.sync(),false,'rögtön nem próbálja újra');
 eq(M.stale(),true);g.advance(5e3);eq(M.sync(),true)});
t('Műhely: a sávonként számolt tervrajz ugyanaz, mint az egyben számolt',()=>{const M=boot().sb.BPM,a=40,b=31,p=new Uint8ClampedArray(a*b*4);for(let i=0;i<p.length;i++)p[i]=(i*37+(i>>5)*91)%256;const L=M.lum(p,a,b),q=new Uint8ClampedArray(a*b*4),r=new Uint8ClampedArray(a*b*4);M.lines(p,L,q,a,b,0,b);for(let i=0;i<3;i++)M.lines(p,L,r,a,b,Math.floor(b*i/3),Math.floor(b*(i+1)/3));let e=0,s=0;for(let i=0;i<q.length;i++){if(q[i]!==r[i])e++;s+=q[i]}eq(e,0);ok(s>0)});
t('Depó: egy menet darabjai külön képkockában, sorban; a tömör belső az utolsó után, egyszer; a menet utána lép tovább',()=>{const g=boot({dp2:1}),W=g.sb,O=W.D2O3;cv(W);const seen=[];let fill=0;const f=O.fill;O.fill=()=>{fill++};O.back=O.roof=O.post=()=>{};
 const T={caps:1,iso(t,k,e,d,o,ob){if(ob===true)return true;seen.push(ob.only+':'+ob.tile);if(ob.tile<1)return 2;ob.pass(ob.only,{},{},T.S,.5);return true},S:{}};
 const G=W.D2G,q={q:O.shot(T,10,20,10,[0,0]),w:20,h:10,i:-4};let n=0;while(q.i<-1&&n<20){G.step(q);n++}eq(seen.join(),'0:0,0:1,1:0,1:1,2:0,2:1');eq(fill,1);eq(n,7);O.fill=f});
t('a térbeli modell darabolása: a kért darab készül, az utolsóig jelzi a hátralévőt',()=>{const s=rd('js/jturn.js');ok(/only\+1<n\?null:c/.test(s));ok(/tiles\(w,h,k,e,ob\.tile\)/.test(s));ok(/\['BPM','step'/.test(rd('js/hitchjob.js')))});
};
