'use strict';
/* v7.53: a fúrás tempóját a fej adja (data/pace.js, core/physics/pace.js, js/pace.js); időgyorsítás csak Sandboxban. */
const fs=require('fs'),path=require('path'),vm=require('vm');
module.exports=({group,t,eq,near,ok,boot})=>{
const rd=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8'),G=o=>boot(Object.assign({pace:1},o));
const run=(lv,o={})=>{const g=G(),S=g.T.S,d=o.d||5;for(const k in S.u)S.u[k]=lv;S.hf=lv;S.hw=0;g.engineOn();S.fuel=1e9;S.hp=100;S.set.auto=0;S.set.sc=o.sc||60;if(o.sbx)S.sbx=1;S.depth=S.max=d;S.x=0;S.tn=[[0,0,0,d]];S.tr=[['D',d]];
 g.T.go('D');g.frames(70);S.cg={};S.st='D';const a=S.depth,f=S.fuel;for(let i=0;i<30;i++){S.cg={};g.frames(1)}return{v:(S.depth-a)/(30*.0167),kgm:(f-S.fuel)/(S.depth-a),g}};
group('Z175) v7.53: a tempót a fúrófej adja');
t('PACEP: kezdő fej 1 m/s, legjobb 65 m/s, közte egyenletes arány; keményebb kőzet lassabb; 0 és hibás bemenet véges',()=>{const P=G().sb.PACEP;
 near(P.bit(0,10),1,1e-9);near(P.bit(9,10),65,1e-9);const q=P.bit(1,10);for(let f=1;f<10;f++)near(P.bit(f,10)/P.bit(f-1,10),q,1e-9);ok(q>1.5&&q<1.7);
 eq(P.rock(0),1);ok(P.rock(1)<P.rock(.5)&&P.rock(1)>.3);eq(P.power(0,5),0);eq(P.power(5,0),1);near(P.power(5,5),1,1e-12);ok(P.power(1e-9,5)>=.4);ok(P.power(1e9,1)<=1.2);
 for(const a of[[0,10,0,0,0,0],[NaN,10,NaN,NaN,NaN,NaN],[1e9,10,1e9,1e9,1e-9,1e9],[-5,1,-1,-1,-1,-1]]){const v=P.speed(...a);ok(Number.isFinite(v)&&v>=0&&v<200,'v='+v)}});
t('a játékban mérve: kezdő fej ~1 m/s, legjobb a 40 m/s-os felső határ alatt (v7.97), minden szint gyorsabb az előzőnél',()=>{const v=[];for(let l=0;l<10;l++)v.push(run(l).v);
 ok(v[0]>.7&&v[0]<1.1,'kezdő: '+v[0]);ok(v[9]>36&&v[9]<40,'legjobb: '+v[9]);for(let l=1;l<10;l++)ok(v[l]>v[l-1]*(l<8?1.3:1.08),l+'. szint: '+v[l-1]+' -> '+v[l])});
t('normál játékban az S.set.sc (régi mentés) hatástalan; Sandboxban gyorsít',()=>{const a=run(3,{sc:1}).v,b=run(3,{sc:3600}).v;near(a,b,.05);
 const c=run(3,{sc:60,sbx:1}).v,d=run(3,{sc:600,sbx:1}).v;ok(d>c*7&&d<c*12,'sandbox ×10: '+c+' -> '+d);const g=G(),S=g.T.S;S.sbx=1;S.set.sc=1;eq(g.sb.PACE.scale(),60);S.set.sc=NaN;eq(g.sb.PACE.scale(),60)});
t('az üzemanyag időre fogy: a kezdő gép egy tankkal messzebb jut, mint a fizikai sebességgel; a gyors gép méterenként sem fogyaszt többet',()=>{
 for(const l of[0,3,5]){const r=run(l),c=r.g.T.S,b=r.g.sb,cc=vm.runInContext('calc()',b),old=cc.fr/b.WOB.last.v;ok(r.kgm<=old*1.02,l+': '+r.kgm+' <= '+old);if(!l)ok(r.kgm<old*.4,'kezdő: '+r.kgm+' / '+old)}});
t('legnagyobb mélység, 100%-os kopás, álló motor: véges, nem negatív, nincs hiba',()=>{const g=G(),S=g.T.S;for(const k in S.u)S.u[k]=9;S.hf=9;g.engineOn();S.fuel=1e9;S.sbx=1;S.depth=S.max=6370900;S.tr=[['D',6370900]];S.tn=[[0,0,0,6370900]];g.T.go('D');eq(g.frames(200),[]);ok(Number.isFinite(S.depth)&&S.depth<=6371000);
 const h=G(),Q=h.T.S;h.engineOn();Q.hw=100;Q.depth=50;Q.tr=[['D',50]];h.T.go('D');eq(h.frames(60),[]);ok(Number.isFinite(Q.depth)&&Number.isFinite(Q.fuel))});
t('beállítás: az időgyorsítás választó csak Sandboxban látszik; fájlok a listákban',()=>{const g=G(),S=g.T.S,h=()=>vm.runInContext('setBody()',g.sb);ok(!h().includes('S.set.sc'));S.sbx=1;ok(h().includes('S.set.sc')&&h().includes('value="600"'));
 for(const f of['data/pace.js','core/physics/pace.js','js/pace.js']){ok(rd('index.html').includes('"'+f+'"'),f);ok(rd('sw.js').includes("'"+f+"'"),'sw '+f)}ok(!/S\.set\.sc/.test(rd('js/warn.js')))});
t('kanyar az új tempóval: kezdő, közepes és legjobb fejjel is végigér, nem szakad meg, utána fúr tovább',()=>{for(const[l,a,b,lim]of[[1,'D','R',35],[4,'R','D',14],[9,'D','L',8]]){const g=G({seed:8}),S=g.T.S,X=g.sb,d=l>3?671:120;
 for(const k in S.u)S.u[k]=l;S.hf=l;S.hw=0;g.engineOn();S.set.auto=0;S.set.grid=1;S.set.arc=0;S.x=0;S.depth=S.max=d;S.tn=[[0,0,0,d,1]];S.tr=[['D',d]];if(a==='R'){S.tn.push([0,d,60,d,1]);S.tr.push(['R',60]);S.x=60}S.st='idle';S.ahd=a;
 const F=n=>{for(let i=0;i<n;i++){S.fuel=g.T.tank();S.hp=100;S.cg={};S.hw=0;eq(g.frames(1,1000/60),[])}};g.T.go(a);F(60);const ab=X.LK.last.ab;g.T.go(b);let n=0,seen=0;while(n<lim*60){F(1);n++;if(X.ARC.pl||X.LK.on)seen=1;else if(seen)break}
 ok(seen,'indult');ok(n<lim*60,l+'. fej: '+(n/60).toFixed(1)+' s');eq(X.LK.last.ab,ab);const x=S.x,y=S.depth;F(60);ok(Math.hypot(S.x-x,S.depth-y)>.8,l+'. fej továbbfúr')}});
t('koppintásos nagyítás: a mélyben nincs, a felszínen bekapcsolt nagyítás leereszkedéskor megszűnik; a filmes kamera marad',()=>{const g=boot(),Z=g.sb.ZM,S=g.T.S;S.st='idle';S.depth=0;Z.au=1;Z.t=1;Z.toggle();eq(Z.t,Z.MAX,'felszínen él');
 S.depth=2744;S.tn=[[0,0,0,2744,1]];S.tr=[['D',2744]];g.frames(90,16.7);eq(Z.t,1);eq(Z.z,1);Z.toggle();eq(Z.t,1,'mélyben nem nagyít');const C=g.sb.CIN,o=C.on;C.on=true;ok(Z.can());C.on=o;eq(Z.can(),false)});
};
