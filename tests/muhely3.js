'use strict';
/* v8.25: az új Műhely – három fül, egy alkatrész egyszerre, a fúrófejek fejlődési sora, felugró lapok, a 3D gomb helye (docs/TERV_muhely3.md, 1. kiadás) */
const fs=require('fs'),path=require('path'),vm=require('vm'),R=path.join(__dirname,'..'),rd=f=>fs.readFileSync(path.join(R,f),'utf8');
module.exports=({group,t,eq,near,ok,boot})=>{
group('v8.25: új Műhely és fúrófej-sor');
const G=boot(),X=G.sb,S=G.T.S,B=X.BP,T=X.BTR,P=X.WSP,clean=h=>ok(!/undefined|NaN|Infinity|\[object/.test(h),(/.{40}(undefined|NaN|Infinity|\[object).{20}/.exec(h)||[''])[0]);
S.depth=0;S.x=0;
t('minden nézet minden szinten hibátlan szöveget ad: 0 Ft és rengeteg pénz, üres és teli polc, bázison és azon kívül',()=>{const u={...S.u},m=S.mt.m;try{for(const lv of[0,1,4,9])for(const c of[0,1e15])for(const b of[true,false]){
  for(const k in S.u)S.u[k]=k==='b'?S.u[k]:Math.min(lv,(X.BP.part(k)?X.BP.part(k).t().length:4)-1);S.hf=S.u.f;S.cash=c;S.mt.m=c?{'Vasérc':1e6}:{};S.hs=lv?[[0,99],[lv-1,0]]:[];S.hw=b?100:0;
  B.sub='g';B.whole();clean(B.html());for(const k of B.keys()){B.pick(k);clean(B.html());B.more();clean(B.html())}
  for(let i=0;i<10;i++){T.i=i;clean(T.html(b));clean(T.more(b))}B.sub='m';clean(B.html())}}finally{Object.assign(S.u,u);S.hf=S.u.f;S.hw=0;S.hs=[];S.mt.m=m;T.i=null;B.sub='g'}});
t('állapotok: felszerelt, raktáron lévő, vehető, következő, későbbi; egyszerre pontosan egy a következő',()=>{S.u.f=4;S.hf=3;S.hs=[[1,40],[1,10]];eq([0,1,2,3,4,5,6,9].map(T.st),['can','own','can','on','can','next','late','late']);eq(T.spare(1),1);
 S.u.f=9;S.hf=9;eq([...Array(10).keys()].filter(i=>T.st(i)==='next').length,0);eq(T.next(true),'');S.u.f=0;S.hf=0;S.hs=[]});
t('meddig jó egy fej: az első réteg teteje, amelyet már nem bont; a legerősebb a Föld közepéig',()=>{const HR=G.T.HR,HD=G.T.HD,LY=G.T.LY;let p=0;for(let i=0;i<HD.length;i++){const d=T.reach(i);ok(d>=p&&Number.isFinite(d),i+': '+d);p=d;const k=LY.findIndex(l=>l[1]===d);if(k>=0){ok(HR[k]>HD[i][1]);for(let j=0;j<k;j++)ok(HR[j]<=HD[i][1])}}eq(p,LY[LY.length-1][2])});
t('egyetlen fő gomb: fejlesztés csak pénz és anyag mellett; kopottnál javítás; raktáron lévőnél felszerelés; későbbinél nincs',()=>{S.u.f=3;S.hf=3;S.hs=[[1,0]];S.cash=1e15;S.mt.m={};S.mt.b={};const n=h=>(h.match(/du-btn--primary/g)||[]).length,dis=h=>/du-btn--primary[^>]*disabled/.test(h);
 let h=T.act(4,true);eq(n(h),1);ok(dis(h));for(const o of X.UMT?['Vasérc','Rézérc','Wolfram','Kobalt']:[])S.mt.m[o]=1e6;h=T.act(4,true);ok(!dis(h)&&/BTR\.up/.test(h));S.cash=0;ok(dis(T.act(4,true)));S.cash=1e15;
 S.hw=50;ok(/BIT\.repair\(-1\)/.test(T.act(3,true)));ok(dis(T.act(3,false)));S.hw=0;ok(/BTR\.fit\(0\)/.test(T.act(1,true)));eq(T.act(8,true),'');T.i=1;T.fit(0);eq([S.hf,T.i],[1,null]);S.hs=[];S.u.f=0;S.hf=0});
t('kiválasztás: a sor két végén megáll, hibás szám sem visz ki',()=>{for(const v of[-5,99,NaN,'3'])T.go(v),ok(T.cur()>=0&&T.cur()<10,String(v));T.i=null;eq(T.cur(),S.hf)});
t('alkatrész-lapozás körbeér; a felugró lap váltáskor becsukódik; Vissza: lap, alkatrész, teljes gép',()=>{B.sub='g';B.pick('d');const K=B.keys();for(let i=0;i<K.length;i++)B.step(1);eq(B.sel,'d');B.step(-1);eq(B.sel,K[K.length-1]);B.more();eq(B.sheet,'d');B.step(1);eq(B.sheet,null);
 vm.runInContext('tab=1',X);B.more();ok(X.NAT.back());eq([B.sheet,B.all],[null,false]);ok(X.NAT.back());eq(B.all,true)});
t('régi alfül-hivatkozások a helyükre visznek: szerviz, lánctalp',()=>{B.tab('k');eq([B.sub,B.sheet],['g','s']);B.tab('l');eq([B.sub,B.sel,B.sheet],['g','l','d']);B.tab('g');eq([B.all,B.sheet],[true,null]);B.sub='xx';ok(B.html().includes('mwT'));eq(B.sub,'g')});
t('árak: millió fölött rövid, a hiányt szöveg mondja ki; stencilbetű és színes ár nem marad',()=>{ok(/^45\s000\sFt$/.test(P.price(45000)));ok(/^150\sM\sFt$/.test(P.price(15e7)));S.cash=0;B.pick('d');ok(/még .*kell/.test(B.html()));
 for(const f of['index.html','sw.js','ui/screens/wsparts.css'])ok(!/wsprice|ar-latin/.test(rd(f)),f);ok(!fs.existsSync(path.join(R,'ui/screens/wsprice.css')))});
t('kopásjel a futóművön véges helyen (régi hiba: NaN)',()=>{const k=S.tk;S.tk=80;B.whole();const h=B.html();S.tk=k;ok(/class="wm"/.test(h));clean(h)});
t('stílus: a lap saját rétegben, a sín helye egyetlen számból, „kevesebb mozgás” figyelve; fájllisták, verzió',()=>{const ix=rd('index.html'),sw=rd('sw.js');for(const f of['ui/screens/bittree.js','ui/screens/bittree.css','ui/screens/wsparts.css'])ok(ix.includes(f)&&sw.includes("'"+f+"'"),f);
 for(const f of['ui/screens/bittree.css','ui/screens/wsparts.css'])ok(/@layer screens\{/.test(rd(f)),f);ok(/var\(--n\) - var\(--p\)/.test(rd('ui/screens/bittree.css')));ok(/VER='8\.33'/.test(ix)&&sw.includes("V='drillup-v369'"))});
t('kis gombok (v8.32): minden szint a közös lap saját kockáját mutatja; hibás bemenet sem visz ki; a lap a listában van és kicsi',()=>{const at=(k,i)=>P.icon(k,i).match(/position:([\d.]+)% ([\d.]+)%/).slice(1).map(Number);
 eq(at('d',0),[0,0]);eq(at('f',9),[100,33.33]);eq(at('l',99),[44.44,100]);eq(at('c',-3),[0,66.67]);eq(at('g',NaN),[0,83.33]);const s=new Set();for(const k of B.keys())for(let i=0;i<X.WSPART.LV[k];i++)s.add(at(k,i).join());eq(s.size,65);
 ok(rd('sw.js').includes("'assets/nav/parts.webp'"));ok(fs.statSync(path.join(R,'assets/nav/parts.webp')).size<3e5)});
};
