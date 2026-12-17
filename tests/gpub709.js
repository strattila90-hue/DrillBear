'use strict';
/* v7.09: (d) GPU-bontás (js/gpub.js + js/diag.js 'gpu' mód): 8 × 6 mp-es szakasz, egy-egy rajzelem ideiglenesen kikapcsolva;
   a játék kirajzolt képkockáinak köze és JS-ideje szakaszonként; a minőségállítás és a motorválasztás a mérés alatt áll. */
module.exports=({group,t,eq,near,ok,boot})=>{
const fs=require('fs'),rd=f=>fs.readFileSync(__dirname+'/../'+f,'utf8');
group('Z87) v7.09: (d) GPU-bontás – szakaszonként kikapcsolt rajzelemek, játék-képkocka mérés, jelentés, visszaállás');
const noGC=(b,w)=>{b=b.replace(/\/\*[\s\S]*?\*\//g,'').replace(/catch\(\w*\)\{\}/g,'');const m=b.match(/=>|\bnew\b|\[\]|\{\s*\}|`|\bfunction\b|\+\s*'|'\s*\+|\.map\(|\.filter\(|\.forEach\(|\.slice\(|\.concat\(|\.push\(/);ok(!m,'zero-GC: '+w+(m?' → '+m[0]:''))};
const rig=()=>{const g=boot(),sb=g.sb,D=sb.DIAG;let cb=null;sb.requestAnimationFrame=f=>{cb=f;return 1};sb.cancelAnimationFrame=()=>{cb=null};
 const run=(t0,dt,n,each)=>{let ts=t0;for(let i=0;i<n;i++){const f=cb;cb=null;if(!f)return ts;f(ts);if(each)each(ts);ts+=dt}return ts};return{g,sb,D,run}};
t('szakaszok: 8 × 6 mp, az elején és a végén alap; off(k) csak a futó szakaszban és csak az 1–6. elemre igaz; a végén minden visszaáll',()=>{
 const g=boot(),G=g.sb.GPUB;eq(G.ST.length,8);eq(G.DUR,48000);eq(g.sb.DIAG.C.DUR.gpu,G.DUR);eq(G.ST[0][0],'base');eq(G.ST[7][0],'base2');
 for(let k=0;k<8;k++)ok(!G.off(k),'nem fut: semmi sincs kikapcsolva');
 G.start();for(let k=0;k<8;k++){G.at(k*6000+10);eq(G.k,k);for(let j=0;j<8;j++)eq(G.off(j),j===k&&k>0&&k<7,k+'/'+j)}
 G.at(1e6);eq(G.k,7,'túlfutás: az utolsó szakasz');G.at(NaN);eq(G.k,7);G.stop();eq(G.on,false);eq(G.k,-1);for(let k=0;k<8;k++)ok(!G.off(k));
 eq(G.stop(),null,'kétszeri leállítás: nincs eredmény')});
t('mérés: szakaszonkénti átlag, p95, JS + várakozás, akadás; a bemelegedés és a túl hosszú köz nem minta; nyereség = alap − szakasz, sodródás',()=>{
 const g=boot(),G=g.sb.GPUB;G.start();const per=[20,18,12,19,20,15,10,22];
 for(let k=0;k<8;k++){G.at(k*6000);let ts=k*6000+1;G.frame(ts);G.at(k*6000+500);ts+=per[k];G.frame(ts);/* bemelegedés */
  G.at(k*6000+1200);for(let i=0;i<100;i++){ts+=per[k];G.frame(ts);G.js(4)}G.frame(ts+400);/* túl hosszú köz */}
 const r=G.stop();eq(r.st.length,8);for(let k=0;k<8;k++){near(r.st[k].avg,per[k],1e-9);eq(r.st[k].n,100,'k='+k);near(r.st[k].js,4,1e-9);near(r.st[k].wait,per[k]-4,1e-9)}
 near(r.base,21,1e-9,'(20+22)/2');near(r.drift,2,1e-9);near(r.st[2].gain,9,1e-9,'fények');near(r.st[6].gain,11,1e-9,'felbontás');near(r.st[1].p95,18,1e-6);
 const H=G.lines(r,'hu');ok(H.length===10&&/^Alap: 21 ms/.test(H[0]));ok(H.some(l=>/^3\. fények \+ sötétség ki: 12 ms .* nyereség: \+9 ms/.test(l)),H.join('\n'));
 const E=G.lines(r,'en');ok(/^Baseline: 21 ms/.test(E[0])&&E.some(l=>/^7\. resolution 1×: 10 ms .*gain: \+11 ms/.test(l)));
 // üres szakasz és hibás bemenet
 G.start();G.frame(NaN);G.js(-1);G.js(Infinity);const z=G.stop();eq(z.base,0);ok(z.st.every(s=>s.n===0&&s.avg===0&&s.gain===0));ok(G.lines(z,'hu').some(l=>/nincs minta/.test(l)));
 noGC(G.frame.toString(),'GPUB.frame');noGC(G.js.toString(),'GPUB.js');noGC(G.at.toString(),'GPUB.at');noGC(G.off.toString(),'GPUB.off');noGC(G.warm.toString(),'GPUB.warm')});
t('kapcsolók a játékban: a kikapcsolt elem nem rajzol (kőtömbök, makett-homály, Pixi-világ), a felbontás 1×; a minőség és a motorválasztás áll; a forrásban a helyek',()=>{
 const g=boot({store:{du_theme:'hd2d'}}),sb=g.sb,G=sb.GPUB;g.frames(5);
 let hr=0,tl=0;const h0=sb.HROCK&&sb.HROCK.draw,t0=sb.HDFX.tilt0;if(sb.HROCK)sb.HROCK.draw=function(){hr++;return h0.apply(this,arguments)};sb.HDFX.tilt0=function(){tl++;return t0.apply(this,arguments)};
 g.frames(5);const hrOn=hr,tlOn=tl;ok(tlOn>0,'alapból fut a makett-homály');
 G.start();G.at(1*6000+1500);hr=tl=0;g.frames(5);eq(tl,0,'1. szakasz: nincs makett-homály');
 G.at(3*6000+1500);hr=0;g.frames(5);eq(hr,0,'3. szakasz: nincs kőtömb');
 G.at(6*6000+1500);eq(sb.Gov.dpr(3.25),1);
 const e0=sb.Gov.ema,rs=sb.Gov.rs;sb.Gov.frame(80);eq(sb.Gov.ema,e0,'a minőség nem lép');eq(sb.Gov.rs,rs);
 const GA=sb.GA;if(GA){GA.pend=1;GA.raf(123);eq(GA.pend,0);eq(GA.pts,123)}
 G.stop();if(sb.HROCK)sb.HROCK.draw=h0;sb.HDFX.tilt0=t0;
 const h=rd('index.html');ok(h.includes("if(!(window.GPUB&&GPUB.off(2))){"),'fények');ok(h.includes('window.HROCK&&!(window.GPUB&&GPUB.off(3))'));ok(h.includes("GFX.state==='run'&&!(window.GPUB&&GPUB.off(5)))"));
 ok(/MOB\.due\(ts\)\)return;[^\n]*const gpq=window\.GPUB&&GPUB\.on&&window\.performance\?\(GPUB\.frame\(ts\),performance\.now\(\)\):0;/.test(h));ok(h.includes(';if(gpq)GPUB.js(performance.now()-gpq)}catch(e){'));
 for(const f of ['js/drillui.js','js/gauges.js','js/steam.js'])ok(rd(f).includes('if(W.GPUB&&GPUB.off(4))return;'),f);
 ok(rd('js/hd2dfx.js').includes('q>=1&&!(W.GPUB&&GPUB.off(1))?HDFX.tilt0('));const b=rd('js/base.js');ok(b.includes('dpr(d){if(W.GPUB&&GPUB.off(6))return Math.min(d,1);')&&b.includes("frame(ms){if(Gov.mode!=='a'||(W.GPUB&&GPUB.on))return;"))});
t('Diagnosztika: (d) gomb, a fúrás nézetre vár, 48 mp mérés, élő szakasz-kijelzés, jelentés-szakasz HU/EN; megszakításkor és a végén minden visszaáll',()=>{
 const {D,sb,run}=rig(),G=sb.GPUB;D.wvis=()=>true;ok(D.arm('gpu'));let ts=run(0,16,10);eq(D.M.ph,0,'a fúrás nézetre vár');
 ts=run(ts,16,200);eq(D.M.ph,1);eq(G.on,true);let p=D.panel('hu');ok(p.lines.some(l=>/^Szakasz 1\/8: alap/.test(l)),p.lines.join('|'));
 ts=run(ts,16,6000/16+80,x=>G.frame(x));p=D.panel('en');ok(p.lines.some(l=>/^Stage 2\/8: tilt-shift off/.test(l)),p.lines.join('|'));ok(G.off(1));
 ts=run(ts,16,48000/16,x=>G.frame(x));eq(D.M.on,false);eq(G.on,false);for(let k=0;k<8;k++)ok(!G.off(k));
 const r=D.res.gpu;ok(r&&r.gpub&&r.gpub.st.length===8);ok(r.gpub.st.every(s=>s.n>200),'minden szakaszban van minta');
 p=D.panel('hu');ok(p.done&&p.lines.some(l=>/^Alap: /.test(l)));const tx=D.text(D.report(),'hu');ok(/\(d\) GPU-bontás: \d/.test(tx));ok(/— \(d\) GPU-bontás: rajzelemek kikapcsolva/.test(tx));ok(/8\. alap újra: /.test(tx));
 ok(/— \(d\) GPU breakdown: drawing elements switched off/.test(D.text(D.report(),'en')));
 // megszakítás közben
 ok(D.arm('gpu'));ts=run(ts,16,250);eq(G.on,true);G.at(2*6000+10);ok(G.off(2));D.cancel();eq(G.on,false);ok(!G.off(2));
 const s=rd('js/diag.js');ok(s.includes('data-m="gpu"'));ok(s.includes("'(d) GPU-bontás (48 mp, a fúrás nézetben)'"))});
t('listák: js/gpub.js az index.html-ben a js/diag.js előtt, és az sw.js gyorsítótár-listájában',()=>{
 const h=rd('index.html'),s=rd('sw.js');ok(h.includes('<script src="js/gpub.js"></script><script src="js/diag.js"></script>'));ok(s.includes("'js/gpub.js','js/diag.js',"))});
};
