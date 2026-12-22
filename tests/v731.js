'use strict';
/* v7.31 (Straszi): a depó csak izometrikus (a régi felülnézet törölve); a rajzhiba naplózva, a Pixi-depó kikapcsol, a C2D-dioráma rajzol tovább. */
module.exports=({group,t,eq,near,ok,boot})=>{
const rd=f=>require('fs').readFileSync(__dirname+'/../'+f,'utf8');
const ex=f=>require('fs').existsSync(__dirname+'/../'+f);
group('Z148) v7.31 – depó: csak izometrikus nézet');
t('felülnézet törölve: nincs js/depottop.js, js/depotmach.js, nincs az index.html és az sw.js listájában, nincs DT és DM',()=>{const g=boot(),h=rd('index.html'),sw=rd('sw.js');
 for(const f of['js/depottop.js','js/depotmach.js']){ok(!ex(f),'fájl: '+f);ok(!h.includes(f),'index: '+f);ok(!sw.includes(f),'sw: '+f)}ok(!g.sb.DT&&!g.sb.DM,'globális');ok(!/DT\.paint/.test(String(g.sb.DG.paint)))});
t('rajzhiba: naplóba kerül, a Pixi-depó kikapcsol, a következő próba a Canvas2D-diorámával megy; nincs felülnézetre váltás',()=>{const g=boot(),sb=g.sb,HD=sb.HDEP,G=sb.GDEP;
 const p0=HD.paint;let n=0;HD.paint=function(){n++;if(n===1)throw new Error('teszt-hiba')};const bad0=G?G.bad:'';if(G)G.bad='';
 const L=sb.DLOG,n0=L?L.n:0;sb.DG.paint(.016);HD.paint=p0;eq(n,2,'egy újrapróba');eq(HD.err,'teszt-hiba');if(G)ok(/^paint: teszt-hiba/.test(G.bad),'Pixi-depó ki: '+G.bad);if(L)ok(L.n>n0,'naplózva');
 if(G)G.bad=bad0;ok(/HD\.paint\(dt\)/.test(String(sb.DG.paint)))});
t('nagyítás: csak befelé – az alapnézet (ZMIN = 1) a legkisebb, a csippentés/görgő nem visz kijjebb, a gomb „Alapnézet” (HU/EN)',()=>{const g=boot(),C=g.sb.HCAM,D=g.sb.THEMEDATA.HDEP;eq(D.ZMIN,1);ok(D.ZMAX>D.ZNEAR&&D.ZNEAR>D.ZMIN);
 C.ok=true;C.z=C.uz=1;C.bw=400;C.bh=400;C.k=1;C.s0=10;C.zoomAt(200,200,.25);eq(C.z,1,'nem megy kijjebb');C.zoomAt(200,200,100);eq(C.z,D.ZMAX,'befelé a legnagyobbig');C.zoomAt(200,200,0);ok(C.z>=D.ZMIN&&C.z<=D.ZMAX);C.zoomAt(200,200,NaN);ok(Number.isFinite(C.z));
 C.uz=2;C.toggle();eq(C.uz,D.ZMIN,'a gomb az alapnézetre ugrik');const src=require('fs').readFileSync(__dirname+'/../js/hd2dcam.js','utf8');ok(!/L\('Áttekintés'/.test(src)&&/L\('Alapnézet','Base view'\)/.test(src));
 ok(/"Alapnézet":"Base view"/.test(require('fs').readFileSync(__dirname+'/../js/i18n_en2.js','utf8')))});
const noGC=(b,w)=>{b=String(b);b=b.slice(b.indexOf('{')).replace(/\/\*[\s\S]*?\*\//g,'').replace(/\/\/[^\n]*/g,'');const m=b.match(/=>|\bnew\b|\[\]|`|\bfunction\b|\+\s*'|'\s*\+|\.map\(|\.filter\(|\.forEach\(|\.slice\(|\.concat\(|\.push\(/);ok(!m,'zero-GC: '+w+(m?' → '+m[0]:''))};
t('éjjeli hiba: a Pixi-depó lámpafénye nem hivatkozik nem létező változóra (cg) – emiatt jött elő telefonon a felülnézet',()=>{ok(!/\*a\*cg\)/.test(rd('js/hd2ddepot.js')));ok(/LAMP_HEAD\[2\]\*a\*lg\)/.test(rd('js/hd2ddepot.js')))});
t('DOCK: kirakodáskor a gép rátolat (REST_DX -> 0), kinyitja az ajtót, ürít, a végén becsuk és visszaáll; rövid kirakodásnál is legalább DUMP_MIN_S',()=>{const g=boot(),K=g.sb.DOCK,D=g.sb.DOCKDATA;ok(Object.isFrozen(D));K.reset();
 near(K.off(),D.REST_DX,1e-9);eq(K.ph,0);const run=(s,j)=>{for(let i=0;i<Math.round(s*60);i++)K.step(1/60,j)};run(.5,false);eq(K.ph,0,'kirakodás nélkül áll');
 run(.1,true);eq(K.ph,1,'tolat');ok(K.moving());const o1=K.off();run(.5,true);ok(K.off()<o1,'közeledik');run(D.MOVE_S,true);eq(K.ph,2);near(K.off(),0,1e-9,'a színnél');run(D.DOOR_S+.1,true);eq(K.door,1);eq(K.dump,1,'ürít');
 run(.2,false);eq(K.ph,2,'DUMP_MIN_S-ig még ürít');run(D.DUMP_MIN_S+D.DOOR_S+.2,false);eq(K.door,0);eq(K.ph,3);eq(K.dump,0);run(D.MOVE_S+.1,false);eq(K.ph,0);near(K.off(),D.REST_DX,1e-9,'vissza a pihenőhelyre');
 K.reset();run(.3,true);run(.2,false);eq(K.ph,3,'menet közben elmaradó kirakodás: visszaáll');run(.1,true);eq(K.ph,1,'újra tolat');
 for(const v of[NaN,Infinity,-Infinity,-1,0,1e9]){K.step(v,true);ok(Number.isFinite(K.off())&&K.off()>=0&&K.off()<=D.REST_DX+1e-9,'off '+v);ok(K.door>=0&&K.door<=1)}
 noGC(K.step,'DOCK.step');noGC(K.off,'DOCK.off')});
t('FDRY: hevítés -> csapolás -> az üst a formák fölé -> öntés -> vissza; formánként hő 1 … 0, üres forma −1; hibás bemenetre véges; nem foglal',()=>{const g=boot(),F=g.sb.FDRY,D=g.sb.DOCKDATA,C=D.CYCLE_S;
 const seq=[];for(let u=0;u<1;u+=.01){const p=F.at(C*3+u*C);if(seq[seq.length-1]!==p)seq.push(p);ok(F.k>=0&&F.k<=1);ok(Number.isFinite(F.y))}eq(seq.join(''),'01234');
 let pours=0;for(let u=0;u<1;u+=.002){F.at(u*C+C);if(F.pour>=0){pours++;ok(F.pour<D.MOLDS);ok(F.tilt>.25)}}ok(pours>0,'önt');
 eq(F.heat(0,0),-1,'az elején üres');const tp=C*(D.PH[2]+(D.PH[3]-D.PH[2])/D.POUR_PER);near(F.heat(F.mold(0,0),tp+.01),1,.01,'frissen öntött');near(F.heat(F.mold(0,0),tp+D.COOL_S*.5),.5,.02,'félig hűlt');
 {const h=F.heat(F.mold(0,0),tp+D.COOL_S*.9);ok(h>=0&&h<.2,'majdnem kihűlt: '+h)}for(let i=0;i<D.MOLDS;i++){const h=F.heat(i,1e5);ok(h>=0&&h<=1,'hő '+i)}
 for(const v of[NaN,Infinity,-Infinity,-5]){F.at(v);ok(Number.isFinite(F.y)&&Number.isFinite(F.k)&&Number.isFinite(F.tilt));const h=F.heat(2,v);ok(h===-1||(h>=0&&h<=1))}
 noGC(F.at,'FDRY.at');noGC(F.heat,'FDRY.heat');noGC(F.mold,'FDRY.mold')});
t('bekötés: data/depotdock.js, js/depotdock.js, js/hd2dshed.js, js/hd2dfoundry.js – az index.html-ben a js/hd2dplant.js után, az sw.js listájában; a rajz nem foglal; VER 7.31, drillup-v257',()=>{const g=boot(),h=rd('index.html'),sw=rd('sw.js'),F=['data/depotdock.js','js/depotdock.js','js/hd2dshed.js','js/hd2dfoundry.js'];
 let last=h.indexOf('src="js/hd2dplant.js"');ok(last>0);for(const f of F){const i=h.indexOf('src="'+f+'"');ok(i>last,'sorrend: '+f);last=i;ok(sw.includes("'"+f+"'"),'sw: '+f)}ok(last<h.indexOf('src="js/hd2ddepot.js"'));
 for(const m of['depotdock','hd2dshed','hd2dfoundry'])ok(g.sb.MODS.includes(m),m);noGC(g.sb.HSHED.dyn,'HSHED.dyn');noGC(g.sb.HFDRY.dyn,'HFDRY.dyn');noGC(g.sb.HFDRY.lights,'HFDRY.lights');
 const hd=rd('js/hd2ddepot.js');ok(/DOCK\.step\(dt,job\);MOX=DOCK\.off\(\)/.test(hd),'a gép tolat');ok(/x=m\[0\]\+MOX/.test(hd));ok(/L\('Ürítő','Unloading'\)/.test(hd)&&/L\('Öntöde','Foundry'\)/.test(hd),'táblák HU/EN');
 const gd=rd('js/gfxdepot.js');ok(/S\.addChild\(GDEP\.mach\)/.test(gd)&&/m\[0\]\+mo\+m\[2\]\*mh/.test(gd),'Pixi: a gép a képkockánkénti színpadon, eltolva');ok(/FOCUS_UNL/.test(rd('js/hd2dcam.js')),'kirakodáskor a kamera a gépre közelít');
 ok(/VER='7\.31'/.test(h));ok(sw.includes("V='drillup-v257'"))});
t('depó-rajz hibátlan kirakodás közben és öntési ciklus alatt (minden szinten), a gép a végén a pihenőhelyén',()=>{const g=boot(),S=g.T.S,sb=g.sb;g.T.tab=3;sb.DOCK.reset();for(const l of[0,6]){S.bd={s:l,b:l,v:l,m:l};S.cg={'Kőszén':400};sb.DEP.job=true;eq(g.frames(40,100).length,0);sb.DEP.job=false;eq(g.frames(60,100).length,0)}ok(!sb.DG.err,sb.DG.err);ok(!sb.HDEP.err,sb.HDEP.err)});
};
