/* A promóvideó vágókönyve (tools/promovideo.js). Minden vágás ütemre esik (125 BPM, 1 ütés = 0,48 mp; a zene: track.js).
   v7.87, játékmenet-központú: valami él a Földben -> Max és Lina elindul -> a játék, egyre mélyebben -> Műhely, vonat, olaj -> lopakodás Gro'Mor mellett ->
   a Föld közepe -> kinyílik a szem, a kéz megrajzolja, a lap elég -> logó. A játék befejezését (zárófilm) szándékosan nem mutatja. */
'use strict';
const B=.48;
// a gép minden mélységben ép és tele van; a képen nem fogy semmi
const rich=`go('idle');S.depth=0;S.x=0;S.tn=[[0,0,0,0]];S.tr=[];S.cash=48500000;S.bd={s:5,b:4,v:4,m:4};S.cg={};S.tw=null;S.dp={'Vasérc':90000,'Kavics':60000};S.dq={'Vasérc':1,'Kavics':1};`;
const mach=n=>`for(const k in S.u)S.u[k]=Math.min(${n},U[k]?U[k][1].length-1:4);S.hf=S.u.f;S.set.grid=1;S.set.auto=0;S.en=1;ENG.inited=true;ENG.rpm=1;ENG.hyd=1;ENG.phase='run';S.hp=100;window.__keep=()=>{S.fuel=tank();S.hp=100;S.cg={};S.hw=0};`;
const at=(d,n)=>`hideMM();go('idle');${mach(n)}S.x=0;S.tn=[[0,0,0,${d},1]];S.tr=[['D',${d}]];S.depth=S.max=${d};S.cash=48500000;tab=0;view();go('D')`;
const lab=`GEO.ens().lab.lv=3;GEO.ens().sz.lv=3;SMAP.st().own=1;SMAP.st().on=1;for(const p of[[-700,1200],[650,1500],[-650,2350],[700,2700],[-100,3300],[0,1700]])GEO.ens().sz.sens.push(p);SMAP.scan();`;
/* a kisfilm pillanatai: [film (0: bevezető, 1: záró), kezdés mp, hossz ütésben, sebesség] */
const film=L=>`hideMM();window.__r=0;FSTG.load().then(()=>{if(window.BK3)for(let i=0;i<9&&!BK3.warm();i++);const c=document.createElement('canvas');c.style.cssText='position:fixed;inset:0;width:100%;height:100%;z-index:2147483000;background:#000';document.body.appendChild(c);
 const Z=[0,0,0],P=[Object.assign({},FILM,{BAR:Z,DUR:FILM.DUR+6,SC:FILM.SC.slice(0,-1).concat(FILM.DUR+6)}),Object.assign({},FILM.FIN,{BAR:Z})],C=${JSON.stringify(L.map(c=>[c[0],c[1],c[2]*B,c[3]||1]))};let last=-1;
 window.__film=t=>{let i=0;while(i<C.length-1&&t>=C[i][2]-1e-6){t-=C[i][2];i++}const q=C[i];INTRO.P=P[q[0]];if(i!==last){last=i;INTRO.k=-1;for(let k=12;k>0;k--)INTRO.paint(c,Math.max(0,q[1]+(q[0]?0:FILM.SHIFT)-k/30))}INTRO.paint(c,q[1]+(q[0]?0:FILM.SHIFT)+t*q[3])};window.__r=1})`;
// egy átvezető jelenet (data/scenes.js) a párbeszéd felirata nélkül: a LIST sorszáma, kezdés mp, sebesség
const ep=(i,t0,k)=>`hideMM();window.__r=0;(async()=>{SCENES.WAIT_MS=1e9;EPI.off=false;S.ep={m:255};EPI.view(${i});for(let k=0;k<600&&!EPI.run;k++)await new Promise(o=>setTimeout(o,25));EPI.run=false;document.head.insertAdjacentHTML('beforeend','<style>#epSkip,#epOv>:not(canvas){display:none!important}</style>');
 window.__film=t=>EPI.paint(EPI.cv,${t0}+t*${k||1});window.__film(0);window.__r=1})()`;
// lopakodás Gro'Mor mellett a szkenneren: három darab hiányzik; robot vezet, a mag (első szám) olyan menetet ad, amelyben közel úszik, de nem ér a géphez
const grm=`hideMM();go('idle');S.ep={m:255};S.sty=Array.from({length:99},(_,i)=>i+1);`;
const steal=`S.gr={n:0,k:0,a:1};GMO.off=false;GMO.dir=1;GMO.st0='D';GMO.start();GMO.sim=STLC.make(7958595,10,7);GMO._g=7;GMO.sim.mode=2;const _f=GSCAN.frame;GSCAN.frame=(s,...a)=>{const e=Math.atan2(s.sx-s.x,Math.max(4,s.sy-s.y))-s.h;s.steer=Math.abs(e)<.05?0:Math.sign(e);return _f(s,...a)};GSC.go()`;
// az ásványtár 24 ásványa a játék képeivel; sorban jelennek meg
const mins=l=>`hideMM();(()=>{const d=document.createElement('div');d.style.cssText='position:fixed;inset:0;z-index:2147482000;background:radial-gradient(circle at 50% 42%,#4a3520,#120c07);display:grid;grid-template-columns:repeat(4,1fr);grid-auto-rows:1fr;gap:6px;padding:14px 12px 104px';
 const B=ORESDATA.ORES.map(o=>{const b=document.createElement('div');b.style.cssText='display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;text-align:center;font:600 13px/1.1 "IBM Plex Sans",sans-serif;color:#ffe3a6;background:#1c140cd0;border:1px solid #7a5427;border-radius:8px;opacity:0;overflow:hidden';b.innerHTML=ORB.icon(o[1],74);b.append(${l==='hu'?'o[1]':'o[2]'});d.append(b);return b});
 document.body.append(d);window.__film=t=>B.forEach((b,i)=>{const q=Math.max(0,Math.min(1,(t-.05-i*.04)/.16));b.style.opacity=q;b.style.transform='scale('+(.6+.4*q*(2-q))+')'})})()`;
/* jelenet: id, js: indító kód, w: bejáratás mp, n: hossz ütésben, x: áttűnés az előző képből mp (0: vágás), f: hányszoros játéksebesség,
   mid: [[a jelenet hányadánál, kód]…], cap: [hu, en], logo: becsapódó logó; end: zárófelirat a logóval, at mp-től, co: 'i'|'o'|'' a felirat csak be- / csak kiúszik / marad, cam: [nagyítás, x, y] elejétől a végéig, lang: más nyelv, wide: fekvő kép laptopkeretben, s: hangok [ütés, név, hossz mp] */
const SC=l=>[
 {id:'fold',js:film([[0,31.2,4]]),w:.3,n:4,cam:[1.05,.5,.5,1.2,.5,.5],s:[[0,'hum',2.4]]},
 {id:'kabin',js:ep(0,2.2),w:.3,n:4,cap:['Max és Lina elindul a mélybe','Max and Lina head into the deep'],cam:[1,.5,.4,1.08,.5,.35],s:[[0,'hit']]},
 {id:'inditas',js:film([[0,60.6,4]]),w:.3,n:4,cam:[1,.5,.5,1.12,.6,.7],s:[[2.5,'clank']]},
 {id:'logo',js:film([[0,63.7,4]]),w:.3,n:4,logo:1,cam:[1.12,.5,.6,1,.5,.5],s:[[0,'boom',.8],[0,'grind',1.8]]},
 {id:'lift',js:`hideMM();S.depth=0;S.x=0;S.tn=[[0,0,0,0]];S.tr=[];S.cg={};S.fuel=tank();tab=0;view();go('D')`,w:2.2,n:4,f:2.8,cap:['Billenj a mélybe a LIFT-ből','Tilt into the deep from the LIFT'],cam:[1,0,0,1.1,.3,.02],s:[[0,'steam',1.6],[3.2,'hit']]},
 ...[[12262,4],[300e3,7],[3500e3,9],[5600e3,9]].map(([d,n],i,A)=>({id:'mely'+i,js:at(d,n),w:1.6,n:2,mid:[[0,`S.cash=48500000`]],cap:['Valódi mélység, hő és nyomás','Real depth, heat and pressure'],co:i?i===A.length-1?'o':'-':'i',cam:[1,0,0,1.05,0,0],s:[[0,'hit'],[0,'grind',1.1]]})),
 {id:'fordulo',js:`hideMM();go('idle');${mach(7)}S.tn=[[0,0,0,27934,1],[0,27934,60,27934,1]];S.tr=[['D',27934],['R',60]];S.x=60;S.depth=S.max=27934;S.ahd='R';S.cash=48500000;tab=0;view();go('R')`,w:1.2,n:4,f:8,mid:[[.02,`S.cash=48500000;go('D')`],[.45,`go('L')`]],cap:['Fordulj a föld alatt is','Steer and turn underground'],cam:[1,0,0,1.06,0,0],s:[[0,'grind',3]]},
 {id:'terkep',js:`${at(2500,5)};${lab}S.x=40;S.tn=[[0,0,0,2380,1],[0,2380,90,2380,1],[90,2380,90,2440,1],[90,2440,40,2440,1],[40,2440,40,2500,1]];S.tr=[['D',2380],['R',90],['D',60],['L',50],['D',60]];SCI.go(1)`,w:2.5,n:4,f:2.5,mid:[[.08,`S.cash=48500000;LAB.take()`],[.3,`SMAP.open();SMAP.zoom(1.5);document.querySelector('#sciMap .smF').style.display='none'`]],cap:['Kutasd fel a mélyet','Survey the deep'],cam:[1,0,0,1.05,0,0],s:[[2.2,'ping']]},
 {id:'asvany',js:mins(l),w:.3,n:4,cap:['24 valódi ásvány','24 real minerals'],cam:[1.04,.5,.4,1,.5,.5],s:[[0,'gems']]},
 {id:'olaj',js:`hideMM();go('idle');${mach(5)}S.depth=0;S.x=52.5;S.tn=[[0,0,0,0]];S.tr=[['R',52.5]];S.cash=48500000;RIG.st();Object.assign(S.rg,{d:1840,od:1840,oil:1,lg:0,p:'s'.repeat(154),lv:5});tab=0;view();document.head.insertAdjacentHTML('beforeend','<style>#bldGo{display:none!important}</style>')`,w:1.5,n:4,cap:['Találj olajat az SG-3-mal','Strike oil with the SG-3'],cam:[1,.6,0,1.16,.7,.04],s:[[0,'gush',3]]},
 // v8.11: az új Depó: a tartály kiemelkedik, kibillen és ürít
 {id:'depo',js:`hideMM();${rich}${mach(6)}delete window.__keep;S.fuel=tank();S.cg={'Vasérc':cap()*.5,'Kavics':cap()*.3};S.set.da=1;tab=3;view();DLF.arr=1`,w:3,n:8,f:2.6,mid:[[0,`DLF.press('lift')`]],cap:['Emeld ki és ürítsd a tartályt','Lift and empty the tank'],cam:[1,.5,.5,1.1,.5,.6],s:[[0,'clank'],[.5,'steam',1.4],[2.6,'clank'],[4,'grind',1.6]]},
 // v8.11: a teljes gép a rajzából áll össze, majd szintről szintre épül (a szintek anyagképe előre betöltődik)
 {id:'muhely',js:`hideMM();${rich}S.cash=9e14;window.__lv=n=>{for(const k in S.u)S.u[k]=Math.min(n,U[k]?U[k][1].length-1:4);S.hf=S.u.f;view()};BP.sub='g';BP.all=true;tab=1;(async()=>{for(const l of[1,3,5,7,8,9,0]){__lv(l);for(let i=0;i<8;i++){await new Promise(o=>setTimeout(o,130));BPM.tick()}}})()`,w:.6,n:8,f:1.45,mid:[[0,`BPM.start();view()`],...[1,3,5,7,8,9].map((l,i)=>[(2+i)/8,`__lv(${l})`])],cap:['Fejleszd a gépedet','Upgrade your machine'],cam:[1.02,.5,.12,1.3,.5,.2],s:[[0,'whoosh',.7],...[2,3,4,5,6,7].map(b=>[b,'clank'])]},
 // v8.10: széles elrendezés, laptopkeretben: az egész telep, elinduló vonattal
 {id:'laptop',wide:1,js:`hideMM();${rich}${mach(6)}delete window.__keep;S.fuel=tank();S.cg={};tab=3;view();DLF.arr=1;DLF.load=true`,w:20,n:4,f:2.4,mid:[[0,`DLF.press('ship')`]],cap:['Laptopon is, teljes képernyőn','On your laptop too, full screen'],cam:[1,.5,.4,1.07,.5,.4],s:[[0,'whistle'],[.6,'chug',1.5]]},
 {id:'robbanas',js:`${at(900,5)};delete window.__keep;S.fuel=290`,w:2.5,n:8,f:2.15,mid:[[.02,`DMG.explode(CDN.TX.why,NUK.info())`]],cap:['Vigyázz: a gép felrobbanhat','Careful: the machine can blow up'],cam:[1,0,0,1.1,.2,.1],s:[[0,'rumble',1.4],[4,'boom',1.6]]},
 {id:'gromor',js:grm+at(5150e3,9)+`;S.ep={m:255};go('idle')`,w:.3,n:16,f:1.6,mid:[[0,steal]],cap:["Lopakodj el Gro'Mor mellett!","Sneak past Gro'Mor!"],cam:[1,.5,.4,1.03,.5,.45],s:[[0,'rumble',2],[2,'hit'],[10,'rumble',2]]},
 {id:'kozep',js:`${at(5600e3,9)}`,w:1.6,mid:[[0,`FLIP.start(true);FLIP.t0-=1100`]],n:8,x:.2,f:2.3,cap:['A Föld közepén nincs súlyod','At the centre of the Earth you weigh nothing'],cam:[1,.5,.5,1.08,.5,.5],s:[[0,'hum',4.8]]},
 ...['es','ar','ru','ja','hi','de','zh','uk'].map((k,i,A)=>({id:'ny_'+k,js:`showMM()`,w:1.6,n:1,lang:k,cap:['12 nyelven','In 12 languages'],co:i?i===A.length-1?'o':'-':'i',cam:[1,.5,.4,1.05,.5,.4],s:[[0,'hit']]})),
 {id:'szem',js:film([[0,88.6,8,1.25]]),w:.3,n:8,x:.3,cam:[1,.5,.5,1,.5,.5],s:[[0,'whoosh',.8]]},
 {id:'vege',js:film([[0,93.6,22]]),w:.3,n:22,cam:[1,.5,.5,1,.5,.5],end:['Próbáld ki ingyen · 12 nyelven','Try it for free · 12 languages'],at:6.72,s:[]}];
module.exports={B,SC};
