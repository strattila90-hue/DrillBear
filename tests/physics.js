'use strict';
/* v5.91: a fizikai mag tesztjei (CLAUDE.md 4.3): normál eset, 0-ás bemenet, szélsőérték; SI-adatok, allokációmentes calc(o),
   fix időlépés (képfrissítéstől független haladás), NaN-védelem. Futtatás: npm test (a tests/run.js hívja). */
const vm=require('vm');
module.exports=({group,t,eq,near,ok,boot})=>{
const fin=o=>{for(const k of['v','fr','fm','vu','fh','vh'])if(!Number.isFinite(o[k]))throw new Error(k+' nem véges: '+o[k])};
// a v5.90-es calc() képletei változatlanul, megjelenítési egységekben (MW, MJ, GPa) – ehhez hasonlítjuk az SI-s magot
const legacy=(pm,d0,f,L3,P,m,G,A)=>{const d1=d0[1]*pm,e=L3*(1+P/100);return{v:Math.min(3,d1/(e*A)),fr:d0[1]/(d0[2]*f.e),fm:m*G/(.5*d0[2]*f.e*1e6),vu:Math.min(5,d1*1e6*.5/(m*G)),fh:m*G/(.5*d0[2]*f.e*1e6)*.1,vh:Math.min(5,d1*1e6*.5/(m*G*.1))}};
const rel=(a,b,m)=>{if(!(Math.abs(a-b)<=1e-12*Math.max(1,Math.abs(b))))throw new Error((m||'')+' várt ≈ '+b+' kapott: '+a)};

group('Z30) v5.91: fizikai mag (core/physics, data/) – SI, numerikus védelem, fix időlépés');
t('DRILL.motion normál eset: SI-ben ugyanazt adja, mint a régi (MW/MJ/GPa) képlet',()=>{const g=boot(),X=g.sb,K=X.PHYSDATA,U=X.UNIT,o={};
 const d0=['x',1.5,.15,'coal',35,0],f={e:24},L3=90,P=.5,m=4e4;X.DRILL.motion(o,d0[1]*U.MW,d0[1]*U.MW,d0[2],f.e*U.MJ,L3*U.MJ,P*U.GPA,m);fin(o);
 const r=legacy(1,d0,f,L3,P,m,K.G,K.FACE_AREA_M2);for(const k in r)rel(o[k],r[k],k)});
t('DRILL.motion 0-ás bemenetek: 0 teljesítmény, 0 tömeg, 0 hatásfok, 0 kőzetenergia – minden kimenet véges és korlátos',()=>{const g=boot(),X=g.sb,K=X.PHYSDATA,o={};
 X.DRILL.motion(o,0,0,.3,43e6,40e6,0,5e4);fin(o);eq([o.v,o.vu,o.vh,o.fr],[0,0,0,0]);
 X.DRILL.motion(o,6e6,6e6,.38,43e6,40e6,0,0);fin(o);eq(o.vu,K.V_TRAVEL_MAX);eq(o.vh,K.V_TRAVEL_MAX);eq(o.fm,0);
 X.DRILL.motion(o,6e6,6e6,0,43e6,40e6,0,5e4);fin(o);ok(o.fr>0);
 X.DRILL.motion(o,6e6,6e6,.38,43e6,0,0,5e4);fin(o);eq(o.v,K.V_DRILL_MAX)});
t('DRILL.motion szélsőérték: a Föld középpontjának nyomása (364 GPa), óriási teljesítmény – a sebességek a határon belül',()=>{const g=boot(),X=g.sb,K=X.PHYSDATA,o={};
 X.DRILL.motion(o,1e15,1e15,.4,3.9e12,1500e6,364e9,1e3);fin(o);eq(o.v,K.V_DRILL_MAX);eq(o.vu,K.V_TRAVEL_MAX);eq(o.vh,K.V_TRAVEL_MAX);
 X.DRILL.motion(o,2e5,2e5,.05,24e6,1500e6,364e9,1e6);fin(o);ok(o.v>0&&o.v<1e-3,'gyenge gép a magban alig halad: '+o.v)});
t('PHX: nullával osztás és NaN/Infinity elleni védelem',()=>{const X=boot().sb.PHX;ok(Number.isFinite(X.div(5,0)));eq(X.div(6,2),3);eq(X.fin(NaN,7),7);eq(X.fin(Infinity,1),1);eq(X.fin(-0.5,1),-0.5);eq(X.clamp(9,0,3),3);eq(X.clamp(-1,0,3),0)});
t('data/: az SI-táblákból képzett régi nézetek pontosan a korábbi értékek (HR MPa, PT GPa, TT °C)',()=>{const g=boot(),T=g.T,run=s=>vm.runInContext(s,g.sb);
 eq(run('HR'),[1,5,80,250,350,600,900,1500,2200,1000,4000]);eq(run('PT'),[[0,0],[35e3,1],[410e3,13.4],[660e3,23.8],[2890e3,135.8],[5150e3,328.9],[6371e3,364]]);
 eq(run('TT'),[[0,15],[35e3,900],[410e3,1500],[660e3,1700],[2890e3,3700],[5150e3,5000],[6371e3,5400]]);eq(run('[G,A,R]'),[9.81,Math.PI*.36,6371e3]);
 eq(T.LY.length,run('PHYSDATA.ROCK_UCS_PA.length'),'rétegenként egy szilárdság')});
t('calc(): minden gépen és mélységben egyezik a régi képlettel; calc(o) ugyanazt adja allokáció nélkül, ugyanabba az objektumba',()=>{const g=boot(),T=g.T,S=T.S,X=g.sb,run=s=>vm.runInContext(s,g.sb);
 const o=run('mkCalc()'),d=o.d;S.tr=[['D',500],['R',40],['U',20]];
 for(let u=0;u<T.D.length;u++)for(const dep of[0,2,350,3e3,15e3,4e5,2e6,6371e3]){S.u.d=u;S.depth=dep;const a=T.calc(),b=T.calc(o);ok(b===o&&o.d===d,'ugyanaz az objektum');
  const pm=(X.GEN?X.GEN.mult():1)*(X.STM?X.STM.mult():1),r=legacy(pm,T.D[u],T.F[T.D[u][3]],a.L[3],a.P,a.m,9.81,Math.PI*.36);
  for(const k in r){rel(a[k],r[k],k+' u='+u+' d='+dep);eq(b[k],a[k],k)}eq(b.d,a.d);eq(b.L,a.L);eq(b.Tm,a.Tm);rel(b.need,a.need,'need')}});
t('a calc() eredményét megtartó hívó nem sérül (a step() saját objektumba számol)',()=>{const g=boot(),T=g.T,S=T.S;S.u.d=2;const c=T.calc();S.u.d=6;const c2=T.calc();ok(c!==c2&&c.d[1]!==c2.d[1])});
const drill=(fps,sec)=>{const g=boot(),T=g.T,S=T.S;g.engineOn();S.x=1000;S.depth=50;S.tr=[['D',50]];S.u.f=6;S.set.sc=1;T.go('D');const n=Math.round(fps*sec);g.frames(n,1000/fps);return{d:S.depth,f:S.fuel,g}};
t('fix időlépés: 30, 60 és 144 fps mellett ugyanannyi idő alatt ugyanannyit fúr (±1 lépés)',()=>{const a=drill(60,3),b=drill(30,3),c=drill(144,3),dd=a.d-50;
 ok(dd>0,'halad: '+dd);const step=dd/(3*60)*1.5;near(b.d,a.d,step,'30 fps');near(c.d,a.d,step,'144 fps')});
t('NaN-védelem: ha egy fizikai lépés nem véges értéket hoz, az utolsó érvényes állapot áll vissza és a gép megáll',()=>{const g=boot(),T=g.T,S=T.S;g.engineOn();S.x=1000;S.depth=50;S.tr=[['D',50]];T.go('D');
 const W=g.sb.WIN,o=W.step;W.step=()=>{S.depth=NaN;S.fuel=Infinity;return true};const e=g.frames(3);W.step=o;
 eq(S.depth,50);ok(Number.isFinite(S.fuel));eq(S.st,'idle');ok(e.some(x=>/physics/.test(x)),'látszik a hibakeresőben')});
t('0-ás hajtásszorzó (leállt hajtás) mellett sincs NaN: az üzemanyag és a mélység véges, nincs hiba',()=>{const g=boot(),T=g.T,S=T.S;g.engineOn();S.x=1000;S.depth=50;S.tr=[['D',50]];T.go('D');
 const E=g.sb.ENG,o=E.work;E.work=()=>({spd:0,fuel:1});const e=g.frames(20);E.work=o;ok(Number.isFinite(S.fuel)&&S.fuel>0,'véges: '+S.fuel);ok(Number.isFinite(S.depth)&&S.depth>=50);eq(S.st,'D');eq(e,[])});
t('új fájlok: betöltődnek az index.html-ben a fő szkript előtt, és offline gyorsítótárban vannak',()=>{const fs=require('fs'),h=fs.readFileSync(__dirname+'/../index.html','utf8'),sw=fs.readFileSync(__dirname+'/../sw.js','utf8');
 for(const f of['data/units.js','data/physics.js','data/catalog.js','core/physics/guard.js','core/physics/drill.js']){const i=h.indexOf('<script src="'+f+'"></script>');ok(i>0&&i<h.indexOf('<script>\nconst $='),f);ok(sw.includes("'"+f+"'"),f+' sw')}});
t('core/physics: nincs DOM-, canvas- vagy hangfüggőség (CLAUDE.md 2.1)',()=>{const fs=require('fs');for(const f of fs.readdirSync(__dirname+'/../core/physics')){const s=fs.readFileSync(__dirname+'/../core/physics/'+f,'utf8').replace(/\/\*[\s\S]*?\*\//g,'');ok(!/document|canvas|getContext|AudioContext|\bS\./.test(s),f)}});
};
