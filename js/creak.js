/* Drill Up – rozsdás alkatrészek hangja: az 1–2. szintű (rozsdatemető / foltozott) alkatrészek mozgás közben recsegnek-nyikorognak.
   Fúrófej -> fémes sikoly, hajtás -> nyikorgó csapágy, páncél -> recsegő lemez (stick-slip), tartály/raktér -> kongó nyögés.
   Minél több és minél rozsdásabb alkatrész, annál gyakoribb. A WebAudio-t csak az első felhasználói érintés után indítja a játék (AC). */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('creak');
const CRK={t:2,last:'',
 // rozsda-pontszám alkatrészenként: 1. szint = 1, 2. szint = 0,5
 parts(){if(typeof S==='undefined'||!S||!S.u)return[];const o=[];for(const k of ['f','d','h','t','c']){const L=S.u[k]|0;if(L<2)o.push([k,L===0?1:.5])}return o},
 moving(){if(typeof S==='undefined'||!S||S.st==='idle'||S.st==null)return false;return !W.ENG||ENG.rpm>.12},
 ok(){return typeof AC!=='undefined'&&AC&&AC.state!=='suspended'&&typeof S!=='undefined'&&S.set&&S.set.vol>0},
 frame(dt){if(!CRK.moving())return;const P=CRK.parts();if(!P.length)return;CRK.t-=dt;if(CRK.t>0)return;
  const sc=P.reduce((a,p)=>a+p[1],0);CRK.t=(1.2+Math.random()*3.5)*2.2/sc;
  // súlyozott választás
  let r=Math.random()*sc,k=P[0][0],w=P[0][1];for(const p of P){r-=p[1];if(r<=0){k=p[0];w=p[1];break}}
  CRK.play(k,w)},
 play(k,w){if(!CRK.ok())return;CRK.last=k;const v=S.set.vol/100*(.55+.45*w),t=AC.currentTime+.01;
  try{if(k==='f')CRK.squeal(t,v,1500+Math.random()*900,.35+Math.random()*.3);
   else if(k==='d')CRK.squeal(t,v*.8,700+Math.random()*500,.5+Math.random()*.4);
   else if(k==='h')CRK.creak(t,v,110+Math.random()*90,.5+Math.random()*.5);
   else CRK.groan(t,v,55+Math.random()*30,.8+Math.random()*.5)}catch(e){}},
 // stick-slip recsegés: fűrészfog, sávszűrő, gyors négyszög-LFO szaggatja az erősítést, a frekvencia lassan vándorol
 creak(t,v,f,d){const o=AC.createOscillator(),bp=AC.createBiquadFilter(),g=AC.createGain(),l=AC.createOscillator(),lg=AC.createGain(),am=AC.createGain();
  o.type='sawtooth';o.frequency.setValueAtTime(f,t);o.frequency.linearRampToValueAtTime(f*(.7+Math.random()*.7),t+d);
  bp.type='bandpass';bp.Q.value=6;bp.frequency.setValueAtTime(f*4,t);bp.frequency.linearRampToValueAtTime(f*6,t+d);
  l.type='square';l.frequency.setValueAtTime(18+Math.random()*10,t);l.frequency.linearRampToValueAtTime(30+Math.random()*20,t+d);lg.gain.value=.5;am.gain.value=.5;
  l.connect(lg);lg.connect(am.gain);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.09*v,t+.04);g.gain.setValueAtTime(.09*v,t+d*.75);g.gain.exponentialRampToValueAtTime(.0006,t+d);
  o.connect(bp);bp.connect(am);am.connect(g);g.connect(AC.destination);o.start(t);l.start(t);o.stop(t+d+.05);l.stop(t+d+.05)},
 // nyikorgás / sikoly: szinusz + gyors vibrato, emelkedő-ereszkedő ív
 squeal(t,v,f,d){const o=AC.createOscillator(),o2=AC.createOscillator(),vb=AC.createOscillator(),vg=AC.createGain(),g=AC.createGain(),hp=AC.createBiquadFilter();
  o.type='triangle';o2.type='sine';o.frequency.setValueAtTime(f*.92,t);o.frequency.linearRampToValueAtTime(f*1.08,t+d*.4);o.frequency.linearRampToValueAtTime(f*.85,t+d);
  o2.frequency.setValueAtTime(f*1.51,t);o2.frequency.linearRampToValueAtTime(f*1.3,t+d);
  vb.frequency.value=9+Math.random()*6;vg.gain.value=f*.025;vb.connect(vg);vg.connect(o.frequency);vg.connect(o2.frequency);
  hp.type='highpass';hp.frequency.value=400;
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.035*v,t+.05);g.gain.linearRampToValueAtTime(.02*v,t+d*.6);g.gain.exponentialRampToValueAtTime(.0005,t+d);
  o.connect(hp);o2.connect(hp);hp.connect(g);g.connect(AC.destination);[o,o2,vb].forEach(n=>{n.start(t);n.stop(t+d+.05)})},
 // mély, kongó fémnyögés (tartály, raktér)
 groan(t,v,f,d){const o=AC.createOscillator(),lp=AC.createBiquadFilter(),g=AC.createGain();o.type='sawtooth';o.frequency.setValueAtTime(f,t);o.frequency.linearRampToValueAtTime(f*1.35,t+d*.5);o.frequency.linearRampToValueAtTime(f*.9,t+d);
  lp.type='lowpass';lp.frequency.value=380;lp.Q.value=9;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.08*v,t+.12);g.gain.exponentialRampToValueAtTime(.0006,t+d);
  o.connect(lp);lp.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+d+.05)}};
W.CRK=CRK;
if(W.on)on('frame',dt=>{if(W.PAU&&PAU.held)return;try{CRK.frame(Math.min(dt,.5))}catch(e){if(W.DBG)DBG.err='creak: '+(e.message||e)}});
})(typeof window!=='undefined'?window:globalThis);
