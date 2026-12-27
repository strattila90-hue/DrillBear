/* DrillBear – lopakodás Gro'Mor mellett a lézerszkenneren (v7.87): számok. Szabályok: core/game/stealth.js, terv: docs/TERV_lopakodas.md.
   A gép útja 1:1 méter; Gro'Mor ugyanazon a képen kicsinyítve látszik: 1 egység KM kilométer (10 000 km hosszú, 400 km vastag, feje kb. 600 km), a gép jele nagyítva. */
(function(W){
'use strict';
const F=Object.freeze;
W.STEALTH=F({
 N:81,SEG:40,TRAIL:4,KM:3.125,             // a test pontjai és közük; ilyen sűrűn jegyzi meg a fej útját
 HEAD_R:72,HEAD_AHEAD:12,NECK:54,THICK:64,TAPER:F([40,42,.1]), // fej, nyak, test sugara; a farok ettől a ponttól, ennyi pont alatt, eddig vékonyodik
 NEED:10,NEED_SHORT:3,PICK:17,             // pikkelydarabok az első, illetve a későbbi találkozáson; ennyiről veszi fel a gép
 MACH_L:14,MACH_R:3,                       // a gép hossza és fél szélessége ütközéshez
 MODE:F([F({v:0,r:0}),F({v:15,r:62}),F({v:28,r:260})]), // ÁLLJ, CSENDES, TELJES: sebesség m/s, hallótávolság
 TURN:1.5,TURN_Q:.85,TURN_MAX:1.5,         // kormányzás rad/s, csendesen ennyiszerese; legnagyobb kitérés a függőlegestől
 EASY_AT:2,EASY_K:.75,                     // ennyi omlás után ennyiszeresére csökken a hallótávolság
 PROBES:3,PROBE_FLY_S:.6,PROBE_S:6,PROBE_MAX:420,PROBE_EVERY:3, // szonda: darab, repülési és teljes idő, legnagyobb távolság; ennyi pikkelyenként jár egy
 HEAR_S:2,HEAR_PAD:190,                    // ennyi ideig emlékszik a hangra; csak akkor hall, ha a feje is ennyivel közel van
 V_WANDER:84,V_HEAR:60,V_PROBE:96,W_WANDER:.6,W_PROBE:.85,W_AVOID:1.2,AVOID_R:430, // sebességek és fordulékonyság; ennyiről kerüli ki az álló gépet
 START:F([330,470]),FALL_S:2,              // innen indul; az omlás jelenetének hossza
 AFK_S:45,CLOSE:40,                        // ennyi érintés nélküli idő után szünet; ennyitől „Nagyon közel”
 VIEW_W:190,VIEW_H:440,TOP:.28,SWEEP_S:1.6,FADE_S:3.2,PX_MAX:9e5 // kép: fél szélesség, magasság, a gép helye, a sugár körideje, a pontok kihunyása, képpontkorlát
});
if(typeof module!=='undefined')module.exports=W.STEALTH;
})(typeof window!=='undefined'?window:globalThis);
