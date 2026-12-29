/* audio/gastank.js – a gáztartály hangjai (GTKS, v8.13): hangos sziszegés a szelepből és a megtelt tartály feszülése.
   A játék közös kimenetén (AC, S.set.vol) szól, a gép hangszereivel (js/mechfx.js MX). Fehér zaj saját, egyszer készülő pufferből: a gép barna zajában nincs elég magas hang. */
(function(W){
'use strict';
const D=W.GTKDATA,ok=()=>!!(W.MX&&MX.ok&&MX.ok());let WN=null;
function white(){if(WN&&WN.sampleRate===AC.sampleRate)return WN;const n=AC.sampleRate|0,b=AC.createBuffer(1,n,n),x=b.getChannelData(0);for(let i=0;i<n;i++)x[i]=Math.random()*2-1;return WN=b}
// egy zajréteg: szűrő típusa, frekvencia az elején és a végén, hossz, hangerő
function layer(ty,f0,f1,q,dur,g){const t=AC.currentTime,s=AC.createBufferSource(),f=AC.createBiquadFilter(),a=AC.createGain(),v=g*S.set.vol/100;s.buffer=white();s.loop=true;f.type=ty;f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+dur);
 a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(v,t+.02);a.gain.setValueAtTime(v,t+dur*.22);a.gain.exponentialRampToValueAtTime(.0008,t+dur);s.connect(f);f.connect(a);a.connect(AC.destination);s.start(t,Math.random()*.5);s.stop(t+dur+.05)}
W.GTKS={
 // k: a kezdő nyomás, 0–1. A hang addig tart, amíg a tartály kiürül
 dur:k=>Math.max(.25,D.TAU_S*Math.log(Math.max(1.6,k*D.P_MAX/D.P_EPS))),
 vent(k){if(!ok())return;const T=GTKS.dur(k),g=.35+.65*k;MX.tone('triangle',1500,620,.09,.14*g);MX.noise(420,120,T*.7,.3*g,.7);layer('highpass',4200,2400,.4,T,.34*g);layer('bandpass',6200,1500,.7,T,.55*g)},
 full(){if(!ok())return;MX.tone('sine',212,196,.5,.12);MX.tone('triangle',640,590,.35,.05,0,.05);layer('highpass',5200,4200,.5,.5,.06)}
};
})(typeof window!=='undefined'?window:globalThis);
