/* A promóvideó saját zenéje: 125 BPM, d-moll, lábdob + torzított basszus + fúvós ütések; a szakaszok a vágókönyv jeleneteire esnek.
   Csak eszköz, nem a játék része. A böngészőben, OfflineAudioContextben szól (tools/promovideo.js). track(c, kimenet, {jelenet: kezdő ütés}, B = egy ütés mp) */
'use strict';
module.exports=function track(c,out,M,B){
 const sr=c.sampleRate,T=b=>b*B,mid=n=>440*Math.pow(2,(n-69)/12);
 // --- végfok: enyhe telítés, majd kompresszor ---
 const comp=c.createDynamicsCompressor(),sat=c.createWaveShaper(),pre=c.createGain(),W=n=>{const a=new Float32Array(1025);for(let i=0;i<1025;i++){const x=i/512-1;a[i]=Math.tanh(x*n)/Math.tanh(n)}return a};
 comp.threshold.value=-16;comp.ratio.value=4;comp.attack.value=.004;comp.release.value=.12;pre.gain.value=.62;sat.curve=W(1.6);pre.connect(sat);
 const eq=(ty,f,g)=>{const q=c.createBiquadFilter();q.type=ty;q.frequency.value=f;q.gain.value=g;return q},hp=eq('highpass',32,0),mud=eq('peaking',180,-3),pres=eq('peaking',2400,4),air=eq('highshelf',6000,4),lvl=c.createGain();lvl.gain.value=.6; // telefonon is szóljon: kevesebb dörmögés, több jelenlét
 sat.connect(hp);hp.connect(mud);mud.connect(pres);pres.connect(air);air.connect(comp);comp.connect(lvl);lvl.connect(out);
 const duck=c.createGain();duck.connect(pre); // a lábdob alatt lehúzódó sáv: ettől lüktet
 // tér: rövid, sötét utózengés
 const rv=c.createConvolver(),ir=c.createBuffer(2,sr*2.2,sr);let s0=9;const rnd=()=>(s0=s0*16807%2147483647)/1073741823.5-1;for(let k=0;k<2;k++){const d=ir.getChannelData(k);let l=0;for(let i=0;i<d.length;i++){l+=(rnd()-l)*.35;d[i]=l*Math.pow(1-i/d.length,3)}}rv.buffer=ir;const rg=c.createGain();rg.gain.value=.3;rv.connect(rg);rg.connect(duck);
 const nb=c.createBuffer(1,sr*2,sr);{const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=rnd()}
 const env=(t,v,a,d,to)=>{const g=c.createGain();g.gain.setValueAtTime(1e-4,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(1e-4,t+a+d);for(const q of to)g.connect(q);return g};
 const osc=(ty,f,t,d,to,det)=>{const o=c.createOscillator();o.type=ty;o.frequency.setValueAtTime(f,t);if(det)o.detune.value=det;o.connect(to);o.start(t);o.stop(t+d);return o};
 const noise=(t,d,ty,f0,f1,q,v,a,to)=>{const s=c.createBufferSource(),f=c.createBiquadFilter();s.buffer=nb;s.loop=true;f.type=ty;f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+d);s.connect(f);f.connect(env(t,v,a,d,to||[pre]));s.start(t,Math.abs(rnd())*1.5);s.stop(t+a+d+.02)};
 // --- hangszerek (b: ütés) ---
 const kick=(b,v=1)=>{const t=T(b),o=osc('sine',190,t,.42,env(t,1.05*v,.002,.36,[pre]));o.frequency.exponentialRampToValueAtTime(47,t+.085);noise(t,.02,'highpass',2500,2500,.7,.3*v,.001);
  duck.gain.setValueAtTime(.22,t);duck.gain.linearRampToValueAtTime(1,t+B*.62)};
 const snare=(b,v=1)=>{const t=T(b);noise(t,.17,'bandpass',2600,1800,.5,1.25*v,.002,[pre,rv]);const o=osc('triangle',230,t,.14,env(t,.5*v,.002,.11,[pre]));o.frequency.exponentialRampToValueAtTime(150,t+.08)};
 const hat=(b,v,o)=>noise(T(b),o?.16:.035,'highpass',8200,9000,.8,.3*v,.001);
 const tom=(b,n,v=1)=>{const t=T(b),o=osc('sine',mid(n)*2.1,t,.7,env(t,.95*v,.003,.55,[pre,rv]));o.frequency.exponentialRampToValueAtTime(mid(n),t+.09);noise(t,.09,'lowpass',900,200,.7,.5*v,.002,[pre,rv])};
 const dist=c.createWaveShaper(),bf=c.createBiquadFilter();dist.curve=W(5);bf.type='lowpass';bf.Q.value=5;bf.frequency.value=520;const bg=c.createGain();bg.gain.value=.3;bf.connect(dist);dist.connect(bg);bg.connect(duck);{const e=c.createBiquadFilter(),h=c.createWaveShaper(),k=c.createGain();e.type='bandpass';e.frequency.value=1100;e.Q.value=.6;h.curve=W(9);k.gain.value=.16;dist.connect(e);e.connect(h);h.connect(k);k.connect(duck)}// a basszus karcos felső része
 const bass=(b,n,l,v=1,cut=900)=>{const t=T(b),d=T(l);bf.frequency.setValueAtTime(cut,t);bf.frequency.exponentialRampToValueAtTime(Math.max(120,cut*.35),t+d);const g=env(t,.5*v,.004,d,[bf]);osc('sawtooth',mid(n),t,d+.03,g,-7);osc('square',mid(n),t,d+.03,g,6);osc('sine',mid(n),t,d+.03,env(t,.38*v,.004,d,[duck]))};
 const brass=(b,ns,l,v=1,cut=3200)=>{const t=T(b),d=T(l),f=c.createBiquadFilter();f.type='lowpass';f.Q.value=1.2;f.frequency.setValueAtTime(350,t);f.frequency.exponentialRampToValueAtTime(cut,t+.035);f.frequency.exponentialRampToValueAtTime(500,t+d+.05);f.connect(duck);f.connect(rv);for(const n of ns)for(const e of[-13,0,12])osc('sawtooth',mid(n),t,d+.06,env(t,.15*v,.006,d,[f]),e)};
 const pluck=(b,n,v=1)=>{const t=T(b),f=c.createBiquadFilter();f.type='lowpass';f.frequency.setValueAtTime(4200,t);f.frequency.exponentialRampToValueAtTime(500,t+.16);f.connect(duck);f.connect(rv);osc('sawtooth',mid(n),t,.24,env(t,.26*v,.002,.2,[f]),5);osc('square',mid(n),t,.24,env(t,.12*v,.002,.2,[f]),-6)};
 const lead=(b,n,l,v=1)=>{const t=T(b),d=T(l),f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=4600;f.connect(duck);f.connect(rv);for(const[ty,e,k]of[['sawtooth',-9,1],['sawtooth',9,1],['square',0,.6]]){const g=c.createGain();g.gain.setValueAtTime(1e-4,t);g.gain.linearRampToValueAtTime(.2*v*k,t+.012);g.gain.setValueAtTime(.2*v*k,t+d*.75);g.gain.linearRampToValueAtTime(1e-4,t+d);g.connect(f);osc(ty,mid(n),t,d+.02,g,e)}};
 const drone=(b,n,l,v)=>{v*=.24;const t=T(b),d=T(l),f=c.createBiquadFilter(),g=c.createGain();f.type='lowpass';f.frequency.setValueAtTime(140,t);f.frequency.linearRampToValueAtTime(700,t+d);g.gain.setValueAtTime(1e-4,t);g.gain.linearRampToValueAtTime(v,t+d*.9);g.gain.linearRampToValueAtTime(1e-4,t+d);f.connect(g);g.connect(pre);for(const e of[-9,7])osc('sawtooth',mid(n),t,d,f,e);osc('sawtooth',mid(n+7),t,d,f,3)};
 const rise=(b,l,v=.3)=>{const t=T(b),d=T(l),s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=nb;s.loop=true;f.type='bandpass';f.Q.value=1.4;f.frequency.setValueAtTime(300,t);f.frequency.exponentialRampToValueAtTime(8000,t+d);g.gain.setValueAtTime(1e-4,t);g.gain.exponentialRampToValueAtTime(v,t+d);s.connect(f);f.connect(g);g.connect(pre);s.start(t);s.stop(t+d);const h=c.createGain();h.gain.setValueAtTime(1e-4,t);h.gain.exponentialRampToValueAtTime(v*.3,t+d);h.connect(pre);const o=osc('sawtooth',mid(50),t,d,h);o.frequency.exponentialRampToValueAtTime(mid(74),t+d)};
 const impact=(b,v=1)=>{const t=T(b),o=osc('sine',120,t,2.2,env(t,1.1*v,.003,2,[pre]));o.frequency.exponentialRampToValueAtTime(29,t+.5);noise(t,1.7,'lowpass',7000,150,.5,.7*v,.002,[pre,rv]);noise(t,1.9,'highpass',5200,7600,.5,.24*v,.002,[pre])};
 const roll=(b,l)=>{const n=l*4;for(let i=0;i<n;i++)snare(b+i/4,.25+.6*i/n);for(let i=0;i<4;i++)snare(b+l-.5+i/8,.75)};
 const heart=(b,v)=>{tom(b,26,v);tom(b+.42,24,v*.65)};
 // --- szakaszok ---
 const P=[[38,[62,65,69]],[34,[58,62,65]],[41,[60,65,69]],[36,[60,64,67]]],ST=[0,.75,1.5,2.5,3.25];
 const MEL=[[0,74,.75],[.75,77,.75],[1.5,76,.5],[2,74,1],[3,69,1],[4,70,.75],[4.75,74,.75],[5.5,77,.5],[6,74,2],[8,77,.75],[8.75,81,.75],[9.5,79,.5],[10,77,1],[11,72,1],[12,76,.75],[12.75,79,.75],[13.5,76,.5],[14,72,1],[15,73,1]];
 const full=(a,n,o)=>{for(let b=0;b<n;b++){const bar=(b>>2)%4,[r,ch]=P[bar],q=b%4,last=o.fill&&b>=n-2;if(!last)kick(a+b);if(q%2)snare(a+b,.85);
   for(let i=0;i<4;i++)hat(a+b+i/4,i===2?1.1:i?.55:.35,i===2);
   for(const[i,l]of[[0,.22],[.5,.22],[.75,.22]])bass(a+b+i,r+(i===.75&&q===3?12:0),l,1,o.cut||1300);
   if(q===0)for(const i of ST)if(b+i<n)brass(a+b+i,ch.concat(r+12),i===ST[4]?.6:.3,o.st||1);
   if(o.arp)for(let i=0;i<4;i++)pluck(a+b+i/4,ch[(b*4+i)%3]+12*(1+(b*4+i>>1)%2),.8)}
  if(o.mel)for(const[b,m,l]of MEL)if(b+o.mel<n)lead(a+b+o.mel,m,l,.9);if(o.fill)roll(a+n-2,2)};
 const go=M.logo,wk=M.depo,bo=M.robbanas,gr=M.gromor,d2=M.kozep,ey=M.szem,ve=M.vege,E=M.END;
 // felvezetés: dobbanás, lüktető basszus, pergő; fél ütés csend a becsapódás előtt
 drone(0,38,go-.5,.3);impact(0,.55);for(let b=0;b<4;b+=2)heart(b,.8);for(let b=4;b<go-.5;b+=.5)bass(b,b<8?38:b<10?41:43,.3,.8,300+b*70);for(let b=4;b<go-1;b++)kick(b,.75);for(let b=4;b<go-1;b+=.25)hat(b,.2+b*.05);roll(8,go-.5-8);rise(4,go-.5-4,.34);
 impact(go);full(go,16,{mel:0});impact(go+16,.5);full(go+16,wk-go-16,{mel:1e-9,arp:1});
 impact(wk,.5);full(wk,bo-wk,{st:.9,arp:1,cut:1900,fill:1});rise(wk+4,bo-wk-4,.24);
 // a gép vége: gyorsuló riasztás, robbanás, visszhang
 for(let i=0;i<16;i++){pluck(bo+i/4,i%2?80:74,.6+i*.05);if(i%2===0)bass(bo+i/4,38+(i>>3),.2,.9,700)}rise(bo,4,.34);impact(bo+4,1.25);heart(bo+6,.6);
 // Gro'Mor: féltempó, súlyos dobok, feszült kromatika
 drone(gr,26+12,gr?16:0,.24);for(let b=0;b<16;b+=4){impact(gr+b,b?.35:.8);tom(gr+b,31,1.1);tom(gr+b+1.5,29,.8);tom(gr+b+2.5,33,.9);tom(gr+b+3.25,29,.6);snare(gr+b+2,.7);const r=[38,39,38,41][b/4];for(let i=0;i<8;i++)bass(gr+b+i/2,r,.2,.75,420+b*45);for(let i=0;i<16;i++)hat(gr+b+i/4,.35+(i%4===2?.4:0));brass(gr+b,[r+12,r+19,r+24],1.6,1.1,1500)}roll(gr+12,3.5);rise(gr+8,7.5,.32);
 // a Föld közepe: teljes erő
 impact(d2,1.1);full(d2,ey-d2,{mel:1e-9,arp:1,cut:1900,st:1.1});
 // a szem: csend, szívverés, felfutás
 impact(ey,.9);drone(ey,38,ve-ey,.3);for(let b=0;b<ve-ey;b+=2)heart(ey+b,.9);rise(ey+3,ve-ey-3,.3);
 // a rajzoló kéz alatt épül, a logóra csapódik be
 impact(ve,1);for(let b=0;b<13.5;b+=.25){const[r,ch]=P[(b>>2)%4];pluck(ve+b,ch[(b*4)%3]+12*(1+((b*4>>1)%2)),.5+b*.05);if(b%.5===0)bass(ve+b,r,.24,.8,350+b*90)}for(let b=4;b<13;b++){kick(ve+b,.9);if(b%2)snare(ve+b,.6)}roll(ve+10,3.5);rise(ve+6,7.5,.36);
 const f=ve+14;impact(f,1.3);kick(f);tom(f,26,1.2);brass(f,[50,57,62,65,69,74],5,1.5,4200);bass(f,26+12,3,1,1200);brass(f+3,[50,57,62,66,69,74],Math.max(1,E-f-3.5),1.1,3000);tom(f+3,26,.8);
};
