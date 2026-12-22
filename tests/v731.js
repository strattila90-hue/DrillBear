'use strict';
/* v7.31 (Straszi): a depó csak izometrikus (a régi felülnézet törölve); a rajzhiba naplózva, a Pixi-depó kikapcsol, a C2D-dioráma rajzol tovább. */
module.exports=({group,t,eq,near,ok,boot})=>{
const rd=f=>require('fs').readFileSync(__dirname+'/../'+f,'utf8');
const ex=f=>require('fs').existsSync(__dirname+'/../'+f);
group('Z148) v7.31 – depó: csak izometrikus nézet');
t('felülnézet törölve: nincs js/depottop.js, js/depotmach.js, nincs az index.html és az sw.js listájában, nincs DT és DM',()=>{const g=boot(),h=rd('index.html'),sw=rd('sw.js');
 for(const f of['js/depottop.js','js/depotmach.js']){ok(!ex(f),'fájl: '+f);ok(!h.includes(f),'index: '+f);ok(!sw.includes(f),'sw: '+f)}ok(!g.sb.DT&&!g.sb.DM,'globális');ok(!/DT\.paint/.test(String(g.sb.DG.paint)))});
t('rajzhiba: naplóba kerül, a Pixi-depó kikapcsol, a következő próba a Canvas2D-diorámával megy; nincs felülnézetre váltás',()=>{const g=boot(),sb=g.sb,HD=sb.HDEP,G=sb.GDEP;
 const p0=HD.paint;let n=0;HD.paint=function(){n++;if(n===1)throw new Error('teszt-hiba')};const bad0=G?G.bad:'';if(G)G.bad='';
 const L=sb.DLOG,n0=L?L.n:0;sb.DG.paint(.016);HD.paint=p0;eq(n,2,'egy újrapróba');eq(HD.err,'teszt-hiba');if(G)ok(/^paint: teszt-hiba/.test(G.bad),'Pixi-depó ki: '+G.bad);if(L)ok(L.n>n0,'naplózva');
 if(G)G.bad=bad0;ok(/HD\.paint\(dt\)/.test(String(sb.DG.paint)))});
};
