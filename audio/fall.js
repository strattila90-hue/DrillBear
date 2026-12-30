/* audio/fall.js – a zuhanás hangjai (FSND): a sebességgel erősödő mély morajlás és vázzörgés; a fékezés előtti 3–2–1 tompa ütés, a „fék most” két ütés és gőzsóhaj.
   A régi 1500 Hz-es, folyton ismétlődő sípjel és a visszaszámláló csipogás helyett (tulajdonosi kérés). Hangfájl nincs, a számok: data/fallsnd.js. A szelet és a fék csikorgását a js/tunnels.js adja. */
(function(W){
'use strict';
const D=W.FSNDD;if(!D)return;
W.MODS=W.MODS||[];W.MODS.push('fallsnd');
const cl=(v,a,b)=>v>a?(v<b?v:b):a;let R=null,tl=0,zt=0;
// a hanghatások saját barna zaja, egyszer készül hangkörnyezetenként
const NB=new WeakMap(),brown=c=>{let b=NB.get(c);if(b)return b;const n=c.sampleRate*3|0;b=c.createBuffer(1,n,c.sampleRate);const d=b.getChannelData(0);let u=0;for(let i=0;i<n;i++){u=(u+.02*(Math.random()*2-1))/1.02;d[i]=u*3.5}const m=c.sampleRate*.1|0;for(let i=0;i<m;i++){const k=i/m;d[n-m+i]=d[n-m+i]*(1-k)+d[i]*k}NB.set(c,b);return b};
const filt=(c,o,ty,f,q)=>{const x=c.createBiquadFilter();x.type=ty;x.frequency.value=f;x.Q.value=q;x.connect(o);return x},gain=(c,o,v)=>{const g=c.createGain();g.gain.value=v;g.connect(o);return g};
const noise=(c,o,t,e,loop)=>{const s=c.createBufferSource();s.buffer=brown(c);s.loop=true;s.connect(o);s.start(t,Math.random()*2);if(!loop)s.stop(e);return s};
const env=(g,t,v,r)=>{g.setValueAtTime(0,t);g.linearRampToValueAtTime(v,t+.004);g.setTargetAtTime(0,t+.004,r)};
const vol=()=>typeof S!=='undefined'&&S&&S.set&&S.set.vol>0?Math.min(1,S.set.vol/100):0,ok=()=>typeof AC!=='undefined'&&!!AC&&AC.state==='running'&&vol()>0;
const FSND=W.FSND={
 // mennyire szóljon 0..1: v a sebesség (m/s), b a fék 0..1
 level(v,b){return Number.isFinite(v)?cl((v-D.V0)/(D.V1-D.V0),0,1)*(1-.6*cl(+b||0,0,1)):0},
 // egy tompa ütés; c lehet felvételhez OfflineAudioContext is
 hit(c,o,t,v){const H=D.HIT,g=gain(c,o,0),u=c.createOscillator();env(g.gain,t,v,H.T);u.type='sine';u.frequency.setValueAtTime(H.F[0],t);u.frequency.exponentialRampToValueAtTime(H.F[1],t+H.T);u.connect(g);u.start(t);u.stop(t+H.T*7);const k=gain(c,o,0);env(k.gain,t,v*1.6,H.KT);noise(c,filt(c,k,'lowpass',H.KF,.6),t,t+H.KT*8)},
 now(c,o,t,v){const N=D.NOW;FSND.hit(c,o,t,N.G*v);FSND.hit(c,o,t+N.GAP,N.G*v);const g=gain(c,o,0);env(g.gain,t+N.GAP,N.HISS*v*8,N.HT*.4);noise(c,filt(c,filt(c,g,'highpass',N.HF[0],.5),'lowpass',N.HF[1],.5),t+N.GAP,t+N.GAP+N.HT*3)},
 // a játékban: s = 3, 2, 1 (hátralévő mp), 0 = fék most
 cue(s){if(!ok())return false;const t=AC.currentTime+.01,v=vol();if(s>0)FSND.hit(AC,AC.destination,t,(D.HIT.G[s-1]||D.HIT.G[2])*v);else FSND.now(AC,AC.destination,t,v);return true},
 loop(c,o,t){const g=gain(c,o,0),f=filt(c,filt(c,g,'highpass',D.HP,.6),'lowpass',D.LP[0],.8),r=gain(c,g,0),b=filt(c,r,'bandpass',D.RF[0],D.RQ),n=noise(c,f,t,0,true);n.connect(b);return{c,g,f,r,b,n}},
 set(q,t,k,v){q.g.gain.setTargetAtTime(k*v,t,D.T_G);q.f.frequency.setTargetAtTime(D.LP[0]+(D.LP[1]-D.LP[0])*k,t,D.T_G);q.r.gain.setTargetAtTime(D.RAT/D.RUM*k,t,D.T_G);q.b.frequency.setTargetAtTime(D.RF[0]+(D.RF[1]-D.RF[0])*k,t,D.T_G)},
 free(){if(!R)return;try{R.n.stop();R.g.disconnect()}catch(e){}R=null},
 // képkockánként; csak esés közben él
 tick(dt){tl-=dt;if(tl>0)return;tl=D.T_ST;const N=W.NET,k=N&&N.falling&&!(W.PAU&&PAU.held)&&ok()?FSND.level(N.vz,N.bk):0;if(!(k>0)&&!R)return;
  if(R&&R.c!==AC)FSND.free();if(!R){if(!(k>0))return;R=FSND.loop(AC,AC.destination,AC.currentTime)}FSND.set(R,AC.currentTime,k,D.RUM*vol());zt=k>0?0:zt+D.T_ST;if(zt>D.T_FREE){zt=0;FSND.free()}}
};
if(W.on)W.on('frame',dt=>{try{FSND.tick(dt)}catch(e){if(W.DBG)DBG.err='fallsnd: '+(e.message||e)}});
})(typeof window!=='undefined'?window:globalThis);
