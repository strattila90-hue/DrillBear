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
/* v7.18: a rajzmunka-őr lépései (FXGDATA.W_STEPS sorrendjében) és naplószövegeik (HU / EN; a DLOG RG-sora) */
const WS=D.W_STEPS||Object.freeze(['tun','deb']),NW=WS.length,WDG=D.W_DIAG||Object.freeze([]);
/* v7.19 K0 D5: lépésenként diagnosztikai-e (csak napló, mindig visszaáll) */
const WDI=new Uint8Array(NW);for(let i=0;i<NW;i++)WDI[i]=WDG.indexOf(WS[i])>=0?1:0;
/* naplószövegek kulcs szerint: [0] lépés indul, [1] megtartva, [2] visszaállítva – nem ez volt, [3] visszaállítva – tartósan alacsony,
   v7.19 K0 D5 (diagnosztikai lépés): [4] a próba alatt javult – visszaállítva, [5] nem javult – visszaállítva */
const WTK=Object.freeze({
 tun:Object.freeze(['járatfal-minta visszavéve / tunnel wall texture reduced','járatfal-minta megtartva, a képkockaidő javult / tunnel texture kept, frame time improved','járatfal-minta visszaállítva, nem ez volt az ok / tunnel texture restored, not the cause','járatfal-minta visszaállítva, a rajzmunka tartósan alacsony / tunnel texture restored, raster work stays low']),
 deb:Object.freeze(['közvetlen járattörmelék visszavéve / live tunnel debris reduced','járattörmelék megtartva, a képkockaidő javult / tunnel debris kept, frame time improved','járattörmelék visszaállítva, nem ez volt az ok / tunnel debris restored, not the cause','járattörmelék visszaállítva, a rajzmunka tartósan alacsony / tunnel debris restored, raster work stays low']),
 wch:Object.freeze(['diag. próba: sütött darabok ki (élő rajz) / diag. trial: baked chunks off (live drawing)','','','','diag. próba: darabok nélkül JAVULT, visszaállítva / diag. trial: IMPROVED without chunks, restored','diag. próba: darabok nélkül nem javult, visszaállítva / diag. trial: no gain without chunks, restored']),
 pix:Object.freeze(['diag. próba: Pixi-világ ki (Canvas2D rajzol) / diag. trial: Pixi world off (Canvas2D draws)','','','','diag. próba: Pixi-világ nélkül JAVULT, visszaállítva / diag. trial: IMPROVED without Pixi world, restored','diag. próba: Pixi-világ nélkül nem javult, visszaállítva / diag. trial: no gain without Pixi world, restored'])});
const WTX=Object.freeze(WS.map(k=>WTK[k]||Object.freeze([k,k,k,k,k,k])));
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
 // v7.18 rajzmunka-őr: lépésenként be (1 = visszavéve), kipróbálva-hatástalan; túllépő képkockák, szorzó (hiszterézis), próba, tartás, alacsony-idő
 won:new Uint8Array(NW),wbad:new Uint8Array(NW),wN:0,wK:1,wtr:-1,wtT:0,wtF:0,wHold:0,wLow:0,wOk:false,
 // mérés: FXG.b() … FXG.e(i) egy effekt körül (képkockánként néhány performance.now)
 b(){FXG.t0=now()},
 e(i){const d=now()-FXG.t0;if(d>0&&d<1e3)FXG.cur[i]+=d},
 /* a homály előtti 1 képpontos olvasás ideje: a böngésző addig felgyűlt rajzmunkája (a világkép), nem effekt – nem vehető vissza, csak naplózza */
 we(){FXG.wait(now()-FXG.t0)},
 wait(d){if(d>=0&&d<1e3){FXG.w+=(d-FXG.w)*D.EMA_A;FXG.wOk=true}},
 /* v7.18: a rajzmunka-őr állapota a rajzolók felé */
 deb(){return FXG.won[1]===1},
 /* v7.19 K0 D5: diagnosztikai próba fut-e az adott lépésre ('wch': js/wchunk.js frame(), 'pix': index.html GW.draw feltétele) */
 wd(k){const i=WS.indexOf(k);return i>=0&&FXG.won[i]===1},
 /* a lépések érvényesítése: a járatfal-minta a render/scene.js-ben (SCN.cut) – váltáskor a járatot tartalmazó sütött darabok újrasülnek */
 wapply(){const c=FXG.won[0]?1:0;try{if(W.SCN&&SCN.cut!==c){SCN.cut=c;if(W.WCH&&WCH.tunFlush)WCH.tunFlush()}}catch(e){}},
 wlog(i,k,a,b){try{if(W.DLOG&&DLOG.add&&DLOG.C.RG)DLOG.add(k===1||k===2||k>=4?DLOG.C.RGT:DLOG.C.RG,Math.round(a*10)/10,Math.round(b*10)/10,WTX[i][k])}catch(e){}},
 /* képkockánként (ha a felgyűlt rajzmunka ebben a képkockában mérve lett): lépés, megtartás / visszaállítás – hiszterézissel.
    Igaz = ebben a képkockában lépett (új próba indult). */
 wstep(fm,h){if(FXG.wHold>0)FXG.wHold-=fm;
  if(FXG.w>h){FXG.wLow=0;if(++FXG.wN<D.N_OVER*FXG.wK)return false;FXG.wN=0;
   for(let i=0;i<NW;i++){if(FXG.won[i]||FXG.wbad[i])continue;FXG.won[i]=1;FXG.wapply();FXG.wtr=i;FXG.wtT=0;FXG.wtF=FXG.fe;FXG.wlog(i,0,FXG.w,h);return true}
   return false}
  FXG.wN=0;let last=-1;for(let i=0;i<NW;i++)if(FXG.won[i])last=i;
  if(last<0||FXG.wHold>0||!(FXG.w<h*D.W_LOW)){FXG.wLow=0;return false}
  FXG.wLow+=fm;if(FXG.wLow<D.W_RESTORE_MS)return false;FXG.wLow=0;FXG.won[last]=0;FXG.wapply();FXG.wK=Math.min(D.W_BACK_MAX,FXG.wK*2);FXG.wlog(last,3,FXG.w,h);return false},
 tiltOff(){return FXG.lv[TILT]>=2},
 tiltK(){return FXG.lv[TILT]===1?D.TILT_DS_K:1},
 bloomOff(){return FXG.lv[BLOOM]>=1},
 half(){let p=1000/60;try{if(W.Gov&&Gov.per)p=Gov.per(true)}catch(e){}return p*D.HALF},
 log(i,what,a,b){try{if(W.DLOG&&DLOG.add)DLOG.add(DLOG.C.FXG,Math.round(a*10)/10,Math.round(b*10)/10,NM[i]+': '+what)}catch(e){}},
 /* képkockánként egyszer (HDFX.post végén); a képkockaközt maga méri */
 end(fi){const A=D.EMA_A,t=now(),fm=fi===undefined?(FXG.lt>0?t-FXG.lt:0):fi;FXG.lt=t;/* fi: csak tesztnek (modellezett képkockaköz) */if(fm>0&&fm<1e3)FXG.fe+=(fm-FXG.fe)*(FXG.fe>0?A:1);
  for(let i=0;i<NE;i++){FXG.ms[i]+=(FXG.cur[i]-FXG.ms[i])*A;FXG.cur[i]=0}
  if(W.GPUB&&GPUB.on)return;/* a GPU-bontás saját szakaszai alatt nem lép */
  const wok=FXG.wOk;FXG.wOk=false;
  /* v7.18: a rajzmunka-őr próbája (egyszerre csak egy próba fut: effekt vagy világréteg) */
  if(FXG.wtr>=0){if(fm>0&&fm<1e3)FXG.wtT+=fm;if(FXG.wtT<D.SETTLE_MS)return;const i=FXG.wtr;FXG.wtr=-1;
   /* v7.19 K0 D5: diagnosztikai lépés – az eredménytől függetlenül azonnal visszaáll, és a munkamenetben nem fut újra (csak napló) */
   if(WDI[i]){FXG.won[i]=0;FXG.wbad[i]=1;FXG.wapply();FXG.wlog(i,FXG.fe<=FXG.wtF*D.IMPROVE?4:5,FXG.fe,FXG.wtF);return}
   if(FXG.fe<=FXG.wtF*D.IMPROVE){FXG.wHold=D.W_HOLD_MS;FXG.wlog(i,1,FXG.fe,FXG.wtF)}else{FXG.won[i]=0;FXG.wbad[i]=1;FXG.wapply();FXG.wlog(i,2,FXG.fe,FXG.wtF)}
   return}
  if(FXG.tr>=0){if(fm>0&&fm<1e3)FXG.trT+=fm;if(FXG.trT<D.SETTLE_MS)return;const i=FXG.tr;FXG.tr=-1;
   if(FXG.fe<=FXG.trF*D.IMPROVE)FXG.log(i,'megtartva, a képkockaidő javult / kept, frame time improved',FXG.fe,FXG.trF);
   else{FXG.lv[i]=FXG.trL;FXG.bad[i]=1;FXG.log(i,'visszaállítva, nem ez volt a lassulás oka (felgyűlt rajzmunka) / restored, not the cause (pending raster work)',FXG.fe,FXG.trF)}
   return}
  const h=FXG.half();
  if(FXG.w>h&&t-FXG.wT>D.WAIT_LOG_MS){FXG.wT=t;try{if(W.DLOG&&DLOG.add)DLOG.add(DLOG.C.FXG,Math.round(FXG.w*10)/10,Math.round(h*10)/10,'világkép felgyűlt rajzmunkája (nem effekt; rajzmunka-őr) / pending world raster work (not an effect; raster guard)')}catch(e){}
   /* v7.19 K0 D2: vászon-gyorsítás próba (js/dlog.js; percenként legfeljebb egyszer, a képkockán kívül, a (c)/(e) mérés alatt nem) */try{if(W.DLOG&&DLOG.cvp)DLOG.cvp('rg')}catch(e){}}
  if(wok&&fm>0&&fm<1e3&&FXG.wstep(fm,h))return;
  for(let i=0;i<NE;i++){if(FXG.bad[i]||FXG.lv[i]>=D.MAXL[i]){FXG.over[i]=0;continue}
   if(FXG.ms[i]>h){if(++FXG.over[i]>=D.N_OVER){FXG.over[i]=0;FXG.tr=i;FXG.trT=0;FXG.trF=FXG.fe;FXG.trL=FXG.lv[i];const c=FXG.ms[i];FXG.lv[i]++;FXG.ms[i]=0;
     FXG.log(i,FXG.lv[i]>=D.MAXL[i]?'kikapcsolva / switched off':'visszavéve / reduced',c,h);return}}
   else FXG.over[i]=0}},
 reset(){FXG.lv.fill(0);FXG.bad.fill(0);FXG.over.fill(0);FXG.ms.fill(0);FXG.tr=-1;FXG.won.fill(0);FXG.wbad.fill(0);FXG.wN=0;FXG.wK=1;FXG.wtr=-1;FXG.wHold=0;FXG.wLow=0;FXG.wapply();try{if(W.DLOG&&DLOG.add)DLOG.add(DLOG.C.FXG,0,0,'visszaállítva a játékos kérésére / reset by the player')}catch(e){}},
 any(){for(let i=0;i<NE;i++)if(FXG.lv[i])return true;for(let i=0;i<NW;i++)if(FXG.won[i])return true;return false},
 setHTML(){const en=(()=>{try{return!!(W.I18N&&I18N.lang==='en')}catch(e){return false}})(),L=(h,e)=>en?e:h;
  return '<button class="du-btn du-btn--secondary b g" style="width:100%" onclick="FXG.reset();this.textContent=\''+L('Effektek visszaállítva','Effects restored')+'\'">{i:refresh} '+
   L('Visszavett effektek visszaállítása','Restore reduced effects')+(FXG.any()?' ('+L('van visszavett','some reduced')+')':'')+'</button>'}
};
W.FXG=FXG;
})(typeof window!=='undefined'?window:globalThis);
