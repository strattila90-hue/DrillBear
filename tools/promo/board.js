/* A promóvideó vágókönyve (tools/promovideo.js). Minden vágás ütemre esik (100 BPM, 1 ütés = 0,6 mp).
   Történet: egy kéz megrajzolja a Verne regényét olvasó férfit, a rajz életre kel -> a képzelete képei -> beindul a gép -> a játék, egyre mélyebben ->
   a Föld közepén kinyílik egy szem -> a szem és a sárkány a könyv lapjára van rajzolva -> a főmenü szeme -> az is ceruzarajzzá változik.
   A regényre csak kép utal, a film képein nincs felirat. draw: a jelenetet a tools/promo/draw.py készíti (élethű rajzoló kéz). */
'use strict';
const B=.6;
// a gép minden mélységben ép és tele van; a képen nem fogy semmi
const rich=`go('idle');S.depth=0;S.x=0;S.tn=[[0,0,0,0]];S.tr=[];S.cash=48500000;S.bd={s:5,b:4,v:4,m:4};S.cg={};S.tw=null;S.dp={'Vasérc':90000,'Kavics':60000};S.dq={'Vasérc':1,'Kavics':1};`;
const mach=n=>`for(const k in S.u)S.u[k]=Math.min(${n},U[k]?U[k][1].length-1:4);S.hf=S.u.f;S.set.grid=1;S.set.auto=0;S.en=1;ENG.inited=true;ENG.rpm=1;ENG.hyd=1;ENG.phase='run';S.hp=100;window.__keep=()=>{S.fuel=tank();S.hp=100;S.cg={};S.hw=0};`;
const at=(d,n)=>`hideMM();go('idle');${mach(n)}S.x=0;S.tn=[[0,0,0,${d},1]];S.tr=[['D',${d}]];S.depth=S.max=${d};S.cash=48500000;tab=0;view();go('D')`;
const lab=`GEO.ens().lab.lv=3;GEO.ens().sz.lv=3;SMAP.st().own=1;SMAP.st().on=1;for(const p of[[-700,1200],[650,1500],[-650,2350],[700,2700],[-100,3300],[0,1700]])GEO.ens().sz.sens.push(p);SMAP.scan();`;
/* a kisfilm pillanatai: [film (0: bevezető, 1: záró), kezdés mp, hossz ütésben, sebesség] */
const film=L=>`hideMM();window.__r=0;FSTG.load().then(()=>{if(window.BK3)for(let i=0;i<9&&!BK3.warm();i++);const c=document.createElement('canvas');c.style.cssText='position:fixed;inset:0;width:100%;height:100%;z-index:2147483000;background:#000';document.body.appendChild(c);
 const Z=[0,0,0],P=[Object.assign({},FILM,{BAR:Z}),Object.assign({},FILM.FIN,{BAR:Z})],C=${JSON.stringify(L.map(c=>[c[0],c[1],c[2]*B,c[3]||1]))};let last=-1;
 window.__film=t=>{let i=0;while(i<C.length-1&&t>=C[i][2]-1e-6){t-=C[i][2];i++}const q=C[i];INTRO.P=P[q[0]];if(i!==last){last=i;INTRO.k=-1;for(let k=12;k>0;k--)INTRO.paint(c,Math.max(0,q[1]+(q[0]?0:FILM.SHIFT)-k/30))}INTRO.paint(c,q[1]+(q[0]?0:FILM.SHIFT)+t*q[3])};window.__r=1})`;
// az ásványtár 24 ásványa a játék képeivel; sorban jelennek meg
const mins=l=>`hideMM();(()=>{const d=document.createElement('div');d.style.cssText='position:fixed;inset:0;z-index:2147482000;background:radial-gradient(circle at 50% 42%,#4a3520,#120c07);display:grid;grid-template-columns:repeat(4,1fr);grid-auto-rows:1fr;gap:6px;padding:14px 12px 104px';
 const B=ORESDATA.ORES.map(o=>{const b=document.createElement('div');b.style.cssText='display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;text-align:center;font:600 13px/1.1 "IBM Plex Sans",sans-serif;color:#ffe3a6;background:#1c140cd0;border:1px solid #7a5427;border-radius:8px;opacity:0;overflow:hidden';b.innerHTML=ORB.icon(o[1],74);b.append(${l==='hu'?'o[1]':'o[2]'});d.append(b);return b});
 document.body.append(d);window.__film=t=>B.forEach((b,i)=>{const q=Math.max(0,Math.min(1,(t-.1-i*.06)/.2));b.style.opacity=q;b.style.transform='scale('+(.6+.4*q*(2-q))+')'})})()`;
// a főmenü képe gombok nélkül: a záróképhez
const eye=`showMM();document.head.insertAdjacentHTML('beforeend','<style>#mm *{visibility:hidden!important}#mm canvas,#mm .m3t,#mm .m3t *{visibility:visible!important}</style>')`;
/* jelenet: id, js: indító kód, w: bejáratás mp, n: hossz ütésben, x: áttűnés az előző képből mp (0: vágás), f: hányszoros játéksebesség,
   mid: [[a jelenet hányadánál, kód]…], cap: [hu, en], co: 'i'|'o'|'' a felirat csak be- / csak kiúszik / marad, cam: [nagyítás, x, y] elejétől a végéig, lang: más nyelv, s: hangok [ütés, név, hossz mp] */
const SC=l=>[
 {id:'nyito',draw:'be',n:11,s:[[1.4,'pencil',5]]},
 {id:'regeny',js:film([[0,3,3],[0,6,4,1.45],[0,10.2,2],[0,13.2,2],[0,17.4,3],[0,62.7,2]]),w:.3,n:16,cam:[1,.5,.5,1,.5,.5],s:[[3,'whoosh',.6],[7,'whoosh',.7],[11,'rumble',1.8],[15.2,'hit']]},
 {id:'lift',js:`hideMM();S.depth=0;S.x=0;S.tn=[[0,0,0,0]];S.tr=[];S.cg={};S.fuel=tank();tab=0;view();go('D')`,w:2.2,n:5,f:2,cap:['Billenj a mélybe a LIFT-ből','Tilt into the deep from the LIFT'],cam:[1,0,0,1.1,.3,.02],s:[[0,'steam',1.6],[3.4,'hit']]},
 {id:'zuhanas',js:film([[0,67.3,6]]),w:.3,n:6,cam:[1,.5,.5,1.05,.5,.6],s:[[0,'boom',.8],[0,'grind',3.6]]},
 ...[[12262,4],[300e3,7],[1500e3,9],[3500e3,9],[5600e3,9]].map(([d,n],i,A)=>({id:'mely'+i,js:at(d,n),w:1.6,n:2,mid:[[0,`S.cash=48500000`]],cap:['Valódi mélység, hő és nyomás','Real depth, heat and pressure'],co:i?i===A.length-1?'o':'-':'i',cam:[1,0,0,1.05,0,0],s:[[0,'hit'],[0,'grind',1.1]]})),
 {id:'fordulo',js:`hideMM();go('idle');${mach(7)}S.tn=[[0,0,0,27934,1],[0,27934,60,27934,1]];S.tr=[['D',27934],['R',60]];S.x=60;S.depth=S.max=27934;S.ahd='R';S.cash=48500000;tab=0;view();go('R')`,w:1.2,n:5,f:6,mid:[[.02,`S.cash=48500000;go('D')`],[.45,`go('L')`]],cap:['Fordulj a föld alatt is','Steer and turn underground'],cam:[1,0,0,1.06,0,0],s:[[0,'grind',3]]},
 {id:'terkep',js:`${at(2500,5)};${lab}S.x=40;S.tn=[[0,0,0,2380,1],[0,2380,90,2380,1],[90,2380,90,2440,1],[90,2440,40,2440,1],[40,2440,40,2500,1]];S.tr=[['D',2380],['R',90],['D',60],['L',50],['D',60]];SCI.go(1)`,w:2.5,n:5,f:2,mid:[[.08,`S.cash=48500000;LAB.take()`],[.3,`SMAP.open();SMAP.zoom(1.5);document.querySelector('#sciMap .smF').style.display='none'`]],cap:['Kutasd fel a mélyet','Survey the deep'],cam:[1,0,0,1.05,0,0],s:[[2.2,'ping']]},
 {id:'asvany',js:mins(l),w:.3,n:5,cap:['24 valódi ásvány','24 real minerals'],cam:[1.04,.5,.4,1,.5,.5],s:[[0,'gems']]},
 {id:'olaj',js:`hideMM();go('idle');${mach(5)}S.depth=0;S.x=52.5;S.tn=[[0,0,0,0]];S.tr=[['R',52.5]];S.cash=48500000;RIG.st();Object.assign(S.rg,{d:1840,od:1840,oil:1,lg:0,p:'s'.repeat(154),lv:5});tab=0;view();document.head.insertAdjacentHTML('beforeend','<style>#bldGo{display:none!important}</style>')`,w:1.5,n:5,cap:['Találj olajat az SG-3-mal','Strike oil with the SG-3'],cam:[1,.6,0,1.16,.7,.04],s:[[0,'gush',3]]},
 {id:'depo',js:`hideMM();${rich}tab=3;view()`,w:2.4,n:6,f:1.5,mid:[[.08,`DEP.ship()`]],cap:['Add el vonattal a rakományt','Sell your cargo by train'],cam:[1,.5,.36,1.22,.5,.36],s:[[.5,'whistle'],[1.2,'chug',2.8]]},
 {id:'muhely',js:`hideMM();${rich}S.cash=9e12;BP.sub='g';tab=1;view()`,w:2,n:5,mid:['d','h','f','t','d','c'].map((k,i)=>[.1+i*.13,`for(let i=0;i<${2+i};i++)buy('${k}');view()`]),cap:['Fejleszd a gépedet','Upgrade your machine'],cam:[1,.5,0,1.06,.5,.2],s:[[.5,'clank'],[1.15,'clank'],[1.8,'clank'],[2.45,'clank'],[3.1,'clank'],[3.75,'clank']]},
 {id:'robbanas',js:`${at(900,5)};delete window.__keep;S.fuel=290`,w:2.5,n:5,mid:[[.02,`DMG.explode(CDN.TX.why,NUK.info())`]],cap:['Vigyázz: a gép felrobbanhat','Careful: the machine can blow up'],cam:[1,0,0,1.1,.2,.1],s:[[0,'rumble',1.4],[2.45,'boom',1.3]]},
 {id:'kozep',js:`${at(5600e3,9)};FLIP.start(true)`,w:1.1,n:8,x:.3,f:2,cap:['A Föld közepén nincs súlyod','At the centre of the Earth you weigh nothing'],cam:[1,.5,.5,1.08,.5,.5],s:[[0,'hum',4.8]]},
 {id:'szem',js:film([[0,73,3,1],[1,10.6,5,1.05]]),w:.3,n:8,x:.3,cam:[1,.5,.5,1,.5,.5],s:[[.6,'boom',.6],[3,'whoosh',.8]]},
 ...['es','ar','ru','ja','hi'].map((k,i,A)=>({id:'ny_'+k,js:`showMM()`,w:1.6,n:1,lang:k,cap:['12 nyelven','In 12 languages'],co:i?i===A.length-1?'o':'-':'i',cam:[1,.5,.4,1.05,.5,.4],s:[[0,'hit']]})),
 {id:'zaro',js:eye,w:1.8,n:3,x:.3,cam:[1,.5,.5,1,.5,.5],s:[[0,'boom',.7]]},
 {id:'vege',draw:'ki',n:13,end:['Próbáld ki ingyen · 12 nyelven','Try it for free · 12 languages'],s:[[2.2,'pencil',4]]}];
// a zene a film zárójelenetével együtt ér véget
module.exports={B,SC,MUSEND:84.6};
