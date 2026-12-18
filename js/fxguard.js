/* DrillUp – effekt-őr (v7.16). Ha egy utóeffekt (makett-homály, bloom) képkockánkénti ideje tartósan a célidő felét
   (FXGDATA.HALF) meghaladja, egy lépcsővel visszaveszi (homály: kisebb homály-kép, majd ki; bloom: ki), és naplózza, mit és miért.
   A lépés után FXGDATA.SETTLE_MS-ig figyeli a képkockaidőt: ha nem javult (a mért idő valójában a böngésző addig felgyűlt
   rajzmunkája volt, nem az effekté), visszaállítja az effektet, és azt is naplózza – így nincs csendes, hatástalan minőségromlás.
   A visszavétel a munkamenetre szól; a Beállításokban egy gombbal visszaállítható (FXG.reset).
   Képkockánként nincs foglalás: tipizált tömbök, a napló csak lépéskor ír. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('fxguard');
const D=W.FXGDATA,NE=2,TILT=0,BLOOM=1;
const NM=Object.freeze(['makett-homály/tilt-shift','bloom']);
const now=()=>{try{return W.performance?performance.now():Date.now()}catch(e){return 0}};
const FXG={TILT,BLOOM,NM,
 lv:new Uint8Array(NE),     // 0 teljes, 1 visszavett, 2 ki (bloom: 1 = ki)
 ms:new Float64Array(NE),   // az effekt költségének mozgóátlaga (ms/képkocka)
 cur:new Float64Array(NE),  // a mostani képkocka gyűjtője
 over:new Uint16Array(NE),
 bad:new Uint8Array(NE),    // 1: kipróbálva, nem ez volt az ok – a munkamenetben nem nyúl hozzá
 fe:0,                      // a képkockaköz mozgóátlaga (ms)
 tr:-1,trT:0,trF:0,trL:0,   // folyamatban lévő próba: effekt, eltelt idő, előtte mért képkockaidő, előző szint
 t0:0,lt:0,
 w:0,wT:-1e9,              // a világkép felgyűlt rajzmunkájának mozgóátlaga (ms) és az utolsó naplózás ideje
 // mérés: FXG.b() … FXG.e(i) egy effekt körül (képkockánként néhány performance.now)
 b(){FXG.t0=now()},
 e(i){const d=now()-FXG.t0;if(d>0&&d<1e3)FXG.cur[i]+=d},
 /* a homály előtti 1 képpontos olvasás ideje: a böngésző addig felgyűlt rajzmunkája (a világkép), nem effekt – nem vehető vissza, csak naplózza */
 we(){FXG.wait(now()-FXG.t0)},
 wait(d){if(d>=0&&d<1e3)FXG.w+=(d-FXG.w)*D.EMA_A},
 tiltOff(){return FXG.lv[TILT]>=2},
 tiltK(){return FXG.lv[TILT]===1?D.TILT_DS_K:1},
 bloomOff(){return FXG.lv[BLOOM]>=1},
 half(){let p=1000/60;try{if(W.Gov&&Gov.per)p=Gov.per(true)}catch(e){}return p*D.HALF},
 log(i,what,a,b){try{if(W.DLOG&&DLOG.add)DLOG.add(DLOG.C.FXG,Math.round(a*10)/10,Math.round(b*10)/10,NM[i]+': '+what)}catch(e){}},
 /* képkockánként egyszer (HDFX.post végén); a képkockaközt maga méri */
 end(fi){const A=D.EMA_A,t=now(),fm=fi===undefined?(FXG.lt>0?t-FXG.lt:0):fi;FXG.lt=t;/* fi: csak tesztnek (modellezett képkockaköz) */if(fm>0&&fm<1e3)FXG.fe+=(fm-FXG.fe)*(FXG.fe>0?A:1);
  for(let i=0;i<NE;i++){FXG.ms[i]+=(FXG.cur[i]-FXG.ms[i])*A;FXG.cur[i]=0}
  if(W.GPUB&&GPUB.on)return;/* a GPU-bontás saját szakaszai alatt nem lép */
  if(FXG.tr>=0){if(fm>0&&fm<1e3)FXG.trT+=fm;if(FXG.trT<D.SETTLE_MS)return;const i=FXG.tr;FXG.tr=-1;
   if(FXG.fe<=FXG.trF*D.IMPROVE)FXG.log(i,'megtartva, a képkockaidő javult / kept, frame time improved',FXG.fe,FXG.trF);
   else{FXG.lv[i]=FXG.trL;FXG.bad[i]=1;FXG.log(i,'visszaállítva, nem ez volt a lassulás oka (felgyűlt rajzmunka) / restored, not the cause (pending raster work)',FXG.fe,FXG.trF)}
   return}
  const h=FXG.half();
  if(FXG.w>h&&t-FXG.wT>D.WAIT_LOG_MS){FXG.wT=t;try{if(W.DLOG&&DLOG.add)DLOG.add(DLOG.C.FXG,Math.round(FXG.w*10)/10,Math.round(h*10)/10,'a világkép felgyűlt rajzmunkája (nem effekt, nem vehető vissza) / pending world raster work (not an effect)')}catch(e){}}
  for(let i=0;i<NE;i++){if(FXG.bad[i]||FXG.lv[i]>=D.MAXL[i]){FXG.over[i]=0;continue}
   if(FXG.ms[i]>h){if(++FXG.over[i]>=D.N_OVER){FXG.over[i]=0;FXG.tr=i;FXG.trT=0;FXG.trF=FXG.fe;FXG.trL=FXG.lv[i];const c=FXG.ms[i];FXG.lv[i]++;FXG.ms[i]=0;
     FXG.log(i,FXG.lv[i]>=D.MAXL[i]?'kikapcsolva / switched off':'visszavéve / reduced',c,h);return}}
   else FXG.over[i]=0}},
 reset(){FXG.lv.fill(0);FXG.bad.fill(0);FXG.over.fill(0);FXG.ms.fill(0);FXG.tr=-1;try{if(W.DLOG&&DLOG.add)DLOG.add(DLOG.C.FXG,0,0,'visszaállítva a játékos kérésére / reset by the player')}catch(e){}},
 any(){for(let i=0;i<NE;i++)if(FXG.lv[i])return true;return false},
 setHTML(){const en=(()=>{try{return!!(W.I18N&&I18N.lang==='en')}catch(e){return false}})(),L=(h,e)=>en?e:h;
  return '<button class="du-btn du-btn--secondary b g" style="width:100%" onclick="FXG.reset();this.textContent=\''+L('Effektek visszaállítva','Effects restored')+'\'">{i:refresh} '+
   L('Visszavett effektek visszaállítása','Restore reduced effects')+(FXG.any()?' ('+L('van visszavett','some reduced')+')':'')+'</button>'}
};
W.FXG=FXG;
})(typeof window!=='undefined'?window:globalThis);
