'use strict';
/* v7.89 – a sütött, háromrétegű gép tiszta számításai (core/gfx/machbake.js, data/machbake.js). Terv: docs/TERV_v789_sutott_gep.md */
const fs=require('fs'),path=require('path'),ROOT=path.join(__dirname,'..'),rd=f=>fs.readFileSync(path.join(ROOT,f),'utf8');
module.exports=({group,t,eq,ok,near,boot})=>{
group('v7.89) sütött gép – tiszta számítások');
const g0=boot(),C=g0.sb.MBKC,D=g0.sb.MBKDATA,GD=g0.sb.GMDATA;
t('v7.89 betöltés: a két fájl az index.html és a sw.js listáján, az adat befagyasztva, az MBKC DOM nélkül fut',()=>{
 const h=rd('index.html'),sw=rd('sw.js');for(const f of['data/machbake.js','core/gfx/machbake.js']){ok(h.includes('<script src="'+f+'"></script>'),'index: '+f);ok(sw.includes("'"+f+"'"),'sw: '+f)}
 ok(h.indexOf('data/machbake.js')<h.indexOf('core/gfx/machbake.js'),'előbb az adat');ok(Object.isFrozen(D));ok(C&&D);
 ok(!/document|window\.|getContext|PIXI/.test(rd('core/gfx/machbake.js').replace(/typeof window!=='undefined'\?window:globalThis/,'')),'tiszta modul')});
t('v7.89 lépték-lépcső: oktávonként SC_STEPS lépcső, monoton, a tartományon kívül és hibás értékre 0',()=>{
 near(C.scq(64,D),64,1e-9);near(C.scq(64*Math.pow(2,1/D.SC_STEPS),D),64*Math.pow(2,1/D.SC_STEPS),1e-9);eq(C.scq(65,D),64,'1,5% eltérés ugyanaz a lépcső');
 let p=0;for(let s=D.SC_MIN;s<=D.SC_MAX;s*=1.013){const q=C.scq(s,D);ok(q>=p,'monoton '+s);ok(Math.abs(Math.log2(q/s))<=.5/D.SC_STEPS+1e-9,'legfeljebb fél lépcső '+s);p=q}
 for(const v of[0,-5,NaN,Infinity,-Infinity,undefined,null,'x',D.SC_MIN*.99,D.SC_MAX*1.01,1e9])eq(C.scq(v,D),0,String(v))});
t('v7.89 fej-fázis: egy pengeosztás SPIN_N képkockája; negatív, nagyon nagy és hibás szögre is 0…SPIN_N−1',()=>{
 const R=GD.SPIN_NB,H=.5,N=GD.SPIN_N,per=2*Math.PI*2*H/R;/* egy pengeosztás szögben */
 eq(C.phase(0,R,H,N),0);eq(C.phase(per,R,H,N),0,'egy teljes periódus');eq(C.phase(per/2,R,H,N),N/2,'fél periódus');eq(C.phase(per*(1-.2/N),R,H,N),0,'a periódus vége visszafordul 0-ra');
 for(const v of[-1,-1e7,1e7,1e15,NaN,Infinity,undefined]){const i=C.phase(v,R,H,N);ok(Number.isInteger(i)&&i>=0&&i<N,String(v)+' → '+i)}
 for(let k=0;k<N;k++)eq(C.phase(per*k/N,R,H,N),k,'k='+k);eq(C.phase(1,R,H,0),0,'0 fázisszám sem oszt nullával')});
t('v7.89 fokozatok: kosz, elmosódás, izzás 0…n, oda-vissza; 0 és hibás bemenet 0, túllógó érték a szélső fok',()=>{
 eq(C.q(0,16),0);eq(C.q(1,16),16);eq(C.q(.5,16),8);eq(C.q(2,16),16);eq(C.q(-1,16),0);eq(C.q(NaN,16),0);eq(C.q(.5,0),1,'n≥1');
 for(let i=0;i<=16;i++)eq(C.q(C.uq(i,16),16),i);eq(C.uq(99,16),1);eq(C.uq(-3,16),0)});
// a GMACH.loop (js/gfxmach.js) a futó játékban: a pálya képlete azonos
const sbL=(()=>{const G=g0.sb.GMACH;G.Q=new Float32Array(3);G.CX=new Float32Array(10);G.CZ=new Float32Array(10);return G})();
t('v7.89 láncszalag: a MBKC.loop pontosan a GMACH.loop pályája – egyenesen, íven, rugóúttal is',()=>{
 const G=sbL,Q=new Float32Array(3),X=G.CX,Z=G.CZ;X.set([-12,-11,-8,-5,-2,-1]);Z.set([0,.05,-.08,.12,.02,0]);G.CN=6;
 const xr=-12,xf=-1,r=GD.TRK_R,cy=GD.TRK_CY,L2=xf-xr,Pm=C.per(xr,xf,r);
 for(let s=-30;s<60;s+=.137){G.loop(s,xr,xf,L2,Pm,r,cy);C.loop(Q,s,xr,xf,L2,Pm,r,cy,GD.TRK_SAG,X,Z,6);for(let i=0;i<3;i++)near(Q[i],G.Q[i],1e-5,'s='+s+' i='+i)}});
t('v7.89 láncszem-csempék: egész számú csempe a hurkon, a csempék a pályán vannak, a fázis a csempe hosszával periodikus',()=>{
 const Q=new Float32Array(3),O=new Float32Array(400),X=new Float32Array(10),Z=new Float32Array(10),xr=-12,xf=-1,r=GD.TRK_R,cy=GD.TRK_CY,Pm=C.per(xr,xf,r),lm=C.lm(Pm,GD.LINK_M);
 const n=C.links(O,130,Q,0,xr,xf,r,cy,GD.TRK_SAG,GD.LINK_M,X,Z,0);eq(n,Math.round(Pm/GD.LINK_M));near(n*lm,Pm,1e-9);ok(Math.abs(lm-GD.LINK_M)<GD.LINK_M*.05,'a csempe hossza ≈ LINK_M');
 // az első csempe közepe a felső ág elején, fél csempényire
 near(O[0],xr+lm/2,1e-5);ok(Math.abs(O[2])<.05,'a felső ágon közel vízszintes (csak a belógás dönti)');
 // egy csempényi elmozdulás ugyanazt a képet adja (a k. csempe a k+1. helyére lép)
 const P=new Float32Array(400);C.links(P,130,Q,lm,xr,xf,r,cy,GD.TRK_SAG,GD.LINK_M,X,Z,0);for(let i=0;i<n*3;i++)near(P[i],O[i],1e-4,'i='+i);
 // a szomszédos csempék középpontjai legfeljebb egy csempényire vannak
 for(let k=0;k<n;k++){const a=k*3,b=((k+1)%n)*3;ok(Math.hypot(O[b]-O[a],O[b+1]-O[a+1])<=lm*1.02,'k='+k)}
 const m=C.links(O,10,Q,0,xr,xf,r,cy,GD.TRK_SAG,GD.LINK_M,X,Z,0);eq(m,10,'legfeljebb max')});
t('v7.89 láncszem-csempék szélső esetek: 0 hosszú vagy fordított forgóváz, 0 sugár, hibás fázis – nincs hiba, nincs NaN',()=>{
 const Q=new Float32Array(3),O=new Float32Array(400).fill(7),X=new Float32Array(10),Z=new Float32Array(10);
 eq(C.links(O,130,Q,0,-3,-3,.45,1.55,GD.TRK_SAG,GD.LINK_M,X,Z,0),0);eq(C.links(O,130,Q,0,-1,-3,.45,1.55,GD.TRK_SAG,GD.LINK_M,X,Z,0),0);eq(C.links(O,130,Q,0,-5,-1,0,1.55,GD.TRK_SAG,GD.LINK_M,X,Z,0),0);
 for(const v of[NaN,Infinity,-1e9,1e12]){const n=C.links(O,130,Q,v,-12,-1,.45,1.55,GD.TRK_SAG,GD.LINK_M,X,Z,0);ok(n>0);for(let i=0;i<n*3;i++)ok(Number.isFinite(O[i]),String(v)+' i='+i)}
 ok(Number.isFinite(C.lm(10,0))&&C.lm(10,0)>0);ok(Number.isFinite(C.lm(0,GD.LINK_M)))});
t('v7.89 tár: LRU a legrégebbi foglalt bejegyzést adja, üres tárnál −1; képméret MB-ban; a sütött kép oldala korlátos',()=>{
 const U=new Float64Array([5,2,9,1]),used=new Uint8Array([1,1,1,0]);eq(C.lru(U,used,4),1);used[1]=0;eq(C.lru(U,used,4),0);eq(C.lru(U,new Uint8Array(4),4),-1);
 near(C.mb(1000,1000),4,1e-12);eq(C.mb(NaN,5),0);eq(C.mb(-3,5),0);
 eq(C.side(18.3,100,D),1830+2*D.PAD_PX);eq(C.side(18.3,1e4,D),0,'MAX_PX fölött nincs sütés');eq(C.side(0,0,D),2*D.PAD_PX);eq(C.side(NaN,50,D),2*D.PAD_PX);
 ok(C.side(18.3,D.SC_MAX,D)>0||18.3*D.SC_MAX>D.MAX_PX,'a legnagyobb léptéknél a kép vagy belefér, vagy a régi út fut')});
t('v7.89 zero-GC: a képkockánként hívott MBKC-függvények forrása foglalás nélküli',()=>{const src=rd('core/gfx/machbake.js');
 for(const f of['scq(','frac(','phase(','q(v','off(','loop(Q','links(O','lru(']){const i=src.indexOf(' '+f),j=src.indexOf('\n',src.indexOf('\n',i)+1);ok(i>0,f);const b=src.slice(i,src.indexOf('\n ',i+2)>0?src.indexOf('\n ',i+2):j);
  const m=b.match(/=>|\bnew\b|\[\]|\{\s*\}|`|\bfunction\b|\.map\(|\.filter\(|\.slice\(|\.push\(/);ok(!m,f+(m?' → '+m[0]:''))}});

group('v7.89) sütött gép – bekötés');
// a kamu PIXI és a gép-felállás a tests/gfxmach705.js-ből (ugyanaz a jelenet), sütéshez RenderTexture + extract
const RG=(()=>{const src=rd('tests/gfxmach705.js'),i0=src.indexOf('const mkP='),i1=src.indexOf("\nt('adatok");return new Function('boot','fs','rd',src.slice(i0,i1)+';return{mkP,rig}')(boot,fs,rd)})();
const mk=(o={})=>{const r=RG.rig(),sb=r.sb,GM=r.GM;GM.force=true;GM.form=()=>true;r.g.frames(1);const cnt=r.cnt;cnt.ext=0;
 r.P.RenderTexture={create:q=>({width:q.width,height:q.height,resize(w,h){this.width=w;this.height=h}})};
 if(!o.noext)r.G.app.renderer.extract={canvas:rt=>{cnt.ext++;return{width:rt.width,height:rt.height}}};
 const ops={draw:0,blit:0,bad:0};const x={canvas:{width:1000,height:600},imageSmoothingEnabled:true,globalAlpha:1,globalCompositeOperation:'source-over',save(){},restore(){},translate(){},rotate(){},beginPath(){},rect(){},clip(){},transform(){},strokeRect(){},fillRect(){},closePath(){},moveTo(){},lineTo(){},arc(){},fill(){},stroke(){},
  setTransform(...a){if(a.some(v=>!Number.isFinite(v)))ops.bad++},drawImage(v,...a){if(v===r.G.view)ops.blit++;else ops.draw++;if(a.some(q=>!Number.isFinite(q)))ops.bad++}};
 sb.TRK=sb.TRK||{};if(!sb.TRK.units||!sb.TRK.units())sb.TRK.units=()=>[[-12.6,-8.8],[-6.4,-2.6]];
 const m={a:40,b:0,c:0,d:40,e:600,f:300};GM.mo={trk:1.3,dep:0,stroke:.2,ts:0};return{r,sb,GM,MBK:sb.MBK,D:sb.MBKDATA,x,ops,cnt,m}};
const run=(q,n)=>{let ok2=0;for(let i=0;i<n;i++){const v=q.MBK.draw(q.x,q.m,2,0,0,1000,600);if(v)ok2++;else{q.GM.render(q.x,q.m,2,0,0,1000,600)}}return ok2};
t('v7.89 sütött út: STABLE képkocka után a test és a fej egyszer sül (2 extract), utána nincs Pixi-render és nincs WebGL-másolás; a kép véges számokból áll',()=>{
 const q=mk();q.MBK.sheet=()=>-1;/* v8.23: ez a tartalék út, a fejlap a tests/v823.js-ben */ok(q.MBK.can(),'feltételek');const n=run(q,q.D.STABLE+20);eq(n,20,'a STABLE-adik képkockán a test, utána a fej sül (képkockánként egy), onnan a sütött út');eq(q.cnt.ext,2,'test + fej');
 const r0=q.cnt.render,b0=q.ops.blit;run(q,30);eq(q.cnt.render,r0,'nincs Pixi-render');eq(q.ops.blit,b0,'nincs WebGL → 2D másolás');ok(q.ops.draw>30*10,'C2D-rajz: test, fej, láncszemek, kerekek');eq(q.ops.bad,0,'nincs NaN / Infinity');
 eq(q.MBK.size()>=2,true);ok(q.MBK.mb>0&&q.MBK.mb<=q.D.MAX_MB)});
t('v7.89 fej-fázisok: forgó fejnél legfeljebb SPIN_N × (BLUR_Q+1) sütés, utána a fázisok a tárból jönnek; a kosz fokváltása egy test-sütés',()=>{
 const q=mk(),SP=q.sb.SPIN;q.MBK.sheet=()=>-1;/* v8.23: ez a tartalék út, a fejlap a tests/v823.js-ben */run(q,q.D.STABLE+1);const e0=q.cnt.ext;for(let i=0;i<200;i++){SP.ph=i*.37;SP.blur=0;run(q,1)}const e1=q.cnt.ext-e0;ok(e1>0&&e1<=q.sb.GMDATA.SPIN_N,'fázisok: '+e1);
 for(let i=0;i<200;i++){SP.ph=i*.37;run(q,1)}eq(q.cnt.ext-e0,e1,'második kör: mind a tárból');
 const HM=q.sb.HMUD;if(HM){const e2=q.cnt.ext;HM.v=.5;run(q,2);eq(q.cnt.ext-e2,1,'kosz: egy újrasütés');HM.v=.5+.2/q.D.DIRT_Q;run(q,2);eq(q.cnt.ext-e2,1,'fokon belül nincs újabb')}});
t('v7.89 visszaesés: extract nélkül, du_mbk=0 / ON mellett, csuklószögnél és lépték-váltás közben a régi Pixi-út fut; a hőizzó lánc (v8.02) a sütött úton marad; a prep nem fut kétszer',()=>{
 const a=mk({noext:1});eq(run(a,30),0);ok(a.ops.blit>0,'régi út: másolás');
 const b=mk();b.MBK.off=true;eq(run(b,30),0);b.MBK.off=false;
 const c=mk();run(c,c.D.STABLE+2);c.sb._jph=.2;eq(c.MBK.draw(c.x,c.m,2,0,0,1000,600),false,'csukló');c.sb._jph=0;
 const d=mk();run(d,d.D.STABLE+2);let pc=0;const op=d.GM.prep;d.GM.prep=function(){pc++;return op.apply(this,arguments)};d.GM.tracks=function(){return true};const otr=d.GM.trkTint;d.GM.trkTint=function(){otr.call(this);d.GM.tr.filters=d.GM.tfa};
 eq(d.MBK.draw(d.x,d.m,2,0,0,1000,600),true,'hőizzó lánc: a render/machbake.js harmadik menete');eq(pc,1);d.m.a=d.m.d=61;eq(d.MBK.draw(d.x,d.m,2,0,0,1000,600),false,'új lépték');const p1=pc;d.GM.render(d.x,d.m,2,0,0,1000,600);ok(p1>=1&&pc<=2,'prep: '+pc);if(p1===2)eq(pc,2,'a render nem készíti elő újra');eq(d.GM.pp,false);
 const e=mk();run(e,e.D.STABLE+2);let n=0;const ex=e.cnt.ext;for(let i=0;i<20;i++){e.m.a=e.m.d=40*Math.pow(1.05,i);if(e.MBK.draw(e.x,e.m,2,0,0,1000,600))n++;else e.GM.render(e.x,e.m,2,0,0,1000,600)}ok(n<=3,'nagyítás-animáció alatt (a hiszterézis után) a régi út: '+n);eq(e.cnt.ext,ex,'közben nincs sütés');
 for(const v of[0,1e-9,NaN,1e6]){e.m.a=e.m.d=v;eq(e.MBK.draw(e.x,e.m,2,0,0,1000,600),false,'lépték '+v);e.GM.pp=false}});
t('v7.89 színjátszó / izzó fény: a test és a fej hozzáadott fénye bármely színnel újrasütés nélkül (csatornánként egyszer sült kép); a régi kulcsban nincs szín',()=>{
 const q=mk(),LV=q.sb.LVT;let col=0x123456;LV.upd=function(){for(let i=0;i<3;i++){this.mul[i]=0xffffff;this.add[i]=i<2?col:0x334455;this.a[i]=.4;this.lv[i]=0}};/* a lánc színe a saját (kicsi) képe, színenként tárolva */run(q,q.D.STABLE+3);const t0=q.MBK.st.tint,e0=q.cnt.ext;ok(q.GM.bad.visible&&q.GM.ha.visible,'látszik');
 ok(t0>=6,'3 csatorna a testhez, 3 a kúphoz (+ a lánc és a kerekek kis képei)');for(let i=0;i<60;i++){col=(i*2654435761)&0xffffff;eq(q.MBK.draw(q.x,q.m,2,0,0,1000,600),true,'i='+i)}eq(q.MBK.st.tint,t0,'nincs új színezett kép');eq(q.cnt.ext,e0,'nincs újrasütés');eq(q.ops.bad,0)});
t('v7.89 hiszterézis: a lépcső határán ingadozó lépték és körvonal nem süt újra',()=>{const q=mk(),C=q.sb.MBKC,D=q.D;const s0=C.scq(40,D),hb=s0*Math.pow(2,.5/D.SC_STEPS);q.m.a=q.m.d=hb*.995;run(q,D.STABLE+2);const e0=q.cnt.ext;
 for(let i=0;i<40;i++){q.m.a=q.m.d=hb*(i%2?.995:1.005);ok(q.MBK.draw(q.x,q.m,i%2?2:2.06,0,0,1000,600),'i='+i)}eq(q.cnt.ext,e0,'nincs újrasütés')});
t('v7.89 tár: MAX_MB fölött a legrégebben használt réteg ürül, a használatban lévő marad; új Pixi-alkalmazásnál minden ürül',()=>{const q=mk(),SP=q.sb.SPIN;run(q,q.D.STABLE+1);
 for(let i=0;i<400;i++){q.m.a=q.m.d=20+i*.7;SP.ph=i;for(let k=0;k<q.D.STABLE+1;k++)run(q,1)}ok(q.MBK.mb<=q.D.MAX_MB+1e-9,'korlát: '+q.MBK.mb.toFixed(2));ok(q.MBK.st.evict>0,'ürítés történt');
 q.MBK.app={};q.MBK.draw(q.x,q.m,2,0,0,1000,600);eq(q.MBK.size(),0,'új alkalmazás: üres tár')});
t('v7.89 bekötés: OUTL a GMACH.render előtt az MBK.draw-t kéri; a részecskék a világ menetébe olvadnak; Diagnosztika-sor; szkriptsorrend; zero-GC rajz',()=>{
 const h=rd('index.html'),sw=rd('sw.js');ok(/mb=MBK\.draw\(x,m,T,bx,by,bw,bh\)[\s\S]{0,160}?if\(!mb\)GMACH\.render\(x,m,T,bx,by,bw,bh\)/.test(h),'OUTL');
 ok(h.indexOf('js/gfxmach.js')<h.indexOf('render/machbake.js'),'a gép után');ok(sw.includes("'render/machbake.js'"));
 ok(/W\.MBK&&MBK\.act\)&&W\.GW&&GW\.on/.test(rd('js/gfxfx.js')),'részecskék');ok(/\['MBK','draw'\],\['MBK','bake'\]/.test(rd('js/fprof.js')),'Diagnosztika');
 const noGC=(b,w)=>{b=b.replace(/catch\(\w*\)\{[^}]*\}/g,'');const m=b.match(/=>|\bnew\b|\[\]|\{\s*\}|`|\bfunction\b|\.map\(|\.filter\(|\.forEach\(|\.slice\(|\.concat\(|\.push\(/);ok(!m,'zero-GC: '+w+(m?' → '+b.slice(Math.max(0,m.index-30),m.index+30):''))};
 const M=boot().sb.MBK;for(const k of['draw','trk','spr','st2','find','can'])noGC(M[k].toString(),'MBK.'+k);
 ok(/a mesh hajlása/.test(rd('render/machbake.js')),'íves csempék szeletelve')});
};
