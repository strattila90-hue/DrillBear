'use strict';
/* v7.26.2 – közös javítások a kanyarodó gép előtt (tulajdonos jóváhagyása 2026-12-22):
   A) régi akna a kanyar útjában: az ív nem indul át rajta, a gép előbb egyenesen továbbhalad, utána fordul (js/arc.js clear/hold/retry);
      a lemezkar húrja alatt (ferde test) nincs beesés (NET.arcHeld);
   B) függőleges iránynál nincs tükörváltás, tükörváltás közben a rajzolt szög a jelenlegi oldalhoz tartozik (index.html). */
module.exports=({group,t,eq,near,ok,boot})=>{
const fs=require('fs'),rd=f=>fs.readFileSync(__dirname+'/../'+f,'utf8');
const noGC=(b,w)=>{b=b.replace(/\/\*[\s\S]*?\*\//g,'').replace(/\/\/[^\n]*/g,'');const m=b.match(/=>|\bnew\b|\[\]|`|\bfunction\b|\.map\(|\.filter\(|\.forEach\(|\.slice\(|\.concat\(/);ok(!m,w+': nincs allokáció ('+(m&&m[0])+')')};
const body=f=>{const s=f.toString();return s.slice(s.indexOf('{'))};
group('Z143) v7.26.2 – régi akna a kanyar útjában, nincs beesés ferde testtel, nincs tükörváltás függőlegesen');
// vízszintes járat (a irányban) a d mélységen, x=0-tól 30 m-ig; opcionálisan egy régi függőleges akna az sx középvonalon
function run(a,b,d,sx){const g=boot({seed:1}),T=g.T,S=T.S,A=g.sb.ARC,LK=g.sb.LK,N=g.sb.NET;S.u.f=Math.max(0,T.HD.length-1);g.engineOn();const vx=a==='R'?1:-1;
 S.tn=[[0,0,0,d],[0,d,30*vx,d]];if(sx!=null)S.tn.push([sx*vx,d-60,sx*vx,d+120]);S.tr=[['D',d],[a,30]];S.x=30*vx;S.depth=d;S.st='idle';S.fuel=1e6;S.set.sc=60;S.cg={};S.set.grid=1;S.set.arc=0;g.sb.on('step',()=>{S.cg={}});
 if(N.dirty)N.dirty();T.go(a);g.frames(10,30);T.go(b);const r={g,S,A,LK,N,falls:0,errs:[],df0:!!A.df,pl0:!!A.pl,st0:S.st,x0:null,maxD:S.depth};
 for(let i=0;i<9000&&(A.pl||A.df||LK.on||i<5);i++){const e=g.frames(1,30);for(const x of e)r.errs.push(x);if(N.falling)r.falls++;if(A.pl&&r.x0===null)r.x0=Math.abs(S.x);r.maxD=Math.max(r.maxD,S.depth)}
 return r}
t('régi akna az ív útjában: a forduló halasztva, a gép egyenesen átkel, az akna után fordul – szabadesés nélkül (jobbra és balra)',()=>{
 for(const a of['R','L']){const r=run(a,'D',150,38),tag=a+'>D';eq(r.errs.length,0,tag+' hibák '+r.errs.slice(0,2));ok(r.df0,tag+': halasztva');ok(!r.pl0,tag+': nincs ív az akna fölött');eq(r.st0,a,tag+': egyenesen tovább');
  eq(r.falls,0,tag+': nincs beesés az aknába');ok(r.x0!==null&&r.x0>38+2.2,tag+': az ív az akna után indul '+r.x0);ok(!r.A.df&&!r.A.pl,tag+': végigért');ok(r.S.depth>150+3,tag+': lefelé halad '+r.S.depth.toFixed(1))}});
t('akna nélkül változatlan: azonnal ív, nincs halasztás',()=>{const r=run('R','D',150,null);ok(!r.df0&&r.pl0,'ív azonnal');eq(r.falls,0);eq(r.errs.length,0)});
t('ARC.clear: üreg a középvonalon vagy a test oldalán -> foglalt; az első ARC_SKIP_M nem számít; 0 hosszú szakasz, NaN helyzet biztonságos; noGC',()=>{
 const g=boot(),S=g.T.S,A=g.sb.ARC,N=g.sb.NET,Q=g.sb.LKDATA,fr=N.free;S.x=0;S.depth=100;const legs=[['R',4],['D',4],['R',2],['D',6]];
 N.free=(x,d)=>x>5.5&&x<7.5;eq(A.clear(legs),false,'akna a középvonalon');N.free=(x,d)=>d>107&&d<108.2&&x<4;eq(A.clear([['D',10]]),false,'oldalt (ARC_SIDE_M)');
 N.free=(x,d)=>x<2.5&&d<101.5;eq(A.clear(legs),true,'a saját friss vég (ARC_SKIP_M sugarú kör) nem számít');N.free=()=>false;eq(A.clear(legs),true,'tömör kőzet');eq(A.clear([['R',0],['D',-1]]),true,'0/negatív hossz');
 S.x=NaN;eq(A.clear(legs),true,'NaN helyzet: nem blokkol');N.free=fr;for(const k of['ARC_SMP_M','ARC_SKIP_M','ARC_SIDE_M','ARC_DEFER_M','ARC_RECHK_M'])ok(Q[k]>0,k);noGC(body(A.clear),'ARC.clear');noGC(body(A.hole),'ARC.hole')});
t('halasztás legfeljebb ARC_DEFER_M: utána a régi (ív nélküli) fordulás; másik parancs törli a halasztást',()=>{
 const g=boot(),S=g.T.S,A=g.sb.ARC,Q=g.sb.LKDATA;S.st='R';S.ahd='D';const f={tgt:'D',m:0,k:0,told:1};A.df=f;const cl=A.clear,go=A.go;A.clear=()=>false;A.go=()=>{A.df=f;return 'R'};/* a tervező itt mindig foglaltat lát */
 A.retry(Q.ARC_DEFER_M*.5);ok(!!A.df,'még halaszt');eq(S.st,'R','egyenesen tovább');A.retry(Q.ARC_DEFER_M*.6);eq(A.df,null,'lejárt');eq(S.st,'D','régi fordulás');
 A.df={tgt:'D',m:0,k:0,told:1};A.retry(0);A.retry(NaN);near(A.df.m,0,1e-12,'0/NaN lépés: nincs változás');A.clear=cl;A.go=go;A.go('idle');eq(A.df,null,'megállás: a halasztás törölve');A.df=f;A.go('L');ok(A.df===null||A.df.tgt==='L','új irány: a régi halasztás törölve')});
t('NET.arcHeld: a lemezkar húrja alatt (ferde test) nem esik be; amint a húr véget ér (null), a régi szabály',()=>{
 const g=boot(),N=g.sb.NET,LK=g.sb.LK,A=g.sb.ARC;A.pl=null;const p=LK.pose;LK.gx=true;LK.pose=()=>({ang:.7,fc:1});eq(N.arcHeld(),true,'ferde húr: tart');LK.pose=()=>null;eq(N.arcHeld(),false,'húr vége: esik');LK.gx=false;LK.pose=()=>({ang:.7,fc:1});eq(N.arcHeld(),false,'nincs húr');LK.pose=p});
t('rajz: függőleges iránynál nincs tükörváltás (FACE_V_COS), a húr és az ív szöge a jelenlegi oldalhoz igazodik; verzió',()=>{
 const ix=rd('index.html'),Q=boot().sb.LKDATA;ok(ix.includes("const fN=Math.cos(yaw)>=0?1:-1;if(ry>=1&&")&&ix.includes('Math.abs(Math.cos(angT))<(window.LKDATA?LKDATA.FACE_V_COS:.34)){faceT=fN;angT+=Math.PI}'),'tükör-tartás');
 ok(ix.includes("ang=sm2(ang,fN!==faceT&&Math.cos(ang-angT)<0?angT+Math.PI:angT,'_vA')"),'nem-visszafordulásnál a jelenlegi oldal szöge');ok(Q.FACE_V_COS>0&&Q.FACE_V_COS<1,'FACE_V_COS');
 // az azonos orr-irány: (fc, a) és (-fc, a+PI) ugyanoda mutat
 for(const a of[Math.PI/2,-Math.PI/2,.3]){const n1=[Math.cos(a),Math.sin(a)],n2=[-Math.cos(a+Math.PI),-Math.sin(a+Math.PI)];near(n1[0],n2[0],1e-12);near(n1[1],n2[1],1e-12)}
 ok(/VER='7\.38\.1'/.test(ix));ok(rd('sw.js').includes("V='drillup-v271'"))});
};
