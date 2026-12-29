'use strict';
/* v8.18 – a gép fejlesztéséhez alapanyag is kell (docs/TERV_fejlesztes.md): data/upmat.js, core/game/upmat.js */
const vm=require('vm'),path=require('path'),fs=require('fs'),rd=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
module.exports=({group,t,eq,near,ok,boot})=>{
group('v8.18) Fejlesztés alapanyagból');
const g0=boot(),W=g0.sb,D=W.UPMAT,C=W.UMTC,T=g0.T,LY=T.LY,K='dhtcfg'.split(''),u=n=>Object.fromEntries(K.map(k=>[k,n])),st=()=>C.fix(null,u(0));
t('v8.18 anyagtábla: a 2. szint csak pénz, a többihez létező, folyamatosan fúrható ásvány kell; a tervbeli mennyiségek',()=>{
 eq(D.MAT.length,10);for(const k of K){eq(C.need(k,0),0);eq(C.need(k,1),0);eq(C.mat(1),'')}
 for(let l=2;l<10;l++){ok(C.lay(LY,C.mat(l)),l+'. '+C.mat(l));for(const k of K)ok(C.need(k,l)>0)}
 eq([2,3,4,5,6,7,8,9].map(l=>C.need('d',l)),[168,490,140,70,2800,14,12600,1120]);eq([2,3,4,5,6,7,8,9].map(l=>C.need('t',l)),[72,210,60,30,1200,6,5400,480]);
 eq(C.need('f',5),40);eq(C.need('g',5),40);eq(C.need('h',7),10);eq(C.need('c',8),9000)});
t('v8.18 hibás kérés: ismeretlen modul (kazán, lánctalp), szint a táblán kívül – nem kell anyag, nincs NaN',()=>{for(const[k,l]of[['b',3],['l',3],['x',3],[undefined,3],['d',10],['d',-1],['d',NaN],['d',2.5],['d',undefined]])eq(C.need(k,l),0,k+' '+l);
 eq(C.mat(99),'');eq(C.mat(NaN),'');eq(C.lay(LY,'Nincs ilyen'),null);eq(C.lay(null,'Vasérc'),null)});
t('v8.18 minden anyag elérhető az eggyel gyengébb páncéllal, legalább egy raktérnyi út mélységig',()=>{const S=T.S,d0=S.depth;for(let l=2;l<10;l++){const L=C.lay(LY,C.mat(l)),h=T.H[l-1];S.depth=L[1]+Math.min(300,(L[2]-L[1])/20);const c=T.calc();ok(c.Tm<=h[1]&&c.P<=h[2],l+1+'. szint: '+C.mat(l)+' '+S.depth);
  const cap=T.HD[l-1][1],hard=T.HR?T.HR[LY.indexOf(L)]:0;ok(!(hard>cap),'a fej is bírja: '+C.mat(l))}S.depth=d0});
t('v8.18 a mentett polc javítása: hibás mező, NaN, negatív, ismeretlen ásvány; a legmagasabb szint a mostaninál nem kisebb',()=>{for(const q of[undefined,null,7,'x',[],{m:5,b:[]},{m:{Vasérc:NaN,Rézérc:-3,Arany:9},b:{d:99,h:-1,t:2.5,c:'3',x:4}}]){const o=C.fix(q,u(3));eq(Object.keys(o.m),[]);eq(o.b,Object.assign(u(3)));}
 const o=C.fix({m:{'Vasérc':12.5,'Gyémánt':3},b:{d:7,h:2}},u(4));eq(o.m,{'Vasérc':12.5,'Gyémánt':3});eq(o.b.d,7);eq(o.b.h,4);const z=C.fix(null,null);eq(z.b,u(0));eq(C.fix(null,{d:99,h:NaN}).b.d,9)});
t('v8.18 hiány és levonás: amíg kevés, nem megy; megvéve levonja és megjegyzi a szintet; újraépítéshez nem kell anyag',()=>{const s=st();eq(C.short(s,'d',1),0);ok(C.ok(s,'d',1));near(C.short(s,'d',2),168,1e-9);ok(!C.ok(s,'d',2));
 s.m['Vasérc']=100;near(C.short(s,'d',2),68,1e-9);eq(C.pay(s,'d',2),false,'hiánnyal nem von le');eq(s.m['Vasérc'],100);eq(s.b.d,0);s.m['Vasérc']=200;ok(C.pay(s,'d',2));near(s.m['Vasérc'],32,1e-9);eq(s.b.d,2);
 eq(C.short(s,'d',2),0,'egyszer már megépült');ok(C.pay(s,'d',2));near(s.m['Vasérc'],32,1e-9,'másodszor nem von le');ok(C.short(s,'d',3)>0);s.m['Vasérc']=168-1e-10;s.b.d=0;ok(C.ok(s,'d',2),'kerekítési hiba nem akaszt meg')});
t('v8.18 a polc célja: a legfejlettebb alkatrész + 2 szintig minden még meg nem épített szint; az elhanyagolt tank anyaga is',()=>{const s=st(),a=C.goal(s,u(0));near(a['Vasérc'],120*5.6,1e-6);eq(a['Rézérc'],undefined);
 const q=C.fix(null,Object.assign(u(6),{t:2})),b=C.goal(q,q.b);near(b['Vasérc'],210,1e-9);near(b['Rézérc'],60,1e-9);near(b['Wolfram'],30,1e-9);near(b['Kobalt'],1200,1e-6);near(b['Gyémánt'],56,1e-6);near(b['Davemaoit'],9000*5.6,1e-6);eq(b['Ozmium'],undefined);
 const e=C.fix(null,u(9));eq(Object.keys(C.goal(e,e.b)),[]);const w=C.fix({m:{},b:u(6)},u(0));eq(C.goal(w,u(0))['Vasérc'],undefined,'gépvesztés után a régi szintekhez nem gyűjt')});
t('v8.18 félretevés: csak a cél erejéig, a tömeg megmarad, más ásványhoz nem nyúl; a fölösleg visszakerül',()=>{const s=st(),dp={'Vasérc':1000,'Mészkő':500,'Gyémánt':1};ok(C.sweep(s,u(0),dp));near(s.m['Vasérc'],672,1e-6);near(dp['Vasérc'],328,1e-6);eq(dp['Mészkő'],500);eq(dp['Gyémánt'],1);eq(C.sweep(s,u(0),dp),false,'másodszorra nincs dolga');
 const p={'Vasérc':10};const s2=st();C.sweep(s2,u(0),p);near(s2.m['Vasérc'],10,1e-9);eq(p['Vasérc'],undefined,'üres tétel nem marad');s.b=u(9);const r={};ok(C.sweep(s,u(9),r));near(r['Vasérc'],672,1e-6);eq(s.m['Vasérc'],undefined);
 for(const bad of[null,undefined,{'Vasérc':NaN},{'Vasérc':-5}]){const z=st();eq(C.sweep(z,u(0),bad),false);eq(Object.keys(z.m).length,0)}});
t('v8.18 régi mentés jóváírása: annyi, amennyit egy akna az eddigi mélységig adott, legfeljebb a cél; új játékban semmi',()=>{const c=(max,n,o)=>{const s=C.fix(null,Object.assign(u(n),o));C.credit(s,s.b,max,LY);return s.m};eq(c(0,0),{});eq(c(NaN,3),{});eq(c(300,1),{});
 near(c(401,1)['Vasérc'],60,1e-6,'1 m akna 60 kg');near(c(900,1)['Vasérc'],(120+350)*5.6,1e-6);const m=c(1e6,6,{t:2});near(m['Rézérc'],60,1e-9);near(m['Wolfram'],30,1e-9);near(m['Kobalt'],1200,1e-6);near(m['Gyémánt'],56,1e-6);near(m['Davemaoit'],50400,1e-3);
 const s=C.fix({m:{'Vasérc':5000},b:{}},u(1));C.credit(s,s.b,900,LY);eq(s.m['Vasérc'],5000,'a meglévőt nem csökkenti')});
t('v8.18 egy teljes építés: a lefúrt rétegek egyetlen aknája minden szintet kiszolgál, az anyag pontosan elfogy',()=>{const s=st(),v=u(0);for(let l=1;l<10;l++){const L=l>1&&C.lay(LY,C.mat(l));for(const k of K){if(l>1){const x=L[5].find(q=>q[0]===C.mat(l)),dp={[C.mat(l)]:x[1]*(L[2]-L[1])};C.sweep(s,v,dp)}ok(C.ok(s,k,l),k+l+' hiány '+C.short(s,k,l));ok(C.pay(s,k,l));v[k]=l}}
 let sum=0;for(const n in s.m)sum+=s.m[n];near(sum,0,1e-3)});
t('v8.18 javítás ára: a fej fejlesztési árától független tábla, a mai értékekkel',()=>{eq(D.FIX.length,10);eq(D.FIX,[0,5e4,1.5e5,3e5,4e5,9e6,2e8,6e9,3e11,6e12])});
t('v8.18 a szabályok böngésző nélkül is futnak; a fájlok a listákban, jó sorrendben',()=>{const x=vm.createContext({});for(const f of['data/units.js','data/physics.js','core/physics/guard.js','data/upmat.js','core/game/upmat.js'])vm.runInContext(rd(f),x);eq(vm.runInContext("UMTC.need('d',2)",x),168);
 const h=rd('index.html'),sw=rd('sw.js');for(const f of['data/upmat.js','core/game/upmat.js']){ok(h.includes('<script src="'+f+'"></script>'),f);ok(sw.includes("'"+f+"'"),f)}ok(h.indexOf('data/upmat.js')<h.indexOf('core/game/upmat.js'));ok(h.indexOf('core/physics/guard.js')<h.indexOf('core/game/upmat.js'))});
};
