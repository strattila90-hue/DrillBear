/* audio/airbrace.js – v8.74 (tulajdonosi döntés: hangos és valódi legyen): a Légtámasz fúvókáinak hangja (ABRS) felvett levegőkifúvásokból. Előállítás: tools/airjet/sound.py, források: tools/airjet/hang/FORRAS.md.
   A három felvétel a gép felállásakor töltődik be, a kicsomagolás a háttérben fut; amíg nincs meg, a gáztartály szelepe szól helyette. Számok: data/airbrace.js SND. */
(function(W){
'use strict';
const D=W.ABRD&&W.ABRD.SND;if(!D)return;
const B=[];let ac=null,at=0,busy=false,src=null,gain=null,out=null;
// lágy határoló, hogy a hangos, egymásba érő kifúvások ne recsegjenek
function bus(c){if(!out||out.context!==c){const n=1025,q=new Float32Array(n);for(let i=0;i<n;i++)q[i]=Math.tanh((i/(n-1)*2-1)*1.6)/Math.tanh(1.6)*.97;out=c.createWaveShaper();out.curve=q;out.connect(c.destination)}return out}
const ctx=()=>typeof AC!=='undefined'&&AC&&S.set.vol>0?AC:null;
const ABRS=W.ABRS={B,err:'',
 // egyszerre egy felvétel töltődik; a következőt a befejezése indítja
 load(){const c=ctx();if(!c||busy||typeof W.fetch!=='function'||!c.decodeAudioData)return;if(ac!==c){ac=c;B.length=0;at=0}if(at>=D.SRC.length)return;const i=at++;busy=true;
  W.fetch(D.SRC[i]).then(r=>{if(!r.ok)throw new Error(r.status);return r.arrayBuffer()}).then(a=>new Promise((y,n)=>{const p=c.decodeAudioData(a,y,n);if(p&&p.catch)p.catch(n)})).then(b=>{B.push(b)}).catch(e=>{ABRS.err=D.SRC[i]+': '+(e&&e.message||e)}).then(()=>{busy=false;if(at<D.SRC.length)ABRS.load()})},
 // egy kilövés a c kimenetre (felvételhez OfflineAudioContext is); n: hányadik, v: hangerő 0–1
 play(c,n,t,v){const b=B[n%B.length],s=c.createBufferSource(),g=c.createGain();s.buffer=b;s.playbackRate.value=D.RATE[n%D.RATE.length];g.gain.value=D.G*v*.625;s.connect(g);g.connect(bus(c));s.start(t);src=s;gain=g;return s},
 fire(n){try{const c=ctx();if(!c)return false;ABRS.off();if(!B.length||ac!==c){ABRS.load();if(W.GTKS)GTKS.vent(0);return false}ABRS.play(c,n,c.currentTime,S.set.vol/100);return true}catch(e){if(W.DBG)DBG.err='légtámasz hang: '+(e.message||e);return false}},
 // a szelep bezár: a hang gyorsan, de nem csattanva hal el
 off(){if(!gain)return;try{const t=ac.currentTime;gain.gain.setTargetAtTime(0,t,D.FADE);src.stop(t+D.FADE*8)}catch(e){}gain=src=null}};
W.MODS=W.MODS||[];W.MODS.push('airbrace-snd');
})(typeof window!=='undefined'?window:globalThis);
