'use strict';
/* v7.87 – a sütött, háromrétegű gép tiszta számításai (core/gfx/machbake.js, data/machbake.js). Terv: docs/TERV_v787_sutott_gep.md */
const fs=require('fs'),path=require('path'),ROOT=path.join(__dirname,'..'),rd=f=>fs.readFileSync(path.join(ROOT,f),'utf8');
module.exports=({group,t,eq,ok,near,boot})=>{
group('v7.87) sütött gép – tiszta számítások');
const g0=boot(),C=g0.sb.MBKC,D=g0.sb.MBKDATA,GD=g0.sb.GMDATA;
t('v7.87 betöltés: a két fájl az index.html és a sw.js listáján, az adat befagyasztva, az MBKC DOM nélkül fut',()=>{
 const h=rd('index.html'),sw=rd('sw.js');for(const f of['data/machbake.js','core/gfx/machbake.js']){ok(h.includes('<script src="'+f+'"></script>'),'index: '+f);ok(sw.includes("'"+f+"'"),'sw: '+f)}
 ok(h.indexOf('data/machbake.js')<h.indexOf('core/gfx/machbake.js'),'előbb az adat');ok(Object.isFrozen(D));ok(C&&D);
 ok(!/document|window\.|getContext|PIXI/.test(rd('core/gfx/machbake.js').replace(/typeof window!=='undefined'\?window:globalThis/,'')),'tiszta modul')});
t('v7.87 lépték-lépcső: oktávonként SC_STEPS lépcső, monoton, a tartományon kívül és hibás értékre 0',()=>{
 near(C.scq(64,D),64,1e-9);near(C.scq(64*Math.pow(2,1/D.SC_STEPS),D),64*Math.pow(2,1/D.SC_STEPS),1e-9);eq(C.scq(65,D),64,'1,5% eltérés ugyanaz a lépcső');
 let p=0;for(let s=D.SC_MIN;s<=D.SC_MAX;s*=1.013){const q=C.scq(s,D);ok(q>=p,'monoton '+s);ok(Math.abs(Math.log2(q/s))<=.5/D.SC_STEPS+1e-9,'legfeljebb fél lépcső '+s);p=q}
 for(const v of[0,-5,NaN,Infinity,-Infinity,undefined,null,'x',D.SC_MIN*.99,D.SC_MAX*1.01,1e9])eq(C.scq(v,D),0,String(v))});
t('v7.87 fej-fázis: a horony-periódus (2·HALF_PX csempe-képpont) N_PH fázisa; negatív, nagyon nagy és hibás szögre is 0…N_PH−1',()=>{
 const R=GD.FLUTE_REV_PX,H=GD.FLUTE_HALF_PX,N=D.N_PH,per=2*Math.PI*2*H/R;/* egy horony-periódus szögben */
 eq(C.phase(0,R,H,N),0);eq(C.phase(per,R,H,N),0,'egy teljes periódus');eq(C.phase(per/2,R,H,N),N/2,'fél periódus');eq(C.phase(per*(1-.2/N),R,H,N),0,'a periódus vége visszafordul 0-ra');
 for(const v of[-1,-1e7,1e7,1e15,NaN,Infinity,undefined]){const i=C.phase(v,R,H,N);ok(Number.isInteger(i)&&i>=0&&i<N,String(v)+' → '+i)}
 for(let k=0;k<N;k++)eq(C.phase(per*k/N,R,H,N),k,'k='+k);eq(C.phase(1,R,H,0),0,'0 fázisszám sem oszt nullával')});
t('v7.87 fokozatok: kosz, elmosódás, izzás 0…n, oda-vissza; 0 és hibás bemenet 0, túllógó érték a szélső fok',()=>{
 eq(C.q(0,16),0);eq(C.q(1,16),16);eq(C.q(.5,16),8);eq(C.q(2,16),16);eq(C.q(-1,16),0);eq(C.q(NaN,16),0);eq(C.q(.5,0),1,'n≥1');
 for(let i=0;i<=16;i++)eq(C.q(C.uq(i,16),16),i);eq(C.uq(99,16),1);eq(C.uq(-3,16),0)});
// a GMACH.loop (js/gfxmach.js) a futó játékban: a pálya képlete azonos
const sbL=(()=>{const G=g0.sb.GMACH;G.Q=new Float32Array(3);G.CX=new Float32Array(10);G.CZ=new Float32Array(10);return G})();
t('v7.87 láncszalag: a MBKC.loop pontosan a GMACH.loop pályája – egyenesen, íven, rugóúttal is',()=>{
 const G=sbL,Q=new Float32Array(3),X=G.CX,Z=G.CZ;X.set([-12,-11,-8,-5,-2,-1]);Z.set([0,.05,-.08,.12,.02,0]);G.CN=6;
 const xr=-12,xf=-1,r=GD.TRK_R,cy=GD.TRK_CY,L2=xf-xr,Pm=C.per(xr,xf,r);
 for(let s=-30;s<60;s+=.137){G.loop(s,xr,xf,L2,Pm,r,cy);C.loop(Q,s,xr,xf,L2,Pm,r,cy,GD.TRK_SAG,X,Z,6);for(let i=0;i<3;i++)near(Q[i],G.Q[i],1e-5,'s='+s+' i='+i)}});
t('v7.87 láncszem-csempék: egész számú csempe a hurkon, a csempék a pályán vannak, a fázis a csempe hosszával periodikus',()=>{
 const Q=new Float32Array(3),O=new Float32Array(400),X=new Float32Array(10),Z=new Float32Array(10),xr=-12,xf=-1,r=GD.TRK_R,cy=GD.TRK_CY,Pm=C.per(xr,xf,r),lm=C.lm(Pm,GD.LINK_M);
 const n=C.links(O,130,Q,0,xr,xf,r,cy,GD.TRK_SAG,GD.LINK_M,X,Z,0);eq(n,Math.round(Pm/GD.LINK_M));near(n*lm,Pm,1e-9);ok(Math.abs(lm-GD.LINK_M)<GD.LINK_M*.05,'a csempe hossza ≈ LINK_M');
 // az első csempe közepe a felső ág elején, fél csempényire
 near(O[0],xr+lm/2,1e-5);ok(Math.abs(O[2])<.05,'a felső ágon közel vízszintes (csak a belógás dönti)');
 // egy csempényi elmozdulás ugyanazt a képet adja (a k. csempe a k+1. helyére lép)
 const P=new Float32Array(400);C.links(P,130,Q,lm,xr,xf,r,cy,GD.TRK_SAG,GD.LINK_M,X,Z,0);for(let i=0;i<n*3;i++)near(P[i],O[i],1e-4,'i='+i);
 // a szomszédos csempék középpontjai legfeljebb egy csempényire vannak
 for(let k=0;k<n;k++){const a=k*3,b=((k+1)%n)*3;ok(Math.hypot(O[b]-O[a],O[b+1]-O[a+1])<=lm*1.02,'k='+k)}
 const m=C.links(O,10,Q,0,xr,xf,r,cy,GD.TRK_SAG,GD.LINK_M,X,Z,0);eq(m,10,'legfeljebb max')});
t('v7.87 láncszem-csempék szélső esetek: 0 hosszú vagy fordított forgóváz, 0 sugár, hibás fázis – nincs hiba, nincs NaN',()=>{
 const Q=new Float32Array(3),O=new Float32Array(400).fill(7),X=new Float32Array(10),Z=new Float32Array(10);
 eq(C.links(O,130,Q,0,-3,-3,.45,1.55,GD.TRK_SAG,GD.LINK_M,X,Z,0),0);eq(C.links(O,130,Q,0,-1,-3,.45,1.55,GD.TRK_SAG,GD.LINK_M,X,Z,0),0);eq(C.links(O,130,Q,0,-5,-1,0,1.55,GD.TRK_SAG,GD.LINK_M,X,Z,0),0);
 for(const v of[NaN,Infinity,-1e9,1e12]){const n=C.links(O,130,Q,v,-12,-1,.45,1.55,GD.TRK_SAG,GD.LINK_M,X,Z,0);ok(n>0);for(let i=0;i<n*3;i++)ok(Number.isFinite(O[i]),String(v)+' i='+i)}
 ok(Number.isFinite(C.lm(10,0))&&C.lm(10,0)>0);ok(Number.isFinite(C.lm(0,GD.LINK_M)))});
t('v7.87 tár: LRU a legrégebbi foglalt bejegyzést adja, üres tárnál −1; képméret MB-ban; a sütött kép oldala korlátos',()=>{
 const U=new Float64Array([5,2,9,1]),used=new Uint8Array([1,1,1,0]);eq(C.lru(U,used,4),1);used[1]=0;eq(C.lru(U,used,4),0);eq(C.lru(U,new Uint8Array(4),4),-1);
 near(C.mb(1000,1000),4,1e-12);eq(C.mb(NaN,5),0);eq(C.mb(-3,5),0);
 eq(C.side(18.3,100,D),1830+2*D.PAD_PX);eq(C.side(18.3,1e4,D),0,'MAX_PX fölött nincs sütés');eq(C.side(0,0,D),2*D.PAD_PX);eq(C.side(NaN,50,D),2*D.PAD_PX);
 ok(C.side(18.3,D.SC_MAX,D)>0||18.3*D.SC_MAX>D.MAX_PX,'a legnagyobb léptéknél a kép vagy belefér, vagy a régi út fut')});
t('v7.87 zero-GC: a képkockánként hívott MBKC-függvények forrása foglalás nélküli',()=>{const src=rd('core/gfx/machbake.js');
 for(const f of['scq(','frac(','phase(','q(v','off(','loop(Q','links(O','lru(']){const i=src.indexOf(' '+f),j=src.indexOf('\n',src.indexOf('\n',i)+1);ok(i>0,f);const b=src.slice(i,src.indexOf('\n ',i+2)>0?src.indexOf('\n ',i+2):j);
  const m=b.match(/=>|\bnew\b|\[\]|\{\s*\}|`|\bfunction\b|\.map\(|\.filter\(|\.slice\(|\.push\(/);ok(!m,f+(m?' → '+m[0]:''))}});
};
