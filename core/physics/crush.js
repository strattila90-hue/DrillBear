/* core/physics/crush.js – mikor roppan össze a gép: a szerkezeti terhelés (q = kőzetnyomás / megmaradt teherbírás) lépcsői. Tiszta, allokációmentes; SI.
     q < CR_WARN      0  csend                       q ≥ CR_WARN   1  recsegés
     q ≥ CR_ALARM     2  a héj horpad: dent += DENT_RATE·dt·(q − CR_ALARM)/(1 − CR_ALARM), legfeljebb DENT_MAX (ennyivel csökken a teherbírás)
     q ≥ CR_LIM       3  visszaszámlálás CR_S mp-ről; q < 1 alatt megszűnik; felfelé menekülve (esc) áll
     lejárt, vagy q ≥ CR_NOW   4  összeroppan
   soft: távollét után – CR_BACK_S haladék, nincs horpadás és nincs azonnali összeroppanás.
   o: {dent, left (mp; < 0 = nincs visszaszámlálás), lv}. */
(function(W){
'use strict';
const K=W.WRECK,X=W.PHX;
const dentOf=v=>X.clamp(X.fin(v,0),0,K.DENT_MAX);
function step(o,q,dt,esc,soft){q=q===Infinity?K.CR_NOW:X.fin(q,0);dt=Math.max(0,X.fin(dt,0));o.dent=dentOf(o.dent);let left=X.fin(o.left,-1);
 if(q<1)left=-1;else if(q>=K.CR_LIM&&left<0)left=soft?K.CR_BACK_S:K.CR_S;
 if(q>=K.CR_ALARM&&!esc&&!soft)o.dent=dentOf(o.dent+K.DENT_RATE*dt*Math.min(3,(q-K.CR_ALARM)/(1-K.CR_ALARM)));
 if(left>=0&&!esc)left=Math.max(0,left-dt);
 o.left=left;return o.lv=left===0||q>=K.CR_NOW&&!soft?4:left>0?3:q>=K.CR_ALARM?2:q>=K.CR_WARN?1:0}
// becsapódás: dmg a pajzs sérülése, %
function hit(dent,dmg){return dentOf(dentOf(dent)+Math.max(0,X.fin(dmg,0))/100*K.DENT_HIT)}
W.CRUSH=Object.freeze({step,hit,dentOf});
})(typeof window!=='undefined'?window:globalThis);
