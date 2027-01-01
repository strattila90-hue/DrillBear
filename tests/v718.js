'use strict';
/* v7.18: a v7.17-es telefonos összeomlás javítása – a sütött darab-készlet kapacitása a látható darabszámhoz igazodik (natív felbontáson
   eddig a látható darabok egymást ürítették ki), a felszín közelében a járatok is sütött darabból jönnek (C-készlet), a 3000-es
   járatlista eltolása nem üríti a készletet, a rajzmunka-őr naplózott, hiszterézises lépései, a minőség-szabályzó a 200–1000 ms-os képkockákat is látja. */
module.exports=({group,t,eq,near,ok,boot})=>{
const fs=require('fs'),vm=require('vm'),rd=f=>fs.readFileSync(__dirname+'/../'+f,'utf8');

group('Z112) v7.18: sütött darabok kapacitása, C-készlet, járatlista-eltolás, rajzmunka-őr, minőség-szabályzó');
// hívásrögzítő vászon (mint a Z101-ben)
const rcv=()=>{const log=[];let id=0;const mkx=cv=>new Proxy({globalAlpha:1,imageSmoothingEnabled:true,globalCompositeOperation:'source-over'},{get:(o,k)=>k in o?o[k]:k==='canvas'?cv:(...a)=>{log.push([cv.id,k,a]);return undefined},set:(o,k,v)=>{o[k]=v;return true}});
 const mk=()=>{const cv={id:++id,width:0,height:0};const c=mkx(cv);cv.getContext=()=>c;return cv};return{log,mk}};
const wrig=(o={})=>{const g=boot(),sb=g.sb,W=sb.WCH,S=g.T.S,R=rcv();sb.document.createElement=()=>R.mk();const calls=[];
 const rec=nm=>(...a)=>{calls.push([nm,a])};sb.STRA={draw:rec('STRA')};sb.HROCK={draw:rec('HROCK')};sb.HSLAB=Object.assign({},sb.HSLAB,{cut:rec('HSLAB')});sb.ORB=Object.assign({},sb.ORB,{c2d:rec('ORB'),ok:()=>true,set:new Set()});
 sb.HGND=Object.assign({},sb.HGND,{decor:rec('HGND'),ok:()=>true});sb.tunLoop=(...a)=>{calls.push(['TUN',a])};W.off=false;W.flush();W.A.kN=W.B.kN=W.C.kN=0;
 S.tn=o.tn||[[0,0,0,3000,Date.now()]];sb.GPUB=null;const x=R.mk().getContext();const LY=sb.LY||g.T.LY;
 /* fr(ry, dp, w, h): egy képkocka eleje; a kamera középen, a felszín Ys = h/2 − ry·K */
 const fr=(ry,dp,w,h)=>{w=w||375;h=h||700;const ok=W.frame(x,dp||1.15,w,h,w/2,h/2,0,ry,10,h/2-ry*10,LY);W.P.lcc='#abc';return ok};
 return{g,sb,W,S,R,calls,x,fr,LY}};
const D=()=>boot().sb.WCHDATA;

t('natív felbontás (DPR 3,25, 394×853): álló gépnél a látható darabok nem ürítik ki egymást – a sütés leáll, nincs kiürítés (v7.17: ~100 sütés/s)',()=>{
 const r=wrig(),W=r.W,Dd=r.sb.WCHDATA;const run=n=>{for(let i=0;i<n;i++){r.fr(1500,3.25,394,853);W.draw(r.x,W.A);W.draw(r.x,W.B)}};
 run(Dd.STABLE+200);const b0=W.st.built,e0=W.st.evict;run(300);
 eq(W.st.built,b0,'nincs újrasütés álló helyzetben (előtte '+b0+')');eq(W.st.evict,e0,'nincs kiürítés');
 const sc=3.25,Tc=Dd.SZ/sc,nv=(Math.floor((394)/Tc)+2)*(Math.floor(853/Tc)+2);ok(W.A.max>Dd.MAX_A,'a kapacitás nőtt: '+W.A.max);ok(W.A.map.size<=Dd.MEM_CH/2&&W.B.map.size<=Dd.MEM_CH/2,'memória-korlát');
 ok(nv>Dd.MAX_A,'a régi 14-es korlát valóban kevés volt: '+nv);r.R.log.length=0;eq(W.draw(r.x,W.A),true,'a darabokból rajzol')});
t('a régi korláttal (14) ugyanez pörögne: a látható darab sosem kerül ki a saját képkockájában (alloc null-t ad, közvetlen rajz)',()=>{
 const r=wrig(),W=r.W,Dd=r.sb.WCHDATA;W.A.min=W.A.max=2;r.fr(1500,1.15);for(let i=0;i<Dd.STABLE;i++){r.fr(1500,1.15);W.draw(r.x,W.A)}
 /* a min/kapacitás csak a dinamikus számításig él – kézzel kicsire szorítva: a draw maga állítja vissza a látható darabszámra */
 r.fr(1500,1.15);W.draw(r.x,W.A);ok(W.A.max>=4,'a kapacitás a látható darabszámhoz igazodik: '+W.A.max);
 W.n++;const T=W.A;T.max=T.map.size;let used=0;T.map.forEach(v=>{v.u=W.n;used++});ok(used>0);eq(W.alloc(T,999,999),null,'csak használt darab van -> nincs kiürítés')});
t('ha a látható rész a memória-korlátba sem fér (szélsőérték: óriási kijelző), a készlet nem süt (WCH.over), a hívó közvetlenül rajzol',()=>{
 const r=wrig(),W=r.W,Dd=r.sb.WCHDATA;for(let i=0;i<=Dd.STABLE+2;i++){r.fr(1500,4,3000,4000);W.draw(r.x,W.A)}const b0=W.st.built;
 r.fr(1500,4,3000,4000);eq(W.draw(r.x,W.A),false);eq(W.over,true,'over');eq(W.st.built,b0,'nem sütött');eq(W.A.map.size,0)});
t('C-készlet: a felszín közelében csak a járatok sülnek (HSLAB/ORB/HGND nélkül), a felszín fölötti darab nem sül; mélyben a C, fönt az A/B felszabadul',()=>{
 const r=wrig(),W=r.W,Dd=r.sb.WCHDATA;for(let i=0;i<=Dd.STABLE+40;i++){r.fr(1500);W.draw(r.x,W.A);W.draw(r.x,W.B)}ok(W.A.map.size&&W.B.map.size);
 eq(r.fr(10),false,'felszín közelében az A/B nem fut');eq(W.onC,true,'C fut');eq(W.A.map.size+W.B.map.size,0,'A/B felszabadult');
 for(let i=0;i<Dd.STABLE;i++){r.fr(10);eq(W.draw(r.x,W.C),false,'lépték-várakozás')}r.calls.length=0;r.fr(10);eq(W.draw(r.x,W.C),true,'C kész');
 ok(r.calls.length>0&&r.calls.every(c=>c[0]==='TUN'),'csak járat: '+r.calls.map(c=>c[0]).join());
 const Tc=Dd.SZ/W.P.sc;for(const c of r.calls)ok(c[1][2]<=1e-9,'a felszín fölötti sorban (j<0, oy = −j·Tc > 0) nincs darab: oy='+c[1][2]);void Tc;
 let jmin=1e9;W.C.map.forEach((v,k)=>{const j=k-Math.round(k/100003)*100003;if(j<jmin)jmin=j});ok(jmin>=0,'j ≥ 0');
 const n0=W.C.map.size;ok(n0>0);r.fr(1500);eq(W.C.map.size,0,'mélyben a C felszabadul');
 r.fr(-80);eq(W.onC,true);for(let i=0;i<=Dd.STABLE;i++){r.fr(-80);W.draw(r.x,W.C)}eq(W.draw(r.x,W.C),true,'csak ég a képen (Ys = 350+800 > h): nincs mit rajzolni, igaz');eq(W.C.map.size,0,'üres égbolt-darab nem sül')});
t('C-készlet a sorrendben: a tunLoop helyén, átmeneti egyszínű tartalékkal (SCN.fb) csak ha a darab várható; WCH.over esetén a mintás rajz marad',()=>{
 const ix=rd('index.html');ok(/const wchC=!wchB&&!!\(window\.WCH&&WCH\.onC\)&&WCH\.draw\(x,WCH\.C\),tnD=!wchB&&!wchC;/.test(ix));
 ok(/if\(tnD\)\{if\(window\.SCN\)SCN\.fb=\(wchOn\?WCH\.rdy\(WCH\.B\):!!\(window\.WCH&&WCH\.onC\)&&WCH\.rdy\(WCH\.C\)\)&&!WCH\.over\?1:0;/.test(ix));ok(/if\(tnD\)\{TNLT=0;if\(window\.SCN\)SCN\.fb=0\}if\(tnD\)x\.restore\(\);/.test(ix));
 ok(/if\(window\.WCH&&!\(gwOn&&wchP\)\)\{WCH\.on=WCH\.onC=WCH\.over=false\}/.test(ix),'a C-jelző képkockánként nullázódik');ok(/if\(wchOn\|\|\(window\.WCH&&WCH\.onC\)\)WCH\.P\.lcc=lcc;/.test(ix));
 const g=boot();g.T.S.depth=10;g.T.S.tn=[[0,0,0,60,1]];for(let i=0;i<5;i++)g.T.drawF(1000+i*16);eq(g.sb.SCN.fb,0,'a tartalék-jelző a rajz után nullázódik')});
t('az egyszínű tartalék csak átmeneti: kamera-nagyítás közben (változó lépték) a készlet nem „kész-közeli” (WCH.rdy hamis → mintás élő rajz); beállt léptéknél igaz, és a darab elkészül',()=>{
 const r=wrig(),W=r.W,Dd=r.sb.WCHDATA;for(let i=0;i<30;i++){r.fr(1500,1.15+i*.01);W.draw(r.x,W.B);eq(W.rdy(W.B),false,'mozgó lépték: '+i)}
 for(let i=0;i<Dd.STABLE;i++){r.fr(1500,2);W.draw(r.x,W.B)}eq(W.rdy(W.B),true,'beállt lépték');let ok2=false;for(let i=0;i<40&&!ok2;i++){r.fr(1500,2);ok2=W.draw(r.x,W.B)}eq(ok2,true,'a darabokból rajzol (a mintás kép visszajön)');
 r.fr(10,2);W.draw(r.x,W.C);eq(W.rdy(W.C),false,'C: első képkocka');for(let i=0;i<Dd.STABLE;i++){r.fr(10,2);W.draw(r.x,W.C)}eq(W.rdy(W.C),true)});
t('járatfal-minta: tartalékban egyszínű, a darab elkészülte után (fb = 0) a minta visszajön; az őr kapcsolója (cut) is egyszínűre vált',()=>{
 const g=boot(),sb=g.sb,N=sb.SCN;const cv={width:0,height:0,getContext:()=>({drawImage(){},fillRect(){},set globalAlpha(v){},set fillStyle(v){}})};sb.document.createElement=()=>cv;
 N.I.tun={ok:true,width:512,height:512};N.pat=null;let fills=0;const x={createPattern:()=>({}),save(){},restore(){},translate(){},scale(){},fill(){fills++},set fillStyle(v){}};
 eq(N.tun(x),true,'minta');eq(fills,1);N.fb=1;const f0=N.st.fb;eq(N.tun(x),false,'tartalék: egyszínű');eq(N.st.fb,f0+1);N.fb=0;eq(N.tun(x),true,'a minta visszajön');
 N.cut=1;eq(N.tun(x),false,'őr: visszavéve');N.cut=0;eq(N.tun(x),true)});
t('3000-es járatlista (push + shift): nincs teljes kiürítés 2 mp-enként, a lekerült szakasz darabja célzottan ürül, az öregedési lépcsők nem csúsznak el',()=>{
 const tn=[];for(let i=0;i<3000;i++)tn.push([0,i*.5,0,i*.5+.5,1]);tn[0]=[0,1500,-20,1500,1];/* a legrégebbi szakasz a látható mélységben */
 const r=wrig({tn}),W=r.W,Dd=r.sb.WCHDATA;let t0=0;r.sb.performance={now:()=>t0};const run=n=>{for(let i=0;i<n;i++){t0+=16;r.fr(1500);W.draw(r.x,W.A);W.draw(r.x,W.B)}};
 run(Dd.STABLE+60);t0+=Dd.SCAN_MS+1;run(2);const nB=W.B.map.size,f0=W.st.flush,s0=W.st.shift,i0=W.st.inv;ok(nB>=2,'B: '+nB);
 const S=r.S;S.tn.push([0,1500.5,0,1501,1]);S.tn.shift();run(1);ok(W.st.shift===s0+1,'eltolás észlelve');ok(W.st.inv>i0,'a lekerült (és az új) szakasz célzottan ürít');
 for(let k=0;k<5;k++){const L=S.tn[S.tn.length-1];S.tn.push([0,L[3],0,L[3]+.5,1]);S.tn.shift();t0+=Dd.SCAN_MS+1;run(3)}
 eq(W.st.flush,f0,'nincs teljes kiürítés (a régi kód itt 2 mp-enként a B-t ürítette)');ok(W.B.map.size>0);
 const R=W.TR;eq(R.n,S.tn.length);ok(R.n0<=S.tn.length)});
t('eltolás többel, mint amennyit követ (SHIFT_N): a járatkészletek kiürülnek, nincs elavult kép',()=>{
 const tn=[];for(let i=0;i<100;i++)tn.push([0,i,0,i+1,1]);const r=wrig({tn}),W=r.W,Dd=r.sb.WCHDATA;for(let i=0;i<Dd.STABLE+30;i++){r.fr(50);W.draw(r.x,W.A);W.draw(r.x,W.B)}
 const S=r.S;for(let i=0;i<Dd.SHIFT_N+2;i++){S.tn.push([5,i,5,i+1,1]);S.tn.shift()}const f0=W.st.flush;r.fr(50);ok(W.st.flush>f0,'kiürítve');eq(W.B.map.size,0)});

/* ---- rajzmunka-őr (js/fxguard.js) ---- */
const fxw=(hz)=>{const g=boot(),sb=g.sb,F=sb.FXG,S=g.T.S;S.set.fps=0;sb.DLOG.P.hz=hz||120;F.reset();sb.DLOG.clear();return{g,sb,F,S}};
/* képkocka-modell: alap + felgyűlt rajzmunka; a járatfal-minta visszavétele (SCN.cut) a rajzmunkát 'gain' ms-mal csökkenti */
const wf=(sb,F,base,wait,gain,n)=>{let fm=0;for(let i=0;i<n;i++){const w=Math.max(0,wait-(sb.SCN.cut?gain:0));F.wait(w);fm=base+w;F.end(fm)}return fm};
t('tartós felgyűlt rajzmunka (120 Hz, 60 ms): a járatfal-minta visszavéve és megtartva – naplózva HU/EN; a képkockaidő a lépés után javul',()=>{
 const {sb,F}=fxw(120);let fm=wf(sb,F,6,60,55,1);fm=wf(sb,F,6,60,55,1500);ok(fm<15,'utána: '+fm);eq(F.won[0],1,'minta visszavéve');eq(sb.SCN.cut,1);eq(F.won[1],0,'a törmelékhez nem kellett nyúlni');
 const x=sb.DLOG.text(false),e=sb.DLOG.text(true);ok(/Rajzmunka-őr: járatfal-minta visszavéve/.test(x),x.slice(-500));ok(/járatfal-minta megtartva/.test(x));ok(/megtartva[^(\n]*\(képkocka a próba előtt [\d.]+ ms, alatta [\d.]+ ms\)/.test(x),'a próba sora a két képkockaidőt írja, nem a határt');ok(/\(frame time before the trial [\d.]+ ms, during it [\d.]+ ms\)/.test(e));
 ok(/Raster guard: .*tunnel wall texture reduced/.test(e));ok(/tunnel texture kept, frame time improved/.test(e))});
t('ha nem segít (a rajzmunka marad): visszaállítja és megjelöli, a következő lépést próbálja, végül nem nyúl többhöz – minden lépés naplózva',()=>{
 const {sb,F}=fxw(120);wf(sb,F,6,60,0,4000);eq(F.won[0],0);eq(F.wbad[0],1);eq(F.won[1],0);eq(F.wbad[1],1);eq(sb.SCN.cut,0,'a minta visszaállt');
 const x=sb.DLOG.text(false);ok(/járatfal-minta visszaállítva, nem ez volt az ok/.test(x));ok(/járattörmelék visszaállítva, nem ez volt az ok/.test(x));
 const n=(x.match(/Rajzmunka-őr:/g)||[]).length;wf(sb,F,6,60,0,4000);eq((sb.DLOG.text(false).match(/Rajzmunka-őr:/g)||[]).length,n,'nincs újabb lépés')});
t('hiszterézis: a megtartott lépés legalább W_HOLD_MS-ig marad, csak tartósan alacsony rajzmunkánál áll vissza; ismételt terhelésnél egyre később lép (nincs ki-be kapcsolgatás)',()=>{
 const {sb,F}=fxw(120),Dd=sb.FXGDATA,per=1000/120;wf(sb,F,6,60,58,1500);eq(F.won[0],1);
 /* a terhelés elmúlik: a tartás alatt nem áll vissza */
 const holdN=Math.floor((Dd.W_HOLD_MS-Dd.SETTLE_MS)/8)-50;wf(sb,F,8,0,0,holdN);eq(F.won[0],1,'a tartás alatt marad');
 wf(sb,F,8,0,0,Math.ceil((Dd.W_RESTORE_MS+Dd.W_HOLD_MS)/8)+50);eq(F.won[0],0,'tartósan alacsony: visszaállt');eq(F.wK,2,'a következő lépés később jön');ok(/tartósan alacsony/.test(sb.DLOG.text(false)));
 /* váltakozó terhelés 10 percen át: a lépések száma korlátos */
 let steps=0,prev=F.won[0];for(let k=0;k<40;k++){wf(sb,F,6,(k%2)?60:0,58,1800);if(F.won[0]!==prev){steps++;prev=F.won[0]}}ok(steps<=12,'váltások: '+steps);void per});
t('az őr nem lép, ha a felgyűlt rajzmunka a határon belül van, vagy nem mérték (makett-homály ki); a Nyugodt kép és a játékállapot érintetlen; reset() visszaállít',()=>{
 const {g,sb,F}=fxw(60);wf(sb,F,8,3,0,3000);eq(F.won[0]+F.won[1],0,'határon belül');
 for(let i=0;i<3000;i++)F.end(80);eq(F.won[0]+F.won[1],0,'mérés nélkül nem lép');
 const S=g.T.S,c0=S.cash,d0=S.depth;wf(sb,F,6,60,55,1500);eq(F.won[0],1);eq(sb.CALM,undefined,'nincs Nyugodt kép');eq(S.cash,c0);eq(S.depth,d0);
 ok(F.any());F.reset();eq(F.won[0],0);eq(sb.SCN.cut,0);ok(/visszaállítva a játékos kérésére/.test(sb.DLOG.text(false)))});
t('a közvetlen járattörmelék lépése csak az élő rajzot érinti (TNLT), a sütött darabot nem; noGC: az őr útvonalán nincs foglalás',()=>{
 const ix=rd('index.html');ok(/if\(!TNLT&&rg\(gi,kk\+8\)>\.5\)/.test(ix)&&/if\(!TNLT&&rg\(gi,kk\+8\)>\.55\)/.test(ix));ok(/TNLT=window\.FXG&&FXG\.deb&&FXG\.deb\(\)\?1:0;/.test(ix));
 const s=rd('js/fxguard.js'),m=s.match(/ b\(\)\{[\s\S]*?\n reset\(\)/);ok(m);const body=m[0].replace(/'[^']*'/g,"''");ok(!/new |=\s*\[|\(\)=>|=>|function\s*\(/.test(body),'foglalás az őr útvonalán');
 const g=boot();ok(g.sb.DLOG.C.RG>0)});

/* ---- minőség-szabályzó ---- */
t('a minőség-szabályzó a 200–1000 ms-os képkockákat is megkapja (eddig < 200 ms): 5 fps-es összeomlásnál natívról visszalép',()=>{
 const ix=rd('index.html');ok(/if\(gts&&ts-gts<1000&&window\.Gov&&!hf0\)Gov\.tick\(ts-gts\);/.test(ix));
 const g=boot(),G=g.sb.Gov;g.T.S.set.fps=null;G.setNat(false);G.setMode('a');G.rs=0;G.lr=0;G.cool=0;for(let i=0;i<40;i++)G.frame(210);ok(G.rs>=1,'visszalépett: rs='+G.rs);
 const G2=boot().sb.Gov;G2.setNat(false);G2.setMode('a');G2.rs=0;for(let i=0;i<40;i++)G2.frame(1200);eq(G2.rs,0,'az 1 s feletti szünet nem számít')});
t('gép-rajz (OUTL, 20,7 ms-os kiugrás): a képen kívüli gépnél nincs teljes méretű körvonal-másolat; kilógó gépnél a téglalap a vászonra vágva; a képen belül és bólintás közben változatlan',()=>{
 const g=boot(),sb=g.sb,R=rcv();sb.document.createElement=()=>R.mk();sb.GMACH=Object.assign({},sb.GMACH,{want:()=>true,render:()=>true,on:false,cur:0});
 g.T.S.depth=48;const cv=R.mk();cv.width=600;cv.height=1100;const x=cv.getContext();let al=0;sb.SUSPB=Object.assign({},sb.SUSPB,{alpha:()=>al});
 const run=(e,f)=>{x.getTransform=()=>({a:20,b:0,c:0,d:20,e,f});R.log.length=0;const n0=sb.OUTLV();sb.OUTL(x,()=>{});const bl=R.log.filter(l=>l[0]===cv.id&&l[1]==='drawImage');ok(bl.length>=5,'körvonal + test: '+bl.length);const L=bl[bl.length-1][2];return{dn:sb.OUTLV()-n0,n:bl.length,bx:L[5],by:L[6],bw:L[3],bh:L[4]}};
 const a=run(300,500);eq(a.dn,0,'a képen belül nincs vágás');ok(a.bx>0&&a.bx+a.bw<600&&a.bw>340,'teljes gép: '+JSON.stringify(a));
 const o=run(300,3000);eq(o.dn,1,'a képen kívül');eq(o.n,a.n,'ugyanannyi hívás (a gép állapota fut)');ok(o.bw*o.bh<=64&&o.bx+o.bw+4<0,'apró, láthatatlan téglalap: '+JSON.stringify(o));
 const p=run(650,500);eq(p.dn,1,'kilóg jobbra');ok(p.bx===a.bx+350&&p.bx+p.bw<=600+6&&p.bw<a.bw,'a vászonra vágva, a bal széle a helyén: '+JSON.stringify(p));eq(p.bh,a.bh);
 al=.05;const q=run(650,500);eq(q.dn,0,'bólintás közben nem vág (a forgatás beforgathatja a kilógó részt)');eq(q.bw,a.bw)});
t('gép-rajz: a vágás a Pixi-úton van, bólintásnál kikapcsol, a körvonal-vászon a képen kívüli gépnél nem zsugorodik',()=>{
 const ix=require('fs').readFileSync(require('path').join(__dirname,'..','index.html'),'utf8');
 ok(/let olOff=false;if\(PXA&&x\.canvas&&!\(window\.SUSPB&&SUSPB\.alpha&&SUSPB\.alpha\(\)\)\)\{const mg=Math\.ceil\(T\)\+2/.test(ix));ok(/OLW=!olOff&&olC\.width>bm\*2\+64\?OLW\+1:0;if\(olC\.width<bw\|\|olC\.height<bh\|\|OLW>OLH\)/.test(ix));/* v8.66: a zsugorodás késleltetett, de a képen kívüli gépnél továbbra sem indul */ok(/let OLV=0;function OUTLV\(\)\{return OLV\}/.test(ix))});
t('járatfal-párkányok (HTEX.wall) a világhoz rögzítve: eltolt origónál (kamera vagy sütött darab) ugyanazok a párkányok, eltolva – a darab és az élő rajz egyezik, mozgáskor nem sorsolódnak újra',()=>{
 const g=boot(),sb=g.sb,X=sb.HTEX;ok(X&&X.wall&&X.o);const R=rcv();const run=(ox,oy)=>{const c=R.mk().getContext();R.log.length=0;X.o(ox,oy);const A=[],B=[];
  for(let gi=0;gi<=40;gi++){const y=gi*5+oy,t=-3+6*((gi*.618)%1),u=3-6*((gi*.414)%1);A.push([ox+100-22+t,y]);B.push([ox+100+22+u,y])}X.wall(c,A,B,'#abc',A.length);
  return R.log.filter(l=>l[1]==='fillRect').map(l=>[+(l[2][0]-ox).toFixed(6),+(l[2][1]-oy).toFixed(6),+l[2][2].toFixed(6)])};
 const a=run(0,0),b=run(-337.25,-1024.5),c=run(812.5,-6.75);ok(a.length>2,'van párkány: '+a.length);eq(JSON.stringify(b),JSON.stringify(a),'eltolt origó');eq(JSON.stringify(c),JSON.stringify(a));
 const ix=require('fs').readFileSync(require('path').join(__dirname,'..','index.html'),'utf8');ok(/function tunLoop\(x,ox,oy,K,w,h,lcc,gl,lamp,wbx\)\{if\(window\.SCN\)SCN\.o\(ox,oy\);if\(window\.HTEX&&HTEX\.o\)HTEX\.o\(ox,oy\);/.test(ix),'a tunLoop beállítja az origót')});
t('listák: a kapacitás és a C-készlet állandói fagyasztva',()=>{
 /* v7.19: a változatszámot a hd612 / v719 ellenőrzi */const Dd=D();ok(Object.isFrozen(Dd));ok(Dd.MEM_CH>=48&&Dd.MAX_C>0&&Dd.POOL_MAX>=0&&Dd.SHIFT_N>0);
 const F=boot().sb.FXGDATA;ok(Object.isFrozen(F.W_STEPS)&&F.W_LOW<1&&F.W_HOLD_MS>F.SETTLE_MS&&F.W_RESTORE_MS>0&&F.W_BACK_MAX>=2)});
};
