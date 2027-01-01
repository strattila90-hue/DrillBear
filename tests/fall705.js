'use strict';
/* v7.05: zuhanáskori lagg (tulajdonosi mérés: Xiaomi 15T Pro, zuhanás 16 fps / 66 ms, a motorválasztás nem váltott)
   • GA (v7.14: törölve, a tesztjei kikerültek): a küszöb nem követi az Auto mód 30 fps-es tartalékát; a minta a képkocka valódi költsége (rAF -> következő rAF);
     helyzet szerinti (zuhanás / egyéb) ablakok és összevetés; a tulajdonosi eset (Auto 30 fps-es tartalék, ~34 ms) most dönt.
   • FPR: a Diagnosztika (c) mérésének alrendszer-profilja (saját idő, zuhanás / egyéb bontás), a jelentés HU/EN.
   • noGC a zuhanás útján: tunV/tunH, brakearms, strata, SAFE (a cine por és az RZ.dp v7.25.2-ben megszűnt) – a rajzhívások sorozata azonos a v7.04-gyel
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
  for(const[e,f,bkT]of c){A.e=e;A.f=f;N.falling=true;N.vz=30;N.bkT=bkT;A.hot=Math.min(1,bkT/1.5);N.asp=1.3;A.draw({x:r.x,lw,K:9.5})}N.falling=false;out.arm=r.hash()+':'+r.n()}
 // rétegzettség: minden kőzetosztály, két minőség
 {const r=rec(),G=sb.Gov,q0=G.q;for(const q of[2,0]){G.q=q;for(let li=1;li<=6;li++)sb.STRA.draw(r.x,li,20,380,360,180,12.4+li,80+li*30,9.5,200)}G.q=q0;out.stra=r.hash()+':'+r.n()}
 // akna- és alagútfal (a Dioráma 2,5D falával együtt)
 {const r=rec(),TH=sb.THEME,hd0=TH&&TH.hd;if(TH)TH.hd=()=>true;R('(x)=>{tunV(x,-40,420,180,13,3,"#6b5a44");tunV(x,10,90,60,-7,11,"#40352a");tunH(x,-30,400,220,9,5,"#6b5a44")}',sb)(r.x);if(TH)TH.hd=hd0;out.tun=r.hash()+':'+r.n();/* v7.18: párkány-blokkok nélkül */const L=r.log,o=[];for(let i=0;i<L.length;i++){if(L[i]==='fillStyle=c(40,28,20,230)'&&L[i+2]==='fillStyle=c(255,226,180,82)'&&/^fillRect\(/.test(L[i+1]||'')&&/^fillRect\(/.test(L[i+3]||'')){i+=3;continue}o.push(L[i])}out.tunNL=crypto.createHash('sha1').update(o.join('\n')).digest('hex').slice(0,16)+':'+o.length}
 return out};
// v7.04 (b82ee2c) – ugyanezzel a trace()-szel, a régi kóddal számolva
/* v7.18: a járatfal kiálló párkányai (HTEX.wall) a világhoz rögzítve sorsolódnak – a 'tun' sorozatban csak a párkány-blokkok
   (LEDGE_C + fillRect + RIM + fillRect) változtak (86 -> 85 párkány); nélkülük a sorozat azonos a v7.04-gyel: GOLD_TUN_NOLEDGE (5228 hívás) */
/* v7.25.1: a fékkar betétje a furat falánál (BORE_R) megáll – új arany a karra, a hívások száma változatlan */
const GOLD={arm:'806bf39d2d19c69a:3144',stra:'dd7d30e2c55ab302:2288',tun:'6475bc3a6c6c4d7c:5568'},GOLD_TUN_NOLEDGE='7b506f40e4b48713:5228';
module.exports=({group,t,eq,near,ok,boot})=>{
const fs=require('fs'),rd=f=>fs.readFileSync(__dirname+'/../'+f,'utf8');
group('Z83) v7.05: zuhanáskori lagg – Diagnosztika-profil, noGC a zuhanás útján (v7.14: a motorválasztás megszűnt)');
const noGC=(b,w)=>{b=b.replace(/catch\(\w*\)\{\}/g,'');const m=b.match(/=>|\bnew\b|\[\]|\{\s*\}|`|\bfunction\b|\+\s*'|'\s*\+|\.toFixed\(|\.map\(|\.filter\(|\.forEach\(|\.slice\(|\.concat\(|\.push\(|Object\.assign/);ok(!m,'zero-GC: '+w+(m?' → '+b.slice(Math.max(0,m.index-30),m.index+30):''))};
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
t('Diagnosztika: a (c) mérés profilt indít és zár; a jelentés a 30 fps-es tartalékot is mutatja, motorválasztás nélkül (v7.14), HU/EN',()=>{
 const g=boot(),sb=g.sb,Dg=sb.DIAG;ok(sb.GA===undefined,'nincs GA');sb.Gov.mode='a';sb.Gov.lr=1;
 const r={ver:'t',res:{play:{fps:30,avgMs:33,p95Ms:40,maxMs:60,hitch:1,frames:10,durS:60,pixiDep:0,inView:100,dLost:0,eng:'pixi',q:2,prof:{fall:{frames:5,fps:20,ivMs:50,jsMs:20,waitMs:30,hitch:2,maxMs:80,parts:150,top:[{k:'GW.draw',ms:12}]},other:null,half:true}}},eng:Dg.eng(),depth:0,save:1};
 const hu=Dg.text(r,'hu'),en=Dg.text(r,'en');
 ok(!/Automatikus motorválasztás/.test(hu)&&!/Automatic engine choice/.test(en),'nincs motorválasztás-sor');ok(/Auto – 30 fps-es tartalék aktív/.test(hu));ok(/\(c\) bontás: zuhanás \/ egyéb/.test(hu)&&/Zuhanás: 20 fps/.test(hu)&&/GW\.draw 12/.test(hu));
 ok(/Auto – 30 fps fallback active/.test(en)&&/Falling: 20 fps/.test(en)&&/Other play: no such frames/.test(en));
 const d=rd('js/diag.js');ok(/\(M\.mode==='play'\|\|M\.mode==='flush'\)&&W\.FPR\)try\{FPR\.fl=M\.mode==='flush';FPR\.start\(\)\}/.test(d)&&/prof=FPR\.stop\(\)/.test(d)&&/cancel\(\)\{if\(!M\.on\)return;M\.on=false;.{0,120}?if\(W\.FPR\)try\{FPR\.stop\(\);/.test(d),'(c) és (f) indít/zár (v7.16)')});
t('bekötés: a draw() elején nincs GA (v7.14), a korlát marad; a részecske-jelölő a drawF-ben, a js/fprof.js a diag után és az sw.js listáján; az on() a modul nevét jegyzi',()=>{
 const h=rd('index.html'),sw=rd('sw.js'),ix=f=>h.indexOf('<script src="'+f+'"');ok(/function draw\(ts\)\{requestAnimationFrame\(draw\);paintF\(ts\)\}if\(window\.REV\)REV\.paint=paintF;(?:\/\*[^*]*\*\/)?\nfunction paintF\(ts\)\{.*if\(window\.MOB&&!MOB\.due\(ts\)\)return;/.test(h)&&!/GA\.raf/.test(h));
 ok(ix('js/fprof.js')>ix('js/diag.js')&&ix('js/diag.js')>0);ok(sw.includes("'js/fprof.js'"));ok(/FPR\.enter\(FPR\.PART\);FPR\.parts\(pr\.length\)\}[^\n]*PP\.step\(pr,dt,PCAP\(\)\)/.test(h)&&/\n if\(window\.FPR&&FPR\.on\)FPR\.leave\(\);\n/.test(h));
 const g=boot(),sb=g.sb;const f=()=>0;sb.MODS.push('próbamodul');sb.on('x.y',f);eq(f._m,'próbamodul');sb.MODS.pop();});
t('noGC a zuhanás útján: a tunV/tunH, a fékkarok, a rétegzettség, a por és a SAFE képkockánként nem foglal – és a rajzhívások sorozata azonos a v7.04-gyel',()=>{
 const h=rd('index.html'),body=n=>{const i=h.indexOf('function '+n+'(');return h.slice(i,h.indexOf('\nfunction ',i+10))};
 for(const n of['tunV','tunH']){const b=body(n);ok(!/\.push\(|\.forEach\(|=>|\[\]/.test(b),n)}
 const g=boot(),sb=g.sb;noGC(sb.ARM.draw.toString(),'ARM.draw');noGC(sb.STRA.draw.toString(),'STRA.draw');
 /* v7.25.2: a cine por és a realism réteg (RZ) az Élethű effektekkel megszűnt – a zuhanás útján nincs is rajzuk */
 const ci=rd('js/cine.js');ok(!/motc|CIN\.mote|rgba\(255,226,170/.test(ci),'por: nincs');ok(!require('fs').existsSync(__dirname+'/../js/realism.js')&&!/realism\.js/.test(rd('index.html')),'RZ: nincs');ok(typeof sb.SAFE==='function'&&require('fs').existsSync(__dirname+'/../js/safe.js'),'SAFE megmaradt (js/safe.js)');
 const _t=sb.ARM.tele;sb.ARM.tele=true;const tr=trace(sb);sb.ARM.tele=_t;eq(tr.arm,GOLD.arm,'fékkarok');eq(tr.stra,GOLD.stra,'rétegzettség');eq(tr.tun,GOLD.tun,'akna- és alagútfal');eq(tr.tunNL,GOLD_TUN_NOLEDGE,'akna- és alagútfal a párkányok nélkül: azonos a v7.04-gyel')});
t('SAFE: a számláló kontextusonként egyszer kerül fel; egymásba ágyazott hibánál is pontosan visszaáll a save-verem, az alfa és a keverés',()=>{
 const g=boot(),S=g.sb.SAFE;let sv=0,rs=0;const x={globalAlpha:1,globalCompositeOperation:'source-over',save(){sv++},restore(){rs++}};
 S(x,()=>{x.save();S(x,()=>{x.save();x.save();x.globalAlpha=.2;throw new Error('belső')});x.save();x.globalCompositeOperation='screen'});eq(sv,rs);eq(x.globalAlpha,1);eq(x.globalCompositeOperation,'source-over');
 const s1=x.save;S(x,()=>{x.save();x.restore()});eq(x.save,s1,'nem cserélődik hívásonként');eq(sv,rs);S(x,()=>{throw new Error('x')});eq(sv,rs);
 x.save();x.restore();eq(sv,rs,'SAFE-en kívül nem számol')});
};
module.exports.trace=trace;module.exports.rec=rec;
