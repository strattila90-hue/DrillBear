/* DrillBear™ – v8.24: a fúrás és a napkelte zenéjének lejátszója (kotta: data/score.js, core/game/score.js; a többi hangszer: audio/filminst.js).
   A js/music.js hívja. A hangokat nem ütemenként, hanem apránként adja ki, hogy ne akadjon meg a kép. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('score');
const WAVE=new WeakMap();
// orgona: egyetlen rezgő, a sípsorok (16', 8', 4', 2⅔', 2', 1⅓', 1') a hullámalakban
const wave=c=>{let w=WAVE.get(c);if(w)return w;const r=new Float32Array(17),i=new Float32Array(17);i[1]=.38;i[2]=1;i[4]=.62;i[6]=.26;i[8]=.36;i[12]=.09;i[16]=.12;w=c.createPeriodicWave(r,i);WAVE.set(c,w);return w};
const MY={
 org(c,o,t,n,d,v){const g=c.createGain(),x=c.createOscillator(),e=t+Math.max(.05,d);x.setPeriodicWave(wave(c));x.frequency.value=W.FINST.hz(n)/2;x.connect(g);g.connect(o);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.17*v,t+.018);g.gain.setValueAtTime(.17*v,e);g.gain.setTargetAtTime(0,e,.07);x.start(t);x.stop(e+.5);return x},
 tck(c,o,t,n,d,v){const H=W.FINST.H,g=H.gn(c,o,0);H.hit(g.gain,t,.3*v,.006);H.no(c,H.fl(c,g,'bandpass',n?2500:3300,4),t,t+.08);const q=H.gn(c,o,0);H.hit(q.gain,t,.07*v,.018);H.os(c,q,'sine',n?1480:1960,t,t+.14)}
};
const SCORE={k:'',bar:0,Q:[],qi:0,t0:0,end:0,out:null,deep:false,full:false,
 // terem és kiegyenlítő: két visszacsatolt késleltetés – olcsóbb, mint a konvolúció
 bus(c,o){const H=W.SCOREDATA.HALL,i=c.createGain(),k=c.createDynamicsCompressor(),w=c.createGain(),f=c.createBiquadFilter();k.threshold.value=-16;k.ratio.value=4;k.attack.value=.006;k.release.value=.2;f.type='lowpass';f.frequency.value=H.LP;w.gain.value=H.WET;
  i.connect(k);i.connect(f);for(const s of[H.D1,H.D2]){const d=c.createDelay(1),b=c.createGain();d.delayTime.value=s;b.gain.value=H.FB;f.connect(d);d.connect(b);b.connect(d);d.connect(w)}w.connect(k);const z=c.createGain();z.gain.value=W.SCOREDATA.OUT;k.connect(z);z.connect(o);return i},
 play(c,o,e,t){const I=MY[e[1]]||W.FINST.I[e[1]];if(I)I(c,o,t,e[2],e[3]*SCOREC.stepS(SCORE.k),e[4])},
 // darab kezdése t időpontban; a fúrás zenéje félbeszakítás után a megkezdett négyütemes rész elejéről megy tovább
 begin(k,t){const P=W.SCOREDATA.dock.PHRASE;if(k==='dock')SCORE.bk=Math.floor((SCORE.bk||0)/P)*P;SCORE.k=k;SCORE.bar=k==='dock'?SCORE.bk:0;SCORE.end=t;SCORE.Q=[];SCORE.qi=0},
 load(){const k=SCORE.k;SCORE.t0=SCORE.end;SCORE.Q=k==='dock'?SCOREC.dock(SCORE.bar,SCORE.deep):SCOREC.dawn(SCORE.bar);SCORE.Q.sort((a,b)=>a[0]-b[0]);SCORE.qi=0;SCORE.end=SCORE.t0+16*SCOREC.stepS(k);SCORE.bar++;if(k==='dock')SCORE.bk=SCORE.bar},
 // a now + LOOK_S-ig esedékes hangok; igaz: a darab véget ért
 feed(c,o,now){const D=W.SCOREDATA,L=now+D.LOOK_S;if(!SCORE.out||SCORE.dst!==o){SCORE.out=SCORE.bus(c,o);SCORE.dst=o}SCORE.out.gain.value=D.GAIN[SCORE.k];
  if(SCORE.end<now-.5){SCORE.end=now+.05;SCORE.Q=[];SCORE.qi=0}/* alvás után ne zúduljon rá a kimaradt rész */
  for(let g=0,m=0;g<400&&m<D.MAX_N;g++){if(SCORE.qi>=SCORE.Q.length){if(SCORE.k==='dawn'&&SCORE.bar>=D.dawn.BARS)return SCORE.end<now;if(SCORE.end>L)return false;SCORE.load();continue}
   const e=SCORE.Q[SCORE.qi],t=SCORE.t0+e[0]*SCOREC.stepS(SCORE.k);if(t>L)return false;SCORE.qi++;m++;if(t>now-.1)try{SCORE.play(c,SCORE.out,e,Math.max(now,t))}catch(x){if(W.DBG)DBG.err='score: '+(x.message||x)}}
  return false}
};
W.SCORE=SCORE;
})(typeof window!=='undefined'?window:globalThis);
