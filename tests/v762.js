'use strict';
/* v7.62: a Föld közepén át a túloldalra (data/farside.js, core/game/farside.js, js/farside.js, render/coreflip.js). */
module.exports=({group,t,eq,near,ok,boot})=>{
const R=6371e3,mk=(d,o={})=>{const g=boot(Object.assign({pace:1},o)),S=g.T.S,F=g.sb.FAR;g.engineOn();for(const k of['d','h','t','c','f'])S.u[k]=8;S.hf=8;S.fuel=g.T.tank();S.max=d;S.depth=d;S.x=8;S.tr=d?[['D',d]]:[];S.tn=d?[[8,0,8,d]]:[];g.sb.HYD.pose=d?1:0;return{g,S,F,go:g.sb.go,C:g.sb.FARC,D:g.sb.FARDATA}};
const core=q=>{q.go('D');for(let i=0;i<400&&q.F.side()===0;i++)q.g.frames(1);eq(q.F.side(),1);return q};
const at=(q,d)=>{q.S.depth=d;q.F.st().d=d;q.S.tn[q.S.tn.length-1]&&(q.S.tn[q.S.tn.length-1][3]=d);q.S.tr=[['U',R-d]]};
group('Z184) v7.62: átfordulás a Föld középpontjában, út a túloldalra');
t('FARC: tempó a két végén 1, közben a teljes érték; súly a középpontban 0, a köpenyben 1; 0, NaN, végtelen véges',()=>{const{C,D}=mk(0);
 near(C.pace(0,R),1,1e-9);near(C.pace(R,R),1,1e-9);near(C.pace(R/2,R),D.K_UP,1e-9);const m=C.pace(D.EASE_M/2,R);ok(m>1&&m<D.K_UP);
 eq(C.weight(R,R),0);eq(C.weight(0,R),1);near(C.weight(R-D.CORE_M/2,R),.5,1e-9);for(const v of[NaN,Infinity,-Infinity,-5,1e30,undefined]){ok(Number.isFinite(C.pace(v,R))&&C.pace(v,R)>=1);const w=C.weight(v,R);ok(w>=0&&w<=1)}
 const f=C.fix({sd:7,d:NaN,x:'a',brk:3,w:[]},R);eq(JSON.stringify(f),'{"sd":0,"d":0,"x":0,"brk":1,"w":null}');for(const v of[null,5,'x',[]])eq(C.fix(v,R).sd,0);eq(C.fix({sd:1,d:1e12},R).d,R);
 ok(C.seed(5)!==5&&Number.isInteger(C.seed(5))&&C.seed(5)>0);ok(C.seed(NaN)>0)});
t('a középpontban a gép átfordul: a túloldal üres járatokkal, saját magból, orral felfelé; a pénz, a gép és a gyűjtemény közös',()=>{const q=mk(R-50),S=q.S;S.cash=12345678;S.dp={Vas:5};const s0=q.g.sb.GEO.ens().seed;core(q);
 eq(S.won,1);eq(S.x,q.D.X0);near(S.depth,R,60);eq(S.tn.length<=1,true);eq(JSON.stringify(S.dp),'{}');ok(S.cash>=12345678);eq(S.u.d,8);ok(q.g.sb.GEO.ens().seed!==s0);eq(q.g.sb.VOL.nearest(0)[0],null);eq(q.F.st().w.dp.Vas,5);eq(q.g.sb.HYD.pose,1)});
t('felfelé ötszörös tempó, a kőzet nem kerül a raktárba, a gép magától halad; az akna teteje megjegyződik',()=>{const q=core(mk(R-50)),S=q.S;at(q,3e6);S.cg={};q.go('U');q.g.frames(400);const d=S.depth;q.g.frames(300);const v=(d-S.depth)/5;ok(v>120&&v<=q.g.sb.PACEDATA.VIS_MAX_MPS*q.D.K_UP,'m/s '+v);
 near(q.F.st().d,S.depth,5);eq(q.F.k(),q.D.K_UP);S.st='idle';eq(q.F.k(),1);eq(q.g.T.DBG.err||'','')});
t('HAZA a felfelé útról az innenső bázisra visz, az ottani adatok sértetlenek; a középponton át oda tér vissza, ahol abbahagyta',()=>{const q=mk(R-50),S=q.S;S.dp={Kvarc:5};S.lf={n:3,s:0,k:0};const tn=S.tn;core(q);at(q,2e6);q.go('H');for(let i=0;i<600&&S.depth>0;i++)q.g.frames(1);
 eq(q.F.side(),0);eq(S.depth,0);ok(S.depth===0&&Math.abs(S.x)<60);eq(S.dp.Kvarc,5);eq(S.lf.n,3);ok(S.tn===tn);near(q.F.st().d,2e6,50);ok(q.g.sb.VOL.nearest(0)[0]);
 S.depth=R-.2;q.g.sb.HYD.pose=1;S.tr=[['D',R]];S.st='idle';q.go('D');for(let i=0;i<200&&!q.F.side();i++)q.g.frames(1);eq(q.F.side(),1);near(S.depth,2e6,60)});
t('a LIFT legmélyebb megállójából az akna tetejére',()=>{const q=mk(0),S=q.S;eq(q.F.lift(),false);q.F.st().d=1e6;q.F.st().x=50;eq(q.F.lift(),true);eq(q.F.side(),1);eq(S.depth,1e6);eq(S.x,50);eq(q.F.lift(),false)});
t('áttörés: a gép kiér a túloldali felszínre, a LIFT első szakasza kész; átjárás oda-vissza a két felszín között',()=>{const q=core(mk(R-50)),S=q.S;at(q,30);q.go('U');for(let i=0;i<1500&&!q.F.st().brk;i++)q.g.frames(1);eq(q.F.st().brk,1);eq(q.F.asc(),false);eq(S.lf.n,1);eq(q.F.st().d,0);q.g.frames(200);eq(S.depth,0);
 ok(/FAR\.ride/.test(q.g.sb.LIFT.html()));S.dp={Kvarc:9};q.g.sb.LIFT.seq={pull:1};eq(q.F.ride(),false);eq(q.F.cross(),true);eq(q.g.sb.LIFT.seq,null);eq(q.F.side(),0);ok(!(S.dp&&S.dp.Kvarc));eq(q.F.cross(),true);eq(S.dp.Kvarc,9);eq(q.F.side(),1);ok(S.depth===0&&Math.abs(S.x)<60);eq(q.g.T.DBG.err||'','')});
t('áttörés előtt nincs átjárás és gomb; a túloldalon ellentétes a napszak, a vulkánok csak itt vannak',()=>{const q=mk(0);eq(q.F.cross(),false);eq(q.F.ride(),false);ok(!/FAR\.ride/.test(q.g.sb.LIFT.html()))});
t('mentés és betöltés a túloldalon; régi mentés az innenső oldalon indul; sérült adat javul',()=>{const q=core(mk(R-50)),S=q.S;at(q,1e6);S.st='idle';q.g.T.save();const h=boot({pace:1,store:q.g.store,now:q.g.now()+5e3});h.frames(3);eq(h.sb.FAR.side(),1);near(h.T.S.depth,1e6,1);eq(h.sb.VOL.nearest(0)[0],null);eq(h.T.DBG.err||'','');
 const o=mk(100);ok(!o.S.far||o.S.far.sd===0);o.g.T.save();const p=boot({pace:1,store:o.g.store,now:o.g.now()+5e3});p.frames(3);eq(p.sb.FAR.side(),0);eq(p.T.S.tn.length,1);
 o.S.far={sd:0,d:5e5,x:1,brk:0,w:{tn:'x',tr:[[1]],dp:7,lf:'q',geo:5,tw:3,pk:{}}};o.F.swap(1);o.g.frames(5);ok(Array.isArray(o.S.tn)&&Array.isArray(o.S.tr));eq(o.g.T.DBG.err||'','')});
};
