'use strict';
/* v7.91 – laptopon nagy depó-jelenet: fekvő, széles kijelzőn a jelenet a teljes szélességet és a maradék magasságot kapja, a gombok egy
   sorban alatta; a vászon nem kap CSS-nagyítást; magas vásznon a telek teljes egészében befér (ZOOM_WIDE_BIG) */
const fs=require('fs'),path=require('path'),ROOT=path.join(__dirname,'..'),rd=f=>fs.readFileSync(path.join(ROOT,f),'utf8');
module.exports=({group,t,eq,near,ok,boot})=>{
group('v7.91) depó laptopon');
t('v7.91 fekvő kijelzőn rácsos elrendezés: a jelenet felül teljes szélességben, a vásznat nem nagyítja a --uis, a gombsor igen',()=>{
 const c=rd('ui/screens/depot.css'),i=c.indexOf('@media (min-width:900px) and (min-aspect-ratio:4/3)');ok(i>0,'a fekvő szabály megvan');const m=c.slice(i);
 ok(/grid-template-areas:"sc sc sc" "tk up dl" "tk up bar"/.test(m),'a jelenet a teljes első sor');
 ok(/html\.dsk #v\.dp1>\.dpW,#v\.dp1>\.dpW\{zoom:1;max-width:none/.test(m),'a jelenet nincs nagyítva és nincs 1100 px-es korlát');
 ok(/html\.dsk \.dpW>\.dtx,html\.dsk \.dpW>\.upS,html\.dsk \.dpW>\.dpDl,html\.dsk \.dpW>\.dpBar\{zoom:var\(--uis,1\)\}/.test(m),'a gombsor nagyítva');
 // a régi oszlopos (telefonos) szabály változatlan
 ok(/\.dpW\{flex:1;min-height:0;display:flex;flex-direction:column/.test(c.slice(0,i)))});
t('v7.91 a telek illesztése: alacsony vásznon ZOOM_WIDE, magason ZOOM_WIDE_BIG, köztük egyenletes; hibás magasságnál a régi érték',()=>{
 const g=boot(),w=g.sb,D=w.THEMEDATA.HDEP,f=w.HDEP.zoomWide;ok(typeof f==='function');ok(D.ZOOM_WIDE_BIG>=1&&D.ZOOM_WIDE_BIG<D.ZOOM_WIDE);
 eq(f(D,0),D.ZOOM_WIDE);eq(f(D,D.BIG_H[0]),D.ZOOM_WIDE);eq(f(D,D.BIG_H[1]),D.ZOOM_WIDE_BIG);eq(f(D,1e6),D.ZOOM_WIDE_BIG);
 near(f(D,(D.BIG_H[0]+D.BIG_H[1])/2),(D.ZOOM_WIDE+D.ZOOM_WIDE_BIG)/2,1e-9);
 for(const h of[NaN,Infinity,-Infinity,undefined,-5]){const v=f(D,h);ok(Number.isFinite(v)&&v>=D.ZOOM_WIDE_BIG&&v<=D.ZOOM_WIDE,String(h))}
 eq(f({ZOOM_WIDE:1.45},500),1.45,'régi adat (nincs BIG) -> változatlan')});
t('v7.91 a depóvászon puffere a CSS-nagyítást is követi (nem mosódik el), és nem kér képkockánként új méretet',()=>{
 const s=rd('js/hd2ddepot.js');ok(/if\(HD\.zW!==w\|\|\+\+HD\.zN>120\)\{[^}]*getBoundingClientRect/.test(s));ok(/d\*=HD\.zk;/.test(s))});
};
