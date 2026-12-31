'use strict';
/* v7.20 (docs/TERV_asvany_meleg_mentes.md 3., kapuőri jóváhagyás tulajdonos döntéseivel: szakaszonkénti gyűjtés, alak ásvány szerint):
   természetes zsebalak (repedés, karmolás, fészek), szakaszonkénti gyűjtés a rajzolt járat falpereméig, csoportos elrendezés
   ércvidékekkel, kizárás barlangból és lávából. A fő ellenőrzés: fúrás után nem marad olyan meg nem bányászott zsebszakasz, amelynek
   képe a rajzolt járatba vagy a falperembe ér; az átlagos sűrűség és bevétel a régi mezővel egyezik. */
module.exports=({group,t,eq,near,ok,boot})=>{
const fs=require('fs'),rd=f=>fs.readFileSync(__dirname+'/../'+f,'utf8');
const noGC=(b,w)=>{b=b.replace(/\/\*[\s\S]*?\*\//g,'').replace(/\/\/[^\n]*/g,'').replace(/catch\(\w*\)\{\}/g,'');const m=b.match(/=>|\bnew\b|\[\]|\{\s*\}|`|\bfunction\b|\+\s*'|'\s*\+|\.map\(|\.filter\(|\.forEach\(|\.slice\(|\.concat\(|\.push\(/);ok(!m,'zero-GC: '+w+(m?' → '+m[0]:''))};
group('Z118) v7.20 ásványzsebek: repedés / karmolás / fészek ásvány szerint, szakaszonkénti gyűjtés a falperemig, csoportok, barlang és láva kizárva');

// a v7.19-es (régi) zsebmező másolata: a sűrűség és a bevétel összevetéséhez
function hs(i,j,s,k,salt){let h=Math.imul(i|0,0x27d4eb2d)^Math.imul(j|0,0x165667b1)^Math.imul(s|0,0x85ebca77)^Math.imul(k+11|0,0xc2b2ae3d)^salt;h^=h>>>15;h=Math.imul(h,0x2c1b3c6d);h^=h>>>12;h=Math.imul(h,0x297a2d39);h^=h>>>15;return (h>>>0)/4294967296}
const cl=(v,a,b)=>v<a?a:v>b?b:v;
function oldCell(PK,P,gc,i,j,s,o){const sa=P.SALT|0;if(hs(i,j,s,0,sa)>=P.P)return false;const cs=P.CELL_M,R=P.R_M,r=R[0]+(R[1]-R[0])*hs(i,j,s,3,sa),d=Math.round((j+.2+.6*hs(i,j,s,2,sa))*cs/gc)*gc;
 if(d-r<P.DMIN_M)return false;const li=PK.layer(d);if(li<0)return false;const B=PK.BY[li];if(!B)return false;const u=hs(i,j,s,4,sa);let q=0;while(q<B.cw.length-1&&u>B.cw[q])q++;const k=r/R[1];
 o.x=Math.round((i+.2+.6*hs(i,j,s,1,sa))*cs/gc)*gc;o.d=d;o.o=B.ix[q];o.kg=cl(B.kg[q]*k*k,P.KG_MIN,B.km);return true}
// a zseb szakaszainak végpontjai
const segEnds=(PK,e)=>{const ux=PK.SU[e]*PK.SH[e],ud=PK.SV[e]*PK.SH[e];return [PK.SX[e]-ux,PK.SD[e]-ud,PK.SX[e]+ux,PK.SD[e]+ud]};

t('adat: alakfajta mind a 24 ásványnál (v/b/n), súlyok; CUT_M = a rajzolt járat falpereme (GWDATA TUN_HALF + WALL_W, 10 px/m); EXT_M a tényleges kiterjedés fölött',()=>{
 const g=boot(),sb=g.sb,OD=sb.ORESDATA,P=OD.POCKET,PK=sb.PK;
 for(const o of OD.ORES)ok(['v','b','n'].includes(OD.SHAPE_OF[o[0]]),o[0]);for(const k of['v','b','n']){const w=OD.SHAPE_W[k];near(w[0]+w[1]+w[2],1,1e-9);ok(w[{v:0,b:1,n:2}[k]]>=.6,'az osztály saját alakja a fő')}
 eq(OD.SHAPE_OF.gold,'v');eq(OD.SHAPE_OF.halite,'b');eq(OD.SHAPE_OF.amethyst,'n');
 near(P.CUT_M,(sb.GWDATA.TUN_HALF+sb.GWDATA.WALL_W)/10,1e-9,'falperem');ok(/const K=10,/.test(rd('index.html')),'10 px/m');near(P.CUT_TK,Math.SQRT1_2,1e-3);
 let mx=0;for(let i=-80;i<80;i++)for(let j=1;j<200;j+=3){const n=PK.cell(i,j,31),c=PK.cs;for(let p=0;p<n;p++){const q=c*PK.MP+p;ok(PK.PN[q]>=1&&PK.PN[q]<=P.SEG_MAX);
  for(let e=q*PK.SM;e<q*PK.SM+PK.PN[q];e++){const r=Math.hypot(PK.SX[e]-PK.PX[q],PK.SD[e]-PK.PD[q])+PK.SH[e]+PK.ST[e]*P.CUT_TK;mx=Math.max(mx,r);ok(PK.ST[e]>0&&PK.SH[e]>0&&Number.isFinite(PK.SA[e]))}}}
 ok(mx>3&&mx<=P.EXT_M,'kiterjedés '+mx.toFixed(2))});

t('alak ásvány szerint: telér-ásványnál a repedés, rétegesnél a karmolás (közel vízszintes), fészkesnél a fészek a leggyakoribb; a tömegrészek összege 1',()=>{
 const g=boot(),sb=g.sb,OD=sb.ORESDATA,P=OD.POCKET,PK=sb.PK;const cnt={v:[0,0,0],b:[0,0,0],n:[0,0,0]};let flat=0,bsc=0;
 for(let i=-150;i<150;i++)for(let j=1;j<330;j+=2){const n=PK.cell(i,j,44),c=PK.cs;for(let p=0;p<n;p++){const q=c*PK.MP+p,k=OD.SHAPE_OF[OD.ORES[PK.PO[q]][0]],sh=PK.PSH[q];cnt[k][sh]++;
  let w=0;for(let e=q*PK.SM;e<q*PK.SM+PK.PN[q];e++)w+=PK.SW[e];near(w,1,1e-9);
  if(k==='b'&&sh===1){bsc++;const a=PK.SA[q*PK.SM];const dev=Math.abs(Math.atan2(Math.sin(a),Math.cos(a)));if(Math.min(dev,Math.PI-dev)<=(P.SC_FLAT_DEG+P.SC_SKEW_DEG+P.SC_KINK_DEG)*Math.PI/180+1e-9)flat++}}}
 for(const k of['v','b','n']){const a=cnt[k],s=a[0]+a[1]+a[2];ok(s>100,k+' '+s);const i={v:0,b:1,n:2}[k];ok(a[i]/s>.6&&a[i]/s<.8,k+': '+a.join('/'))}
 ok(bsc>0&&flat===bsc,'réteges karmolás vízszintes: '+flat+'/'+bsc)});

t('elrendezés: determinisztikus; a horgony rácscsomóponton, csomópontonként legfeljebb egy; csoportos (közelebbi szomszéd, üres foltok); társulás ≥ 60%',()=>{
 const g=boot(),sb=g.sb,P=sb.ORESDATA.POCKET,PK=sb.PK,gc=sb.GRIDDATA.CELL_M,seen=new Set(),pts=[];let dup=0,same=0,tot=0;
 const d1=[],d2=[];for(let i=-30;i<30;i++)for(let j=5;j<40;j++){const n=PK.cell(i,j,12);for(let p=0;p<n;p++){const q=PK.cs*PK.MP+p;d1.push(PK.PX[q],PK.PD[q],PK.PO[q],PK.PSH[q],PK.PN[q])}}
 PK.flush();for(let i=-30;i<30;i++)for(let j=5;j<40;j++){const n=PK.cell(i,j,12);for(let p=0;p<n;p++){const q=PK.cs*PK.MP+p;d2.push(PK.PX[q],PK.PD[q],PK.PO[q],PK.PSH[q],PK.PN[q])}}eq(d1.join(),d2.join(),'gyorsítótár nélkül is ugyanaz');
 for(let i=-200;i<200;i++)for(let j=3;j<120;j++){const n=PK.cell(i,j,12),c=PK.cs;const cnt=new Map();for(let p=0;p<n;p++){const q=c*PK.MP+p,x=PK.PX[q],d=PK.PD[q];
   ok(Math.abs(x/gc-Math.round(x/gc))<1e-9&&Math.abs(d/gc-Math.round(d/gc))<1e-9,'rácson');const k=x+','+d;if(seen.has(k))dup++;seen.add(k);pts.push([x,d]);cnt.set(PK.PO[q],(cnt.get(PK.PO[q])||0)+1)}
  if(n>=3){let m=0;for(const v of cnt.values())m=Math.max(m,v);same+=m;tot+=n}}
 eq(dup,0,'egy csomópont – egy zseb');ok(same/tot>=.6,'társulás '+(same/tot).toFixed(2));
 // legközelebbi szomszéd (medián) a régi mezőben 13,5 m fölött – most csoportos
 const m=new Map();for(const [x,d] of pts){const k=Math.floor(x/40)+','+Math.floor(d/40);if(!m.has(k))m.set(k,[]);m.get(k).push([x,d])}
 const nn=[];for(const [x,d] of pts){let b=60;const X=Math.floor(x/40),D=Math.floor(d/40);for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++){const L=m.get((X+u)+','+(D+v));if(L)for(const [a,e] of L)if(a!==x||e!==d)b=Math.min(b,Math.hypot(a-x,e-d))}nn.push(b)}
 nn.sort((a,b)=>a-b);ok(nn[nn.length>>1]<=9,'medián '+nn[nn.length>>1]);
 const box=new Set();for(const [x,d] of pts)box.add(Math.floor(x/72)+','+Math.floor(d/72));const W=400*18/72,H=(117*18)/72;ok(1-box.size/(W*H)>.03,'üres 72 m-es foltok: '+(1-box.size/(W*H)).toFixed(3))});

t('az átlagos sűrűség és bevétel a régi mezővel egyezik (±5%, 3 mag, 1–7 km mélység-sávokban is ±8%)',()=>{
 const g=boot(),sb=g.sb,P=sb.ORESDATA.POCKET,PK=sb.PK,gc=sb.GRIDDATA.CELL_M,o={};
 const cmp=(s,J0,J1)=>{let no=0,vo=0,nn=0,vn=0;for(let i=-300;i<300;i++)for(let j=J0;j<J1;j++){if(oldCell(PK,P,gc,i,j,s,o)){no++;vo+=o.kg*PK.PR[o.o]}const n=PK.cell(i,j,s),c=PK.cs;for(let p=0;p<n;p++){const q=c*PK.MP+p;nn++;vn+=PK.PKG[q]*PK.PR[PK.PO[q]]}}return [nn/no,vn/vo]};
 let rn=0,rv=0;for(const s of [77,5,1234]){const [a,b]=cmp(s,1,120);ok(Math.abs(a-1)<.05&&Math.abs(b-1)<.05,'mag '+s+': db '+a.toFixed(3)+', érték '+b.toFixed(3));rn+=a;rv+=b}
 ok(Math.abs(rn/3-1)<.03&&Math.abs(rv/3-1)<.03,'átlag: db '+(rn/3).toFixed(3)+', érték '+(rv/3).toFixed(3));
 for(const [J0,J1] of [[60,120],[200,330]]){const [a,b]=cmp(9,J0,J1);ok(Math.abs(a-1)<.08&&Math.abs(b-1)<.08,J0*18+'–'+J1*18+' m: db '+a.toFixed(3)+', érték '+b.toFixed(3))}});

// egy harmad (sub-rész) két vége a világban
const subEnds=(PK,e,z)=>{const l=2*PK.SH[e]/3,f0=z*l-PK.SH[e],f1=f0+l;return[PK.SX[e]+PK.SU[e]*f0,PK.SD[e]+PK.SV[e]*f0,PK.SX[e]+PK.SU[e]*f1,PK.SD[e]+PK.SV[e]*f1]};
t('átfúrás: csak az a rész kerül a raktérbe, amely teljes keresztmetszetével a járatba esik; a kilógó rész a falban marad, és később kifúrható; a tömeg a részarány szerint',()=>{
 const g=boot({seed:5}),sb=g.sb,S=g.T.S,ORB=sb.ORB,PK=sb.PK,P=sb.ORESDATA.POCKET,s=ORB.seed();eq(P.SUB,3);ok(P.SEG_MAX*P.SUB<=30,'a maszk elfér egy egészben');S.cg={};S.cq={};let tested=0,part=0,again=0;
 for(let i=0;i<40&&tested<25;i++)for(let j=2;j<30&&tested<25;j++){const n=PK.cell(i,j,s);for(let p=0;p<n&&tested<25;p++){PK.cell(i,j,s);const c=PK.cs,q=c*PK.MP+p,id=PK.PI[q],x=PK.PX[q],d=PK.PD[q],kg=PK.PKG[q],nm=PK.NAME[PK.PO[q]],b4=q*4,d0=PK.PB[b4+2]-4,d1=PK.PB[b4+3]+4;
  if(ORB.mask(id))continue;S.cg={};const got=ORB.drill(x,d0,x,d1);PK.cell(i,j,s);const mk=ORB.mask(id);let fr=0;
  for(let k=0;k<PK.PN[q];k++){const e=q*PK.SM+k;for(let z=0;z<3;z++){const [a,b,c2,d2]=subEnds(PK,e,z),dist=Math.max(Math.abs(a-x),Math.abs(c2-x)),lim=P.CUT_M-PK.ST[e]*P.CUT_IN;
   if(mk&(1<<(k*3+z))){ok(dist<=lim+1e-9,'a kibányászott rész a járatban van');fr+=PK.SW[e]/3}else ok(dist>lim-1e-9,'a járatba eső rész nem marad bent')}}
  const full=2**(PK.PN[q]*3)-1;if(mk)ok((S.cg[nm]||0)>=Math.min(kg*fr*P.TAKE_K,1)-1e-9);if(mk&&mk!==full){part++;S.cg={};const x2=PK.PB[b4+1];if(ORB.drill(x2,d0,x2,d1)>0&&ORB.mask(id)!==mk)again++}
  ok(got>=0);tested++}}
 ok(tested>=20,'vizsgált zsebek: '+tested);ok(part>5,'részleges átfúrás: '+part);ok(again>0,'a maradék később kifúrható: '+again)});

t('átfúrás: a fúrófej előtti rész a helyén marad, amíg a fej el nem éri; rövid lépésekben ugyanaz a rész kerül ki, mint egyben; a járatfúrás nem üríti a sütött darabokat',()=>{
 const mk=()=>{const g=boot({seed:5});g.T.S.cg={};g.sb.ORB.sync();return g},A=mk(),B=mk(),PK=A.sb.PK,s=A.sb.ORB.seed();let n=0,x=0,d=0,q=0,id=0,id2=0;
 for(let i=0;i<60&&!id;i++)for(let j=3;j<20&&!id;j++){n=PK.cell(i,j,s);if(n){q=PK.cs*PK.MP;x=PK.PX[q];d=PK.PD[q];id=PK.PI[q]}}ok(id);const d0=PK.PB[q*4+2]-3,d1=PK.PB[q*4+3]+3;
 eq(A.sb.ORB.drill(x,d0-2,x,d0),0,'a fej még fölötte');eq(A.sb.ORB.mask(id),0);const v=A.sb.ORB.mver;A.sb.ORB.drill(x,d0,x,d1);ok(A.sb.ORB.mask(id)>0);eq(A.sb.ORB.mver,v,'nincs teljes újrasütés');
 for(let y=d0;y<d1-1e-9;y+=.05)B.sb.ORB.drill(x,y,x,Math.min(d1,y+.05));eq(B.sb.ORB.mask(id),A.sb.ORB.mask(id),'lépésköz-független')});

t('átfúrás bevétele: a kifúrt érték átlagosan ugyanannyi, mint a régi szabállyal (érintett szakasz egészben), ±12%',()=>{
 const g=boot({seed:5}),sb=g.sb,PK=sb.PK,P=sb.ORESDATA.POCKET,s=sb.ORB.seed();let a=0,b=0;
 for(let r=0;r<40;r++){const x=(r-20)*31.5+4.5,D0=300,D1=2200;for(let i=Math.floor((x-14)/18);i<=(x+14)/18;i++)for(let j=Math.floor(D0/18);j<D1/18;j++){const n=PK.cell(i,j,s);for(let p=0;p<n;p++){const q=PK.cs*PK.MP+p,v=PK.PR[PK.PO[q]]*PK.PKG[q];
  for(let k=0;k<PK.PN[q];k++){const e=q*PK.SM+k,[u0,w0,u1,w1]=segEnds(PK,e);if(PK.dss(u0,w0,u1,w1,x,D0-50,x,D1+50)<=P.CUT_M+PK.ST[e]*P.CUT_TK)a+=v*PK.SW[e];
   for(let z=0;z<3;z++){const E=subEnds(PK,e,z);if(Math.max(Math.abs(E[0]-x),Math.abs(E[2]-x))<=P.CUT_M-PK.ST[e]*P.CUT_IN)b+=v*PK.SW[e]/3*P.TAKE_K}}}}}
 ok(a>0&&Math.abs(b/a-1)<.12,'arány '+(b/a).toFixed(3))});

t('A7: barlang levegőjében és lávában nincs zsebhorgony; a kizárás a CAVG állapotát nem érinti; PK.dss: metszés 0, párhuzamos, pont-szakasz, NaN',()=>{
 const g=boot(),sb=g.sb,PK=sb.PK,ORB=sb.ORB,P=sb.ORESDATA.POCKET;ok(PK.excl===ORB.excl,'bekötve');
 const cv=sb.CAV.near(-3000,3000,100,2500).filter(c=>c.t!=='hell');ok(cv.length>3);const s=ORB.seed();let chk=0,inAir=0;const cur=sb.CAVG.cur;
 for(const c of cv.slice(0,12)){for(let i=Math.floor((c.x-c.rx)/18);i<=(c.x+c.rx)/18;i++)for(let j=Math.floor((c.d-c.ry)/18);j<=(c.d+c.ry)/18;j++){const n=PK.cell(i,j,s);for(let p=0;p<n;p++){const q=PK.cs*PK.MP+p;chk++;if(ORB.excl(PK.PX[q],PK.PD[q]))inAir++}}}
 ok(chk>0);eq(inAir,0,'barlang-levegőben horgony');eq(sb.CAVG.cur,cur,'CAVG.cur változatlan');
 // a kizárás valóban kizár: kikapcsolva több zseb esik barlangba
 PK.setExcl(null);let off=0;for(const c of cv.slice(0,12)){for(let i=Math.floor((c.x-c.rx)/18);i<=(c.x+c.rx)/18;i++)for(let j=Math.floor((c.d-c.ry)/18);j<=(c.d+c.ry)/18;j++){const n=PK.cell(i,j,s);for(let p=0;p<n;p++){const q=PK.cs*PK.MP+p;if(ORB.excl(PK.PX[q],PK.PD[q]))off++}}}PK.setExcl(ORB.excl);ok(off>0,'kizárás nélkül: '+off);
 eq(PK.dss(0,0,2,2,0,2,2,0),0,'metszés');near(PK.dss(0,0,4,0,0,3,4,3),3,1e-12,'párhuzamos');near(PK.dss(0,0,0,0,3,-1,3,1),3,1e-12,'pont');near(PK.dss(0,0,1,0,3,0,5,0),2,1e-12,'egy egyenesen');
 ok(!(PK.dss(NaN,0,1,0,0,0,1,1)<=10),'NaN nem bányász');eq(PK.cell(NaN,1,1),0);eq(PK.cell(0,-3,1),0);eq(PK.cell(0,1e7,1),0);
 noGC(PK.fill.toString(),'PK.fill');noGC(PK.reg.toString(),'PK.reg');noGC(ORB.scan.toString(),'ORB.scan');
 const src=rd('core/terrain/pockets.js');for(const f of['rn','lerp','refl','snap','free','pick','pick3','put','crack','scratch','nest']){const m=src.match(new RegExp('function '+f+'\\([^)]*\\)\\{[\\s\\S]*?\\n(?=function|const PK)'));ok(m,f);noGC(m[0].replace(/^function \w+/,''),f)}});

t('mentés: S.pk párok (azonosító, harmad-maszk) visszatöltve ugyanazt adják; a v7.20-as szakasz-maszk átváltódik; a sütött darabok a változás-számlálóból frissülnek',()=>{
 const g=boot({seed:5}),sb=g.sb,S=g.T.S,ORB=sb.ORB;S.tn=[];ORB.ref=null;ORB.sync();ORB.mark(11,3);ORB.mark(12,4);ORB.mark(11,8);eq(S.pk.join(),'11,11,12,4');
 sb.Save.save(S);const g2=boot({store:g.store}),O2=g2.sb.ORB;O2.ref=null;O2.sync();eq(O2.mask(11),11);eq(O2.mask(12),4);eq(O2.mask(13),0);eq(g2.T.S.pkv,3);
 const S2=g2.T.S;S2.pk=[5,1,6,5,7,255];S2.pkv=2;S2.pkm=1;O2.ref=null;O2.sync();eq(S2.pkv,3);eq(O2.mask(5),7);eq(O2.mask(6),7|7<<6);eq(O2.mask(7),2**24-1);eq(O2.up(0),0);eq(O2.up(NaN),0);
 const v=O2.mver;O2.mark(13,1);ok(O2.mver>v);O2.mark(14,1,true);eq(O2.mver,v+1,'járatfúrás: csendes');ok(/orbN\(\)\{try\{return W\.ORB\?ORB\.mver\|0:0\}/.test(rd('js/wchunk.js')))});

group('Z119) v7.20 melegedés: nyugalmi 30 fps (R1), hőnapló az akkumulátor hőmérsékletével és hőállapotával (H1), rajzolt képkockák (H2)');
const restRig=()=>{const g=boot(),sb=g.sb,S=g.T.S,M=sb.MOB;S.st='idle';sb.NET.falling=false;if(sb.ARC)sb.ARC.pl=null;M.inT=0;M.mvT=0;M.rs=false;M.acc=0;M.last=0;M.fr=0;M.frR=0;return{g,sb,S,M}};
// 1 mp 120 Hz-es rAF; a rajzolt képkockák száma
const draws=(M,t0,ms,step)=>{let n=0;for(let t=t0;t<t0+ms;t+=step)if(M.due(t))n++;return n};

t('R1: állva, REST.IDLE_MS mozdulatlanság után legfeljebb 30 fps (kijelző saját és 60-as módban is); mozgás, zuhanás, ív, rácsos cél, film, diagnosztika alatt nincs nyugalmi korlát',()=>{
 const{sb,S,M}=restRig();eq(M.REST.FPS,30);ok(M.REST.IDLE_MS>=1000&&M.REST.IDLE_MS<=3000);
 for(const f of [0,60]){S.set.fps=f;M.mvT=0;M.inT=0;M.rs=false;const pre=draws(M,1e4,1000,1000/120);ok(M.rs,'nyugalomban');ok(pre>=28&&pre<=31,'fps '+f+' nyugalomban: '+pre)}
 S.set.fps=0;const busy=[()=>{S.st='D'},()=>{S.st='idle';sb.NET.falling=true},()=>{sb.NET.falling=false;sb.ARC.pl={}},()=>{sb.ARC.pl=null;sb.GRN.act=true},()=>{sb.GRN.act=false;sb.DIAG.busy=true}];
 let t=2e4;for(const b of busy){b();const n=draws(M,t,1000,1000/120);t+=1000;ok(!M.rs&&n>=118,'teljes sebesség: '+n)}
 sb.DIAG.busy=false;ok(!M.rest(t),'a mozgás után még IDLE_MS-ig nem pihen');ok(M.rest(t+M.REST.IDLE_MS+1))});

t('R1: az első érintésre azonnal teljes képfrissítés (a következő rAF-en rajzol, torlódás nélkül); nincs foglalás a rajzolóciklusban',()=>{
 const{S,M}=restRig();S.set.fps=0;draws(M,1e4,3000,1000/120);ok(M.rs);
 let t=13000;for(;!M.due(t);t+=1000/120){}// egy nyugalmi képkocka
 t+=1000/120;M.inT=t;eq(M.due(t),true,'azonnal');ok(!M.rs);const n=draws(M,t+1,500,1000/120);ok(n>=58,'fél mp alatt '+n);
 S.set.fps=60;M.inT=0;M.mvT=0;draws(M,4e4,3000,1000/120);ok(M.rs);t=43000+1000/120;M.inT=t;eq(M.due(t),true,'60-as módban is azonnal');const k=draws(M,t+1,1000,1000/120);ok(k>=58&&k<=61,'60 fps: '+k);
 const src=M.rest.toString()+M.due.toString()+M.period.toString();ok(!/=>|\bnew\b|\[\]|`|\.push\(|\.map\(/.test(src.replace(/\/\*[\s\S]*?\*\//g,'')),'zero-GC')});

t('R1: a minőségszabályzó nyugalomban a munkaidőből tanul, a napló fps-célja nyugalomban 30 (nincs hamis fps-esés vagy minőségvesztés)',()=>{
 const{sb,S,M}=restRig();ok(/const hf0=window\.MOB&&\(\(MOB\.half&&MOB\.half\(\)\)\|\|MOB\.rs\|\|MOB\.sv\)/.test(rd('index.html')));
 S.set.fps=0;M.rs=true;eq(sb.DLOG.target(),30);M.rs=false;ok(sb.DLOG.target()>=60);S.set.fps=60;M.rs=true;eq(sb.DLOG.target(),30);M.rs=false;eq(sb.DLOG.target(),60);
 // 30 fps nyugalomban 10 mp: nincs fps-esés-sor
 sb.DLOG.clear();S.set.fps=0;M.inT=0;M.mvT=0;for(let t=5e4;t<6e4;t+=1000/120)if(M.due(t))sb.DLOG.poll(t);ok(!/Fps-esés/.test(sb.DLOG.text(false)),'nincs hamis fps-esés')});

t('H1–H2: a napló állapotképe kiírja az akkumulátor hőmérsékletét, töltöttségét, hőállapotát (HU/EN), böngészőben „nem mérhető”; a rajzolt és nyugalmi képkockák számát, majd nulláz',()=>{
 const{g,sb,M}=restRig(),H=sb.HEAT,D=sb.DLOG;ok(H,'HEAT');eq(H.plugin(),false,'böngészőben nincs bővítmény');D.clear();D.snap('',1e5);
 ok(/akkumulátor-hő: nem mérhető \(böngésző vagy régi app\)/.test(D.text(false)));ok(/battery temperature: .*not measurable \(browser or old app\)/.test(D.text(true)));
 // a natív bővítmény (szinkron then-nel)
 H.pl={read:()=>({then:(f)=>f({temp:36.4,level:78,plugged:false,status:1})})};H.av=1;H.t=-1e9;H.poll(2e5);eq(H.ok,1);near(H.temp,36.4,1e-9);
 M.fr=0;M.frR=0;M.mvT=3e5;M.inT=3e5;for(let t=3e5;t<3e5+5000;t+=1000/120)M.due(t);const fr=M.fr,frR=M.frR;ok(fr>0&&frR>0&&frR<fr,'képkockák '+fr+'/'+frR);
 D.clear();D.P.frT=2e5;D.snap('',2.6e5);const hu=D.text(false),en=D.text(true);
 ok(/akkumulátor 36\.4 °C, töltöttség 78%, hőállapot: enyhe\/light/.test(hu),hu);ok(/battery 36\.4 °C, charge 78%, thermal status: enyhe\/light/.test(en));
 ok(new RegExp('rajzolt képkockák '+fr+' \\(60 mp alatt\\)').test(hu),'képkockák');ok(new RegExp('ebből nyugalmi '+frR+' \\('+Math.round(100*frR/fr)+'%\\), nyugalmi korlát 30 fps').test(hu));ok(/frames drawn .* of which at rest/s.test(en));eq(M.fr,0);eq(M.frR,0);
 H.set({temp:37,level:80,plugged:true,status:3},1);D.clear();D.snap('',3e5);ok(/hőállapot: súlyos\/severe · töltőn\/charging/.test(D.text(false)));
 // hibás értékek
 for(const r of [null,{temp:NaN},{temp:500},{temp:'x'}]){H.set(r,1);eq(H.ok,0)}H.set({temp:30,level:250,status:99},1);eq(H.lvl,-1);eq(H.st,-1);
 H.pl={read:()=>({then:(f,r)=>r(new Error('x'))})};H.t=-1e9;H.poll(9e5);eq(H.ok,0);eq(H.busy,false)});

t('H1: a natív híd (ThermalProbe) be van jegyezve, csak olvas (akkumulátor, hőállapot Android 10+); a js/heat.js az index.html és az sw.js listájában',()=>{
 const j=rd('mobile/android/app/src/main/java/hu/strattila90/corequest/ThermalProbe.java');ok(/@CapacitorPlugin\(name = "ThermalProbe"\)/.test(j));ok(/EXTRA_TEMPERATURE/.test(j)&&/getCurrentThermalStatus/.test(j)&&/SDK_INT >= 29/.test(j));
 ok(/registerPlugin\(ThermalProbe\.class\)/.test(rd('mobile/android/app/src/main/java/hu/strattila90/corequest/MainActivity.java')));
 const h=rd('index.html');ok(h.indexOf('src="js/dlog.js"')<h.indexOf('src="js/heat.js"'));ok(rd('sw.js').includes("'js/heat.js'"))});

group('Z120) v7.20 M1: a járatlista mentéskor centiméterre kerekítve (kisebb mentés, ugyanaz a formátum)');
t('mentéskor a járatszakaszok cm-re, az időbélyeg egészre kerül; az élő állapot változatlan; a mentés kb. felére csökken; visszatöltve ugyanaz cm-en belül; régi mentés betöltődik',()=>{
 const g=boot(),S=g.T.S,Sv=g.sb.Save;S.tn=[];for(let i=0;i<400;i++)S.tn.push([123.456789012345+i*.1234567,987.65432109876+i*.7654321,124.1234567890123,988.987654321+i,1.7e12+i+.123]);S.tn.push([1,2,3,4]);
 const raw=JSON.stringify(S).length,live=JSON.stringify(S.tn[7]);ok(Sv.save(S));ok(Sv.len<raw*.6,'méret '+Sv.len+' / '+raw);eq(JSON.stringify(S.tn[7]),live,'az élő állapot nem változik');
 const o=JSON.parse(g.store.drillup1);eq(o.tn.length,401);eq(o.tn[400],[1,2,3,4]);for(let i=0;i<400;i+=37){for(let j=0;j<4;j++){near(o.tn[i][j],S.tn[i][j],.005+1e-9);eq(Math.round(o.tn[i][j]*100)/100,o.tn[i][j])}eq(o.tn[i][4],Math.round(S.tn[i][4]))}
 const g2=boot({store:g.store});eq(g2.T.S.tn.length,401,'visszatöltve');near(g2.T.S.tn[5][0],S.tn[5][0],.005+1e-9);
 eq(Sv.rnd.call({x:1},'tn',[[1.234567,2,3,4,5.5]])[0][0],1.234567,'csak a játékállapot járatlistája');eq(Sv.rnd.call(S,'x',1.23456),1.23456);const kt=S.tn;S.tn=[null,[1.234,'a',NaN]];eq(Sv.rnd.call(S,'tn',S.tn),[null,[1.23,'a',NaN]],'nem szám / nem tömb érintetlen');S.tn=kt});
};
