/* audio/horn.js – a gép mély, hajóduda-szerű kürtje (HORN, v8.36, tulajdonosi kérés): akkor szól, amikor a játékos indulna, de a legénység még kint van.
   Három fémes sípfej (alaphang, kvint, oktáv), enyhén elhangolt párokkal: ettől „él” a hang. Hangfájl nincs. Számok: data/hatch.js HORN. */
(function(W){
'use strict'
const D=W.HATCHDATA&&W.HATCHDATA.HORN;if(!D)return
W.MODS=W.MODS||[];W.MODS.push('horn')
const HORN=W.HORN={end:0,
 // a teljes hossz (s)
 dur(){const b=D.BLOW[D.BLOW.length-1];return b[0]+b[1]+D.OFF},
 // c: hangkimenet (felvételhez OfflineAudioContext is), t: kezdet, v: hangerő 0–1
 play(c,t,v){if(!(v>0)||!Number.isFinite(t))return 0;const f=c.createBiquadFilter(),m=c.createGain(),e=t+HORN.dur()+.1;f.type='lowpass';f.Q.value=.8;m.gain.setValueAtTime(0,t);f.frequency.setValueAtTime(D.LP[0],t)
  for(const b of D.BLOW){const a=t+b[0],z=a+b[1];m.gain.setValueAtTime(0,a);m.gain.linearRampToValueAtTime(D.G*v,a+D.ON);m.gain.setValueAtTime(D.G*v,z);m.gain.linearRampToValueAtTime(0,z+D.OFF*.5)
   f.frequency.setValueAtTime(D.LP[0],a);f.frequency.linearRampToValueAtTime(D.LP[1],a+D.ON*1.6);f.frequency.setValueAtTime(D.LP[1],z);f.frequency.linearRampToValueAtTime(D.LP[0],z+D.OFF*.5)}
  let n=0;for(let i=0;i<D.F.length;i++)for(let k=-1;k<2;k+=2){const o=c.createOscillator(),g=c.createGain();o.type='sawtooth';o.frequency.setValueAtTime(D.F[i]+k*D.DET*(1+i*.4),t);g.gain.value=(i===0?.5:i===1?.3:.2)*.6;o.connect(g);g.connect(f);o.start(t);o.stop(e);n++}
  f.connect(m);m.connect(c.destination);return n},
 // a játékban: némítva, vagy amíg az előző szól, nem indul újra
 blow(){try{if(typeof aInit==='function')aInit();if(typeof AC==='undefined'||!AC||!(S.set.vol>0))return false;const t=AC.currentTime;if(t<HORN.end&&HORN.end-t<HORN.dur()+1)return false;if(!HORN.play(AC,t+.02,S.set.vol/100))return false;HORN.end=t+HORN.dur();return true}catch(e){if(W.DBG)DBG.err='horn: '+(e.message||e);return false}}
}
})(typeof window!=='undefined'?window:globalThis)
