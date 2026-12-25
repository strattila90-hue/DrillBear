'use strict';
/* Éjszakai hibakeresés javításai: lelőhely nincs lávában (js/orebind.js ORB.excl ↔ js/lavalake.js LAVA.where). */
module.exports=({group,t,eq,ok,boot})=>{
group('Z184) hibajavítások: láva és lelőhelyek');
t('ásványzseb nem kerül lávába: a vulkán magmavezetékében kizárt, mellette nem',()=>{const s=boot().sb,v=s.VOL.SITES[0],d=2000;ok(s.LAVA.where(v.x,d));eq(s.ORB.excl(v.x,d),true);
 const x=v.x+s.LAVA.COND+400;ok(!s.LAVA.where(x,d));let n=0;for(let i=0;i<40;i++)if(!s.ORB.excl(x+i*7,d+i*3))n++;ok(n>20,'szabad '+n);
 eq(s.PK.excl,s.ORB.excl)});
t('robbanás / összeroppanás után a beállítások (hangerő, zene, kapcsolók) megmaradnak, a játékmenet nulláról indul',()=>{const g=boot({pace:1}),S=g.T.S;S.set.vol=7;S.set.abk=0;S.max=500;S.cash=1;S.u.d=3;g.sb.DMG.finish();const n=g.T.S;eq(n.set.vol,7);eq(n.set.abk,0);eq(n.u.d,0);eq(n.max,0);eq(n.tb.length,1)});
};
