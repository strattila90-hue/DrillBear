/* core/gfx/viewmode.js – v8.10: melyik elrendezés jár az ablaknak (VMODE). Tiszta függvények, Node alatt is futnak. Számok: data/viewmode.js. */
(function(W){
'use strict';
const D=W.VIEWMODE,ok=v=>Number.isFinite(v)&&v>0,cl=(v,a,b)=>v<a?a:v>b?b:v,r=v=>Math.round(v*50)/50;
W.VMODE=Object.freeze({
 // széles-e: elég nagy és fekvő (a telefon és az álló táblagép marad a régi elrendezésben)
 wide(w,h){return ok(w)&&ok(h)&&w>=D.W_MIN&&h>=D.H_MIN&&w/h>=D.AR_MIN},
 // a menüoszlop és a műszerfal nagyítása
 zoom(w,h){return ok(w)&&ok(h)?r(cl(Math.min(w/D.REF_W,h/D.REF_H),D.Z0,D.Z1)):1},
 // a többi fül tartalmának nagyítása a menüoszlop mellett maradó helyből
 content(w,h){return ok(w)&&ok(h)?r(cl(Math.min((w-D.RAIL*VZ(w,h))/D.C_W,h/D.C_H),1,D.Z1)):1}
});
function VZ(w,h){return W.VMODE.zoom(w,h)}
})(typeof window!=='undefined'?window:globalThis);
