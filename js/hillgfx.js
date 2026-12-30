/* DrillUp Core Quest – a domb- és vulkánoldal részletes rajza + a Hamuúr a Tűzhegy előtti gerincen.
   • surf(): a terep felszíne (a hill.js HILL.E profilja) fölé: humuszsáv, napfény/árnyék a lejtő dőlése szerint, fűcsomók (szélben),
     beágyazott, árnyalt sziklák; a vulkán felé (HILL.zone) hamu, bazalttömbök izzó repedésekkel, gőzölgő hasadékok.
     Minden elem a VILÁG-koordinátához kötött (görgetéskor nem „úszik”), determinisztikus, és kötegelt útvonalakkal rajzol (gyors).
   • lord(): a Hamuúr – saját tervezésű, páncélos sötét alak obszidián-sziklán, magasba emelt, izzó gyűrűvel; köpenye lobog,
     szemei és a gyűrű éjjel erősebben izzanak, parázs száll körülötte. Közelében egyszer egy titokzatos üzenet jelenik meg.
   Csak rajzol, a játékállapothoz nem nyúl (kivéve a mentésbe nem kerülő „már láttad” jelzőt). */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('hillgfx');
const cl=(v,a,b)=>v<a?a:v>b?b:v,h1=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)};
const mixc=(a,b,t)=>{const p=c=>[parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16)],A=p(a),B=p(b);return'rgb('+A.map((v,i)=>Math.round(v+(B[i]-v)*t)).join(',')+')'};
const PX=new Float32Array(8),PY=new Float32Array(8),RC=[],LC=[];
// a szikla színe: alapszín (2), vulkánközelség (0..16), napszak (0..16) – kérésre egyszer készül
const rockC=(b,z,d)=>{const i=(b*17+z)*17+d;return RC[i]||(RC[i]=mixc(HX(mixc(b?'#9a8a70':'#8c8374','#2c2725',z/16)),'#000000',(1-d/16)*.55))},liteC=d=>LC[d]||(LC[d]='rgba(255,240,215,'+(.16+.16*d/16).toFixed(3)+')');
const HX=c=>'#'+c.slice(4,-1).split(',').map(v=>(+v).toString(16).padStart(2,'0')).join('');
const LX=872;/* a Hamuúr helye (m): a Tűzhegy (x=1000) előtti fennsík pereme */
const HG={
 q(){return W.Gov?Gov.q:2},
 // felszín-részletek. o: {x,hp,st,cx,rx,K,Ys,w,h,day,ts}
 surf(o){if(!W.HILL)return;const{x,hp,cx,rx,K,Ys,w,day,ts}=o,st=6,e0=HILL.e0||0,q=HG.q(),Y=m=>Ys-(HILL.E(m)-e0)*K,X=m=>cx+(m-rx)*K;
  if(!hp||hp.length<2)return;const m0=rx+(-20-cx)/K,m1=rx+(w+20-cx)/K;if(m1<300&&m0>-260)return;
  x.save();x.lineJoin='round';x.lineCap='round';
  if(!o.yard){/* v8.33: a homokos felszínen humusz és fű nincs, a sziklák és a hasadékok maradnak */
  // 1) humuszos termőréteg a felszín alatt (sötét sáv), és a vulkán felé hamuréteg
  x.strokeStyle=`rgba(28,18,9,${.32+.1*day})`;x.lineWidth=Math.max(6,1.3*K);x.beginPath();for(let i=0;i<hp.length;i++){const y=hp[i]+.7*K;i?x.lineTo(i*st,y):x.moveTo(0,y)}x.stroke();
  // 1b) a lejtővel párhuzamos talajszintek (B- és C-szint), finom színsávokkal
  for(const[o2,c2,lw2]of[[2.2,'rgba(150,110,60,.13)',1.1],[3.6,'rgba(0,0,0,.10)',.8],[5.4,'rgba(170,140,90,.10)',1.4],[8.5,'rgba(0,0,0,.08)',1.2]]){x.strokeStyle=c2;x.lineWidth=lw2*K;x.beginPath();for(let i=0;i<hp.length;i++){const y=hp[i]+o2*K;i?x.lineTo(i*st,y):x.moveTo(0,y)}x.stroke()}
  // 2) fény és árnyék a lejtő dőlése szerint (a nap felől nézve): emelkedő oldal világos peremet, lejtő árnyékot kap
  const sunL=day>.15;for(let i=1;i<hp.length;i++){const d=hp[i]-hp[i-1];if(Math.abs(d)<.8)continue;const up=d<0;
   x.strokeStyle=up?`rgba(255,236,190,${sunL?cl(-d/st,0,1)*.32*day:0})`:`rgba(0,0,0,${cl(d/st,0,1)*.28})`;if(up&&!sunL)continue;x.lineWidth=up?2:K*.9;x.beginPath();x.moveTo((i-1)*st,hp[i-1]+(up?.5:K*.45));x.lineTo(i*st,hp[i]+(up?.5:K*.45));x.stroke()}
  }
  // 3) hamu és vulkáni törmelék a zónában
  x.lineWidth=K*.35;for(let i=1;i<hp.length;i++){const m=rx+(i*st-cx)/K,z=HILL.zone(m);if(z<=.02)continue;x.strokeStyle=`rgba(120,112,108,${.45*z})`;x.beginPath();x.moveTo((i-1)*st,hp[i-1]-.5);x.lineTo(i*st,hp[i]-.5);x.stroke()}
  // 4) sziklák (2,4 m-es rács, a hely szerint determinisztikus): beágyazva, fény felül-balról
  /* v8.34: képkockánként foglalás nélkül: a körvonal előre lefoglalt tömbben, a színek lépcsőnként egyszer */
  const k0=Math.floor(m0/2.4),k1=Math.ceil(m1/2.4),dq=Math.round(cl(day,0,1)*16);x.lineWidth=1;
  for(let k=k0;k<=k1;k++){const r=h1(k*1.7),m=k*2.4+h1(k*3.3)*1.6;if(Math.abs(m)<300)continue;const g=Math.abs(HILL.g(m)),z=HILL.zone(m),p=.22+g*1.1+z*.5;if(r>p||o.yard&&z<.3)continue;/* v8.35: a homokos felszínen a képnek saját kövei vannak; rajzolt szikla csak a vulkánnál */
   const s=(.42+h1(k*5.1)*(.9+z*.8))*K,px=X(m),py=Y(m)+s*.35;if(px<-s*2||px>w+s*2)continue;
   const n=6+(k&1);for(let j=0;j<n;j++){const a=Math.PI+j/(n-1)*Math.PI,rr=s*(.75+.35*h1(k*9.1+j));PX[j]=px+Math.cos(a)*rr*1.25;PY[j]=py+Math.sin(a)*rr*.95}
   x.fillStyle=rockC(k%3?0:1,Math.round(cl(z,0,1)*16),dq);x.beginPath();x.moveTo(px-s*1.3,py+1);for(let j=0;j<n;j++)x.lineTo(PX[j],PY[j]);x.lineTo(px+s*1.3,py+1);x.closePath();x.fill();x.strokeStyle='rgba(20,14,8,.55)';x.lineWidth=Math.max(1,s*.06);x.stroke();
   x.fillStyle=liteC(dq);x.beginPath();x.moveTo(PX[1],PY[1]);x.lineTo(PX[2],PY[2]);x.lineTo(PX[3],PY[3]);x.lineTo(px-s*.1,py-s*.35);x.closePath();x.fill();
   x.fillStyle='rgba(0,0,0,.28)';x.beginPath();x.moveTo(PX[n-2],PY[n-2]);x.lineTo(PX[n-1],PY[n-1]);x.lineTo(px+s*1.3,py+1);x.lineTo(px+s*.2,py+1);x.closePath();x.fill();
   if(z>.55){const gl=.45+.35*Math.sin(ts/420+k);x.strokeStyle=`rgba(255,${120+60*gl|0},40,${(z-.55)*2*gl})`;x.lineWidth=Math.max(1,s*.07);x.beginPath();x.moveTo(px-s*.6,py-s*.2);x.lineTo(px-s*.1,py-s*.45);x.lineTo(px+s*.2,py-s*.15);x.lineTo(px+s*.7,py-s*.4);x.stroke()}}
  // 5) fűcsomók (a zónától távol), szélben ringatva – egy kötegelt útvonal két árnyalattal
  if(!o.yard){const gA=mixc('#1c3a16','#6db352',day),gB=mixc('#14280f','#3f7a30',day),sw=Math.sin(ts/1100),step=q>=2?.45:q>=1?.8:1.3;
   for(const[col,ph]of[[gB,0],[gA,1]]){x.strokeStyle=col;x.lineWidth=Math.max(1,K*.11);x.beginPath();
    for(let m=Math.floor(m0/step)*step;m<=m1;m+=step){const r=h1(m*3.7+ph);if(r<.3)continue;const z=HILL.zone(m);if(z>.45||Math.abs(m)<330)continue;const px=X(m)+(r-.5)*K*.4,py=Y(m)-1,hh=K*(.35+.55*h1(m*7.3+ph))*(1-z*1.6),lean=(sw*.25+(h1(m*1.9)-.5)*.6+Math.sin(ts/700+m)*.08)*hh;
     x.moveTo(px,py);x.quadraticCurveTo(px+lean*.3,py-hh*.6,px+lean,py-hh);x.moveTo(px+K*.08,py);x.quadraticCurveTo(px+K*.08+lean*.5,py-hh*.4,px+K*.08+lean*.8,py-hh*.7)}x.stroke()}}
  // 6) gőzölgő hasadékok a vulkán felé
  if(q>=1){for(let k=Math.floor(m0/23);k<=m1/23;k++){const m=k*23+h1(k)*9,z=HILL.zone(m);if(z<.35||h1(k*2.2)>.55)continue;const px=X(m),py=Y(m);
   for(let j=0;j<4;j++){const t=((ts/2600+j/4+h1(k+j))%1),a=(1-t)*.22*z;x.fillStyle=`rgba(235,230,225,${a})`;x.beginPath();x.ellipse(px+Math.sin(t*5+k)*K*.6,py-t*K*4,K*(.4+t*1.2),K*(.3+t*.8),0,0,7);x.fill()}
   x.fillStyle=`rgba(255,120,40,${.35+.25*Math.sin(ts/300+k)})`;x.fillRect(px-K*.25,py-1.5,K*.5,2)}}
  x.restore()},
 // ---- a Hamuúr ----
 seen:false,
 lord(V){if(!W.HILL||typeof S==='undefined')return;const{x,K,ts,day,w,h}=V;const px=V.SX(LX);if(px<-30*K||px>w+30*K)return;const e0=HILL.e0||0,gy=V.Ys-(HILL.E(LX)-e0)*K;if(gy<-40*K||gy>h+20*K)return;
  const t=ts/1000,night=1-day,pulse=.6+.4*Math.sin(t*2.1)+.15*Math.sin(t*7.3),q=HG.q();
  x.save();x.translate(px,gy);x.scale(K,K);
  // vörös izzás a háttérben (a vulkán felől) + füst
  x.globalCompositeOperation='lighter';{const g=x.createRadialGradient(.5,-8,0,.5,-8,11);g.addColorStop(0,`rgba(255,70,20,${.16+.14*night})`);g.addColorStop(1,'rgba(255,40,0,0)');x.fillStyle=g;x.fillRect(-11,-19,22,22)}x.globalCompositeOperation='source-over';
  // obszidián szikla
  x.fillStyle='#120f12';x.beginPath();x.moveTo(-4.2,.6);x.lineTo(-3.4,-1.4);x.lineTo(-2.6,-2.2);x.lineTo(-2.1,-3.6);x.lineTo(-.6,-3.9);x.lineTo(1.4,-3.8);x.lineTo(2.3,-3.2);x.lineTo(2.9,-1.8);x.lineTo(4,-.6);x.lineTo(4.6,.6);x.closePath();x.fill();
  x.strokeStyle='rgba(150,140,170,.35)';x.lineWidth=.06;x.beginPath();x.moveTo(-2.6,-2.2);x.lineTo(-2.1,-3.6);x.lineTo(-.6,-3.9);x.moveTo(-1.4,-3.8);x.lineTo(-.9,-1.6);x.lineTo(-1.6,.2);x.moveTo(1.4,-3.8);x.lineTo(1.1,-2);x.stroke();
  x.strokeStyle=`rgba(255,110,30,${.35+.3*pulse})`;x.lineWidth=.07;x.beginPath();x.moveTo(.2,-3.85);x.lineTo(.5,-2.6);x.lineTo(.1,-1.5);x.lineTo(.6,-.2);x.stroke();
  x.translate(0,-3.85);
  if(W.AF&&AF.away()){x.restore();return}x.globalAlpha=W.AF?AF.fade():1;
  // köpeny (lobog a szélben)
  const wv=Math.sin(t*1.3),wv2=Math.sin(t*2.1+1);x.fillStyle='#0b090b';x.beginPath();x.moveTo(-.75,-5.6);x.bezierCurveTo(-1.9,-4.4,-2.6+wv*.3,-2.2,-3.3+wv*.5,-.2);
  for(let i=0;i<6;i++){const u=i/5;x.lineTo(-3.3+wv*.5+u*3.4+(i%2?.25:-.1),(i%2?-.55:0)+Math.sin(t*3+i)*.12)}x.lineTo(.2,-.1);x.lineTo(.6,-5.4);x.closePath();x.fill();
  x.strokeStyle='rgba(120,30,25,.5)';x.lineWidth=.07;x.beginPath();x.moveTo(-1,-5);x.quadraticCurveTo(-2.1+wv2*.2,-3,-2.6+wv*.4,-.6);x.stroke();
  // lábak (vért, lábszárvédő)
  const steel='#1b181b',edge=`rgba(200,190,185,${.28+.12*day})`,rim=`rgba(255,90,30,${.25+.2*night})`;
  const plate=(pts,col)=>{x.fillStyle=col||steel;x.beginPath();x.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)x.lineTo(pts[i][0],pts[i][1]);x.closePath();x.fill()};
  plate([[-.75,0],[-.25,0],[-.2,-1.4],[-.35,-2.9],[-.85,-2.9],[-.95,-1.4]]);plate([[.2,0],[.75,0],[.8,-1.4],[.7,-2.9],[.2,-2.9],[.12,-1.4]]);
  plate([[-.95,-1.25],[-.2,-1.25],[-.35,-1.7],[-.85,-1.7]],'#29252a');plate([[.12,-1.25],[.85,-1.25],[.72,-1.7],[.2,-1.7]],'#29252a');
  // törzs: mellvért, öv
  plate([[-.95,-2.8],[.95,-2.8],[1.1,-4.3],[.85,-5.3],[-.85,-5.3],[-1.1,-4.3]]);plate([[-1,-2.75],[1,-2.75],[.95,-3.05],[-.95,-3.05]],'#2c2629');
  x.strokeStyle=edge;x.lineWidth=.05;x.beginPath();x.moveTo(0,-5.2);x.lineTo(0,-3.1);x.moveTo(-.8,-4.6);x.quadraticCurveTo(0,-4.1,.8,-4.6);x.moveTo(-.7,-3.9);x.quadraticCurveTo(0,-3.5,.7,-3.9);x.stroke();
  // vállvértek tüskékkel
  for(const sx of[-1,1]){plate([[sx*.7,-5.5],[sx*1.55,-5.25],[sx*1.65,-4.6],[sx*.95,-4.75]],'#211d21');x.fillStyle='#0e0c0e';for(let i=0;i<3;i++){const bx=sx*(.95+i*.25),by=-5.4+i*.08;x.beginPath();x.moveTo(bx-.08,by);x.lineTo(bx+sx*.08,by-.55+i*.08);x.lineTo(bx+.1,by+.02);x.closePath();x.fill()}}
  // bal kar: a földbe szúrt buzogányon
  plate([[-1.5,-4.8],[-1.15,-4.85],[-1.25,-3.3],[-1.55,-3.25]]);x.strokeStyle='#100d10';x.lineWidth=.16;x.beginPath();x.moveTo(-1.45,-3.2);x.lineTo(-1.6,.05);x.stroke();
  x.fillStyle='#161216';x.beginPath();x.arc(-1.42,-3.35,.32,0,7);x.fill();for(let i=0;i<6;i++){const a=i/6*Math.PI*2;x.beginPath();x.moveTo(-1.42+Math.cos(a)*.28,-3.35+Math.sin(a)*.28);x.lineTo(-1.42+Math.cos(a)*.55,-3.35+Math.sin(a)*.55);x.lineTo(-1.42+Math.cos(a+.4)*.28,-3.35+Math.sin(a+.4)*.28);x.fill()}
  // jobb kar: magasba emelt ököl a gyűrűvel
  const ra=-.05*Math.sin(t*.7);x.save();x.translate(1.2,-5.05);x.rotate(ra);plate([[-.2,0],[.22,.05],[.35,-1.25],[.05,-1.3]]);plate([[.05,-1.25],[.36,-1.3],[.6,-2.45],[.3,-2.5]],'#221e22');
  x.fillStyle='#1d191d';x.beginPath();x.ellipse(.5,-2.7,.26,.3,0,0,7);x.fill();
  // a gyűrű: arany karika, lüktető izzás, csillanás
  const rx2=.5,ry2=-3.15;x.globalCompositeOperation='lighter';const gg=x.createRadialGradient(rx2,ry2,0,rx2,ry2,2.6+pulse*.8);gg.addColorStop(0,`rgba(255,215,110,${.55*pulse+.25*night})`);gg.addColorStop(.35,`rgba(255,150,40,${.22*pulse+.12*night})`);gg.addColorStop(1,'rgba(255,90,0,0)');x.fillStyle=gg;x.fillRect(rx2-3.6,ry2-3.6,7.2,7.2);x.globalCompositeOperation='source-over';
  x.strokeStyle='#b8862a';x.lineWidth=.13;x.beginPath();x.ellipse(rx2,ry2,.27,.2,0,0,7);x.stroke();x.strokeStyle=`rgba(255,240,170,${.7+.3*pulse})`;x.lineWidth=.06;x.beginPath();x.ellipse(rx2,ry2,.27,.2,0,Math.PI*1.05,Math.PI*1.75);x.stroke();
  if(q>=1){const sp=(t*.6)%1;x.globalAlpha=Math.sin(sp*Math.PI);x.strokeStyle='#fff6d0';x.lineWidth=.035;const sx2=rx2+.2,sy2=ry2-.1,L=.25+.2*Math.sin(sp*Math.PI);x.beginPath();x.moveTo(sx2-L,sy2);x.lineTo(sx2+L,sy2);x.moveTo(sx2,sy2-L);x.lineTo(sx2,sy2+L);x.stroke();x.globalAlpha=1}
  x.restore();
  // sisak tüskés koronával, izzó szemrés
  plate([[-.42,-5.3],[.42,-5.3],[.5,-5.95],[.36,-6.45],[-.36,-6.45],[-.5,-5.95]],'#141114');
  x.fillStyle='#0d0b0d';for(let i=0;i<7;i++){const bx=-.42+i*.14,hh=.45+(i===3?.55:i%2?.15:.3);x.beginPath();x.moveTo(bx-.06,-6.4);x.lineTo(bx,-6.4-hh);x.lineTo(bx+.06,-6.4);x.closePath();x.fill()}
  x.globalCompositeOperation='lighter';x.fillStyle=`rgba(255,${110+60*pulse|0},30,${.6+.35*night})`;x.fillRect(-.3,-6.02,.22,.06);x.fillRect(.08,-6.02,.22,.06);
  {const eg=x.createRadialGradient(0,-6,0,0,-6,.9);eg.addColorStop(0,`rgba(255,120,30,${.25+.25*night})`);eg.addColorStop(1,'rgba(255,80,0,0)');x.fillStyle=eg;x.fillRect(-.9,-6.9,1.8,1.8)}x.globalCompositeOperation='source-over';
  // vörös peremfény a vulkán felőli (jobb) oldalon
  x.strokeStyle=rim;x.lineWidth=.07;x.beginPath();x.moveTo(.5,-5.95);x.lineTo(.42,-5.3);x.moveTo(1.1,-4.3);x.lineTo(.95,-2.8);x.moveTo(.8,-1.4);x.lineTo(.75,0);x.stroke();
  // parázs
  if(q>=1){x.globalCompositeOperation='lighter';for(let i=0;i<(q>=2?14:7);i++){const u=((t*.18+h1(i))%1),ex=(h1(i*3)-.5)*5+Math.sin(t+i)*.4,ey=-u*11;x.fillStyle=`rgba(255,${140+h1(i*7)*80|0},40,${(1-u)*.8})`;x.fillRect(ex,ey,.09,.09)}x.globalCompositeOperation='source-over'}
  x.restore()},
 // ---- a Hamuúr megszólal: minden közelítéskor más mondat (70 féle, mind elhangzik, mielőtt ismétlődne) ----
 ASH:["Kicsi karika, hosszú árnyék. Te is cipelsz valamit, ami túl nehéz?", "Láttam egy alacsony vándort, aki egy egész hegyet megmászott egy ékszer miatt. Te csak fúrsz. Bátrabb vagy, vagy bolondabb?", "Egy hídon valaki egyszer megállított egy lángoló árnyat. Az én hidam a mélység. Ott téged senki sem állít meg.", "Ne a gyűrűt nézd. A gyűrű mindig visszanéz.", "Tudod, ki ásott túl mélyre? Egy egész törpe-birodalom. Ők is fényt kerestek odalent.", "Még a kertész is elkísérte a gazdáját a tűzhegyig. Neked ki tartja a hátadat?", "Hét éjjel figyeltem a hegycsúcsokon gyúló jelzőtüzeket. Egy sem értem lobbant.", "Második reggeli? Itt fent nincs ilyen. Csak hamu, és még több hamu.", "A nagy sasok sosem jönnek, amikor hívod őket. Csak amikor már mindegy.", "A varázslók mindig pontosan akkor érkeznek, amikor akarnak. Én ezer éve várok. Ki késik itt?", "Egy barlangban egy sápadt kis lény találós kérdéseket tesz fel a sötétben. Ha odalent hallod, ne felelj.", "Egyszer egy találós kérdés arról szólt, mi lapul a zsebben. Az enyémben hamu. És egy karika.", "A fehér fa kiszáradt, a király még vándorol. Te is visszatérsz majd a trónodhoz. A műhelybe.", "Lovasok érkeztek nyugatról hajnalban, az utolsó pillanatban. Hozzád csak a csörlő jön.", "A fák egyszer felkerekedtek, és elsöpörtek egy tornyot. Vigyázz, mit vágsz ki.", "Két torony, egy szövetség. Neked egy fúrótorony jutott, és senki más.", "Annyi gyűrűt kovácsoltak, hogy már senki sem tartja számon őket. De mindig csak egy számít.", "A tündék elhajóztak nyugatra. Te lefelé indulsz. Mindenki elmegy valahová.", "Egy pajzsleány levette a sisakját, és egy sötét úr elbukott. A te sisakod a páncél. Vigyázz rá.", "A szemem mindent lát a hegyről. Kivéve azt, ami a föld alatt van. Ezért irigyellek.", "Valaki egyszer azt mondta: a legkisebbek is megfordíthatják a világ sorát. Te kicsi vagy. Próbáld meg.", "Ne siess. A hegy ott lesz. A gyűrű is. És én is.", "A mocsárban halott arcok lebegnek a víz alatt. Ha odalent sötét tavat találsz, ne nézz bele.", "Még az esküszegő holtak is tartoztak egy királynak. Te kinek tartozol? A banknak?", "A pipafű a legjobb vigasz egy hosszú út végén. Nálam csak kénkő van.", "Kőóriások egyszer csak unalomból verekedtek a hegyoldalban. Ha mennydörgést hallasz, az nem én vagyok.", "Egy betörő egy alvó sárkány alól lopott el egy kupát. Te a föld alól lopod a kincset. Rokon lelkek vagytok.", "A sárkány szíve fölött hiányzott egy pikkely. A földnek is van gyenge pontja. Keresd meg.", "A törpék a ködös hegyekről énekeltek a kandalló mellett. Én csak a szelet hallom.", "A koboldkirály is a mélyben lakott. Ő sosem jött fel. Nem véletlenül.", "Egy halászó kis lény nyersen ette a halat. Ha odalent megéhezel, gondolj rá. És ne tedd.", "A kapura tündenyelven írták a jelszót, végig ott volt az orruk előtt. A te térképed is mindent elárul. Olvasd el.", "A kapu előtti tóban valami sokkarú lakott. Odalent se kopogtass hangosan.", "Egy kútba ejtett kő egyszer felébresztette az egész hegyet. Óvatosan odalent.", "Valahol a mélyben dobok szólnak. Hallod? Én minden éjjel hallom.", "Az erdő úrnője tükröt mutatott: egy jövőt, ami talán sosem jön el. Az én tükröm a láva.", "Egy fiola csillagfény volt a vándor egyetlen lámpása a sötétben. Neked a fényszóród az. Ne hagyd kialudni.", "A hágó alatt egy óriáspók barlangja tátong. Ha ragacsos falat érsz, fordulj vissza.", "A tűzbe vetett gyűrűn izzó betűk jelennek meg. A te kőzeteidben is ott az írás. Csak olvasni kell.", "A kovácsok egyszer túl szép dolgot alkottak. Azóta tart a baj. Te ne fejlessz túl gyorsan.", "Egy király kardja eltört, aztán újrakovácsolták. A fúrófejed is újjászülethet a műhelyben.", "A lovasnép a síkságon vágtat. Én csak állok. Ezer éve.", "A szürke vándor lezuhant a mélybe, és fehéren tért vissza. Talán te is más leszel, mire feljössz.", "Az ostromlott fehér város falain kőhajítók zúgtak. Itt csak a vulkán hajigál köveket.", "A tűzhegy lábánál sasok emelték fel a két kis vándort. Ha bajba kerülsz, a csörlő a te sasod.", "A bolond a gyűrűre hallgat. A bölcs a műszereire.", "Egy nagyúr azt hitte, egy kristálygömbben mindent láthat. Végül csak azt látta, amit mutattak neki. Ne higgy minden térképnek.", "Egy varázsló egy torony tetején rekedt, és egy éjjeli lepke hozott neki segítséget. Néha a legkisebb segítség a legnagyobb.", "A hegybe titkos lépcső vezet fel. A te utad lefelé visz. Ugyanolyan meredek.", "A félszerzetek ünnepén tűzijáték szólt. Én a vulkánomat ajánlom. Ingyen.", "Egy öreg házigazda a saját száztizenegyedik születésnapján tűnt el. Te ne tűnj el odalent.", "A kertész főtt krumplit ígért a barátjának a hosszú út végére. Neked a depóban kávé jár.", "Az öreg varázsló pipafüstből hajót fújt az ég felé. Én füstből csak felhőt tudok.", "A tünde íjász egy pajzson csúszott le a lépcsőn, közben lőtt. Te maradj a csörlőnél. Az biztonságosabb.", "A törpe sosem engedte, hogy átdobják valahová. Te se engedd, hogy a hegy dobáljon.", "Egy tünde és egy törpe versenyt számolt a csatában. Te a métereidet számold.", "A kísértetkirályt egyetlen férfi sem győzhette le. Aztán egy nő megtette. A szabályok addig érvényesek, amíg valaki meg nem szegi őket.", "A fapásztor lassan beszél, mert a gondolatai is lassúak, de mélyek. Fúrj te is lassan és mélyre.", "A gyűrűt a saját tüzébe kellett visszavinni. Néha a megoldás ott van, ahonnan a baj jött.", "A sötét torony mindent látott, csak a saját lábára nem nézett le. Te nézz le. Mindig.", "Egy hű ló vihar előtt is hazatalál. A gépednek is van HAZA gombja.", "A kapitány és egy fiú egymás mellett álltak a falon. A félelem kisebb, ha ketten vagytok.", "A dombtetőn rakott tűz odacsalta a fekete lovasokat. Ha éjjel indulsz, ne gyújts fölöslegesen fényt.", "A fogadó sarkában egy csuklyás idegen ült. Aztán belőle lett a király. Ne ítélj első ránézésre.", "A gyűrű egyszer lecsúszott egy ujjról a folyóban, és kétezer évig hallgatott. A föld is sokáig hallgat. Aztán megszólal.", "Egy halász a születésnapján gyűrűt talált a folyóban. A barátja meghalt érte. A kincs nem mindig áldás.", "A hegy lábánál az egyik vándor feladta, a másik a hátán vitte tovább. Ha kiürül a tank, a vészüzemanyag visz tovább.", "A varázsló azt mondta: a vég nem vég, csak egy másik ösvény. A mag sem a vége.", "Egy könyv utolsó lapjai üresen maradtak, hogy valaki más írja tovább. A naplódat te írod. Indulj.", "Egy tündekirálynő ezer évig várt egy halandóra, és mégis őt választotta. Van, amiért megéri várni. Például a hűlő páncélra."],
 say:null,near:false,
 next(){const n=HG.ASH.length;let i=0;try{i=(+localStorage.getItem('drillup.ash')||0)%n;localStorage.setItem('drillup.ash',String(i+1))}catch(e){i=(HG._i=(HG._i||0)+1)%n}
  return HG.ASH[(i*37+11)%n]},/* 37 és 70 relatív prímek -> az összes mondat sorra kerül, de nem a felírás sorrendjében */
 tick(dt){if(typeof S==='undefined')return;if((W.INTRO&&INTRO.on)||(W.CUT&&CUT.on)||(typeof document!=='undefined'&&document.getElementById&&document.getElementById('mm')))return;const d=Math.abs(S.x-LX),on=S.depth<2;
  if(W.AF){const b=HG.say;if(b){b.a+=dt;if(b.a>b.life)HG.say=null}return}/* v5.72: a megszólalást a próbatétel (ashfight.js) indítja */
  if(on&&d<95&&!HG.near){HG.near=true;const t=HG.next();HG.say={t,a:0,life:Math.max(7,3+t.length*.075)};try{const tr=(W.I18N&&I18N.tr)||(s=>s);if(typeof msg==='function')msg('{i:speech} '+tr('Hamuúr')+': „'+tr(t)+'”')}catch(e){}}
  else if(HG.near&&(!on||d>170))HG.near=false;
  const b=HG.say;if(b){b.a+=dt;if(b.a>b.life)HG.say=null}},
 anc(V){if(!HG.say||!W.HILL||!V.SX){HG.ap=null;return}const K=V.K,X0=HG.sx!=null?HG.sx:LX,px=V.SX(X0),gy=V.Ys-(HILL.E(X0)-(HILL.e0||0))*K;try{HG.ap=V.x.getTransform().transformPoint({x:px,y:gy-(HG.sh!=null?HG.sh:11.6)*K})}catch(e){HG.ap=null}},
 bubble(V){const b=HG.say;if(!b||typeof S==='undefined'||S.depth>=2)return;let ax=V.w*.7,ay=V.h*.25;try{if(HG.ap){const q=V.x.getTransform().inverse().transformPoint(HG.ap);ax=q.x;ay=q.y}}catch(e){}
  const x=V.x,w=V.w,tr=(W.I18N&&I18N.tr)||(s=>s),txt=tr(b.t),f=Math.min(1,b.a/.4,(b.life-b.a)/.6);if(f<=0)return;
  x.save();x.globalAlpha=f;x.font='italic 14px "Zilla Slab",Georgia,serif';const mw=Math.min(340,w*.7),words=txt.split(' '),ln=[];let cur='';for(const wd of words){const tt=cur?cur+' '+wd:wd;if(x.measureText(tt).width>mw-24&&cur){ln.push(cur);cur=wd}else cur=tt}if(cur)ln.push(cur);
  const lh=18;ax=Math.max(190,Math.min(V.w-210,ax));ay=Math.max(ln.length*lh+60,Math.min((V.hv||V.h)*.55,ay));const bw=Math.min(mw,Math.max(...ln.map(l=>x.measureText(l).width))+26),bh=ln.length*lh+34;let bx=ax-bw/2,by=ay-bh-14-(1-f)*8;bx=Math.max(170,Math.min(w-bw-190,bx));if(by<112)by=112;let side=0;if(HG.sx!=null&&ay-bh-16<112){side=1;by=Math.max(112,Math.min((V.hv||V.h)-bh-16,ay-bh*.15));bx=ax+70;if(bx+bw>w-150){bx=ax-70-bw;side=-1}}/* a térdelő Hamuúr feje mellett */
  const g=x.createLinearGradient(0,by,0,by+bh);g.addColorStop(0,'rgba(34,14,10,.92)');g.addColorStop(1,'rgba(14,6,6,.94)');x.fillStyle=g;x.strokeStyle='rgba(255,140,50,.75)';x.lineWidth=1.5;
  x.beginPath();x.roundRect?x.roundRect(bx,by,bw,bh,10):x.rect(bx,by,bw,bh);x.fill();x.stroke();
  if(side){const ex=side>0?bx:bx+bw,ty=Math.max(by+14,Math.min(by+bh-14,ay));x.beginPath();x.moveTo(ex,ty-8);x.lineTo(ex-side*16,ty);x.lineTo(ex,ty+8);x.closePath();x.fill();x.beginPath();x.moveTo(ex,ty-8);x.lineTo(ex-side*16,ty);x.lineTo(ex,ty+8);x.stroke()}else{const tx=Math.max(bx+14,Math.min(bx+bw-14,ax));x.beginPath();x.moveTo(tx-8,by+bh-.5);x.lineTo(tx,by+bh+12);x.lineTo(tx+8,by+bh-.5);x.closePath();x.fill();x.beginPath();x.moveTo(tx-8,by+bh);x.lineTo(tx,by+bh+12);x.lineTo(tx+8,by+bh);x.stroke();}
  x.textAlign='left';x.font='bold 11px "Zilla Slab",Georgia,serif';x.fillStyle='#ff9a4a';x.fillText(tr('HAMUÚR'),bx+13,by+17);x.font='italic 14px "Zilla Slab",Georgia,serif';x.fillStyle='#ffe6c8';
  /* a szöveg már le van fordítva: a vászon-fordító ne nyúljon hozzá újra */
  for(let i=0;i<ln.length;i++)x.fillText(ln[i],bx+13,by+36+i*lh);x.restore()}
};
W.HGFX=HG;
if(W.on){on('frame',dt=>{try{HG.tick(+dt||.016)}catch(e){}})}
if(W.on)on('hud',V=>{try{if(!(W.CIN&&CIN.on))HG.bubble(V)}catch(e){if(W.DBG)DBG.err='hamuúr3: '+(e.message||e)}});
if(W.on)on('world.front',V=>{try{HG.anc(V)}catch(e){if(W.DBG)DBG.err='hamuúr2: '+(e.message||e)}});
if(W.on)on('world.back',V=>{try{HG.lord(V)}catch(e){if(W.DBG)DBG.err='hamuúr: '+(e.message||e)}});
})(typeof window!=='undefined'?window:globalThis);
