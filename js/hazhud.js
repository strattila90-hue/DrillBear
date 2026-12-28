/* DrillBear™ – geológiai veszélyszintek és hidraulika-kijelző (HZH).
   • Veszélyszintek a riasztáslistának (js/drillui.js): kőzetütés (rockBurstRisk ≥ 0,5 sárga, ≥ 0,75 piros), falösszenyomódás (> 30% sárga, ≥ 75% piros),
     gáz (≥ 300 ppm sárga, ≥ 700 ppm piros), vízbetörés (> 0 L/min). A régi lámpasáv v7.44-ben megszűnt: a kezelőpanel eltakarta.
   • HYD mikro-kijelző a pult Energia-csoportjában: 35–75 °C halvány, 75–95 °C sárga, 95 °C fölött piros + szivárgás-pötty.
   • Teljesítmény: a DOM legfeljebb 10 Hz-en, és csak változáskor (egész értékek aláírása alapján) íródik. A főmenü alatt és rejtett lapnál nem fut.
   • LLSVP szeizmikus árnyék alatt a kijelzés „torzul” (~ jel a számok előtt). */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('hazhud');
const num=(v,d)=>typeof v==='number'&&isFinite(v)?v:d;
const TX={rock:'Kőzetütés-kockázat',conv:'Falösszenyomódás',gas:'Gáz',hyd:'Hidraulika',leak:'Hidraulikaszivárgás'};
const HZH={TX,HZ:10,acc:0,last:'',writes:0,risk:0,
 // a kőzetütés, falösszenyomódás és gáz szintje (0–2); a lámpák és a kamera (js/cam.js) közös küszöbei
 rockLv(r){return r>=.75?2:r>=.5?1:0},convLv(c){return c>=75?2:c>30?1:0},gasLv(p){return p>=700?2:p>=300?1:0},
 // a legnagyobb szint a három közül (a vízbetörés nem számít); az upd() teszi a HZH.risk mezőbe
 riskOf(v){return Math.max(HZH.rockLv(num(v.rockBurstRisk,0)),HZH.convLv(num(v.convergencePct,0)),HZH.gasLv(num(v.gasPPM,0)))},
 // veszélyszintek a megadott küszöbökkel: 0 = nincs, 1 = figyelmeztetés, 2 = kritikus, 3 = víz
 lamps(v){const rb=num(v.rockBurstRisk,0),cv=num(v.convergencePct,0),gp=num(v.gasPPM,0),wi=num(v.waterInflowLpm,0);
  return[{k:'rock',lv:HZH.rockLv(rb),txt:Math.round(rb*100)+'%'},{k:'conv',lv:HZH.convLv(cv),txt:Math.round(cv)+'%'},
   {k:'gas',lv:HZH.gasLv(gp),txt:Math.round(gp)+''},{k:'water',lv:wi>0?3:0,txt:Math.max(1,Math.round(wi))+''}]},
 hyd(ht,lk){ht=num(ht,35);lk=num(lk,0);return{lv:ht>95?2:ht>75?1:0,leak:ht>95||lk>.01,t:Math.round(ht),w:Math.round(Math.max(0,Math.min(1,(ht-35)/80))*100)}},
 vals(){try{const a=W.GM?GM.geoState():{},b=W.DRV?DRV.driveState():{};return Object.assign({},a,b)}catch(e){return{}}},
 sig(H,sh){return H.lv+(H.leak?'L':'')+H.t+'#'+(sh?1:0)},
 paused(){return W.GM?GM.paused():false},
 // 10 Hz-es ütemező: true, ha most kell frissíteni
 due(dt){const p=1/HZH.HZ;HZH.acc+=num(dt,0);if(HZH.acc+1e-9<p)return false;HZH.acc=Math.min(p,Math.max(0,HZH.acc-p));return true},
 // állapot -> DOM, csak változáskor
 upd(force){const v=HZH.vals(),H=HZH.hyd(v.hydraulicTempC,v.hydraulicLeakRate),sh=!!(W.ANOM&&ANOM.shadow()),s=HZH.sig(H,sh);HZH.risk=HZH.riskOf(v);
  const dom=HZH.ensure();if(!force&&s===HZH.last&&!dom.fresh)return false;HZH.last=s;HZH.writes++;HZH.render(dom,H,sh);return true},
 ensure(){const o={fresh:false};if(typeof document==='undefined'||typeof document.getElementById!=='function')return o;
  let hm=document.getElementById('hydM');const rb=document.getElementById('hydSlot')||document.getElementById('rpmBox');/* v5.83: a pult Energia-csoportjában saját helye van */
  if(!hm&&rb){hm=document.createElement('span');hm.id='hydM';hm.title=TX.hyd;hm.innerHTML='<b>HYD</b><i class="hzB"><i></i></i><span class="hzV"></span><s title="'+TX.leak+'"></s>';rb.appendChild(hm);o.fresh=true}
  o.hm=hm;return o},
 render(o,H,sh){try{
  if(o.hm){const c='hzH'+(H.lv===2?' cr':H.lv===1?' wa':'')+(H.leak?' lk':'');if(o.hm.className!==c)o.hm.className=c;const v=o.hm.querySelector&&o.hm.querySelector('.hzV'),b=o.hm.querySelector&&o.hm.querySelector('.hzB i');
   const tx=(sh?'~':'')+H.t+'°';if(v&&v.textContent!==tx)v.textContent=tx;if(b){const w=H.w+'%';if(b.style.width!==w)b.style.width=w}}}catch(e){}},
 frame(dt){if(HZH.paused())return;if(!HZH.due(dt))return;HZH.upd(false)}
};
W.HZH=HZH;
try{if(typeof document!=='undefined'&&document.createElement&&(document.head||document.body)){const st=document.createElement('style');st.id='hazhudCss';
 st.textContent=`#hydM{display:inline-flex;align-items:center;gap:3px;margin-left:2px;padding:1px 5px;border-radius:8px;border:1px solid #6e6a62;background:#141311;font:700 9.5px/1.2 var(--hd-font);font-variant-numeric:tabular-nums;color:#b8ab96;opacity:.5;flex:none;white-space:nowrap}
#hydM .hzB{display:inline-block;width:18px;height:5px;border-radius:2px;background:#2a2824;overflow:hidden}#hydM .hzB i{display:block;height:100%;width:0;background:#7cc06a}
#hydM s{display:none;width:6px;height:6px;border-radius:50%;background:#e5533a;text-decoration:none}
#hydM.wa{opacity:1;color:#ffd27a;border-color:#d9a032}#hydM.wa .hzB i{background:#f0a030}
#hydM.cr{opacity:1;color:#ff9a86;border-color:#e5533a}#hydM.cr .hzB i{background:#e5533a}#hydM.lk s{display:inline-block}
@media(max-width:400px){#hydM{padding:1px 3px}#hydM .hzB{width:12px}}`;(document.head||document.body).appendChild(typeof LAYER==='function'?LAYER(st):st)}}catch(e){}
if(W.on)on('frame',dt=>{try{HZH.frame(dt)}catch(e){try{DBG.err='hazhud: '+(e.message||e)}catch(_){}}});
})(typeof window!=='undefined'?window:globalThis);
