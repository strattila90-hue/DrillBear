'use strict';
/* v7.56: LIFT a volt indítóállás helyén (data/lift.js, core/game/lift.js, js/lift.js, render/lift.js); felszíni távolság a bázistól. */
module.exports=({group,t,eq,near,ok,boot})=>{
const mk=(o={})=>{const g=boot({pace:1}),S=g.T.S;for(const k in S.u)S.u[k]=o.lv==null?6:o.lv;S.hf=S.u.f;g.engineOn();S.set.auto=0;S.fuel=1e4;S.hp=100;S.depth=0;S.x=o.x||0;S.tr=S.x?[[S.x>0?'R':'L',Math.abs(S.x)]]:[];S.tn=[];S.max=o.max==null?4500:o.max;S.cash=o.cash==null?1e9:o.cash;if(o.n)S.lf={n:o.n,s:0,k:0};g.frames(3);return{g,S,L:g.sb.LIFT,D:g.sb.LIFTDATA,C:g.sb.LIFTC}};
const wait=(q,n=260)=>{for(let i=0;i<n;i++)q.g.frames(1)},down=q=>{q.g.sb.go('D');wait(q)};
group('Z180) v7.56: LIFT');
t('LIFTC: megállók, ár rétegenként, vásárlási terv; 0, NaN és szélsőérték véges',()=>{const{C,D,L}=mk(),T=L.tops(),o=[0,0];
 eq(C.reach(1999),0);eq(C.reach(2000),1);eq(C.reach(6371000),D.MAX_N);eq(C.reach(NaN),0);eq(C.price(1,T),1e7);eq(C.price(2,T),1e7);eq(C.price(3,T),5e7);ok(C.price(D.MAX_N,T)>=C.price(1,T)&&C.price(1e9,T)===D.PRICE[D.PRICE.length-1]);
 eq(C.plan(0,3,2.5e7,T,o),[2,2e7]);eq(C.plan(0,3,0,T,o),[0,0]);eq(C.plan(2,2,1e12,T,o),[0,0]);eq(C.plan(NaN,NaN,NaN,T,o),[0,0]);
 eq(C.fare(1,0,40),0);eq(C.fare(NaN,1,1),0);eq(C.fare(2,1000,40),20000);eq(C.fare(Infinity,1,1),0);
 eq(C.near(7,4000,2),2);eq(C.near(7,4000,1),0);eq(C.near(20,4000,2),0);eq(C.near(0,0,2),0)});
t('LIFTC: a talapzat 0,5–1 m magas, két rámpával, folytonos; a menet 2–3 mp, a váltásnál teljes a sötétség',()=>{const{C,D}=mk();ok(D.DECK_H>=.5&&D.DECK_H<=1);eq(C.deck(0),D.DECK_H);eq(C.deck(100),0);eq(C.deck(NaN),0);let p=C.deck(-30);for(let x=-30;x<=30;x+=.05){const v=C.deck(x);ok(Math.abs(v-p)<.02);p=v}
 const T=D.T_GATE+D.T_GO+D.T_IN;ok(T>=2&&T<=3,'T='+T);const o={};let sw=false;for(let s=0;s<=T+.1;s+=.01)for(const d of[1,-1]){C.ride(s,d,o);ok(o.a>=0&&o.a<=1&&o.g>=0&&o.g<=1&&Math.abs(o.dy)<=D.TRAVEL_M+1e-9)}
 C.ride(D.T_GATE+D.T_GO-1e-6,1,o);ok(o.a>.99&&!o.sw);C.ride(D.T_GATE+D.T_GO+1e-6,1,o);ok(o.a>.99&&o.sw);C.ride(T,1,o);ok(o.end&&o.a===0&&Math.abs(o.dy)<1e-9);C.ride(NaN,1,o);eq(o.a,0)});
t('megálló nélkül minden a régi: a LE a platformon fúr; a lift nem szól közbe',()=>{const q=mk({max:100});q.g.sb.go('D');wait(q,400);ok(q.S.depth>1&&!q.L.seq&&q.L.n()===0,'d='+q.S.depth)});
t('bővítés: csak az elért mélységig, a pénzből; nem vonható vissza, nem csökken; pénz nélkül nincs vétel',()=>{const q=mk({cash:15e6});q.L.buy(1);eq(q.S.lf.n,1);near(q.S.cash,5e6,1);q.L.buy(0);eq(q.S.lf.n,1);q.S.cash=1e9;q.L.buy(1);eq(q.S.lf.n,2);const c=q.S.cash;q.L.buy(1);eq(q.S.lf.n,2);eq(q.S.cash,c)});
t('behúzás: a talapzaton megálló gépet a lift közepére húzza; távolabb nem',()=>{const q=mk({n:2});wait(q,200);near(Math.abs(q.S.x),q.D.NOSE,1e-6);const r=mk({n:2,x:-40});wait(r,200);eq(r.S.x,-40)});
t('menetdíj: negyede annak, amibe a saját üzemanyag kerülne lefelé kész aknában',()=>{const q=mk({n:2}),c=q.L.at(2,z=>({f:z.fm,p:z.f.p})),full=c.f*q.g.sb.PHYSDATA.DESCEND_FUEL_K*4000*c.p*q.g.sb.SRF.disc('fu');near(q.L.fare(2),full/4,1);ok(q.L.fare(1)<q.L.fare(2));q.S.cash=0;q.g.sb.go('D');eq(q.L.seq,null);eq(q.S.depth,0)});
t('le és fel: a választott megálló, üzemanyag nem fogy, a díj egyszer; lent csak jobbra; a gép nem zuhan; a FEL hazavisz',()=>{const q=mk({n:2}),S=q.S;wait(q,200);const f=S.fuel,c=S.cash,fare=q.L.fare(2);q.g.sb.go('D');let mx=0;for(let i=0;i<300;i++){q.g.frames(1);mx=Math.max(mx,q.L.O.a)}ok(mx>.9,'elsötétül: '+mx);
 eq(S.depth,4000);near(S.x,q.D.NOSE,1e-9);near(S.fuel,f,.01);/* csak az alapjárat */ok(S.cash>=c-fare-1);eq(S.lf.k,2);eq(S.tr,[['D',4000],['R',q.D.NOSE]]);
 q.g.sb.go('L');q.g.sb.go('D');wait(q,60);eq(S.depth,4000);near(S.x,q.D.NOSE,1e-9);ok(!q.g.sb.NET.falling);q.g.sb.go('R');wait(q,200);ok(S.x>q.D.HALL_W&&S.depth===4000,'x='+S.x);eq(S.lf.k,0);
 q.g.sb.go('idle');wait(q,20);q.g.sb.go('L');wait(q,900);near(S.x,q.D.NOSE,1e-6);eq(S.lf.k,2);q.g.sb.go('U');wait(q,300);eq(S.depth,0);near(Math.abs(S.x),q.D.NOSE,1e-6);eq(S.lf.k,0)});
t('gyenge páncéllal nem visz halálos mélységbe; a sekélyebb megálló választható',()=>{const q=mk({n:60,max:2e5,lv:4});wait(q,150);ok(!q.L.safe(60)&&q.L.safe(1));q.g.sb.go('D');eq(q.L.seq,null);q.S.lf.s=1;down(q);eq(q.S.depth,2000)});
t('a megálló csarnoka nem omlik be; menet közben az irányparancs hatástalan',()=>{const q=mk({n:1});wait(q,150);q.g.sb.go('D');q.g.frames(3);ok(q.L.seq);q.g.sb.go('R');ok(q.L.seq&&q.S.st==='idle');wait(q);const h=q.S.tn.find(g=>q.L.own(g));ok(h);ok(q.g.sb.CLP.safe(h));down(q);eq(q.S.tn.filter(g=>q.L.own(g)).length,1)});
t('régi és sérült mentés: lift nélkül indul, hibás adat javul',()=>{const q=mk();eq(q.L.n(),0);for(const v of[5,'x',[],{n:-3,s:9,k:9},{n:NaN},{n:1e9}]){q.S.lf=v;const s=q.L.st();ok(Number.isInteger(s.n)&&s.n>=0&&s.n<=q.D.MAX_N&&s.s<=s.n&&s.k<=s.n)}});
t('kártya: név, megálló, díj, bővítő gombok; a tábla neve LIFT',()=>{const q=mk({n:1,cash:1e9});const h=q.L.html();ok(/LIFT/.test(h)&&/2.000 m/.test(h)&&/LIFT\.buy\(0\)/.test(h));eq(q.g.sb.SRF.INFO.lift.n,'LIFT');ok(q.g.sb.SRF.todo('lift'));eq(q.g.sb.SRF.cost('lift'),1e7)});
t('felszín: a felső sáv a bázistól mért távolságot és a bázis irányát mutatja; a liftnél „Felszín”; lent a mélységet',()=>{const q=mk(),K=q.g.sb.CDK;q.S.x=0;eq(K.stData().depth,'Felszín');q.S.x=123.6;let d=K.stData();eq(d.depth,'123 m');ok(d.dl.startsWith('{i:arrL}'));q.S.x=-50;d=K.stData();eq(d.depth,'50 m');ok(/\{i:arr\}$/.test(d.dl));q.S.depth=500;d=K.stData();eq(d.depth,'500 m');eq(d.dl,'MÉLYSÉG')});
};
