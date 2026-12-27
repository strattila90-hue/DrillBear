'use strict';
/* v7.82: Saknussemm barlangja (data/saknussemm.js, js/caves.js, render/saknussemm.js) */
module.exports=({group,t,eq,ok,boot})=>{
group('Z202) v7.82: Saknussemm barlangja');
const rd=f=>require('fs').readFileSync(require('path').join(__dirname,'..',f),'utf8');
const at=(g,x,d)=>g.sb.CAV.near(x-2,x+2,d-2,d+2).filter(c=>c.t==='sak');
t('egyetlen, mentésenként rögzített hely 142 km-en, 120–260 m-re; mindkét oldal előfordul',()=>{const g=boot(),C=g.sb.CAV,D=g.sb.SAKDATA,seed=C.seed;let l=0,r=0;for(let i=1;i<60;i++){C.seed=()=>i*7919;const a=C.sak(),b=C.sak();eq([a.x,a.d],[b.x,b.d]);ok(Math.abs(a.x)>=D.X_M[0]&&Math.abs(a.x)<=D.X_M[1]);eq(a.d,142e3);a.x<0?l++:r++}C.seed=seed;ok(l>5&&r>5,l+'/'+r);
 const s=C.sak();eq(at(g,s.x,s.d).length,1);eq(at(g,s.x,s.d-200).length,0);eq(at(g,s.x+400,s.d).length,0);eq(C.near(-5000,5000,0,130e3).filter(c=>c.t==='sak').length,0)});
t('nyom: 140 km-ig nincs, ott egyszer üzen, jó irányt és távolságot mond, mélyebbről is jár; hibás mélység ártalmatlan',()=>{const g=boot(),S=g.T.S,C=g.sb.CAV,s=C.sak();S.x=0;for(const d of[0,NaN,139990]){S.depth=d;C.check();eq(C.clue(),'');ok(!S.skc)}
 S.depth=140e3;const n=()=>S.log.filter(q=>q.includes('Régi vésés')).length;C.check();eq(n(),1);C.check();eq(n(),1);eq(S.skc,1);const q=C.clue();ok(q.includes(s.x<0?'balra':'jobbra'));ok(Math.abs(+q.match(/kb\. (\d+) m/)[1]-Math.abs(s.x))<=5,q);ok(q.includes(g.sb.SAKDATA.D_M/1e3+' km'));
 S.x=s.x*3;ok(C.clue().includes(s.x<0?'jobbra':'balra'));S.x=NaN;ok(!/NaN/.test(C.clue()));S.x=0;ok(C.html().includes('Régi vésés'));S.depth=10;ok(C.html().includes('Régi vésés'),'a felszínen is olvasható')});
t('felfedezés: egyszeri, rögzített jutalom; a nyom eltűnik; a naplóban mélységgel és a barlangok között',()=>{const g=boot(),S=g.T.S,C=g.sb.CAV,s=C.sak();S.skc=1;S.x=s.x;S.depth=s.d;const c0=S.cash;C.check();eq(S.cash-c0,150e6);eq(S.cav.sak,1);C.check();eq(S.cash-c0,150e6);eq(C.clue(),'');ok(!C.html().includes('Régi vésés')&&C.html().includes(C.T.sak.n));
 const e=g.sb.LOGB.entries().find(q=>q.k==='cv:sak');eq([e.kind,e.cat,e.d],['cave','mythic',142e3]);eq(g.sb.REL.list.length,12)});
t('a túloldalon nincs ott, nyom sem jár érte',()=>{const g=boot(),S=g.T.S,C=g.sb.CAV,s=C.sak();g.sb.FAR.side=()=>1;eq(at(g,s.x,s.d).length,0);S.x=s.x;S.depth=s.d;C.check();ok(!S.cav.sak&&!S.skc);eq(C.clue(),'')});
t('a barlang belsejében szabad tér van, a gép áthalad rajta; a rajz hiba nélkül fut',()=>{const g=boot(),C=g.sb.CAV,s=C.sak();ok(C.ahead(s.x,s.d,1,0)>25);ok(C.edge(s.x,s.d));const S=g.T.S;S.x=s.x;S.depth=s.d;g.frames(5,30);eq(g.sb.DBG&&g.sb.DBG.err||'','')});
t('mind a 12 nyelven: név, leírás és a nyom mindkét iránya; a távolság megmarad',()=>{for(const l of['en','de','sk','cs','uk','ar','zh','ja','hi','es','ru']){const g=boot({store:{du_lang:l}}),I=g.sb.I18N,E=boot({store:{du_lang:'en'}}).sb.I18N,C=g.sb.CAV,S=g.T.S;S.depth=140e3;S.skc=1;const L=[C.T.sak.n,C.T.sak.t];for(const x of[-900,900]){S.x=x;L.push(C.clue())}ok(L[2]!==L[3]);
  for(const s of L){const r=I.tr(s);ok(r!==s&&!/Régi|barlangja|Kopott|vezet/.test(r),l+': '+r);if(l!=='en')ok(r!==E.tr(s)&&!/Old carving|Someone|worn|left|right/.test(r),l+' angol: '+r);const m=s.match(/kb\. (\d+) m/);if(m)ok(r.replace(/[.,\s\u00a0\u202f]/g,'').includes(m[1]),l+' szám: '+r)}}});
t('szkriptsor és sw-lista',()=>{const h=rd('index.html'),sw=rd('sw.js');for(const f of['data/saknussemm.js','render/saknussemm.js']){ok(h.indexOf(f)>0&&h.indexOf(f)<h.indexOf('js/caves.js'),f);ok(sw.includes("'"+f+"'"),'sw '+f)}});
t('a beszámolók gyűjtési díját a Verne-kártyák nem hozzák előbbre',()=>{const g=boot(),S=g.T.S,GL=g.sb.GL;S.gl=[];S.sty=[1,2,3,4,25,26,27,28,29,30,31,32];eq(GL.sn(),4);GL.check();ok(!GL.has('c5')&&!GL.has('c10'));S.sty.push(5);GL.check();ok(GL.has('c5')&&!GL.has('c10'));S.sty=null;eq(GL.sn(),0)});
t('felfedezés-jelenet: a címben az ikonjelölő ép, csak a név nagybetűs',()=>{const c=rd('js/cutscene.js');ok(c.includes("(o.ic?o.ic+' ':'')+L(o.n||TT[CUT.k]).toUpperCase()"));ok(!/\+L\(o\.n\|\|TT\[CUT\.k\]\)\)\.toUpperCase/.test(c));ok(/ty==='sak'/.test(c))});
};
