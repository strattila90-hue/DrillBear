'use strict';
/* v8.33: homok a teljes pályán (dombon is), elérhető bezáró gombok, kezelhető Tesztüzem, új ürítési hang a Depóban. */
module.exports=({group,t,eq,near,ok,boot})=>{
const fs=require('fs'),path=require('path'),rd=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
group('Z833) v8.33: homokos pálya végig, bezáró gombok, Tesztüzem, a Depó ürítésének hangja');

t('lejtő: sík talajon nincs nyírás, emelkedőn a talajvonalat követi; meredek domb felé fordulva jelzi, ha nem rajzolható',()=>{const g=boot(),C=g.sb.YRDC,H=g.sb.YARDDATA.H,o=new Float64Array(5);
 ok(C.slope(o,0,0,6,0,0,0,200,300,10));near(o[0],0,1e-12);near(o[2],1,1e-12);near(o[4],300,1e-9);
 ok(C.slope(o,0,0,6,0,1.2,0,200,300,10));near(o[0],-.2,1e-9);near(o[4],300,1e-9);ok(C.slope(o,6,0,6,0,1.2,0,200,300,10));near(o[4],300-12,1e-6,'a szelet végén 1,2 m-rel magasabban');near(o[3],260,1e-9);
 eq(C.slope(o,0,0,6,H*2,H*2,0,200,300,10),false)});
t('lejtő: 0 hosszú szelet, NaN, ∞ bemenet – véges kimenet',()=>{const g=boot(),C=g.sb.YRDC,o=new Float64Array(5);for(const a of[[0,0,0,0,0,0,0,0,0],[0,0,6,NaN,Infinity,0,200,300,10],[5,5,5,3,-3,0,200,300,10]]){C.slope(o,...a);for(let i=0;i<5;i++)ok(Number.isFinite(o[i]),a+' ['+i+']')}});
t('a vulkántábla becsukható: a gomb 44×44-es, mellé koppintva nem zár, a következő odaérkezéskor újra megjelenik',()=>{const g=boot(),V=g.sb.VOL,s={name:'x',type:'y',x:0};V.near=s;V.XB={x:100,y:50,s:44};ok(!V.tap(99,60));ok(!V.tap(NaN,60));ok(!V.shut);ok(V.tap(122,72));eq(V.shut,s);eq(V.XB,null);ok(!V.tap(122,72),'zárva nincs gomb');
 const src=rd('js/volcano.js');ok(/s:44/.test(src)&&/VOL\.shut!==VOL\.near/.test(src));ok(!/\{i:close\} '\)\+'páncél/.test(src),'a feltétel jele nem hasonlít a bezáró gombra')});
t('bezáró gombok: minden osztály a közös, 44 képpontos szabályt kapja, a hosszú kártyák fejléce a helyén marad',()=>{const c=rd('ui/components/closebtn.css');for(const k of['.m3x','.srx','.bbX','.aX','.kncX','.upX','.shX','.xb'])ok(c.split('{')[0].includes(k)||c.includes(k+','),k);ok(/width:44px!important;height:44px!important/.test(c));ok(/#srfCard\.shop\{top:calc/.test(c));ok(/position:sticky/.test(c));
 for(const f of['js/relics.js','js/diag.js','js/dlog.js','ui/screens/gromor.js'])ok(/compact xb"/.test(rd(f)),f+': van X gomb');for(const f of['ui/components/closebtn.css','ui/screens/testmode.css']){ok(rd('index.html').includes(f),f);ok(rd('sw.js').includes("'"+f+"'"),f)}});
t('Tesztüzem: a kinézet saját fájlban, a felső sávban csak a jelvény, a Kilépés és a Menü marad; kilépésig él az osztály',()=>{const c=rd('ui/screens/testmode.css'),j=rd('js/testmode.js');ok(/html\.tston #top \.brand,html\.tston #top #sbxB,html\.tston #top #hd/.test(c));ok(!/createElement\('style'\)/.test(j));ok(/toggle\('tston',TST\.on\)/.test(j));ok(/#tstH\{[^}]*height:44px/.test(c))});
t('a Depó ürítése: a kőzuhogás mintájában nincs szinusz, a szivattyú hangmagassága állandó, a nyomás leeresztése nem csúszik',()=>{const s=rd('audio/depotinst.js'),cut=(a,b)=>{const i=s.indexOf(a);ok(i>0,a);return s.slice(i,s.indexOf(b,i))};
 ok(!/Math\.sin/.test(cut('function*(d,n,R){let s=9173','// legfeljebb ms')));const h=cut(' hydr(c,o,t){','\n // tolató');ok(!/sawtooth|u\.frequency|z\.frequency/.test(h));ok(!/swell/.test(cut(' relief(c,o,t,v){','\n')));ok(!/\brb\(/.test(cut(' rock(c,o,t){','\n')+cut(' door(c,o,t,v){','\n')))});
};
