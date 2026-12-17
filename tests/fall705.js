'use strict';
/* v7.05: zuhanáskori lagg (tulajdonosi mérés: Xiaomi 15T Pro, zuhanás 16 fps / 66 ms, a motorválasztás nem váltott)
   • GA: a küszöb nem követi az Auto mód 30 fps-es tartalékát; a minta a képkocka valódi költsége (rAF -> következő rAF);
     helyzet szerinti (zuhanás / egyéb) ablakok és összevetés; a tulajdonosi eset (Auto 30 fps-es tartalék, ~34 ms) most dönt.
   • FPR: a Diagnosztika (c) mérésének alrendszer-profilja (saját idő, zuhanás / egyéb bontás), a jelentés HU/EN.
   • noGC a zuhanás útján: tunV/tunH, brakearms, strata, cine (por), RZ.dp, SAFE – a rajzhívások sorozata azonos a v7.04-gyel
     (hívásrögzítő kamu-kontextus; a színek 8 bites értékre normalizálva, mert a vászon úgyis 8 bitre kerekít). */
const crypto=require('crypto'),vm=require('vm');
// ---- hívásrögzítő kontextus: minden metódushívás és stílus-beállítás egy listába; a számok 12 értékes jegyre, a színek 8 bitre ----
const ncol=v=>{if(typeof v!=='string')return v;const m=v.match(/^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*(?:,\s*([\d.e-]+)\s*)?\)$/);
 if(!m)return v;const a=m[4]===undefined?1:+m[4],ai=a>0?(a<1?Math.round(a*255):255):0;return'c('+(+m[1])+','+(+m[2])+','+(+m[3])+','+ai+')'};
const nv=v=>typeof v==='number'?(Number.isFinite(v)?+v.toPrecision(12):String(v)):Array.isArray(v)?v.map(nv):typeof v==='string'?ncol(v):typeof v==='object'&&v?'obj':v;
const rec=()=>{const log=[],st={globalAlpha:1,globalCompositeOperation:'source-over',lineWidth:1,fillStyle:'#000',strokeStyle:'#000',lineCap:'butt',lineJoin:'miter'};
 const x=new Proxy(st,{get:(o,k)=>{if(k in o)return o[k];if(k==='canvas')return{width:300,height:300};if(k==='getTransform')return()=>({a:2,b:0,c:0,d:2,e:0,f:0});
   return(...a)=>{log.push(k+'('+a.map(nv).join(',')+')');if(k==='createLinearGradient'||k==='createRadialGradient'||k==='createPattern')return{addColorStop(){}};}},
  set:(o,k,v)=>{o[k]=v;log.push(k+'='+nv(v));return true}});
 return{x,log,hash:()=>crypto.createHash('sha1').update(log.join('\n')).digest('hex').slice(0,16),n:()=>log.length}};
// ---- a nyomkövetett rajzok (ugyanez a kód számolta a v7.04-es aranyértékeket a b82ee2c-n) ----
const trace=sb=>{const R=vm.runInContext,out={};
 R('Math.random=(()=>{let s=7;return()=>((s=(s*1103515245+12345)%2147483648)/2147483648)})()',sb);
 const lw=(a,b)=>[100+a*9.3+b*2.1,150+a*1.7-b*8.9];
 // fékkarok: kinyitva, izzó betét, blokkolásgátló felvillanás
 {const A=sb.ARM,N=sb.NET,r=rec();const c=[[0,1,0],[.6,.4,.5],[1,1,1.5],[.05,.5,.3]];
  for(const[e,f,bkT]of c){A.e=e;A.f=f;N.falling=true;N.vz=30;N.bkT=bkT;N.asp=1.3;A.draw({x:r.x,lw,K:9.5})}N.falling=false;out.arm=r.hash()+':'+r.n()}
 // rétegzettség: minden kőzetosztály, két minőség
 {const r=rec(),G=sb.Gov,q0=G.q;for(const q of[2,0]){G.q=q;for(let li=1;li<=6;li++)sb.STRA.draw(r.x,li,20,380,360,180,12.4+li,80+li*30,9.5,200)}G.q=q0;out.stra=r.hash()+':'+r.n()}
 // akna- és alagútfal (a Dioráma 2,5D falával együtt)
 {const r=rec(),TH=sb.THEME,hd0=TH&&TH.hd;if(TH)TH.hd=()=>true;R('(x)=>{tunV(x,-40,420,180,13,3,"#6b5a44");tunV(x,10,90,60,-7,11,"#40352a");tunH(x,-30,400,220,9,5,"#6b5a44")}',sb)(r.x);if(TH)TH.hd=hd0;out.tun=r.hash()+':'+r.n()}
 return out};
// v7.04 (b82ee2c) – ugyanezzel a trace()-szel, a régi kóddal számolva
const GOLD={arm:'2a867f7c9e29a0ee:3144',stra:'dd7d30e2c55ab302:2288',tun:'455bf10f4f31304f:5572'};
module.exports=({group,t,eq,near,ok,boot})=>{
const fs=require('fs'),rd=f=>fs.readFileSync(__dirname+'/../'+f,'utf8');
group('Z83) v7.05: zuhanáskori lagg – motorválasztás valós képkocka-költséggel, Diagnosztika-profil, noGC a zuhanás útján');
const noGC=(b,w)=>{b=b.replace(/catch\(\w*\)\{\}/g,'');const m=b.match(/=>|\bnew\b|\[\]|\{\s*\}|`|\bfunction\b|\+\s*'|'\s*\+|\.toFixed\(|\.map\(|\.filter\(|\.forEach\(|\.slice\(|\.concat\(|\.push\(|Object\.assign/);ok(!m,'zero-GC: '+w+(m?' → '+b.slice(Math.max(0,m.index-30),m.index+30):''))};
const rig=()=>{const g=boot(),sb=g.sb,GA=sb.GA,D=sb.GWDATA,G=sb.GFX,cnt={fail:0,why:''};
 G.state='run';G.fail=r=>{cnt.fail++;cnt.why=r;G.state='fail'};sb.GW=sb.GW||{};sb.GW.on=true;
 Object.assign(GA,{ph:0,last:0,n:0,sum:0,warm:D.FT_WARM,hold:0,cool:0,tries:0,pm:0,cm:0,res:'',ws:0,psit:0,pw:0,lm:0,ab:0,rafOn:false,pend:0,pts:0});
 // rAF-folyam: hz frissítés, minden 'every'-edik rAF rajzol világot; a világ-képkocka költsége ms (ha nagyobb a rAF-periódusnál, a következő rAF ennyit késik)
 let ts=1000;const stream=(n,hz,every,costPx,costC2,fall)=>{const per=1000/hz;let k=0;for(let i=0;i<n;i++){GA.raf(ts);sb.NET.falling=!!fall;
   if(k++%every===0){sb.GW.on=G.state==='run';GA.front();const c=sb.GW.on?costPx:costC2;ts+=c>per?Math.ceil(c/per)*per:per}else ts+=per}};
 return{g,sb,GA,D,G,cnt,stream}};
t('célperiódus: 60 fps; az Auto mód 30 fps-es tartaléka (MOB.half) NEM emeli a küszöböt – csak a kézi 30 fps',()=>{
 const r=rig(),{sb,GA}=r,S=r.g.T.S,Gov=sb.Gov;Gov.mode='a';Gov.lr=1;S.set.fps=null;ok(sb.MOB.half(),'a tulajdonosi helyzet: Auto 30 fps-es tartalék');near(sb.MOB.period(),1000/30,1e-9);
 near(GA.period(),1000/60,1e-9,'a régi küszöb itt 40 ms volt, most 20 ms');S.set.fps=30;near(GA.period(),1000/30,1e-9);S.set.fps=0;near(GA.period(),1000/60,1e-9);S.set.fps=60;near(GA.period(),1000/60,1e-9)});
t('a tulajdonosi eset: Auto 30 fps-es tartalék, 120 Hz-es kijelző, a Pixi-képkocka ~34 ms, a Canvas2D 22 ms → összevető mérés és végleges Canvas2D (a v7.04 itt nem váltott)',()=>{
 const r=rig(),{sb,GA,G,cnt,D}=r,S=r.g.T.S;sb.Gov.mode='a';sb.Gov.lr=1;S.set.fps=null;
 r.stream(4*(D.FT_WARM+D.FT_N*D.FT_HOLD),120,4,34,22,true);eq(G.state,'probe','összevető mérés indul');
 r.stream(4*(D.FT_PWARM+D.FT_N+4),120,4,34,22,true);eq(cnt.fail,1,'Canvas2D-re vált');ok(/^slow: képkocka Pixi 41\.7 ms \/ Canvas2D 25\.0 ms \(zuhanás\)$/.test(cnt.why),cnt.why)});
t('a 30 fps-es korlát önmagában nem gyanús: gyors képkocka (5 ms) minden második rAF-en → a minta a rAF-periódus, nincs mérés; 60 Hz-en 15 ms sem',()=>{
 const a=rig();a.sb.Gov.mode='a';a.sb.Gov.lr=1;a.g.T.S.set.fps=null;a.stream(4000,120,4,5,5,false);eq(a.G.state,'run');ok(a.GA.lm>0&&a.GA.lm<10,'ablak: '+a.GA.lm);eq(a.cnt.fail,0);
 const b=rig();b.stream(3000,60,1,15,15,false);eq(b.G.state,'run');near(b.GA.lm,1000/60,1e-6);
 const c=rig();c.stream(3000,60,1,30,12,false);ok(c.cnt.fail===1,'60 Hz, lassú Pixi: vált ('+c.cnt.why+')')});
t('helyzet szerinti összevetés: a zuhanásban lassú Pixit csak zuhanás közbeni Canvas2D-képkockával veti össze; ha a zuhanás nem jön vissza FT_PMAX-on belül, megszakad (nem számít próbának)',()=>{
 const r=rig(),{GA,G,cnt,D}=r;r.stream(D.FT_WARM+D.FT_N*D.FT_HOLD+1,60,1,40,40,true);eq(G.state,'probe');eq(GA.psit,1);
 r.stream(D.FT_PMAX-5,60,1,40,10,false);eq(G.state,'probe','egyéb képkocka nem számít');eq(GA.n,0);
 r.stream(10,60,1,40,10,false);eq(G.state,'run','megszakadt');eq(GA.tries,0);eq(GA.ab,1);eq(cnt.fail,0);ok(GA.cool>D.FT_COOL-10,'várakozás a megszakítás után');
 const s=rig();s.stream(s.D.FT_WARM+s.D.FT_N-10,60,1,40,40,false);s.stream(s.D.FT_N*2-5,60,1,40,40,true);eq(s.G.state,'run','helyzetváltáskor az ablak újraindul');s.stream(10,60,1,40,40,true);eq(s.G.state,'probe')});
t('FPR: saját (exkluzív) idők, a beágyazott hívás a szülőből levonódik; zuhanás / egyéb bontás; a jelentés HU/EN; a burkolók a mérés végén lekerülnek',()=>{
 const g=boot(),sb=g.sb,F=sb.FPR;let t0=1000;F.now=()=>t0;const sim0=sb.sim,df0=sb.drawF,n0=(sb.HK['world.front']||[]).length;
 F.start();ok(sb.sim.__fpr&&sb.drawF.__fpr,'bekötve');const pi=F.names.indexOf('részecskék / particles');ok(pi>=0);
 const fr=(fall,simMs,partMs,restMs,gap)=>{sb.NET.falling=fall;F.enter(F.top);t0+=simMs;F.leave();F.enter(F.slot('drawF (maradék / rest)'));F.enter(pi);F.parts(100);t0+=partMs;F.leave();t0+=restMs;F.leave();t0+=gap};
 for(let i=0;i<11;i++)fr(i>=6,1,10,4,30);// 6 egyéb, 5 zuhanás (az utolsó képkocka ideje a következő határig nem ismert)
 const r=F.stop();ok(!sb.sim.__fpr&&sb.sim===sim0&&sb.drawF===df0,'visszacserélve');eq((sb.HK['world.front']||[]).length,n0);
 eq(r.other.frames,6);eq(r.fall.frames,4);near(r.other.ivMs,45,1e-9);near(r.other.jsMs,15,1e-9);near(r.fall.ivMs,45,1e-9);near(r.fall.jsMs,15,1e-9);near(r.fall.waitMs,30,1e-9);eq(r.fall.parts,100);
 const tp=r.fall.top;eq(tp[0].k,'részecskék / particles');near(tp[0].ms,10,1e-9);eq(tp[1].k,'drawF (maradék / rest)');near(tp[1].ms,4,1e-9);near(tp.reduce((a,b)=>a+b.ms,0),15,1e-9,'az összeg = JS');
 const T=(hu,en)=>hu,E=(hu,en)=>en,hu=F.lines(r,T).join('\n'),en=F.lines(r,E).join('\n');ok(/^Zuhanás: 22\.2 fps/.test(hu)&&/Egyéb játék:/.test(hu)&&/GPU \/ böngésző \/ várakozás 30 ms/.test(hu),hu);ok(/^Falling: 22\.2 fps/.test(en)&&/Other play:/.test(en)&&/JS self time/.test(en),en);
 noGC(F.enter.toString(),'FPR.enter');noGC(F.leave.toString(),'FPR.leave');noGC(F.frame.toString(),'FPR.frame');noGC(F.parts.toString(),'FPR.parts')});
t('Diagnosztika: a (c) mérés profilt indít és zár; a jelentés a motorválasztás állapotát (utolsó ablak, határ, összevetések) és a 30 fps-es tartalékot is mutatja, HU/EN',()=>{
 const g=boot(),sb=g.sb,Dg=sb.DIAG;sb.GA.lm=41.7;sb.GA.ws=1;sb.GA.tries=1;sb.GA.pm=41.7;sb.GA.cm=25;sb.Gov.mode='a';sb.Gov.lr=1;
 const r={ver:'t',res:{play:{fps:30,avgMs:33,p95Ms:40,maxMs:60,hitch:1,frames:10,durS:60,pixiDep:0,inView:100,dLost:0,eng:'pixi',calm:false,q:2,prof:{fall:{frames:5,fps:20,ivMs:50,jsMs:20,waitMs:30,hitch:2,maxMs:80,parts:150,top:[{k:'GW.draw',ms:12}]},other:null,half:true}}},eng:Dg.eng(),depth:0,save:1};
 const hu=Dg.text(r,'hu'),en=Dg.text(r,'en');
 ok(/Automatikus motorválasztás \(valós képkockaidő\): figyel · utolsó ablak 41\.7 ms \(zuhanás\) \/ határ 20 ms/.test(hu),hu);ok(/Auto – 30 fps-es tartalék aktív/.test(hu));ok(/\(c\) bontás: zuhanás \/ egyéb/.test(hu)&&/Zuhanás: 20 fps/.test(hu)&&/GW\.draw 12/.test(hu));
 ok(/Automatic engine choice \(real frame time\): watching · last window 41\.7 ms \(falling\) \/ limit 20 ms/.test(en),en);ok(/Auto – 30 fps fallback active/.test(en)&&/Falling: 20 fps/.test(en)&&/Other play: no such frames/.test(en));
 const d=rd('js/diag.js');ok(/M\.mode==='play'&&W\.FPR\)try\{FPR\.start\(\)\}/.test(d)&&/prof=FPR\.stop\(\)/.test(d)&&/cancel\(\)\{if\(!M\.on\)return;M\.on=false;if\(W\.FPR\)try\{FPR\.stop\(\)\}/.test(d))});
t('bekötés: GA.raf a draw() elején (a korlát előtt), a részecske-jelölő a drawF-ben, a js/fprof.js a diag után és az sw.js listáján; az on() a modul nevét jegyzi',()=>{
 const h=rd('index.html'),sw=rd('sw.js'),ix=f=>h.indexOf('<script src="'+f+'"');ok(/function draw\(ts\)\{requestAnimationFrame\(draw\);if\(window\.GA\)GA\.raf\(ts\);.*if\(window\.MOB&&!MOB\.due\(ts\)\)return;/.test(h));
 ok(ix('js/fprof.js')>ix('js/diag.js')&&ix('js/diag.js')>0);ok(sw.includes("'js/fprof.js'"));ok(/FPR\.enter\(FPR\.PART\);FPR\.parts\(pr\.length\)\}[^\n]*PP\.step\(pr,dt,PCAP\(\)\)/.test(h)&&/\n if\(window\.FPR&&FPR\.on\)FPR\.leave\(\);\n/.test(h));
 const g=boot(),sb=g.sb;const f=()=>0;sb.MODS.push('próbamodul');sb.on('x.y',f);eq(f._m,'próbamodul');sb.MODS.pop();
 const GA=sb.GA;noGC(GA.raf.toString(),'GA.raf');noGC(GA.front.toString(),'GA.front');noGC(GA.sample.toString(),'GA.sample');noGC(GA.period.toString(),'GA.period');noGC(GA.abort.toString(),'GA.abort')});
t('noGC a zuhanás útján: a tunV/tunH, a fékkarok, a rétegzettség, a por és a SAFE képkockánként nem foglal – és a rajzhívások sorozata azonos a v7.04-gyel',()=>{
 const h=rd('index.html'),body=n=>{const i=h.indexOf('function '+n+'(');return h.slice(i,h.indexOf('\nfunction ',i+10))};
 for(const n of['tunV','tunH']){const b=body(n);ok(!/\.push\(|\.forEach\(|=>|\[\]/.test(b),n)}
 const g=boot(),sb=g.sb;noGC(sb.ARM.draw.toString(),'ARM.draw');noGC(sb.STRA.draw.toString(),'STRA.draw');
 const ci=rd('js/cine.js');ok(/x\.fillStyle=motc\(a\)/.test(ci)&&!/rgba\(255,226,170,\$\{a\}\)/.test(ci)&&!/for\(const m of CIN\.mote\)/.test(ci),'por');
 const rz=rd('js/realism.js');ok(/const L=C\[key\];if\(L!==undefined&&L\.s===s&&L\.x===x\)return L\.p;/.test(rz),'RZ.dp találat sztring nélkül');ok(/on\('world\.back',V=>\{RZV=V;SAFE\(V\.x,rzBack,'realism'\)/.test(rz),'rögzített SAFE-függvény');
 const tr=trace(sb);eq(tr.arm,GOLD.arm,'fékkarok');eq(tr.stra,GOLD.stra,'rétegzettség');eq(tr.tun,GOLD.tun,'akna- és alagútfal')});
t('SAFE: a számláló kontextusonként egyszer kerül fel; egymásba ágyazott hibánál is pontosan visszaáll a save-verem, az alfa és a keverés',()=>{
 const g=boot(),S=g.sb.SAFE;let sv=0,rs=0;const x={globalAlpha:1,globalCompositeOperation:'source-over',save(){sv++},restore(){rs++}};
 S(x,()=>{x.save();S(x,()=>{x.save();x.save();x.globalAlpha=.2;throw new Error('belső')});x.save();x.globalCompositeOperation='screen'});eq(sv,rs);eq(x.globalAlpha,1);eq(x.globalCompositeOperation,'source-over');
 const s1=x.save;S(x,()=>{x.save();x.restore()});eq(x.save,s1,'nem cserélődik hívásonként');eq(sv,rs);S(x,()=>{throw new Error('x')});eq(sv,rs);
 x.save();x.restore();eq(sv,rs,'SAFE-en kívül nem számol')});
};
module.exports.trace=trace;module.exports.rec=rec;
