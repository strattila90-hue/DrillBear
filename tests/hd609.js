'use strict';
/* v6.09: Dioráma akna-szerelvények (js/hd2dshaft.js, Z55). */
module.exports=({group,t,eq,near,ok,boot})=>{
const fs=require('fs'),rd=f=>fs.readFileSync(__dirname+'/../'+f,'utf8');
group('Z55) v6.09: akna-szerelvények');
const cvs=()=>{const n={c:0};const c=new Proxy({},{get:(o,k)=>k in o?o[k]:(...a)=>{n.c++;for(const v of a)if(typeof v==='number'&&!Number.isFinite(v))n.bad=(n.bad||0)+1},set:(o,k,v)=>(o[k]=v,true)});return{c,n}};
t('regisztrálva; csak Dioráma módban, a függőleges járat után, a gallér a vágáson kívül (felszínre érő akna)',()=>{const h=rd('index.html'),sw=rd('sw.js');
 ok(h.indexOf('js/hd2dshaft.js')>0&&sw.includes("'js/hd2dshaft.js'"));ok(/tunV\(x,a2,b2,X1,oy,kk,lcc\);if\(cr\)CLP\.crack\(x,cr,1,a2,b2,X1,oy,K\);if\(wbx&&window\.HSHAFT\)HSHAFT\.seg\(x,a2,b2,X1,oy,K\)/.test(h));
 ok(/x\.restore\(\);if\(wbx&&window\.HSHAFT&&!hill\)for\(let i=0;i<S\.tn\.length;i\+\+\)/.test(h));ok(/HSHAFT\.collar\(x,X1,Ys\)/.test(h))});
t('adatok: a szerelvények az aknán belül vannak, a lépések pozitívak, a színek érvényesek',()=>{const g=boot(),D=g.sb.THEMEDATA.HSHAFT,HEX=/^#[0-9a-f]{6}$/i;ok(Object.isFrozen(D));
 ok(D.IN>0&&D.IN<22&&D.SET_M>0&&D.RUNG_M>0&&D.FLANGE_M>0&&D.BRACE>=0&&D.BRACE<=1&&D.COL>0&&D.COL_H>0&&D.HZ>0&&D.HZ<=D.COL_H);
 for(const v of[...D.LAD,...D.CAB,D.PIPE])ok(Math.abs(v)<D.IN,String(v));ok(D.LAD[0]<D.LAD[1]);
 for(const k of['WOOD','PIPEC','CONC','HAZ'])ok(D[k].every(c=>HEX.test(c)),k);ok(HEX.test(D.LADC)&&HEX.test(D.CABC))});
t('rajz: normál és rossz bemenet (NaN, 0, végtelen, fordított tartomány) – nem dob, nem ad ki nem véges számot; a lépcsőzés véges',()=>{const g=boot(),H=g.sb.HSHAFT;
 for(const a of[[0,900,100,-300,10],[-60,975,206,5000,10],[100,50,100,0,10],[NaN,900,100,0,10],[0,900,NaN,0,10],[0,900,100,NaN,10],[0,900,100,0,0],[0,900,100,0,Infinity],[0,900,100,0,.01],[0,900,100,-1e9,10]]){const {c,n}=cvs();H.seg(c,...a);ok(!n.bad,String(a));ok(n.c<5e4,'hívások '+n.c)}
 for(const a of[[100,300],[NaN,300],[100,NaN],[Infinity,300]]){const {c,n}=cvs();H.collar(c,...a);ok(!n.bad,String(a))}
 const {c,n}=cvs();H.seg(c,100,50,100,0,10);ok(n.c===0)});
t('az ácsolat (keresztmerevítés, keret) nem lóg ki a járat végén a kifúratlan kőzetbe, és a járat teteje fölé sem',()=>{const g=boot(),H=g.sb.HSHAFT,K=10,IN=g.sb.THEMEDATA.HSHAFT.IN;let n=0,lo=0,hi=0,bad=[];
 const pt=(x,y)=>{n++;if(y<lo-.01||y>hi+.01||Math.abs(x-100)>IN)bad.push([x,y])},c={beginPath(){},stroke(){},moveTo:pt,lineTo:pt,fillRect(x,y,w,h){if(w>IN*2&&y+h>hi+1.6)bad.push(['keret',y,h])}};
 for(let e=0;e<120;e++){lo=e%7*9;hi=lo+20+e*5.3;H.seg(c,lo,hi,100,-e*13.7,K)}ok(n>50,'van merevítés: '+n);eq(JSON.stringify(bad.slice(0,3)),'[]')});
t('zero-GC: a rajzban nincs closure, tömb vagy összefűzött szöveg',()=>{const s=rd('js/hd2dshaft.js'),i=s.indexOf('const H={'),j=s.indexOf('W.HSHAFT=H',i);ok(i>0&&j>i);ok(!/=>|\bnew\b|`|\[\s*\]|=\[|,\[|\+'|'\+/.test(s.slice(i,j)))});
};
