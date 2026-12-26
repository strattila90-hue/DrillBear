'use strict';
/* v7.05+: játék közbeni mérőablak a Diagnosztika (a)/(b)/(c) méréséhez (js/diag.js): élő számok, elrejthető (eszköz-szintű),
   a mérés végén „kész” állapot Másolás / Teljes jelentés / Bezár gombbal – a párbeszéd nem ugrik fel játék közben. */
module.exports=({group,t,eq,near,ok,boot})=>{
const fs=require('fs'),rd=f=>fs.readFileSync(__dirname+'/../'+f,'utf8');
group('Z84) Diagnosztika: játék közbeni mérőablak – élő számok, elrejtés, másolás a mérés végén');
const rig=()=>{const g=boot(),sb=g.sb,D=sb.DIAG;let cb=null;sb.requestAnimationFrame=f=>{cb=f;return 1};sb.cancelAnimationFrame=()=>{cb=null};
 const run=(t0,dt,n)=>{let ts=t0;for(let i=0;i<n;i++){const f=cb;cb=null;if(!f)return ts;f(ts);ts+=dt}return ts};return{g,sb,D,run}};
t('mérés közben: fejléc a hátralévő idővel, élő fps / átlag / akadás és a zuhanás / egyéb bontás; HU és EN',()=>{
 const {D,sb,run}=rig();D.wvis=()=>true;ok(D.arm('play'));let p=D.panel('hu');ok(/^\{i:timer\} \(c\) Tartós játék – fúrás nézet – a mérés indul|menj vissza/.test(p.head),p.head);eq(p.done,false);
 let ts=run(0,20,200);eq(D.M.ph,1);sb.FPR.FR[1]=30;sb.FPR.IV[1]=1500;sb.FPR.FR[0]=0;
 p=D.panel('hu');ok(/– mérés \d+\/60 s$/.test(p.head),p.head);ok(/^\{i:timer\} mérés \d+\/60 s$/.test(p.short),p.short);
 ok(p.lines.some(l=>/^Eddig: 50 fps · átlag 20 ms · akadás \(>50 ms\): 0$/.test(l)),p.lines.join('|'));ok(p.lines.some(l=>/^Zuhanás: 20 fps \(30 képkocka\) · Egyéb: –$/.test(l)),p.lines.join('|'));ok(p.lines.some(l=>/zuhanj is/.test(l)));
 const e=D.panel('en');ok(/^\{i:timer\} \(c\) Sustained play \(60 s\)|^\{i:timer\} \(c\) Sustained play – measuring \d+\/60 s$/.test(e.head),e.head);ok(e.lines.some(l=>/^So far: 50 fps · avg 20 ms · hitches/.test(l))&&e.lines.some(l=>/^Falling: 20 fps \(30 frames\) · Other: –$/.test(l)),e.lines.join('|'));
 D.cancel();eq(D.done,null,'a megszakítás nem hagy „kész” ablakot')});
t('a mérés végén „kész”: összegzés (fps, átlag, p95, akadás, zuhanás / egyéb), a teljes jelentés másolható; a gyors mérés nem nyit ablakot',()=>{
 const {D,sb,run}=rig();D.wvis=()=>true;D.arm('play');let ts=run(0,16,200);ts=run(ts,16,4000);eq(D.M.on,false);ok(D.done&&D.done.mode==='play');
 const p=D.panel('hu');eq(p.done,true);ok(/^\{i:check\} \(c\) Tartós játék \(60 mp\) – kész$|^\{i:check\} \(c\) Tartós játék – kész$/.test(p.head),p.head);ok(/^62\.5 fps · átlag 16 ms · p95 16 ms · akadás: 0$/.test(p.lines[0]),p.lines[0]);ok(/bekerül a főmenü jelentésébe/.test(p.lines[p.lines.length-1]));
 eq(D.panel('en').head.replace(/\(c\) Sustained play.*? – /,'X – '),'{i:check} X – done');
 const q=rig();q.D.arm('quick');q.run(0,16,1000);eq(q.D.M.on,false);eq(q.D.done,null,'gyors mérés: nincs mérőablak')});
t('felület: elrejtés eszköz-szinten (du_diagmin), Megszakít / Másolás / Teljes jelentés / Bezár; a mérés indítása után a párbeszéd nem ugrik fel; tartalék másolás régi WebView-ban; nincs képkockánkénti munka',()=>{
 const {D,sb}=rig();eq(D.isMin(),false);D.setMin(true);eq(sb.localStorage.getItem('du_diagmin'),'1');D.min=null;eq(D.isMin(),true);D.setMin(false);eq(D.isMin(),false);
 const s=rd('js/diag.js');for(const k of['min','stop','copy','full','close'])ok(s.includes("'"+k+"'"),k);
 ok(/if\(DIAG\.arm\(k\)\)m\.remove\(\)/.test(s),'nincs felugró párbeszéd a mérés végén');ok(/execCommand\('copy'\)/.test(s)&&/clipboard/.test(s),'tartalék másolás');
 ok(/setInterval\(\(\)=>DIAG\.badge\(\),1000\)/.test(s),'másodpercenként frissül');ok(/RING\[M\.n%C\.CAP\]=dt;M\.n\+\+;M\.sum\+=dt;/.test(s),'élő átlag: futó összeg (szám)');
 for(const w of["L('Elrejt','Hide')","L('Mutat','Show')","L('Megszakít','Cancel')","L('Másolás','Copy')","L('Teljes jelentés','Full report')","L('Bezár','Close')"])ok(s.includes(w),w)});
};
