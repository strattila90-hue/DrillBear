'use strict';
/* v7.84: Max és Lina a zárófilmben – két díjazott, kristály, Gro'Mor nem üldöz */
const fs=require('fs'),path=require('path'),ROOT=path.join(__dirname,'..'),rd=f=>fs.readFileSync(path.join(ROOT,f),'utf8');
module.exports=({group,t,eq,ok,boot})=>{
group('v7.84) Max és Lina a zárófilmben');
const W=boot().sb,FILM=W.FILM,N=FILM.FIN;
t('v7.84 díjátadó: három reflektor – Max, Lina, majd ketten a kristállyal –, mind a teljes fény előtt; mindhez tartozik csillanás',()=>{eq(N.SPOT.length,3);eq(N.MEDAL.length,6);for(let i=1;i<3;i++)ok(N.SPOT[i][0]>N.SPOT[i-1][0]+.5);ok(N.SPOT[2][0]+.4<=N.FULL&&N.FULL<N.CERT);for(let i=0;i<2;i++)ok(Math.abs(N.MEDAL[i*2]-N.SPOT[i][2])<N.SPOT[i][3],'érem a fényben '+i);ok(Math.abs(N.CRY[0]-N.SPOT[2][2])<N.SPOT[2][3],'kristály a fényben')});
t('v7.84 kiszállás: csak ők ketten jönnek ki, és Lina hozza a kristályt',()=>{eq(N.CREW.map(c=>c[0]).join(),'f1,f2');eq(N.CREW.map(c=>c[8]).join(),'0,1');ok(!('LAST' in N))});
t('v7.84 a nagy szem: a pupillában nincs alak, a rövid film nem tölt be külön képet; a pupilla a szemrésen belül, kerek marad',()=>{ok(!FILM.MID.IMG);const s=rd('render/film/act_fin.js'),b=s.slice(s.indexOf('A.wake='),s.indexOf('const cv='));ok(!/'f1'|'f2'|'k6'/.test(b));ok(b.includes('ph=Math.min(R*.86,B*op*.8)'))});
t('v7.84 a szem a nyitófilmben és a járatnál: nincs alak a pupillában, a szemfény a két szem valódi helyére esik',()=>{const e=rd('render/film/act_eye.js'),c=rd('render/film/act_far.js');ok(e.includes('pR=Math.max(1,Math.min(R*.93,B*op*.84))')&&!e.includes('a gép tükörképe'));ok(c.includes('K.EYES[i]-K.HINGE[0]')&&!c.includes('318,520'))});
t('v7.84 zárókép: csak a könyv – nincs izzó falrepedés, lámpavillanás, kristály; a kamera a könyvre közelít',()=>{const s=rd('render/film/act_fin.js'),b=s.slice(s.indexOf('A.shut='));ok(!/A\.scar|A\.ember|'cr'/.test(b));ok(!('CRW' in N));for(const k of['P','L']){const c=FILM.CAM.shut[k],n=c.length-5;ok(Math.abs(c[n+1]-N.BOOK[0])<20&&Math.abs(c[n+2]-N.BOOK[1])<20&&c[n+3]<c[3],k)}});
t('v7.84 békés Gro\'Mor: a fúrás alatt nincs fej a gép mögött, a szeme a jelenet elején csukódik le',()=>{const s=rd('render/film/act_far.js'),b=s.slice(s.indexOf('const behind='),s.indexOf('const EY='));ok(!b.includes('gromorHead'));ok(s.includes('EY(t)'))});
t('v7.84 hátulnézet: kétszeres felbontású képnél is ugyanakkora az alak',()=>{for(const k of['k1','k2'])eq(N.AT[k][3]/51,2);ok(rd('render/film/act_go.js').includes('q=A[3]/51'))});
};
