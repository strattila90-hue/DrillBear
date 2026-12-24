'use strict';
/* A gép végzetes sérülésének fizikája (CLAUDE.md 4.3): összeroppanás (core/physics/implode.js) és nukleáris jellegű robbanás
   (core/physics/blast.js). Normál eset, 0-ás / hibás bemenet, szélsőérték; a robbanás képletei valós mérésekhez kötve. */
module.exports=({group,t,eq,near,ok,boot})=>{
const sb=()=>boot().sb,fin=o=>{for(const k in o)if(typeof o[k]==='number'&&!Number.isFinite(o[k]))throw new Error(k+' nem véges: '+o[k])};
const rel=(a,b,e,m)=>near(a/b,1,e,m),BAD=[0,-1,NaN,Infinity,-Infinity,undefined];
group('Z150) Végzetes sérülés: összeroppanás és robbanás (SI)');
t('teherbírás: ép pajzs a névleges határ felett is tart; a sérült és a túlhevült gyengébb; 0% semmit sem bír',()=>{const I=sb().IMPL,P=15e6,c=(h,q)=>I.capacity(P,h,q);
 ok(c(1,.5)>P*1.5,'ép');ok(c(.5,.5)<c(1,.5));ok(c(.2,.5)<P,'20%-os pajzs a névleges határon enged');ok(c(1,1.6)<c(1,1),'hő');eq(c(1,.2),c(1,1));eq(c(0,.5),0)});
t('teherbírás: hibás bemenetre véges és nem negatív',()=>{const I=sb().IMPL;for(const a of BAD)for(const v of[I.capacity(a,1,.5),I.capacity(15e6,a,.5),I.capacity(15e6,1,a)])ok(Number.isFinite(v)&&v>=0,String(a))});
t('összeroppanás 15 MPa-on: néhányszor tíz ms, a sugár monoton csökken, az energia P·ΔV',()=>{const X=sb(),I=X.IMPL,K=X.WRECK,o={},b=new Float32Array(K.IMP_N);I.solve(o,b,15e6,2500);fin(o);
 eq(o.ok,true);ok(o.closeS>.015&&o.closeS<.04,'idő '+o.closeS);eq(b[0],1);for(let i=1;i<b.length;i++)ok(b[i]<=b[i-1]);near(b[b.length-1],o.rEnd,1e-6);
 rel(o.energyJ,15e6*Math.PI*K.HULL_R_M**2*K.HULL_L_M*(1-o.rEnd**2),1e-9);rel(o.frontMps,Math.sqrt(15e6/2500),1e-12);ok(o.gasC>100)});
t('nagyobb nyomáson gyorsabb; légköri nyomáson nincs összeroppanás',()=>{const X=sb(),I=X.IMPL,b=new Float32Array(X.WRECK.IMP_N),f=P=>{const o={};I.solve(o,b,P,2500);return o};ok(f(150e6).closeS<f(15e6).closeS/2);const z=f(101325);eq(z.ok,false);eq(z.energyJ,0);eq(b[b.length-1],1)});
t('a behorpadás a kiindulóponttól terjed: a távoli keresztmetszet később indul',()=>{const X=sb(),I=X.IMPL,o={},b=new Float32Array(X.WRECK.IMP_N);I.solve(o,b,15e6,2500);const s=5/o.frontMps;
 eq(I.lam(o,b,0,0),1);eq(I.lam(o,b,s*.99,5),1);ok(I.lam(o,b,s+o.closeS/2,5)<1);near(I.lam(o,b,s+o.closeS*2,-5),o.rEnd,1e-6);eq(I.lam(o,b,NaN,5),1)});
t('összeroppanás szélsőérték: a Föld közepe (364 GPa) és hibás bemenet véges',()=>{const X=sb(),I=X.IMPL,b=new Float32Array(X.WRECK.IMP_N),o={};I.solve(o,b,364e9,12900);fin(o);eq(o.ok,true);ok(o.closeS>0);
 for(const a of BAD){I.solve(o,b,a,2500);fin(o);I.solve(o,b,15e6,a);fin(o);ok(b.every(v=>Number.isFinite(v)&&v>0&&v<=1))}});
t('tűzgömb: a Trinity-felvétel (21 kt, 25 ms) mért 140 m-es sugara 10%-on belül',()=>{rel(sb().BLAST.fireball(21,.025),140,.1)});
t('tűzgömb: monoton nő, a végső méret alatt marad',()=>{const X=sb();let p=0;for(let s=0;s<3;s+=.01){const r=X.BLAST.fireball(1,s);ok(r>=p);p=r}ok(p<=X.WRECK.FB_MAX_M&&p>X.WRECK.FB_MAX_M*.95)});
t('kettős villanás: első csúcs, elhalványulás, fényesebb és hosszabb második csúcs, majd kihunyás',()=>{const B=sb().BLAST,o={};B.pulse(o,1);ok(o.minS<o.maxS);const l=s=>B.light(1,s);ok(l(1e-5)>.9);ok(l(o.minS)<.3);near(l(o.maxS),1,.02);ok(l(o.maxS*10)<.05);for(let s=0;s<2;s+=.001)ok(l(s)>=0&&l(s)<=1)});
t('túlnyomás (Brode): az ismert ágakat adja, a távolsággal szigorúan csökken',()=>{const B=sb().BLAST;/* W=1 kg: Z=R */rel(B.over(1,1),(.975+1.455+5.85-.019)*1e5,1e-9);rel(B.over(1,.4),(6.7/.064+1)*1e5,1e-9);rel(B.over(8,2),B.over(1,1),1e-9,'köbgyökös léptékezés');
 let p=Infinity;for(let r=.05;r<500;r*=1.02){const q=B.over(1,r);ok(q>0&&q<p,'R='+r);p=q}});
t('földalatti üreg: Rainier (1,7 kt, 274 m tufa) és Hardhat (5 kt, 286 m gránit) mért ~19 m-es sugara 30%-on belül',()=>{const B=sb().BLAST,o={};B.under(o,1.7,1900,274);rel(o.cavM,19,.3);B.under(o,5,2670,286);rel(o.cavM,19.2,.05)});
t('földalatti robbanás: mélyebben kisebb üreg; sekélyen feltör, mélyen bent marad; magnitúdó 1 kt ≈ 4,45',()=>{const B=sb().BLAST,a={},b={};B.under(a,1,2500,60);B.under(b,1,2500,600);ok(b.cavM<a.cavM);ok(a.vent>0);eq(b.vent,0);near(b.mb,4.45,1e-9);ok(b.crackM>b.cavM);
 eq(B.cavity(b,0),0);ok(B.cavity(b,b.growS/2)<b.cavM);near(B.cavity(b,b.growS*2),b.cavM,1e-9)});
t('robbanás: hibás bemenet és a legnagyobb mélység véges',()=>{const B=sb().BLAST,o={};B.under(o,20,12900,6371e3);fin(o);ok(o.cavM>0);
 for(const a of BAD){for(const v of[B.over(a,10),B.over(10,a),B.fireball(a,1),B.fireball(1,a),B.light(a,.1),B.light(1,a)])ok(Number.isFinite(v)&&v>=0,String(a));B.under(o,a,2500,100);fin(o);B.under(o,1,a,100);fin(o);B.under(o,1,2500,a);fin(o);ok(Number.isFinite(B.cavity(o,a)))}});
t('hatóerő: szintenként nő, a határokon kívül is érvényes',()=>{const X=sb(),B=X.BLAST;for(let i=1;i<10;i++)ok(B.yieldKt(i)>B.yieldKt(i-1));eq(B.yieldKt(-3),B.yieldKt(0));eq(B.yieldKt(99),B.yieldKt(9));eq(B.yieldKt(NaN),B.yieldKt(0))});
t('az új fájlok az index.html és az sw.js listájában is benne vannak',()=>{const fs=require('fs'),p=require('path'),R=f=>fs.readFileSync(p.join(__dirname,'..',f),'utf8'),h=R('index.html'),s=R('sw.js');for(const f of['data/wreck.js','core/physics/implode.js','core/physics/blast.js']){ok(h.includes('src="'+f+'"'),f);ok(s.includes("'"+f+"'"),f)}});
};
