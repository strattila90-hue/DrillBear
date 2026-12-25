/* A promóvideó hangjai: a böngészőben, OfflineAudioContextben szólalnak meg (tools/promovideo.js). sfx(c, kimenet, név, kezdés mp, hossz mp) */
'use strict';
module.exports=function sfx(c,out,name,t,len){
 const N=c.__n||(c.__n=(()=>{const b=c.createBuffer(1,c.sampleRate*4,c.sampleRate),d=b.getChannelData(0);let s=7;for(let i=0;i<d.length;i++){s=(s*16807)%2147483647;d[i]=s/1073741823.5-1}return b})());
 const g=(v,a,d)=>{const x=c.createGain();x.gain.setValueAtTime(0,t);x.gain.linearRampToValueAtTime(v,t+a);x.gain.exponentialRampToValueAtTime(1e-4,t+Math.max(a+.01,d));x.connect(out);return x};
 const noise=(type,f0,f1,q,v,a,d)=>{const s=c.createBufferSource(),f=c.createBiquadFilter();s.buffer=N;s.loop=true;f.type=type;f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+d);s.connect(f);f.connect(g(v,a,d));s.start(t);s.stop(t+d+.05)};
 const tone=(ty,f0,f1,v,a,d,dt)=>{const o=c.createOscillator(),T=t;t+=dt||0;o.type=ty;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+d);o.connect(g(v,a,d));o.start(t);o.stop(t+d+.05);t=T};
 const F={
  boom(k){tone('sine',95,26,.95*k,.006,1.9);noise('lowpass',1800,60,.6,.8*k,.004,2.2)},
  hit(){tone('sine',110,42,.5,.004,.3);noise('lowpass',700,120,.6,.25,.003,.18)},
  clank(){tone('square',620,560,.07,.002,.16);tone('sine',1480,1440,.1,.002,.4);noise('bandpass',2600,1600,3,.2,.002,.12)},
  whoosh(d){noise('bandpass',250,2400,1.2,.35,d*.6,d)},
  rumble(d){noise('lowpass',90,170,.8,.8,d*.7,d+.3)},
  grind(d){noise('bandpass',420,300,1.1,.22,.08,d);noise('lowpass',160,120,.7,.4,.08,d)},
  steam(d){noise('highpass',2600,1700,.6,.13,.12,d)},
  gush(d){noise('bandpass',500,900,.5,.4,.25,d);noise('lowpass',140,110,.7,.45,.2,d)},
  whistle(){for(const f of[466,587,698])tone('triangle',f*.985,f,.1,.07,1);noise('highpass',2400,3000,.6,.06,.05,.9)},
  chug(d){const T=t;for(let i=0;i*.3<d;i++){t=T+i*.3;noise('bandpass',700,350,.8,.22,.01,.16)}t=T},
  gems(){for(let i=0;i<24;i++)tone('sine',1050*Math.pow(2,[0,2,4,7,9][i%5]/12+(i/5|0)*.2),1050*Math.pow(2,[0,2,4,7,9][i%5]/12+(i/5|0)*.2),.05,.003,.5,.1+i*.06)},
  // ceruza a papíron: rövid, egyenetlen húzások
  pencil(d){const T=t;let s=3;const r=()=>(s=s*16807%2147483647)/2147483647;while(t<T+d*.6){const q=.14+r()*.3;noise('bandpass',2600+r()*1400,2200+r()*900,.9,.09+r()*.08,.03,q);t+=q+.03+r()*.07}t=T},
  ping(){tone('sine',1320,1310,.2,.004,1.3)},
  hum(d){tone('sine',52,41,.45,.8,d);tone('sine',104,82,.12,1,d)}};
 F[name](len||1)};
