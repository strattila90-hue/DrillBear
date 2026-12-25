'use strict';
/* v7.67: az SG-3 csak az indulási oldalon áll, de a túloldalról is tovább fúr és fizet (js/rig.js RIG.here, RIG.lvl). */
module.exports=({group,t,eq,near,ok,boot})=>{
const fs=require('fs'),rd=f=>fs.readFileSync(__dirname+'/../'+f,'utf8'),H=3600e3;
const mk=o=>{const g=boot(),S=g.T.S,R=g.sb.RIG,F=g.sb.FAR;S.cash=1e9;R.st();Object.assign(S.rg,{od:1300},o||{});F.st().brk=1;return{g,S,R,F}};
group('Z190) SG-3 csak az indulási oldalon (v7.67)');
t('oldalanként: a rajzolt szint a túloldalon 0, visszatérve a régi; koppintás, teendő és kártya csak itt',()=>{const{g,S,R,F}=mk({oil:1});S.rg.lv=3;eq(R.lvl(),3);ok(R.todo());S.x=50;g.frames(3);ok(R.hit&&R.vis,'itt látszik');
 F.cross();S.x=50;g.frames(3);eq(R.lvl(),0);ok(!R.here()&&!R.todo());eq(R.hit,null);eq(R.vis,false);R.open();eq(R.isOpen,false);F.cross();S.x=50;g.frames(3);eq(R.lvl(),3);ok(R.todo()&&R.hit&&R.vis);eq(g.T.DBG.err||'','')});
t('a túloldalon is fúr és fizet, a váltás semmit nem ad kétszer',()=>{const a=mk({inv:{s:10,a:0,t:0}});a.R.step();a.F.cross();a.g.advance(5e4);a.R.step();ok(a.S.rg.d>45,'d='+a.S.rg.d);const d=a.S.rg.d;a.F.cross();a.R.step();near(a.S.rg.d,d,.5);
 const{g,S,R,F}=mk({oil:1,lg:1,d:1300,p:'s'.repeat(109)});R.step();const s=S.rg.sum;F.cross();g.advance(H);R.step();F.cross();R.step();near(S.rg.sum-s,250000,100)});
t('a felfelé vezető úton sem látszik; túloldalra mentett játék betöltve is jó',()=>{const{g,S,R,F}=mk({d:1300,p:'s'.repeat(109)});F.st().brk=0;F.swap(1);ok(!R.here());F.swap(0);ok(R.here());S.far=null;ok(R.here(),'régi mentés')});
t('bekötés: a sütött torony, a csempék és az olajtartály is az oldalt követi',()=>{ok(rd('js/gfxsite.js').includes('RIG.lvl()'));eq(rd('render/surfbake.js').split('RIG.lvl()').length,3);ok(rd('render/gfxyard.js').includes('!RIG.here()'))});
};
