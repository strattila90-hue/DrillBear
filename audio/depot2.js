/* audio/depot2.js – a Depó 2.0 hangjai (D2SND) a gép hangszereivel (js/mechfx.js MX), a játék közös kimenetén: hidraulika, zúduló kő, szalag, tolózár. */
(function(W){
'use strict';
const ok=()=>W.MX&&W.MX.tone&&MX.ok();let tm=0,tr=0;
W.D2SND={
 one(k){if(!ok())return;
  if(k==='gate'){MX.noise(1500,420,.22,.16,1.1);MX.tone('triangle',210,120,.2,.12,900)}
  else if(k==='door'){MX.noise(700,1500,.35,.12,1.2);MX.tone('triangle',160,130,.18,.1,700)}
  else if(k==='roll'||k==='home'){MX.tone('sine',92,48,.32,.26,300);MX.noise(900,260,.2,.14,1)}
  else if(k==='lock'){MX.tone('triangle',340,180,.14,.12,1200);MX.noise(2600,900,.18,.1,1.2,.05)}},
 // képkockánként: v a szelep nyitása, back: süllyed, q a kifolyás aránya, w a nyomás 0..1; a folyamatos hang rövid szakaszokból áll
 run(dt,v,back,q,w){tm-=dt;tr-=dt;if(!ok())return;
  if(v>.1&&tm<=0){tm=.42;const f=back?64:72+46*w;MX.tone('sawtooth',f,f*(back?.94:1.04),.5,.045+.05*v*w,420);MX.noise(back?900:1700,back?700:1900,.45,.03+.02*v,1.6)}
  if(q>.02&&tr<=0){tr=.2;MX.noise(420+260*Math.random(),160,.34,.07+.15*q,.8);if(Math.random()<.5)MX.tone('sine',90+50*Math.random(),45,.16,.1*q,260)}}
};
})(typeof window!=='undefined'?window:globalThis);
