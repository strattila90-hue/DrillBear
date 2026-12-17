/* DrillUp Core Quest – veszélyjelző HUD (HZH) a v5.60 L-alakú műszerfalon.
   • 4 lámpás veszélysáv a játékkép bal alsó sarkában (a jobb oldali műszeroszloptól balra, 320–400 px-es álló kijelzőn sem fed át):
     kőzetütés (rockBurstRisk ≥ 0,5 sárga, ≥ 0,75 piros), falösszenyomódás (> 30% sárga, ≥ 75% piros),
     gáz (≥ 300 ppm sárga, ≥ 700 ppm piros – koppintásra szellőztetés), vízbetörés (> 0 L/min, cián). Biztonságos állapotban rejtve.
   • HYD mikro-kijelző a fordulat-csúszka sorában: 35–75 °C halvány, 75–95 °C sárga, 95 °C fölött piros + szivárgás-pötty.
   • Teljesítmény: nincs backdrop-filter, nincs képkockánkénti gradiens; a DOM legfeljebb 10 Hz-en, és csak változáskor (egész értékek
     aláírása alapján) íródik. A főmenü alatt és rejtett lapnál nem fut. A „kevesebb mozgás” beállításnál nincs villogás.
   • LLSVP szeizmikus árnyék alatt a kijelzés „torzul” (~ jel a számok előtt). */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('hazhud');
const num=(v,d)=>typeof v==='number'&&isFinite(v)?v:d;
const TX={rock:'Kőzetütés-kockázat',conv:'Falösszenyomódás',gas:'Gáz',water:'Vízbetörés',hyd:'Hidraulika',leak:'Hidraulikaszivárgás',vent:'Koppints a szellőztetéshez',strip:'Veszélyjelzők'};
const IC={rock:'{i:warn}',conv:'{i:squeeze}',gas:'{i:cloud}',water:'{i:drop}'};
const HZH={TX,HZ:10,acc:0,last:'',writes:0,
 // lámpa-szintek a megadott küszöbökkel: 0 = rejtett, 1 = figyelmeztetés, 2 = kritikus, 'w' = víz (cián)
 lamps(v){const rb=num(v.rockBurstRisk,0),cv=num(v.convergencePct,0),gp=num(v.gasPPM,0),wi=num(v.waterInflowLpm,0);
  return[{k:'rock',lv:rb>=.75?2:rb>=.5?1:0,txt:Math.round(rb*100)+'%'},{k:'conv',lv:cv>=75?2:cv>30?1:0,txt:Math.round(cv)+'%'},
   {k:'gas',lv:gp>=700?2:gp>=300?1:0,txt:Math.round(gp)+''},{k:'water',lv:wi>0?3:0,txt:Math.max(1,Math.round(wi))+''}]},
 hyd(ht,lk){ht=num(ht,35);lk=num(lk,0);return{lv:ht>95?2:ht>75?1:0,leak:ht>95||lk>.01,t:Math.round(ht),w:Math.round(Math.max(0,Math.min(1,(ht-35)/80))*100)}},
 vals(){try{const a=W.GM?GM.geoState():{},b=W.DRV?DRV.driveState():{};return Object.assign({},a,b)}catch(e){return{}}},
 sig(L,H,sh){return L.map(l=>l.lv+':'+l.txt).join('|')+'#'+H.lv+(H.leak?'L':'')+H.t+'#'+(sh?1:0)},
 paused(){return W.GM?GM.paused():false},
 // 10 Hz-es ütemező: true, ha most kell frissíteni
 due(dt){const p=1/HZH.HZ;HZH.acc+=num(dt,0);if(HZH.acc+1e-9<p)return false;HZH.acc=Math.min(p,Math.max(0,HZH.acc-p));return true},
 // állapot -> DOM, csak változáskor
 upd(force){const v=HZH.vals(),L=HZH.lamps(v),H=HZH.hyd(v.hydraulicTempC,v.hydraulicLeakRate),sh=!!(W.ANOM&&ANOM.shadow()),s=HZH.sig(L,H,sh);
  const dom=HZH.ensure();if(!force&&s===HZH.last&&!dom.fresh)return false;HZH.last=s;HZH.writes++;HZH.render(dom,L,H,sh);return true},
 ensure(){const o={fresh:false};if(typeof document==='undefined'||typeof document.getElementById!=='function')return o;
  let st=document.getElementById('hzS');const stage=document.getElementById('stage');
  if(!st&&stage){st=document.createElement('div');st.id='hzS';st.setAttribute('role','status');st.setAttribute('aria-label',TX.strip);
   st.innerHTML=['rock','conv','gas','water'].map(k=>`<div class="hzL" data-k="${k}" title="${TX[k]}"${k==='gas'?` role="button" aria-label="${TX.gas} – ${TX.vent}"`:''}><b>${IC[k]}</b><span></span></div>`).join('');
   st.addEventListener&&st.addEventListener('pointerdown',e=>{const t=e.target&&e.target.closest&&e.target.closest('.hzL');if(t&&t.getAttribute('data-k')==='gas'&&W.DRV){e.stopPropagation&&e.stopPropagation();DRV.vent()}});
   stage.appendChild(st);o.fresh=true}
  let hm=document.getElementById('hydM');const rb=document.getElementById('hydSlot')||document.getElementById('rpmBox');/* v5.83: a pult Energia-csoportjában saját helye van */
  if(!hm&&rb){hm=document.createElement('span');hm.id='hydM';hm.title=TX.hyd;hm.innerHTML='<b>HYD</b><i class="hzB"><i></i></i><span class="hzV"></span><s title="'+TX.leak+'"></s>';rb.appendChild(hm);o.fresh=true}
  o.st=st;o.hm=hm;return o},
 render(o,L,H,sh){try{const sp=(typeof sheetT!=='undefined'&&sheetT)?1:0;
  if(o.st){let any=0;const els=o.st.children||[];for(let i=0;i<L.length;i++){const l=L[i],e=els[i];if(!e)continue;const c='hzL'+(l.lv===2?' cr':l.lv===1?' wa':l.lv===3?' wt':' off');if(e.className!==c)e.className=c;const s=e.lastChild,tx=(sh?'~':'')+l.txt;if(s&&s.textContent!==tx)s.textContent=tx;if(l.lv)any=1}
   const vis=any&&!sp?'flex':'none';if(o.st.style.display!==vis)o.st.style.display=vis}
  if(o.hm){const c='hzH'+(H.lv===2?' cr':H.lv===1?' wa':'')+(H.leak?' lk':'');if(o.hm.className!==c)o.hm.className=c;const v=o.hm.querySelector&&o.hm.querySelector('.hzV'),b=o.hm.querySelector&&o.hm.querySelector('.hzB i');
   const tx=(sh?'~':'')+H.t+'°';if(v&&v.textContent!==tx)v.textContent=tx;if(b){const w=H.w+'%';if(b.style.width!==w)b.style.width=w}}}catch(e){}},
 frame(dt){if(HZH.paused())return;if(!HZH.due(dt))return;HZH.upd(false)}
};
W.HZH=HZH;
try{if(typeof document!=='undefined'&&document.createElement&&(document.head||document.body)){const st=document.createElement('style');st.id='hazhudCss';
 st.textContent=`#hzS{position:absolute;left:8px;bottom:8px;z-index:4;display:none;gap:4px;max-width:calc(100% - 104px);flex-wrap:nowrap;pointer-events:none}
#hzS .hzL{display:flex;align-items:center;gap:3px;min-width:0;height:24px;padding:0 6px 0 4px;border-radius:12px;background:#1b1712;border:2px solid #8f7a4a;box-shadow:inset 0 0 0 1px #3c3326,0 2px 3px rgba(0,0,0,.55);color:#f0d9b0;font:700 11px/1 var(--hd-font);font-variant-numeric:tabular-nums;white-space:nowrap;pointer-events:auto}
#hzS .hzL b{font-size:12px;line-height:1}#hzS .hzL.off{display:none}
#hzS .hzL.wa{border-color:#d9a032;color:#ffd27a;background:#2a1f0e}#hzS .hzL.cr{border-color:#e5533a;color:#ff9a86;background:#2e120d;animation:hzP 1s steps(2,jump-none) infinite}
#hzS .hzL.wt{border-color:#3fb7c9;color:#a6ecf7;background:#0e2328}
@keyframes hzP{50%{border-color:#7a2a1e}}
#hydM{display:inline-flex;align-items:center;gap:3px;margin-left:2px;padding:1px 5px;border-radius:8px;border:1px solid #6e6a62;background:#141311;font:700 9.5px/1.2 var(--hd-font);font-variant-numeric:tabular-nums;color:#b8ab96;opacity:.5;flex:none;white-space:nowrap}
#hydM .hzB{display:inline-block;width:18px;height:5px;border-radius:2px;background:#2a2824;overflow:hidden}#hydM .hzB i{display:block;height:100%;width:0;background:#7cc06a}
#hydM s{display:none;width:6px;height:6px;border-radius:50%;background:#e5533a;text-decoration:none}
#hydM.wa{opacity:1;color:#ffd27a;border-color:#d9a032}#hydM.wa .hzB i{background:#f0a030}
#hydM.cr{opacity:1;color:#ff9a86;border-color:#e5533a}#hydM.cr .hzB i{background:#e5533a}#hydM.lk s{display:inline-block}
@media(max-width:400px){#hzS{gap:3px;left:6px;bottom:6px;max-width:calc(100% - 96px)}#hzS .hzL{padding:0 4px 0 3px;font-size:10px}#hydM{padding:1px 3px}#hydM .hzB{width:12px}}
@media(prefers-reduced-motion:reduce){#hzS .hzL.cr{animation:none}}`;(document.head||document.body).appendChild(typeof LAYER==='function'?LAYER(st):st)}}catch(e){}
if(W.on)on('frame',dt=>{try{HZH.frame(dt)}catch(e){try{DBG.err='hazhud: '+(e.message||e)}catch(_){}}});
})(typeof window!=='undefined'?window:globalThis);
