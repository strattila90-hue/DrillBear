/* DrillBear – kazán és gőzrendszer (fejleszthető: Műhely -> „Kazán és gőzrendszer"). v7.38 óta teljesen automata: nincs gombja és nincs kezelőablaka.
   • Tűz + nyomás: a gép magától tüzel, és ha a nyomás a névleges fölé megy, magától enged a szelepen. Hideg kazánnal lassabb a gép.
   • Szivárgás és leesett lánc: a gép magától javítja; a kazán szintjével gyorsabban.
   • Hallható gép: a „csuffogás" üteme és hangereje a terheléssel és a nyomással változik; a szelep sípol és sziszeg.
   • Látvány: nyomásmérő, lengőkar/lendkerék a gép tetején, gőzfelhők a szelepből, szivárgásból és a kéményből.
   Állapot: S.kz = {p: nyomás (1,0 = névleges), f: tűz 0..1, lk: szivárgás, au: mindig 1}; S.u.b = kazán-szint. Hiányzó mező pótolódik.
   Offline / hosszú szünet után (≥5 s egy lépésben) semmi sem romlik: a tűz és a nyomás biztonságos értékre áll, a javítás elkészül. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('steam');
const cl=(v,a,b)=>Math.max(a,Math.min(b,v));
// [név, szelep (0 egyszerű, 1 biztonsági túlnyomás-szelep, 2 nyomásszabályozó), adagoló (0 szakaszos, 1 lassú égésű, 2 folyamatos), javítás mp, intelligens vezérlő, ár]
W.BL=[['Egyszerű kazán',0,0,5,0,0],['Biztonsági szelepes kazán',1,0,4,0,4e5],['Nyomásszabályozós kazán',2,1,3,0,8e6],['Automata tüzelésű kazán',2,2,2,0,1.2e8],['Intelligens kazánvezérlő',2,2,1,1,2e9]];
const STOKE=.28; // egy adag szén ennyivel növeli a tüzet
const STM={rp:0,vl:0,rl:0,ch:0,pf:0,A:null,
 st(){if(typeof S==='undefined'||!S)return null;let o=S.kz;if(!o||typeof o!=='object'||Array.isArray(o))o=S.kz={};
  const n=(k,v)=>{if(!isFinite(o[k]))o[k]=v};n('p',.7);n('f',.6);o.lk=o.lk?1:0;o.au=1/* v7.38: mindig automata – a régi, kézire állított mentésben is */;o.p=cl(o.p,0,1.5);o.f=cl(o.f,0,1);
  if(S.u&&typeof S.u==='object'&&!isFinite(S.u.b))S.u.b=0;return o},
 lv(){try{return cl((S.u&&S.u.b)|0,0,BL.length-1)}catch(e){return 0}},
 B(){return BL[STM.lv()]},
 // a hajtómotor teljesítmény-szorzója: hideg kazánnal lassabb (a calc() szorozza)
 mult(){try{const o=S&&S.kz;if(!o||!isFinite(o.p))return 1;return .75+.25*cl(o.p/.7,0,1)}catch(e){return 1}},
 chain(){try{return !!(W.DMG&&DMG.st&&DMG.st().t)}catch(e){return false}},
 faults(){const o=STM.st();return(o&&o.lk?1:0)+(STM.chain()?1:0)},
 need(){const B=STM.B(),o=STM.st();return o&&o.lk?B[3]:STM.chain()?B[3]*1.6:0},
 active(){return typeof S!=='undefined'&&S&&(S.depth>.5||S.st!=='idle'||S.en)},
 // világkoordináta a gép helyi (méteres) pontjához
 wp(a,b){/* v8.35: a kirajzolt gép valódi helyzetéből (dőlés, csukló) */try{const M=MWV;if(BMX&&M.lw&&M.K>0){const q=M.lw(a,b);return[M.rx+(q[0]-M.cx)/M.K,M.ry+(q[1]-M.cy)/M.K]}}catch(e){}
  const d=(typeof yaw!=='undefined'&&Math.cos(yaw)<0)?-1:1,A=typeof ang!=='undefined'?ang:0,cA=Math.cos(A),sA=Math.sin(A);
  return[(typeof rx!=='undefined'?rx:S.x)+d*a*cA-b*sA,(typeof ry!=='undefined'?ry:S.depth)+d*a*sA+b*cA]},
 puff(a,b,n,o){if(typeof pr==='undefined'||!Array.isArray(pr))return;o=o||{};for(let i=0;i<n;i++){const[x,y]=STM.wp(a+(Math.random()-.5)*.3,b);const l0=(o.l||1.3)*(.7+Math.random()*.6);
   PP.du(pr,x,y,(o.vx||0)+(Math.random()-.5)*(o.sp||1.2),(o.vy==null?-2.4:o.vy)+(Math.random()-.5)*.8,l0,o.r||(3+Math.random()*3),o.col||'232,235,240')}},
 spark(a,b,n){if(typeof pr==='undefined'||!Array.isArray(pr))return;for(let i=0;i<n;i++){const[x,y]=STM.wp(a,b);PP.s(pr,'sp',x,y,(Math.random()-.3)*5,-1-Math.random()*4,.3+Math.random()*.4)}},
 // ---- a gép magától tüzel (szakaszos adagoló) ----
 stoke(){const o=STM.st();if(!o||STM.B()[2]===2||!(S.fuel>1e-6))return;o.f=cl(o.f+STOKE,0,1);STM.spark(-6.8,.9,6);STM.puff(-11,-3.8,2,{col:'90,90,95',vy:-1.8,r:3,l:1.6});try{clank(.09)}catch(e){}},
 // ---- fizika (valós idejű lépés) ----
 hard(){try{return W.FACE?FACE.hard():0}catch(e){return 0}},
 load(){const en=!!S.en,act=S.st!=='idle';return !en?0:!act?.1:(S.mode==='drill'?.7+.3*cl(STM.hard(),0,1):.45)},
 step(dt){const o=STM.st();if(!o)return;const B=STM.B(),en=!!S.en,L=STM.load(),hist=o.p;
  // tűz: kézi tüzelésnél fogy, automata adagolónál állandó
  if(B[2]===2){if(en)o.f+=(.74-o.f)*Math.min(1,dt*.8)}
  else if(en)o.f=Math.max(0,o.f-dt*(B[2]===1?.006:.012)*(.4+L*.9));
  const Pt=en?o.f*(1.45-.4*L):o.f*.25;o.p+=(Pt-o.p)*cl(dt*.45,0,1);
  // szivárgás: nyomás- és üzemanyag-veszteség, gőzsugár; az intelligens vezérlő magától lezárja
  if(o.lk){o.p=Math.max(0,o.p-.06*dt);if(S.fuel>0)S.fuel*=1-.0003*dt;STM.pf-=dt;if(STM.pf<=0){STM.pf=.18;STM.puff(-6.2,.6,1,{vy:-1.6,sp:1.6,r:2.5,l:.9,col:'210,215,225'})}}
  // szelepek: a vezérlés, a biztonsági túlnyomás-szelep és a nyomásszabályozó is magától enged
  STM.ast=(STM.ast||0)-dt;if(en&&B[2]<2&&o.f<.42&&!o.lk&&STM.ast<=0){STM.ast=1.1;STM.stoke()}
  let vent=0;if(o.p>1.0)vent=.3+Math.min(.5,(o.p-1)*3);
  if(B[1]===1){if(o.p>1.12)STM.rl=1;if(o.p<1.02)STM.rl=0;if(STM.rl)vent=Math.max(vent,.5)}
  else if(B[1]===2&&o.p>.98)vent=Math.max(vent,.35+Math.min(.4,(o.p-.98)*3));
  if(vent>0&&o.p>.05){o.p=Math.max(0,o.p-vent*dt);STM.vl+=(1-STM.vl)*Math.min(1,dt*10);if(Math.random()<dt*14)STM.puff(-9.4,-2.4,1,{vy:-3.2,sp:1.4,r:4+Math.random()*3,l:1.5})}
  else STM.vl+=(0-STM.vl)*Math.min(1,dt*6);
  // kémény: a nyomással és a terheléssel arányos füst
  if(en&&Math.random()<dt*(2+8*L*o.p)){STM.puff(-11,-3.8,1,{vy:-2.2,sp:.8,r:3,l:1.8,col:o.f>.5?'150,150,155':'80,80,86'})}
  // szivárgás és leesett lánc: a gép magától javítja, a kazán szintje szerinti idő alatt (v7.38 előtt kézzel kellett)
  const nd=STM.need();if(nd>0){STM.rp+=dt;STM.rcl=(STM.rcl||0)-dt;if(STM.rcl<=0){STM.rcl=.45;try{clank(.14)}catch(e){}STM.spark(-6.2,.6,3)}
   if(STM.rp>=nd)STM.fix()}
  else STM.rp=0},
 // a kész javítás: előbb a szivárgás, aztán a lánc
 fix(){const o=STM.st();STM.rp=0;if(o&&o.lk){o.lk=0;try{msg('{i:wrench} A gép elzárta a kazán szivárgását.',true)}catch(e){}}else if(STM.chain()){try{DMG.st().t=0;msg('{i:wrench} A gép visszatette a láncot – újra teljes sebességgel megy.',true)}catch(e){}}},
 // hosszú szünet / háttérben futás után: biztonságos állapot
 away(){const o=STM.st();if(!o)return;o.f=Math.max(o.f,.6);o.p=cl(o.p,.3,.95);for(let i=0;i<2&&STM.faults();i++)STM.fix()},
 // ---- hang ----
 aud(dt){if(typeof AC==='undefined'||!AC||typeof NB==='undefined'||!NB)return;
  if(!STM.A){const A=STM.A={};const mk=(ty,f,q)=>{const s=AC.createBufferSource();s.buffer=NB;s.loop=true;const fl=AC.createBiquadFilter();fl.type=ty;fl.frequency.value=f;fl.Q.value=q;const g=AC.createGain();g.gain.value=0;s.connect(fl);fl.connect(g);g.connect(AC.destination);s.start(Math.random());return{fl,g}};
   A.hiss=mk('highpass',2800,.7);A.ch=mk('bandpass',260,1.1);A.wo=AC.createOscillator();A.wo.type='sine';A.wo.frequency.value=900;A.wg=AC.createGain();A.wg.gain.value=0;A.wo.connect(A.wg);A.wg.connect(AC.destination);A.wo.start()}
  const A=STM.A,t=AC.currentTime,v=W.PAU&&PAU.held?0:(S.set.vol||0)/100,o=STM.st();if(!o)return;
  A.hiss.g.gain.setTargetAtTime(STM.vl*.13*v,t,.05);A.wg.gain.setTargetAtTime(STM.vl>.3&&v>0?.035*v*STM.vl:0,t,.05);A.wo.frequency.setTargetAtTime(820+STM.vl*260+o.p*180,t,.08);
  // csuffogás: ütem és hangerő a terheléssel; elektromos / reaktoros hajtásnál nincs
  const run=S.en&&(S.st!=='idle'||(typeof rate!=='undefined'&&rate>.3))&&ERA('d')<4&&v>0;STM.ch-=dt;
  if(run&&STM.ch<=0){const L=STM.load(),pw=.4+.6*cl(o.p/.8,0,1);STM.ch=(.62-.4*L)*(ERA('d')>=2?.8:1);
   A.ch.fl.frequency.setValueAtTime((ERA('d')>=2?150:230)+130*L*pw,t);A.ch.g.gain.cancelScheduledValues(t);A.ch.g.gain.setValueAtTime(0,t);A.ch.g.gain.linearRampToValueAtTime((.1+.2*L)*pw*v,t+.025);A.ch.g.gain.exponentialRampToValueAtTime(.001,t+.16)}
  else if(!run&&STM.ch<=0)STM.ch=.3},
 // ---- látvány a gép testén (helyi méter-koordináták): lendkerék + lengőkar + nyomásmérő ----
 mach(x,o){const k=S.kz;if(!k)return;const act=o.act,ph=o.ph||0,ts=o.ts||0,run=S.en?1:0,a=act?ph*6:(run?ts/240:0),lv=STM.lv(),p=k.p;
  x.save();x.lineCap='round';
  // lendkerék és hajtókar
  const cx=-9.6,cy=-2.38,r=.32;x.fillStyle='#2b2d31';x.strokeStyle='#8a8d92';x.lineWidth=.05;x.beginPath();x.arc(cx,cy,r,0,7);x.fill();x.stroke();
  x.strokeStyle='#5a5d62';x.lineWidth=.04;for(let i=0;i<3;i++){const t=a+i*2.094;x.beginPath();x.moveTo(cx,cy);x.lineTo(cx+Math.cos(t)*r*.9,cy+Math.sin(t)*r*.9);x.stroke()}
  const px=cx+Math.cos(a)*r*.8,py=cy+Math.sin(a)*r*.8,hx=-8.05+Math.cos(a)*.08;x.strokeStyle='#b9bcc2';x.lineWidth=.06;x.beginPath();x.moveTo(px,py);x.lineTo(hx,-2.38);x.stroke();
  // hengerblokk + dugattyúszár
  x.fillStyle='#3a3d42';x.fillRect(-7.9,-2.55,1.0,.34);x.fillStyle='#55585e';x.fillRect(-7.9,-2.55,1.0,.05);x.fillStyle='#d0d4d8';x.fillRect(hx-.06,-2.43,.12,.1);
  // nyomásmérő: a mutató a nyomást, a piros sáv a veszélyzónát mutatja
  const gx=-6.35,gy=-2.5,gr=.3;x.fillStyle='#e8e4d8';x.beginPath();x.arc(gx,gy,gr,0,7);x.fill();x.strokeStyle='#444';x.lineWidth=.05;x.stroke();
  x.strokeStyle='#d8412f';x.lineWidth=.06;x.beginPath();x.arc(gx,gy,gr*.72,Math.PI*(.75+1.5*(1/1.5)),Math.PI*2.25);x.stroke();
  const t=Math.PI*.75+Math.PI*1.5*cl(p/1.5,0,1)+(p>1?Math.sin(ts/40)*.03:0);x.strokeStyle='#111';x.lineWidth=.05;x.beginPath();x.moveTo(gx,gy);x.lineTo(gx+Math.cos(t)*gr*.8,gy+Math.sin(t)*gr*.8);x.stroke();
  // szelep-kerék (a magasabb szintű kazánon biztonsági szelep: piros sapka)
  x.fillStyle=lv>=1?'#c0392b':'#8a8d92';x.beginPath();x.arc(-9.4,-2.12,.12,0,7);x.fill();
  x.restore()},
 afterBuy(k){if(k!=='b')return;try{const B=STM.B();msg('{i:steam} Új kazán: '+B[0]+'.',true)}catch(e){}}};
W.STM=STM;
if(W.on){
 on('sim',real=>{try{if(real>=5)STM.away();else STM.step(Math.min(real,1))}catch(e){if(W.DBG)DBG.err='steam: '+(e.message||e)}});
 on('frame',dt=>{try{if(W.GPUB&&GPUB.off('dash'))return;/* v7.09 (d) GPU-bontás */STM.aud(Math.min(dt,.1))}catch(e){if(W.DBG)DBG.err='steam: '+(e.message||e)}});
}
if(W.setTimeout)setTimeout(()=>{try{STM.st()}catch(e){}},0);
})(typeof window!=='undefined'?window:globalThis);
