/* DrillUp Core Quest – hajtáslánc mélyben, kabinlevegő és szellőzés, gáz- és vízzsebek (DRV). A geomech.js-re épül (S.gm).
   • driveMode a meglévő hajtásszintből: gőz (0–1), dízel (2), gázturbina (3), nukleáris (4–6); napelemes a felszíni tartalék-hajtásnál;
     „elektromos” a játékos kapcsolójára (akkumulátoros/generátoros hajtás: nincs helyi kipufogógáz, égésű gépen 70% nyomaték).
   • throttlePct = a fúrófej-fordulat csúszkája (RPM 20–120 -> 0–100%). fuelPct = tank töltöttsége.
   • Dízel/gőz/turbina: föld alatt a kipufogógáz a fordulattal és a mélységgel (zártsággal) növeli a ventilationLoadPct-t;
     85% fölött az oxygenPct 0,3–1,0 %/s-mal fogy, és a teljesítmény 20–50%-kal csökken.
   • Elektromos/nukleáris: nincs kipufogógáz, de 120 °C fölötti kőzetben vagy vízbetörésnél 15–35% hatásfok-veszteség (a jobb páncél szigetel, felezi).
   • Hidraulika: 35–75 °C névleges; 75–95 °C között 5–15% nyomaték-veszteség; 95 °C fölött nő a hydraulicLeakRate (a bázison javítódik).
   • Gáz (gasPPM): üledékes és kéregbeli zsebekben, vetőzónákban (a mentés magjából, determinisztikusan). ≥ 300 ppm figyelmeztetés és
     nagyobb szellőzési terhelés; ≥ 700 ppm gyújtásveszély gyors fúrásnál, forró vágóélnél vagy kipufogógáznál – fordulatcsökkentés,
     szellőztetés ([wind]) vagy elektromos üzem csökkenti. A gyulladás kontrollált (páncél ≥ 5%), sosem végzetes.
   • Víz (waterInflowLpm): töredezett kéreg zsebeiben, nyomás-arányos. Hűti a vágóélt és a hidraulikát, de növeli az ellenállást és
     az elektromos hajtás nedvesség-veszteségét.
   • Levegő: a felszínen gyorsan, föld alatt (kis szellőzési terhelésnél) lassan töltődik. Alacsony O₂ figyelmeztet és lassít – nincs azonnali halál.
   • A napelemes felszíni hajtás (SOL) és a porszemcse-generátor (SPG, 1,5%) érintetlen: a step() ezeket előbb kezeli, a felszínen nincs szorzó. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('drivehaz');
const cl=(v,a,b)=>v<a?a:v>b?b:v,num=(v,d)=>typeof v==='number'&&isFinite(v)?v:d;
const TX={
 m_steam:'gőz',m_diesel:'dízel',m_turbine:'gázturbina',m_nuclear:'nukleáris',m_electric:'elektromos',m_solar:'napelemes',
 drive:'Hajtás',vent:'Szellőzés',o2:'Kabinlevegő',hyd:'Hidraulika',gas:'Gáz',water:'Vízbetörés',
 elOn:'{i:bolt} Elektromos üzem bekapcsolva: nincs kipufogógáz, de kisebb a nyomaték.',elOff:'{i:fuel} Égésű üzem: teljes nyomaték, de föld alatt kipufogógáz.',
 elBtn:'{i:bolt} Elektromos üzem',cbBtn:'{i:fuel} Égésű üzem',ventBtn:'{i:wind} Szellőztetés',
 vOver:'{i:warn} Túlterhelt szellőzés: a kipufogógáz fogyasztja a kabin oxigénjét, a motor teljesítménye csökken. Vegyél vissza a fordulatból!',
 o2Low:'{i:warn} Kevés a kabinlevegő: a gép lassít. Csökkentsd a terhelést, szellőztess, vagy indulj a felszín felé.',o2Crit:'{i:sos} Kritikus oxigénszint! A gép csak vánszorog – menj feljebb vagy állj le szellőztetni.',
 h75:'{i:temp} A hidraulikaolaj melegszik (75 °C fölött): csökken a nyomaték.',h95:'{i:flame} A hidraulika túlmelegedett (95 °C fölött): szivárog az olaj! Vegyél vissza, vagy menj haza javítani.',leak:'{i:oil} Hidraulikaszivárgás: a bázison javítható.',
 gas300:'{i:warn} Metán a járatban (300 ppm fölött): nő a szellőzési terhelés.',gas700:'{i:flame} Robbanásveszélyes gázkoncentráció (700 ppm fölött)! Csökkentsd a fordulatot, szellőztess, vagy válts elektromos üzemre.',
 ign:'{i:blast} Gázgyulladás! A láng végigcsapott a járaton – a páncél sérült, a gáz kiégett.',wIn:'{i:drop} Vízbetörés: nyomás alatti rétegvíz tör a járatba.',
 vented:'{i:wind} Szellőztetés: a gáz nagy része kiszellőzött.',ventWait:'{i:wind} A szellőztetés még tölt – várj egy kicsit.',elWarn:'{i:bolt} Az elektromos hajtás hatásfoka romlik: forró kőzet vagy nedvesség.'};
const EX={steam:1.25,diesel:1,turbine:.85,nuclear:0,electric:0,solar:0};
const GZ=[0,.18,.28,.12,.06],WZ=[0,.15,.22,.18];
const DRV={TX,EX,rnd:Math.random,
 g(){return W.GM?GM.ens():{}},
 fix(g){g.o2=cl(num(g.o2,100),0,100);g.vl=cl(num(g.vl,0),0,100);g.ht=cl(num(g.ht,35),-60,300);g.lk=cl(num(g.lk,0),0,1);g.gp=cl(num(g.gp,0),0,1000);g.wi=cl(num(g.wi,0),0,5000);
  g.el=g.el?1:0;g.igc=cl(num(g.igc,0),0,600);g.vc=cl(num(g.vc,0),0,600);g.fl=num(g.fl,0)|0;return g},
 st(){return DRV.fix(DRV.g())},
 // ---- hajtásmód ----
 mode(){try{if(W.SOL&&SOL.can(S.st))return'solar';const g=DRV.g();if(g.el)return'electric';const t=ERA('d');return t<=1?'steam':t===2?'diesel':t===3?'turbine':'nuclear'}catch(e){return'diesel'}},
 thr(){try{return W.RPM?cl((RPM.ens()-RPM.MIN)/(RPM.MAX-RPM.MIN),0,1):.5}catch(e){return .5}},
 // zártság: mennyire gyűlik a kipufogógáz (mélyebb járat = kevesebb friss levegő)
 conf(d){return cl(Math.log10(1+Math.max(0,num(d,0))/40)/2.3,0,1)},
 vlTarget(e){const ex=EX[e.mode]||0,act=e.drill||e.moving?1:(e.en?.3:0);let v=4;v+=e.d>2?ex*e.thr*DRV.conf(e.d)*act*100:ex*e.thr*act*15;return cl(v+num(e.gp,0)*.06,0,100)},
 // ---- teljesítmény-szorzók (tiszták) ----
 dieselDerate(mode,vl){return(EX[mode]||0)>0&&vl>85?1-(.2+.3*cl((vl-85)/15,0,1)):1},
 elecLoss(mode,rockT,wi,hTier){if(mode!=='electric'&&mode!=='nuclear')return 0;if(!(rockT>120)&&!(wi>0))return 0;const heat=cl((rockT-120)/280,0,1),moist=cl(wi/600,0,1);return(.15+.2*Math.max(heat,moist))*(1-cl(hTier/5,0,1)*.5)},
 hydEff(ht,lk){const b=ht<=75?1:ht<=95?1-(.05+.1*(ht-75)/20):.85;return b*(1-.3*cl(num(lk,0),0,1))},
 o2F(o2){return o2>=30?1:.4+.6*cl(o2,0,30)/30},
 torque(mode){if(mode!=='electric')return 1;try{return ERA('d')>=4?1:.7}catch(e){return .7}},
 pfOf(g,e){return Math.max(.15,DRV.torque(e.mode)*DRV.dieselDerate(e.mode,g.vl)*(1-DRV.elecLoss(e.mode,e.rockT,g.wi,e.hTier))*DRV.hydEff(g.ht,g.lk)*DRV.o2F(g.o2))},
 // a GM.spd()/GM.trv() ezt szorozza – a felszínen 1 (a napelemes és a felszíni haladás érintetlen)
 pf(){try{if(!(S.depth>2))return 1;const g=DRV.st();return DRV.pfOf(g,{mode:DRV.mode(),rockT:W.GM?GM.tempC(S.depth):20,hTier:ERA('h')})}catch(e){return 1}},
 htTarget(e,g){const a2=e.en?(e.drill||e.moving?1:.3):0;return 30+40*cl(num(e.ld,.5),0,1.3)*a2+15*(e.thr-.4)*a2+12*Math.log10(1+Math.max(0,e.rockT-30)/50)*(1-.12*cl(e.hTier,0,5))+10*g.lk-Math.min(8,num(g.wi,0)/60)},
 // ---- zsebek (determinisztikus a mentés magjából) ----
 seed(){try{return W.GEO?GEO.ens().seed:12345}catch(e){return 12345}},
 h(a,b){if(W.GEO)return((GEO.hash(a,b)>>>0)%100000)/100000;const s=Math.sin(a*12.9898+b*78.233)*43758.5453;return s-Math.floor(s)},
 li(d){try{return LY.indexOf(layer(d))}catch(e){return d<3?0:d<400?1:d<4e3?2:d<2e4?3:d<35e3?4:5}},
 gasAt(x,d){const li=DRV.li(d);if(!(li>=1&&li<=4))return 0;const sd=DRV.seed(),ix=Math.floor(num(x,0)/300),iz=Math.floor(d/200),fault=DRV.h(sd^0x5f3,ix)<.12?2:1;
  const u=DRV.h(sd^0x6a5,ix*7919+iz);if(u>=GZ[li]*fault)return 0;const peak=300+700*DRV.h(sd^0x2b1,ix*104729+iz),cz=(iz+.5)*200;return peak*cl(1.4-1.4*Math.abs(d-cz)/100,0,1)},
 waterAt(x,d){const li=DRV.li(d);if(!(li>=1&&li<=3))return 0;const sd=DRV.seed(),ix=Math.floor(num(x,0)/300),iz=Math.floor(d/250);const u=DRV.h(sd^0x7c9,ix*6151+iz);if(u>=WZ[li])return 0;
  const P=W.GM?GM.pressMPa(d):d*.027,cz=(iz+.5)*250;return cl((30+.9*P)*cl(1.4-1.4*Math.abs(d-cz)/125,0,1),0,3000)},
 // ---- egy lépés valós időben ----
 step(g,dt,e){const ev=[];dt=cl(num(dt,0),0,5);if(!(dt>0))return ev;DRV.fix(g);const ex=EX[e.mode]||0;
  // gáz és víz
  const gT=num(e.gasT,0)*(e.drill?1:.6),wT=num(e.waterT,0)*(e.drill?1:.6),g0=g.gp,w0=g.wi;
  g.gp=cl(g.gp+(gT-g.gp)*(1-Math.exp(-dt/(gT>g.gp?6:12))),0,1000);g.wi=cl(g.wi+(wT-g.wi)*(1-Math.exp(-dt/(wT>g.wi?5:20))),0,5000);
  if(g0<300&&g.gp>=300&&!(g.fl&1)){g.fl|=1;ev.push('gas300')}else if(g.gp<250)g.fl&=~1;
  if(g0<700&&g.gp>=700&&!(g.fl&2)){g.fl|=2;ev.push('gas700')}else if(g.gp<600)g.fl&=~2;
  if(w0<=1&&g.wi>1&&!(g.fl&4)){g.fl|=4;ev.push('water')}else if(g.wi<.5)g.fl&=~4;
  // szellőzés és kabinlevegő
  const vT=DRV.vlTarget(Object.assign({},e,{gp:g.gp})),v0=g.vl;g.vl=cl(g.vl+(vT-g.vl)*(1-Math.exp(-dt/3)),0,100);
  if(v0<=85&&g.vl>85&&ex>0)ev.push('vOver');
  let dr=0;if(g.vl>85)dr+=.3+.7*cl((g.vl-85)/15,0,1);if(g.gp>=300)dr+=.1+.2*cl((g.gp-300)/700,0,1);
  let rc=0;if(e.d<2||e.base)rc=5;else if(g.vl<60&&g.gp<300)rc=.25;
  const o0=g.o2;g.o2=cl(g.o2+(rc-dr)*dt,0,100);
  if(o0>=30&&g.o2<30)ev.push('o2Low');if(o0>=10&&g.o2<10)ev.push('o2Crit');
  // hidraulika
  const hT=DRV.htTarget(e,g),h0=g.ht;g.ht=cl(g.ht+(hT-g.ht)*(1-Math.exp(-dt/(hT>g.ht?20:25))),-60,300);
  if(h0<=75&&g.ht>75)ev.push('h75');if(h0<=95&&g.ht>95)ev.push('h95');
  const l0=g.lk;if(e.base)g.lk=0;else if(g.ht>95)g.lk=cl(g.lk+(.02+.04*cl((g.ht-95)/20,0,1))*dt,0,1);else if(g.ht<75)g.lk=Math.max(0,g.lk-.003*dt);
  if(l0<.25&&g.lk>=.25)ev.push('leak');
  // gyújtásveszély (≥ 700 ppm)
  if(g.igc>0)g.igc=Math.max(0,g.igc-dt);if(g.vc>0)g.vc=Math.max(0,g.vc-dt);
  if(g.gp>=700&&g.igc<=0){const lam=.02*(e.drill&&e.thr>.6?1:0)+.02*cl((num(e.ct,20)-400)/400,0,1)+.03*ex*(e.en?1:0)*e.thr;
   if(lam>0&&DRV.rnd()<1-Math.exp(-lam*dt)){g.lastIgn=4+6*cl((g.gp-700)/300,0,1);g.gp=100;g.o2=Math.max(0,g.o2-15);g.igc=40;g.fl&=~3;ev.push('ign')}}
  // elektromos hatásfok-figyelmeztetés
  const el=DRV.elecLoss(e.mode,e.rockT,g.wi,e.hTier);if(el>0&&!(g.fl&8)){g.fl|=8;ev.push('elWarn')}else if(el<=0)g.fl&=~8;
  return ev},
 env(){const d=Math.max(0,num(S.depth,0));let ld=.5,b=false;try{if(W.ENG)ld=ENG.ld}catch(e){}try{b=!!base()}catch(e){}
  return{mode:DRV.mode(),thr:DRV.thr(),d,rockT:W.GM?GM.tempC(d):20,drill:S.st!=='idle'&&S.mode==='drill',moving:S.st!=='idle'&&S.mode==='travel',en:S.en==1,ld,base:b,hTier:ERA('h'),ct:S.gm&&S.gm.ct||20,
   gasT:DRV.gasAt(S.x,d),waterT:DRV.waterAt(S.x,d)}},
 live(real){if(typeof S==='undefined'||!S||(W.GM&&GM.paused()))return;const g=DRV.st(),e=DRV.env(),ev=DRV.step(g,Math.min(num(real,0),1),e);for(const k of ev)DRV.on(k,g);DRV.last=ev},
 on(k,g){try{const sb=S.sbx===1;
  if(k==='ign'){const dmg=g.lastIgn||5;if(!sb)S.hp=Math.max(5,Math.min(S.hp,S.hp-dmg));S.st='idle';S.mode='';msg(TX.ign+' (−'+Math.round(dmg)+'%)');if(W.scr)scr(.5,900,120,.8,1);if(W.alarm3)alarm3()}
  else if(k==='gas700'||k==='h95'||k==='o2Crit'){msg(TX[k]);if(W.alarm3)alarm3()}
  else if(k==='water'){}/* v5.93: a vízbetörés csendes – nincs szöveges üzenet (túl gyakran ismétlődött); a hatása megmarad, jelzése szándékosan nincs (tulajdonosi döntés) */
  else if(TX[k])msg(TX[k],k==='gas300'||k==='h75'||k==='leak'||k==='elWarn'?1:0)}catch(e){}
  const h=W.HK&&W.HK['drv.'+k];if(h)for(const f of h.slice()){try{f(g)}catch(x){}}},
 // ---- játékos-műveletek ----
 toggleEl(){const g=DRV.st();g.el=g.el?0:1;try{msg(g.el?TX.elOn:TX.elOff)}catch(e){}try{if(typeof view==='function')view()}catch(e){}return g.el},
 vent(){const g=DRV.st();if(g.vc>0){try{toast(TX.ventWait)}catch(e){}return false}g.gp*=.35;g.vl=Math.max(0,g.vl-25);g.vc=20;try{if(W.O2)O2.blow()}catch(e){}try{msg(TX.vented,1);toast(TX.vented)}catch(e){}return true},
 o2f(){try{return cl(DRV.st().o2/100,0,1)}catch(e){return 1}},
 // ---- a kért nevű állapot-nézet ----
 driveState(){const g=DRV.st();let fp=100;try{fp=cl(S.fuel/Math.max(1e-9,tank())*100,0,100)}catch(e){}return{driveMode:DRV.mode(),throttlePct:Math.round(DRV.thr()*100),fuelPct:fp,oxygenPct:g.o2,ventilationLoadPct:g.vl,hydraulicTempC:g.ht,hydraulicLeakRate:g.lk}},
 info(it){try{const g=DRV.st(),m=DRV.mode();return it(TX.drive,'<span>'+TX['m_'+m]+'</span> · ×'+DRV.pf().toFixed(2))+it(TX.vent,Math.round(g.vl)+'% · '+TX.o2+' '+Math.round(g.o2)+'%')+it(TX.hyd,Math.round(g.ht)+' °C'+(g.lk>0.01?' · {i:oil} '+Math.round(g.lk*100)+'%':''))+it(TX.gas,Math.round(g.gp)+' ppm · {i:drop} '+Math.round(g.wi)+' L/min')+
  `<div style="grid-column:1/-1" class="row"><button class="du-btn du-btn--secondary b g" onclick="DRV.toggleEl()">${g.el?TX.cbBtn:TX.elBtn}</button><button class="du-btn du-btn--secondary b g" onclick="DRV.vent()">${TX.ventBtn}</button></div>`}catch(e){return''}}
};
W.DRV=DRV;
if(W.on)on('sim',real=>{try{DRV.live(real)}catch(e){try{DBG.err='drivehaz: '+(e.message||e)}catch(_){}}});
})(typeof window!=='undefined'?window:globalThis);
