/* DrillUp – kőzetelakadás (stick-slip) és szárfáradás: állapot, törés, figyelmeztetés (v5.93).
   A fizika a core/physics/stickslip.js-ben van (SLIP.eval); az index.html step() a legutóbbi fúrási lépés eredményét
   az SSL.last objektumba írja (újrahasznosított), és a fúrt táv után meghívja az SSL.fatigue(dist)-et.
   Állapot: S.ssf = a fúrószár fáradása 0..1 (hiányzó/hibás mező = 0). 1-nél a szár eltörik: a fej 100%-ra kopik,
   a gép megáll (a meglévő BIT.broken/BIT.stop folyamat), csere vagy javítás a bázison – ekkor S.ssf = 0.
   Automata WOB mellett nincs túlterhelés, így nincs elakadás és fáradás sem. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('slip');
const cl=(v,a,b)=>Math.min(b,Math.max(a,v)),EN=()=>{try{return I18N.lang!=='hu'}catch(e){return false}},L=(hu,en)=>EN()?en:hu;
const WARN_GAP_MS=10000,   // figyelmeztetések legfeljebb ennyi időnként
 HAP_SLIP=[20,30,20,30,20],HAP_BREAK=[80,60,160];
const TX={
 slip:'{i:warn} Stick-slip: a fúrószár akadozva forog – csökkentsd a fúrási terhelést (WOB), vagy kapcsolj AUTO-ra!',
 fat:'{i:warn} A fúrószár kritikusan kifáradt – hamarosan eltörik! Csökkentsd a terhelést, és cseréld vagy javítsd a fejet a bázison.',
 brk:'{i:blast} A fúrószár eltört a stick-slip rezgéstől – a fúrás leállt. Menj haza ({i:home}), és cseréld vagy javítsd a fúrófejet.'};
const SSL={
 TX,
 // a legutóbbi fúrási lépés (step() tölti): a, h, kRpm, vK, wearK, torqueNm, peakNm, rpmDrop, fatPerM
 last:{a:0,h:0,kRpm:1,vK:1,wearK:1,torqueNm:0,peakNm:0,rpmDrop:0,fatPerM:0},
 f(){if(typeof S==='undefined')return 0;const v=S.ssf;if(typeof v!=='number'||!isFinite(v))S.ssf=0;else if(v<0||v>1)S.ssf=cl(v,0,1);return S.ssf},
 _w:0,_wf:0,
 // a fúrt táv után (csak fúrásnál, lávában nem)
 fatigue(dist){if(typeof S==='undefined'||!(dist>0))return;const k=SSL.last.fatPerM;if(!(k>0))return;const f0=SSL.f(),f1=Math.min(1,f0+k*dist);S.ssf=f1;
  const n=Date.now();
  if(f0<PHYSDATA.SLIP_WARN_F&&f1>=PHYSDATA.SLIP_WARN_F&&n-SSL._wf>WARN_GAP_MS){SSL._wf=n;try{msg(TX.fat)}catch(e){}try{if(typeof alarm3==='function')alarm3()}catch(e){}SSL.hap(HAP_SLIP)}
  if(f1>=1&&f0<1)SSL.brk()},
 brk(){try{S.hw=100;S.st='idle';S.mode='';msg(TX.brk);if(typeof scr==='function')scr(.7,2600,300,.9,1);if(typeof alarm3==='function')alarm3()}catch(e){}SSL.hap(HAP_BREAK)},
 hap(p){try{if(W.NAT&&NAT.hap)NAT.hap(p)}catch(e){}},
 reset(){if(typeof S!=='undefined')S.ssf=0;SSL.last.a=0},
 // elakadás-figyelmeztetés (képkockánként hívva, de csak 0,2 s-onként dolgozik)
 _t:0,
 frame(dt){SSL._t+=dt||0;if(SSL._t<.2)return;SSL._t=0;if(typeof S==='undefined'||S.mode!=='drill'||S.st==='idle')return;
  if(SSL.last.a>=PHYSDATA.SLIP_WARN_A){const n=Date.now();if(n-SSL._w>WARN_GAP_MS){SSL._w=n;try{msg(TX.slip)}catch(e){}try{if(typeof scr==='function')scr(.35,700,180,.5,0)}catch(e){}SSL.hap(HAP_SLIP)}}},
 // a Fúrófej-lap sora
 lineHTML(){const f=SSL.f()*100;return`<div class="mu">${L('Szárfáradás','Drill string fatigue')}: <b class="${f>=75?'bad':''}">${nf(f,1)}%</b>${f>0?' · '+L('fejcserénél / javításnál nullázódik','resets on bit replacement / repair'):''}</div>`},
 // a meglévő fúrófej-műveletek kiegészítése (rpm.js mintájára, a bits.js érintetlen)
 hook(){const B=W.BIT;if(!B||B._ssl)return;B._ssl=1;
  const ins=B.install,rep=B.repair,ab=B.afterBuy,rs=B.reset,ln=B.line;
  B.install=function(i){const h0=S.hf,w0=S.hw;const r=ins.apply(B,arguments);if(S.hf!==h0||S.hw!==w0)SSL.reset();return r};
  B.repair=function(i){const w0=i<0?S.hw:-1;const r=rep.apply(B,arguments);if(i<0&&w0>0&&S.hw===0)SSL.reset();return r};
  B.afterBuy=function(k){const r=ab.apply(B,arguments);if(k==='f')SSL.reset();return r};
  B.reset=function(){const r=rs.apply(B,arguments);SSL.reset();return r};
  B.line=function(){return ln.apply(B,arguments)+SSL.lineHTML()}}
};
W.SSL=SSL;
SSL.hook();
if(typeof on==='function')on('frame',dt=>{SSL.hook();SSL.frame(dt)});
})(typeof window!=='undefined'?window:globalThis);
