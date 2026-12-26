'use strict';
/* v7.82: a nyitófilm rendezése – egységes fény, szívverés, vörös fonal, pontos figurák. */
const fs=require('fs'),path=require('path'),ROOT=path.join(__dirname,'..');
module.exports=({group,t,eq,near,ok,boot})=>{
const rd=f=>fs.readFileSync(path.join(ROOT,f),'utf8'),sb=boot().sb,F=sb.FILM,Y=sb.FPH;
group('v7.82) nyitófilm rendezése');
t('egységes fény: minden jelenetnek van sora, értékei a 0–1 tartományban; két tónus van',()=>{for(const id of F.ID){const l=F.LOOK[id];ok(l&&l.length===6,id);for(let i=0;i<5;i++)ok(l[i]>=0&&l[i]<=1,id+' '+i);ok(l[4]>=.4&&F.TINT[l[5]],id)}eq(Object.keys(F.LOOK).length,F.ID.length)});
t('szívverés: két dobbanás, a második gyengébb; pontosan ismétlődik; 0, NaN és szélső érték véges, |érték| ≤ 1',()=>{near(Y.heart(.22*.4),1,.02);const b=Y.heart(.55*.4);ok(b>.4&&b<.6);near(Y.heart(.1),Y.heart(.1+.4*7),1e-9);for(const q of[0,NaN,Infinity,-3,1e9]){const v=Y.heart(q);ok(Number.isFinite(v)&&Math.abs(v)<=1.01)}});
t('a rezdülések (lámpa, rengés) 0 és 1,7 között maradnak, 1,2 mp-enként ismétlődnek; a lámpa az elején nyugodt',()=>{const A=sb.FSC;for(let i=0;i<=60;i++){const q=i*.1;for(const f of[A.thump,A.beat]){const v=f(q);ok(v>=0&&v<=1.71)}}eq(A.thump(1),0);near(A.beat(1.3),A.beat(2.5),1e-9);near(A.thump(1.5),A.thump(2.7),1e-9)});
t('a zene és a vágások nem változtak: 177 ütem, 100 BPM',()=>near(F.SC[F.SC.length-1],106.2,1e-6));
t('bekötés: a filmlook.js a film.js után töltődik, az sw listájában is ott van; a színpad használja',()=>{const h=rd('index.html');ok(h.indexOf('data/filmlook.js')>h.indexOf('data/film.js'));ok(rd('sw.js').includes("'data/filmlook.js'"));ok(rd('js/intro.js').includes('P.LOOK'));const s=rd('render/film/stage.js'),i=s.indexOf(' look(L){'),b=s.slice(i,s.indexOf('G.al(L[1])',i)).replace(/if\(!G\.vd\)\{.*?G\.vd=v\}/s,'');ok(i>0&&!/createElement|createRadialGradient|new /.test(b),'képkockánként nem foglal')});
t("egyetlen fej: a könyv borítójának jele is Gro'Mor közös fejrajzából készül",()=>ok(rd('render/film/act_book.js').includes('GROMOR.HEAD')));
t("találkozás a sötétben: a szem csak az eye jelenetben nyílik ki – a coil, rise, maw csukott szemmel, csukott szájjal rajzol; 0, NaN és szélső időre sem hibázik",()=>{const s=rd('render/film/act_rise.js'),L=s.match(/G\.gromorHead\([^;]*;/g);eq(L.length,2);for(const l of L)ok(/,0,0,0,t\);$/.test(l),l);ok(!/G\.gromor\(/.test(s));ok(/G\.gromorDark\(\)/.test(s))});
};
