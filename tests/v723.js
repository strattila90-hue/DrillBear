'use strict';
/* v7.23 (kapuőri jóváhagyás, Straszi döntése, egy körben):
   F1 – js/cv2d.js: a hiányzó willReadFrequently helyére false minden 2D-vásznon (a Chrome dokumentumszintű gyorsítás-tiltása ellen);
   F2 – a visszaolvasott vásznak (hd2dground kő, realism csempe, cine szemcse) kifejezett true;
   F3 – napló: „Chrome dokumentumszintű gyorsítás-tiltás észlelve”;
   (a) – lefelé indított gép bekapcsolt zuhanófékkel: nem rögzít, épen leteszi, az akna alján tovább fúr; a fékasszisztens a felhevült
         fékkel számol (2026-12-20: gépvesztés 1383 m-en, 44,6 m/s);
   HAZA a pálya szélénél jó felszereléssel is (nincs H <-> idle villogás). */
module.exports=({group,t,eq,ok,boot})=>{
const fs=require('fs'),vm=require('vm'),rd=f=>fs.readFileSync(__dirname+'/../'+f,'utf8');
const loadCV=()=>{const calls=[];const P={getContext(tp,o){calls.push([tp,o]);return{tp,o}}};const O={getContext(tp,o){calls.push(['off',tp,o]);return{}}};
 const w={HTMLCanvasElement:{prototype:P},OffscreenCanvas:{prototype:O},Object};w.window=w;vm.createContext(w);vm.runInContext(rd('js/cv2d.js'),w);return{w,P,O,calls}};
group('Z125) v7.23 F1–F3: kifejezett willReadFrequently a 2D-vásznakon, visszaolvasott vásznak true, napló a gyorsítás-tiltásról');

t('F1: a hiányzó willReadFrequently helyére false; a kifejezett true / false marad; WebGL nem változik; nincs új objektum',()=>{
 const{w,P,calls}=loadCV(),C=w.CV2D;ok(C.on);const cv={};
 P.getContext.call(cv,'2d');eq(calls[0][1],C.DEF,'beállítás nélkül: a közös objektum');eq(calls[0][1].willReadFrequently,false);ok(Object.isFrozen(C.DEF));
 const a={alpha:false};P.getContext.call(cv,'2d',a);ok(calls[1][1]===a,'ugyanaz az objektum (nincs foglalás)');eq(a.willReadFrequently,false);eq(a.alpha,false);
 P.getContext.call(cv,'2d',{willReadFrequently:true});eq(calls[2][1].willReadFrequently,true,'kifejezett true marad');
 P.getContext.call(cv,'2d',{willReadFrequently:false});eq(calls[3][1].willReadFrequently,false);
 const gl={antialias:true};P.getContext.call(cv,'webgl2',gl);ok(!('willReadFrequently' in gl),'WebGL2');P.getContext.call(cv,'webgl');eq(calls[5][1],undefined,'WebGL beállítás nélkül');
 const fz=Object.freeze({alpha:false});P.getContext.call(cv,'2d',fz);ok(calls[6][1]===fz&&!('willReadFrequently' in fz),'fagyasztott objektum: változatlanul megy tovább');
 C.raw(cv);eq(calls[7][1],undefined,'CV2D.raw: az eredeti, beállítás nélkül');
 const f=P.getContext;C.wrap(P);ok(P.getContext===f,'kétszeri burkolás nem halmozódik')});

t('F1: OffscreenCanvas 2D is; a burkoló nélküli környezetben (Node) nem dob; az index.html-ben elsőként, az sw.js listájában is',()=>{
 const{w,O,calls}=loadCV();O.getContext.call({},'2d');eq(calls[0][2],w.CV2D.DEF);
 const e={Object};e.window=e;vm.createContext(e);vm.runInContext(rd('js/cv2d.js'),e);ok(e.CV2D&&!e.CV2D.on&&e.CV2D.raw===null);
 const h=rd('index.html'),i=h.indexOf('<script src="js/cv2d.js"></script>'),j=h.indexOf('<script src="');ok(i>0&&i===j,'az első külső szkript');
 ok(/'js\/cv2d\.js'/.test(rd('sw.js')))});

t('F2: a visszaolvasott vásznak kifejezett willReadFrequently:true beállítással készülnek',()=>{
 ok(/function boulder\(seed,P\)\{const w=18,h=13,c=mk\(w,h\),g=c\.getContext\('2d',\{willReadFrequently:true\}\)/.test(rd('js/hd2dground.js')),'hd2dground kő');
 ok(/const N=160,c=document\.createElement\('canvas'\);c\.width=c\.height=N;const g=c\.getContext&&c\.getContext\('2d',\{willReadFrequently:true\}\)/.test(rd('js/realism.js')),'realism csempe');
 ok(/grain\(\)\{if\(CIN\.gr\)return CIN\.gr;const c=document\.createElement\('canvas'\);c\.width=c\.height=96;const g=c\.getContext\('2d',\{willReadFrequently:true\}\)/.test(rd('js/cine.js')),'cine szemcse');
 const n=(rd('js/realism.js')+rd('js/hd2dground.js')+rd('js/cine.js')).match(/getImageData/g).length;eq(n,2,'nincs új visszaolvasás')});

t('F3: ha az alap (beállítás nélküli) próbavászon lassú, a willReadFrequently:false gyors → „gyorsítás-tiltás észlelve” sor, HU/EN; gyors alapnál nincs',()=>{
 const g=boot(),sb=g.sb,DL=sb.DLOG;let T=1000;sb.performance={now:()=>T};const slow={v:0};
 const mkx=()=>new Proxy({},{get:(o,k)=>k==='drawImage'?()=>{T+=slow.v}:k==='createLinearGradient'?()=>({addColorStop(){}}):()=>{},set:()=>true});
 sb.CV2D={on:true,raw:()=>mkx()};const ce=sb.document.createElement;sb.document.createElement=()=>({width:0,height:0,getContext:()=>new Proxy({},{get:(o,k)=>k==='createLinearGradient'?()=>({addColorStop(){}}):()=>{},set:()=>true})});
 try{DL.cvpRun('base');ok(DL.Q.base);ok(!/gyorsítás-tiltás észlelve/.test(DL.text(false)),'alap: nincs');
  slow.v=.3;const r=DL.cvpRun('rg');ok(r&&r.d2>=3&&r.dw<=.1,JSON.stringify(r));const h=DL.text(false);
  ok(/Chrome dokumentumszintű gyorsítás-tiltás észlelve: beállítás nélküli vásznon 2D rajz [\d.]+ ms, willReadFrequently:false vásznon 0 ms – a játék vásznai \(js\/cv2d\.js\) gyorsítva maradnak/.test(h),h.slice(-500));
  ok(/Chrome document-wide acceleration switch-off detected/.test(DL.text(true)));
  sb.CV2D={on:false,raw:()=>mkx()};DL.cvpRun('rg');ok(/a js\/cv2d\.js burkoló NEM fut/.test(DL.text(false)),'burkoló nélkül figyelmeztet');
  slow.v=0;const n=(DL.text(false).match(/gyorsítás-tiltás észlelve/g)||[]).length;DL.cvpRun('rg');eq((DL.text(false).match(/gyorsítás-tiltás észlelve/g)||[]).length,n,'gyors alapnál nincs új sor')}
 finally{sb.document.createElement=ce}});

group('Z126) v7.23 (a): lefelé indított gép bekapcsolt zuhanófékkel – nem rögzít, épen leteszi, az akna alján tovább fúr; a fékasszisztens a felhevült fékkel számol');
const VT=[5,7,8.5,10,14,20,28,40,60,90];
const shaft=(o)=>{const g=boot({seed:7}),S=g.T.S,sb=g.sb,N=sb.NET;S.fuel=1e6;g.engineOn();S.x=400;S.depth=o.d0;S.st='idle';S.mode='';S.u.h=o.h;S.set.abk=o.abk?1:0;
 S.tr=[['R',400],['D',o.d0]];S.tn=[[400,0,400,o.d0,1],[400,o.d0,400,o.bot,1],[400,o.bot,460,o.bot,1]];N.dirty=1;if(o.brk)sb.BK.set(true);
 const r={g,S,sb,N,grip:0,vmax:0,land:-1,lv:-1,after:-1,eta:null};if(o.go!==false)g.T.go('D');
 for(let i=0;i<o.n;i++){g.frames(1);if(S.bkh)r.grip=1;if(N.falling){r.vmax=Math.max(r.vmax,N.vz);if(!r.eta&&i>3)r.eta=N.eta()}else if(i>3&&r.land<0){r.land=S.depth;r.lv=N.lv;r.after=i}if(r.after>=0&&i>r.after+90)break}
 return r};

const r0msg=()=>/Lefelé az aknában: a zuhanófék lassít, és épen leteszi a gépet az akna aljára – ott tovább fúr\./.test(rd('js/tunnels.js'))&&/"\{i:brake\} Lefelé az aknában: a zuhanófék lassít[^"]*":"\{i:brake\} Going down the shaft/.test(rd('js/i18n_en2.js'));
t('bekapcsolt fék, lefelé: nem rögzít, épen földet ér, utána tovább fúr lefelé (gyenge és erős páncéllal)',()=>{
 for(const h of[0,5]){const r=shaft({d0:5,bot:160,h,brk:1,n:1500});eq(r.grip,0,'páncél '+h+': nem rögzül');ok(r.land>=159,'páncél '+h+': a fenékig ér: '+r.land);
  ok(r.lv>=0&&r.lv<.6*VT[h],'páncél '+h+': sérülésmentes landolás '+r.lv.toFixed(2)+' < '+(.6*VT[h]));eq(r.S.hp,100);eq(r.S.st,'D','tovább fúr');ok(r.S.depth>r.land+.02,'mélyebbre: '+r.S.depth.toFixed(2));
  ok(r.vmax<=21,'utazósebesség legfeljebb VDN: '+r.vmax.toFixed(1));ok(r.eta&&r.eta.auto&&r.eta.dn,'a fékszámláló szabályozott leszállást mutat')}
 ok(r0msg(),'HU üzenet és EN fordítás')});

t('ha nem lefelé indult a zuhanás (pl. álló gép, felfelé csúszás), a bekapcsolt fék továbbra is megállítja és rögzíti a gépet',()=>{
 const r=shaft({d0:5,bot:160,h:5,brk:1,n:1,go:false});const{g,S,N}=r;S.st='idle';N.begin();for(let i=0;i<200&&N.falling;i++)g.frames(1);
 eq(N.falling,false);eq(S.bkh,1,'rögzült');eq(S.st,'idle');ok(S.depth<10,'azonnal megállt: '+S.depth.toFixed(2))});

t('fékasszisztens, kikapcsolt fék, hosszú akna (51 → 1383 m, mint a 2026-12-20-i gépvesztésnél): épen földet ér, a fék felhevül, mégsem késik',()=>{
 const r=shaft({d0:51,bot:1383,h:5,abk:1,brk:0,n:3600});ok(r.land>=1382,'a fenékig: '+r.land);ok(r.lv<.6*VT[5],'landolás '+r.lv.toFixed(1)+' m/s');eq(r.S.hp,100);
 ok(r.N.bkT>=0&&Number.isFinite(r.N.bkT));ok(/EMIN=\.4/.test(rd('js/tunnels.js'))&&/need>\.3\*Math\.max\(1,AB\*EMIN-G\)/.test(rd('js/tunnels.js')),'a beavatkozás a legrosszabb fékkel')});

group('Z127) v7.23: HAZA a pálya szélénél jó felszereléssel is – a szélen túlra vezető felszíni út egyenesítése');
const edgeRig=(x,tr,gear,d)=>{const g=boot(),S=g.T.S,V=g.sb.VOL;S.x=x;S.depth=d||0;S.st='idle';S.mode='';S.tr=tr;S.fuel=1e5;V.gearOk=()=>!!gear;V.msgT=0;g.toasts.length=0;return{g,S,V}};

t('VOL.edgeH: a szélen (1150 m) túlra vezető felszíni szakaszok egy egyenes szakasszá vonódnak; a függőleges előtti rész marad; különben nincs változás',()=>{
 let r=edgeRig(1150,[['R',1200],['L',50]]);ok(r.V.edgeH());eq(JSON.stringify(r.S.tr),'[["R",1150]]');
 r=edgeRig(1150,[['R',900],['D',30],['R',400],['L',150]]);ok(r.V.edgeH());eq(JSON.stringify(r.S.tr),'[["R",900],["D",30],["R",250]]');
 r=edgeRig(-1150,[['L',1180],['R',30]]);ok(r.V.edgeH());eq(JSON.stringify(r.S.tr),'[["L",1150]]','bal szél');
 r=edgeRig(1100,[['R',1000],['R',100]]);ok(!r.V.edgeH());eq(r.S.tr.length,2,'a szélen belül');
 r=edgeRig(1150,[['R',1200],['L',50]],false,30);ok(!r.V.edgeH(),'mélyben nem');r=edgeRig(1150,[]);ok(!r.V.edgeH());r=edgeRig(NaN,[['R',1200],['L',50]]);ok(!r.V.edgeH(),'hibás x')});

t('jó felszereléssel x 1150-ről [R 1200, L 50] nyommal: a HAZA elindul a bázis felé, nincs pálya-széle megállás',()=>{
 const{g,S}=edgeRig(1150,[['R',1200],['L',50]],true);g.engineOn();g.frames(2);g.toasts.length=0;g.T.go('H');eq(S.st,'H');g.frames(200);
 eq(S.st,'H','nem állt meg');ok(S.x<1050,'a bázis felé: '+S.x.toFixed(2));ok(!g.toasts.some(x=>/pálya széle/.test(x)),'nincs pálya-széle üzenet');
 ok(/if\(s=='H'&&window\.VOL&&VOL\.edgeH\)VOL\.edgeH\(\);.{0,120}if\(s=='H'&&window\.VOL&&VOL\.blockH&&VOL\.blockH\(\)\)/.test(rd('index.html')),'go(): az egyenesítés a vulkán-ellenőrzés előtt')});
};
