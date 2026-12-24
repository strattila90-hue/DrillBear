'use strict';
/* v7.45: egyenes zuhanás a régi kanyarok mellett, csendesebb zuhanás-kijelzés, 3D-s fúrófej a főmenüben. */
module.exports=({group,t,eq,near,ok,boot})=>{
const fs=require('fs'),path=require('path'),ROOT=path.join(__dirname,'..'),rd=f=>fs.readFileSync(path.join(ROOT,f),'utf8');
// a játék által fúrt akna: 113 m egyenesen, majd lépcsős ív jobbra, tőle 4 m-rel odébb új akna indul lefelé
const ARCS=[[0,0,0,113.4],[0,113.4,0,114.3],[.2,114.3,.2,115.1],[.4,115.1,.4,115.9],[.7,115.9,.7,116.7],[1.1,116.7,1.1,117.5],[1.5,117.5,1.5,118.2],[2,118.2,2,118.9],[2.6,118.9,2.6,119.5],[3.3,119.5,3.3,120],[4,120,4,151]];
const fall=(tn,o={})=>{const g=boot(),S=g.T.S;g.engineOn();for(const k in S.u)S.u[k]=5;S.tn=tn.map(q=>q.slice());S.x=0;S.depth=60;S.max=151;S.tr=[['D',60]];S.fuel=5e6;S.hp=100;S.set.sc=1;S.set.auto=0;S.set.abk=o.abk===undefined?1:o.abk;g.T.go('D');return g};
group('Z161) v7.45: zuhanás és főmenü-fúrófej');
t('zuhanás: a gép a kanyar mellett is egyenesen esik, a hátralévő méter sosem ugrik vissza, épen leér, és onnan egyenesen fúr tovább',()=>{const g=fall(ARCS),S=g.T.S,N=g.sb.NET;let pm=null,fell=0,mx=0;
 for(let i=0;i<60*20;i++){g.frames(1,1000/60);mx=Math.max(mx,Math.abs(S.x));if(N.falling){fell++;const m=g.sb.CDK.ctState().m;if(pm!=null)ok(m<=pm+.01,'visszaugrott: '+pm+' -> '+m);pm=m}else if(fell>5)break}
 ok(fell>60,'zuhant');ok(pm<2,'a végén: '+pm);eq(mx,0,'oldalra csúszott');near(S.depth,118.9,.6);eq(S.hp,100);const d=S.depth;S.set.sc=60;g.frames(60,33);ok(S.depth>d+1,'tovább fúr');eq(S.x,0);eq(S.st,'D')});
t('falvezetés: a hosszú akna továbbra is a tengelyére tereli a gépet, a rövid ívdarab nem; üres járatnál nincs tengely',()=>{const g=boot(),S=g.T.S,H=g.sb.SH;S.x=1;S.depth=50;S.tn=[[0,0,0,100]];g.sb.NET.idx=null;eq(H.axis(),0);S.tn=[[1.4,49,1.4,51],[0,0,0,100]];g.sb.NET.idx=null;eq(H.axis(),0);
 S.tn=[[1.4,49,1.4,51]];g.sb.NET.idx=null;eq(H.axis(),null);S.tn=[[0,0,0,0]];g.sb.NET.idx=null;eq(H.axis(),null)});
t('piros figyelmeztetés csak valódi veszélynél: automata fékkel, ha biztosan megáll, nincs; fék nélkül van; túl közeli talajnál van',()=>{const g=fall([[0,0,0,3000]]),S=g.T.S,N=g.sb.NET;S.depth=100;N.falling=true;N.bkIn=0;N.vz=N.lethalV()*1.1;ok(N.sure());eq(g.sb.WRN.fall(),null);S.set.abk=0;ok(!N.sure());ok(g.sb.WRN.fall().dead);
 S.set.abk=1;S.depth=2999;ok(!N.sure(),'1 m-en nem lehet megállni');ok(g.sb.WRN.fall());N.vz=0;ok(N.sure())});
t('kijelzés: a nagy tábla és a villogó sáv kikerült, a zuhanás üzenete azonnal kint van (nem áll sorba)',()=>{const s=rd('js/tunnels.js');ok(!/a gödör aljáig|FALL_TAG|talajig '\+|ts\/110/.test(s));ok(/Math\.round\(NET\.vz\)\+' m\/s'/.test(s));ok(/now\(t\)\{/.test(rd('js/feel.js'))&&/FEEL\.now\(t\)/.test(s));ok(/st\.k!=='auto'/.test(rd('js/drillui.js')))});
t('3D-s fej hálója: véges, egységnyi normálok, minden index érvényes, belefér 16 bitbe, a kúpon és a galléron belül marad',()=>{const W=boot().sb,D=W.MMDDATA,m=W.DMESH.build(D),F=W.DMESH.STR;ok(m.n<65536&&m.v.length===m.n*F&&m.i.length%3===0);let mi=0;for(const i of m.i)if(i>mi)mi=i;ok(mi<m.n);
 for(let o=0;o<m.v.length;o+=F){for(let k=0;k<F;k++)ok(Number.isFinite(m.v[o+k]),'nem véges');near(Math.hypot(m.v[o+3],m.v[o+4],m.v[o+5]),1,1e-3);const r=Math.hypot(m.v[o],m.v[o+2]),y=m.v[o+1];ok(r<=D.COL.W+.01);if(y>D.CONE.Y+2)ok(r<=W.MMD.half(y)+2.2,'kilóg a gombok felé: '+r+' @ '+y);ok(y<D.CONE.Y+D.CONE.H+4)}
 for(const f of[0,.045,.26,.33,.86,1])ok(W.DMESH.prof(f)>.5&&W.DMESH.prof(f)<=1);ok(W.DMESH.lead(D,1)<W.DMESH.lead(D,2))});
t('3D nélkül a sík rajz marad; a rajzoló képkockánként nem foglal; listák és verzió',()=>{const W=boot().sb;eq(W.MMGL.init(),false);eq(W.MMGL.init(),false);const s=rd('render/mmdrillgl.js'),d=s.slice(s.indexOf(' draw(w,h,s'),s.indexOf('W.MMGL='));ok(!/new |\[[^\]]*,|=>|`/.test(d),'foglalás');
 for(const f of['core/mesh/drillmesh.js','render/mmdrillgl.js'])ok(rd('index.html').includes('"'+f+'"')&&rd('sw.js').includes("'"+f+"'"),f);ok(/VER='7\.46'/.test(rd('index.html'))&&/drillup-v279/.test(rd('sw.js')))});
};
