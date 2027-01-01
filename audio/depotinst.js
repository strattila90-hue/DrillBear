/* audio/depotinst.js – a Depó hangszerei (D2I), v8.14: minden hang helyben készül, hangfájl nincs. Építőelemei a kisfilm hangszereié (audio/filminst.js FINST.H).
   ONE[név](c, o, t, v, x): egyszeri hang; c hangkörnyezet, o kimenet, t kezdet (s), v erő 0..1, x a hang saját adata. DUR[név]: ennyi idő múlva szabad a helye.
   LOOP[név](c, o): folyamatos hang; visszaad { set(t, v, a, b), stop(t) }. A frekvenciák a valódi szerkezetekből jönnek: 9 dugattyús szivattyú, 11 000-es sarokcsiszoló, 100 Hz-es hegesztő. */
(function(W){
'use strict';
const H=W.FINST&&W.FINST.H;if(!H)return;
const{gn,fl,ev,hit,drive}=H,os=(c,o,y,f,t,e)=>H.os(c,o,y,f,t,e||1e7/* folyamatos: a stop() állítja le */),no=(c,o,t,e)=>H.no(c,o,t,e||1e7),rnd=(a,b)=>a+(b-a)*Math.random();
// törmelék: véletlen kőkoccanások egy 2 mp-es, körbejátszható mintában
/* v8.47: a két minta szemenként épül (GEN); a prep() képkockánként csak pár ezredmásodpercet dolgozik rajta, mert egyben a Depó első megnyitásakor akadt.
   Ha mégis előbb kell (felvétel), a rub / stone azonnal befejezi. */
const BUF=new WeakMap(),fin=(c,k)=>{let m=BUF.get(c);if(!m)BUF.set(c,m={});let q=m[k];if(!q){q=m[k]={b:null,g:null};const n=c.sampleRate*(k?4:2)|0;q.b=c.createBuffer(1,n,c.sampleRate);q.g=GEN[k](q.b.getChannelData(0),n,c.sampleRate)}return q},full=(c,k)=>{const q=fin(c,k);if(q.g){while(!q.g.next().done);q.g=null}return q.b};
const rub=c=>full(c,0),GEN=[function*(d,n,R){let s=4711;const r=()=>(s=(s*16807)%2147483647)/2147483647;
  for(let i=0;i<260;i++){const p=r()*n|0,f=(300+2600*r()*r())*2*Math.PI/R,k=1/(R*(.003+.012*r())),a=.12+.5*r()*r(),m=Math.min(3200,5/k|0);for(let j=0;j<m;j++)d[(p+j)%n]+=a*Math.exp(-j*k)*(Math.sin(f*j)*.55+(r()-.5));if(i%4===3)yield}},
 function*(d,n,R){let s=9173;const r=()=>(s=(s*16807)%2147483647)/2147483647;
  for(const[N,hi,lo,T0,T1,A]of STONE)for(let i=0;i<N;i++){const p=r()*n|0,h=1-Math.exp(-6.2832*(hi*(.6+.8*r()))/R),l=1-Math.exp(-6.2832*lo/R),k=1/(R*(T0+T1*r())),a=A*(.25+.75*r()*r()),m=Math.min(n>>2,5/k|0),up=R*.0006;let u=0,w=0;for(let j=0;j<m;j++){u+=h*(r()*2-1-u);w+=l*(u-w);d[(p+j)%n]+=a*Math.min(1,j/up)*Math.exp(-j*k)*(u-w)}if(N<200||i%8===7)yield}}];
// legfeljebb ms ezredmásodpercnyi munka; igaz, amíg van hátra
const tnow=()=>W.performance&&W.performance.now?W.performance.now():Date.now(),prep=(c,ms)=>{const t=tnow();for(let k=0;k<GEN.length;k++){const q=fin(c,k);while(q.g){if(q.g.next().done){q.g=null;break}if(tnow()-t>=ms)return true}}return false};
const rb=(c,o,t,e,q)=>{const x=c.createBufferSource();x.buffer=rub(c);x.loop=true;x.playbackRate.value=q||1;x.connect(o);x.start(t,(t*1.37)%1.9);if(e)x.stop(e);return x};
// v8.33: ömlő kő. Csak szűrt zajlökések (nincs benne szinusz, attól bugyborékolt): sok apró szem, kevesebb ököl nagyságú, ritkán nagy tömb; 4 mp-es, körbejátszható minta
const stone=c=>full(c,1);
// [darab, felső és alsó határ (Hz), lecsengés: legkisebb és szórás (s), erő]
const STONE=[[1500,6500,1400,.002,.006,.27],[190,2300,350,.008,.02,1.5],[26,750,90,.03,.05,3.4]];
const sb=(c,o,t,q)=>{const x=c.createBufferSource();x.buffer=stone(c);x.loop=true;x.playbackRate.value=q||1;x.connect(o);x.start(t,(t*1.37)%3.9);return x};
// fémtest: sajátfrekvenciák [arány, erő, lecsengés s]
const PLATE=[[1,.5,.16],[2.3,.34,.11],[3.9,.24,.07],[5.4,.16,.05],[8.1,.1,.03]],BELL=[[1,.4,.7],[2.76,.24,.35],[5.4,.12,.14]];
const ring=(c,o,t,f,v,M,k)=>{for(const m of M){const g=gn(c,o,0);hit(g.gain,t,m[1]*v,m[2]*(k||1));os(c,g,'sine',f*m[0],t,t+m[2]*(k||1)*7)}};
const puff=(c,o,t,v,ty,f,r,q)=>{const g=gn(c,o,0);hit(g.gain,t,v,r);no(c,fl(c,g,ty,f,q),t,t+r*7)},low=(c,o,t,a,b,v,r)=>{const g=gn(c,o,0);hit(g.gain,t,v,r);const u=os(c,g,'sine',a,t,t+r*7);u.frequency.exponentialRampToValueAtTime(b,t+r*1.6)};
const swell=(c,o,t,d,v,ty,f0,f1,q)=>{const g=gn(c,o,0),f=fl(c,g,ty,f0,q);f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+d);ev(g.gain,t,d*.22,v,d*.6,d*.16);return f};
const ONE={
 // v8.67: valódi felvétel (audio/depotrec.js); x a neve, r a lejátszási sebessége
 rec(c,o,t,v,x,r){if(x&&W.D2R)W.D2R.one(c,o,t,x,r||1,v)},
 // gőzkalapács: tömör ütés, rövid acélcsengés (laposabb lemeznél magasabb), majd a fáradt gőz
 hammer(c,o,t,v,x){low(c,o,t,82,37,.95*v,.13);puff(c,o,t,.6*v,'lowpass',520,.045);ring(c,o,t,430+70*(x||0),.42*v,PLATE,.8+.3*(x||0));puff(c,o,t+.2,.16*v,'highpass',2300,.11)},
 // lemez koccan; x: 0 kicsi .. 1 nagy
 clank(c,o,t,v,x){x=x||0;ring(c,o,t,1150-620*x,.8*v,PLATE,1+x);puff(c,o,t,.3*v,'bandpass',2600-1200*x,.012,.8);if(x>.5)low(c,o,t,120,60,.4*v,.06)},
 set(c,o,t,v,x){low(c,o,t,104,52,.7*v,.07);ring(c,o,t,520-120*(x||0),.34*v,PLATE,.5);ring(c,o,t+.09,560,.14*v,PLATE,.4)},
 // gőzsíp (három síp egy testben) vagy kürt; x: hossz s, negatívnál kürt
 whistle(c,o,t,v,x){const horn=x<0,d=Math.abs(x)||.9,F=horn?[311,370,415]:[554,659,831],g=gn(c,o,0),b=horn?fl(c,g,'lowpass',1500,.8):g;ev(g.gain,t,.07,.2*v,d,.09);for(const f of F){const u=os(c,b,horn?'sawtooth':'triangle',f*.93,t,t+d+.7);u.frequency.exponentialRampToValueAtTime(f,t+.14);u.frequency.setValueAtTime(f,t+d);u.frequency.exponentialRampToValueAtTime(f*.88,t+d+.4)}
  if(!horn){const q=gn(c,o,0);ev(q.gain,t,.04,.22*v,d,.12);no(c,fl(c,q,'bandpass',1500,.9),t,t+d+.8)}},
 // a gőzhenger kipufogása; x: 0 lassú .. 1 gyors
 chuff(c,o,t,v,x){const r=.095-.055*(x||0);const f=swell(c,o,t,r*3,.85*v,'bandpass',980,300,.7);no(c,f,t,t+r*6);low(c,o,t,74,46,.45*v,r)},
 // ütközők és kapcsok végigkoccannak a kocsikon; x: hány kocsi
 couple(c,o,t,v,x){for(let i=0,p=0;i<(x||5);i++,p+=.15-.014*i){low(c,o,t+p,130,64,.5*v,.05);ring(c,o,t+p,610+rnd(-60,60),.42*v,PLATE,.55);puff(c,o,t+p,.2*v,'bandpass',1800,.014,.8)}},
 brake(c,o,t,v,x){const d=x||2,g=gn(c,o,0);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.2*v,t+d*.35);g.gain.linearRampToValueAtTime(.3*v,t+d*.85);g.gain.linearRampToValueAtTime(0,t+d);const u=os(c,g,'triangle',1890,t,t+d+.05),l=c.createGain();l.gain.value=26;l.connect(u.detune);os(c,l,'sine',7.3,t,t+d);u.frequency.linearRampToValueAtTime(1690,t+d);no(c,fl(c,gn(c,g,1.1),'bandpass',3100,2.2),t,t+d+.05);puff(c,o,t+d,.3*v,'highpass',2600,.2)},
 steam(c,o,t,v,x){const d=x||.8;no(c,swell(c,o,t,d,.6*v,'highpass',3200,1900,.5),t,t+d*2)},
 // nyomás leeresztése: tompa szelepkattanás és rövid, egyenletes sziszegés (a szűrő nem csúszik, attól vicces volt)
 relief(c,o,t,v){puff(c,o,t,.5*v,'lowpass',420,.03,.7);const g=gn(c,o,0);ev(g.gain,t,.012,.3*v,.1,.09);no(c,fl(c,fl(c,g,'highpass',1800,.5),'lowpass',5200,.5),t,t+.9)},
 lock(c,o,t,v){ring(c,o,t,380,.5*v,PLATE,.5);low(c,o,t,140,62,.6*v,.06);ring(c,o,t+.11,300,.6*v,PLATE,.7);low(c,o,t+.11,110,50,.8*v,.08)},
 // hátsó aknaajtó: görgőn guruló acéllap, a végén tömör ütközés
 door(c,o,t,v){const g=gn(c,o,0);ev(g.gain,t,.06,.5*v,.3,.05);no(c,fl(c,fl(c,g,'lowpass',900,.6),'highpass',160,.6),t,t+.8);for(let i=0;i<5;i++)puff(c,o,t+.06+i*.07,.16*v,'bandpass',1500,.006,.9);puff(c,o,t+.42,.8*v,'lowpass',300,.05,.7);low(c,o,t+.42,92,52,.6*v,.07);ring(c,o,t+.42,350,.2*v,PLATE,.5)},
 gate(c,o,t,v){const g=gn(c,o,0),f=fl(c,g,'bandpass',1500,1.1);ev(g.gain,t,.03,.6*v,.24,.04);no(c,f,t,t+.5);ring(c,o,t+.27,470,.5*v,PLATE,.6);low(c,o,t+.27,130,60,.5*v,.05)},
 // ócskavas zuhan a kohó torkába, felcsap a láng
 // az első tömbök az üres kocsi fenekén: tompa, mély döndülések és a láda kongása; x: mennyire van már benne kő 0..1
 dump(c,o,t,v,x){x=x||0;for(let i=0;i<4;i++){const p=t+[0,.09,.21,.3][i]+rnd(0,.02),q=(1-.16*i)*(1-.6*x)*v;puff(c,o,p,1.1*q,'lowpass',260+60*i,.06,.7);low(c,o,p,88-6*i,46,.7*q,.09);puff(c,o,p,.5*q,'bandpass',263,.12,6)}},
 charge(c,o,t,v){for(let i=0;i<13;i++){const p=t+Math.pow(i/13,.8)*1.5+rnd(0,.06);ring(c,o,p,rnd(420,1050),rnd(.16,.4)*v,PLATE,.6);puff(c,o,p,.16*v,'bandpass',rnd(900,2400),.02,.8)}low(c,o,t+.2,96,44,.5*v,.2);no(c,swell(c,o,t+.35,1.7,.6*v,'lowpass',260,900,.6),t+.35,t+3.4)},
 tap(c,o,t,v){low(c,o,t,90,42,.6*v,.12);no(c,swell(c,o,t,2.6,.62*v,'bandpass',380,1050,.6),t,t+4.6);const g=gn(c,o,0);ev(g.gain,t+.1,.3,.3*v,2.2,.4);rb(c,fl(c,g,'highpass',2600),t+.1,t+4.2,1.7)},
 pour(c,o,t,v){no(c,swell(c,o,t,1.8,.55*v,'bandpass',520,760,.7),t,t+3.2);const g=gn(c,o,0);ev(g.gain,t,.2,.34*v,1.6,.3);rb(c,fl(c,g,'highpass',3000),t,t+3,2)},
 // csörlő: motor és kilincsmű; x: hossz s
 winch(c,o,t,v,x){const d=x||3,g=gn(c,o,0),f=fl(c,g,'lowpass',520,.8);ev(g.gain,t,.12,.36*v,d-.1,.08);const u=os(c,f,'sawtooth',62,t,t+d+.6);u.frequency.linearRampToValueAtTime(94,t+.4);for(let i=0,n=d*9|0;i<n;i++)puff(c,o,t+.1+i/9,.3*v,'bandpass',2300,.007,1.2)},
 coke(c,o,t,v,x){const d=x||1.2,g=gn(c,o,0);ev(g.gain,t,.1,.95*v,d*.75,d*.14);rb(c,fl(c,g,'bandpass',1250,.6),t,t+d*2,1.15)},
 shovel(c,o,t,v){const g=gn(c,o,0);ev(g.gain,t,.08,.4*v,.26,.04);no(c,fl(c,g,'bandpass',2100,.9),t,t+.6);const q=gn(c,o,0);ev(q.gain,t+.62,.03,.8*v,.2,.07);rb(c,fl(c,q,'bandpass',1500,.6),t+.62,t+1.4,1.3)},
 wrench(c,o,t,v){for(let i=0;i<4;i++){ring(c,o,t+i*.17,1650+i*30,.4*v,PLATE,.35);puff(c,o,t+i*.17,.24*v,'bandpass',3400,.006,1)}},
 bell(c,o,t,v){ring(c,o,t,1480,.8*v,BELL);ring(c,o,t+.24,1480,.6*v,BELL)},
 // jelző: 0 a kar húzása (drótkötél), 1 a kar a helyére billen és visszapattan
 arm(c,o,t,v,x){if(!x){puff(c,o,t,.35*v,'bandpass',1900,.05,1.4);ring(c,o,t+.05,980,.3*v,PLATE,.7)}low(c,o,t+.02,160,80,.5*v,.04);ring(c,o,t+.02,700,.46*v,PLATE,.6);if(x){ring(c,o,t+.21,720,.22*v,PLATE,.5);ring(c,o,t+.33,730,.1*v,PLATE,.4)}},
 birds(c,o,t,v){for(let b=0;b<4;b++)for(let i=0,p=b*.09;i<9;i++,p+=.085+.006*i)puff(c,o,t+p,.4*v*(1-i/10),'bandpass',760+140*b,.017,1.1)}
};
const DUR={rec:1,hammer:.9,clank:.8,set:.6,whistle:1.4,chuff:.35,couple:.9,brake:2.4,steam:1,relief:.8,lock:.7,door:.8,gate:.7,dump:1.1,charge:2.6,tap:3.4,pour:2.4,winch:3.4,coke:1.4,shovel:1,wrench:.8,bell:1,arm:.7,birds:1.2};
const tg=(p,v,t,k)=>p.setTargetAtTime(v,t,k||.08);
// közös váz: g a hangerő, S a megállítandó források
const mk=(g,S,set)=>({set(t,v,a,b){tg(g.gain,v,t);if(set)set(t,v,a||0,b||0)},stop(t){for(const s of S)try{s.stop(t)}catch(e){}}});
// az acélkocsi oldala és alja: [sáv közepe Hz, jóság, erő]
const WAGON=[[128,5,2.6],[263,7,2],[540,9,1.3]];
const LOOP={
 // hidraulika: a = terhelés 0..1 (nyomás), b = 1 süllyedés. Állandó fordulatú villanymotor (100 Hz és felhangja) és az olaj zúgása; a terhelés csak a hangerőt és a színt viszi, a hangmagasságot nem
 hydr(c,o,t){const g=gn(c,o,0),m=gn(c,g,.4),u=os(c,m,'sine',100,t),z=os(c,gn(c,m,.45),'sine',200,t),y=os(c,gn(c,m,.16),'sine',401,t),w=gn(c,g,1.5),f=fl(c,w,'lowpass',700,.5),n=no(c,fl(c,f,'highpass',140,.5),t),q=gn(c,g,.2),s=no(c,fl(c,fl(c,q,'highpass',1500,.5),'lowpass',3800,.5),t);
  return mk(g,[u,z,y,n,s],(T,v,a,b)=>{tg(m.gain,b?.1:.3+.25*a,T,.15);tg(w.gain,b?1.1:1.2+.7*a,T,.15);tg(f.frequency,b?520:650+350*a,T,.15);tg(q.gain,b?.3:.14+.12*a,T,.15)})},
 // tolató gép: a = sebesség 0..1; a láncszemek csattogása a sebességgel sűrűsödik
 rig(c,o,t){const g=gn(c,o,0),m=gn(c,g,.5),l=c.createGain();l.gain.value=.5;l.connect(m.gain);const q=os(c,l,'sawtooth',4,t),a=rb(c,fl(c,m,'bandpass',820,.7),t,0,.7),n=no(c,fl(c,gn(c,g,.55),'lowpass',190,.8),t),u=os(c,gn(c,fl(c,g,'lowpass',300,.9),.3),'sawtooth',52,t);return mk(g,[q,a,n,u],(T,v,p)=>{tg(q.frequency,1.5+7*p,T,.15);tg(u.frequency,44+16*p,T,.15)})},
 // zúduló kő: a = mennyiség; ömlő kövek két, eltérő sebességű mintából és a garat mély morajlása
 rock(c,o,t){const g=gn(c,o,0),f=fl(c,g,'lowpass',3200,.4),a=sb(c,gn(c,f,.72),t,1),b=sb(c,gn(c,f,.7),t,.72),r=gn(c,g,1.5),n=no(c,fl(c,fl(c,r,'lowpass',210,.5),'highpass',45,.5),t);return mk(g,[a,b,n],(T,v,q)=>{tg(f.frequency,2200+2600*q,T,.15);tg(r.gain,.4+.7*q,T,.15)})},
 // kő az acélkocsiba: a = a kocsi töltöttsége 0..1. Üresen a kövek a lemezt verik (a láda három mélyebb, tompán csengő sávja), telve már csak kő hull kőre: tompább, halkabb. Csak szűrt zaj, szinusz nincs
 grain(c,o,t){const g=gn(c,o,0),f=fl(c,g,'lowpass',3600,.4),a=sb(c,gn(c,f,.8),t,.9),x=gn(c,g,1),b=sb(c,gn(c,x,.25),t,.6);for(const[F,Q,K]of WAGON){const h=fl(c,gn(c,x,K),'bandpass',F,Q);b.connect(h)}
  const r=gn(c,g,.9),n=no(c,fl(c,fl(c,r,'lowpass',170,.5),'highpass',45,.5),t);return mk(g,[a,b,n],(T,v,q)=>{tg(f.frequency,4200-2200*q,T,.12);tg(x.gain,1.15-.95*q,T,.12);tg(r.gain,.5+.5*q,T,.15)})},
 belt(c,o,t){const g=gn(c,o,0),a=rb(c,fl(c,g,'bandpass',700,.8),t,0,.45),u=os(c,gn(c,fl(c,g,'lowpass',300),.3),'sawtooth',49,t),n=no(c,fl(c,gn(c,g,.25),'lowpass',500),t);return mk(g,[a,u,n])},
 // gördülő szerelvény: a = sebesség 0..1, b: 0 gőzös, 1 dízel, 2 villany
 train(c,o,t){const g=gn(c,o,1),r=gn(c,g,0),f=fl(c,r,'lowpass',160,.7),n=no(c,f,t),s=rb(c,fl(c,gn(c,r,.35),'bandpass',420,.7),t,0,.5),e=gn(c,g,0),l=fl(c,e,'lowpass',330,1),u=os(c,l,'sawtooth',41,t),z=os(c,l,'square',82.6,t);return{set(T,v,a,b){tg(r.gain,1.5*v*Math.min(1,a*3),T,.12);tg(f.frequency,140+420*a,T,.15);tg(e.gain,b===1?v*(.3+.4*a):b===2?v*.16*(.4+a):0,T,.2);tg(u.frequency,b===2?120+160*a:38+22*a,T,.25);tg(z.frequency,(b===2?120+160*a:38+22*a)*2.01,T,.25)},stop(T){for(const q of[n,s,u,z])try{q.stop(T)}catch(e){}}}},
 truck(c,o,t){const g=gn(c,o,0),m=gn(c,g,.5),l=c.createGain();l.gain.value=.5;l.connect(m.gain);const q=os(c,l,'sawtooth',6.4,t),n=no(c,fl(c,m,'lowpass',420,.8),t),u=os(c,gn(c,m,.4),'triangle',44,t);return mk(g,[q,n,u],(T,v,a)=>tg(q.frequency,3.6+5*a,T,.2))},
 // kohó: a = tűz 0..1,3; morajlás, lobogás, pattogás
 furn(c,o,t){const g=gn(c,o,0),f=fl(c,g,'lowpass',210,.7),n=no(c,f,t),m=gn(c,g,.22),b=fl(c,m,'bandpass',520,.6),z=no(c,b,t),l=c.createGain();l.gain.value=.09;l.connect(m.gain);const q=os(c,l,'sine',2.3,t),k=rb(c,fl(c,gn(c,g,.14),'highpass',1500),t,0,.42);return mk(g,[n,z,q,k],(T,v,a)=>{tg(f.frequency,150+130*a,T,.4);tg(b.frequency,380+260*a,T,.4)})},
 // vízpermet: a = izzó lemez alatta (sistergés)
 water(c,o,t){const g=gn(c,o,0),n=no(c,fl(c,fl(c,g,'lowpass',7200),'highpass',1700,.5),t),q=gn(c,g,0),z=rb(c,fl(c,q,'highpass',3600),t,0,2.3),y=no(c,fl(c,q,'bandpass',5400,.8),t);return mk(g,[n,z,y],(T,v,a)=>tg(q.gain,.7*a,T,.1))},
 // sarokcsiszoló: 11 000 1/min = 183 Hz; a = terhelés: a fordulat leesik, a fém sikít
 grind(c,o,t){const g=gn(c,o,0),f=fl(c,g,'lowpass',3400,.7),u=os(c,gn(c,f,.28),'sawtooth',183,t),z=os(c,gn(c,f,.14),'square',366,t),q=gn(c,g,0),n=no(c,fl(c,q,'bandpass',4300,1.3),t),y=no(c,fl(c,gn(c,q,.6),'bandpass',2350,5),t);return mk(g,[u,z,n,y],(T,v,a)=>{const F=183*(1-.16*a);tg(u.frequency,F,T,.09);tg(z.frequency,F*2.01,T,.09);tg(q.gain,1.3*a,T,.05)})},
 weld(c,o,t){const g=gn(c,o,0),m=gn(c,g,.5),l=c.createGain();l.gain.value=.5;l.connect(m.gain);const q=os(c,l,'square',100,t),n=no(c,fl(c,m,'bandpass',5000,.8),t),k=rb(c,fl(c,g,'highpass',2400),t,0,2.6),u=os(c,gn(c,m,.16),'sawtooth',100,t);return mk(g,[q,n,k,u])}
};
W.D2I=Object.freeze({ONE,LOOP,DUR,rub,stone,prep});
})(typeof window!=='undefined'?window:globalThis);
