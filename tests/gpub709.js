'use strict';
/* v7.09 (d) → v7.10 (e) GPU-bontás (js/gpub.js + js/diag.js 'gpu' mód): 11 rajzelem (v7.19 K0: 13, +Pixi-világ, +sütött darabok; v7.23.2: 16, +3 kőzet-alszakasz), mindegyik két alapszakasz között (33 × 4 mp);
   a nyereség a két szomszéd alaphoz mérve; JS-kiugrás jelölése; drawF-szakaszok némítása néma vászonnal; a minőségállítás és a motorválasztás áll. */
module.exports=({group,t,eq,near,ok,boot})=>{
const fs=require('fs'),rd=f=>fs.readFileSync(__dirname+'/../'+f,'utf8');
group('Z87) v7.10: (e) GPU-bontás – alapszakaszok közé tett kikapcsolások, szomszéd-alap, JS-kiugrás, szakasz-némítás, jelentés, visszaállás');
const noGC=(b,w)=>{b=b.replace(/\/\*[\s\S]*?\*\//g,'').replace(/catch\(\w*\)\{\}/g,'');const m=b.match(/=>|\bnew\b|\[\]|\{\s*\}|`|\bfunction\b|\+\s*'|'\s*\+|\.map\(|\.filter\(|\.forEach\(|\.slice\(|\.concat\(|\.push\(/);ok(!m,'zero-GC: '+w+(m?' → '+m[0]:''))};
const rig=()=>{const g=boot(),sb=g.sb,D=sb.DIAG;let cb=null;sb.requestAnimationFrame=f=>{cb=f;return 1};sb.cancelAnimationFrame=()=>{cb=null};
 const run=(t0,dt,n,each)=>{let ts=t0;for(let i=0;i<n;i++){const f=cb;cb=null;if(!f)return ts;f(ts);if(each)each(ts);ts+=dt}return ts};return{g,sb,D,run}};
const SM=4000;
t('szakaszok: 33 × 4 mp, páros = alap, páratlan = elem; off(kulcs) és dpr() csak a futó elem szakaszában; a végén minden visszaáll',()=>{
 const g=boot(),G=g.sb.GPUB;eq(G.EL.length,16);eq(G.ST.length,33);eq(G.DUR,132000);eq(g.sb.DIAG.C.DUR.gpu,G.DUR);
 for(let k=0;k<33;k+=2)eq(G.ST[k][3],-1,'alap '+k);ok(!G.off('tilt')&&G.dpr()===0,'nem fut');
 G.start();for(let k=0;k<33;k++){G.at(k*SM+10);eq(G.k,k);const e=k%2?(k-1)/2:-1;eq(G.cur(),e);for(let i=0;i<16;i++)eq(G.off(G.EL[i][0]),i===e,k+'/'+i)}
 G.at(5*SM+10);ok(G.off('rock'));G.at(29*SM+10);eq(G.dpr(),1.5);eq(g.sb.Gov.dpr(3.25),1.5);G.at(31*SM+10);eq(G.dpr(),1);eq(g.sb.Gov.dpr(3.25),1);
 G.at(1e7);eq(G.k,32);G.at(NaN);eq(G.k,32);G.stop();eq(G.on,false);eq(G.k,-1);ok(!G.off('dpr1'));eq(G.dpr(),0);eq(G.stop(),null)});
t('mérés: szomszéd-alap nyereség (a sodródás nem torzít), JS-kiugrás jelölése, átlag, p95, bemelegedés; üres és hibás bemenet',()=>{
 const g=boot(),G=g.sb.GPUB;G.start();const per=[],js=[];for(let k=0;k<33;k++){per.push(k%2?20+k-4:20+k);js.push(4)}js[7]=30;/* a 4. elem (szakasz 7) JS-kiugrás */js[8]=30;/* és utána egy alap is */
 for(let k=0;k<33;k++){G.at(k*SM);let ts=k*SM+1;G.frame(ts);G.at(k*SM+300);ts+=per[k];G.frame(ts);/* bemelegedés */
  G.at(k*SM+900);for(let i=0;i<60;i++){ts+=per[k];G.frame(ts);G.js(js[k])}G.frame(ts+400)}
 const r=G.stop();eq(r.st.length,33);eq(r.el.length,16);for(let k=0;k<33;k++){near(r.st[k].avg,per[k],1e-9);eq(r.st[k].n,60)}
 near(r.el[0].ref,21,1e-9,'(20+22)/2');near(r.el[0].gain,4,1e-9,'sodródó alap mellett is pontos');ok(!r.el[0].bad);
 ok(r.st[7].jsx&&r.st[8].jsx&&!r.st[6].jsx);ok(r.el[3].bad,'kiugró elem');near(r.el[4].ref,30,1e-9,'kiugró alap kimarad: csak a 10. szakasz');
 near(r.drift,32,1e-9);eq(r.bjs,4);
 const H=G.lines(r,'hu');ok(/^Alap \(a nem kiugró alapszakaszok átlaga\): /.test(H[0]));ok(/^Alapszakaszok sorban .*: 20 \/ 22 \/ 24 \/ 26 \/ 28! \/ /.test(H[1]),H[1]);
 ok(H.some(l=>/^1\. makett-homály ki: 17 ms .*szomszéd alap 21 ms · nyereség: \+4 ms$/.test(l)),H.join('\n'));ok(H.some(l=>/^4\. ég és háttér ki: .*nem értékelhető/.test(l)));
 const E=G.lines(r,'en');ok(/^Baseline \(mean/.test(E[0])&&E.some(l=>/^16\. resolution 1×: .*gain: \+4 ms/.test(l)),E.join('\n'));
 G.start();G.frame(NaN);G.js(-1);G.js(Infinity);const z=G.stop();eq(z.base,0);ok(z.el.every(s=>s.n===0&&s.gain===0&&s.bad));ok(G.lines(z,'hu').some(l=>/nincs minta/.test(l)));
 for(const f of['frame','js','at','off','warm','cur','dpr','cx'])noGC(G[f].toString(),'GPUB.'+f)});
t('szakasz-némítás (cx): a futó elem szakaszaiban a néma vászon (rajzhívás nem jut át, a tulajdonságok és a visszatérési értékek használhatók), máshol a valódi',()=>{
 const g=boot(),G=g.sb.GPUB;let calls=0;const real={canvas:{id:1},fillRect(){calls++},beginPath(){calls++}};
 eq(G.cx(real,6),real,'nem fut');G.start();G.at(0+10);eq(G.cx(real,6),real,'alap');G.at(13*SM+10);eq(G.EL[G.cur()][0],'mach');
 const n=G.cx(real,6);ok(n!==real);n.fillStyle='#f00';eq(n.fillStyle,'#f00');n.globalAlpha=.5;eq(n.globalAlpha,.5);eq(n.canvas,real.canvas);
 const gr=n.createLinearGradient(0,0,1,1);gr.addColorStop(0,'#000');eq(n.measureText('x').width,0);const m=n.getTransform();eq(m.a,1);eq(m.e,0);
 eq(G.cx(n,7),real,'a következő szakasznál a valódi vászon vissza');eq(G.cx(real,5),real);G.at(9*SM+10);eq(G.cx(real,3),G.cx(real,4));ok(G.cx(real,3)!==real,'felszín + alagutak');eq(G.cx(real,2),real);
 G.stop();eq(G.cx(real,6),real);eq(calls,0)});
t('kapcsolók a játékban: kőtömbök, makett-homály, gép-szakasz némítva fut hiba nélkül; a minőség és a motorválasztás áll; a forrásban a helyek',()=>{
 const g=boot({store:{du_theme:'hd2d'}}),sb=g.sb,G=sb.GPUB;g.frames(5);
 let hr=0,tl=0;const h0=sb.HROCK&&sb.HROCK.draw,t0=sb.HDFX.tilt0;if(sb.HROCK)sb.HROCK.draw=function(){hr++;return h0.apply(this,arguments)};sb.HDFX.tilt0=function(){tl++;return t0.apply(this,arguments)};
 g.frames(5);ok(tl>0,'alapból fut a makett-homály');
 G.start();G.at(1*SM+1500);tl=0;g.frames(5);eq(tl,0,'nincs makett-homály');G.at(3*SM+1500);hr=0;g.frames(5);eq(hr,0,'nincs kőtömb');
 const vm=require('vm');for(const k of[5,7,9,11,13]){G.at(k*SM+1500);vm.runInContext("DBG.err=''",sb);g.frames(4);const er=vm.runInContext('DBG.err',sb)||'';ok(!er,k+': '+er)}
 const e0=sb.Gov.ema,rs=sb.Gov.rs;sb.Gov.frame(80);eq(sb.Gov.ema,e0,'a minőség nem lép');eq(sb.Gov.rs,rs);
 const GA=sb.GA;if(GA){GA.pend=1;GA.raf(123);eq(GA.pend,0);eq(GA.pts,123)}
 G.stop();if(sb.HROCK)sb.HROCK.draw=h0;sb.HDFX.tilt0=t0;g.frames(3);
 const h=rd('index.html');ok(h.includes("if(!(window.GPUB&&GPUB.off('light'))){"),'fények');ok(h.includes("window.HROCK&&!(window.GPUB&&GPUB.off('hrock'))"));
 for(let k=1;k<=9;k++)ok(h.includes(' FPM('+k+');if(window.GPUB&&GPUB.on)x=GPUB.cx(x,'+k+');'),'FPM '+k);
 ok(/MOB\.due\(ts\)\)return;[^\n]*const gpq=window\.GPUB&&GPUB\.on&&window\.performance\?\(GPUB\.frame\(ts\),performance\.now\(\)\):0;/.test(h));ok(h.includes(';if(gpq)GPUB.js(performance.now()-gpq)}catch(e){'));
 for(const f of ['js/drillui.js','js/gauges.js','js/steam.js'])ok(rd(f).includes("if(W.GPUB&&GPUB.off('dash'))return;"),f);
 ok(rd('js/hd2dfx.js').includes("tOn=q>=1&&!(W.GPUB&&GPUB.off('tilt'))&&!(fx&&fx.tiltOff())")&&rd('js/hd2dfx.js').includes("const bl=tOn?HDFX.tilt0("),'v7.16: a homály a GPU-bontás és az effekt-őr kapcsolója mögött');const b=rd('js/base.js');ok(b.includes('dpr(d){if(W.GPUB&&GPUB.on){const g=GPUB.dpr();if(g>0)return Math.min(d,g)}')&&b.includes("frame(ms){if(Gov.mode!=='a'||(W.GPUB&&GPUB.on))return;"))});
t('Diagnosztika: (e) gomb, a fúrás nézetre vár, 132 mp mérés, élő szakasz-kijelzés, jelentés-szakasz HU/EN; megszakításkor és a végén minden visszaáll',()=>{
 const {D,sb,run}=rig(),G=sb.GPUB;D.wvis=()=>true;ok(D.arm('gpu'));let ts=run(0,16,10);eq(D.M.ph,0,'a fúrás nézetre vár');
 ts=run(ts,16,200);eq(D.M.ph,1);eq(G.on,true);let p=D.panel('hu');ok(p.lines.some(l=>/^Szakasz 1\/33: alap/.test(l)),p.lines.join('|'));
 ts=run(ts,16,SM/16+60,x=>G.frame(x));p=D.panel('en');ok(p.lines.some(l=>/^Stage 2\/33: tilt-shift off/.test(l)),p.lines.join('|'));ok(G.off('tilt'));
 ts=run(ts,16,132000/16,x=>G.frame(x));eq(D.M.on,false);eq(G.on,false);ok(!G.off('tilt'));
 const r=D.res.gpu;ok(r&&r.gpub&&r.gpub.st.length===33&&r.gpub.el.length===16);ok(r.gpub.st.every(s=>s.n>150),'minden szakaszban van minta');
 p=D.panel('hu');ok(p.done&&p.lines.some(l=>/^Alap: /.test(l)),p.lines.join('|'));const tx=D.text(D.report(),'hu');ok(/\(e\) GPU-bontás: \d/.test(tx));ok(/— \(e\) GPU-bontás: rajzelemek kikapcsolva/.test(tx));ok(/16\. felbontás 1×: /.test(tx));
 ok(/— \(e\) GPU breakdown: drawing elements switched off/.test(D.text(D.report(),'en')));
 ok(D.arm('gpu'));ts=run(ts,16,250);eq(G.on,true);G.at(5*SM+10);ok(G.off('rock'));D.cancel();eq(G.on,false);ok(!G.off('rock'));
 const s=rd('js/diag.js');ok(s.includes('data-m="gpu"'));ok(s.includes("'(e) GPU-bontás (132 mp, a fúrás nézetben)'"))});
t('listák: js/gpub.js az index.html-ben a js/diag.js előtt, és az sw.js gyorsítótár-listájában',()=>{
 const h=rd('index.html'),s=rd('sw.js');ok(h.includes('<script src="js/gpub.js"></script><script src="js/diag.js"></script>'));ok(s.includes("'js/gpub.js','js/diag.js',"))});
};
