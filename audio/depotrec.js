/* audio/depotrec.js – v8.67: a Depó felvett hangjai (D2R). A kicsomagolás a háttérben fut; amíg egy felvétel nincs meg (vagy nem tölthető be), a kódból készült
   hang szól helyette (audio/depotinst.js). Számok: data/depotrec.js. A hívó a D2A (audio/depotyard.js) és a D2SND (audio/depot2.js). */
(function(W){
'use strict';
const D=W.DRECD;if(!D)return;
const B={};let busy='',list=null,at=0;
const src=(c,k,o,t,v)=>{const b=c.createBufferSource(),g=c.createGain();b.buffer=B[k];g.gain.value=v;b.connect(g);g.connect(o);return{b,g,t}};
const R={
 B,err:'',
 has(k){return!!B[k]},
 // egyszerre egy fájl tölt; hívható akárhányszor. true: nincs több teendő
 load(c){if(!c||typeof W.fetch!=='function'||!c.decodeAudioData)return true;if(!list)list=Object.keys(D.ONE).concat(Object.keys(D.LOOP));if(busy)return false;if(at>=list.length)return true;
  const k=busy=list[at++];W.fetch(D.DIR+k+D.EXT).then(r=>{if(!r.ok)throw new Error(r.status);return r.arrayBuffer()}).then(a=>new Promise((y,n)=>{const p=c.decodeAudioData(a,y,n);if(p&&p.catch)p.catch(n)})).then(b=>{B[k]=b}).catch(e=>{R.err=k+': '+(e&&e.message||e)}).then(()=>{busy=''});return false},
 // egyszeri hang: q a lejátszási sebesség
 one(c,o,t,k,q,v){if(!B[k])return false;const s=src(c,k,o,t,v);s.b.playbackRate.value=q;s.b.start(t);return true},
 // folyamatos hang a képi hangszer (hydr, rock, grain, belt) helyett; ugyanaz a felület, mint a D2I.LOOP-é. null: nincs felvétel
 loop(n,c,o,t){const m=D.MAP[n],e=m&&D.LOOP[m[0]];if(!e||!B[m[0]])return null;const f=c.createBiquadFilter();f.type='lowpass';f.Q.value=.4;f.frequency.value=m[3];f.connect(o);const s=src(c,m[0],f,t,0);
  s.b.playbackRate.value=m[1];s.b.loop=true;s.b.loopStart=e[0];s.b.loopEnd=e[1];s.b.start(t,e[0]+(t*.37%1)*(e[1]-e[0]));
  return{set(T,v,a){a=a>0?a<1?a:1:0;s.g.gain.setTargetAtTime(v*m[2],T,D.FADE);f.frequency.setTargetAtTime(m[3]+(m[4]-m[3])*a,T,D.SMOOTH)},stop(T){try{s.b.stop(T)}catch(x){}}}}
};
W.D2R=R;
})(typeof window!=='undefined'?window:globalThis);
