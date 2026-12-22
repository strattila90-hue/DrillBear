'use strict';
/* A csuklós gép (v7.27) pontos külseje: data/jskin.js, js/jskin.js – csak rajz; a mozgás, a fizika és a mentés a v7.27-é. */
module.exports=({group,t,eq,near,ok,boot})=>{
const rd=f=>require('fs').readFileSync(__dirname+'/../'+f,'utf8');
const noGC=(f,w)=>{const s=f.toString().replace(/\/\*[\s\S]*?\*\//g,''),b=s.slice(s.indexOf('{')),m=b.match(/=>|\bnew\b|\[\]|`|\bfunction\b|\.map\(|\.filter\(|\.forEach\(|\.slice\(|\.concat\(/);ok(!m,w+': nincs allokáció ('+(m&&m[0])+')')};
group('Csuklós gép pontos külseje (jskin)');
t('bekötés: szkriptsor a js/blade.js után, sw-lista, a rajzolt csukló a fizika csuklójánál (0,5 m-en belül), adat befagyasztva',()=>{
 const g=boot(),J=g.sb.JSK,D=g.sb.JSKDATA,A=g.sb.ARTDATA,ix=rd('index.html'),sw=rd('sw.js');ok(J&&J.on());ok(Object.isFrozen(D)&&Object.isFrozen(D.C));
 ok(ix.includes('<script src="js/blade.js"></script><script src="data/jskin.js"></script><script src="js/jskin.js"></script>'));for(const f of['data/jskin.js','js/jskin.js'])ok(sw.includes("'"+f+"'"),f);
 near(-D.HX*g.sb.THEMEDATA.VEH_SC,A.LF_M,.5,'a festett harmonika és a fizikai csukló');ok(D.E_MAX>=A.SH_OUT_M-A.SH_IN_M&&D.E_MAX>=A.SUP_OUT_M,'a löket kifér');
 for(const f of['js/turn3d.js','js/bpdraw.js','js/depotmach.js','js/hd2ddepot.js','js/statgen.js','js/gfxfx.js','js/blade.js'])ok(/JSK|o\.art/.test(rd(f)),f)});
t('kormányhenger: egyenesben egyforma, kanyarban a belső rövidül, a külső nyúlik; a köpeny a teljes szögtartományban elfér',()=>{
 const D=boot().sb.JSKDATA,L=(sd,b)=>{const da=D.CYL_R-D.HX,y=sd*D.CYL_B,c=Math.cos(b),s=Math.sin(b);return Math.hypot(D.CYL_F-D.HX-(da*c-y*s),y-(da*s+y*c))};
 near(L(1,0),L(-1,0),1e-12);for(let b=.02;b<=D.MAX_B;b+=.02){ok(L(-1,b)<L(1,b));near(L(-1,b),L(1,-b),1e-9);ok(L(-1,b)>D.CYL_T+.05&&L(1,b)<3*D.CYL_T,'b='+b)}});
t('játékban (D>L, D>R, L>D, R>U): a rajz szöge folytonos, ≤ MAX_B, a kanyarban legalább 40°, a végén 0; a pajzs a belső oldalon szemcsés; a játékmenet azonos a kikapcsolt rajzzal',()=>{
 for(const[a,b]of[['D','L'],['D','R'],['L','D'],['R','U']]){const run=off=>{const g=boot({seed:3}),T=g.T,S=T.S,sb=g.sb,J=sb.JSK;J.off=off;S.u.f=Math.max(0,T.HD.length-1);g.engineOn();S.set.sc=100;S.x=0;S.depth=100;const v={D:[0,1],L:[-1,0],R:[1,0]}[a];S.tn=[[0,0,0,100]];S.tr=[['D',100]];if(a!=='D'){S.x=v[0]*40;S.tn.push([0,100,S.x,100]);S.tr.push([a,40])}
   T.go(a);g.frames(20,33);T.go(b);let mx=0,mj=0,p=J.w,gr=0,bad=0;for(let i=0;i<2500;i++){S.fuel=900;S.cg={};S.hp=100;g.frames(1,33);if(!off){const w=J.w;if(!Number.isFinite(w))bad++;mj=Math.max(mj,Math.abs(w-p));mx=Math.max(mx,Math.abs(w));p=w;J.sync(0,1);for(let k=0;k<2;k++)if(!(J.e[k]>=0&&J.e[k]<=sb.JSKDATA.E_MAX))bad++;if(J.g[J.in>0?1:0]>.5)gr++}
    if(i>300&&!sb.LK.on&&!sb.LK.gx&&Math.abs(J.w)<1e-9)break}return{mx,mj,gr,bad,w:J.w,x:S.x,d:S.depth,i:sb.LK.last.maxIn}};
  const r=run(0),m=a+b+' '+JSON.stringify(r);eq(r.bad,0,m);ok(r.mx>.7&&r.mx<=.98+1e-9,m);ok(r.mj<.12,'folytonos '+m);ok(r.gr>5,m);near(r.w,0,1e-6,m);
  if(a==='D'&&b==='L'){const q=run(1);near(q.i,r.i,1e-9,'a pajzs fizikája változatlan')}}});
t('zuhanás: mindkét pajzs sima oldala fékez, a szikrapontok a pajzsokon; kikapcsolva a v7.27 rajza; a forró utak nem foglalnak',()=>{
 const g=boot(),sb=g.sb,J=sb.JSK,LK=sb.LK,M=sb.ARM;J.w=0;LK.st.op=0;M.e=1;sb.NET.falling=true;J.sync(0,1);ok(J.fall&&J.dr);near(J.e[0],J.e[1],1e-12);eq(J.g[0]+J.g[1],0);M.pn=0;LK.front({x:{},lw:(a,b)=>[a,b],K:8,cx:0,cy:0,rx:0,ry:0});eq(M.pn,4,'oldalanként két pont');ok(!J.dr);
 for(let i=0;i<4;i++){const a=M.PC[i*6];ok(a>-4.6&&a<-2.3,'a pajzson: '+a);near(Math.hypot(M.PC[i*6+2],M.PC[i*6+3]),1,1e-9)}sb.NET.falling=false;M.e=0;
 J.w=.5;const m={bm:{a:1,b:0,c:0,d:1}};J.sync(0,1);near(J.rot(m,-12),.5,1e-12);eq(J.rot(m,-2),0);J.sync(0,-1);near(J.bd,-.5,1e-12,'tükrözve');J.w=NaN;eq(J.sync(0,1),0,'NaN');J.w=0;J.frame(NaN);J.frame(0);eq(J.w,0);
 J.off=1;eq(J.sync(0,1),0);ok(!J.on());J.off=0;for(const k of['frame','sync','rot','front'])noGC(J[k],k)});
};
