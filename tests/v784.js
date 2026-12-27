'use strict';
/* v7.84: Max és Lina a zárófilmben – két díjazott, kristály, Gro'Mor nem üldöz */
const fs=require('fs'),path=require('path'),ROOT=path.join(__dirname,'..'),rd=f=>fs.readFileSync(path.join(ROOT,f),'utf8');
module.exports=({group,t,eq,ok,boot})=>{
group('v7.84) Max és Lina a zárófilmben');
const W=boot().sb,FILM=W.FILM,N=FILM.FIN;
t('v7.84 díjátadó: három reflektor – Max, Lina, majd ketten a kristállyal –, mind a teljes fény előtt; mindhez tartozik csillanás',()=>{eq(N.SPOT.length,3);eq(N.MEDAL.length,6);for(let i=1;i<3;i++)ok(N.SPOT[i][0]>N.SPOT[i-1][0]+.5);ok(N.SPOT[2][0]+.4<=N.FULL&&N.FULL<N.CERT);for(let i=0;i<2;i++)ok(Math.abs(N.MEDAL[i*2]-N.SPOT[i][2])<N.SPOT[i][3],'érem a fényben '+i);ok(Math.abs(N.CRY[0]-N.SPOT[2][2])<N.SPOT[2][3],'kristály a fényben')});
t('v7.84 kiszállás: csak ők ketten jönnek ki, és Lina hozza a kristályt',()=>{eq(N.CREW.map(c=>c[0]).join(),'f1,f2');eq(N.CREW.map(c=>c[8]).join(),'0,1');ok(!('LAST' in N))});
t('v7.84 a középponti rövid film is a két arcot tükrözi: csak a kis képlapot tölti be, az oklevelet és a rétet nem',()=>{eq([...FILM.MID.IMG].join(),'fd');eq(FILM.MID.DIR,N.DIR);ok(!FILM.MID.PLATE);ok(/G\._q&&G\._qp===P/.test(rd('render/film/stage.js')))});
t('v7.84 békés Gro\'Mor: a fúrás alatt nincs fej a gép mögött, a szeme a jelenet elején csukódik le',()=>{const s=rd('render/film/act_far.js'),b=s.slice(s.indexOf('const behind='),s.indexOf('const EY='));ok(!b.includes('gromorHead'));ok(s.includes('EY(t)'))});
t('v7.84 hátulnézet: kétszeres felbontású képnél is ugyanakkora az alak',()=>{for(const k of['k1','k2'])eq(N.AT[k][3]/51,2);ok(rd('render/film/act_go.js').includes('q=A[3]/51'))});
};
