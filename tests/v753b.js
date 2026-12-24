'use strict';
/* v7.53: a csuklós gép rajza kanyarban – sima pálya (core/physics/viewpath.js, js/lkview.js). A hiba: lépcsőfokonként billegő hátulja, gyors gépnél
   és két közeli kanyar között a járatból kicsapódó farok. */
const fs=require('fs'),path=require('path'),vm=require('vm');
module.exports=({group,t,eq,near,ok,boot})=>{
const rd=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const noGC=(f,w)=>{const s=f.toString().replace(/\/\*[\s\S]*?\*\//g,''),b=s.slice(s.indexOf('{')),m=b.match(/=>|\bnew\b|\[\]|`|\bfunction\b|\.map\(|\.slice\(|\.concat\(/);ok(!m,w+': nincs allokáció ('+(m&&m[0])+')')};
group('Z176) v7.53: a gép hátulja a járatban marad');
t('VPATH: egyenesben azonos az eredetivel, R9-es lépcsős íven 0,35 m-en belül az eredetihez, szögtörése kicsi; előzmény; hibás bemenet',()=>{const g=boot(),V=g.sb.VPATH,G=g.sb.PDLG,P=new Float64Array(1120),L=new Float64Array(560),q=new Float64Array(2),T=new Float64Array(4);
 let n=V.add(P,L,0,0,100,[['R',5]],34,.6);ok(n>=2);for(let i=0;i<n;i++)near(P[i*2+1],100,1e-9);near(L[n-1],73,1e-9);V.bends(P,L,n,q);eq(q[0],Infinity);eq(q[1],-Infinity);
 const legs=[['R',3]].concat(g.sb.ARC.legs('R','D',9,16)),SP=new Float64Array(400),SL=new Float64Array(200),m=G.build(SP,SL,0,100,legs,34);n=V.add(P,L,0,0,100,legs,34,.6);ok(n>20&&n<80);let bend=0;
 for(let i=1;i+1<n;i++){G.locate(SP,SL,m,P[i*2],P[i*2+1],T);ok(T[1]<.35,'eltérés '+T[1]);const a=Math.atan2(P[i*2+1]-P[i*2-1],P[i*2]-P[i*2-2]),b=Math.atan2(P[i*2+3]-P[i*2+1],P[i*2+2]-P[i*2]);bend=Math.max(bend,Math.abs(b-a))}ok(bend<.2,'törés '+bend);
 V.bends(P,L,n,q);ok(q[0]>30&&q[1]>q[0]&&q[1]<L[n-1]-30);G.at(P,L,n,45,T);const x=T[0],y=T[1];q[0]=x;q[1]=y;const k=V.keep(P,L,n,45,20,q);near(P[k*2-2],x,1e-9);ok(L[k-1]>=20-1e-6&&L[k-1]<56);
 eq(V.add(P,L,0,NaN,0,legs,34,.6),0);eq(V.add(P,L,0,0,0,[],34,.6),0);eq(V.add(P,L,0,0,0,[['X',3],['R',0]],34,.6),0);const s2=new Float64Array(8),l2=new Float64Array(4);ok(V.add(s2,l2,0,0,0,legs,34,.6)<=4,'betelt tömb')});
const G0=(l,a)=>{const g=boot({seed:8,pace:1}),S=g.T.S,d=671;for(const k in S.u)S.u[k]=l;S.hf=l;S.hw=0;g.engineOn();S.set.auto=0;S.set.grid=1;S.x=0;S.depth=S.max=d;S.tn=[[0,0,0,d,1]];S.tr=[['D',d]];const tr=[[0,0],[0,d]];
 if(a==='R'){S.tn.push([0,d,60,d,1]);S.tr.push(['R',60]);S.x=60;tr.push([60,d])}S.st='idle';S.ahd=a;
 const F=()=>{S.fuel=g.T.tank();S.hp=100;S.cg={};S.hw=0;eq(g.frames(1,1000/60),[]);const p=tr[tr.length-1];if(Math.hypot(S.x-p[0],S.depth-p[1])>.1)tr.push([S.x,S.depth])};
 const E=s=>vm.runInContext(s,g.sb),M=()=>{const J=g.sb.JSK,D=g.sb.JSKDATA,k=J.scale(),an=E('ang'),fc=Math.cos(E('yaw'))>=0?1:-1,h=Math.atan2(Math.sin(an)*fc,Math.cos(an)*fc),w=h+J.w,x=E('rx')+Math.cos(h)*D.HX*k-Math.cos(w)*D.LG*k,y=E('ry')+Math.sin(h)*D.HX*k-Math.sin(w)*D.LG*k;
  let m=1e9;for(let q=Math.max(1,tr.length-400);q<tr.length;q++)m=Math.min(m,g.sb.PDLG.dseg(tr[q-1][0],tr[q-1][1],tr[q][0],tr[q][1],x,y));return{w,m}};return{g,S,F,M}};
const dl=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
t('egy kanyar (R>D): a hátulja nem billeg vissza, a farok 0,3 m-en belül követi a bejárt utat',()=>{const{g,S,F,M}=G0(6,'R');g.T.go('R');for(let i=0;i<60;i++)F();g.T.go('D');let p=M().w,back=0,mx=0,on=0;
 for(let i=0;i<420;i++){F();const q=M(),d=dl(p,q.w);if(d<0)back-=d;mx=Math.max(mx,q.m);p=q.w;if(g.sb.LKV.on)on++}ok(on>100,'él: '+on);ok(back<.02,'visszabillenés '+back);ok(mx<.3,'farok '+mx);near(dl(p,Math.PI/2),0,.02);eq(g.sb.LKV.on,false,'a végén kikapcsol')});
t('két közeli kanyar (R>D>L): a farok a járatban marad, nincs szögugrás',()=>{const{g,S,F,M}=G0(6,'R');g.T.go('R');for(let i=0;i<60;i++)F();g.T.go('D');let p=M().w,j=0,mx=0,seen=0,done=0;
 for(let i=0;i<500;i++){if(seen&&!done&&!g.sb.ARC.pl){g.T.go('L');done=1}F();if(g.sb.ARC.pl)seen=1;const q=M();j=Math.max(j,Math.abs(dl(p,q.w)));mx=Math.max(mx,q.m);p=q.w}ok(done);ok(mx<.3,'farok '+mx);ok(j<.08,'ugrás '+j)});
t('kanyar közben vissza az eredeti irányba: a farok követi a bejárt utat; zuhanáskor és új mentésnél kikapcsol',()=>{const{g,S,F,M}=G0(6,'R');g.T.go('R');for(let i=0;i<60;i++)F();g.T.go('D');let n=0;while(S.depth<672.2&&n++<400)F();ok(g.sb.LKV.on);g.T.go('R');let p=M().w,j=0,mx=0;
 for(let i=0;i<200;i++){F();const q=M();j=Math.max(j,Math.abs(dl(p,q.w)));mx=Math.max(mx,q.m);p=q.w}ok(mx<.6,'farok '+mx);ok(j<.12,'ugrás '+j);
 const V=g.sb.LKV;V.build(S.x,S.depth,[['R',3],['D',3]]);ok(V.on);g.sb.NET.falling=true;eq(V.frame(.016,S.x,S.depth),false);g.sb.NET.falling=false;eq(V.on,false);V.build(S.x,S.depth,[['R',3]]);V.S0={};eq(V.frame(.016,S.x,S.depth),false)});
t('bekötés: szkriptlista, gyorsítótár, nincs foglalás képkockánként',()=>{const g=boot(),ix=rd('index.html'),sw=rd('sw.js');for(const f of['core/physics/viewpath.js','js/lkview.js']){ok(ix.includes('"'+f+'"'),f);ok(sw.includes("'"+f+"'"),'sw '+f)}for(const k of['frame','pose'])noGC(g.sb.LKV[k],k);for(const k of['push','add','keep','bends'])noGC(g.sb.VPATH[k],k)});
};
