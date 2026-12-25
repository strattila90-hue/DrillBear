'use strict';
/* v7.47: a mélység egységes kiírása (js/depth.js), egyetlen nagy kijelző a felső sávban. */
module.exports=({group,t,eq,ok,boot})=>{
const fs=require('fs'),rd=f=>fs.readFileSync(__dirname+'/../'+f,'utf8');
t('széles óra: a két értékdoboz és a számlap nem ér össze, keskenyen a régi elrendezés; ikon vagy mértékegység minden értékhez',()=>{const s=rd('js/drillui.js'),a=s.indexOf('const G2S='),src=s.slice(a,s.indexOf('return GG}',s.indexOf('return GG}',a)+5)+10),f=new Function('const GG={px:0,py:0,R:0};'+src+';return[g2Geo,g2Wide]')();let n=0;
 for(let w=100;w<=420;w+=4)for(const h of[60,68,104,140]){const G=f[0](w,h);ok(G.R>=14&&G.py<=h-5&&G.py-G.R-9.5>=-1.5,w+'x'+h);if(f[1](w,h)){n++;ok(G.px-G.R-16>=30,'értékdoboz '+w+'x'+h)}}ok(n>20);
 const g=boot(),I=g.sb.CDK.insData();for(const k of['pres','temp','cargo','bit'])ok(/^(MPa|GPa|°C|\{i:\w+\})$/.test(I[k].u||'')&&/^[\d.,]+%?$/.test(I[k].n||I[k].t),k)});
group('Z160) v7.47: egységes mélységkijelzés');
t('forma: 10 km alatt méter, afölött kilométer; ezres- és tizedesjel; 0, határ, a Föld közepe',()=>{const D=boot().sb.DPT,n=s=>s.replace(/\u00a0/g,' ');
 for(const[v,a,b]of[[0,'0 m','0,0 m'],[3.47,'3,4 m','3,4 m'],[9.99,'9,9 m','9,9 m'],[10,'10 m','10 m'],[999.9,'999 m','999 m'],[2520.5,'2 520 m','2 520 m'],[9999.9,'9 999 m','9 999 m'],[1e4,'10 km','10,00 km'],[43210,'43,21 km','43,21 km'],[35000,'35 km','35,00 km'],[99999,'99,99 km','99,99 km'],[410500,'410,5 km','410,5 km'],[6371000,'6 371 km','6 371 km']]){eq(n(D.fmt(v)),a);eq(n(D.live(v)),b)}});
t('hibás bemenet: NaN, végtelen, üres érték sem jut a kijelzőre; angolul angol jelek',()=>{const D=boot().sb.DPT;for(const v of[NaN,Infinity,-Infinity,undefined,null,'x'])ok(!/NaN|Inf|undef/.test(D.fmt(v)+D.live(v)));eq(D.fmt(-1500).replace(/\u00a0/g,' '),'-1 500 m');const E=boot({store:{du_lang:'en'}}).sb.DPT;eq(E.fmt(2520),'2,520 m');eq(E.live(43210),'43.21 km')});
t('a számok fúrás közben soha nem ugranak vissza, és a felirat nem hosszabb 8 jelnél',()=>{const D=boot().sb.DPT;let p=-1;for(let m=0;m<6.371e6;m=m*1.003+.4){const s=D.live(m),q=parseFloat(s.replace(/[^\d,]/g,'').replace(',','.'))*(/km/.test(s)?1e3:1);ok(q>=p-1e-6,s);ok(q<=m+1e-3&&s.length<=8,s);p=q}});
t('felső sáv: a felirat legalább 11 képpont, szűk helyen a páncél tűnik el, a mélység és a lámpa soha',()=>{const c=rd('ui/screens/topbar.css');ok(/\.dDl\{font:700 1[1-9]px/.test(c));ok(/#dSt\.f3 #shMini\{display:none\}/.test(rd('ui/screens/shield.css'))&&/#dSt\.f5 \.dA\{display:none\}/.test(rd('ui/screens/shield.css')));const u=rd('js/drillui.js');ok(/ fit\(s\)\{/.test(u)&&/CDK\.fit\(s\)/.test(u));ok(!/#dSt[^{]*\.dAl\{display:none/.test(c));ok(!/\.dD\{display:none|\.dD,[^{]*\{display:none/.test(c))});
t('mindenhol ugyanaz: rekord, statisztika, beszámoló, szakadék; egyetlen élő kijelző van',()=>{const g=boot(),b=g.sb,D=b.DPT,v=2520.5;eq(b.STO.fd(v),D.fmt(v));eq(b.DMG.fd(v),D.fmt(v));eq(b.GG.fd(v),D.fmt(v));eq(require('vm').runInContext('fd(2520.5)',b),D.fmt(v));g.T.S.depth=v;eq(b.CDK.stData().depth,D.live(v));ok(!/dOdC|odDraw|dBcC/.test(rd('js/drillui.js')));
 ok(rd('index.html').includes('<script src="js/depth.js"></script>')&&rd('sw.js').includes("'js/depth.js'"))});
};
