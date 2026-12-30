/* audio/gastank.js – a gáztartály hangjai (GTKS, v8.13): hangos sziszegés a szelepből és a megtelt tartály feszülése.
   A játék közös kimenetén (AC, S.set.vol) szól, a gép hangszereivel (js/mechfx.js MX). Fehér zaj saját, egyszer készülő pufferből: a gép barna zajában nincs elég magas hang. */
(function(W){
'use strict';
const D=W.GTKDATA,ok=()=>!!(W.MX&&MX.ok&&MX.ok());let WN=null;
function white(){if(WN&&WN.sampleRate===AC.sampleRate)return WN;const n=AC.sampleRate|0,b=AC.createBuffer(1,n,n),x=b.getChannelData(0);for(let i=0;i<n;i++)x[i]=Math.random()*2-1;return WN=b}
// egy zajréteg: szűrő típusa, frekvencia az elején és a végén, hossz, hangerő
function layer(ty,f0,f1,q,dur,g,out){const t=AC.currentTime,s=AC.createBufferSource(),f=AC.createBiquadFilter(),a=AC.createGain(),v=out?g:g*S.set.vol/100;s.buffer=white();s.loop=true;f.type=ty;f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+dur);
 a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(v,t+.02);a.gain.setValueAtTime(v,t+dur*.22);a.gain.exponentialRampToValueAtTime(.0008,t+dur);s.connect(f);f.connect(a);a.connect(out||AC.destination);s.start(t,Math.random()*.5);s.stop(t+dur+.05)}
// a lefúvatás közös kimenete: lágy határoló (tanh), hogy a hangos sziszegés ne recsegjen; utána a játék hangereje
let BUS=null;function bus(){if(!BUS||BUS.ac!==AC){const c=AC.createWaveShaper(),v=AC.createGain(),n=1025,q=new Float32Array(n);for(let i=0;i<n;i++)q[i]=Math.tanh((i/(n-1)*2-1)*2)/Math.tanh(2)*.92;c.curve=q;const g=AC.createGain();g.gain.value=.7;g.connect(c);c.connect(v);v.connect(AC.destination);BUS={ac:AC,in:g,v}}BUS.v.gain.value=S.set.vol/100;return BUS.in}
W.GTKS={
 // k: a kezdő nyomás, 0–1. A hang addig tart, amíg a tartály kiürül
 dur:k=>Math.max(D.BURST_S,D.TAU_S*Math.log(Math.max(1.6,k*D.P_MAX/D.P_EPS))),
 // v8.37: a régi hang GAIN-szerese; nyitáskor ütés és mély dörej, utána éles sziszegés
 vent(k){if(!ok())return;const T=GTKS.dur(k),g=(.55+.45*k)*D.GAIN,o=bus();MX.thud(.16+.12*k,85);layer('lowpass',900,110,.6,Math.min(T,.9),.5*g,o);layer('highpass',4200,2400,.4,T,.34*g,o);layer('bandpass',6200,1500,.7,T,.55*g,o);layer('bandpass',1100,380,.6,T*.8,.3*g,o)},
 full(){if(!ok())return;MX.tone('sine',212,196,.5,.12);MX.tone('triangle',640,590,.35,.05,0,.05);layer('highpass',5200,4200,.5,.5,.06)}
};
})(typeof window!=='undefined'?window:globalThis);
