'use strict';
/* v8.43: a telep eleje (YGATE), nap és hold helye (ORBC), sima kanyar, összehúzott műszerfal */
module.exports=({group,t,eq,near,ok,boot})=>{
const fs=require('fs'),rd=f=>fs.readFileSync(__dirname+'/../'+f,'utf8');
const ctx=()=>{const n={d:[],bad:0},c=new Proxy({globalAlpha:1},{get(o,k){if(k in o)return o[k];return(...a)=>{for(const v of a)if(typeof v==='number'&&!Number.isFinite(v))n.bad++;if(k==='drawImage')n.d.push(a)}},set(o,k,v){o[k]=v;return true}});return{c,n}};
group('v8.43) Telep eleje, égitestek, kanyar, műszerfal');
t('nap és hold: a horizont mögül kel, delel, lenyugszik; nagyításkor a mérete és az íve a képernyőn változatlan',()=>{const W=boot().sb,C=W.ORBC,D=W.ORBD,o=[0,0,0,0];
 C.place(o,0,300,1,1,0,0,400,800,12,D);ok(o[1]-o[2]>=300-1e-6,'kelés előtt a horizont alatt');eq(o[3],1);near(o[0],40,1e-9);
 C.place(o,.5,300,1,1,0,0,400,800,12,D);ok(o[1]+o[2]<300-100,'délben magasan');ok(o[1]-o[2]>0,'a képen belül');eq(o[3],0);near(o[2],12,1e-9);const h=300-o[1];
 for(const[zo,az,tx,ty]of[[1,2,-200,-300],[.5,1,0,0],[1.3,1.7,-90,-333]]){const hor=((300)/zo-ty)/az;C.place(o,.5,hor,zo,az,tx,ty,400,800,12,D);near(zo*(az*o[0]+tx),200,1e-6);near(300-zo*(az*o[1]+ty),h,1e-6);near(o[2]*zo*az,12,1e-9)}
 for(const v of[NaN,Infinity,0,undefined]){C.place(o,v,v,v,v,v,v,v,v,v,D);ok(o.every(Number.isFinite),String(v))}});
t('a tárgyak hátulról előre állnak, egyik sem épületben; minden kép a lapon, átfedés nélkül',()=>{const W=boot().sb,D=W.YGATED,Z=W.SCNDATA.SIZE.gt,Q=D.SPR,K=Object.keys(Q);let p=1e9;
 for(const q of D.LIST){ok(Q[q[0]],q[0]);ok(q[2]<=p,q+' sorrend');p=q[2];if(q[0]==='ft')continue;for(const b of W.SITEBD.B)if(q[2]<b.Y+b.DP*b.K&&q[2]>b.Y-1){const l=q[1]+Q[q[0]][4],a=W.SBLC.x0(b);ok(l>a+b.W*b.K-1||l+Q[q[0]][5]<a+1,q+' a(z) '+b.id+' épületben')}}
 for(const k of K){const a=Q[k];ok(a[0]+a[2]<=Z[0]&&a[1]+a[3]<=Z[1],k);near(a[2]/a[3],a[5]/a[6],.06*a[2]/a[3],k);for(const j of K)if(j<k){const b=Q[j];ok(a[0]>=b[0]+b[2]||b[0]>=a[0]+a[2]||a[1]>=b[1]+b[3]||b[1]>=a[1]+a[3],k+' '+j)}}
 ok(fs.statSync(__dirname+'/../assets/scene/yard_gate.webp').size<160*1024,'a lap 160 KB alatt')});
t('rajz: kép nélkül semmi; képpel véges, tárgyanként egy másolás; a képen kívüli kimarad',()=>{const W=boot().sb,T=W.YGATE;eq(T.begin(),false);eq(T.gen({},7),0);eq(T.crane({},0,1),false);const o0=T.o,ok0=T.ok;try{T.o={c:{},g:{},key:0,k:1};T.ok=()=>true;W.SYARD.hill=false;
 for(const w of[412,1366])for(const rx of[-400,-84,0,60,150,400]){const q=ctx();eq(T.begin(),true);T.upto(q.c,0,500,w,rx,w/2,10);T.rail(q.c,1,500,w,rx,w/2,10);T.rail(q.c,-1,500,w,rx,w/2,10);eq(q.n.bad,0);eq(q.n.d.length,T.n);ok(T.n<(w>999?95:55),rx+': '+T.n);for(const a of q.n.d)ok(a[5]<=w&&a[5]+a[7]>=0)}
 const g=ctx();T.mouth(g.c,100,300,10,0,false);eq(g.n.d.length,0,'0 m mélyen nincs nyílás');for(const d of[.3,1.6,900])T.mouth(g.c,100,300,10,d,true);eq(g.n.d.length,3);eq(g.n.bad,0);ok(T.open(.3)<T.open(1)&&T.open(5)===1&&T.open(NaN)===0)}finally{T.o=o0;T.ok=ok0}});
t('daru: két keret és két sín, a talpuk a saját sínjükön; a gép mögött és előtt',()=>{const W=boot().sb,D=W.YGATED.CRANE,G=W.GANTDATA,Y=W.YARDDATA;ok(D.X0<=G.PARK_X-G.LEG-2&&D.X1>=G.PARK_X+G.LEG+2,'a sín végig ér');near(D.Z0,G.BEAM_Z,1e-9);
 const z=y=>Y.H*y/(Y.D+y);ok(z(D.Y)<Y.STRIP.Z1&&z(-D.Y)>Y.STRIP.Z0,'mindkét sín az elülső csíkon');const s=rd('render/gantry.js');ok(/YGATE\.crane\(V,G\.c\[0\],-1\)/.test(s)&&/YG\.crane\(V,G\.c\[0\],1\)/.test(s))});
t('kanyar: a fúrás utáni első szabad lépés nem ugrik; irányváltáskor a farok nem lendül ki',()=>{const h=rd('index.html');ok(/if\(trav&&!arcU&&SIM_SC>PACEDATA\.T_TRAVEL\)dt\*=PACEDATA\.T_TRAVEL\/SIM_SC;/.test(h));ok(/yaw=yawT;window\._vY=0/.test(h));ok(/v\.c=v\.on&&v\.S0===S&&fin\(v\.s\)/.test(rd('js/lkview.js')))});
t('műszerfal: külön hivatkozás (a dsbase réteg legfelül), csak álló telefonon; a gombok legalább 44 képpontosak',()=>{const c=rd('ui/screens/compact.css'),h=rd('index.html');ok(h.includes('<link rel="stylesheet" href="ui/screens/compact.css">'));ok(/minmax\(44px,1fr\)/.test(c));
 const b=c.replace(/\/\*[\s\S]*?\*\//g,'');for(const m of b.matchAll(/([^{}]+)\{[^{}]*\}/g))for(const s of m[1].split(','))ok(/^html\.tub\.cdkon/.test(s.trim())||/^html:not\(\.wide\):root body[^ ]* #toast#toast[^ ]*:has\(~#v\.wsv\)$/.test(s.trim())/* v8.73: a Műhely üres üzenetsávja */,s)});
t('lista: az új fájlok betöltődnek és a gyorsítótárba kerülnek',()=>{const h=rd('index.html'),w=rd('sw.js');for(const f of['data/yardgate.js','core/gfx/orb.js','render/yardgate.js','ui/screens/compact.css']){ok(h.includes('"'+f+'"'),f);ok(w.includes("'"+f+"'"),f)}ok(w.includes("'assets/scene/yard_gate.webp'"));ok(h.indexOf('data/yardgate.js')<h.indexOf('render/yardgate.js'))});
};
