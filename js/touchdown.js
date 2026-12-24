/* Drill Up – v7.32: letétel a felszínre. Amikor a daru vagy az oldalkarok lefektetik a gépet, a talaj megremeg, a talpak mentén por és kőszilánk
   csapódik ki, tompa puffanás és rezgés kíséri. Az erősség a gép tömegével nő. A telefon „kevesebb mozgás” beállításánál a kép nem remeg.
   Meghívja: js/hyd.js (lefektetés vége), js/surfpush.js (ledőlés vége). Csak látvány: a mozgást és a mentést nem érinti. */
(function(W){
'use strict';
const D=W.TDNDATA;if(!D)return;
W.MODS=W.MODS||[];W.MODS.push('touchdown');
const rnd=(a,b)=>a+Math.random()*(b-a);
const TDN={t:-1,k:0,ox:0,oy:0,n:0,
 power(m){const u=((+m||0)-D.M0)/(D.M1-D.M0);return D.K0+(1-D.K0)*(u>0?u<1?u:1:0)},
 // x: az orr helye (m), fc: merre néz (1 / −1), m: tömeg (kg)
 hit(x,fc,m){const k=TDN.k=TDN.power(m);TDN.t=0;TDN.n++;
  try{if(W.MX&&MX.thud)MX.thud(.5*k,52);if(typeof scr==='function')scr(.45,220,60,.5*k);if(typeof clank==='function')clank(.4*k)}catch(e){}
  try{if(navigator.vibrate)navigator.vibrate(D.HAP)}catch(e){}
  try{if(W.SHK)SHK.thud((+x||0)-(fc<0?-1:1)*D.LEN/2,0,k)}catch(e){}
  try{TDN.dust(+x||0,fc<0?-1:1,k)}catch(e){if(W.DBG)DBG.err='touchdown: '+(e.message||e)}},
 dust(x,f,k){if(!W.PP||typeof pr==='undefined')return;let c='176,152,120',c2='90,70,50';try{c=hexRgb(mix(layer(0)[4],'#e6dac6',.78));c2=hexRgb(mix(layer(0)[4],'#000000',.25))}catch(e){}
  const n=Math.round(D.DUST*k),mid=x-f*D.LEN/2;
  for(let i=0;i<n;i++){const w=Math.random()*2-1,u=w*(2-Math.abs(w)),px=mid+u*D.LEN*.62,s=u<0?-1:1;PP.du(pr,px,rnd(-.8,.1),s*rnd(D.VX[0],D.VX[1])*(.35+.65*Math.abs(u)),-rnd(D.VY[0],D.VY[1]),rnd(D.DUR[0],D.DUR[1]),rnd(D.R[0],D.R[1]),c)}
  for(let i=0,j=Math.round(D.CHIP*k);i<j;i++){const u=Math.random()*2-1;PP.du(pr,mid+u*D.LEN*.5,-.1,(u<0?-1:1)*rnd(1,4),-rnd(2,4.5),rnd(.5,.9),rnd(.6,1.3),c2)}},
 // képkockánként: a képrengés eltolása (ox, oy képpont) – az index.html a világ középpontjához adja
 frame(dt){if(TDN.t<0)return;TDN.t+=dt>0?dt:0;if(TDN.t>=D.LIFE){TDN.t=-1;TDN.ox=TDN.oy=0;return}
  const cut=W.NAT&&NAT.reduced&&NAT.reduced()?0:1,a=D.PX*TDN.k*cut*Math.exp(-D.DEC*TDN.t),w=2*Math.PI*D.HZ*TDN.t;TDN.oy=a*Math.cos(w);TDN.ox=a*.35*Math.sin(w*.77)}
};
W.TDN=TDN;
if(W.on)on('frame',dt=>{try{TDN.frame(Math.min(dt,.1))}catch(e){}});
})(typeof window!=='undefined'?window:globalThis);
