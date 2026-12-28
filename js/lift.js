/* DrillBear – LIFT (a volt indítóállás): állandó, fejleszthető lift a felszín és a mély megállói között. A számok: data/lift.js, a képletek:
   core/game/lift.js, a rajz: render/lift.js. Mentés: S.lf = {n: megépült megállók, s: választott megálló (0: a legmélyebb), k: ebben a megállóban áll a gép}.
   Felszín: a talapzaton megálló gépet a mágnesek a lift közepére húzzák; a LE leviszi. Lent csak jobbra lehet kihajtani; visszahajtva a gép
   újra a liftben van, a FEL és a HAZA felviszi. Amíg nincs megálló, minden a régi: a LE itt is fúr. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('lift');
const D=W.LIFTDATA,C=W.LIFTC,L=(hu,en)=>W.I18N&&I18N.lang!=='hu'?en:hu,tr=s=>W.I18N&&I18N.tr?I18N.tr(s):s;
const Q=[0,0],O={dy:0,a:0,g:0,sw:false,end:false},SH={};let tops=null;
const LIFT={O,seq:null,idle:0,told:0,mag:0,
 on(){return !!LIFT.seq},
 st(){const q=S.lf;if(!q||typeof q!=='object'||Array.isArray(q))return S.lf={n:0,s:0,k:0};if(!(Number.isInteger(q.n)&&q.n>=0&&q.n<=D.MAX_N))q.n=C.n(q.n);if(!(q.s>=0&&q.s<=q.n))q.s=0;if(!(q.k>=0&&q.k<=q.n))q.k=0;return q},
 n(){return typeof S!=='undefined'&&S&&S.lf?LIFT.st().n:0},
 tops(){return tops||(tops=LY.map(l=>l[2]))},
 k(){return S.depth>0&&S.lf?LIFT.st().k:0},
 // a gép az álló lift közepén van-e
 // a gép beállt a liftbe: a kémény és a műszerárboc behúzva, hogy a kabin zárni tudjon
 bay(){const q=LIFT.seq;return !!q&&!(q.pull&&q.k)||LIFT.inUp()&&S.st==='idle'&&Math.abs(S.x-LIFT.face()*D.NOSE)<.05&&!LIFT.busy()},
 inUp(){return LIFT.n()>0&&S.depth<=.01&&Math.abs(S.x)<=D.NOSE+.3},
 face(){try{return Math.cos(yaw)<0?-1:1}catch(e){return 1}},
 // ---- fejlesztés
 lim(){return C.reach(S.max)},
 plan(max){return C.plan(LIFT.n(),Math.min(LIFT.lim(),max?LIFT.lim():LIFT.n()+1),S.cash,LIFT.tops(),Q)},
 lamps(){const n=LIFT.n();let l=0;for(const v of D.LAMPS)if(n>=v)l++;return l},
 cost(){return typeof S!=='undefined'&&LIFT.n()<LIFT.lim()?C.price(LIFT.n()+1,LIFT.tops()):0},
 buy(max){if(typeof base==='function'&&!base())return toast(L('Fejleszteni csak a bázison lehet.','Upgrades only at base.'));if(LIFT.seq)return;
  const p=LIFT.plan(max);if(!(p[0]>0))return toast(L('Nincs elég pénzed.','Not enough money.'));
  const q=LIFT.st();S.cash=Math.max(0,S.cash-p[1]);q.n+=p[0];q.s=0;msg('{i:hoist} '+L('A lift új mélysége: ','New lift depth: ')+DPT.fmt(C.depth(q.n)));
  try{beep(660,.12,.06,'triangle');clank(.5)}catch(e){}try{save()}catch(e){}LIFT.card()},
 // ---- melyik megállóra megy, mennyibe kerül
 sel(){const q=LIFT.st();return q.s||q.n},
 pick(d){const q=LIFT.st();q.s=Math.max(1,Math.min(q.n,LIFT.sel()+d));if(q.s===q.n)q.s=0;LIFT.card()},
 at(k,f){const d=S.depth;S.depth=C.depth(k);try{return f(calc())}finally{S.depth=d}},
 fare(k){return LIFT.at(k,c=>C.fare(c.fm*PHYSDATA.DESCEND_FUEL_K,C.depth(k),c.f.p*(W.SRF?SRF.disc('fu'):1)))},
 // kibírja-e a páncél a megálló hőjét és nyomását
 safe(k){return LIFT.at(k,c=>{const h=H[S.u.h];return c.Tm<=h[1]&&c.P<=h[2]})},
 // v7.58: elbírja-e a gép a mostani állapotában (sérülés, horpadás): a terhelés ott a tartáspont alatt marad (js/crush.js)
 holds(k){if(!W.SHD||!W.WRECK||S.sbx)return true;try{return LIFT.at(k,()=>SHD.load())<WRECK.CR_HOLD}finally{SHD.load()}},
 // ---- a kabin szilárdsága (core/physics/liftshell.js): a legmélyebb megállóra épül; o: LSH.eval eredménye a k. megállónál
 shell(k){const n=Math.max(1,LIFT.n());return LSH.eval(LIFT.at(n,c=>c.P)*UNIT.GPA,LIFT.at(k,c=>c.P)*UNIT.GPA,mass(),D.STEP_M,SH)},
 // a kabin anyagfokozata és a nyomásmérő állása (0..1, logaritmikus); csak a megállók számának változásakor számol
 tn:-1,tr:0,tier(){const n=LIFT.n();if(n!==LIFT.tn){LIFT.tn=n;LIFT.tr=n?LSH.tier(LIFT.at(n,c=>c.P)*UNIT.GPA):0}return LIFT.tr},
 gk:-1,gv:0,gauge(k){if(k!==LIFT.gk){LIFT.gk=k;LIFT.gv=Math.min(1,Math.max(0,Math.log10(Math.max(1,LIFT.at(k,c=>c.P)*1e3))/5.7))}return LIFT.gv},
 pt(p){return p>=1e9?nf(p/1e9,p<1e10?1:0)+' GPa':nf(p/1e6)+' MPa'},
 specs(k){const o=LIFT.shell(k),M=LSHDATA.MAT[o.tier],r=(t,v)=>`<div><span>${t}</span><b>${v}</b></div>`;
  return `<div class="lfT">${r(L('Kabin','Cabin'),L(M.hu,M.en))}${r(L('Külső nyomás','Outside pressure'),LIFT.pt(o.p))}${r(L('Falvastagság','Wall thickness'),nf(o.wall*100)+' cm')}${r(L('Kötélterhelés','Rope load'),nf(o.load/1e6,1)+' / '+nf(o.cap/1e6)+' MN')}${r(L('Kötelek','Ropes'),o.n+' × '+nf(LSHDATA.ROPE_D*1e3)+' mm')}${r(L('Biztonsági tartalék','Safety margin'),nf(Math.min(o.sfw,o.sfr),1)+'×')}</div>`},
 // ---- menet
 down(){const k=LIFT.sel();if(!LIFT.safe(k)){toast('{i:warn} '+L('A páncél ezt a mélységet nem bírja – válassz sekélyebb megállót a LIFT tábláján.','The armor cannot take that depth – pick a shallower stop on the LIFT sign.'));return}
  if(!LIFT.holds(k)){toast('{i:warn} '+L('A sérült gépet ott összeroppantaná a nyomás. Javíttasd meg, vagy válassz sekélyebb megállót.','The pressure down there would crush the damaged machine. Repair it or pick a shallower stop.'));return}
  const p=LIFT.fare(k);if(S.cash<p){toast(L('Nincs elég pénzed.','Not enough money.')+' '+L('A lift ára: ','Lift fare: ')+ft(p));return}
  LIFT.top();if(Math.abs(S.x-LIFT.face()*D.NOSE)>.02){LIFT.pull(0);LIFT.seq.then=k;LIFT.seq.p=p}else LIFT.go(1,k,p)},
 // tankolás indulás előtt, mint a LE gombnál (index.html go)
 top(){if(!S.set.auto)return;const c=calc(),mn=c.fr*60*1.3+c.need*1.1;if(!(S.fuel<mn))return;const add=Math.max(0,Math.min(Math.min(tank(),Math.max(mn*40,mn+1))-S.fuel,Math.max(0,S.cash-LIFT.fare(LIFT.sel()))/c.f.p));if(!(add>0))return;
  S.fuel+=add;S.cash=Math.max(0,S.cash-add*c.f.p);msg('{i:fuel} '+'Automatikus tankolás: '+fk(add)+' ('+ft(add*c.f.p)+')')},
 go(dir,k,p){LIFT.still();LIFT.seq={S,dir,k,p:p||0,t:0,x:S.x,d:S.depth,sw:false,pull:false};try{aInit();if(typeof AC!=='undefined'&&AC&&AC.state==='suspended')AC.resume()}catch(e){}LIFT.snd(0)},
 // behúzás a kamrába (k ≥ 1) vagy a felszíni állásba (k = 0)
 pull(k){LIFT.still();LIFT.seq={S,dir:0,k,t:0,x:S.x,d:S.depth,sw:false,pull:true};LIFT.snd(1)},
 still(){try{if(W.GRN&&GRN.act)GRN.cancel()}catch(e){}try{if(W.ARC){ARC.pl=null;ARC.df=null}}catch(e){}try{if(W.JOY)JOY.gl=null}catch(e){}S.st='idle';S.mode='';S.bkh=0},
 // a gép a megállóban áll: hely, irány, visszaút
 set(k,f){const q=LIFT.st();q.k=k;S.x=D.NOSE*f;S.depth=C.depth(k);S.st='idle';S.mode='';S.ahd=f>0?'R':'L';S.tr=[[S.ahd,D.NOSE]];if(k)S.tr.unshift(['D',S.depth]);S.max=Math.max(S.max||0,S.depth);
  try{lastD=S.ahd;hf=f;window._fcH=f;window._rev=false}catch(e){}if(W.NET){NET.falling=false;NET.vz=0}},
 // az elsötétült képnél: átkerül a másik megállóba; lent mindig a kijárat felé (jobbra) néz
 swap(q){const f=q.dir>0?1:LIFT.face();if(q.p>0){S.cash=Math.max(0,S.cash-q.p);msg('{i:hoist} LIFT · '+DPT.fmt(C.depth(q.k))+' · '+ft(q.p),1)}if(q.dir>0&&q.k===D.MAX_N&&W.FAR&&FAR.lift()){LIFT.seq=null;O.dy=O.a=O.g=0;return}/* v7.62: a felfelé akna tetejére */LIFT.set(q.dir>0?q.k:0,f);
  try{ang=0;yaw=f>0?0:Math.PI;rx=S.x;ry=S.depth;pSX=S.x;pSY=S.depth}catch(e){}if(q.dir>0)LIFT.room(q.k);if(W.HYD){HYD.seq=null;HYD.pose=q.dir>0?1:0}
  if(q.dir<0&&W.HILL){try{HILL.e0=HILL.E(S.x);S.e0=+HILL.e0.toFixed(3);HILL._fz=false}catch(e){}}try{save()}catch(e){}},
 // a csarnok szabad tere a járatok között (kihajtásnál nem kell fúrni)
 room(k){const d=C.depth(k);if(!Array.isArray(S.tn))S.tn=[];for(const g of S.tn)if(LIFT.own(g)&&g[1]===d){g[0]=-D.NOSE;g[2]=D.HALL_W;return}S.tn.push([-D.NOSE,d,D.HALL_W,d,TNL.now()])},
 own(g){return !!g&&(g[0]===-D.NOSE&&g[2]===D.HALL_W||g[0]===-D.OLD[0]&&g[2]===D.OLD[1])&&g[1]===g[3]&&g[1]>0&&g[1]%D.STEP_M===0},
 sim(real){if(typeof S==='undefined'||!S)return;const q=LIFT.seq;
  if(q){if(q.S!==S){LIFT.seq=null;return}q.t+=real;S.st='idle';S.mode='';
   if(q.pull){const u=Math.min(1,q.t/D.T_PULL),e=u*u*(3-2*u),f=q.f||(q.f=LIFT.face());S.x=q.x+(D.NOSE*f-q.x)*e;if(q.k)S.depth=q.d+(C.depth(q.k)-q.d)*e;LIFT.mag=1;if(u>=1){LIFT.seq=null;LIFT.set(q.k,f);if(q.then){LIFT.go(1,q.then,q.p);return}LIFT.snd(2);if(!q.k)LIFT.tell()}return}
   C.ride(q.t,q.dir,O);LIFT.mag=1;if(O.sw&&!q.sw){q.sw=true;LIFT.swap(q)}if(O.end){LIFT.seq=null;O.dy=O.a=O.g=0;LIFT.snd(2);if(q.dir<0)try{msg('{i:sun} Hazaértél a bázisra!')}catch(e){}}return}
  LIFT.mag=Math.max(0,LIFT.mag-real);const n=LIFT.n();if(!n)return;const l=LIFT.st();
  if(S.depth<=.01){l.k=0;const c=S.x-LIFT.face()*D.NOSE;/* a felszínen: a talapzaton megállt, fekvő gép */
   if(S.st==='idle'&&Math.abs(c)<=D.PULL+.01&&Math.abs(c)>.02&&!LIFT.busy()){if((LIFT.idle+=real)>=D.WAIT_S){LIFT.idle=0;LIFT.pull(0)}}else LIFT.idle=0;return}
  if(l.k&&S.x===D.OLD[0]&&S.depth===C.depth(l.k)){LIFT.set(l.k,1);LIFT.room(l.k)}/* v7.56-os mentés: a gép a szélesebb kabin közepére */
  if(l.k){if(Math.abs(S.depth-C.depth(l.k))>D.HALL_H||S.x>D.HALL_W||S.x<-D.HALL_W)l.k=0;return}
  if((S.st==='L'||S.st==='R')&&!(W.NET&&NET.falling)&&!(W.ARC&&ARC.pl)){const k=C.near(S.x,S.depth,n);if(k&&Math.abs(S.x-LIFT.face()*D.NOSE)<=1.5)LIFT.pull(k)}},
 busy(){return !!(W.HYD&&(HYD.seq||HYD.pose>=.5)||W.WIN&&WIN.on()||W.SFP&&SFP.on()||W.NET&&NET.falling||W.DMG&&DMG.busy&&DMG.busy()||W.GRN&&(GRN.act||GRN.piv))},
 tell(){if(LIFT.told||!LIFT.n())return;LIFT.told=1;toast('{i:hoist} '+L('A gép a liftben áll – a LE gomb leviszi: ','The machine is in the lift – DOWN takes it to ')+DPT.fmt(C.depth(LIFT.sel()))+' · '+ft(LIFT.fare(LIFT.sel())))},
 // a step() elején: igaz = a lift tartja a gépet (nem esik, nem fúr)
 step(){return !!LIFT.seq||!!(S.lf&&S.lf.k&&S.st==='idle'&&LIFT.k())},
 // irányparancs; igaz = a lift kezeli
 cmd(s){if(typeof S==='undefined'||!S.lf||!LIFT.n())return false;if(LIFT.seq)return true;if(s==='idle')return false;
  if(LIFT.k()){if(s==='U'||s==='H'){LIFT.go(-1,LIFT.k());return true}if(s==='R')return false;toast('{i:hoist} '+L('A liftből lent csak jobbra lehet kihajtani.','Down here you can only drive out of the lift to the right.'));return true}
  if(S.depth<=.01&&!LIFT.busy()&&Math.abs(S.x-LIFT.face()*D.NOSE)<=D.PULL+.01){if(s==='D'){LIFT.down();return true}if(s==='H'){toast(L('Már a bázison vagy.','You are already at base.'));return true}}return false},
 wrap(){if(LIFT.wr||typeof W.go!=='function')return;const g0=W.go;W.go=function(s){if(LIFT.cmd(s))return;return g0.apply(this,arguments)};LIFT.wr=1},
 dy(){return LIFT.seq&&!LIFT.seq.pull?O.dy:0},
 snd(i){try{if(!W.MX)return;if(i===0){clank(.5);MX.hum(48,96,1.1,.12,8,.15);MX.thud(.3,60)}else if(i===1)MX.hum(90,210,.8,.08,12,.1);else{clank(.6);hiss(.3);MX.thud(.35,55)}}catch(e){}},
 // ---- kártya (a tábla koppintására; a keret: js/surface.js showCard)
 card(){if(W.SRF)SRF.showCard('lift')},
 html(){const n=LIFT.n(),k=LIFT.sel(),lim=LIFT.lim(),b=typeof base!=='function'||base(),one=LIFT.cost();LIFT.plan(1);const c=Q[0],s=Q[1],sm=t=>`<small>${t}</small>`,bt=(on,t,ok)=>`<button class="du-btn du-btn--secondary b g${ok&&/buy/.test(on)?' ntf':''}" ${ok?'':'disabled'} onclick="${on}">${t}</button>`;
  let h=`<div class="srh"><b>{i:hoist} ${tr('LIFT')}</b><button class="du-btn du-btn--secondary du-btn--icon du-btn--compact srx" aria-label="${L('Bezár','Close')}" onclick="SRF.close()">{i:close}</button></div>`;
  if(n)h+=`<div class="srv lfS"><button class="du-btn du-btn--secondary du-btn--icon" aria-label="${L('Sekélyebb megálló','Shallower stop')}" ${k>1?'':'disabled'} onclick="LIFT.pick(-1)">{i:arrU}</button><span><b>${DPT.fmt(C.depth(k))}</b><small>${L('Menetdíj: ','Fare: ')}${ft(LIFT.fare(k))}</small></span><button class="du-btn du-btn--secondary du-btn--icon" aria-label="${L('Mélyebb megálló','Deeper stop')}" ${k<n?'':'disabled'} onclick="LIFT.pick(1)">{i:arrD}</button></div>`;
  else h+=`<div class="mu">${L('Állandó lift a mélybe: két-három másodperc alatt lent vagy, és felfelé is visz.','A permanent lift into the deep: you are down in two or three seconds, and it takes you up as well.')}</div>`;
  if(n<lim){h+=`<div class="row" style="margin-top:8px">${bt('LIFT.buy(0)','{i:arrU} '+DPT.fmt(C.depth(n+1))+sm(ft(one)),b&&S.cash>=one)}${c>1?bt('LIFT.buy(1)','{i:arrU} '+DPT.fmt(C.depth(n+c))+sm(ft(s)),b):''}</div>`}
  else if(n<D.MAX_N)h+=`<div class="mu">${L('A következő szakasz akkor építhető, ha a gép már járt ilyen mélyen: ','The next section can be built once the machine has been this deep: ')}${DPT.fmt(C.depth(n+1))}</div>`;
  if(W.FAR&&FAR.st().brk)h+=`<div class="row" style="margin-top:8px">${bt('FAR.ride()','{i:globe} '+(FAR.side()?L('Innenső oldal','Near side'):L('Túloldal','Far side')),b)}</div>`;/* v7.62: átjárás a Föld két oldala között */
  return n?h+LIFT.specs(k):h}/* az adatok a gombok alatt: alacsony kijelzőn a vásárlás görgetés nélkül elérhető */
};
W.LIFT=LIFT;
if(W.on){on('sim',r=>{try{if(r>0||LIFT.seq)LIFT.sim(r)}catch(e){LIFT.seq=null;O.dy=O.a=O.g=0;if(W.DBG)DBG.err='lift: '+(e.message||e)}});
 on('frame',()=>{if(!LIFT.wr)LIFT.wrap()})}
})(typeof window!=='undefined'?window:globalThis);
