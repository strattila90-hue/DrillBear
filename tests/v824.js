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
 ok(css.includes('ar-latin.woff2')&&rd('index.html').includes('ui/screens/wsprice.css'));ok(/SIL OPEN FONT LICENSE/i.test(rd('assets/fonts/OFL-BigShouldersStencil.txt')));
 const b=fs.readFileSync(path.join(R,'assets/gfx/layer_01_uledek.png'));eq(b.readUInt32BE(16),512);eq(b.readUInt32BE(20),512);ok(b.length<6e5)});
t('v8.24 szín: zöld, ha megvehető, piros, ha nem; a MAX semleges',()=>{const css=rd('ui/screens/wsprice.css');ok(/#v \.wpc:not\(\.ok\) \.amt,#v :disabled \.amt[^{]*\{--gr:linear-gradient\(#ffece6/.test(css));
 for(const k in S.u)S.u[k]=2;X.BP.sub='g';S.cash=0;ok(!/wpc[^"]* ok"/.test(X.BP.html()));S.cash=1e15;S.mt.m={};for(const q of['Vasérc','Rézérc','Wolfram','Króm'])S.mt.m[q]=1e6;ok(/wpc[^"]* ok"/.test(X.BP.html()));S.u.c=9;ok(/class="amt nt"/.test(X.BP.html()))});
const C=X.SCOREC,Z=X.SCOREDATA,I=X.FINST.I;
t('v8.24 zene: fúrás az első; napkelte csak a felszínen, hajnalban, naponta egyszer',()=>{eq(C.mode(true,500,6,false),'dock');eq(C.mode(false,0,6,false),'dawn');eq(C.mode(false,0,6,true),'amb');eq(C.mode(false,0,12,false),'amb');eq(C.mode(false,0,5,false),'amb');eq(C.mode(false,300,6,false),'amb');eq(C.mode(true,0,6,false),'amb');eq(C.mode(false,0,NaN,false),'amb')});
t('v8.24 kotta: minden hang létező hangszer, véges, a hallható tartományban; szélső ütemek üresek; ugyanaz az ütem ugyanaz',()=>{
 const own={org:1,tck:1},chk=(o,k)=>{for(const e of o){ok(own[e[1]]||I[e[1]],k+' '+e[1]);for(const q of[e[0],e[2],e[3],e[4]])ok(Number.isFinite(q),k+JSON.stringify(e));ok(e[0]>=0&&e[0]<16&&e[3]>0&&e[4]>0&&e[4]<=1,k+JSON.stringify(e));if(/^(org|str|stc|brs|chr|hrp|flt)$/.test(e[1]))ok(e[2]>=20&&e[2]<=105,k+JSON.stringify(e))}};
 for(let b=0;b<Z.dock.BARS*4;b++){const o=C.dock(b,b%2);ok(o.length>4&&o.length<70,'dock '+b+' '+o.length);chk(o,'dock '+b)}
 for(let b=0;b<Z.dawn.BARS;b++){const o=C.dawn(b);ok(o.length>3);chk(o,'dawn '+b)}
 let fb=0;for(const f of Z.dawn.FORM){fb+=f[1];ok(Z.dawn.CH[f[0]].length>=f[1]&&Z.dawn.MEL[f[0]],f[0])}eq(fb,Z.dawn.BARS);for(const f of[C.dock,C.dawn])for(const b of[-1,NaN,Infinity])eq(f(b).length,0);eq(C.dawn(Z.dawn.BARS).length,0);eq(JSON.stringify(C.dock(35)),JSON.stringify(C.dock(35)))});
t('v8.24 lejátszó: egyszerre kevés hang, semmi nem marad ki; alvás után nem zúdul; a napkelte véget ér',()=>{const Q=X.SCORE,P=Q.play,B=Q.bus;let n=0,mx=0,late=0;Q.bus=()=>({gain:{value:0}});let now=0;Q.play=(c,o,e,t)=>{n++;if(t<=now)late++};Q.dst=null;Q.out=null;
 try{Q.bk=0;Q.begin('dock',.3);const T=40;for(;now<T;now+=.12){const a=n;Q.feed({},{},now);mx=Math.max(mx,n-a)}ok(mx<=Z.MAX_N);ok(late<2,'késik '+late);let all=0;const bar=16*C.stepS('dock');for(let b=0;(b+1)*bar<T;b++)all+=C.dock(b).length;ok(n>=all,n+'<'+all);
  now+=3600;const a=n;Q.feed({},{},now);ok(n-a<=Z.MAX_N);Q.begin('dock',now+.3);eq(Q.bar%4,0);
  Q.begin('dawn',now+.3);let e=false,k=0;for(;k<1200&&!e;k++,now+=.12)e=Q.feed({},{},now);ok(e);near(k*.12,Z.dawn.BARS*16*C.stepS('dawn'),2)}finally{Q.play=P;Q.bus=B;Q.out=null;Q.k=''}});
t('verzió',()=>{ok(/VER\s*=\s*'8\.24'/.test(rd('index.html')));ok(rd('sw.js').includes("V='drillup-v360'"))});
};
