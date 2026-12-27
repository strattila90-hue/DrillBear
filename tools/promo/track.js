/* A promóvideó és a játékbemutató saját zenéje: rejtélyes, d-moll, 125 BPM fél tempóérzettel (4 ütés = 1 lépés). Mély morajlás, üvegharang-dallam,
   pengetett kíséret visszhanggal, óraketyegés, távoli kórus, mély dobok; a harmónia Dm – B-moll – Esz – A (kromatikus terc és nápolyi akkord).
   Csak eszköz, nem a játék része. A böngészőben, OfflineAudioContextben szól (tools/promovideo.js). track(c, kimenet, {jelenet: kezdő ütés, END, CH: [fejezetek kezdő ütései]}, B = egy ütés mp) */
'use strict';
module.exports=function track(c,out,M,B){
 const sr=c.sampleRate,T=b=>Math.max(0,b*B),mid=n=>440*Math.pow(2,(n-69)/12);
 // --- végfok ---
 const G=v=>{const g=c.createGain();g.gain.value=v;return g},eq=(ty,f,g,q)=>{const e=c.createBiquadFilter();e.type=ty;e.frequency.value=f;e.gain.value=g||0;if(q)e.Q.value=q;return e};
 const comp=c.createDynamicsCompressor(),pre=G(.34),hp=eq('highpass',30),mud=eq('peaking',240,-2),pres=eq('highshelf',2200,4),lvl=G(.9);comp.threshold.value=-14;comp.ratio.value=2;comp.attack.value=.01;comp.release.value=.2;
 pre.connect(hp);hp.connect(mud);mud.connect(pres);pres.connect(comp);comp.connect(lvl);lvl.connect(out);
 // tér: hosszú, sötét csarnok; visszhang: pontozott nyolcad
 let s0=9;const rnd=()=>(s0=s0*16807%2147483647)/1073741823.5-1;
 const rv=c.createConvolver(),ir=c.createBuffer(2,Math.floor(sr*4.6),sr);for(let k=0;k<2;k++){const d=ir.getChannelData(k);let l=0;for(let i=0;i<d.length;i++){const q=i/d.length;l+=(rnd()-l)*(.5-.42*q);d[i]=l*Math.pow(1-q,2.6)*Math.min(1,i/400)}}rv.buffer=ir;const rg=G(.8),rh=eq('highpass',190);rv.connect(rh);rh.connect(rg);rg.connect(pre);
 const ec=c.createDelay(2),ef=G(.42),el=eq('lowpass',2200);ec.delayTime.value=.75*B;ec.connect(el);el.connect(ef);ef.connect(ec);el.connect(pre);el.connect(rv);
 const nb=c.createBuffer(1,sr*2,sr);{const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=rnd()}
 const env=(t,v,a,d,to)=>{const g=c.createGain();g.gain.setValueAtTime(1e-4,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(1e-4,t+a+d);for(const q of to)g.connect(q);return g};
 const hold=(t,v,a,l,r,to)=>{const g=c.createGain();g.gain.setValueAtTime(1e-4,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.setValueAtTime(v,t+Math.max(a,l));g.gain.linearRampToValueAtTime(1e-4,t+Math.max(a,l)+r);for(const q of to)g.connect(q);return g};
 const osc=(ty,f,t,d,to,det)=>{const o=c.createOscillator();o.type=ty;o.frequency.setValueAtTime(f,t);if(det)o.detune.value=det;o.connect(to);o.start(t);o.stop(t+d);return o};
 const noise=(t,d,ty,f0,f1,q,v,a,to)=>{const s=c.createBufferSource(),f=c.createBiquadFilter();s.buffer=nb;s.loop=true;f.type=ty;f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+d);s.connect(f);f.connect(env(t,v,a,d,to));s.start(t,Math.abs(rnd())*1.5);s.stop(t+a+d+.02)};
 const pan=p=>{const q=c.createStereoPanner();q.pan.value=p;q.connect(pre);return q},PL=pan(-.35),PR=pan(.35);
 // --- hangszerek (b: ütés, n: MIDI-hang, l: ütés) ---
 const sub=(b,n,l,v)=>{const t=T(b),d=l*B,g=hold(t,.17*v,.5,d-.5,.7,[pre]);osc('sine',mid(n),t,d+1,g);osc('triangle',mid(n+12),t,d+1,hold(t,.12*v,.8,d-.6,.7,[pre]),4)};
 const pad=(b,ns,l,v)=>{const t=T(b),d=l*B,f=eq('lowpass',420,0,1.1);f.frequency.setValueAtTime(320,t);f.frequency.linearRampToValueAtTime(950,t+d*.6);f.frequency.linearRampToValueAtTime(380,t+d+1);const g=hold(t,.085*v,d*.35,d*.8,1.4,[pre,rv]);f.connect(g);for(const n of ns)for(const e of[-11,8])osc('sawtooth',mid(n-12),t,d*1.0+1.8,f,e)};
 // távoli kórus: „ó” hangzó két formánssal, lassú vibrátóval
 const choir=(b,ns,l,v)=>{const t=T(b),d=l*B,g=hold(t,.75*v,d*.4,d*.75,1.6,[rv]);for(const[f0,k]of[[430,1],[820,.55],[2500,.1]]){const f=eq('bandpass',f0,0,5),h=G(k);f.connect(h);h.connect(g);for(const n of ns)for(const e of[-14,3,13]){const o=osc('sawtooth',mid(n),t,d+2.4,f,e),lf=c.createOscillator(),lg=G(5);lf.frequency.value=4.6+e*.03;lf.connect(lg);lg.connect(o.detune);lf.start(t);lf.stop(t+d+2.4)}}};
 // üvegharang (FM)
 const bell=(b,n,v=1,p)=>{const t=T(b),f=mid(n),g=env(t,.34*v,.004,2.6,[p||pre,rv,ec]),o=c.createOscillator(),m=c.createOscillator(),mg=c.createGain();o.frequency.value=f;m.frequency.value=f*3.51;mg.gain.setValueAtTime(f*1.5,t);mg.gain.exponentialRampToValueAtTime(f*.02,t+.7);m.connect(mg);mg.connect(o.frequency);o.connect(g);o.start(t);m.start(t);o.stop(t+2.7);m.stop(t+2.7);osc('sine',f*2.003,t,1.2,env(t,.035*v,.003,1,[rv]))};
 const pizz=(b,n,v=1,p)=>{const t=T(b),f=eq('lowpass',2400);f.frequency.setValueAtTime(3200,t);f.frequency.exponentialRampToValueAtTime(420,t+.2);const g=env(t,.75*v,.003,.26,[p||pre,ec]);f.connect(g);osc('triangle',mid(n),t,.32,f);osc('sawtooth',mid(n),t,.32,f,6);noise(t,.02,'bandpass',1800,1200,1,.12*v,.001,[pre])};
 const taiko=(b,v=1,n=30)=>{const t=T(b),o=osc('sine',mid(n)*2.2,t,1.1,env(t,.62*v,.004,.55,[pre,rv]));o.frequency.exponentialRampToValueAtTime(mid(n),t+.1);noise(t,.12,'lowpass',1500,200,.7,.8*v,.002,[pre,rv])};
 const heart=(b,v)=>{taiko(b,v,26);taiko(b+.44,v*.6,24)};
 const tick=(b,v=1,hi)=>{const t=T(b);noise(t,.018,'bandpass',hi?4200:3100,hi?4200:3100,7,4.5*v,.001,[hi?PR:PL,rv])};
 const swell=(b,l,v=.3)=>{const t=T(b),d=l*B,s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=nb;s.loop=true;f.type='bandpass';f.Q.value=2.2;f.frequency.setValueAtTime(260,t);f.frequency.exponentialRampToValueAtTime(4200,t+d);g.gain.setValueAtTime(1e-4,t);g.gain.exponentialRampToValueAtTime(v,t+d*.97);g.gain.linearRampToValueAtTime(1e-4,t+d);s.connect(f);f.connect(g);g.connect(pre);g.connect(rv);s.start(t);s.stop(t+d)};
 // remegő vonósok: egyre sűrűbb feszültség
 const trem=(b,ns,l,v)=>{const t=T(b),d=l*B,f=eq('lowpass',2600),g=c.createGain();g.gain.setValueAtTime(1e-4,t);g.gain.linearRampToValueAtTime(.11*v,t+d*.95);g.gain.linearRampToValueAtTime(1e-4,t+d+.15);f.connect(g);g.connect(pre);g.connect(rv);const a=G(.55),lf=c.createOscillator(),lg=G(.45);lf.frequency.value=8/B/2;lf.connect(lg);lg.connect(a.gain);lf.start(t);lf.stop(t+d+.2);a.connect(f);for(const n of ns)for(const e of[-9,9])osc('sawtooth',mid(n),t,d+.2,a,e)};
 const boom=(b,v=1)=>{const t=T(b),o=osc('sine',105,t,3.2,env(t,.8*v,.004,1.9,[pre]));o.frequency.exponentialRampToValueAtTime(30,t+.6);noise(t,2.4,'lowpass',2600,90,.6,.55*v,.004,[pre,rv])};
 const horn=(b,ns,l,v=1)=>{const t=T(b),d=l*B,f=eq('lowpass',300,0,1);f.frequency.setValueAtTime(240,t);f.frequency.linearRampToValueAtTime(1150,t+d*.35);f.frequency.exponentialRampToValueAtTime(260,t+d+.6);const g=hold(t,.13*v,.12,d*.6,.9,[pre,rv]);f.connect(g);for(const n of ns)for(const e of[-10,0,10])osc('sawtooth',mid(n),t,d+1.3,f,e)};
 // --- anyag: 32 ütéses kör, akkordonként 8 ütés ---
 const P=[[38,[62,65,69]],[34,[61,65,70]],[39,[63,67,70]],[33,[61,64,69]]];
 const MEL=[[0,74],[1.5,81],[3,80],[4,77],[6,74],[8,77],[9.5,85],[11,82],[12,73],[16,79],[17.5,82],[19,75],[20,74],[22,70],[24,76],[25.5,81],[27,85],[28,82],[29.5,81],[31,73]];
 const PAT=[0,2,1,2,0,1,2,1];
 // egy szakasz: a = kezdő ütés, n = hossz; o: {p: pengetés, m: harang, t: ketyegés, d: dob, c: kórus, h: szívverés} erősségek
 const sec=(a,n,o)=>{for(let b=0;b<n;b+=8){const[r,ch]=P[(b/8+(o.s||0))%4],l=Math.min(8,n-b);sub(a+b,r,l,o.b||.9);pad(a+b,ch,l,o.w||1);if(o.c)choir(a+b,ch.concat(ch[0]+12),l,o.c);
   for(let i=0;i<l*2;i++){if(o.p)pizz(a+b+i/2,ch[PAT[i%8]]+(i%8===6?12:0),o.p*(i%4?.62:1),i%2?PR:PL);if(o.x)pizz(a+b+i/2+.25,ch[PAT[(i+3)%8]]+12,o.x*.5,i%2?PL:PR)}
   if(o.t)for(let i=0;i<l;i++)tick(a+b+i,o.t*(i%2?.7:1),i%2);
   if(o.d)for(const[q,v,k]of[[0,1,30],[1.5,.45,33],[3,.6,30],[4,.85,28],[5.5,.4,33],[6.5,.5,31],[7,.65,30]])if(q<l)taiko(a+b+q,o.d*v,k);
   if(o.h)for(let i=0;i<l;i+=4)heart(a+b+i,o.h)}
  if(o.m)for(let k=0;k<n;k+=32)for(const[b,m]of MEL)if(k+b<n)bell(a+k+b,m+(o.o||0),o.m*(b%8?.75:1),b%3>1?PL:null)};
 const end=(f,l)=>{boom(f,1.1);horn(f,[38,50,57,62,65],4,1.2);choir(f,[62,65,69,74],l*.8,1.1);sub(f,38,l,1);for(const[b,m]of[[0,74],[1.5,81],[3,80],[4,77],[6,74],[8,86]])if(b<l-1)bell(f+b,m,.9)};
 const E=M.END;
 if(M.CH){// játékbemutató: a fejezetek váltakozó sűrűséggel, mindegyik elején halk dobbanás és felfutó suhogás
  const C=M.CH.concat(M.vege),O=[{p:.7,t:.35,m:.55},{p:.8,t:.3,m:.8,d:.3,s:0},{p:.85,x:.5,t:.35,d:.45,m:.6},{m:1,c:.7,t:.3,p:.4},{c:.9,h:.6,m:.7,b:1.1},{d:.75,p:.7,t:.45,c:.5,x:.35}];
  sec(0,C[0],{m:.8,h:.7,c:.6});swell(Math.max(0,C[0]-4),4,.2);
  for(let i=0;i<C.length-1;i++){sec(C[i],C[i+1]-C[i],Object.assign({s:i%2},O[i%O.length]));boom(C[i],.55);swell(C[i+1]-3,3,.2)}
  end(M.vege,E-M.vege);return}
 const go=M.logo,wk=M.depo,bo=M.robbanas,gr=M.gromor,d2=M.kozep,ey=M.szem,ve=M.vege,fi=ve+14;
 // valami él odalent: szívverés, egy-egy harang, távoli kórus
 sec(0,go,{h:.6,c:.45,m:.7,t:.25,b:.7,w:.5});trem(go-6,[62,65,68],6,1);swell(go-4,4,.32);
 // a lejutás: megindul a kíséret, a dobok és a ketyegés
 boom(go,1.1);horn(go,[38,50,57],3,1);sec(go,wk-go,{p:.95,t:.45,d:.7,m:.85});horn(go+16,[34,46,53],3,.7);
 boom(wk,.6);sec(wk,bo-wk,{p:1,x:.8,t:.5,d:.85,m:.6,s:2});trem(bo-6,[64,67,70,73],6,1.1);swell(bo-4,4,.3);
 // a gép vége: gyorsuló ketyegés, robbanás, csend
 for(let i=0;i<16;i++)tick(bo+i/4,.6+i*.05,i%2);trem(bo,[69,70,75],4,1.6);sub(bo,33,4,1);boom(bo+4,1.3);sub(bo+4,38,4,.7);bell(bo+5.5,80,.7);heart(bo+6,.6);
 // lopakodás: visszafogott lüktetés, mély kürt, kis szekundok
 for(let b=0;b<16;b+=4){const r=[38,39,38,37][b/4];sub(gr+b,r,4,1.1);heart(gr+b,1);tick(gr+b+1,.5);tick(gr+b+2,.4,1);tick(gr+b+3,.5);for(let i=0;i<8;i++)pizz(gr+b+i/2,[62,63,62,68,62,63,69,68][i],.7*(i%4?.7:1),i%2?PR:PL)}
 choir(gr,[50,57,62],8,1.1);choir(gr+8,[51,58,63],8,1.2);horn(gr+2,[26,38],3,1.3);horn(gr+10,[27,39],3,1.4);bell(gr+4,80,.8);bell(gr+6.5,81,.6);bell(gr+12,87,.7);trem(gr+9,[68,69,74],7,1.3);swell(gr+12,4,.3);
 // a Föld közepe: a legteltebb szakasz
 boom(d2,1.2);sec(d2,ey-d2,{p:1,x:.8,t:.4,d:1,m:1,c:1.1,s:0});horn(d2,[38,50,57,62],4,1.2);
 // a szem: csend, szívverés
 boom(ey,.8);sub(ey,38,ve-ey,1);choir(ey,[62,63,69],ve-ey,.9);for(let b=0;b<ve-ey;b+=2)heart(ey+b,.9);swell(ey+3,ve-ey-3,.3);
 // a rajzoló kéz: a harangdallam egyedül indul, majd megtelik
 sec(ve,8,{m:1,t:.35,c:.5});sec(ve+8,6,{p:.8,m:.9,t:.5,d:.7,s:3});trem(ve+8,[61,64,69,73],6,1.3);swell(ve+9,5,.36);
 end(fi,E-fi);
};
