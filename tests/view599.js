'use strict';
/* v5.99: zuhanás – méter a gödör aljáig; közeli kamera fúráskor; egységes szint/mennyiség-jelvények (Z46). */
module.exports=({group,t,eq,near,ok,boot})=>{
const vm=require('vm'),fs=require('fs'),rd=f=>fs.readFileSync(__dirname+'/../'+f,'utf8');
group('Z46) v5.99: zuhanás-méter, közeli kamera, szint-jelvények');
const deep=(o={})=>{const g=boot(),T=g.T,S=T.S;g.engineOn();S.x=0;S.depth=o.d||200;S.tn=o.tn||[[0,0,0,S.depth]];S.tr=[['D',S.depth]];S.fuel=5e4;S.cg={};S.set.sc=1;S.set.auto=0;S.st='idle';return g};
t('zuhanás: a fékszámláló állapota a talajig hátralévő métert is adja; a dob-kijelző a forrásban',()=>{const g=deep({d:20,tn:[[0,0,0,600]]}),S=g.T.S,N=g.sb.NET;S.st='D';let st=null;for(let i=0;i<200&&!N.falling;i++)g.frames(1,30);ok(N.falling,'zuhan');g.frames(3,30);st=g.sb.CDK.ctState();ok(st.m!=null&&isFinite(st.m)&&st.m>0,'méter: '+JSON.stringify(st));near(st.m,N.floor(S.x,S.depth)-S.depth,1);
 const sc=rd('js/drillui.js');ok(/CDK\.fallTx/.test(rd('js/tunnels.js'))&&/fallTx=function/.test(sc),'a méter a sebesség mellett látszik');ok(/#mmap\.fall\{top:60px\}/.test(require('./css').legacy()),'a minitérkép a sáv alá húzódik')});
t('nem zuhanó gépnél nincs méter; ismeretlen/NaN állapot nem töri a számlálót',()=>{const g=deep(),st=g.sb.CDK.ctState();eq(st.k,'idle');ok(st.m==null)});
const cam=g=>g.sb.CAM;
t('közeli kamera: föld alatt, veszély nélkül 2×; a felszínen és a bázison 1×; távoli nézetben 0,55×; kikapcsolva 1×',()=>{const g=deep(),C=cam(g),S=g.T.S;S.mode='drill';S.st='D';vm.runInContext('HEAT=0',g.sb);C.hold=0;C.ack=1;eq(C.target(.016),2);
 S.depth=0;eq(C.target(.016),1);S.depth=200;S.set.far=1;near(C.target(.016),.55,1e-9);S.set.far=0;S.set.ccam=0;eq(C.target(.016),1);S.set.ccam=1;C.hold=0;C.ack=1;eq(C.target(.016),2)});
t('közeli kamera: kemény kőzetnél, zuhanáskor, csörlőnél visszatávolít, és a veszély után CLOSE_HOLD_S-ig kint marad',()=>{const g=deep(),C=cam(g),S=g.T.S;S.mode='drill';S.st='D';vm.runInContext('HEAT=1',g.sb);C.hold=0;C.ack=1;eq(C.target(.016),1);eq(C.why,'hard');
 vm.runInContext('HEAT=0',g.sb);let z=1;for(let i=0;i<60;i++)z=C.target(.05);eq(z,1,'3 mp után még kint');for(let i=0;i<40;i++)z=C.target(.05);eq(z,2,'5 mp után újra közel');
 g.sb.NET.falling=true;C.ack=1;eq(C.target(.016),1);eq(C.why,'fall');g.sb.NET.falling=false});
t('közeli kamera: akadály a fúrás irányában (kész járat, keményebb réteg) távolít; haladás módban a saját járat nem akadály',()=>{const g=deep({d:200,tn:[[0,0,0,200],[0,215,0,260]]}),C=cam(g),S=g.T.S;S.mode='drill';S.st='D';vm.runInContext('HEAT=0',g.sb);C.ack=1;C.hold=0;C.target(.016);eq(C.why,'tunnel');
 S.mode='travel';C.ack=1;C.hold=0;C.target(.016);ok(C.why!=='tunnel')});
const hazG=(o)=>{const g=deep(),S=g.T.S,C=cam(g);S.mode='drill';S.st='D';vm.runInContext('HEAT=0',g.sb);Object.assign(g.sb.GM.ens(),{rb:0,cv:0,gp:0,wi:0},o);C.hold=0;C.ack=1;return g};
for(const [nev,o] of [['kőzetütés, sárga',{rb:.5}],['kőzetütés, piros',{rb:.8}],['falösszenyomódás, sárga',{cv:31}],['falösszenyomódás, piros',{cv:80}],['gáz, sárga',{gp:300}],['gáz, piros',{gp:800}],['gáz és víz együtt',{gp:800,wi:50}]])
 t('közeli kamera: '+nev+' – visszatávolít (haz)',()=>{const C=cam(hazG(o));eq(C.target(.016),1);eq(C.why,'haz')});
t('közeli kamera: csak vízbetörésnél, küszöb alatt és hibás (NaN) értéknél nem távolít',()=>{for(const o of [{wi:900},{rb:.49,cv:30,gp:299},{rb:NaN,cv:NaN,gp:NaN}]){const C=cam(hazG(o));eq(C.target(.016),2,JSON.stringify(o));eq(C.why,'')}});
t('HZH.haz: ugyanazt a szintet adja, mint a veszélylista (lamps), és nem hoz létre objektumot',()=>{for(const o of [{},{rb:.5},{rb:.75},{cv:30.5},{cv:75},{gp:300},{gp:700},{wi:900},{rb:.5,gp:700}]){const H=hazG(o).sb.HZH;
  eq(H.haz(),Math.max(...H.lamps(H.vals()).filter(l=>l.k!=='water').map(l=>l.lv)),JSON.stringify(o))}
 const H=hazG({gp:800}).sb.HZH;H.vals=H.lamps=()=>{throw new Error('foglaló hívás')};eq(H.haz(),2)});
t('közeli kamera alatt a koppintás a nagyításon át talál (LOOK.map), a zoom véges és a képkocka hibátlan',()=>{const g=deep(),C=cam(g),S=g.T.S;C.z=2;const m=g.sb.LOOK.map(200,100);near(m[0],100/(g.sb.LOOK.z||1),1e-9);S.st='D';eq(g.frames(40,30),[]);ok(isFinite(C.z)&&C.z>=.5&&C.z<=2.01)});
t('LVB.html: pöttyök a szintig, fölötte sáv; n/N; rossz bemenet véges; mennyiség-címke színezve',()=>{const g=boot(),B=g.sb.LVB;let h=B.html({lv:2,max:3,tag:'5 szonda',k:'ok'});eq((h.match(/<s class="on">/g)||[]).length,2);eq((h.match(/<s[ >]/g)||[]).length,3);ok(/2\/3/.test(h)&&/<em class="ok">5 szonda<\/em>/.test(h));
 h=B.html({lv:7,max:20});ok(/lvs/.test(h)&&/7\/20/.test(h)&&/width:35\.0%/.test(h));h=B.html({lv:NaN,max:3});ok(/0\/3/.test(h));h=B.html({lv:9,max:3});ok(/3\/3/.test(h)&&/class="mx"/.test(h));h=B.html({tag:"x"});ok(!/\d\/\d/.test(h))});
t('Modulok fül: minden modul sorában jelvény (szeizmográf, olajmezők, labor, testreszabás, generátor), lenyitás nélkül',()=>{const g=boot(),X=g.sb,G=X.GEO.ens();G.sz.lv=2;G.sz.stock=3;G.lab.lv=1;G.lab.n=4;X.BP.sub='m';const h=X.BP.html();const n=(h.match(/class="lvb/g)||[]).length;ok(n>=5,'jelvények: '+n);ok(/2\/3/.test(h)&&/3 szonda/.test(h)&&/4 minta/.test(h)&&/feloldva/.test(h)&&/kút/.test(h));ok(!/<span class="mu">2\/3<\/span>/.test(h),'a régi n/3 felirat helyett');
 const c=X.PNT.cnt();ok(c[0]>=1&&c[1]>c[0])});
t('Gépészet gombjai n/N szinttel; Fúrófej-raktár, Lánctalp jelvénnyel, a Depó csempéin szint-szöveg; fájllisták',()=>{const g=boot(),X=g.sb;X.BP.sub='g';ok(/class="wpft"><em>\d+\/\d+</.test(X.BP.html()));ok(/LVB\.html\(\{lv:S\.hs\.length,max:MAXS/.test(rd('js/bits.js')));ok(/LVB\.html\(\{lv:o\.m\+1,max:MAT\.length/.test(rd('js/tracks.js')));if(X.TRK)ok(/class="lvb/.test(X.TRK.html()));ok(/Lv \d/.test(X.DX.strip()));
 ok(rd('sw.js').includes("'js/lvbadge.js'")&&require('./css').page().includes('<script src="js/lvbadge.js"></script>'));const en=rd('lang/en.js');ok(en.includes('{i:camera} Közeli kamera fúráskor'))});
};
