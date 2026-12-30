// tools/playbot.js – végigjátszó program: a valódi játékmotorral (tests/harness.js) magától játszik, fejleszt és árul; ebből jön a tempó hangolása (data/pace.js).
// Használat: node tools/playbot.js <mag> <legfeljebb ennyi valós mp> [v] [kezdő mélység m] [szintek: hajtás páncél tank raktár fej, pl. 77787] [kezdő játékóra]; BCH=1,2,0 a három döntés (fej, váz, szenzor); ORE=1 érckeresés szkennerrel; DP2=1 az új Depó (a program mindent végigvár: a legrosszabb eset)
const {boot}=require('../tests/harness.js');
const seed=+process.argv[2]||7,LIM=+process.argv[3]||60,VERB=process.argv[4]==='v';
const DP2=!!process.env.DP2,g=boot({pace:1,seed,rusty:1,dp2:DP2?1:0}),sb=g.sb,T=g.T,S=()=>T.S;g.setMenu(false);
sb.EPI.off=true;/* v7.99: az átvezetők nem futnak; a jelek és a réteghelyzetek igen, a program nem reagál rájuk – ez a legrosszabb eset */const EVN={},say0=sb.LEV.say;sb.LEV.say=n=>{const k=sb.LEV.k+n;EVN[k]=(EVN[k]||0)+1;say0(n)};
const MS=[100,400,1000,2000,4000,10000,20000,35000,100000,200000,410000,660000,1e6,2e6,2.7e6,2.89e6,4e6,5.15e6,6.3709e6];
let t=0,mi=0,why={},act={drill:0,fall:0,home:0,base:0,lift:0,wait:0},visits=0,lost=0,log=[],inc=0,wall=Date.now();
const H=t=>(t/3600).toFixed(2)+' ó';const out=s=>{log.push(H(t)+' '+s);if(VERB)console.log(H(t),s)};
function tk(k,n=1){for(let i=0;i<n;i++){g.advance(100);T.sim();t+=.1;act[k]+=.1;if(DP2)sb.DEP.sync(.1);else if(sb.DEP.job)sb.DEP.step(.1);sb.WRN.cur=null;sb.SGN.frame(.1);sb.LEV.frame(.1);if(sb.GTK.stage()===2)sb.GTK.tap()}if(g.sb.__timers.length>50)g.sb.__timers.length=0;
 while(mi<MS.length&&S().max>=MS[mi]){out('*** '+(MS[mi]/1000)+' km  látogatás '+visits+'  szintek '+JSON.stringify(S().u)+' lift '+sb.LIFT.n()+' pénz '+S().cash.toExponential(2));mi++}}
const over=()=>Date.now()-wall>LIM*1000||S().won;
const CAT={d:T.D,h:T.H,t:T.T,c:T.C,f:T.HD};
let need='';
function lim(d){const o=S().depth;S().depth=d;try{const c=T.calc(),h=T.H[S().u.h];return c.Tm<=h[1]*.97&&c.P<=h[2]*.97}finally{S().depth=o}}
function shop(){let n=0;for(;;){const L=[];for(const k in CAT){const nx=CAT[k][S().u[k]+1];if(nx&&!sb.UMT.ok(k,S().u[k]+1)){if(nx.at(-1)<=S().cash)why.anyag=(why.anyag||0)+1}/* v8.19: van rá pénz, de alapanyag még nincs */else if(nx)L.push([nx.at(-1)*(k===need?.25:1),nx.at(-1),k])}
  if(sb.LIFT.lim()>sb.LIFT.n())L.push([sb.LIFT.cost()*4,sb.LIFT.cost(),'LIFT']);
  for(const k of['s','v','m','b'])if(sb.DEP.gain(k)&&S().bd[k]<=S().u.c)L.push([sb.DEP.pAt(k,sb.DEP.lvl(k)+1)*(k==='m'||k==='b'?2:1),sb.DEP.pAt(k,sb.DEP.lvl(k)+1),'D'+k]);
  L.sort((a,b)=>a[0]-b[0]);const c=T.calc(),res=Math.min(S().cash*.35,use*3*c.f.p);const p=L.find(x=>x[1]<=S().cash-res);if(!p||n>400)break;
  const c0=S().cash;if(p[2]==='LIFT')sb.LIFT.buy(S().cash>sb.LIFT.cost()*20?1:0);else if(p[2][0]==='D')sb.DEP.upgrade(p[2][1]);else{T.buy(p[2]);out('vétel '+p[2]+(S().u[p[2]])+'  '+p[1].toExponential(1))}
  if(S().cash===c0)break;if(p[2]!=='LIFT'||!n)tk('base',30);n++}}
/* v8.27: ORE=1 – a szkennert megveszi, és minden hiányzó érc telérét kifúrja: az út és a telér ideje (a kitérő átlaga + a telér) és a hozam jóváírása, a pálya nem változik */
const ORE=!!process.env.ORE;let ot=0,oreN=0;function oreGo(){if(!sb.SMAP.own())return;const s=S();for(const q of sb.OREF.wants(need)){const R=sb.OREF.find(q.k,q.l),m=sb.OREF.mark();if(R.r!=='dep'||!m||s.depth<R.d0||s.depth>R.d1)continue;const e=(sb.ORFD.T_WAY[0]+sb.ORFD.T_WAY[1])/2+sb.ORFD.T_LEN;t+=e;act.drill+=e;const kg=Math.min(m.m*(1-m.g),sb.ORB.room());sb.DEP.add(m.o,kg);m.g=1;oreN++;out('telér '+m.o+' '+Math.round(kg)+' kg → '+q.k+(q.l+1))}}
/* a vonat megtöltése az új Depóban, majd indítás */const ship=()=>{if(DP2){const F=sb.DLF;S().set.da=1;F.plan();let k=0;while(!F.full&&k++<600){if(!F.load)F.press('load');tk('base')}F.release()}sb.DEP.ship()};
let use=0,fu0=0;let side=0;function atBase(){visits++;if(ORE&&!sb.SMAP.own()&&S().cash>sb.MAPDATA.COST*2&&sb.OREF.wants('').length){S().cash-=sb.MAPDATA.COST;const m=sb.SMAP.st();m.own=m.on=1;out('szkenner')}for(let i=0;i<400&&S().depth<=.01&&S().st!=='idle';i++){g.frames(1,50);t+=.05;act.home+=.05}/* a felszínen még gurul: megvárja, különben a LIFT nem indul */if(fu0)use=Math.max(use*.5,fu0-S().fuel);const s=S();tk('base',60);
 for(let r=0;r<40;r++){if(!sb.DEP.trainAway()&&sb.DEP.plan().out.length){const c=s.cash;ship();inc+=s.cash-c}if(T.cargoKg()>1||Object.keys(s.fin).length){sb.DEP.start();let k=0;while((sb.DEP.job||DP2&&!sb.DLF.free())&&k++<6000){if(DP2&&sb.DLF.stall&&!sb.DEP.trainAway()&&sb.DEP.plan().out.length){const c=s.cash;ship();inc+=s.cash-c}tk('base')}}
  if(!sb.DEP.trainAway()&&sb.DEP.plan().out.length){const c=s.cash;ship();inc+=s.cash-c}
  if(!(T.cargoKg()>T.cap()*.3))break;let k=0;while(sb.DEP.trainAway()&&k++<1200)tk('wait')}
 const fix=()=>{if(s.hw>15)sb.BIT.repair(-1);if(s.hp<99)T.repair();if(sb.WEAR&&sb.WEAR.tk()>30)sb.WEAR.repair();const want=Math.min(T.tank()*.95,Math.max(use*3,T.calc().fr*60*20));if(s.fuel<want&&s.cash>10){const q=want-s.fuel,c=T.calc().f.p;T.fill((s.fuel>T.calc().fr*300?Math.min(q,s.cash*.6/c):q)/T.tank())}/* uránból nem költi el az utolsó pénzét */};fix();shop();fix();tk('base',20);
 if(s.fuel<1&&s.cash<10){let k=0;while(sb.DEP.trainAway()&&k++<1200)tk('wait')}}
function dive(){need='';const s=S(),L=sb.LIFT;g.engineOn();let used=0;
 if(L.n()){for(let i=0;i<20&&!L.inUp();i++)tk('base',5);let k=L.n();while(k>0&&(!L.safe(k)||L.at(k,()=>!lim(k*2000+50))))k--;if(k>0){s.lf.s=k===L.n()?0:k;if(s.cash>=L.fare(k)){g.frames(2,16);sb.go('D');for(let i=0;i<400&&!(s.depth>0&&!L.seq);i++){g.frames(1,50);t+=.05;act.lift+=.05}if(s.depth>0){used=1;sb.go('R');for(let i=0;i<300&&s.x<18;i++)tk('drill');}}}}
 if(!used&&sb.HYD)sb.HYD.pose=1;side=0;sb.go('D');let d0=s.depth,tm=0,lost0=s.u.d,idle=0,x0=s.max;
 for(;;){if(over())return;const f=sb.NET.falling;tk(f?'fall':sb.WIN.on()||s.st==='H'?'home':'drill');
  if(s.depth<=.01&&s.st==='idle'&&!sb.WIN.on()&&!f){if(++idle>10){why.haza=(why.haza||0)+1;break}continue}idle=0;
  if(s.u.d===0&&lost0>0&&s.depth<=0){lost++;out('!!! gép elveszett '+(s.log[0]&&JSON.stringify(s.log[0]).slice(0,160)));return}
  if(sb.WIN.on()||s.st==='H'||f)continue;
  if(ORE&&s.st==='D'&&(ot-=.1)<=0){ot=30;oreGo()}
  let r='';if(s.st==='idle')r=T.cargoKg()>T.cap()*.97?'raktér':'megállt';else if(!lim(s.depth+Math.max(30,s.depth*.004))){need='h';/* v8.19: a páncél határán oldalra fúr tovább, amíg meg nem telik: így gyűlik az anyag */if(s.st==='D'&&T.cargoKg()<T.cap()*.9&&!side){side=1;sb.go('idle');tk('drill',2);sb.go('R');why.oldalra=(why.oldalra||0)+1;continue}if(!side)r='hő/nyomás'}
  if((tm+=.1)>=60){if(s.depth-d0<3&&!r){r='kemény kő';need='f'}d0=s.depth;tm=0}
  if(r){if(r==='raktér')need='c';if(r==='megállt'&&idle===0){(s._st=s._st||{});sb.go('D');tk('drill',5);if(s.st==='D')continue}
   why[r]=(why[r]||0)+1;sb.go('idle');tk('home',3);sb.go('H');let k=0;while((s.depth>.01||s.st!=='idle'||sb.WIN.on()||L.seq)&&k++<3000)L.seq?(g.frames(1,50),t+=.05,act.home+=.05):tk("home");if(s.depth>.01){out('??? nem jött haza '+s.depth+' '+s.st+' '+g.toasts.slice(-2));s.depth=0;s.x=0;s.tr=[]}
   if(Math.abs(s.x)>8){sb.go('H');k=0;while(s.st!=='idle'&&k++<2000)tk('home')}if(Math.abs(s.x)>12){s.x=0;s.tr=[]}break}}
}
if(process.argv[5]){const s=S(),M=+process.argv[5],U=process.argv[6].split('').map(Number);['d','h','t','c','f'].forEach((k,i)=>s.u[k]=U[i]);s.hf=U[4];s.hw=0;for(const k in s.bd)s.bd[k]=sb.DEP.gain?Math.min(U[3],5):4;s.cash=1e9;s.fuel=T.tank()*.1;s.max=M;s.lf={n:Math.floor(M/2000)-1,s:0,k:0};s.tn=[[0,0,0,M]];s.x=0;while(MS[mi]<=M)mi++;t=(+process.argv[7])*3600}
if(process.env.BCH)S().bch={c:process.env.BCH.split(',').map(Number),n:3};/* v8.00: a három döntés, pl. BCH=1,2,0 */out('indul');try{while(!over()){atBase();fu0=S().fuel;dive()}}catch(e){out('KIVÉTEL '+e.stack.slice(0,500))}
out('VÉGE won='+S().won+' max '+(S().max/1000).toFixed(2)+' km, látogatás '+visits+', elveszett '+lost+', szintek '+JSON.stringify(S().u)+JSON.stringify(S().bd)+' lift '+sb.LIFT.n()+' pénz '+S().cash.toExponential(2));
console.log(log.filter(l=>VERB?0:1).join('\n'));console.log('réteghelyzetek (0 indul, 1 megúszta, 2 baj):',JSON.stringify(EVN));console.log(JSON.stringify(why),JSON.stringify(Object.fromEntries(Object.entries(act).map(([k,v])=>[k,+(v/3600).toFixed(2)]))),T.DBG.err);
