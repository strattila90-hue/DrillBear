'use strict';
/* v7.15: a minőség-szabályozó célhoz igazított küszöbei (Gov.per), a takarékos szint csak automatikus képfrissítésnél,
   a gépvesztés oka a robbanás ágából is a naplóba (DLOG.lost k/v/tol), a földet érés sebessége (NET.lv). */
module.exports=({group,t,eq,near,ok,boot})=>{
const fs=require('fs'),rd=f=>fs.readFileSync(__dirname+'/../'+f,'utf8');

group('Z99) v7.15: a minőség-szabályozó a cél képfrissítéshez igazodik; a takarékos szint csak Auto képfrissítésnél lép');
const gov=(fps,hz)=>{const g=boot(),sb=g.sb,G=sb.Gov,S=g.T.S;S.set.fps=fps;G.setNat(false);G.setMode('a');G.rs=0;G.lr=0;G.cool=0;if(hz)sb.DLOG.P.hz=hz;return{g,sb,G,S}};
const run=(G,ms,tot)=>{for(let t=0;t<tot;t+=ms)G.frame(ms)};
t('célidő: 60 -> 16,7 ms; 30 -> 33,3 ms; kijelző saját 120 Hz -> 8,33 ms; mért frekvencia nélkül / képtelen értéknél 60',()=>{
 near(gov(60).G.per(),1000/60,1e-9);near(gov(30).G.per(),1000/30,1e-9);near(gov(0,120).G.per(),1000/120,1e-9);
 near(gov(0,0).G.per(),1000/60,1e-9,'0 Hz');near(gov(0,1e6).G.per(),1000/60,1e-9,'képtelen Hz');near(gov(0,30).G.per(),1000/60,1e-9,'60 alatti Hz')});
t('60-as célnál a régi viselkedés: 18 ms (55 fps) nem lép, 25 ms (40 fps) 5 mp után lelép',()=>{
 const a=gov(60);run(a.G,18,20000);eq(a.G.rs,0,'55 fps 60-as célnál elfogadott');
 const b=gov(60);run(b.G,25,6000);eq(b.G.rs,1,'40 fps: lelép')});
t('120-as célnál (kijelző saját) 18 ms (55 fps) lassú: lelép; 8 ms (125 fps) gyors; a 60-as küszöb már nem „gyors”',()=>{
 const a=gov(0,120);run(a.G,18,6000);eq(a.G.rs,1,'55 fps 120-as célnál lassú');
 const b=gov(0,120);b.G.rs=2;b.G.cool=0;run(b.G,16,20000);eq(b.G.rs,2,'62 fps nem gyors 120-as célnál');
 const c=gov(0,120);c.G.rs=2;c.G.cool=0;run(c.G,8,16000);eq(c.G.rs,1,'125 fps: visszalép')});
t('a takarékos szint (lr) rögzített képfrissítésnél (0/60/30) nem lép, és ha volt, lenullázódik; Auto képfrissítésnél lép (régi viselkedés)',()=>{
 for(const f of[0,60,30]){const a=gov(f,120);a.G.rs=a.G.RS.length-1;a.G.lr=1;run(a.G,60,20000);eq(a.G.lr,0,'fps='+f);ok(!a.sb.MOB.half(),'nincs 30 fps-es rajzolás')}
 const b=gov(null);b.G.rs=b.G.RS.length-1;run(b.G,40,6000);eq(b.G.lr,1,'Auto: lép');ok(b.sb.MOB.half(),'Auto: 30 fps')});
t('szélsőérték: 0 ms, negatív, NaN, 1e9 ms képkocka nem mozdít, nem rontja az átlagot',()=>{
 const a=gov(0,120),e0=a.G.ema;for(const v of[0,-5,NaN,Infinity,1e9])a.G.frame(v);eq(a.G.ema,e0);eq(a.G.rs,0);ok(isFinite(a.G.lowT)&&isFinite(a.G.highT))});
t('napló: a takarékos szint felirata a valós hatást mondja (HU/EN), nincs „30 fps-es szint”',()=>{
 const s=rd('js/dlog.js');ok(!/30 fps-es szint/.test(s));ok(/Takarékos szint \(Auto képfrissítésnél 30 fps\)/.test(s));ok(/Saver level \(30 fps with automatic frame rate\)/.test(s))});

group('Z100) v7.15: a gépvesztés oka a naplóban – robbanás, becsapódás sebessége, üzemanyag, hő/nyomás, egyéb');
t('becsapódásos robbanás (DMG.explode): GÉPVESZTÉS [becsapódás/impact] sebességgel és tűréssel; a földet érés sora a becsapódás sebességét írja',()=>{
 const g=boot(),sb=g.sb,S=g.T.S,D=sb.DLOG,N=sb.NET;D.clear();S.depth=2721;S.u.h=8;S.hp=1;
 D.P.fall=1;N.falling=false;N.fd=500;N.crash(64.27);ok(S.hp<=0,'a becsapódás végzetes');D.poll(1e5);
 const x=D.text(false);ok(/GÉPVESZTÉS \(2721 m\): \[becsapódás\/impact\] A gép a becsapódástól szétroncsolódott/.test(x),x.slice(-600));
 ok(/v 64\.3 m\/s, tűrés\/tolerance 60 m\/s/.test(x),'sebesség és tűrés');ok(/Gravitáció: földet ért\/landed \(2721 m, 64\.3 m\/s\)/.test(x),'földet érés sebessége');
 ok(/MACHINE LOST \(2721 m\): \[becsapódás\/impact\]/.test(D.text(true)),'EN')});
t('hő/nyomás robbanás és strand() szöveg szerinti kategória: üzemanyag, becsapódás, páncél, egyéb; régi 2 paraméteres hívás változatlan',()=>{
 const g=boot(),sb=g.sb,S=g.T.S,D=sb.DLOG;D.clear();S.depth=900;sb.DMG.explode('A páncél a hőtől és a nyomástól elvesztette a védőképességét.',{k:'heat',Tm:900});
 ok(/GÉPVESZTÉS \(900 m\): \[hő-nyomás\/heat-pressure\] A páncél/.test(D.text(false)));
 eq(D.kind('Elfogyott az üzemanyag.'),'fuel');eq(D.kind('A gép a becsapódástól összeroppant.'),'impact');eq(D.kind('A páncél összeroppant.'),'heat');eq(D.kind(''),'other');eq(D.kind(null),'other');
 D.clear();D.lost('Elfogyott az üzemanyag.',1234.4);ok(/GÉPVESZTÉS \(1234 m\): Elfogyott az üzemanyag\.$/m.test(D.text(false)),'k nélkül változatlan')});
t('strand(): az ok kategóriával a naplóba kerül (üzemanyag)',()=>{
 const g=boot(),D=g.sb.DLOG;D.clear();g.T.S.depth=300;g.T.strand("Elfogyott az üzemanyag.");ok(/GÉPVESZTÉS \(300 m\): \[üzemanyag\/fuel\] Elfogyott/.test(D.text(false)))});
t('szélsőérték: 0, negatív, NaN sebesség és tűrés nem kerül a sorba; ismeretlen kategória: nincs címke; üres ok: „?”',()=>{
 const D=boot().sb.DLOG;D.clear();D.lost('',0,'xyz',NaN,-3);D.lost('a',-5,'impact',0,0);D.lost('b',1,'impact',-2,Infinity);const x=D.text(false);
 ok(/GÉPVESZTÉS \(0 m\): \?$/m.test(x),x);ok(/\[becsapódás\/impact\] a$/m.test(x));ok(/\[becsapódás\/impact\] b$/m.test(x));ok(!/NaN|Infinity/.test(x))});

group('Z101) v7.15: mélyzóna – világhoz rögzített, előre sütött darabok (WCH); a kép ugyanazokkal a rajzfüggvényekkel készül');
// hívásrögzítő vászon: drawImage-k és egyéb hívások; a darab-vásznak külön azonosítóval
const rcv=()=>{const log=[];let id=0;const mkx=cv=>new Proxy({globalAlpha:1,imageSmoothingEnabled:true,globalCompositeOperation:'source-over'},{get:(o,k)=>k in o?o[k]:k==='canvas'?cv:(...a)=>{log.push([cv.id,k,a]);return undefined},set:(o,k,v)=>{o[k]=v;return true}});
 const mk=()=>{const cv={id:++id,width:0,height:0};const c=mkx(cv);cv.getContext=()=>c;return cv};return{log,mk}};
const wrig=(o={})=>{const g=boot(),sb=g.sb,W=sb.WCH,S=g.T.S,R=rcv();sb.document.createElement=()=>R.mk();const calls=[];
 const rec=nm=>(...a)=>{calls.push([nm,a])};sb.STRA={draw:rec('STRA')};sb.HROCK={draw:rec('HROCK')};sb.HSLAB=Object.assign({},sb.HSLAB,{cut:rec('HSLAB')});sb.ORB=Object.assign({},sb.ORB,{c2d:rec('ORB'),ok:()=>true,set:new Set()});
 sb.HGND=Object.assign({},sb.HGND,{decor:rec('HGND'),ok:()=>true});const tl=sb.tunLoop;sb.tunLoop=(...a)=>{calls.push(['TUN',a])};W.off=false;W.flush();W.A.kN=W.B.kN=0;
 S.tn=o.tn||[[0,0,0,3000,Date.now()]];sb.GPUB=null;const x=R.mk().getContext();
 const LY=sb.LY||g.T.LY;const fr=(ry,dp)=>{const ok=W.frame(x,dp||1.15,375,700,187.5,350,0,ry,10,350-ry*10,LY);W.P.lcc='#abc';return ok};
 return{g,sb,W,S,R,calls,x,fr,LY,tl}};
t('feltételek: mélyben, Pixi-világgal igaz; felszín közelében, kikapcsolva, a GPU-bontás „sütött darabok ki” szakaszában, 0 / NaN / Infinity bemenetnél hamis',()=>{
 const r=wrig();ok(r.fr(1500),'mélyben');eq(r.W.on,true);ok(!r.fr(10),'a felszín a képen');
 r.W.off=true;ok(!r.fr(1500),'kikapcsolva');r.W.off=false;r.sb.GPUB={on:true,off:k=>false};ok(r.fr(1500),'v7.19 K0 D4: a GPU-bontás alatt is fut');r.sb.GPUB={on:true,off:k=>k==='wch'};ok(!r.fr(1500),'a GPU-bontás „sütött darabok ki” szakaszában nem');r.sb.GPUB=null;
 ok(!r.W.frame(r.x,0,375,700,187,350,0,1500,10,-1e4,r.LY),'dp=0');ok(!r.W.frame(r.x,1.15,375,700,187,350,0,1500,0,-1e4,r.LY),'K=0');
 ok(!r.W.frame(r.x,NaN,375,700,187,350,0,1500,10,-1e4,r.LY),'NaN');ok(!r.W.frame(r.x,1.15,375,700,187,350,0,1500,10,NaN,r.LY),'Ys NaN');
 ok(!r.W.frame(null,1.15,375,700,187,350,0,1500,10,-1e4,r.LY),'nincs vászon');ok(r.fr(1500),'v7.16: lámpamodul nélkül is a darabos út')});
t('STABLE képkocka után sül és másol; az A-készlet rétegenként STRA + HROCK, a B-készlet HSLAB -> ORB -> HGND -> járat sorrendben, a darab saját kamerájával',()=>{
 const r=wrig(),W=r.W,D=r.sb.WCHDATA;for(let i=0;i<D.STABLE;i++){r.fr(1500);eq(W.draw(r.x,W.A),false,'lépték-várakozás '+i)}
 r.fr(1500);r.calls.length=0;eq(W.draw(r.x,W.A),true,'A kész');ok(W.A.map.size>=1);ok(r.calls.every(c=>c[0]==='STRA'||c[0]==='HROCK'),'csak STRA/HROCK');ok(r.calls.some(c=>c[0]==='HROCK'));
 for(let i=0;i<D.STABLE;i++){r.fr(1500);W.draw(r.x,W.B)}r.fr(1500);r.calls.length=0;eq(W.draw(r.x,W.B),true,'B kész');
 const ord=r.calls.map(c=>c[0]);const first=ord.slice(0,4).join();eq(first,'HSLAB,ORB,HGND,TUN','rajzsorrend: '+first);
 const tun=r.calls.find(c=>c[0]==='TUN')[1],Tc=D.SZ/W.P.sc;ok(Math.abs(tun[1]/-Tc-Math.round(tun[1]/-Tc))<1e-9,'ox = −i·Tc');eq(tun[8],null,'sütéskor nincs lámpa-fényforrás');eq(tun[6],'#abc','a törmelék színe')});
t('a másolás helye: egy világpont a darabon + a darab helye = a közvetlen rajz helye (egész képpontra kerekítve)',()=>{
 const r=wrig(),W=r.W,D=r.sb.WCHDATA;for(let i=0;i<=D.STABLE;i++){r.fr(1500.37);W.draw(r.x,W.A)}r.R.log.length=0;W.draw(r.x,W.A);const P=W.P,sc=P.sc,Tc=D.SZ/sc;
 const di=r.R.log.filter(l=>l[1]==='drawImage');ok(di.length>=1,'másol');
 for(const m of[[3.3,1500.2],[-7.1,1512.9],[12,1490]]){const X=P.cx+(m[0]-P.rx)*P.K,Y=P.cy+(m[1]-P.ry)*P.K,ex=P.e+X*sc,ey=P.f+Y*sc;const i=Math.floor((m[0]*P.K)/Tc),j=Math.floor((m[1]*P.K)/Tc);
  const lx=(m[0]*P.K-i*Tc)*sc,ly=(m[1]*P.K-j*Tc)*sc,bx=Math.round(P.e+(i*Tc-(P.rx*P.K-P.cx))*sc),by=Math.round(P.f+(j*Tc-(P.ry*P.K-P.cy))*sc);ok(Math.abs(bx+lx-ex)<=.5+1e-9&&Math.abs(by+ly-ey)<=.5+1e-9,'pont '+m)}});
t('járatváltozás: új szakasz és a meghosszabbított vég csak a környező B-darabokat üríti; csere vagy rövidülés az egészet; az A-készlet érintetlen',()=>{
 const r=wrig({tn:[[0,0,0,1500,1],[0,1500,30,1500,1]]}),W=r.W,D=r.sb.WCHDATA;for(let i=0;i<=D.STABLE+20;i++){r.fr(1500);W.draw(r.x,W.A);W.draw(r.x,W.B)}
 const nA=W.A.map.size,nB=W.B.map.size;ok(nB>=2,'B: '+nB);const i0=W.st.inv;r.S.tn[1][2]=31;r.fr(1500);ok(W.st.inv>i0,'a vég nyújtása érzékelve');/* v7.49: a látható darab a helyén marad, újrasütésre jelölve (mv) */const mv=()=>{let n=0;W.B.map.forEach(t=>{if(t.mv>0)n++});return n+nB-W.B.map.size};ok(mv()<nB&&mv()>0,'csak a környező darab: '+mv()+' / '+nB);eq(W.A.map.size,nA,'A érintetlen');
 for(let i=0;i<30;i++){r.fr(1500);W.draw(r.x,W.B)}const m0=mv();r.S.tn.push([31,1500,31,1520,1]);r.fr(1500);ok(mv()>m0,'új szakasz');
 for(let i=0;i<30;i++){r.fr(1500);W.draw(r.x,W.B)}r.S.tn=r.S.tn.slice();r.fr(1500);eq(W.B.map.size,0,'új lista: B kiürül');eq(W.A.map.size,nA);
 for(let i=0;i<30;i++){r.fr(1500);W.draw(r.x,W.B)}r.S.tn.pop();r.fr(1500);eq(W.B.map.size,0,'rövidülés: B kiürül')});
t('fúrás egy hosszú aknában: a vég nyújtása csak a vég környékét süti újra, nem az egész aknát (szélsőérték: 3000 m-es szakasz)',()=>{
 const r=wrig({tn:[[0,0,0,3000,1]]}),W=r.W,D=r.sb.WCHDATA;for(let i=0;i<=D.STABLE+30;i++){r.fr(1500);W.draw(r.x,W.A);W.draw(r.x,W.B)}const nB=W.B.map.size;ok(nB>=2,'B: '+nB);
 const f0=W.st.flush;for(let d=3000.1;d<3001;d+=.1){r.S.tn[0][3]=d;r.fr(1500);W.draw(r.x,W.B)}eq(W.st.flush,f0,'nincs teljes ürítés');ok(W.B.map.size>=nB,'a látható (1500 m-es) darabok megmaradtak: '+W.B.map.size+' / '+nB);
 const tn=r.S.tn;tn.push([0,3001,5,3001,1]);r.fr(1500);W.draw(r.x,W.B);eq(W.st.flush,f0,'új szakasz a mélyben: a látható rész marad');ok(W.B.map.size>=nB)});
t('kulcsváltás: lépték (nagyítás) mindkét készletet, a járattörmelék színe csak a B-t üríti',()=>{
 const r=wrig(),W=r.W,D=r.sb.WCHDATA;const run=n=>{for(let i=0;i<n;i++){r.fr(1500);W.P.lcc=r.lc||'#abc';W.draw(r.x,W.A);W.draw(r.x,W.B)}};run(D.STABLE+3);
 ok(W.A.map.size&&W.B.map.size);r.lc='#def';r.fr(1500);W.P.lcc='#def';W.draw(r.x,W.A);W.draw(r.x,W.B);ok(W.A.map.size>0,'A marad');eq(W.B.map.size,0,'B kiürül (szín)');
 run(D.STABLE+3);r.sb.ORB.mver++;/* v7.20: a zsebszakasz-változás számlálója (a rig az ORB másolatát adja) */r.fr(1500);W.P.lcc=r.lc;W.draw(r.x,W.B);ok(W.B.map.size>0,'v7.49: kitermelt zseb – a készlet marad, csak a gép környéke sül újra');
 run(D.STABLE+3);r.fr(1500,1.3);W.draw(r.x,W.A);W.draw(r.x,W.B);eq(W.A.map.size+W.B.map.size,0,'lépték: mindkettő')});
t('sütési keret és memória: lassú sütésnél a hiányzó látható darab közvetlen rajzra vált (nincs hiányos kép); a darabszám a korlát alatt marad',()=>{
 const r=wrig(),W=r.W,D=r.sb.WCHDATA;let t0=0;r.sb.performance={now:()=>(t0+=50)};for(let i=0;i<D.STABLE;i++){r.fr(1500);W.draw(r.x,W.A)}
 r.fr(1500);const f0=W.st.fall;const ok1=W.draw(r.x,W.A);ok(!ok1&&W.st.fall===f0+1,'hiány: közvetlen rajz');
 r.sb.performance={now:()=>0};for(let d=1500;d<4000;d+=37){r.fr(d);W.draw(r.x,W.A);W.draw(r.x,W.B);ok(W.A.map.size<=D.MAX_A&&W.B.map.size<=D.MAX_B,'korlát')}ok(W.st.evict>0,'kiürítés történt')});
t('a kristályfények helye a sütött kép mellett is gyűlik (HGND.decor(null) nem rajzol)',()=>{
 const g=boot(),H=g.sb.HGND;let n=0;const x={drawImage(){n++},imageSmoothingEnabled:true};const r1=H.decor(null,g.sb.LY||g.T.LY,375,700,-5000,187,350,0,2000,10,1.15);eq(n,0);ok(typeof H.n()==='number')});
t('képkockánként nincs foglalás a frame / draw (másolás) / track útvonalán; a drawF a tunLoop()-ot hívja, a régi rajz A/B nélkül változatlanul fut',()=>{
 const src=rd('js/wchunk.js'),body=nm=>{const i=src.indexOf('\n '+nm+'(');ok(i>=0,nm);let j=src.indexOf('{',i),d=0,k=j;for(;k<src.length;k++){if(src[k]==='{')d++;else if(src[k]==='}'){d--;if(!d)break}}return src.slice(i,k+1)};
 for(const nm of['frame','draw','track','snap','SY','key']){const b=body(nm).replace(/\/\*[\s\S]*?\*\//g,'').replace(/catch\(\w*\)\{\}/g,'').replace(/'[^'\n]*'/g,"''");const m=b.match(/=>|\bnew\b|\[\]|\{\s*\}|`|\bfunction\b|\.map\(|\.filter\(|\.forEach\(|\.slice\(|\.concat\(|\.push\(/);ok(!m,nm+': foglalás ('+(m&&m[0])+')')}
 const ix=rd('index.html');ok(/function tunLoop\(x,ox,oy,K,w,h,lcc,gl,lamp,wbx\)/.test(ix));ok(/x\.save\(\);x\.beginPath\(\);x\.rect\(0,Math\.max\(0,Ys\),w,h\);x\.clip\(\);tunLoop\(x,ox,oy,K,w,h,lcc,gl,lamp,wbx\)\}/.test(ix)&&/tnD=!wchB&&!wchC/.test(ix),'v7.18: a közvetlen járatrajz csak B- és C-darab nélkül');
 ok(/!wchA&&window\.STRA/.test(ix)&&/!wchA&&window\.HROCK/.test(ix)&&/!wchB&&window\.HSLAB/.test(ix)&&/&&!wchB\)try\{ORB\.c2d/.test(ix));
 ok(/data\/wchunk\.js/.test(ix)&&/js\/wchunk\.js/.test(ix));const sw=rd('sw.js');ok(/'data\/wchunk\.js','js\/wchunk\.js'/.test(sw));
 const g=boot();g.T.S.depth=1500;g.T.S.tn=[[0,0,0,1500,1]];for(let i=0;i<5;i++)g.T.drawF(1000+i*16);ok(true,'drawF fut')});
};
