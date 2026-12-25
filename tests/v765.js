'use strict';
/* v7.65: egyszerű pajzs – nagy szám, öt színezett elem, két sáv */
module.exports=({group,t,eq,ok,boot})=>{
const fs=require('fs'),rd=f=>fs.readFileSync(__dirname+'/../'+f,'utf8');
group('Z191) v7.65: egyszerű pajzs');
t('a panelen egy szám, öt gépelem és két sáv van; rétegek, metszet és táblázat nincs',()=>{const h=boot().sb.SHD.html();eq((h.match(/id="shR\d"/g)||[]).length,5);eq((h.match(/class="shB"/g)||[]).length,2);eq((h.match(/id="shN"/g)||[]).length,1);ok(!/canvas|shL\d|data-p=/.test(h))});
t('a legmelegebb elem kerül a Hő sávra; 0 mélységben és túlhevülve is véges',()=>{const g=boot(),D=g.sb.SHD,S=g.T.S;for(const d of[0,900,6e4]){S.depth=d;S.tr=d?[['D',d]]:[];S.tn=d?[[0,0,0,d]]:[];D.reset();D.heat(1);ok(Number.isFinite(D.Q[D.at]));for(let i=0;i<5;i++)ok(D.Q[i]<=D.Q[D.at])}});
t('az ikon szintje az épséget követi (100% tele, 0% üres), és csak változáskor ír',()=>{const s=boot().sb,D=s.SHD;let y=null,n=0;const e={querySelector:()=>({setAttribute(k,v){y=+v;n++}})};s.document.getElementById=k=>k==='x'?e:null;
 D.hp=100;D.fill('x');eq(y,1.5);D.fill('x');eq(n,1);D.hp=0;D.fill('x');eq(y,23.5);D.hp=50;D.fill('x');eq(y,12.5);D.fill('nincs')});
t('szűk felső sávban is a szám marad meg, az ikon tűnik el',()=>{ok(!/dA b\{display:none|f[1-4] \.dA\{display:none/.test(rd('ui/screens/topbar.css')+rd('ui/screens/shield.css')));ok(/f3 #shMini\{display:none/.test(rd('ui/screens/shield.css')))});
};
