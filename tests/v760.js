'use strict';
/* Éjszakai hibakeresés javításai: lelőhely nincs lávában (js/orebind.js ORB.excl ↔ js/lavalake.js LAVA.where). */
module.exports=({group,t,eq,ok,boot})=>{
group('Z184) hibajavítások: láva és lelőhelyek');
t('ásványzseb nem kerül lávába: a vulkán magmavezetékében kizárt, mellette nem',()=>{const s=boot().sb,v=s.VOL.SITES[0],d=2000;ok(s.LAVA.where(v.x,d));eq(s.ORB.excl(v.x,d),true);
 const x=v.x+s.LAVA.COND+400;ok(!s.LAVA.where(x,d));let n=0;for(let i=0;i<40;i++)if(!s.ORB.excl(x+i*7,d+i*3))n++;ok(n>20,'szabad '+n);
 eq(s.PK.excl,s.ORB.excl)});
};
