'use strict';
/* v7.48: folytatáskor a gép a saját járatában áll (js/restpose.js); fúrás közben csak a változott járatrész sül újra (js/wchunk.js). */
module.exports=({group,t,eq,near,ok,boot})=>{
const fs=require('fs'),rd=f=>fs.readFileSync(__dirname+'/../'+f,'utf8'),P=Math.PI;
group('Z163) v7.48: folytatás a járatban, kevesebb újrarajzolás');
t('helyzet betöltéskor: akna lefelé, járat jobbra és balra, felfelé, kanyar ferdén',()=>{const R=boot().sb.RPOSE,f=(tr,d)=>R.of({depth:d==null?500:d,tr});
 let q=f([['D',500]]);near(q.ang,P/2,1e-9);eq(q.yaw,0);eq(q.d,'D');q=f([['D',500],['R',60]]);near(q.ang,0,1e-9);eq(q.yaw,0);eq(q.d,'R');q=f([['D',500],['L',60]]);near(q.ang,0,1e-9);near(q.yaw,P,1e-9);eq(q.hf,-1);
 q=f([['D',500],['R',60],['U',40]]);near(q.ang,-P/2,1e-9);eq(q.d,'U');q=f([['D',500],['L',6]]);ok(q.ang<-.5&&q.ang>-1.1&&q.hf===-1,'ferde '+q.ang);ok(Math.abs(f([['D',500],['R',.5]]).ang-P/2)<1e-9,'apró kitérés: függőleges')});
t('felszín, üres és sérült út: nincs hiba, nincs NaN; a mentés nem változik',()=>{const R=boot().sb.RPOSE;for(const s of[null,{},{depth:0,tr:[]},{depth:.5,tr:[['D',.5]]},{depth:NaN,tr:[]},{depth:9,tr:null}])eq(R.of(s),null);
 for(const tr of[[],[null],[['Z',5]],[['D',NaN]],[['D',-4]],[['D',Infinity]],[['R',5],['L',5]],['x']]){const q=R.of({depth:6371e3,tr});ok(q&&Number.isFinite(q.ang)&&Number.isFinite(q.yaw)&&'LRUD'.includes(q.d),JSON.stringify(tr))}
 const s={depth:500,tr:[['D',500]]},a=JSON.stringify(s);R.of(s);eq(JSON.stringify(s),a);const h=rd('index.html');ok(h.includes('js/restpose.js')&&rd('sw.js').includes("'js/restpose.js'")&&/RPOSE\.of\(S\)/.test(h))});
t('hosszú akna mélyén a vágás mozgása csak a fej körüli darabokat dobja el; képpont alatti mozgásnál semmit; a távoli darab megmarad',()=>{const g=boot(),W=g.sb.WCH,T=g.sb.TNT,tn=[[0,0,0,9000]],mk=()=>({cv:{width:512,height:512},c:{},u:0}),inv=[];W.P.K=14;W.P.sc=2;const o=W.inv;W.inv=(a,b,c,d)=>inv.push([a,b,c,d]);
 T.upd({x:0,depth:9000,tn},0,8990);W.trim(tn,1);inv.length=0;T.upd({x:0,depth:9000,tn},0,8990.01);W.trim(tn,1);eq(inv.length,0,'képpont alatt');T.upd({x:0,depth:9000,tn},0,8991);W.trim(tn,1);eq(inv.length,1);near(inv[0][1],8990,1e-6);near(inv[0][3],8991,1e-6);
 inv.length=0;T.upd({x:5,depth:9000,tn:[[0,0,0,9000],[0,9000,5,9000]]},3,9000);const t2=[[0,0,0,9000],[0,9000,5,9000]];W.trim(t2,2);eq(inv.length,1);ok(inv[0][1]>8990&&inv[0][3]>=9000&&inv[0][0]<=0&&inv[0][2]>=2.9,'szakaszváltás: '+inv[0]);W.inv=o;
 const M=W.B;M.map.clear();M.map.set(W.key(0,5),mk());M.map.set(W.key(0,400),mk());M.map.set(W.key(9,5),mk());M.map.set(W.key(-1,5),mk());W.freeIn(M,-1,1,0,100);eq([...M.map.keys()].sort((a,b)=>a-b),[W.key(0,400),W.key(9,5)])});
t('verzió: VER 7.48, drillup-v281',()=>{ok(/VER='7\.48'/.test(rd('index.html')));ok(rd('sw.js').includes("V='drillup-v281'"))});
};
