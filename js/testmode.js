/* Drill Up – v7.25.2: a Műhely Tesztüzeme (tulajdonos 2026-12-21, docs/TERV_v7252.md; adatok: data/testmode.js).
   • Csak Sandbox módban (SBX.on()) érhető el; éles játékban nincs gomb, és a modul semmit nem csinál.
   • Belépéskor a Sandbox-világ egyszer elmentődik, utána a mentés tiltva (W.SAVE_LOCK) – a Tesztüzem állapota sosem kerül mentésbe.
   • Szintváltás ingyen (fel / le): minden alkatrész és a lánctalp, a legalsó és a legfelső szintig; pénz nem változik.
   • Hőcsúszka 0–1300 °C: a gép azonnal azon a hőn izzik (GLW.snap). A végponton (HOLD_S után) indul az olvadás és a robbanás
     (core/physics/meltdown.js, rajz: js/meltfx.js) – csak a Műhely valódi gépnézetében.
   • Kilépés / Visszaállítás: az oldal újratölt a belépés előtti mentésből (mint a SBX.enter/exit); a normál játék mentését nem érinti.
   Képkockánként nincs foglalás (a feliratok csak értékváltozáskor frissülnek). */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('testmode');
const D=W.TSTDATA,KEY='drillup1';
const L=(hu,en)=>{try{return W.I18N&&I18N.lang!=='hu'?en:hu}catch(e){return hu}};
const cl=(v,a,b)=>v<a?a:v>b?b:v;
const ic=n=>W.ICN?ICN(n):'';
const $=id=>{try{return typeof document!=='undefined'&&document.getElementById?document.getElementById(id):null}catch(e){return null}};
const TST={on:false,T:D.T_AMB_C,hold:0,pre:null,ph:0,shown:NaN,bt:0,
 can(){return !!(W.SBX&&SBX.on())},
 // olvadás vagy robbanás fut (a csúszka és a szintváltás ilyenkor zárva)
 busy(){return !!(W.MELT&&MELT.t>=0)},
 enter(){if(TST.on||!TST.can())return;try{if(typeof save==='function')save()}catch(e){}
  try{TST.pre=W.localStorage?W.localStorage.getItem(KEY):null}catch(e){TST.pre=null}
  W.SAVE_LOCK=1;TST.on=true;TST.hold=0;TST.ph=0;TST.T=D.T_AMB_C;if(W.GLW)GLW.snap(TST.T);if(W.MELT)MELT.reset();if(W.MFX)MFX.reset();
  if(W.BP){BP.sub='g'}TST.badge();try{if(typeof view==='function')view()}catch(e){}},
 // kilépés és visszaállítás: újratöltés a belépés előtti mentésből (a mentés-tiltás marad, így semmi nem íródik felül)
 exit(){if(!TST.on)return;W.SAVE_LOCK=1;try{location.reload()}catch(e){}},
 // a kiválasztott modul szintje egy lépéssel (d = +1 / −1), ingyen
 lv(d){if(!TST.on||TST.busy()||!W.BP)return false;const k=BP.sel,s=d>0?1:-1;
  if(k==='l'){if(!W.TRK)return false;const o=TRK.st(),M=TRK.MAT,n=cl(o.m+s,0,M.length-1);if(n===o.m)return false;if(M[n].ash)o.ash=1;if(o.own.indexOf(n)<0)o.own.push(n);o.m=n}
  else{const p=BP.part(k);if(!p)return false;const mx=p.t().length-1,i=S.u[k]||0,n=cl(i+s,0,mx);if(n===i)return false;S.u[k]=n;if(k==='f'){S.hf=n;S.hw=0}if(k==='h')S.hp=100;
   try{if(typeof tank==='function'&&S.fuel>tank())S.fuel=tank()}catch(e){}}
  if(W.MFX)MFX.dirty=1;try{if(typeof view==='function')view()}catch(e){}return true},
 // a szint és a határai a kiválasztott modulnál: [szint, legnagyobb]
 lvOf(k){if(k==='l'){if(!W.TRK)return[0,0];return[TRK.st().m,TRK.MAT.length-1]}const p=W.BP&&BP.part(k);if(!p)return[0,0];return[S.u[k]||0,p.t().length-1]},
 // hőcsúszka (°C)
 heat(v){if(!TST.on||TST.busy())return;TST.T=cl(Math.round(+v||0),D.T_MIN,D.T_MAX);if(W.GLW)GLW.snap(TST.T);if(W.MFX)MFX.dirty=1;TST.hold=0;TST.lab(TST.T)},
 lab(t){const r=Math.round(t);if(r===TST.shown)return;TST.shown=r;const e=$('tstTv');if(e)e.textContent=r+' °C'},
 melt(){if(!W.MELT||TST.busy())return;MELT.start();TST.ph=1;if(W.MFX)MFX.begin();const h=$('tstH');if(h)h.disabled=true;try{if(typeof hiss==='function')hiss(1.6)}catch(e){}},
 // képkockánként (dt s): végpont-tartás, fázisóra, kijelzett hő, robbanás-hang, jelvény
 frame(dt){if(!TST.on)return;dt=cl(+dt||0,0,D.MAX_DT);TST.bt+=dt;if(TST.bt>1){TST.bt=0;TST.badge()}
  if(!TST.busy()){if(TST.T>=D.T_MAX){TST.hold+=dt;if(TST.hold>=D.HOLD_S)TST.melt()}else TST.hold=0}
  else{MELT.adv(dt);const T=MELT.temp(MELT.t),ph=MELT.phase(MELT.t);if(W.GLW)GLW.snap(T);TST.lab(T);
   if(ph!==TST.ph){const p0=TST.ph;TST.ph=ph;if(ph===3&&p0<3)TST.boom();if(ph===4)TST.done()}}
  if(W.MFX)MFX.frame(dt)},
 boom(){try{if(typeof scr==='function')scr(1.8,900,70,.7,1)}catch(e){}try{if(typeof clank==='function')clank(.6)}catch(e){}try{if(W.NAT&&NAT.hap)NAT.hap([60,40,200])}catch(e){}},
 // nyugalom: a Visszaállítás gomb megjelenik
 done(){try{if(typeof view==='function')view()}catch(e){}},
 // ---- felület ----
 // belépő gomb a Műhely modul-sorában (csak Sandboxban, és ha még nincs bekapcsolva)
 btn(){if(!TST.can()||TST.on)return'';return`<button class="du-btn du-btn--secondary b tstIn" onclick="TST.enter()">${ic('flask')}<span>${L('Tesztüzem','Test mode')}<small>${L('ingyenes szintváltás, hőpróba','free levels, heat test')}</small></span></button>`},
 // a fejlesztés gomb helyén: Szint fel / Szint le, alatta a hőcsúszka
 ctl(k){if(!TST.on)return'';const q=TST.lvOf(k),b=TST.busy(),ph=b?MELT.phase(MELT.t):0;
  if(ph===4||ph===3)return`<div class="tstC"><button class="du-btn du-btn--primary b tstR" onclick="TST.exit()">${ic('undo')}<span>${L('Visszaállítás','Restore')}</span></button></div>`;
  const pc=v=>(v/D.T_MAX*100).toFixed(2)+'%';let mk='';for(const m of D.MARKS)mk+=`<i class="tstM" style="left:${pc(m[0])}"><b>${m[0]} °C</b>${L(m[1],m[2])}</i>`;
  return`<div class="tstC"><div class="tstLv"><button class="du-btn du-btn--secondary b" ${q[0]>0&&!b?'':'disabled'} onclick="TST.lv(-1)">${ic('down')}<span>${L('Szint le','Level down')}</span></button><button class="du-btn du-btn--primary b" ${q[0]<q[1]&&!b?'':'disabled'} onclick="TST.lv(1)">${ic('up')}<span>${L('Szint fel','Level up')}</span></button></div>`+
   `<div class="tstHt"><div class="tstHl"><span>${ic('flame')} ${L('Hőpróba','Heat test')}</span><b id="tstTv">${Math.round(b?MELT.temp(MELT.t):TST.T)} °C</b></div><input id="tstH" type="range" min="${D.T_MIN}" max="${D.T_MAX}" step="${D.T_STEP}" value="${TST.T}" ${b?'disabled':''} oninput="TST.heat(this.value)" aria-label="${L('Hőmérséklet','Temperature')}"><div class="tstMk">${mk}</div>`+
   `<div class="mu tstNt">${L('A csúszka végén (1300 °C) a gép megolvad és felrobban – csak itt, a Műhelyben. A mentett játékot nem érinti.','At the end of the slider (1300 °C) the machine melts and explodes – only here in the Workshop. Your saved game is not affected.')}</div></div></div>`},
 // felső sáv: „TESZTÜZEM” jelvény + Kilépés
 badge(){if(typeof document==='undefined'||!document.getElementById)return;let b=$('tstB');
  if(TST.on&&!b){const t=$('top');if(!t)return;b=document.createElement('span');b.id='tstB';b.className='tstB';b.innerHTML=`${ic('flask')} ${L('TESZTÜZEM','TEST MODE')} <button class="du-btn du-btn--compact tstX" onclick="TST.exit()">${L('Kilépés','Exit')}</button>`;
   const br=t.querySelector&&t.querySelector('.brand');if(br&&br.after)br.after(b);else t.appendChild(b)}
  else if(!TST.on&&b&&b.remove)b.remove()}
};
W.TST=TST;
if(typeof document!=='undefined'&&document.createElement&&document.head){const st=document.createElement('style');st.textContent=`
.tstIn{width:100%;margin-top:8px;display:flex;gap:8px;align-items:center;justify-content:center}.tstIn small{display:block;font-weight:400;opacity:.75;font-size:11px}
.tstB{margin-left:8px;padding:2px 4px 2px 8px;border-radius:8px;background:#4a1f12;color:#ffc9a0;font:bold 10px var(--hd-font);letter-spacing:.05em;border:1px solid #ff8a4a;align-self:center;display:inline-flex;gap:6px;align-items:center}
.tstX{background:#ff8a4a;color:#2a1208;border:0;border-radius:6px;font:bold 10px var(--hd-font);padding:3px 7px;cursor:pointer}
.tstC{margin-top:8px;display:flex;flex-direction:column;gap:10px}.tstLv{display:flex;gap:8px}.tstLv button{flex:1}.tstR{width:100%}
.tstHt{padding:8px 10px 6px;border-radius:10px;background:rgba(0,0,0,.25);border:1px solid #4a3a28}.tstHl{display:flex;justify-content:space-between;align-items:center;font-weight:700}.tstHl b{color:#ffb060;font-size:16px}
#tstH{width:100%;margin:8px 0 2px;accent-color:#ff8a3a}.tstMk{position:relative;height:30px;font-size:10px;color:#c8b090}
.tstM{position:absolute;top:0;transform:translateX(-50%);font-style:normal;text-align:center;white-space:nowrap;border-left:0}.tstM:before{content:'';position:absolute;left:50%;top:-6px;width:2px;height:6px;background:#ff8a3a}.tstM b{display:block;color:#ffb060}
.tstNt{font-size:11px;margin-top:4px}.bpcv.tstV{background:#12161c}`;(document.head||document.body).appendChild(typeof LAYER==='function'?LAYER(st):st)}
if(typeof W.on==='function')W.on('frame',dt=>{try{TST.frame(dt)}catch(e){if(W.DBG)DBG.err='testmode: '+(e.message||e)}});
})(typeof window!=='undefined'?window:globalThis);
