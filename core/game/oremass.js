/* core/game/oremass.js – v7.97: a mély rétegek tömörebb rakománya (OREM). Tiszta függvények; számok: data/pace.js ORE_M0, ORE_K.
   Egy méter bevétele változatlan: kg/m ÷ K, Ft/kg × K. A régi mentés készletét a fix() váltja át, hogy az értéke ne változzon. */
(function(W){
'use strict';
const D=W.PACEDATA;
const OREM={
 // a rétegtábla (LY: [név, tól, ig, MJ, szín, [[ásvány, kg/m, Ft/kg], …]]) átszámítása, egyszer, betöltéskor; az érintett ásványok neve
 names:new Set(),
 scale(LY){OREM.names.clear();for(const l of LY)if(l[1]>=D.ORE_M0)for(const m of l[5]){OREM.names.add(m[0]);m[1]/=D.ORE_K;m[2]*=D.ORE_K}},
 part(o){if(!o||typeof o!=='object'||Array.isArray(o))return;for(const n in o)if(OREM.names.has(n)&&typeof o[n]==='number'&&isFinite(o[n]))o[n]/=D.ORE_K},
 // a 8-as verziójú mentés átváltása, egyszer (js/base.js MIG[8]): a gép raktára, a tömörített rész, a telep és a másik oldal telepe
 fix(o){if(!o||typeof o!=='object')return;OREM.part(o.cg);OREM.part(o.cq);OREM.part(o.dp);OREM.part(o.dpp);const w=o.far&&o.far.w;if(w&&typeof w==='object'){OREM.part(w.dp);OREM.part(w.dpp)}}
};
W.OREM=OREM;
if(typeof LY!=='undefined')OREM.scale(LY);
})(typeof window!=='undefined'?window:globalThis);
