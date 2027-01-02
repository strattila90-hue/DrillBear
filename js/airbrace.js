/* js/airbrace.js – v8.74: a Légtámasz menete (ABR; terv: docs/TERV_fuvokak.md). Amíg a hátsó lánctalp be- vagy kihúzódik, az álló gépet semmi nem tartja: ittasan billeg, és a hátsó gyűrű
   fúvókái rántják vissza, amíg a fej bele nem kap a talajba, illetve a lánctalp a földre nem ér (tulajdonosi döntés).
   • Számítás: core/physics/airbrace.js (ABRC), számok: data/airbrace.js, rajz: render/airbrace.js, hang: audio/airbrace.js, a felállás menete: js/hyd.js.
   • A fúrás megvárja, míg a gép lecsillapodik (hold), de legfeljebb WAIT_S-ig.
   • A dőlés csak a kép idejére kerül rá a gép szögére (put / take), a játék többi része a függőleges gépet látja. „Kevesebb mozgás” mellett nem rajzolódik, a fúvókák akkor is működnek.
   • Mentésbe nem kerül. Csörlőnél a kötél, kész aknában a fal tartja a gépet: ott nincs rá szükség. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('airbrace');
const D=W.ABRD,C=W.ABRC;if(!D||!C)return;
let last=0,end=0,ap=0,jt=0;
const ABR=W.ABR={act:false,s:C.mk(),sd:1,side:0,/* side: a tolás iránya, amíg a fúvóka fúj (−1, 0, 1) */
 reset(){ABR.act=false;ABR.side=0;end=0;C.zero(ABR.s);if(W.ABRS)ABRS.off()},
 // mozgás közben, a felszínen, kötél nélkül
 seq(){const q=W.HYD&&HYD.seq;return q&&!(W.NET&&NET.falling)&&!(W.WIN&&(WIN.post||WIN.on()))&&!(W.SFP&&SFP.on())&&(q.dir>0||q.a0>1.3)?q:null},
 tick(){const now=Date.now(),dt=(now-last)/1e3;last=now;if(typeof S==='undefined'||!S)return;
  const q=ABR.seq(),s=ABR.s;let u=1,sup=1;if(q){u=ERC.bay(q.p,q.dir);sup=C.sup(S.depth,u)}else if(ABR.act&&HYD.pose>=.5&&!(W.NET&&NET.falling)&&S.st==='D')sup=C.sup(S.depth,1);
  if(!ABR.act){if(!q||sup>=.5)return;ABR.act=true;end=0;ABR.sd=q.sd||1;C.free(s,now|0,q.dir>0?1:.6);if(q.dir>0)ABR.tell()}
  if(W.DMG&&DMG.gone&&DMG.gone()){ABR.reset();return}
  C.step(s,dt,sup,q?C.gear(u):0);
  if(s.on!==ABR.side){ABR.side=s.on;if(s.on){jt=now;if(W.ABRS)ABRS.fire(s.n);if(W.BITF&&BITF.tap)BITF.tap(2)}else if(W.ABRS)ABRS.off()}
  if(sup>=1&&!s.on&&Math.abs(s.th)<1e-4&&Math.abs(s.w)<1e-3)ABR.reset()},
 // a felállás végén: várjon-e még a fúrás a gép lecsillapodására
 hold(q){if(!(q.dir>0)||!ABR.act||!ABR.seq())return false;const n=Date.now();if(!end)end=n;return !C.calm(ABR.s)&&n-end>=0&&n-end<D.WAIT_S*1e3},
 // a dőlés a képen (rad), a gép szögéhez adva; take(): a kép végén visszavonja
 put(){const r=W.NAT&&NAT.reduced&&NAT.reduced();ap=ABR.act&&!r?ABR.s.th*ABR.sd:0;return ap},
 take(){const a=ap;ap=0;return a},
 // a kifúvás rázása (képpont), az index.html kamerájához
 sh(){const u=ABR.act?(Date.now()-jt)/1e3/D.JOLT[1]:1;return u>=0&&u<1?D.JOLT[0]*(1-u):0},
 tell(){if(S.sth&D.STH)return;S.sth=(S.sth|0)|D.STH;try{toast('{i:gauge} Légtámasz: a hátsó gyűrű fúvókái tartják a gépet, amíg a fej bele nem kap a talajba.')}catch(e){}}
};
if(W.on)on('sim',()=>{try{ABR.tick()}catch(e){ABR.act=false;if(W.DBG)DBG.err='légtámasz: '+(e.message||e)}});
})(typeof window!=='undefined'?window:globalThis);
