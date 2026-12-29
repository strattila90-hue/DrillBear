'use strict';
/* v8.24: a Műhely összegei nagy díszbetűvel, a gomb méretéhez igazodva; új üledékréteg */
const fs=require('fs'),path=require('path'),R=path.join(__dirname,'..'),rd=f=>fs.readFileSync(path.join(R,f),'utf8');
module.exports=({group,t,eq,near,ok,boot})=>{
group('v8.24: nagy összegek a Műhelyben, kavicsos üledék');
const G=boot(),X=G.sb,P=X.WSP,A=X.WSPART.AMT,S=G.T.S,n=h=>+/--n:([\d.]+)/.exec(h)[1],tx=h=>h.replace(/<[^>]+>/g,'|').replace(/\|+/g,'|');
t('v8.24 összeg: a szám és az egység külön, a szélesség a karakterekből számol; más pénznem elöl',()=>{
 let h=P.amt('45 000 Ft');eq(tx(h),'|45 000|Ft|');near(n(h),5*A.N+A.S+2*A.U+A.G,.006);
 h=P.amt('2,5 M Ft');eq(tx(h),'|2,5|M Ft|');h=P.amt('$1.7 B');eq(tx(h),'|$|1.7|B|');
 ok(n(P.amt('1 000 000 000 Ft'))>n(P.amt('1 000 Ft')))});
t('v8.24 összeg szélső esetei: 0, üres, MAX, szó – mindig véges, pozitív szélesség',()=>{for(const v of['0 Ft','MAX','Felszerel','-',0,null,undefined,'NaN Ft']){const k=n(P.amt(v));ok(Number.isFinite(k)&&k>0,String(v))}});
t('v8.24 gombok: a „Felirat – ár” gombok összege kiemelve, minden más érintetlen',()=>{
 eq(tx(P.big('<button class="b" onclick="x(1)">Csere – 15 000 Ft</button>')),'|Csere|15 000|Ft|');ok(/onclick="x\(1\)"/.test(P.big('<button onclick="x(1)">Csere – $15,000</button>')));
 for(const h of['<button>Tele</button>','<div>Ár – 15 000 Ft</div>','<button>+25%</button>'])eq(P.big(h),h)});
t('v8.24 Műhely: minden ár az új betűvel, régi, apró összeg nem marad; a kártyákon is',()=>{for(const k in S.u)S.u[k]=2;S.cash=1e12;const B=X.BP;
 B.sub='g';B.all=false;B.sel='h';let h=B.html();ok((h.match(/class="amt/g)||[]).length>=8);ok(!/<small>[^<]*\d Ft<\/small>/.test(h));
 for(const s of['k','f','l']){B.sub=s;h=B.html();ok(!/<button[^>]*>[^<]*\d Ft<\/button>/.test(h),s);ok(!/undefined|NaN/.test(h),s)}});
t('v8.24 betű és kép: a fájlok megvannak, offline is elérhetők, a licenc mellettük; a réteg ismételhető',()=>{const sw=rd('sw.js'),css=rd('ui/screens/wsprice.css');
 for(const f of['assets/fonts/ar-latin.woff2','ui/screens/wsprice.css'])ok(sw.includes("'"+f+"'")&&fs.existsSync(path.join(R,f)),f);
 ok(css.includes('ar-latin.woff2')&&rd('index.html').includes('ui/screens/wsprice.css'));ok(/SIL OPEN FONT LICENSE/i.test(rd('assets/fonts/OFL-NewRocker.txt')));
 const b=fs.readFileSync(path.join(R,'assets/gfx/layer_01_uledek.png'));eq(b.readUInt32BE(16),512);eq(b.readUInt32BE(20),512);ok(b.length<6e5)});
t('verzió',()=>{ok(/VER\s*=\s*'8\.24'/.test(rd('index.html')));ok(rd('sw.js').includes("V='drillup-v360'"))});
};
