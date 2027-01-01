'use strict';
/* v8.23: akadások a telefonos napló szerint – a fej egyetlen lapról, a Depó előkészítése lépésekben, a műszerképek egyenként, a nap íve */
const fs=require('fs'),path=require('path'),rd=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
module.exports=({group,t,eq,near,ok,boot})=>{
group('v8.23: egyenletesebb indulás és fúrás');
// kamu Pixi és gép-felállás (tests/gfxmach705.js), a sütött út a tests/v789.js szerint, a szintszínű fejlappal
const RG=(()=>{const src=rd('tests/gfxmach705.js'),i0=src.indexOf('const mkP='),i1=src.indexOf("\nt('adatok");return new Function('boot','fs','rd',src.slice(i0,i1)+';return{mkP,rig}')(boot,fs,rd)})();
const mk=()=>{const r=RG.rig(),sb=r.sb,GM=r.GM;GM.force=true;GM.form=()=>true;r.g.frames(1);const cnt=r.cnt;cnt.ext=0;
 r.P.RenderTexture={create:q=>({width:q.width,height:q.height,resize(w,h){this.width=w;this.height=h}})};r.G.app.renderer.extract={canvas:rt=>{cnt.ext++;return{width:rt.width,height:rt.height}}};
 let bad=0,draw=0;const x=new Proxy({canvas:{width:1000,height:600}},{get:(o,k)=>k in o?o[k]:(...a)=>{if(k==='drawImage')draw++;for(const v of a)if(typeof v==='number'&&!Number.isFinite(v))bad++},set:(o,k,v)=>{o[k]=v;return true}});
 sb.TRK=sb.TRK||{};if(!sb.TRK.units||!sb.TRK.units())sb.TRK.units=()=>[[-12.6,-8.8],[-6.4,-2.6]];
 const lv=GM.lvTex;GM.lvTex=function(){lv.apply(this,arguments);GM.T.spinL={tex:GM.T.spin.tex,src:{width:1250,height:1720},rc:true};GM.T.spin.src=null};
 const m={a:40,b:0,c:0,d:40,e:600,f:300};GM.mo={trk:1.3,dep:0,stroke:.2,ts:0};return{sb,GM,MBK:sb.MBK,D:sb.MBKDATA,x,m,cnt,bad:()=>bad,draws:()=>draw}};
const run=(q,n)=>{let k=0;for(let i=0;i<n;i++)if(q.MBK.draw(q.x,q.m,2,0,0,1000,600))k++;else q.GM.render(q.x,q.m,2,0,0,1000,600);return k};
t('forgó fej: mind a 20 állás egyetlen lapról, egyszeri munkával; izzásnál egy hozzáadott fényű lap, a hőfok ingadozása nem süt újra',()=>{const q=mk(),B=q.MBK,SP=q.sb.SPIN;run(q,q.D.STABLE+2);eq(B.st.sheet,1);const e0=q.cnt.ext;
 for(let i=0;i<200;i++){SP.ph=i*.37;run(q,1)}eq(B.st.sheet,1,'nincs új lap');eq(q.cnt.ext,e0,'nincs Pixi-sütés');eq(B.st.hot,0);
 const hu=q.GM.headUpd;let h=.3;q.GM.headUpd=function(a,b){return hu.call(q.GM,a,b,h)};for(let i=0;i<40;i++){h=.3+.01*(i%9);SP.ph=i;run(q,1)}eq(B.st.hot,1,'egy izzó lap');eq(B.st.sheet,1);eq(q.cnt.ext,e0);eq(q.bad(),0,'nincs NaN')});
t('fejlap: hibás vagy hiányzó forrásnál a régi út marad; a memória-korlát áll; az eldobott lap vászna újra felhasználódik',()=>{const q=mk(),B=q.MBK;run(q,q.D.STABLE+2);for(const s of[NaN,0,1e6])eq(B.sheet(s),-1,'lépték '+s);
 const T=q.GM.T.spinL;T.rc=false;eq(B.sheet(20),-1);T.rc=true;B.n++;ok(B.sheet(20)>=0);for(let i=0;i<60;i++){B.n++;B.sheet(12+i*.4)}ok(B.mb<=q.D.MAX_MB+1e-9,'korlát '+B.mb);
 B.n++;B.sheet(21);B.gen++;B.n++;const n0=B.size();B.sheet(21);eq(B.size(),n0,'azonos méret: a régi lap helyén')});
t('Depó: az előkészítés képkockánként egy lépés, a végén kész; megnyitáskor a maradék időkerettel',()=>{const g=boot({dp2:1}),K=g.sb.D2K;const c=()=>new Proxy({},{get:(o,k)=>k in o?o[k]:/^create/.test(k)?()=>({addColorStop(){}}):()=>{},set:(o,k,v)=>{o[k]=v;return true}});
 const im={width:900,height:900};g.sb.document.createElement=()=>{const x=c();return{width:1,height:1,getContext:()=>x}};K.I.life=im;K.x=c();K.left=0;K.ready=false;let n=0;while(K.part()&&n<200)n++;
 const N=Object.keys(g.sb.DYDATA.SHEET).length;ok(n>=N/6,'lépések: '+n);eq(K.I.life,null);for(const k in g.sb.DYDATA.SHEET)ok(K.I[k],k);ok(K.ORE&&K.GL&&K.CH.length===8);eq(K.part(),false);K.prep();
 ok(/K\.left===0&&K\.prep\(PREP_MS\)\)K\.ready=true/.test(rd('render/depot2/scene.js')));/* v8.47: megnyitáskor sem egyszerre: időkerettel */{let q=0;const p0=K.part;K.part=()=>++q<50;eq(K.prep(),true);eq(q,50);K.part=p0}});
t('Depó gépképe előre: csak ha a kinézet már nem változik; a lépések csak álló gépnél futnak; kinézetváltáskor eldobja',()=>{const g=boot({dp2:1}),G=g.sb.D2G,S=g.T.S;let k='a',shots=0,steps=0;G.k=()=>k;g.sb.window.JTN=g.sb.JTN=Object.assign({},g.sb.JTN,{iso:()=>true,isoOk:()=>true});G.shot=()=>{shots++;return{i:0}};G.step=()=>++steps%5!==0;
 G.warm();eq(shots,0,'első látásra még vár');G.warm();eq(shots,1);G.warm();eq(shots,1,'futó munka mellett nem indul új');S.st='D';G.tick();eq(steps,0,'fúrás közben nem');S.st='idle';G.tick();eq(steps,1);k='b';G.tick();eq(steps,1,'új kinézet: eldobva');const n=G.n;G.tick();eq(G.n,n)});
t('műszerképek: egy képkockában egy kép, a segédvásznak újrahasznosulnak',()=>{const d=rd('render/dials.js'),p=rd('render/dialpics.js');ok(/if\(A&&!force\)\{[\s\S]{0,90}q\.ps\[1\]=-1;q\.rest=0\}/.test(d));eq((p.match(/\bmk\(q,q\)|mk\(Z,/g)||[]).length,0)});
t('nap és hold íve: kis kijelzőn a régi 150 képpont, nagy ablakban az égbolttal nő; hibás bemenetre 150',()=>{const A=boot().sb.HSKY.arc;eq(A(180),150);eq(A(0),150);eq(A(NaN),150);near(A(500),360,1e-9);ok(A(800)<800-20)});
t('öblítő mérés: a mérés miatt 1 mp-nél hosszabb képkocka is számít',()=>{ok(/M\.mode==='flush'\?C\.FL_DT:C\.MAX_DT/.test(rd('js/diag.js')));ok(/FPR\.fl\?C\.FL_DT:C\.MAX_DT/.test(rd('js/fprof.js')))});
t('a tartós Pixi-ég után a tartalék égbolt-csempék felszabadulnak, Pixi nélkül maradnak',()=>{const g=boot(),W=g.sb,A=W.SWARM,H=W.HSKY;let on=true;A.gpu=()=>on;const st=W.GFX.state;W.GFX.state='run';H.tiles={wood:{b:1,t:{}}};let now=1e6;on=false;for(let i=0;i<40;i++)A.free(now+=600);ok(H.tiles.wood);on=true;for(let i=0;i<30;i++)A.free(now+=600);eq(Object.keys(H.tiles).length,0);W.GFX.state=st});
};
