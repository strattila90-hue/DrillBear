/* DrillBear™ – a könyv mozgása (v7.42): a lapozott lap íve, a leeső könyv pörgése, a szétnyílás.
   Tiszta függvények: nincs DOM, nincs vászon, nincs állapot. Hossz: lapszélességben (1 = a lap szabad széle), szög: radiánban.
   A lap a gerincnél rögzített, hajlékony ív: lapozáskor előbb a szabad széle emelkedik, a végén az marad le (légellenállás).
   Tengelyek: u jobbra, v felénk, z fölfelé. */
(function(W){
'use strict';
const F=W.FTL||require('./timeline.js'),PI=Math.PI,N=18,S3=1/Math.sqrt(3);
const u1=v=>v>0?v<1?v:1:0;/* 0–1; hibás érték: 0 */
const LEAF={N,
 // u: 0 = jobbra fekszik, 1 = balra fekszik; k: hajlékonyság (0: merev tábla, mint a borító). U, Z: a szeletek határpontjai (N+1 db)
 turn(u,k,U,Z){u=u1(u);k=u1(k);const th=PI*u,b=2.3*k*Math.sin(2*PI*u),c=.55*k*Math.sin(PI*u);let x=0,z=0;U[0]=Z[0]=0;
  for(let i=0;i<N;i++){const s=(i+.5)/N,a=F.cl(th+b*(s-.5)+c*Math.sin(2*PI*s),0,PI);x+=Math.cos(a)/N;z+=Math.sin(a)/N;U[i+1]=x;Z[i+1]=z}},
 // a fekvő lapköteg felülete: a gerincnél mély árok, utána enyhe domb; 1 = a köteg vastagsága
 rest(s){s=u1(Math.abs(s));return .3+.7*F.sm(Math.min(1,s/.13))+.26*Math.sin(PI*Math.min(1,s/.86))},
 // esés: q 0 = borítóval felénk, állva; 1 = a gerincén áll, a lapok éle fölfelé. R: a könyv szélesség-, magasság- és vastagságiránya (3×3, soronként egy irány)
 // egyetlen, egyenletes pörgés a ferde tengely körül (240°)
 pose(q,R){const a=-PI*4/3*u1(q),c=Math.cos(a),s=Math.sin(a),t=1-c,x=S3,y=-S3,z=S3,
   r00=t*x*x+c,r01=t*x*y-s*z,r02=t*x*z+s*y,r10=t*x*y+s*z,r11=t*y*y+c,r12=t*y*z-s*x,r20=t*x*z-s*y,r21=t*y*z+s*x,r22=t*z*z+c;
  R[0]=r00;R[1]=r10;R[2]=r20;R[3]=-r02;R[4]=-r12;R[5]=-r22;R[6]=r01;R[7]=r11;R[8]=r21},
 // a gerincére esett könyv két fele szétdől: 0 = csukva áll, 1 = nyitva fekszik; a padlón egyszer visszapattan
 open(q){q=u1(q);const g=.62;if(q<g){const w=q/g;return w*w*(.35+.65*w)}const w=(q-g)/(1-g);return 1-.11*Math.sin(PI*w)*(1-w)}
};
W.LEAF=LEAF;if(typeof module!=='undefined')module.exports=LEAF;
})(typeof window!=='undefined'?window:globalThis);
