/* audio/doom.js – a pusztulás hangjai: sziréna a gép belsejéből, sziszegő szúrólángok, drón, rövid csend a villanásnál, majd a dörrenés és az omlás.
   Minden a közös kimeneten (AC.out) át szól; a csend ezt halkítja le SOUND_S időre, így a motor és a zene is elhallgat. */
(function(W){
'use strict';
const D=W.DOOMDATA,rnd=(a,b)=>a+Math.random()*(b-a);
const ok=()=>!!(W.CRK&&CRK.ok()&&typeof NB!=='undefined'&&NB),vol=()=>S.set.vol/100;
let live=null;
const stop=()=>{if(!live)return;const t=AC.currentTime;for(const o of live)try{o.stop(t+.03)}catch(e){}live=null};
W.DSND={
 // tompa, zárt térben visszhangzó kétütemű sziréna, d mp-ig
 alarm(d){try{if(!ok())return;stop();const t=AC.currentTime+.02,v=vol(),g=AC.createGain(),lp=AC.createBiquadFilter(),bp=AC.createBiquadFilter(),dl=AC.createDelay(.3),fb=AC.createGain(),out=AC.createGain();live=[];
  lp.type='lowpass';lp.frequency.value=1100;bp.type='peaking';bp.frequency.value=430;bp.Q.value=5;bp.gain.value=11;dl.delayTime.value=.087;fb.gain.value=.46;out.gain.setValueAtTime(.0001,t);out.gain.exponentialRampToValueAtTime(.15*v,t+.12);out.gain.linearRampToValueAtTime(.24*v,t+d);
  for(const m of[1,1.007,.5]){const o=AC.createOscillator();o.type=m===.5?'square':'sawtooth';for(let k=0;k*.42<d;k++){const a=t+k*.42,f=(k&1?392:587)*m;o.frequency.setValueAtTime(f,a);o.frequency.linearRampToValueAtTime(f*.97,a+.4)}o.connect(g);o.start(t);o.stop(t+d);live.push(o)}
  g.gain.value=.5;g.connect(bp);bp.connect(lp);lp.connect(out);lp.connect(dl);dl.connect(fb);fb.connect(dl);fb.connect(out);out.connect(AC.destination);
  // recsegő, gyűrődő lemezek és a tűz zúgása
  NUK.noise(t,d,260,900,.16*v);for(let i=0;i<5;i++){const a=t+d*(i+.4)/5.4;CRK.groan(a,v*1.4,rnd(34,62),rnd(.6,1.1));CRK.creak(a+.2,v*1.3,rnd(80,180),rnd(.3,.6))}
  // szúrólángok: éles sziszegés és mély, lobogó búgás, amíg a rés tágul (data/boom.js JETS)
  if(d>D.PRE_S*.9)for(const j of BOOMD.JETS){const l=Math.max(.3,d-j.T);NUK.noise(t+j.T,l,9000,4200,.13*v);NUK.noise(t+j.T,l,620,240,.2*v);NUK.tone(t+j.T,.25,1800,700,.05*v,'sawtooth')}}catch(e){}},
 // a drón: felpörgő, távolodó zúgás
 pod(d){try{if(!ok())return;const t=AC.currentTime+.01,v=vol();NUK.tone(t,d,150,620,.07*v,'sawtooth');NUK.noise(t,d,2600,500,.2*v)}catch(e){}},
 // minden elhallgat
 mute(){try{stop();if(typeof AC==='undefined'||!AC||!AC.out)return;const g=AC.out.gain,t=AC.currentTime;g.cancelScheduledValues(t);g.setTargetAtTime(0,t,.01);g.setValueAtTime(0,t+.08);g.setValueAtTime(1,t+D.SOUND_S)}catch(e){}},
 unmute(){try{stop();if(typeof AC==='undefined'||!AC||!AC.out||W.INTRO&&INTRO.on)return;const g=AC.out.gain,t=AC.currentTime;g.cancelScheduledValues(t);g.setValueAtTime(1,t)}catch(e){}},
 // a dörrenés; k: 1 nukleáris, kisebb a többinél
 boom(k){try{DSND.unmute();if(!ok())return;const t=AC.currentTime+.02,v=vol()*k;
  NUK.noise(t,.28,11000,1500,1*v);NUK.tone(t,.5,210,38,1*v,'triangle');NUK.tone(t,3.4,72,15,1*v);NUK.noise(t+.04,6.5,1500,42,.95*v);
  NUK.tone(t+.42,2.6,46,19,.7*v);NUK.noise(t+.5,2.2,520,60,.55*v);NUK.tone(t+.2,4,2900,2840,.011*v);
  // a járaton végigvágó láng
  NUK.noise(t+.06,2.4,5200,700,.4*v);NUK.noise(t+.06,2.6,900,130,.5*v);
  const f=D.FALL_S-D.SOUND_S;NUK.noise(t+f,4.6,420,70,.5*v);for(let i=0;i<20;i++){const a=t+f+rnd(0,3.6);NUK.noise(a,rnd(.1,.32),rnd(400,1500),110,rnd(.12,.34)*v);if(i%3===0)NUK.tone(a,.3,rnd(70,120),34,.4*v)}}catch(e){}}
};
})(typeof window!=='undefined'?window:globalThis);
