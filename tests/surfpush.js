'use strict';
/* v5.98: felfelé fúrás, U-kanyar a lenti aknavégen, felszínre tolás hidraulikus oldalkarokkal – bekötés (Z45). */
module.exports=({group,t,eq,near,ok,boot})=>{
const until=(g,f,n)=>{let errs=[];for(let i=0;i<n&&!f();i++){g.T.S.cg={};errs=errs.concat(g.frames(1,30))}return{errs}}; // a raktér ne teljen meg a hosszú fúrásban
const fin=v=>Number.isFinite(v);
group('Z45) v5.98: felfelé fúrás, U-kanyar, felszínre tolás');
const SEED=require('./harness').GAS_FREE_SEED;
const up=(o={})=>{const g=boot({seed:SEED}),T=g.T,S=T.S;g.engineOn();S.x=o.x===undefined?200:o.x;S.depth=o.d===undefined?30:o.d;S.tn=o.tn||[];S.tr=o.tr||[['R',S.x]];S.fuel=5e4;S.cg={};S.set.sc=o.sc||60;S.set.auto=0;S.set.arc=1;S.st='idle';return g};
t('▲ friss kőzet alatt: a gép felfelé fúr (nem a csörlő), lassabban, mint lefelé',()=>{const g=up(),T=g.T,S=T.S,X=g.sb;T.go('U');ok(!X.WIN.on(),'nem csörlő');eq(S.st,'U');const d0=S.depth;const r=until(g,()=>S.depth<d0-2,3000);eq(r.errs,[]);ok(S.depth<d0-2,'felfelé halad: '+S.depth.toFixed(2));eq(S.mode,'drill');
 const c=require('vm').runInContext('calc()',X),u=X.UT.climb(c);ok(u.k>0&&u.k<1,'k='+u.k);ok(fin(u.eRock)&&u.eRock>0&&fin(u.eLift)&&u.eLift>0)});
t('felfelé fúrás: a talpak tartóerejénél nehezebb gép nem halad, figyelmeztet; a szorzó a lépésben érvényesül',()=>{const g=up(),X=g.sb,K=X.PHYSDATA;let msg='';X.toast=m=>{msg=m};X.UT.wT=0;const c=require('vm').runInContext('calc()',X),F=K.GRIP_MU*K.GRIP_P_PA*K.GRIP_A_M2*K.GRIP_PADS,m0=c.m;c.m=F/K.G*1.2;const u=X.UT.climb(c);eq(u.k,0);eq(u.slip,true);ok(/feszítőtalp|gripper/.test(msg),msg);c.m=m0;
 ok(/v\*=UT\.climb\(c\)\.k/.test(require('fs').readFileSync(__dirname+'/../index.html','utf8')),'a step() fúrási ága szorozza')});
t('felszínre érve (nem az indítóállásnál): áttörés, a karok kitolják és lefektetik a gépet; kráter marad, a ⌂ a felszínen vezet haza',()=>{const g=up({d:6}),T=g.T,S=T.S,X=g.sb,F=X.SFP;T.go('U');const r=until(g,()=>F.on(),4000);eq(r.errs,[]);ok(F.on(),'indult');eq(S.st,'H');ok(!!S.sfp);
 T.go('L');ok(F.on(),'közben nem irányítható');let mx=0;const r2=until(g,()=>{if(F.on()){mx=Math.max(mx,Math.abs(F.ang()));ok(fin(F.dy())&&fin(F.ang()))}return !F.on()},2000);eq(r2.errs,[]);ok(mx>1.4,'függőlegesből indul: '+mx);
 eq(S.st,'idle');eq(S.depth,0);eq(S.sfp,null);near(S.x,200+(200>=X.PAD.X?1:-1)*X.PHYSDATA.SURF_LIFT_M,.6);ok(S.ho.length===1&&Math.abs(S.ho[0]-200)<.6,JSON.stringify(S.ho));eq(X.WIN.on(),false);
 ok(S.tr.every(t=>t[0]==='L'||t[0]==='R'),'felszíni útvonal: '+JSON.stringify(S.tr))});
t('az indítóállásnál nincs felszínre tolás (a régi kijárás marad)',()=>{const g=up({x:0,d:5,tr:[]}),T=g.T,S=T.S,F=g.sb.SFP;T.go('U');until(g,()=>S.depth<=.01||S.st==='idle',4000);ok(!F.on()&&!S.sfp,'nincs');ok(!(S.ho&&S.ho.length))});
t('mentés-betöltés a jelenet közepén: a gép azonnal a végállapotba kerül; koppintás átugorja; a kráterlista korlátos',()=>{const g=up({d:4}),T=g.T,S=T.S,F=g.sb.SFP;T.go('U');until(g,()=>F.on(),4000);g.frames(10,30);F.seq=null;g.frames(2,30);eq(S.sfp,null);eq(S.depth,0);eq(S.st,'idle');
 const g2=up({d:4}),S2=g2.T.S,F2=g2.sb.SFP;g2.T.go('U');until(g2,()=>F2.on(),4000);F2.skip();ok(!F2.on());eq(S2.depth,0);
 for(let i=0;i<30;i++){S2.x=i*40;S2.depth=0;S2.st='U';S2.mode='drill';F2.start();F2.skip()}eq(S2.ho.length,20);ok(S2.ho.every(fin));S2.ho.push(NaN,'x');eq(g2.frames(5,30),[],'hibás bejegyzés sem töri a rajzot')});
t('▲ a saját akna alján: U-kanyar (le → oldalra → fel), az ív a bázis felé fordul, a végén orral felfelé fúr',()=>{const g=up({x:60,d:60,tn:[[60,0,60,60]],tr:[['R',60],['D',60]]}),T=g.T,S=T.S,X=g.sb,A=X.ARC;T.go('U');ok(!X.WIN.on(),'nem csörlő');ok(A.pl&&A.pl.next==='U'&&A.pl.tgt==='L','terv: '+JSON.stringify(A.pl&&{t:A.pl.tgt,n:A.pl.next}));eq(S.st,'D');
 T.go('U');ok(!X.WIN.on(),'kanyar közben a ▲ nem csörlő');const r=until(g,()=>!A.pl,8000);eq(r.errs,[]);eq(S.st,'U');near(S.x,60-2*A.R,.6);near(S.depth,60,.6);
 const d0=S.depth;until(g,()=>S.depth<d0-1.5,3000);ok(S.depth<d0-1.5,'felfelé fúr tovább')});
t('▲ nem csörlő (v8.12, csak a HAZA az): sekély akna alján, az akna közepén (alatta is járat) és kész járat alatt',()=>{for(const [o,why]of[[{x:60,d:10,tn:[[60,0,60,10]],tr:[['R',60],['D',10]]},'sekély'],[{x:60,d:60,tn:[[60,0,60,120]],tr:[['R',60],['D',60]]},'akna közepe'],[{x:60,d:40,tn:[[60,0,60,40],[60,40,90,40]],tr:[['R',60],['D',40],['R',30]],}, 'oldaljárat']]){if(why==='oldaljárat'){o.x=90}const g=up(o);g.T.go('U');const m=g.sb.UT.mode();ok(!g.sb.WIN.on()&&g.T.S.st==='U'&&(m==='climb'||why==='oldaljárat'&&m==='drill'),why+': '+m+' st='+g.T.S.st)}});
t('angol szövegek és fájllisták',()=>{const fs=require('fs'),sw=fs.readFileSync(__dirname+'/../sw.js','utf8'),ix=fs.readFileSync(__dirname+'/../index.html','utf8');for(const f of['js/surfpush.js','js/uturn.js'])ok(sw.includes("'"+f+"'")&&ix.includes('<script src="'+f+'"></script>'),f);
 const g=up();g.sb.I18N&&(g.sb.I18N.lang='en');let m='';g.sb.toast=s=>{m=s};g.sb.UT.wT=0;const c=require('vm').runInContext('calc()',g.sb);c.m=1e12;g.sb.UT.climb(c);ok(/gripper/.test(m),m)});
t('determinisztikus tesztvilág: a rögzített magnál a manőver-tesztek útvonalán nincs gáz- és vízzseb; a metán-figyelmeztetés szövege megvan (nem „undefined”)',()=>{
 const g=boot({seed:SEED}),X=g.sb,D=X.DRV;eq(X.GEO.ens().seed,SEED);for(let x=-300;x<=600;x+=10)for(let d=0;d<=200;d+=5){ok(!(D.gasAt(x,d)>0),'gáz '+x+'/'+d);ok(!(D.waterAt(x,d)>0),'víz '+x+'/'+d)}
 const s=require('fs').readFileSync(__dirname+'/../js/drivehaz.js','utf8'),ks=[...s.matchAll(/push\('(\w+)'\)/g)].map(m=>m[1]).filter(k=>k!=='drivehaz');ok(ks.length>=8);
 const tx=s.slice(s.indexOf('const TX='),s.indexOf('};',s.indexOf('const TX=')));for(const k of ks)ok(new RegExp('[{,\\s]'+k+":'").test(tx),'szöveg: '+k)});
};
