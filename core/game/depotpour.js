/* core/game/depotpour.js – Depó 5: a döntött tartály anyaga (PORC): a felszín, a perem, a kiömlő sugár. Tiszta számítás, Node alatt is fut; nem foglal.
   A tartály W x H keresztmetszetű; a a dőlése (rad, jobbra). A kő a rézsűszögben (PHI) áll meg, a felszín mindig az alsó peremen megy át.
   A gyűrű közepéhez képest számol: x jobbra, y lefelé. SI: m, s, rad. Számok: data/depot2.js LIFT, data/depot3.js RING, VIEW, POUR. */
(function(W){
'use strict';
const D=W.DEPOT3,L=W.DEPOT2.LIFT,V=D.VIEW,R=D.RING,P=D.POUR,w=L.W,h=L.HT,G=9.81,fin=Number.isFinite,Q=Math.PI/2,LX=w/2,LY=V.BIN-h/* a perem a gyűrűben */,PK=PMAX();
function PMAX(){const t=h/w;return w*(1+t*t)/(2*h)}
const PORC={
 // a felszín szöge a tartály pereméhez képest: 0 a rézsűszögig, π/2: üres
 th(a){return fin(a)?Math.max(0,Math.min(Q,a-R.PHI)):0},
 // a kiömlött rész (0..1): a perem alatti háromszög, illetve ami az alsó falnál marad
 out(a){const u=PORC.th(a);if(u<=0)return 0;if(u>=Q-1e-9)return 1;const t=Math.tan(u);return t<=h/w?w*t/(2*h):1-h/(2*w*t)},
 // a kiömlés üteme a dőlés szerint, a legnagyobbhoz mérve (0..1)
 flow(a){const u=PORC.th(a);if(u<=0||u>=Q-1e-9)return 0;const t=Math.tan(u),s=1+t*t;return Math.min(1,(t<=h/w?w*s/(2*h):h*s/(2*w*t*t))/PK)},
 // a megmaradt anyag felszínének hossza a peremtől befelé (m)
 len(a){const u=PORC.th(a);if(u>=Q-1e-9)return 0;const t=Math.tan(u);return t<=h/w?w/Math.cos(u):h/Math.sin(u)},
 /* egy kő, amely t ideje hagyta el a peremet; a: a mostani dőlés, om: a szögsebesség. A perem akkori helyéről és sebességével indul, a felszínen lecsúszva, majd szabadon esik.
    o.x, o.y a helye, o.f a kiömlés üteme az induláskor (0: nem indult kő) */
 at(o,a,om,t){const b=a-om*t,f=t>=0&&fin(b)?PORC.flow(b):0;o.f=f;if(!(f>0)){o.x=o.y=0;return o}
  const c=Math.cos(b),s=Math.sin(b),x=LX*c-LY*s,y=LX*s+LY*c,v=P.V*Math.sqrt(f);o.x=x+(v*Math.cos(R.PHI)-om*P.LIP*y)*t;o.y=y+(v*Math.sin(R.PHI)+om*P.LIP*x)*t+G*t*t/2;return o}
};
W.PORC=Object.freeze(PORC);
})(typeof window!=='undefined'?window:globalThis);
