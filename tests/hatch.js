'use strict';
/* Szegecselt oldalajtó és a kiszálló legénység: data/hatch.js, js/hatch.js – csak rajz és hang. */
module.exports=({group,t,eq,near,ok,boot})=>{
const rd=f=>require('fs').readFileSync(__dirname+'/../'+f,'utf8');
const noGC=(f,w)=>{const s=f.toString().replace(/\/\*[\s\S]*?\*\//g,''),b=s.slice(s.indexOf('{')),m=b.match(/=>|\bnew\b|\[\]|`|\bfunction\b|\.map\(|\.filter\(|\.forEach\(|\.slice\(|\.concat\(/);ok(!m,w+': nincs allokáció ('+(m&&m[0])+')')};
const run=(H,s,on)=>{for(let i=0;i<Math.round(s*60);i++)H.step(1/60,on)};
group('Oldalajtó és kiszálló legénység (hatch)');
t('bekötés: szkriptsor, sw-lista, befagyasztott adat; az ablak, a benti legénység és az orr-kijelző csak kikapcsolva rajzolódik',()=>{
 const g=boot(),H=g.sb.HATCH,D=g.sb.HATCHDATA,ix=rd('index.html'),sw=rd('sw.js');ok(H&&Object.isFrozen(D)&&Object.isFrozen(D.ACT[1][3])&&H.on());
 ok(ix.includes('<script src="js/jturn.js"></script><script src="data/hatch.js"></script><script src="js/hatch.js"></script>'));for(const f of['data/hatch.js','js/hatch.js'])ok(sw.includes("'"+f+"'"),f);
 ok(/if\(!\(window\.HATCH&&HATCH\.on\(\)\)&&!\(PX&&window\.PBD&&PBD\.on\(\)\)\)\{x\.fillStyle='#0b0b0d'/.test(ix),'orr-kijelző');ok(/HATCH\.on\(\)/.test(rd('js/matfx.js'))&&/HATCH\.on\(\)/.test(rd('js/hd2dmach.js')),'üveg és ablakfény');
 ok(D.O2[0]>D.X+D.RX+D.RIM,'a palack nem lóg az ajtóra');eq(g.sb.O2.A0,D.O2[0])});
t('pontosan IDLE_S állás után nyílik, mindketten leérnek a talajra, végigmennek minden teendőn, és közben véges marad minden',()=>{
 const g=boot(),H=g.sb.HATCH,D=g.sb.HATCHDATA;g.sb.TBM.L=1.6;H.reset();run(H,D.IDLE_S-.1,true);eq(H.ph,0);eq(H.open,0);run(H,.2,true);eq(H.ph,1);
 run(H,7,true);for(let i=0;i<2;i++){eq(H.M[i].s,3);near(H.M[i].b,D.GROUND[i],1e-9)}const seen=[{},{}];let bad=0;
 for(let k=0;k<70*30;k++){H.step(1/30,true);for(let i=0;i<2;i++){const m=H.M[i];seen[i][m.act]=1;for(const v of m.p)if(!Number.isFinite(v)||Math.abs(v)>7)bad++;if(!Number.isFinite(m.a)||m.a<-12||m.a>3)bad++}}eq(bad,0);
 for(let i=0;i<2;i++)for(const a of['look','scratch','smoke','wave','walk'])ok(seen[i][a],i+' '+a)});
t('ha a gép elindul: BACK_S-en belül mindenki eltűnik, az ajtó becsukódik – bármelyik pillanatban; a megszakított várakozás elölről kezdődik',()=>{
 const g=boot(),H=g.sb.HATCH,D=g.sb.HATCHDATA;g.sb.TBM.L=1.6;for(const s of[5.2,6.5,7.5,9,12,20,31]){H.reset();H.open=0;run(H,s,true);eq(H.ph,1,'kint '+s);run(H,D.BACK_S+.05,false);eq(H.ph,0,'bent '+s);eq(H.M[0].s+H.M[1].s,0);run(H,D.SHUT_S+.05,false);eq(H.open,0)}
 run(H,4,true);run(H,.1,false);run(H,4,true);eq(H.ph,0,'újra számol');H.step(0,true);H.step(NaN,true);H.step(-1,true);H.step(1e9,true);ok(Number.isFinite(H.idle)&&H.idle<4.2)});
t('csak a felszínen, álló, vízszintes, kiemelt gépnél; a szimulációt nem írja; a forró utak nem foglalnak',()=>{
 const g=boot(),S=g.T.S,H=g.sb.HATCH,V={bm:{a:9,b:0,c:0,d:9,e:0,f:0}};S.st='idle';S.depth=0;g.sb.TBM.L=1.6;ok(H.calm(V));
 S.depth=5;ok(!H.calm(V),'mélyben');S.depth=0;S.st='R';ok(!H.calm(V),'mozog');S.st='idle';g.sb.TBM.L=0;ok(!H.calm(V),'behúzott futómű');g.sb.TBM.L=1.6;V.bm.b=5;ok(!H.calm(V),'dől');V.bm=null;ok(!H.calm(V),'fordul');S.depth=NaN;ok(!H.calm({bm:{a:9,b:0}}),'hibás mélység');
 const src=rd('js/hatch.js');ok(!/\bS\.[a-zA-Z]+\s*=[^=]/.test(src)&&!/localStorage/.test(src),'nem ír a mentésbe');for(const k of['calm','step','move','pose','man','limb','smoke','ladder','world','hull','puff'])noGC(H[k],k)});
};
