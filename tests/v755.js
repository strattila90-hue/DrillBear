'use strict';
/* v7.55: pénz csak az elküldött vonatért (core/game/depotsale.js, js/depot.js). */
const fs=require('fs'),path=require('path');
module.exports=({group,t,eq,near,ok,boot})=>{
const rd=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8'),sum=o=>Object.values(o).reduce((a,b)=>a+b,0);
const G=(o={})=>{const g=boot(o.boot||{});g.engineOn();const S=g.T.S;S.depth=0;S.x=0;S.st='idle';S.cash=o.cash==null?1000:o.cash;S.bd=Object.assign({s:0,b:0,v:0,m:0},o.bd);S.dp=o.dp||{};S.dq={};S.dpf=o.dpf||{};S.dpp=o.dpp||{};S.cg=o.cg||{};S.cq={};S.fin={};S.tw=null;return{g,S,D:g.sb.DEP}};
group('Z177) v7.55: pénz csak az elküldött vonatért');
t('SALE: legértékesebb előre, kapacitásig; leletből egész darab; kifizetett rész nem ér pénzt; hibás tétel kimarad',()=>{const L=boot().sb.SALE,m=(n,c,p,pre)=>({k:'m',n,c,m:1,p,pre});
 let r=L.plan([m('a',100,1),m('b',50,10)],80);eq(r.out.map(e=>[e.n,e.take]),[['b',50],['a',30]]);eq([r.cash,r.kg],[530,80]);
 r=L.plan([{k:'f',n:'x',c:5,m:30,p:900}],100);eq([r.out[0].take,r.kg,r.cash],[3,90,2700]);r=L.plan([m('a',100,2,40)],1e3);eq(r.cash,120);
 for(const b of[m('a',NaN,1),m('a',0,1),m('a',5,NaN),m('a',5,-1),m('a',Infinity,1),{k:'m',n:'a',c:5,m:0,p:1},null])eq(L.plan([b],100),{out:[],cash:0,kg:0});
 for(const c of[0,-5,NaN])eq(L.plan([m('a',5,1)],c).out,[]);eq(L.worth([m('a',100,2,40),m('b',NaN,3)]),120)});
t('kirakodás: a pénz változatlan, a készlet több fuvarból gyűlik, vonat magától nem indul',()=>{const{g,S,D}=G({cg:{Homok:500}});for(let k=1;k<=3;k++){S.cg={Homok:500};D.primary();ok(D.job);g.frames(300,100);eq(D.job,false);near(S.dp.Homok,500*k,1e-6)}eq(S.cash,1000);eq(S.tw,null);eq(S.dpp,{});near(D.worth(),D.plan().cash,1e-6)});
t('indítás: pontosan a gombon látott ár jár, egyszer; úton lévő vonatnál nincs újabb; visszaérés után igen',()=>{const{g,S,D}=G({dp:{Homok:4000}});ok(/3.*\/.*4/.test(D.act().t),'elvitt / teljes: '+D.act().t);const c=D.plan().cash;ok(c>0);D.primary();near(S.cash,1000+c,1e-6);near(sum(S.dp),1000,1e-6);D.ship();near(S.cash,1000+c,1e-6);eq(D.act().k,'away');
 g.advance(91e3);const c2=D.plan().cash,b=S.cash;D.primary();near(S.cash,b+c2,1e-6);eq(S.dp,{})});
t('teli depó: a kirakodás megáll, a maradék a gépen, a pénz változatlan; a vonat után folytatható',()=>{const{g,S,D}=G({dp:{Homok:4800},cg:{Homok:500}});D.primary();g.frames(300,100);eq(D.job,false);near(S.dp.Homok,5000,1e-6);near(S.cg.Homok,300,1e-6);eq(S.cash,1000);eq(S.tw,null);eq(D.act().k,'sell');D.primary();ok(S.tw);eq(D.act().k,'start');D.primary();g.frames(300,100);eq(S.cg,{})});
t('régi mentés: a kirakodáskor már kifizetett készletért nem jár újra pénz, az újért igen',()=>{const{S,D}=G({dp:{Homok:1000},dpp:{Homok:1000}});eq(D.plan().cash,0);ok(/elszállítás/.test(D.act().t));S.dp.Homok=1500;const u=D.plan().cash;ok(u>0);D.ship();near(S.cash,1000+u,1e-6);eq(S.dpp,{})});
t('új játék: üres kasszával, az első rakományból van pénz a vonat elküldése után',()=>{const{g,S,D}=G({cash:0,cg:{Homok:300},boot:{rusty:1}});D.primary();g.frames(300,100);eq(S.cash,0);D.primary();ok(S.cash>0)});
t('mentés → betöltés: a felhalmozott készlet és a pénz megmarad; magától nem adódik el',()=>{const{g,S}=G({dp:{Homok:900},cash:77});g.T.save();const h=boot({store:g.store,now:g.now()+36e5}),Q=h.T.S;h.frames(50,100);near(Q.dp.Homok,900,1e-6);eq(Q.cash,77);eq(Q.tw,null)});
t('bekötés és angol szöveg',()=>{ok(rd('index.html').includes('"core/game/depotsale.js"'));ok(rd('sw.js').includes("'core/game/depotsale.js'"));const e=boot({store:{du_lang:'en'}}),tr=e.sb.I18N.tr||e.sb.I18N.t;
 const S=e.T.S;S.depth=0;S.x=0;S.st='idle';S.dp={Homok:4000};S.dq={};const q=tr(e.sb.DEP.act().t);ok(/^\{i:loco\} Start the train – sell \$/.test(q),q);for(const l of['de','sk','cs','uk','ar','zh','ja','hi','es','ru'])ok(/"Start the train – sell \{0\} \(\{1\}\)":/.test(rd('lang/'+l+'.js')),l);ok(/paid for the train/.test(tr('{i:crane} Kirakodás kész. Pénzt az elküldött vonatért kapsz.')))});
t('a készlet megjegyzése minden nyelven egészben fordul (nem marad benne angol)',()=>{for(const l of['de','sk','cs','uk','ar','zh','ja','hi','es','ru']){const q=boot({store:{du_lang:l}}).sb.I18N.tr('Stored material loses 1.5% quality per day (at most 25%). Prices fluctuate ±15% daily; relics are bought by the museum.');ok(!/material loses|bought|per day|\{/i.test(q)&&/15/.test(q)&&/25/.test(q),l+': '+q)}});
};
