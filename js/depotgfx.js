/* Drill Up – a depó-rajz közös állapota és bekötése. A jelenetet a felülnézet rajzolja (js/depottop.js, js/depotmach.js);
   ez a modul csak a simított animációs állapotot (DG) tartja, és a depó nézetét erre a rajzra köti.
   DG.t: eltelt idő (s) · DG.sp: szalag/daru sebessége 0..1 (simított indulás-leállás) · DG.bph: szalagfázis · DG.cph: darufázis 0..1
   DG.fs: silók kijelzett töltöttsége 0..1 (simítva) · DG.err: az utolsó rajzhiba szövege. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('depotgfx');
const DG={t:0,sp:0,bph:0,cph:0,fs:0,err:null,paint(){}};
W.DG=DG;
// a depó nézete ezt a rajzot használja (hiba esetén az eredeti marad)
(function hook(){if(!W.DEP||!DEP.paint)return;const old=DEP.paint;DEP.paint=function(dt){try{DG.paint(dt)}catch(e){DG.err=e.message;try{old.call(DEP,dt)}catch(e2){}}}})();
})(typeof window!=='undefined'?window:globalThis);
