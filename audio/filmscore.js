/* DrillBear™ – a kisfilm hangsávjának lejátszója (v7.42).
   A kottát (audio/filmnotes.js) 2,4 mp-es darabokban, a háttérben kiszámolja (OfflineAudioContext), mindig néhány darabbal a film előtt járva,
   és a kész darabokat játssza le: gyenge telefonon sem recseg, hangfájl sincs. A film órája és a hang egymáshoz igazodik (drift). */
(function(W){
'use strict';
const CH=2.4,KEEP=5,LEAD=.6,SLIP=.25,PAN=9;
// hol szól a zenekarban (−1 bal … 1 jobb); a vonósok és a kar a hangmagasság szerint oszlanak el
const SEAT={brs:.18,box:-.22,hrp:-.42,flt:.3,tko:.12,tmp:-.12,cym:.38,hat:.34,snr:-.2,anv:-.36,sig:.4,bel:-.3,drp:9,crk:9,brd:9,tkl:9,thd:9};
const cl=(v,a,b)=>v<a?a:v>b?b:v,rnd=q=>{const s=Math.sin(q*91.7+3.1)*43758.5453;return s-Math.floor(s)};
const seat=e=>{const k=e[2],p=SEAT[k];if(p===9)return rnd(e[0])*1.5-.75;if(p!==undefined)return p;if(k==='str'||k==='stc'||k==='chr')return cl((62-e[3])/34,-.62,.62);return 0};
const SC={CH,KEEP,B:{},on:false,busy:false,k:0,z:null,c:null,b:null,src:[],sr:48000,v:null,at:0,
 P:null,
 // melyik film: a bevezető (alap) vagy a zárófilm (FILM.FIN), vagy egy átvezető a saját kottájával (P.NT, js/scenes.js)
 use(P){if(P===W.FILM)P=null;if(SC.P===P)return;SC.stop(0);SC.P=P;SC.B={};SC.v=null;SC.at=0},
 parts(){return Math.ceil((SC.P||W.FILM).DUR/CH)},
 part(k){const a=k*CH-1e-6,b=a+CH,o=[];for(const e of (SC.P&&SC.P.NT?SC.P.NT():W.FNOTES.list(SC.P?'fin':''))){if(e[0]>=b)break;if(e[0]>=a)o.push(e)}return o},
 // hangerő: a zene és a hangok saját beállítása szerint [zene, zörej]
 vol(){try{const q=S.set,v=x=>cl(+x||0,0,100)/100;return[Math.pow(v(q.mus==null?45:q.mus),.62)*1.15,Math.pow(v(q.vol),.8)*1.15]}catch(e){return[.7,.8]}},
 // egy darab elkészítése: zengő és kiegyenlítő nélkül, a lecsengésekkel együtt
 bake(k,sr,v){const E=SC.part(k),T=W.FINST.TAIL,O=W.OfflineAudioContext||W.webkitOfflineAudioContext;if(!E.length||!O)return Promise.resolve(null);
  let len=.2;for(const e of E)len=Math.max(len,e[0]-k*CH+(e[4]||0)+(T[e[2]]||1)+.05);
  return new Promise((ok,no)=>{const c=new O(2,Math.ceil(len*sr),sr),P=[],bus=[c.createGain(),c.createGain()];bus[0].gain.value=.8*v[0];bus[1].gain.value=.72*v[1];
   const out=(e)=>{const i=Math.round((seat(e)+1)/2*(PAN-1)),j=i+(e[1]?PAN:0);if(P[j])return P[j];const b=bus[e[1]];if(!c.createStereoPanner)return P[j]=b;const p=c.createStereoPanner();p.pan.value=i/(PAN-1)*2-1;p.connect(b);return P[j]=p};
   bus[0].connect(c.destination);bus[1].connect(c.destination);for(const e of E){if(!v[e[1]])continue;const f=W.FINST.I[e[2]];if(f)f(c,out(e),Math.max(0,e[0]-k*CH),e[3],e[4],e[5],e[6])}
   c.oncomplete=e=>ok(e.renderedBuffer);const p=c.startRendering();if(p&&p.then)p.then(ok,no)})},
 // előkészítés: a film indulása előtt is hívható (a főmenü alatt)
 prep(c){const v=SC.vol();if(!SC.v||v[0]!==SC.v[0]||v[1]!==SC.v[1]||(c&&c.sampleRate!==SC.sr)){SC.B={};SC.v=v;if(c)SC.sr=c.sampleRate}SC.feed()},
 feed(){if(SC.busy||!SC.v||!W.FNOTES||SC.v[0]+SC.v[1]<=0)return;const n=Math.min(SC.parts(),SC.at+KEEP);let k=SC.at;while(k<n&&k in SC.B)k++;if(k>=n)return;SC.busy=true;const B=SC.B;
  SC.bake(k,SC.sr,SC.v).then(b=>{B[k]=b;SC.busy=false;SC.feed()},()=>{B[k]=null;SC.busy=false})},
 // élő rész: a darabok → zengő → kiegyenlítő → hangszóró
 room(c){const n=c.sampleRate*2.6|0,b=c.createBuffer(2,n,c.sampleRate);for(let k=0;k<2;k++){const d=b.getChannelData(k);let s=777+k*31,l=0;for(let i=0;i<n;i++){s=(s*16807)%2147483647;const q=i/n;l+=((s/1073741823.5-1)-l)*(.75-.55*q);d[i]=l*Math.pow(1-q,2.6)*(i<c.sampleRate*.014?i/(c.sampleRate*.014):1)}}const v=c.createConvolver();v.buffer=b;return v},
 bus(c,out){const g=c.createGain(),k=c.createDynamicsCompressor(),i=c.createGain(),r=SC.room(c),s=c.createGain(),w=c.createGain();k.threshold.value=-15;k.ratio.value=5;k.attack.value=.004;k.release.value=.16;s.gain.value=.4;w.gain.value=.55;
  // hangszín: kevesebb mély, több közép és fény, hogy telefon hangszóróján is szóljon
  const q=(ty,f,g2,Q)=>{const x=c.createBiquadFilter();x.type=ty;x.frequency.value=f;x.gain.value=g2;if(Q)x.Q.value=Q;return x},lo=q('lowshelf',125,-4.5),mi=q('peaking',1500,3,.6),hi=q('highshelf',3800,4.5),o=c.createGain();o.gain.value=.86;
  i.connect(g);i.connect(s);s.connect(r);r.connect(w);w.connect(g);g.connect(lo);lo.connect(mi);mi.connect(hi);hi.connect(k);k.connect(o);o.connect(out);return{i,g,k:o}},
 start(c,t){SC.stop(0);SC.at=Math.max(0,Math.floor((t||0)/CH));SC.prep(c);if(!c||SC.v[0]+SC.v[1]<=0)return;try{SC.b=SC.bus(c,c.hw||c.destination);SC.c=c;SC.on=true;SC.k=SC.at;SC.z=null}catch(e){SC.on=false}},
 put(b,t,o){const c=SC.c,q=c.createBufferSource(),g=c.createGain();q.buffer=b;if(o>0){g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(1,t+.03)}q.connect(g);g.connect(SC.b.i);q.start(t,o);q._g=g;q.onended=()=>{const i=SC.src.indexOf(q);if(i>=0)SC.src.splice(i,1);try{g.disconnect()}catch(e){}};SC.src.push(q)},
 cut(){const c=SC.c;for(const q of SC.src)try{q.onended=null;q._g.gain.cancelScheduledValues(c.currentTime);q._g.gain.setTargetAtTime(0,c.currentTime,.02);q.stop(c.currentTime+.12)}catch(e){}SC.src=[]},
 // a film minden képkockánál hívja; visszaadja, mennyivel jár a hang a film előtt (mp)
 tick(t){if(!SC.on)return 0;const c=SC.c;SC.at=Math.max(0,Math.floor(t/CH));if(c.state!=='running'){SC.z=null;SC.feed();return 0}
  const n=c.currentTime;let d=SC.z===null?9:n-SC.z-t;if(Math.abs(d)>SLIP){SC.cut();SC.z=n-t;SC.k=SC.at;d=0}
  while(SC.k<SC.parts()&&SC.k*CH<t+LEAD){if(!(SC.k in SC.B)){if((SC.k+1)*CH<t)SC.k++;else break}else{const b=SC.B[SC.k],w=SC.z+SC.k*CH;if(b)try{const p=Math.max(n+.01,w),o=p-w;if(o<b.duration)SC.put(b,p,o<.002?0:o)}catch(e){}if(SC.k<SC.at)delete SC.B[SC.k];SC.k++}}
  for(const k in SC.B)if(+k<SC.at-1)delete SC.B[k];SC.feed();return d},
 // vége vagy kihagyás: f mp alatt elhalkul
 stop(f){if(!SC.on)return;SC.on=false;const b=SC.b,c=SC.c,q=SC.src;SC.src=[];SC.b=SC.c=null;try{b.g.gain.cancelScheduledValues(c.currentTime);b.g.gain.setTargetAtTime(0,c.currentTime,Math.max(.01,(f||0)/3));setTimeout(()=>{for(const s of q)try{s.onended=null;s.stop()}catch(e){}try{b.g.disconnect();b.k.disconnect()}catch(e){}},(f||0)*1000+500)}catch(e){}},
 free(){SC.stop(0);SC.B={};SC.v=SC.P=null;SC.at=0}
};
W.FSCORE=SC;if(typeof module!=='undefined')module.exports=SC;
})(typeof window!=='undefined'?window:globalThis);
