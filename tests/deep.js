'use strict';
/* Mélységi rendszerek tesztjei (1–5. rész): kőzetmechanika, vágóél, hajtáslánc/veszélyek, anomáliák/napló, HUD, hang.
   A tests/run.js hívja ugyanazokkal a segédekkel (group/t/eq/near/ok/boot), így a párhuzamos futtató (par.js) is szétosztja. */
module.exports=function({group,t,eq,near,ok,boot}){
const fs=require('fs'),path=require('path'),ROOT=path.join(__dirname,'..');
const UP={d:2,h:3,f:3,t:2,c:2,g:2}; // v5.88: régi i. szint = új i+UP[k]
// fúrásra kész játék a megadott mélységben (járat és visszaút is van)
const deepG=(d,o={})=>{const g=boot(o),S=g.T.S;g.engineOn();S.depth=d;S.x=0;S.tr=[['D',d]];S.tn=[[0,0,0,d]];S.fuel=1e9;S.u.t=UP.t+6;S.u.d=UP.d+6;S.u.h=UP.h+5;S.u.f=UP.f+(o.f==null?5:o.f);S.hf=S.u.f;S.hw=0;return g};
const env=(o)=>Object.assign({d:1000,li:3,ucs:250,r:.5,ld:.5,rpm:1,drill:false,moving:false,move:0,base:false,hw:0,tier:2,wi:0},o);

group('GM1) Mélységprofil: sávok, Kola SG-3, hőmérséklet és nyomás');
t('referenciapontok: 0 / 500 / 12 262 / 15 000 / 35 000 / 410 000 / 660 000 / 2 890 000 / 5 150 000 / 6 371 000 m',()=>{const G=boot().sb.GM;
 const R=[[0,15,.1],[500,25,15],[12262,180,331],[15e3,200,400],[35e3,650,1e3],[410e3,1400,14e3],[660e3,1700,24e3],[2890e3,3700,136e3],[5150e3,5200,329e3],[6371e3,6000,364e3]];
 for(const[d,T,P]of R){near(G.tempC(d),T,1e-9,d+' m hő');near(G.pressMPa(d),P,1e-9,d+' m nyomás')}
 near(G.pressMPa(12262)/12262,.027,.0005,'~0,027 MPa/m a kéregben')});
t('a sávok tartományai a megadott hő- és nyomásértékeken belül, folyamatosan és monoton nőve',()=>{const G=boot().sb.GM;
 const RG=[[15,25,.1,15],[25,200,15,400],[200,650,400,1e3],[650,1400,1e3,14e3],[1400,1700,14e3,24e3],[1700,3700,24e3,136e3],[3700,5200,136e3,329e3],[5200,6000,329e3,364e3]];
 eq(G.BANDS.length,8);let pT=-1,pP=-1;
 G.BANDS.forEach((b,i)=>{for(let k=0;k<=20;k++){const d=b.d0+(b.d1-b.d0)*k/20,T=G.tempC(d),P=G.pressMPa(d);ok(T>=RG[i][0]-1e-9&&T<=RG[i][1]+1e-9,b.id+' T '+T);ok(P>=RG[i][2]-1e-9&&P<=RG[i][3]+1e-9,b.id+' P '+P);ok(T>=pT&&P>=pP,'monoton '+d);pT=T;pP=P}
  const e=1e-3;ok(Math.abs(G.tempC(b.d1-e)-G.tempC(b.d1+e))<.01,'nincs ugrás a határon')});
 eq(G.tempC(-50),15);eq(G.tempC(9e9),6000);eq(G.pressMPa(NaN),.1)});
t('sáv-azonosítás és mérföldkövek (a 12 262 m-es Kola-pont külön)',()=>{const G=boot().sb.GM;
 eq([0,499,500,14999,15e3,35e3,409e3,410e3,660e3,2890e3,5150e3,6371e3].map(d=>G.band(d).id),['b0','b0','b1','b1','b2','b3','b3','b4','b5','b6','b7','b7']);
 ok(!G.miles(12261).some(m=>m.id==='kola'));ok(G.miles(12262).some(m=>m.id==='kola'));eq(G.miles(6371e3).length,G.MILES.length);eq(G.miles(0).length,0)});
t('fúrás közben a mérföldkő egyszer kerül a naplóba és a mentésbe (S.gm.ms)',()=>{const g=deepG(12250),S=g.T.S,G=g.sb.GM;G.live(.1);ok(!S.gm.ms.kola);S.depth=12270;G.live(.1);ok(S.gm.ms.kola>0);const n=S.log.filter(m=>/Kola SG-3/.test(m)).length;eq(n,1);G.live(.1);eq(S.log.filter(m=>/Kola SG-3/.test(m)).length,1);
 g.T.save();const g2=boot({store:g.store});ok(g2.T.S.gm.ms.kola>0,'betöltés után is megvan')});

group('GM2) Kőzetütés és falösszenyomódás');
t('rockBurstRisk: rideg gránitban, nagy mélységben, nagy terhelésnél ≥ 0,75; álló gépnél 0,5 alatt marad',()=>{const G=boot().sb.GM;
 ok(G.rbTarget(env({d:12e3,li:3,ucs:250,drill:true,ld:1}))>=.75);ok(G.rbTarget(env({d:12e3,li:3,ucs:250,drill:false}))<.5);ok(G.rbTarget(env({d:300,li:1,ucs:5,drill:true,ld:1}))<.15,'puha üledék');
 ok(G.rbTarget(env({d:2e5,li:5,ucs:600,drill:true,ld:1}))<G.rbTarget(env({d:12e3,li:3,ucs:250,drill:true,ld:1})),'a képlékeny köpeny kevésbé rideg')});
t('≥ 0,75: egyszeri figyelmeztetés; véletlen nélkül (rnd=1) nincs kőzetütés',()=>{const G=boot().sb.GM,g=G.blank();G.rnd=()=>1;let w=0,b=0;
 for(let i=0;i<200;i++){const ev=G.step(g,.5,env({d:12e3,li:3,ucs:250,drill:true,ld:1}));w+=ev.filter(x=>x==='rbWarn').length;b+=ev.filter(x=>x==='burst').length}
 ok(g.rb>=.75,'kockázat '+g.rb);eq(w,1);eq(b,0)});
t('kőzetütés: lehűlés 30 s, kockázat 0,4-re esik, konvergencia nő; lehűlés alatt nincs új ütés',()=>{const G=boot().sb.GM,g=G.blank();g.rb=.9;G.rnd=()=>0;
 const ev=G.step(g,.5,env({d:12e3,li:3,ucs:250,drill:true,ld:1}));ok(ev.includes('burst'));near(g.rb,.4,1e-9);ok(g.rbc>29&&g.rbc<=30);ok(g.cv>=6);g.rb=.95;const c=g.cv;
 const ev2=G.step(g,.5,env({d:12e3,li:3,ucs:250,drill:true,ld:1}));ok(!ev2.includes('burst'),'lehűlés');ok(g.cv>=c-1)});
t('a játékban: a kőzetütés megállítja a gépet, a páncél kontrolláltan sérül (≥ 5%), sandboxban nem',()=>{const g=deepG(12e3),S=g.T.S,G=g.sb.GM;S.hp=100;S.st='D';S.mode='drill';S.gm={rb:.95,cv:0};G.rnd=()=>0;G.ens();
 G.live(.5);ok(S.hp<100&&S.hp>=5,'hp '+S.hp);eq(S.st,'idle');ok(S.log.some(m=>/Kőzetütés!/.test(m)));
 S.hp=6;S.gm.rb=1;S.gm.rbc=0;S.st='D';S.mode='drill';G.live(.5);ok(S.hp>=5,'sosem végzetes: '+S.hp);
 const h=boot().T.S;void h;const g2=deepG(12e3),S2=g2.T.S;S2.sbx=1;S2.hp=100;S2.st='D';S2.mode='drill';S2.gm={rb:.95};g2.sb.GM.rnd=()=>0;g2.sb.GM.live(.5);eq(S2.hp,100)});
t('convergencePct: képlékeny köpenyben álló gépnél nő; 30% fölött a boreDragFactor nő, 75% fölött erős szorulás',()=>{const G=boot().sb.GM,g=G.blank();const ev=[];
 for(let i=0;i<4000&&g.cv<80;i++)ev.push(...G.step(g,1,env({d:2e5,li:5,ucs:600})));ok(g.cv>=75,'cv '+g.cv);ok(ev.includes('cv30')&&ev.includes('cv75'));
 const D=c=>G.drag({cv:c},0);eq(D(0),1);eq(D(30),1);near(D(75),1.6,1e-9);near(D(100),3,1e-9);ok(D(50)>1&&D(50)<D(75)&&D(90)>D(75)+.5,'meredekebb 75% fölött');
 ok(G.cvRate(env({d:2e5,li:5}))>G.cvRate(env({d:2e5,li:5,drill:true})),'álló gépnél gyorsabb');eq(G.cvRate(env({d:1,li:0})),0)});
t('a friss kőzet fúrása és a bázis csökkenti a konvergenciát; a szorzók a fúrást és a járatbeli haladást lassítják, de nem állítják meg',()=>{const G=boot().sb.GM,g=G.blank();g.cv=60;
 G.step(g,1,env({d:2e5,li:5,drill:true,move:20}));ok(g.cv<35,'fúrás '+g.cv);g.cv=60;G.step(g,3,env({d:0,base:true}));eq(g.cv,0);
 const gg=deepG(2e5),S=gg.T.S,GM=gg.sb.GM;S.gm={cv:0,ct:20};const s0=GM.spd(),t0=GM.trv();S.gm.cv=100;ok(GM.spd()<s0*.4&&GM.spd()>=.08);ok(GM.trv()<t0&&GM.trv()>=.25);S.depth=0;eq(GM.trv(),1)});
t('élő játék: mélyen fúrva a kockázat és a vágóél-hő nő, hiba nélkül; mentés/betöltés után az S.gm értékei helyreállnak',()=>{const g=deepG(12e3),S=g.T.S;g.T.go('D');const e=g.frames(240);eq(e,[]);ok(S.depth>12e3);ok(S.gm.ct>g.sb.GM.tempC(12e3)-60&&S.gm.ct>100,'vágóél '+S.gm.ct);ok(S.gm.rb>0);
 S.gm.cv=44;g.T.save();const g2=boot({store:g.store});eq(g2.T.S.gm.cv,44);const g3=boot({store:{drillup1:JSON.stringify(Object.assign(JSON.parse(g.store.drillup1),{gm:{cv:'x',rb:9,ct:NaN,ms:{a:'b',kola:5}}}))}});const G3=g3.sb.GM.ens();eq([G3.cv,G3.rb,G3.ct],[0,1,20]);ok(!('a' in G3.ms)&&G3.ms.kola===5,'hibás bejegyzés törölve')});

group('GM3) Vágóél-hőmérséklet és fúrófej-kopás');
t('cutterTempC: kőzethő + súrlódás, a vízbetörés hűt; az érték korlátos',()=>{const G=boot().sb.GM;const a=G.ctTarget(env({d:12e3,drill:false})),b=G.ctTarget(env({d:12e3,drill:true,r:1})),c=G.ctTarget(env({d:12e3,drill:true,r:1,wi:400}));
 near(a,G.tempC(12e3),1e-9);ok(b>a+300);ok(c<b&&c>=b-80);const g=G.blank();for(let i=0;i<50;i++)G.step(g,5,env({d:6371e3,drill:true,r:5,rpm:9,hw:500}));ok(g.ct<=9000&&isFinite(g.ct))});
t('PDC 650–700 °C fölött hő-degradálódik; a görgős/TCI ugyanott tartós',()=>{const G=boot().sb.GM;
 eq(G.thermal(640,2),{x:0,wear:1,spd:1});const p=G.thermal(700,2),r=G.thermal(700,1),r0=G.thermal(700,0);near(p.wear,7,1e-9);near(p.spd,.5,1e-9);eq([r.wear,r.spd],[1,1]);eq([r0.wear,r0.spd],[1,1]);
 ok(G.thermal(1000,2).wear>G.thermal(1000,1).wear*5,'1000 °C: a PDC sokkal gyorsabban kopik');ok(G.thermal(1300,1).wear>1&&G.thermal(1300,1).spd<1,'a TCI-nek is van határa');
 ok(G.cutter(2).s>G.cutter(1).s,'hidegen a PDC gyorsabban vág');ok(G.cutter(1).w<G.cutter(2).w,'a TCI tartósabb')});
t('bitWearPct: a kopás-szorzó a vágóél-hővel nő, 0..100 között marad; a lassulás 50% fölött kezdődik, 80% fölött erős',()=>{const g=deepG(30e3,{f:2}),S=g.T.S,G=g.sb.GM,B=g.sb.BIT,L=g.T.LY[4];
 S.gm={ct:300};S.hw=0;B.wear(100,L);const cold=S.hw;S.gm.ct=700;S.hw=0;B.wear(100,L);const hot=S.hw;ok(hot>cold*5,'hideg '+cold+' forró '+hot);S.hw=99;B.wear(1e7,L);eq(S.hw,100);
 eq([0,50,65,80,90,100,150,-5].map(w=>Math.round(G.wearSpd(w)*1000)/1000),[1,1,.925,.85,.675,.5,.5,1]);S.hw=40;eq(B.spd()>0,true);S.hw=0;const s0=B.spd();S.hw=90;ok(B.spd()<s0*.7)});
t('fúrófej-panel és Adatok panel: a vágóél és a kőzetmechanika megjelenik',()=>{const g=deepG(12e3),vm=require('vm');vm.runInContext("sheetT='head'",g.sb);ok(/Vágóél/.test(vm.runInContext('sheetHTML()',g.sb)));vm.runInContext("sheetT='info'",g.sb);const h=vm.runInContext('sheetHTML()',g.sb);ok(/Kőzetütés-kockázat/.test(h)&&/Falösszenyomódás/.test(h))});
t('a kért nevű állapot-nézetek (geoState / wearState) helyes tartományban',()=>{const g=deepG(12262),G=g.sb.GM;const a=G.geoState(),b=G.wearState();
 eq(Object.keys(a),['depthM','lithostaticMPa','rockTempC','gasPPM','waterInflowLpm','rockBurstRisk','rockBurstCooldownS','convergencePct']);eq(Object.keys(b),['bitWearPct','cutterTempC','fatiguePct','hullIntegrityPct','boreDragFactor']);near(a.rockTempC,180,1e-9);near(a.lithostaticMPa,331,1e-9)});

const denv=o=>Object.assign({mode:'diesel',thr:.5,d:5000,rockT:120,drill:false,moving:false,en:true,ld:.6,base:false,hTier:2,ct:200,gasT:0,waterT:0},o);
group('DRV1) Hajtáslánc: dízel szellőzés-túlterhelés, elektromos hő- és nedvesség-veszteség');
t('dízel, teljes fordulat, 5 km mélyen fúrva: a szellőzés 85% fölé megy, az O₂ 0,3–1,0 %/s-mal fogy, a teljesítmény 20–50%-kal csökken',()=>{const D=boot().sb.DRV,g=D.fix({});const e=denv({thr:1,drill:true});const ev=[];
 for(let i=0;i<40;i++)ev.push(...D.step(g,.5,e));ok(g.vl>85,'vl '+g.vl);ok(ev.includes('vOver'));const o0=g.o2;D.step(g,1,e);const dr=o0-g.o2;ok(dr>=.3-1e-9&&dr<=1+1e-9,'fogyás '+dr);
 const f=D.dieselDerate('diesel',g.vl);ok(f>=.5-1e-9&&f<=.8+1e-9,'derate '+f);ok(D.pfOf(g,e)<=.8);eq(D.dieselDerate('diesel',80),1);eq(D.dieselDerate('electric',100),1)});
t('kis fordulaton a dízel nem terheli túl a szellőzést; a gőz többet, a turbina kevesebbet füstöl; a felszínen alig',()=>{const D=boot().sb.DRV;ok(D.vlTarget(denv({thr:.2,drill:true}))<60);
 ok(D.vlTarget(denv({mode:'steam',thr:.8,drill:true}))>D.vlTarget(denv({mode:'diesel',thr:.8,drill:true})));ok(D.vlTarget(denv({mode:'turbine',thr:.8,drill:true}))<D.vlTarget(denv({mode:'diesel',thr:.8,drill:true})));ok(D.vlTarget(denv({d:0,thr:1,drill:true}))<20)});
t('elektromos üzem: nincs kipufogógáz-terhelés; 120 °C fölött / víznél 15–35% hatásfok-veszteség, a jobb páncél felezi',()=>{const D=boot().sb.DRV;eq(D.vlTarget(denv({mode:'electric',thr:1,drill:true,d:2e4})),4);eq(D.vlTarget(denv({mode:'nuclear',thr:1,drill:true})),4);
 eq(D.elecLoss('electric',100,0,0),0);near(D.elecLoss('electric',121,0,0),.15,.002);near(D.elecLoss('electric',400,0,0),.35,1e-9);near(D.elecLoss('electric',9000,0,0),.35,1e-9);near(D.elecLoss('electric',50,600,0),.35,1e-9);ok(D.elecLoss('electric',50,30,0)>=.15);
 near(D.elecLoss('electric',400,0,5),.175,1e-9);eq(D.elecLoss('diesel',400,500,0),0);
 const g=boot(),S=g.T.S,DD=g.sb.DRV;S.u.d=UP.d+2;eq(DD.mode(),'diesel');DD.toggleEl();eq(DD.mode(),'electric');eq(DD.torque('electric'),.7);S.u.d=UP.d+5;eq(DD.torque('electric'),1);DD.toggleEl();eq(DD.mode(),'nuclear');S.u.d=UP.d+0;eq(DD.mode(),'steam')});
t('driveState: a kért mezők, a fordulat-csúszka a throttlePct',()=>{const g=boot(),S=g.T.S,D=g.sb.DRV;S.rp=120;const d=D.driveState();eq(Object.keys(d),['driveMode','throttlePct','fuelPct','oxygenPct','ventilationLoadPct','hydraulicTempC','hydraulicLeakRate']);eq(d.throttlePct,100);S.rp=20;eq(D.driveState().throttlePct,0);ok(d.fuelPct>=0&&d.fuelPct<=100)});

group('DRV2) Hidraulika: hősávok és szivárgás');
t('35–75 °C névleges, 75–95 °C 5–15% veszteség, 95 °C fölött 15% + szivárgás',()=>{const D=boot().sb.DRV;eq([35,50,75].map(h=>D.hydEff(h,0)),[1,1,1]);near(D.hydEff(75.01,0),.95,.001);near(D.hydEff(85,0),.9,1e-9);near(D.hydEff(95,0),.85,1e-9);near(D.hydEff(120,0),.85,1e-9);near(D.hydEff(50,1),.7,1e-9)});
t('túlhevülés: 95 °C fölött nő a hydraulicLeakRate (eseményekkel), a bázison javul, hűlve lassan csökken',()=>{const D=boot().sb.DRV,g=D.fix({});const hot=denv({drill:true,thr:1,ld:1.3,rockT:6000,hTier:0});const ev=[];
 for(let i=0;i<400;i++)ev.push(...D.step(g,.5,hot));ok(g.ht>95,'ht '+g.ht);ok(g.lk>.25&&g.lk<=1);ok(ev.includes('h75')&&ev.includes('h95')&&ev.includes('leak'));
 const idle=denv({en:false,rockT:15,hTier:5});for(let i=0;i<120;i++)D.step(g,1,idle);ok(g.ht<75);const lk=g.lk;ok(lk>0,'a szivárgás nem tűnik el magától azonnal');D.step(g,5,idle);ok(g.lk<lk);D.step(g,.1,denv({base:true}));eq(g.lk,0)});
t('normál üzemben (közepes fordulat, gyenge kőzet) a hidraulika a névleges sávban marad',()=>{const D=boot().sb.DRV,g=D.fix({});for(let i=0;i<300;i++)D.step(g,1,denv({drill:true,thr:.4,ld:.8,rockT:40,hTier:1}));ok(g.ht>=35&&g.ht<=75,'ht '+g.ht)});

group('DRV3) Gáz- és vízzsebek');
t('gasPPM: ≥ 300 figyelmeztetés, ≥ 700 kritikus, egyszer-egyszer; a gáz növeli a szellőzési terhelést és az O₂-fogyást',()=>{const D=boot().sb.DRV,g=D.fix({});const e=denv({mode:'electric',thr:.2,gasT:900,drill:true});const ev=[];for(let i=0;i<80;i++)ev.push(...D.step(g,.5,e));
 eq(ev.filter(x=>x==='gas300').length,1);eq(ev.filter(x=>x==='gas700').length,1);ok(g.gp>=700);ok(D.vlTarget(denv({mode:'electric',gp:800}))>D.vlTarget(denv({mode:'electric',gp:0}))+40);ok(g.o2<100,'a gáz fogyasztja a levegőt')});
t('≥ 700 ppm: gyors fúrás + dízel kipufogó → gyulladás (kontrollált); elektromos, lassú, hideg vágóél → nincs gyújtóforrás',()=>{const D=boot().sb.DRV;D.rnd=()=>0;
 const a=D.fix({gp:800});const ev=D.step(a,.5,denv({mode:'diesel',thr:1,drill:true,gasT:800,ct:700}));ok(ev.includes('ign'));eq(a.gp,100);ok(a.igc>39);ok(a.o2<=85+1e-9);
 const b=D.fix({gp:800});const ev2=D.step(b,.5,denv({mode:'electric',thr:.2,drill:true,gasT:800,ct:300}));ok(!ev2.includes('ign'),'nincs gyújtás');
 const g=boot(),S=g.T.S,DD=g.sb.DRV;g.engineOn();S.depth=3000;S.hp=100;S.st='D';S.mode='drill';DD.rnd=()=>0;S.gm={gp:900};DD.on('ign',Object.assign(DD.st(),{lastIgn:9}));ok(S.hp<100&&S.hp>=5);eq(S.st,'idle')});
t('szellőztetés: a gáz 35%-ra esik, utána 20 s töltés; az O₂-tartály mutatója a kabinlevegőt követi',()=>{const g=boot(),S=g.T.S,D=g.sb.DRV;S.gm={gp:800,o2:40};ok(D.vent());near(S.gm.gp,280,1e-9);eq(D.vent(),false);
 const O=g.sb.O2;O.vent=0;O.p=1;for(let i=0;i<200;i++)O.upd(.05);near(O.p,.4,.02)});
t('waterInflowLpm: nyomás-arányos zsebek a töredezett kéregben; hűti a vágóélt és a hidraulikát, de növeli az ellenállást és az elektromos veszteséget',()=>{const g=boot(),S=g.T.S,D=g.sb.DRV,G=g.sb.GM;S.geo=S.geo||{};S.geo.seed=777;
 let wx=null;for(let x=0;x<3e4&&!wx;x+=300)for(let d=500;d<4e3;d+=125){const w=D.waterAt(x+10,d);if(w>0){wx=[x+10,d,w];break}}ok(wx,'van vízzseb');eq(D.waterAt(wx[0],wx[1]),wx[2],'determinisztikus');
 eq(D.waterAt(0,25e3),0);eq(D.waterAt(0,1),0);let gx=null;for(let x=0;x<3e4&&!gx;x+=300)for(let d=500;d<4e3;d+=100){if(D.gasAt(x+5,d)>0){gx=1;break}}ok(gx,'van gázzseb');eq(D.gasAt(0,1e5),0);
 const st=D.fix({});const ev=[];for(let i=0;i<30;i++)ev.push(...D.step(st,.5,denv({waterT:400,drill:true})));ok(st.wi>300&&ev.includes('water'));
 ok(G.ctTarget({d:3000,drill:true,r:1,rpm:1,hw:0,wi:400})<G.ctTarget({d:3000,drill:true,r:1,rpm:1,hw:0,wi:0}));ok(G.drag({cv:0},600)>1.3);ok(D.elecLoss('electric',30,st.wi,0)>.15);ok(D.htTarget(denv({}),{lk:0,wi:600})<D.htTarget(denv({}),{lk:0,wi:0}))});

group('DRV4) Biztonsági tartalékok és élő játék');
t('napelemes felszíni hajtás változatlanul működik (a felszínen nincs DRV/GM szorzó)',()=>{const g=boot(),S=g.T.S,L=g.sb.SOL;L.hr=12;S.fuel=0;S.depth=0;S.x=0;S.tr=[];S.gm={o2:0,ht:200,lk:1,vl:100,cv:100};eq(g.sb.DRV.pf(),1);eq(g.sb.GM.trv(),1);g.T.go('R');g.frames(60);ok(S.x>0,'mozdult: '+S.x)});
t('porszemcse-generátor: üres tankkal a mélyben a tank 1,5%-áig tölt; a legrosszabb állapotban is marad haladás (≥ 0,15 / ≥ 0,25)',()=>{const g=boot(),S=g.T.S,P=g.sb.SPG;S.depth=800;S.x=0;S.tr=[['D',800]];S.fuel=0;S.cg={};S.cash=0;ok(P.need());P.sim(600);near(S.fuel,P.goal(),1e-6);near(P.goal()/g.T.tank(),.015,1e-9);
 S.gm={o2:0,ht:250,lk:1,vl:100,cv:100,wi:5000};ok(g.sb.DRV.pf()>=.15);ok(g.sb.GM.trv()>=.25);ok(g.sb.GM.spd()>=.08)});
t('élő játék: dízellel mélyen, nagy fordulaton a szellőzés nő; a felszínen az O₂ visszatöltődik; hiba nélkül',()=>{const g=deepG(5000),S=g.T.S;S.u.d=UP.d+2;S.u.f=UP.f+3;S.hf=S.u.f;S.rp=120;g.T.go('D');const e=g.frames(400);eq(e,[]);ok(S.gm.vl>40,'vl '+S.gm.vl);
 S.gm.o2=20;S.st='idle';S.depth=0;S.tr=[];S.x=0;g.frames(120);ok(S.gm.o2>25,'o2 '+S.gm.o2);const vm=require('vm');vm.runInContext("sheetT='info'",g.sb);ok(/Szellőzés/.test(vm.runInContext('sheetHTML()',g.sb)))});

group('AN1) Mélyföldi anomáliák: mélységablak, egyszeri felfedezés, mentés és Sandbox-elkülönítés');
t('a felfedezési mélység a mentés magjából jön, a megadott sávon belül (15–85%)',()=>{const g=boot(),S=g.T.S,A=g.sb.ANOM;S.geo=S.geo||{};
 for(const sd of[1,42,777,99999]){S.geo.seed=sd;const b=A.depthOf('bio'),r=A.depthOf('rw'),l=A.depthOf('llsvp');ok(b>=1500+.15*10500-1e-6&&b<=1500+.85*10500+1e-6,'bio '+b);ok(r>=410e3&&r<=660e3);ok(l>=2e6&&l<=2890e3);eq(A.depthOf('bio'),b,'determinisztikus')}
 S.geo.seed=42;const b=A.depthOf('bio');ok(!A.inWindow('bio',b-1));ok(A.inWindow('bio',b));ok(A.inWindow('bio',12e3));ok(!A.inWindow('bio',12001));ok(!A.inWindow('rw',b))});
t('fúrás közben egyszer fedezhető fel; a jutalom a mélységgel nő; járatban haladva vagy állva nem',()=>{const g=boot(),S=g.T.S,A=g.sb.ANOM;S.geo.seed=42;const d=A.depthOf('bio');
 eq(A.check(d+10,false),null);eq(A.check(d-10,true),null);const m0=S.cash;eq(A.check(d+10,true),'bio');ok(S.cash>m0);const m1=S.cash;eq(A.check(d+20,true),null);eq(S.cash,m1);ok(A.has('bio'));
 ok(A.reward(A.AN[0],12e3)>A.reward(A.AN[0],2e3));ok(S.log.some(x=>/Mélységi bioszféra/.test(x)))});
t('ringwoodit: hő-enyhülés + ritka ásvány; LLSVP: szeizmikus árnyék a telemetrián',()=>{const g=boot(),S=g.T.S,A=g.sb.ANOM,G=g.sb.GM;S.depth=5e5;S.gm={ct:2500,ht:90};A.find('rw',5e5);ok(S.gm.ct<=2350+1e-9&&S.gm.ct>=G.tempC(5e5)-1e-9);eq(S.gm.ht,80);
 const kg=g.sb.DEP?Object.values(g.sb.S?{}:{}).length:0;void kg;ok(JSON.stringify(S).includes('Ringwoodit'),'ásvány a raktárban');ok(!A.shadow());A.find('llsvp',2.5e6);ok(A.shadow());A.tick(13);ok(!A.shadow())});
t('élő játék: mélyre fúrva a bioszféra előkerül (hiba nélkül), mentés/betöltés után is felfedezett marad',()=>{const g=deepG(1e3),S=g.T.S,A=g.sb.ANOM;S.geo.seed=42;const d=A.depthOf('bio');S.depth=d-2;S.tr=[['D',d-2]];S.tn=[[0,0,0,d-2]];g.T.go('D');eq(g.frames(240),[]);ok(A.has('bio'),'mélység '+S.depth+' / '+d);
 g.T.save();const g2=boot({store:g.store});ok(g2.sb.ANOM.has('bio'));const n=g2.T.S.cash;eq(g2.sb.ANOM.check(d+5,true),null);eq(g2.T.S.cash,n)});
t('Sandbox-elkülönítés: a sandboxban tett felfedezés nem kerül a Normál mentésbe, és fordítva',()=>{const g=boot(),A=g.sb.ANOM;A.find('bio',3000);g.T.save();g.sb.SBX.enter();
 const g2=boot({store:g.store});eq(g2.T.S.sbx,1);ok(!g2.sb.ANOM.has('bio'),'a sandbox tiszta');g2.sb.ANOM.find('llsvp',2.5e6);g2.T.save();g2.sb.SBX.exit();
 const g3=boot({store:g2.store});ok(g3.T.S.sbx!==1);ok(g3.sb.ANOM.has('bio'));ok(!g3.sb.ANOM.has('llsvp'),'a sandbox felfedezése nem szivárgott át');
 g3.sb.SBX.enter();const g4=boot({store:g3.store});ok(g4.sb.ANOM.has('llsvp')&&!g4.sb.ANOM.has('bio'),'a sandbox a saját állapotát folytatja')});
t('hibás anomália-adatok szűrése betöltéskor',()=>{const g=boot(),S=g.T.S,A=g.sb.ANOM;S.gm={an:{bio:{t:1,d:2000,rw:5},xx:{t:1},rw:'rossz'}};eq(Object.keys(A.got()),['bio'])});

group('AN2) Felfedezési napló: kategóriák és szűrés');
t('a bejegyzések kategóriát kapnak: scientific / mythic / relic, és szűrhetők',()=>{const g=boot(),S=g.T.S,L=g.sb.LOGB,A=g.sb.ANOM;S.gm={ms:{kola:1,b1:1}};A.find('bio',3000);S.cav={hell:1,'cry_1_2_0':1};S.rel={};S.rel[g.sb.REL.list[0].id]=1;
 const sto=g.sb.STO;const lit=sto.DB.find(e=>e.k==='{i:book}'),real=sto.DB.find(e=>e.k!=='{i:book}');S.sty=[lit.id,real.id];
 const E=L.entries(),c=k=>E.filter(e=>e.cat===k).map(e=>e.t);ok(c('scientific').includes('Kola SG-3 mélységi rekord'));ok(c('scientific').includes('Felső kontinentális kéreg'));ok(c('scientific').includes('Mélységi bioszféra'));ok(c('scientific').includes(real.t));
 ok(c('mythic').includes('A Pokol bejárata')&&c('mythic').includes(g.sb.CAV.T.cry.n)&&c('mythic').includes(lit.t));eq(c('relic'),[g.sb.REL.list[0].n]);
 for(const k of['scientific','mythic','relic'])ok(L.filter(k).every(e=>e.cat===k));eq(L.filter('all').length,E.length);const n=L.count();eq(n.all,n.scientific+n.mythic+n.relic)});
t('szűrő-gombok a Tudás fülön: a kiválasztott kategória látszik, a többi nem; érvénytelen szűrő → Mind',()=>{const g=boot(),S=g.T.S,L=g.sb.LOGB,vm=require('vm');S.cav={hell:1};S.gm={ms:{kola:1}};
 const tab=()=>vm.runInContext('vs[4]()',g.sb);ok(/Felfedezési napló/.test(tab()));L.f='mythic';let h=L.html();ok(/A Pokol bejárata/.test(h)&&!/Kola SG-3/.test(h));ok(/lgP on[^>]*><span>Anomáliák &amp; Mítosz|lgP on" role="tab" aria-selected="true" onclick="LOGB.setF\('mythic'\)"/.test(h));
 L.f='scientific';h=L.html();ok(/Kola SG-3/.test(h)&&!/A Pokol bejárata/.test(h));L.f='relic';ok(/még nincs bejegyzés/.test(L.html()));L.setF('xyz');eq(L.f,'all');ok(!/backdrop-filter\s*:|blur\(/.test(require('fs').readFileSync(ROOT+'/js/deepanom.js','utf8')),'nincs elmosás')});

group('AN3) Repó-higiénia: fordítások és service worker');
t('az új modulok minden magyar szövege szerepel az angol szótárban (js/i18n_en.js)',()=>{const g=boot(),D=g.sb.I18N_DICT;const miss=[];
 const mods=[['GM',g.sb.GM.TX],['DRV',g.sb.DRV.TX],['ANOM',g.sb.ANOM.TX]].concat(g.sb.HZH?[['HZH',g.sb.HZH.TX]]:[]).concat(g.sb.HSFX&&g.sb.HSFX.TX?[['HSFX',g.sb.HSFX.TX]]:[]);
 for(const[m,TX]of mods)for(const k in TX){const v=TX[k];if(!(v in D)||!D[v])miss.push(m+'.'+k+': '+v)}eq(miss,[])});
t('az index.html minden helyi szkriptje és stíluslapja szerepel az sw.js gyorsítótár-listáján (A), és minden listázott fájl létezik',()=>{const h=fs.readFileSync(ROOT+'/index.html','utf8'),sw=fs.readFileSync(ROOT+'/sw.js','utf8');
 const A=JSON.parse(sw.match(/A=(\[[^\]]*\])/)[1].replace(/'/g,'"'));const loc=[...h.matchAll(/<script src="([^"]+)"/g),...h.matchAll(/<link rel="stylesheet" href="([^"]+)"/g)].map(m=>m[1]).filter(f=>!/^https?:/.test(f));
 eq(loc.filter(f=>!A.includes(f)),[]);eq(A.filter(f=>f!=='./'&&!fs.existsSync(ROOT+'/'+f)),[]);for(const f of['js/geomech.js','js/drivehaz.js','js/deepanom.js'])ok(A.includes(f)&&loc.includes(f),f);ok(/const V='drillup-v\d+'/.test(sw));ok(+sw.match(/drillup-v(\d+)/)[1]>155,'a V verzió emelve')});

group('HZ1) Veszélyjelző HUD: küszöbök, HYD-jelző, frissítési ütem');
t('a 4 lámpa csak a küszöbök átlépésekor jelenik meg (0,5 / 30% / 300 ppm / > 0 L/min), kritikus szinttel',()=>{const H=boot().sb.HZH,L=v=>H.lamps(v).map(l=>l.lv);
 eq(L({}),[0,0,0,0]);eq(L({rockBurstRisk:.49,convergencePct:30,gasPPM:299,waterInflowLpm:0}),[0,0,0,0]);eq(L({rockBurstRisk:.5,convergencePct:30.5,gasPPM:300,waterInflowLpm:.2}),[1,1,1,3]);eq(L({rockBurstRisk:.75,convergencePct:75,gasPPM:700,waterInflowLpm:900}),[2,2,2,3]);
 eq(H.lamps({rockBurstRisk:.8,gasPPM:712.4,waterInflowLpm:.2}).map(l=>l.txt),['80%','0%','712','1'])});
t('HYD: 35–75 °C halvány, 75–95 °C sárga, 95 °C fölött piros + szivárgás-pötty',()=>{const H=boot().sb.HZH;eq([35,60,75].map(t=>H.hyd(t,0).lv),[0,0,0]);eq([75.5,95].map(t=>H.hyd(t,0).lv),[1,1]);const c=H.hyd(96,0);eq([c.lv,c.leak],[2,true]);eq(H.hyd(50,.2).leak,true);eq(H.hyd(50,0).leak,false);ok(H.hyd(500,0).w<=100&&H.hyd(-50,0).w>=0)});
t('ütemezés ~10 Hz, és a DOM csak változáskor íródik; a főmenü alatt nem fut',()=>{const g=boot(),H=g.sb.HZH,S=g.T.S;let n=0;for(let i=0;i<60;i++)if(H.due(1/60))n++;ok(n>=9&&n<=10,'frissítés/mp: '+n);
 H.last='';const w0=H.writes;H.upd();H.upd();H.upd();eq(H.writes-w0,1,'változatlan állapot → 1 írás');S.gm.gp=500;H.upd();eq(H.writes-w0,2);
 const m=boot({menu:true}),HM=m.sb.HZH;const w=HM.writes;for(let i=0;i<60;i++)HM.frame(1/60);eq(HM.writes,w)});
t('élő játék: mélyen, veszélyek mellett a HUD-frissítés hiba nélkül fut; LLSVP alatt a kijelzés torzul',()=>{const g=deepG(12e3),S=g.T.S,H=g.sb.HZH;S.gm={rb:.8,cv:80,gp:800,wi:50,ht:99,lk:.3};const L=H.lamps(H.vals());ok(L.every(l=>l.lv>0));g.T.go('D');eq(g.frames(120),[]);
 g.sb.ANOM.shadowT=5;ok(H.sig(L,H.hyd(99,.3),true)!==H.sig(L,H.hyd(99,.3),false))});
t('stílus: nincs backdrop-filter / elmosás / gradiens; „kevesebb mozgás” tisztelve; a sáv kisebb, mint a jobb oldali műszeroszlop melletti hely',()=>{const c=fs.readFileSync(ROOT+'/js/hazhud.js','utf8'),css=c.slice(c.indexOf('st.textContent'));ok(!/backdrop-filter\s*:|blur\(|gradient\(/.test(css));ok(/prefers-reduced-motion:reduce/.test(css));ok(/tabular-nums/.test(css));
 const u=fs.readFileSync(ROOT+'/ui.css','utf8'),m=u.match(/\.gauges\.hudR\{position:absolute;right:(\d+)px;[^}]*width:(\d+)px/);ok(m);const occ=+m[1]+ +m[2];for(const x of css.matchAll(/max-width:calc\(100% - (\d+)px\)/g))ok(+x[1]>=occ+4,'sáv-tartalék '+x[1]+' ≥ '+(occ+4))});

group('SFX1) Veszély-hangok és rezgés');
t('küszöb → jelzés: a magasabb fokozat kiváltja az alacsonyabbat',()=>{const X=boot().sb.HSFX,c=v=>X.cues(v);eq(c({}),[]);eq(c({rockBurstRisk:.74,convergencePct:30,gasPPM:299,hydraulicTempC:75}),[]);
 eq(c({rockBurstRisk:.75,convergencePct:31,gasPPM:300,hydraulicTempC:76}),['rbWarn','groan','gasWarn','hydWarn']);eq(c({rockBurstRisk:1,convergencePct:75,gasPPM:700,hydraulicTempC:96}),['rbWarn','pinch','gasCrit','hydCrit'])});
t('lehűlési idők: 2,5 / 5 / 3 / 3,5 / 1,8 / 5 / 2,5 s – a kapu közben zár, utána nyit',()=>{const X=boot().sb.HSFX;const cd={rbWarn:2.5,groan:5,pinch:3,gasWarn:3.5,gasCrit:1.8,hydWarn:5,hydCrit:2.5};
 for(const k in cd){eq(X.CUE[k].cd,cd[k]);ok(X.gate(k,100));ok(!X.gate(k,100+cd[k]-.01),k+' lehűlés alatt');ok(X.gate(k,100+cd[k]+.01),k+' utána')}ok(!X.gate('nincs',1))});
t('AudioContext nélkül (fejhallgatós Node) és navigator.vibrate nélkül biztonságos no-op',()=>{const g=boot(),X=g.sb.HSFX;eq(X.ctx(),null);X.now=10;eq(X.play('burst'),false);eq(X.hap('burst'),false);eq(X.noise(),null);
 X.now=20;g.T.S.gm={rb:.9,cv:80,gp:800,ht:99};eq(g.frames(60),[]);eq(X.voices,0)});
t('hangkörnyezettel: lejátszik, legfeljebb 4 hang szól egyszerre, a zajpuffer egyszer készül; némítva nem szól',()=>{const g=boot(),X=g.sb.HSFX,vm=require('vm');vm.runInContext('aInit()',g.sb);ok(X.ctx());X.now=1;
 ok(X.play('burst'));const b=X.noise();ok(b);eq(X.voices,1,'egy jelzés = egy hang (két réteg)');X.now=2;ok(X.play('gasCrit'));X.now=3;ok(X.play('hydCrit'));X.now=4;ok(X.play('rbWarn'));eq(X.voices,4);
 X.now=50;eq(X.play('pinch'),false,'telített: legfeljebb 4');eq(X.voices,4);X.stopAll();let dc=0;const src={},c={n:2};X.voices=1;X.act.push(src);X._end([{disconnect(){dc++}},{disconnect(){dc++}}],src,c);const src2={};X.act.push(src2);X._end([{disconnect(){dc++}}],src2,c);src.onended();eq(X.voices,1,'az első réteg vége még nem szabadít');src2.onended();eq([X.voices,dc,X.act.length],[0,3,0],'onended: leválás + felszabadulás');eq(X.noise(),b,'ugyanaz a puffer');X.stopAll();eq(X.voices,0);g.T.S.set.vol=0;X.now=99;eq(X.play('groan'),false)});
t('rezgés: a minták a táblázat szerint; kevesebb mozgásnál, főmenüben, letiltva nem rezeg; 1,5 s-onként legfeljebb egyszer',()=>{const g=boot({rm:false}),X=g.sb.HSFX,calls=[];g.sb.navigator.vibrate=p=>calls.push(p);X.now=1;
 ok(X.hap('rbWarn'));eq(calls[0],[25,40,25]);eq(X.hap('burst'),false,'1,5 s ritkítás');X.now=3;X.hap('burst');eq(calls[1],[90,40,50]);X.now=5;X.hap('gasWarn');eq(calls[2],[20,60,20]);X.now=7;X.hap('hydCrit');eq(calls[3],[30,40,30]);X.now=9;eq(X.hap('groan'),false,'nincs minta');
 g.T.S.set.hap=0;X.now=20;eq(X.hap('burst'),false);g.T.S.set.hap=1;/* v7.25.2: a „kevesebb mozgás” az élő MediaQueryList-ből (NAT.reduced) */g.sb.__rmq.matches=true;X.now=30;eq(X.hap('burst'),false);g.sb.__rmq.matches=false;
 const m=boot({menu:true}),XM=m.sb.HSFX,c2=[];m.sb.navigator.vibrate=p=>c2.push(p);XM.now=1;eq(XM.hap('burst'),false);eq(XM.play('burst'),false);eq(c2,[])});
t('a kőzetütés eseménye a hangot indítja; a főmenü megnyitásakor a szóló veszély-hangok leállnak',()=>{const g=boot(),X=g.sb.HSFX,vm=require('vm');vm.runInContext('aInit()',g.sb);X.now=5;const h=g.sb.HK['gm.burst'];ok(h&&h.length);h.forEach(f=>f({}));ok(X.last.burst===5);
 ok(X.voices>0);g.setMenu(true);X.frame(.3);eq(X.voices,0);eq(X.act.length,0)});
};
