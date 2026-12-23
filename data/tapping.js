/* DrillUp v7.31 – csapolás az öntödében (tulajdonos): az olvasztó oldalán megnyílik a csapolónyílás, fehér-sárga fémfolyam tör elő
   szikraesővel, csatornában folyik az üstök felé, a salak a gátnál különválik; a fém a hőmérséklettel színeződik (fehér-sárga mag,
   narancs, vörös szél, sötét kéreg izzó repedésekkel); füst, hőremegés, a környezetet az izzó fém világítja. Ciklusban: nyitás ->
   folyás -> zárás -> hűlés. A Depó (raktártelep) szintjével nő: nagyobb olvasztó, hosszabb csatorna, több üst.
   Logika: core/physics/tapping.js (TAP), rajz: js/hd2dtap.js (C2D), js/gfxtap.js (Pixi: szikra-, füst- és fénykészlet).
   SI: m, s, °C, m/s². Csak látvány, nincs hatása a játékmenetre. */
(function(W){
'use strict';
const F=Object.freeze;
W.TAPDATA=F({
 // ---- ciklus (s): nyitás, folyás, zárás, hűlés ----
 PH_S:F([2.5,9,2,10.5]),
 OPEN_RAMP:.35,          // a nyitás utolsó ennyi része alatt indul meg a folyás (0..1 a nyitáson belül)
 // ---- hőmérséklet (°C) és hűlés (Newton: T = T_k + (T0 − T_k)·e^(−kor/τ)) ----
 T_TAP_C:1480,           // csapolási hőmérséklet
 T_AMB_C:20,             // környezet
 TAU_CORE_S:40,          // a folyam magjának időállandója (a csatornában maradt vékony réteg gyorsan hűl)
 TAU_EDGE_S:16,          // a szélének (a bélés és a levegő hűti)
 TAU_CRUST_S:7,          // a felszín kérgesedése (0 -> 1 borítottság)
 CRACK_K:.55,            // a kéreg repedései ennyire közelítik a mag hőjét (0: kéreg, 1: mag)
 FLOW_V_MS:.9,           // a fém sebessége a csatornában
 // ---- hő -> szín (a küszöböktől felfelé az adott szín) ----
 COL_T:F([1380,1240,1100,960,820,0]),
 COL:F(['#fff6d2','#ffd64a','#ff9426','#e0501c','#8e2a14','#4a2018']),
 CRUST:F(['#2a2420','#3e342e']),// sötét kéreg, világosabb pikkely
 SLAG:F(['#8a7444','#b89a58','#5a4c34']),// salak: alap, fény, sötét
 SLAG_AT:.38,            // a salakfogó gát a csatorna hosszának ennyiedénél
 // ---- elrendezés (m, a depó telkén) ----
 FURN:F([41.4,35.2]),    // az olvasztó tengelye (x, y); a csapolónyílás a +y (néző felé eső) oldalon
 HOLE_Z:.95,             // a csapolónyílás magassága
 RUN_W:.8,RUN_Z:F([.62,.38]),// csatorna: belső szélesség, a fém szintje a csatorna elején és végén (lejt)
 LADLE_X:43.1,LADLE_R:.62,LADLE_H:1.15,LADLE_END:.6,LADLE_STEP:1.7,// üstök a csatorna +x oldalán: x, sugár, magasság; az első a csatorna vége előtt, a többi ennyivel feljebb
 SLAG_POT:F([40.05,.45,.8]),// salakteknő a −x oldalon: x, sugár, magasság (y = a gát)
 // ---- szintek (a raktártelep szintje: ls) ----
 TIER_AT:F([0,2,4]),     // ettől a szinttől: 0., 1., 2. fokozat
 TIERS:F({R:F([1,1.25,1.5]),H:F([3.6,4.2,4.8]),LEN:F([3,4.5,6]),N:F([1,2,3])}),
 // ---- részecskék és fények (előre létrehozott készlet; képkockánként nem foglal) ----
 SPARKS:48,SMOKE:12,LIGHTS:3,SHIMMER:5,
 G_MS2:9.81,             // a szikrák pályája
 SPARK_V:F([1.8,4.2]),   // kezdősebesség (m/s)
 SPARK_LIFE_S:F([.45,1.1]),
 SMOKE_LIFE_S:4.2,SMOKE_RISE_MS:.8,SMOKE_R:F([.35,1.6]),
 LIGHT_R:F([4.5,6.5,4]), // fényfoltok sugara (m): nyílás, csatorna közepe, üst
 LIGHT_A:F([.22,.55]),   // a fény erőssége nappal (a sötétítés előtt) / éjjel (utána, 'lighter'), teljes folyásnál
 LOW_Q_K:.5,             // gyenge Auto minőségnél a részecskék ennyiede
 SPARK_C:F(['#fff2c0','#ffc850','#ff8a2a']),SMOKE_C:'#8a8078',LIGHT_C:'#ffb050'
});
})(typeof window!=='undefined'?window:globalThis);
