'use strict';
/* Próbaverzió (docs/TERV_demo.md): mélységhatár, régi játékosok, mentések, zárt Sandbox; a teljes játékban nincs korlát */
module.exports=({group,t,eq,near,ok,boot})=>{
const fs=require('fs'),rd=f=>fs.readFileSync(__dirname+'/../'+f,'utf8'),mk=o=>boot(Object.assign({demo:1,seed:8},o)),DL=4000;
group('Z192) Próbaverzió');
t('melyik változat fut: fizetős csomag és natív app teljes; régi webes játékos teljes marad; új játékos próba, későbbi mentéssel is',()=>{const C=boot().sb.DEMOC,m=q=>Object.assign({},C.mode(q));
 eq(m({full:1,build:1,live:1}).on,false);eq(m({app:1,live:1}).on,false);eq(m({build:1,save:1}).on,true);eq(m({live:false}),{on:false,mark:null});
 eq(m({live:1,mark:null,save:true}),{on:false,mark:'1'});eq(m({live:1,mark:null,save:false}),{on:true,mark:'0'});eq(m({live:1,mark:'0',save:true}).on,true);eq(m({live:1,mark:'1',save:false}).on,false)});
t('megengedett út: normál, 0, határon, alatta, óriási és hibás bemenet',()=>{const c=boot().sb.DEMOC.cap;eq(c(100,5,DL),5);eq(c(3998,5,DL),2);eq(c(DL,5,DL),0);eq(c(5000,5,DL),0);eq(c(0,0,DL),0);eq(c(0,1e12,DL),DL);for(const v of[NaN,undefined,Infinity,-1])eq(c(10,v,DL),0);eq(c(NaN,5,DL),0)});
const deep=(g,d)=>{const S=g.T.S;g.engineOn();S.u.d=5;S.u.h=5;S.u.t=5;S.u.f=5;S.u.c=9;S.fuel=1e5;S.x=0;S.depth=S.max=d;S.tr=[['D',d]];S.tn=[[0,0,0,d]];S.set.auto=0;return S};
t('fúrás a próbában pontosan 4000 m-nél megáll, sérülés és veszteség nélkül; jön a kártya; újra LE sem visz lejjebb; felfelé és oldalra mehet',()=>{const g=mk(),S=deep(g,3995);let op=0;g.sb.DEMOUI.open=()=>{op++};const hp=S.hp;g.T.go('D');for(let i=0;i<60&&S.st!=='idle';i++)g.frames(50);
 near(S.depth,DL,1e-6);eq(S.st,'idle');g.frames(60);eq(op,1);near(S.hp,hp,1);g.T.go('D');g.frames(100);near(S.depth,DL,1e-6);eq(op,2);ok(S.max<=DL);near(S.tr.filter(q=>q[0]==='D').reduce((a,q)=>a+q[1],0),DL,.01);const L=g.sb.LIFT;ok(L.lim()<=2);
 });
for(const m of['U','L','R'])t('a határról '+m+' irányba el lehet fordulni, a ráhagyásnál nem mélyebben',()=>{const g=mk(),S=deep(g,DL);S.ahd='D';g.T.go(m);let mx=0;for(let i=0;i<(m==='U'?400:120);i++){g.frames(4,50);mx=Math.max(mx,S.depth)}ok(mx<=g.sb.DEMO.hard,'mx '+mx);ok(m==='U'?S.depth<DL-20:Math.abs(S.x)>15,m+' '+S.depth+' '+S.x+' '+S.st)});
t('a teljes játékban nincs korlát, kártya és menügomb',()=>{const g=boot({seed:8}),S=deep(g,3995);eq(g.sb.DEMO.on,false);g.T.go('D');for(let i=0;i<60&&S.depth<4003;i++)g.frames(50);ok(S.depth>4000.5,'d='+S.depth);eq(g.sb.DEMOUI.tag(),'');eq(g.sb.DEMO.floor(9e3),9e3);eq(g.sb.DEMO.refuse('{"max":9e5}'),null)});
t('zuhanás: a határ a szabadesés alja, a barlang nem húz lejjebb; a tartalék visszatesz',()=>{const g=mk(),S=deep(g,3900),b=g.sb;b.NET.bottom=()=>4300;const HD=b.DEMO.hard;eq(b.NET.floor(0,3900),HD);S.depth=HD;b.CAVG.gapAt=()=>50;eq(b.CAVG.should(),false);b.CAVG.settle(1);near(S.depth,HD,1e-9);
 S.depth=S.max=HD+10;S.tr=[['D',HD+10]];b.NET.falling=true;b.DEMO.guard();eq([S.depth,S.max,S.tr[0][1],b.NET.falling],[HD,HD,HD,false])});
t('mentés: a próbából a teljes játékba átvihető; mélyebb, Sandbox- és túloldali mentést a próba nem tölt be, a meglévő marad',()=>{const g=mk(),b=g.sb,f=boot();g.T.save();const cur=g.store.drillup1,w=o=>JSON.stringify({app:'drillup',v:1,data:Object.assign({cash:1},o)});
 for(const o of[{max:4061},{depth:9e4},{sbx:1},{won:1},{max:5,far:{sd:1}}])ok(b.DEMO.refuse(w(o)),JSON.stringify(o));eq(b.DEMO.refuse(w({max:4000})),null);eq(b.DEMO.refuse('nem json'),null);eq(b.DEMO.refuse('null'),null);
 b.impStr(w({max:5e4}));eq(g.store.drillup1,cur);ok(!b.SAVE_LOCK);g.T.S.cash=777;f.sb.impStr(b.Save.exportStr(g.T.S));eq(JSON.parse(f.store.drillup1).cash,777)});
t('Sandbox zárva: sem a menüből, sem a mentéshelyekről nem indul',()=>{const g=mk(),b=g.sb;eq(b.SBX.enter(),false);eq(b.SLOTS.go('x'),false);ok(!b.__reloaded&&g.T.S.sbx!==1);ok(!/SBX\.enter/.test(require('vm').runInContext('setBody()',b)))});
t('kártya és főmenü-gomb: üres boltcímnél nincs vásárlás gomb; exportálás és folytatás van',()=>{const b=mk().sb,h=b.DEMOUI.html();ok(/data-a="exp"/.test(h)&&/data-a="x"/.test(h));eq(/data-a="buy"/.test(h),!!b.DEMODATA.URL);ok(!/undefined|NaN/.test(h));ok(/dmT/.test(b.DEMOUI.tag()));b.DEMOUI.isOpen=true;ok(b.NAT.back());eq(b.DEMOUI.isOpen,false)});
t('bekötés: listák; a letölthető csomagok teljesek; az élő webre csak a LIVE kapcsolóval kerül ki',()=>{const h=rd('index.html'),s=rd('sw.js');for(const f of['data/demo.js','core/game/demo.js','js/demo.js','ui/screens/demo.js','ui/screens/demo.css'])ok(h.includes('"'+f+'"')&&s.includes("'"+f+"'"),f);ok(/window\.FULLBUILD=1/.test(rd('mobile/copy-web.js')));const D=boot().sb.DEMODATA;ok(!D.LIVE||/^https:\/\//.test(D.URL),'élesben kell a bolt címe')});
};
