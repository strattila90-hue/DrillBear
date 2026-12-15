'use strict';
/* v6.13 / 1. szakasz: natív felbontás fokozatos tartalékkal (Auto), „Natív felbontás kényszerítése”, gyorsabb gép-körvonal (Z59). */
module.exports=({group,t,eq,near,ok,boot})=>{
const fs=require('fs'),rd=f=>fs.readFileSync(__dirname+'/../'+f,'utf8');
group('Z59) v6.13: natív felbontás, felbontás-lépcső, körvonal');
t('Auto: natív DPR, teljes effektek; a világpuffer a vászon sűrűségén (csak memória-korlát)',()=>{const g=boot(),G=g.sb.Gov,T=g.sb.THEME,D=g.sb.THEMEDATA;G.setMode('a');G.rs=0;eq(G.q,2);eq(G.dpr(3),3);eq(G.dpr(1.25),1.25);
 near(T.pd(3,386,713),3,1e-9);G.rs=1;near(T.pd(G.dpr(3),386,713),2,1e-9);G.rs=0;const big=T.pd(3,3840,2160);ok(3840*2160*big*big<=D.FULL_BUF_PX*1.0001,'4K-n is korlátos');ok(D.FULL_BUF_PX>=8e6);
 for(const [d,w,h] of [[0,400,800],[NaN,400,800],[Infinity,1e9,1e9],[-1,-5,7]]){const v=T.pd(d,w,h);ok(isFinite(v)&&v>0)}});
t('Auto indulás: érintőképernyős telefonon 2×-ről, asztalon natívról',()=>{const g=boot(),G=g.sb.Gov;eq(G.RS.join(),'0,2,1.5');ok(G.guess()===0||G.guess()===1)});
t('natív felbontás kényszerítése: mindig a kijelző sűrűsége, eszköz-szinten megmarad, nincs felbontás-lépcső',()=>{const g=boot(),G=g.sb.Gov;G.setMode('a');G.rs=2;G.setNat(true);eq(G.rs,0);eq(G.dpr(3),3);eq(g.store.du_nat||g.sb.localStorage.getItem('du_nat'),'1');
 for(let i=0;i<600;i++)G.frame(45);eq(G.rs,0,'nem lép le');eq(G.dpr(3),3);G.setMode('1');eq(G.dpr(3),3,'kézi fokozatban is natív');G.setNat(false);eq(G.dpr(3),1.5);G.setMode('a')});
t('beállítás: kapcsoló magyarul és angolul; a teljesítmény-figyelő a felbontás-visszavételt is jelzi',()=>{const g=boot(),G=g.sb.Gov;ok(/Natív felbontás kényszerítése/.test(G.natHTML()));ok(/Gov\.setNat\(this\.checked\)/.test(G.natHTML()));
 ok(/Force native resolution/.test(rd('js/base.js')));ok(/Gov\.natHTML\?Gov\.natHTML\(\):''/.test(rd('index.html')));ok(/r>PF\.r/.test(rd('js/perf.js')))});
t('gép-körvonal: egész képpontos eltolás (tiszta másolás, nincs simító szűrés)',()=>{ok(/x\.drawImage\(olS,0,0,bw,bh,Math\.round\(bx\+Math\.cos\(q\)\*tq\),Math\.round\(by\+Math\.sin\(q\)\*tq\),bw,bh\)/.test(rd('index.html')))});
};
