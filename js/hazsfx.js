/* DrillUp Core Quest – veszély-hangok és rezgés (HSFX), külső hangfájl nélkül.
   • A játék meglévő AudioContext-jét használja (az első érintéskor indul); egyetlen, egyszer legyártott 1,5 s-os fehérzaj-puffer,
     képkockánként nincs foglalás. Minden hang rövid, a csomópontok a lejátszás végén (onended) leválnak.
   • Jelzések (lehűlési idővel): kőzetütés-veszély (≥ 0,75: sávszűrt reccs 900 Hz/90 ms + 75 Hz-es puffanás, 2,5 s), kőzetütés
     (115->32 Hz-es zuhanó szinusz 240 ms + 700->120 Hz-es aluláteresztett zajlöket 280 ms), falösszenyomódás (> 30%: 58/61 Hz-es
     elhangolt háromszög-nyögés, 5 s -> ≥ 75%: 650 Hz-es fémes súrlódás, 3 s), gáz (≥ 300 ppm: 1400/1100 Hz-es kettős sípolás, 3,5 s ->
     ≥ 700 ppm: gyors 1800 Hz-es hármas sípolás + 2600 Hz fölötti sziszegés, 1,8 s), hidraulika (75–95 °C: szelep-sziszegés 1800 Hz, 5 s ->
     95 °C fölött éles gőz/olaj-sziszegés 2600 Hz, 2,5 s).
   • Rezgés: csak ha van navigator.vibrate, a játék aktív (nincs főmenü, nem rejtett a lap), nincs „kevesebb mozgás” beállítás és a
     Beállításokban engedélyezett (S.set.hap ≠ 0); legfeljebb 1,5 s-onként.
   • Hangerő/némítás a Beállítások szerint; főmenüben vagy rejtett lapnál minden veszély-hang leáll; egyszerre legfeljebb 4 hang. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('hazsfx');
const num=(v,d)=>typeof v==='number'&&isFinite(v)?v:d;
// jelzés -> lehűlés (s), rezgésminta
const CUE={rbWarn:{cd:2.5,hap:[25,40,25]},burst:{cd:.5,hap:[90,40,50]},groan:{cd:5,hap:null},pinch:{cd:3,hap:[25,40,25]},
 gasWarn:{cd:3.5,hap:[20,60,20]},gasCrit:{cd:1.8,hap:[20,60,20]},hydWarn:{cd:5,hap:null},hydCrit:{cd:2.5,hap:[30,40,30]}};
const HSFX={CUE,MAXV:4,voices:0,act:[],last:{},lastHap:-1e9,buf:null,acc:0,now:null,
 t(){return HSFX.now!=null?HSFX.now:Date.now()/1000},
 ctx(){try{return typeof AC!=='undefined'&&AC?AC:null}catch(e){return null}},
 vol(){try{return Math.max(0,Math.min(1,num(S.set.vol,60)/100))}catch(e){return 0}},
 active(){try{if(typeof document!=='undefined'&&document.hidden)return false;if(W.GM&&GM.paused())return false;return true}catch(e){return false}},
 // állapot -> kívánt jelzések (a magasabb fokozat kiváltja az alacsonyabbat)
 cues(v){const o=[];const rb=num(v.rockBurstRisk,0),cv=num(v.convergencePct,0),gp=num(v.gasPPM,0),ht=num(v.hydraulicTempC,35);
  if(rb>=.75)o.push('rbWarn');if(cv>=75)o.push('pinch');else if(cv>30)o.push('groan');if(gp>=700)o.push('gasCrit');else if(gp>=300)o.push('gasWarn');
  if(ht>95)o.push('hydCrit');else if(ht>75)o.push('hydWarn');return o},
 // lehűlés-kapu: true, ha most szólhat (és megjegyzi az időt)
 gate(k,now){const c=CUE[k];if(!c)return false;now=num(now,HSFX.t());const l=HSFX.last[k];if(l!=null&&now-l<c.cd)return false;HSFX.last[k]=now;return true},
 noise(){const A=HSFX.ctx();if(!A)return null;if(HSFX.buf&&HSFX.buf._ac===A)return HSFX.buf;try{const n=Math.max(1,Math.floor(A.sampleRate*1.5)),b=A.createBuffer(1,n,A.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;try{b._ac=A}catch(e){}HSFX.buf=b}catch(e){HSFX.buf=null}return HSFX.buf},
 // ---- építőelemek (minden csomópont a végén leválik) ----
 _end(nodes,src,c){const done=()=>{for(const n of nodes){try{n.disconnect()}catch(e){}}const i=HSFX.act.indexOf(src);if(i>=0)HSFX.act.splice(i,1);if(c&&--c.n===0)HSFX.voices=Math.max(0,HSFX.voices-1)};try{src.onended=done}catch(e){}},
 env(A,g,t0,dur,peak){const p=Math.max(1e-4,peak);g.gain.setValueAtTime(1e-4,t0);g.gain.exponentialRampToValueAtTime(p,t0+Math.min(.012,dur*.2));g.gain.exponentialRampToValueAtTime(1e-4,t0+dur)},
 tone(t0,dur,type,f0,f1,peak){const A=HSFX.ctx();if(!A)return;const o=A.createOscillator(),g=A.createGain();o.type=type;o.frequency.setValueAtTime(f0,t0);if(f1&&f1!==f0)o.frequency.exponentialRampToValueAtTime(f1,t0+dur);
  HSFX.env(A,g,t0,dur,peak*HSFX.vol());o.connect(g);g.connect(A.destination);o.start(t0);o.stop(t0+dur+.02);HSFX.reg(o,[o,g])},
 hiss(t0,dur,ftype,f0,f1,q,peak){const A=HSFX.ctx(),b=HSFX.noise();if(!A||!b)return;const s=A.createBufferSource(),f=A.createBiquadFilter(),g=A.createGain();s.buffer=b;f.type=ftype;f.Q.value=q;f.frequency.setValueAtTime(f0,t0);
  if(f1&&f1!==f0)f.frequency.exponentialRampToValueAtTime(f1,t0+dur);HSFX.env(A,g,t0,dur,peak*HSFX.vol());s.connect(f);f.connect(g);g.connect(A.destination);s.start(t0,Math.random()*Math.max(0,1.5-dur-.05));s.stop(t0+dur+.02);HSFX.reg(s,[s,f,g])},
 // egy jelzés (több rétegű is) = egy hang; az utolsó réteg végén szabadul fel
 reg(src,nodes){const c=HSFX._cue;HSFX.act.push(src);if(c)c.n++;HSFX._end(nodes,src,c)},
 // ---- a jelzések hangjai ----
 SYN:{
  rbWarn(t){HSFX.hiss(t,.09,'bandpass',900,900,6,.5);HSFX.tone(t+.01,.28,'sine',75,70,.6)},
  burst(t){HSFX.tone(t,.24,'sine',115,32,.8);HSFX.hiss(t,.28,'lowpass',700,120,.7,.7)},
  groan(t){HSFX.tone(t,1.1,'triangle',58,56,.28);HSFX.tone(t,1.1,'triangle',61,59,.22)},
  pinch(t){HSFX.hiss(t,.45,'bandpass',650,620,9,.35)},
  gasWarn(t){HSFX.tone(t,.12,'square',1400,1400,.14);HSFX.tone(t+.17,.12,'square',1100,1100,.14)},
  gasCrit(t){for(let i=0;i<3;i++)HSFX.tone(t+i*.1,.06,'square',1800,1800,.16);HSFX.hiss(t,.35,'highpass',2600,2600,.7,.18)},
  hydWarn(t){HSFX.hiss(t,.22,'highpass',1800,1800,.7,.14)},
  hydCrit(t){HSFX.hiss(t,.4,'bandpass',2600,2400,3,.3)}},
 // egy jelzés lejátszása: false, ha nincs hangkörnyezet, néma, szünetel, telített vagy lehűlés alatt
 play(k,now){if(!CUE[k]||!HSFX.active())return false;if(!HSFX.gate(k,now))return false;HSFX.hap(k);const A=HSFX.ctx();if(!A||!(HSFX.vol()>0))return false;if(HSFX.voices>=HSFX.MAXV)return false;
  const c={n:0};HSFX._cue=c;try{if(A.state&&A.state!=='running')return false;HSFX.SYN[k](A.currentTime+.01)}catch(e){return false}finally{HSFX._cue=null}if(c.n>0)HSFX.voices++;return c.n>0},
 // rezgés (feature-detektálás + aktív játék + nincs „kevesebb mozgás” + engedélyezve), 1,5 s-os ritkítással
 reduced(){try{return!!(W.CALM&&CALM.on())||!!(W.matchMedia&&W.matchMedia('(prefers-reduced-motion: reduce)').matches)}catch(e){return false}},
 hap(k){const c=CUE[k];if(!c||!c.hap)return false;try{const nv=W.navigator;if(!nv||typeof nv.vibrate!=='function')return false;if(!HSFX.active()||HSFX.reduced())return false;if(typeof S!=='undefined'&&S.set&&S.set.hap===0)return false;
  const now=HSFX.t();if(now-HSFX.lastHap<1.5)return false;HSFX.lastHap=now;nv.vibrate(c.hap);return true}catch(e){return false}},
 stopAll(){for(const s of HSFX.act.slice()){try{s.onended=null;s.stop()}catch(e){}try{s.disconnect()}catch(e){}}HSFX.act.length=0;HSFX.voices=0},
 // ~4 Hz-es kiértékelés a képkocka-eseményből
 frame(dt){if(!HSFX.active()){if(HSFX.act.length)HSFX.stopAll();return}HSFX.acc+=num(dt,0);if(HSFX.acc<.25)return;HSFX.acc=0;
  let v;try{v=Object.assign({},W.GM?GM.geoState():{},W.DRV?DRV.driveState():{})}catch(e){return}for(const k of HSFX.cues(v))HSFX.play(k)}
};
W.HSFX=HSFX;
if(W.on){on('frame',dt=>{try{HSFX.frame(dt)}catch(e){try{DBG.err='hazsfx: '+(e.message||e)}catch(_){}}});on('gm.burst',()=>{try{HSFX.play('burst')}catch(e){}})}
try{if(typeof document!=='undefined'&&document.addEventListener)document.addEventListener('visibilitychange',()=>{try{if(document.hidden)HSFX.stopAll()}catch(e){}})}catch(e){}
})(typeof window!=='undefined'?window:globalThis);
