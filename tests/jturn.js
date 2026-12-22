'use strict';
/* A helybenfordulás térbeli gépe: data/jturn.js, js/jturn.js – csak rajz. */
module.exports=({group,t,eq,near,ok,boot})=>{
const rd=f=>require('fs').readFileSync(__dirname+'/../'+f,'utf8');
const noGC=(f,w)=>{const s=f.toString().replace(/\/\*[\s\S]*?\*\//g,''),b=s.slice(s.indexOf('{')),m=b.match(/=>|\bnew\b|\[\]|`|\bfunction\b|\.map\(|\.filter\(|\.forEach\(|\.slice\(|\.concat\(/);ok(!m,w+': nincs allokáció ('+(m&&m[0])+')')};
group('Helybenfordulás térbeli gépe (jturn)');
t('bekötés: szkriptsor, sw-lista, befagyasztott adat; WebGL nélkül és kikapcsolva a régi modell marad',()=>{
 const g=boot(),J=g.sb.JTN,D=g.sb.JTDATA,ix=rd('index.html'),sw=rd('sw.js');ok(J&&Object.isFrozen(D)&&Object.isFrozen(D.REAR[0]));
 ok(ix.includes('<script src="data/jskin.js"></script><script src="js/jskin.js"></script><script src="data/jturn.js"></script><script src="js/jturn.js"></script>'));for(const f of['data/jturn.js','js/jturn.js'])ok(sw.includes("'"+f+"'"),f);
 ok(/jtO\?0:window\.T3/.test(ix)&&/T3\.draw\(c3/.test(ix),'a js/turn3d.js a tartalék');ok(!J.want(1.2),'Pixi nélkül nem kapcsol be');eq(J.act,false);J.off=1;ok(!J.on());J.off=0;ok(J.on());eq(J.want(0),false);eq(J.want(NaN),false)});
t('yaw = 0: minden látható pont a festett oldalkép saját helyén áll, a fény és a csillanás semleges (nincs ugrás az elején és a végén)',()=>{
 const J=boot().sb.JTN,G=J.geo(),L=1.6;for(const yaw of[0,Math.PI]){const n=J.pose(yaw,0,0,L,1.3,0,false),sg=yaw?-1:1;ok(n>1000&&n<=G.ix.length&&n%3===0,'lapok '+n);
  for(let i=0;i<n;i++){const v=G.ix[i],p=v*13,o=v*9;if(G.p[p+12]>=1)continue;near(G.v[o],sg*G.p[p],1e-4);near(G.v[o+1],G.p[p+1]-(G.p[p+11]?L:0),1e-4)}
  for(let i=0;i<n;i++){const o=G.ix[i]*9;if(G.v[o+8]===1){near(G.v[o+6],1,1e-5);eq(G.v[o+7],0)}}}});
t('a teljes fordulás: véges, a képben maradó pontok, folytonos mozgás; szélső szögek, hibás és 0-s bemenet',()=>{
 const g=boot(),J=g.sb.JTN,G=J.geo(),D=g.sb.JTDATA;let pv=null;for(let k=0;k<=90;k++){const y=k/90*Math.PI,n=J.pose(y,-.45*Math.sin(y),0,1.6,k*.2,.05,true);ok(n>1000);let bad=0,mv=0;
   for(let i=0;i<G.nv;i++){const o=i*9;for(let q=0;q<9;q++)if(!Number.isFinite(G.v[o+q]))bad++;if(Math.abs(G.v[o])>22||Math.abs(G.v[o+1])>9)bad++;if(G.v[o+6]<0||G.v[o+6]>2)bad++;if(pv){const d=Math.hypot(G.v[o]-pv[o],G.v[o+1]-pv[o+1]);if(d>mv)mv=d}}
   eq(bad,0,'yaw '+y);ok(mv<1.3,'2°-onként legfeljebb 1,3 m: '+mv);pv=Float32Array.from(G.v)}
 for(const a of[[1.57,0,.98,0,0,0,false],[1.57,.6,-.98,1.6,1e6,.05,true],[Math.PI/2,0,0,0,0,0,true]]){ok(J.pose(...a)>500);for(let i=0;i<G.v.length;i++)if(!Number.isFinite(G.v[i]))ok(false,'véges '+a)}
 // a lánctalp csak kinyitott gépnél látszik külön
 const a=J.pose(1,0,0,1.6,0,0,true),b=J.pose(1,0,0,.4,0,0,true);ok(b<a,'behúzott futómű')});
t('zárt testek: a homlokról (90°) a fej takarja a gép elejét, a hátsó tag a késés irányába fordul; a forró utak nem foglalnak',()=>{
 const J=boot().sb.JTN,G=J.geo();J.pose(Math.PI/2,0,0,1.6,0,0,true);const c=G.part.cone;let x0=1e9,x1=-1e9;for(const v of c){const x=G.v[v*9];x0=Math.min(x0,x);x1=Math.max(x1,x)}near(x0,-x1,.02,'középen');ok(x1-x0>3,'a fej teljes szélessége');
 const mid=()=>{let s=0;for(const v of G.part.rear)s+=G.v[v*9];return s/G.part.rear.length};const m0=mid();J.pose(Math.PI/2,-.4,0,1.6,0,0,true);const m1=mid();J.pose(Math.PI/2,.4,0,1.6,0,0,true);const m2=mid();ok((m1-m0)*(m2-m0)<0&&Math.abs(m1-m0)>.8,m0+' '+m1+' '+m2);
 for(const k of['pose','belt','want'])noGC(J[k],k)});
};
