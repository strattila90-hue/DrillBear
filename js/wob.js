/* DrillUp – fúrási terhelés (WOB) vezérlése és kijelzése (v5.92). A fizika a core/physics/rop.js-ben van; ez a modul csak
   a beállítást tárolja, a pulton megjeleníti és figyelmeztet. Nem számol fizikát, csak olvas a szimulációs állapotból.
   Állapot: S.set.wba = 1 automata (alapértelmezés: a terhelés mindig az optimum, a sebesség pontosan a régi), 0 kézi;
            S.wb = a kézi relatív terhelés 0..1 (a WOB_max = 0,6·m·g arányában). Hiányzó mezők = automata (régi mentések változatlanok).
   A legutóbbi fúrási lépés eredményét az index.html step() a WOB.last objektumba írja (újrahasznosított, allokációmentes). */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('wob');
const cl=(v,a,b)=>Math.min(b,Math.max(a,v)),EN=()=>{try{return I18N.lang!=='hu'}catch(e){return false}},L=(hu,en)=>EN()?en:hu;
const UI_DT=.2,        // a pult frissítése ennyi másodpercenként (nem minden képkockán)
 WARN_GAP_MS=8000,     // a túlterhelés-figyelmeztetés legfeljebb ennyi időnként
 OVER_WARN=.1,         // ennyivel az optimum fölött figyelmeztet
 HAP_MS=[30,40,30];    // rezgésminta a figyelmeztetéshez
const AWAY_NOTE_S=60,   // ennél hosszabb távollét után jelzi, hogy a terhelés automata volt
 TX_AWAY='{i:pause} Távollét alatt a fúrási terhelés (WOB) automata volt – a kézi beállításod most újra él.';
const W_MIN=.1;        // a kézi terhelés alsó határa: 0 mellett a gép „fúrna”, de nem haladna (beragadás visszajelzés nélkül)
const WOB={
 // a legutóbbi fúrási lépés (step() tölti): v, r, wOpt, w, fWob, wearK, wobN, wobMaxN
 last:{v:0,r:0,wOpt:.75,w:.75,fWob:1,wearK:1,wobN:0,wobMaxN:0},
 auto(){try{return !(S.set&&S.set.wba===0)}catch(e){return true}},
 // a ROP.rate bemenete: negatív = automata
 // felzárkóztatás (offline/háttér) alatt automata: távollétben nincs túlterhelés, elakadás és szárfáradás (v5.93)
 cu(){try{return typeof SIM_CU!=='undefined'&&!!SIM_CU}catch(e){return false}},
 away(real){if(WOB.auto()||!(real>=AWAY_NOTE_S))return;try{msg(TX_AWAY,1)}catch(e){}},
 w(){const q=W.GMO?GMO.wob():-1;return q>=0?q:WOB.own()},// v7.86: Csendes fúrás (js/gromor.js)
 own(){if(WOB.auto()||WOB.cu())return -1;const v=typeof S!=='undefined'?S.wb:NaN;return (typeof v==='number'&&isFinite(v))?cl(v,W_MIN,1):WOB.last.wOpt},
 setAuto(on){if(typeof S==='undefined')return;S.set.wba=on?1:0;if(!on&&!(typeof S.wb==='number'&&isFinite(S.wb)))S.wb=WOB.last.wOpt;WOB._t=0;WOB.upd(true)},
 set(pct){if(typeof S==='undefined')return;S.wb=cl((+pct||0)/100,W_MIN,1);S.set.wba=0;WOB._t=0;WOB.upd(true)},
 toggle(){WOB.setAuto(!WOB.auto())},
 over(){const l=WOB.last;return l.w-l.wOpt},
 // pult-elem a Fúrás csoportban (drillui.js CDK.dock), a fordulat mellett
 chip(){const p=Math.round(WOB.own()<0?WOB.last.wOpt*100:WOB.own()*100);
  return`<span class="dWb" id="dWb" title="${L('Fúrási terhelés (WOB): a gép súlyának a fúrófejre nyomott része. AUTO = mindig az optimum. Kevesebb: lassabb, kíméli a fejet; több: kicsit gyorsabb, de a fej sokkal gyorsabban kopik.','Weight on bit (WOB): the share of the machine weight pressed onto the bit. AUTO = always optimal. Less: slower, spares the bit; more: slightly faster, but the bit wears much faster.')}">`
  +`<small class="dWbL">WOB</small><span class="dWbK"><b id="dWbV">–</b><small>kN</small></span><small id="dWbM" onclick="WOB.toggle()" onpointerdown="event.stopPropagation()">${WOB.auto()?'AUTO':L('KÉZI','MAN')}</small>`
  +`<i class="dWbG" aria-hidden="true"><i id="dWbGI"></i></i><input id="dWbI" type="range" min="${W_MIN*100}" max="100" step="5" value="${p}" aria-label="WOB" oninput="WOB.set(this.value)" onpointerdown="event.stopPropagation()">`
  +`<i class="dWbS" id="dWbS" title="${L('Stick-slip (elakadás) és fúrószár-nyomaték','Stick-slip and drill string torque')}"><i id="dWbSI"></i></i></span>`},
 _t:0,
 // írás csak változáskor (a DOM-elem őrzi az utolsó értéket)
 put(el,k,v,prop){if(!el)return;const f='_wb_'+k;if(el[f]===v)return;el[f]=v;if(prop==='className')el.className=v;else if(prop==='value')el.value=v;else if(prop==='height')el.style.height=v;else if(prop==='width')el.style.width=v;else if(prop==='title')el.title=v;else el.textContent=v},
 upd(force){if(typeof document==='undefined'||typeof document.getElementById!=='function')return;const b=document.getElementById('dWbV');if(!b)return;
  const l=WOB.last,a=WOB.auto(),own=a?l.wOpt:WOB.own(),q=W.GMO?GMO.wob():-1,wv=q>=0?q:own,ov=wv-l.wOpt;let mx=l.wobMaxN;
  if(!(mx>0)){try{mx=PHYSDATA.WOB_THRUST_FRAC*mass()*PHYSDATA.G}catch(e){mx=0}} // még nem fúrt: a gép tömegéből
  WOB.put(b,'v',String(Math.round(wv*mx/1e3)));  // N -> kN csak itt, a kijelzőn
  WOB.put(document.getElementById('dWbM'),'m',a?'AUTO':L('KÉZI','MAN'));
  const i=document.getElementById('dWbI');if(i&&(force||a))WOB.put(i,'i',String(Math.round(own*100)),'value');
  if(a)WOB.put(document.getElementById('dWbGI'),'g',Math.round(wv*100)+'%','width');  // AUTO: a csúszka helyén terhelés-sáv
  // stick-slip jelző: hossz = A, rázkódás A ≥ figyelmeztetési küszöbnél; a nyomaték (N·m -> kN·m) a súgóban
  const dg=typeof S!=='undefined'&&S.mode==='drill'&&S.st!=='idle',sl=W.SSL?SSL.last:null,sa=sl&&dg?sl.a:0,/* audit: álló gépnél a legutóbbi érték nem világít */sv=document.getElementById('dWbSI');if(sv)WOB.put(sv,'h',Math.round(sa*100)+'%','width');
  const sk=sa>=PHYSDATA.SLIP_WARN_A?' sl2':sa>0?' sl1':'';
  if(sl){const se=document.getElementById('dWbS');if(se)WOB.put(se,'t',L('Stick-slip','Stick-slip')+' '+Math.round(sa*100)+'% · '+L('nyomaték','torque')+' '+nf(sl.torqueNm/1e3,1)+'–'+nf(sl.peakNm/1e3,1)+' kN·m'+(W.SSL?' · '+L('szárfáradás','string fatigue')+' '+Math.round(SSL.f()*100)+'%':''),'title')}
  WOB.put(document.getElementById('dWb'),'c','dWb'+(a?' au':'')+(ov>OVER_WARN?' ov':ov<-OVER_WARN?' lo':'')+sk,'className')},
 // figyelmeztetés: kézi túlterhelés fúrás közben (hang + rezgés, eseményalapon)
 _warn:0,
 check(){if(typeof S==='undefined'||WOB.auto()||S.mode!=='drill'||S.st==='idle')return;if(WOB.over()<=OVER_WARN)return;const n=Date.now();if(n-WOB._warn<WARN_GAP_MS)return;WOB._warn=n;
  try{if(typeof msg==='function')msg('{i:warn} Túl nagy fúrási terhelés (WOB) – a fúrófej gyorsan kopik! Csökkentsd, vagy kapcsolj AUTO-ra.')}catch(e){}
  try{if(typeof beep==='function')beep(520,.12,.1,'sawtooth')}catch(e){}try{if(W.NAT&&NAT.hap)NAT.hap(HAP_MS)}catch(e){}},
 frame(dt){WOB._t+=dt||0;if(WOB._t<UI_DT)return;WOB._t=0;WOB.check();WOB.upd(false)}
};
W.WOB=WOB;
if(typeof document!=='undefined'&&document.head&&typeof document.createElement==='function'){try{const st=document.createElement('style');st.id='wobCss';
 st.textContent='.cdk .c-drl{flex-wrap:wrap;row-gap:3px}.cdk .c-drl>.dDr{flex:1 1 100%}.cdk .c-drl>.dWb{flex:1 1 100%;min-width:0;box-sizing:border-box}.cdk .dWb{display:flex;align-items:center;gap:4px;padding:1px 4px;border:1px solid #4a3a28;border-radius:5px;background:#120e0a;font:700 9px/12px var(--hd-font);color:#cdbfa8;white-space:nowrap}'
 +'.cdk .dWb small{font-size:7.5px;letter-spacing:.05em;color:#a89070;cursor:pointer}.cdk .dWb #dWbM{padding:0 3px;border:1px solid #5a4a32;border-radius:3px}.cdk .dWb.au #dWbM{color:#8fdc8f;border-color:#3d6b3d}'
 +'.cdk .dWb b{font-size:11px;font-variant-numeric:tabular-nums;color:#e8f6d8;min-width:22px;text-align:right}'
 +'.cdk .dWbS{position:relative;display:block;height:4px;border-radius:2px;background:#0b0806;overflow:hidden}.cdk .dWbS>i{position:absolute;left:0;top:0;bottom:0;width:0;background:#e9c46a}.cdk .dWb.sl2 .dWbS>i{background:#ff5a3a}.cdk .dWb.sl2 .dWbS{animation:dWbSh .12s linear infinite}@keyframes dWbSh{0%,100%{transform:translateX(0)}50%{transform:translateX(1px)}}@media (prefers-reduced-motion:reduce){.cdk .dWb.sl2 .dWbS{animation:none}}'+'.cdk .dWb.ov{border-color:#a33}.cdk .dWb.ov b{color:#ff8a6a}.cdk .dWb.ov input{accent-color:#e33}.cdk .dWb.lo b{color:#e9c46a}';
 document.head.appendChild(typeof LAYER==='function'?LAYER(st):st)}catch(e){}}
if(typeof on==='function')on('frame',dt=>WOB.frame(dt));
})(typeof window!=='undefined'?window:globalThis);
