'use strict';
/* Depó 2.0, 2. lépés: az ürítés hidraulikája, az udvar tere és forgalma, az olvadt acél – tiszta számítás, a játék nélkül betöltve */
const fs=require('fs'),path=require('path'),vm=require('vm'),ROOT=path.join(__dirname,'..'),rd=f=>fs.readFileSync(path.join(ROOT,f),'utf8');
const SRC=['core/game/depotlift.js','core/game/depotyard.js','core/physics/melt.js'];
module.exports=({group,t,eq,near,ok,boot})=>{
group('Depó 2.0) fizika és adatok');
const sb={Math,Number,Object,Float32Array,Float64Array};vm.createContext(sb);for(const f of['data/units.js','data/physics.js','data/depot2.js',...SRC])vm.runInContext(rd(f),sb,{filename:f});
const A=sb.DLFC,D=sb.DEPOT2,L=D.LIFT,Y=sb.DYRD,M=sb.MELT,fin=Number.isFinite,G=sb.PHYSDATA.G,BAD=[0,-1,NaN,Infinity,-Infinity,1e30,undefined];
// végigviszi az ürítést; qmax a szalag sebessége (kg/s)
const cycle=(kg,qmax,o={})=>{const s=A.make(),dt=o.dt||1/60;let time=0,out=0;const seen=[];const kg0=kg;for(let i=0;i<4e5;i++){const q=A.step(s,dt,!!o.hold,!o.hold,kg,o.room!==undefined&&out>=o.room-1e-9);
  let m=Math.min(kg,q*qmax*dt);if(o.room!==undefined)m=Math.min(m,o.room-out);kg-=m;out+=m;time+=dt;if(seen[seen.length-1]!==s.ph)seen.push(s.ph);const p=A.prog(s,kg,kg0);ok(p>=0&&p<=1,'haladás '+p);if(s.ph===A.WAIT)return{time,out,kg,seen,s}}throw new Error('nem ért véget')};

t('a tiszta mag nem nyúl a felülethez, és futás közben nem foglal',()=>{for(const f of SRC){const c=rd(f).replace(/\/\*[\s\S]*?\*\//g,'').replace(/\/\/.*$/gm,'');ok(!/document|localStorage|AudioContext|getContext|Date\.now|Math\.random/.test(c),f)}
 const o=new Float64Array(7);ok(Y.truck(3,o)===o)});
t('emelő: erőegyensúly, nyomás a mérő közepén, 0 / óriási / hibás tömegre is véges',()=>{near(A.force(2600)*L.N_CYL,3000*G,1e-6);const p=A.press(2600);ok(p>1.5e7&&p<2.1e7,'nyomás '+p);
 for(const m of BAD){ok(fin(A.press(m))&&A.press(m)>=0&&A.press(m)<=L.P_MAX,'p '+m);const x=A.time(m);ok(x>=L.T_MIN&&x<=L.T_MAX,'t '+m);ok(fin(A.tiltPress(m,.3)))}
 ok(A.press(1e10)<L.P_MAX,'a legnagyobb rakomány is a skálán belül');ok(A.force(1e4)>A.force(1e3))});
t('emelés ideje: munka / teljesítmény a két korlát közt',()=>{const m=2600,w=3000*G*L.H/(L.POWER*L.ETA);near(A.time(m),Math.min(L.T_MAX,Math.max(L.T_MIN,w)),1e-9);ok(A.time(1e9)>=A.time(1e3))});
t('billentés: F·r = m·g·x, a henger nyúlik, az erő dőléssel csökken, a végállásban sem fordul át',()=>{let F=Infinity,l=0;for(let i=0;i<=40;i++){const a=L.TH*i/40;near(A.tiltForce(2600,a)*A.arm(a),3000*G*A.cg(a),1e-6);ok(A.len(a)>l,'nyúlik '+i);l=A.len(a);ok(A.tiltForce(2600,a)<F+1e-9,'erő '+i);F=A.tiltForce(2600,a);ok(A.arm(a)>.3)}
 ok(A.cg(L.TH)>0,'a súlypont a csap mögött marad');for(const a of BAD)ok(fin(A.tiltForce(1e3,a))&&fin(A.len(a)))});
t('kifolyás: a rézsűszög alatt nulla, a végállásban teljes, közben nő',()=>{eq(A.flow(0),0);eq(A.flow(L.PHI),0);eq(A.flow(L.TH),1);let p=0;for(let a=L.PHI;a<L.TH;a+=.01){ok(A.flow(a)>=p);p=A.flow(a)}eq(A.flow(NaN),0);eq(A.flow(99),1)});
t('ürítés: a fázisok sorban, a teljes rakomány kifolyik, semmi nem vész el',()=>{for(const[kg,q]of[[600,60],[1e4,600],[3e10,1e9],[5,60]]){const r=cycle(kg,q);eq(r.seen.join(),'1,2,3,4,0');near(r.out+r.kg,kg,kg*1e-9);ok(r.kg<=1e-6,'maradt '+r.kg);eq([r.s.sl,r.s.lf,r.s.ti],[0,0,0]);const lo=kg/q;ok(r.time>lo&&r.time<lo+10,'idő '+r.time)}});
t('üres vagy csak leletet vivő tartály: végigmegy és visszatér',()=>{const r=cycle(0,60);eq(r.seen.join(),'1,2,3,4,0');ok(r.time<9,'idő '+r.time)});
t('teli siló billentés közben: a tartály a maradékkal visszatér',()=>{const r=cycle(600,60,{room:200});near(r.out,200,1e-6);near(r.kg,400,1e-6);eq(r.seen.join(),'1,2,3,4,0')});
t('nyomva tartás: elengedve lágyan megáll és tartja a terhet; a billentéshez új lenyomás kell',()=>{const s=A.make(),f=(n,h)=>{for(let i=0;i<n;i++)A.step(s,1/60,h,false,600,false)};
 f(60,true);ok(s.sl>.3&&s.sl<1);f(30,false);const x=s.sl;f(300,false);eq(s.sl,x);f(600,true);eq(s.ph,A.TILT,'billentésnél megáll');eq(s.ti,0);eq(s.lf,1);f(5,false);f(60,true);ok(s.ti>.2);const q=s.ti;f(30,false);const w=s.ti;ok(w-q<.12);f(100,false);eq(s.ti,w)});
t('nyomva tartva a kör végén nem indul magától újra',()=>{const s=A.make();for(let i=0;i<900;i++)A.step(s,1/60,true,false,600,false);A.step(s,1/60,false,false,0,false);for(let i=0;i<1500;i++)A.step(s,1/60,true,false,0,false);eq(s.ph,A.WAIT);eq(s.sl,0)});
t('a mozgás folytonos: nincs ugrás egy képkockán belül',()=>{const s=A.make();let a=0,b=0,c=0,kg=600;for(let i=0;i<3000;i++){kg-=A.step(s,1/60,false,s.ph!==0||i<9,kg,false);ok(Math.abs(s.sl-a)<.03&&Math.abs(s.lf-b)<.03&&Math.abs(s.ti-c)<.02,'ugrás '+i);a=s.sl;b=s.lf;c=s.ti}});
t('az eredmény nem függ a képfrissítéstől; hosszú kimaradás és hibás bemenet is biztonságos',()=>{const a=cycle(600,60,{dt:1/120}).time,b=cycle(600,60,{dt:1/30}).time;near(a,b,.25);
 const s=A.make();for(const d of[...BAD,3600]){const q=A.step(s,d,true,true,600,false);ok(fin(q)&&q>=0&&q<=1);ok(fin(s.sl)&&fin(s.ti)&&s.ti<=L.TH)}s.ti=NaN;s.ph=77;ok(fin(A.step(s,1/60,true,true,NaN,false)));eq(s.ph>=0&&s.ph<=4,true)});
t('megszakítás: bármelyik fázisból visszatér a helyére',()=>{for(const n of[20,100,190,260]){const s=A.make();for(let i=0;i<n;i++)A.step(s,1/60,true,true,600,false);A.cancel(s);for(let i=0;i<600;i++)A.step(s,1/60,false,false,600,false);eq([s.ph,s.sl,s.lf,s.ti],[0,0,0,0],'n='+n)}const s=A.make();eq(A.cancel(s).ph,A.WAIT)});
t('a mostani Depóval együtt: a kifolyás arányával léptetett szalag pontosan annyit visz át, mint eddig',()=>{const go=lift=>{const g=boot(),S=g.T.S,DEP=g.sb.DEP;S.st='idle';S.depth=0;S.x=0;S.tr=[];S.cg={'Kőszén':700,'Homok':300};S.cq={};S.dp={};S.dq={};S.dpf={};S.fin={};S.bd={s:3,b:1,v:0,m:0};const c=S.cash;DEP.start();ok(DEP.job,'elindul');const s=A.make();
  for(let i=0;i<9e3&&DEP.job;i++){let q=1;if(lift){let kg=0;for(const n in S.cg)kg+=S.cg[n];q=A.step(s,1/60,false,true,kg,false)}if(q>0)DEP.step(q/60)}ok(!DEP.job,'kész');eq(S.cash,c,'a kirakodás nem fizet');eq(S.cg,{});return S.dp};
 const a=go(false),b=go(true);for(const n of['Kőszén','Homok'])near(a[n],b[n],1e-6,n);near(b['Kőszén']+b['Homok'],1000,1e-6)});

t('tér: hátrébb és följebb van a képen, ami távolabb áll; a sín teteje az y=0-ban a viszonyítási szint',()=>{eq(Y.Y(0,0),D.VIEW.RAIL_Y);ok(Y.Y(5,0)<Y.Y(0,0));ok(Y.Y(0,2)<Y.Y(0,0));near(Y.Y(0,0)-Y.Y(1,0),Math.tan(D.VIEW.PITCH),1e-12);ok(fin(Y.Y(NaN,NaN)))});
t('vonat: csúszásmentes gördülés, összekapcsolt kocsik, minden mozdony elfér a siló alatt',()=>{near(Y.roll(2*Math.PI*.36,.36),2*Math.PI,1e-12);eq(Y.roll(5,0),0);eq(Y.roll(NaN,1),0);const T=D.TRAIN;near(Y.wagon(16.4,0,0)-Y.wagon(16.4,0,1),T.PITCH,1e-9);near(Y.loco(16.4,0)-(Y.wagon(16.4,0,0)+T.WAGON_L),T.PITCH-T.WAGON_L,1e-9);ok(T.H_MAX<T.CLEAR);eq(T.LOCO.length,8);
 for(const l of T.LOCO)for(const w of l.W)ok(w[0]>w[1]&&w[0]+w[1]<l.L&&w[1]>l.C,'kerék a mozdonyon belül')});
t('vonat útja: a rakodóhelyről indul, oda ér vissza, rövid körnél is; közben nem látszik',()=>{for(const T1 of[90,15,3]){eq(Y.away(0,T1),0);eq(Y.away(T1,T1),0);ok(Math.abs(Y.away(.001,T1))<.01);ok(Math.abs(Y.away(T1-.001,T1))<.01);let p=0;for(let u=.01;u<.49;u+=.01){const x=Y.away(u*T1,T1);if(fin(x)){ok(x>=p);p=x}}}ok(!fin(Y.away(45,90)));for(const b of BAD)eq(Y.away(b,0),0)});
t('vagontöltés: a vonat csak zárt kiömlőnél mozdul, minden kocsi pontosan a siló alá áll',()=>{const s=Y.fillMake(),n=D.TRAIN.CARS;let x=0,g=0,done=false,time=0;const at=[];for(let i=0;i<6e3&&!done;i++){const f=s.f;done=Y.fill(s,1/60,n,true);time+=1/60;if(s.x!==x)ok(s.g<=0&&g<=.08,'nyitott kiömlővel mozog');if(s.f>f&&s.f>0){ok(s.g===1,'zárva tölt');at.push(s.x/D.TRAIN.PITCH)}x=s.x;g=s.g}
  ok(done);eq(s.k,n);ok(at.every(v=>Math.abs(v-Math.round(v))<1e-6));near(s.x,(n-1)*D.TRAIN.PITCH,1e-6);ok(time>5&&time<30,'idő '+time);
  const z=Y.fillMake();ok(Y.fill(z,1/60,0,true));for(const d of BAD)Y.fill(z,d,5,true);ok(fin(z.x)&&fin(z.v));const w=Y.fillMake();for(let i=0;i<600;i++)Y.fill(w,1/60,5,false);eq([w.k,w.f,w.g],[0,0,0],'engedély nélkül nem tölt')});
t('targoncák: zárt, folytonos kör; soha nem érnek egymáshoz, és nem mennek a vágányra',()=>{const o=new Float64Array(7),p=new Float64Array(7),d=.01;let mn=99;Y.truck(0,o);let x=o[0],y=o[1],f=o[4];for(let i=1;i<=Y.LOOP/d;i++){Y.truck(i*d,o);ok(Math.hypot(o[0]-x,o[1]-y)<5*d,'ugrás '+i*d);ok(Math.abs(o[4]-f)<.02,'villa '+i*d);x=o[0];y=o[1];f=o[4];ok(y<=D.TRUCK.Y_FAR+1e-9&&y>=D.TRUCK.Y_NEAR-1e-9);Y.truck(i*d+Y.HALF,p);mn=Math.min(mn,Math.hypot(x-p[0],y-p[1]))}ok(mn>3,'legkisebb távolság '+mn);
 Y.truck(0,o);Y.truck(Y.LOOP,p);eq([...o],[...p]);for(const b of BAD){Y.truck(b,o);ok([...o].every(fin),String(b))}});
t('targonca: bal oldalt vesz fel, jobb oldalt tesz le; irány és rakomány egyezik',()=>{const o=new Float64Array(7),T=D.TRUCK;Y.truck(.1,o);eq([o[0],o[2],o[3]],[T.X_L,180,0]);Y.truck(T.T_WAIT-.1,o);eq(o[3],1);Y.truck(Y.HALF-.01,o);eq([o[1],o[2],o[3]],[T.Y_NEAR,0,1]);Y.truck(Y.HALF+.1,o);eq([o[0],o[2],o[3]],[T.X_R,0,1]);Y.truck(Y.HALF+T.T_WAIT-.1,o);eq(o[3],0);Y.truck(Y.LOOP-.01,o);eq([o[1],o[2],o[3]],[T.Y_FAR,180,0])});

t('olvadt acél: a hullám térfogatot tart, lecseng, hosszú képkockánál és hibás bemenetnél sem robban fel',()=>{const Z=D.MELT,h=new Float32Array(Z.N),v=new Float32Array(Z.N),mean=()=>h.reduce((a,b)=>a+b,0)/Z.N,mx=()=>Math.max(...h.map(Math.abs));
 for(let i=0;i<120;i++)M.wave(h,v,1/60,8,.45,12);ok(mx()>.004,'mozog '+mx());near(mean(),0,1e-5);for(let i=0;i<1200;i++)M.wave(h,v,1/60,0,-1,0);ok(mx()<.002,'lecseng '+mx());
 for(const b of BAD)for(const d of[1/60,1/20,5,NaN,-1])M.wave(h,v,d,b,.5,b);v[3]=NaN;M.wave(h,v,1/60,0,-1,0);ok([...h,...v].every(fin));ok(mx()<=Z.H_MAX*2)});
t('öntősugár: a szabadesés ideje pontos, a vízhozam állandó, a sugár lefelé vékonyodik',()=>{near(M.fall(G/2,0),1,1e-9);near(M.fall(0,3),0,1e-12);const b=.3,v0=1.3;let p=1;for(const y of[.1,.5,1,3]){const w=M.width(b,v0,y),u=Math.sqrt(v0*v0+2*G*y);near(w*w*u,b*b*v0,1e-9);ok(w<p);p=w}for(const x of BAD)ok(fin(M.width(x,x,x))&&fin(M.fall(x,x)))});
t('üst: a dőlés és a benne maradó mennyiség egymás fordítottja',()=>{eq(M.hold(0),1);eq(M.hold(Math.PI/2),0);for(let f=.05;f<1;f+=.05)near(M.hold(M.tilt(f)),f,1e-9);near(M.tilt(1),0,1e-12);let p=2;for(let a=0;a<1.57;a+=.05){ok(M.hold(a)<=p);p=M.hold(a)}for(const x of BAD)ok(fin(M.hold(x))&&fin(M.tilt(x)))});
t('hűlés: öntéskor fehéren izzik, idővel kialszik',()=>{eq(M.glow(0),1);ok(M.glow(5)<1&&M.glow(5)>M.glow(8));eq(M.glow(60),0);near(M.temp(1e9),D.MELT.T_AMB,1e-6);ok(fin(M.temp(NaN)))});
};
