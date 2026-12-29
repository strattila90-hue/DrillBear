/* DrillBear – hatótáv (v7.77, FRNG): a tartályban lévő üzemanyag hány méter fúrásra elég itt, ezzel a géppel, ebben a kőzetben.
   A gép nem fordul vissza magától: ha kifogy, ott megáll (a HAZA a csörlővel üres tartállyal is felhoz). Fogytán egy rövid sáv szól (js/warn.js).
   Számok: data/range.js, képlet: core/physics/range.js, a jelző: js/drillui.js tkDraw. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('range');
const K=W.RANGEDATA,RO={},LO={spd:1,fuel:1};let C=null;
const FRNG={st:0,t0:0,
 // méter; ugyanazokkal a szorzókkal, mint az index.html step() fúrási ága
 m(){if(typeof S==='undefined')return 0;C=C||mkCalc();const c=calc(C),cp=W.BIT?BIT.cap():HD[S.u.f][1],hd=HR[LY.indexOf(c.L)],r=Math.min(1,PHX.div(hd,cp));RANGE.load(LO,r,cargoKg()/Math.max(1e-6,cap()));
  const k=LO.spd*(W.BIT?BIT.spd():1)*(W.GM?GM.spd():1);ROP.rate(RO,c.v,HSP[S.u.f],hd*UNIT.MPA,cp*UNIT.MPA,c.m,W.WOB?WOB.w():-1,k);
  const up=W.FAR&&FAR.asc()&&S.st==='U',pk=PACE.mul(c,RO,k)*(up?FAR.k():1);return RANGE.metres(S.fuel,c.fr,LO.fuel,RO.v,pk)},
 // v8.19: az üzemi töltet (kg), a jelzők szintje hozzá mérve (0..1), és a feltöltés eddig (ennél több csak a Tankolás gombbal)
 full(){const d=D[S.u.d];return RANGE.full(tank(),d[1]*UNIT.MW,d[2],F[d[3]].e*UNIT.MJ)},
 lvl(){return PHX.clamp(PHX.div(S.fuel,FRNG.full()),0,1)},
 top(){const m=FRNG.full()-S.fuel;if(m>0)fill(m/tank())},
 stage(){return RANGE.stage(S.fuel,FRNG.full())},
 // figyelmeztetés: szintenként egyszer, NOTE_S-ig; üresen végig. null = nincs
 note(now){const s=FRNG.stage();if(s>FRNG.st)FRNG.t0=now;FRNG.st=s;return s===3||s>0&&now-FRNG.t0<K.NOTE_S*1e3?s:0},
 hush(){FRNG.t0=-1e12},
 // kiírás: [szám, egység] a választott nyelven
 text(m){if(m>=K.MAX_M)return['∞',''];let s=DPT.live(m);try{if(W.I18N&&I18N.lang!=='hu'&&I18N.tr)s=I18N.tr(s)}catch(e){}const q=/^(.*\d)\s*(\D*)$/.exec(s);return q?[q[1],q[2]]:[s,'']},
 // kifogyott a mélyben: a gép megáll, semmi nem vész el
 dry(){S.st='idle';S.mode='';msg('{i:fuel} Kifogyott az üzemanyag, a gép megállt. A HAZA gomb így is felhoz.')}};
W.FRNG=FRNG;
})(typeof window!=='undefined'?window:globalThis);
