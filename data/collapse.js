/* DrillUp – v7.50: a kifúrt járatok beomlása (js/collapse.js) és a megrajzolt durranás / puffanás (render/shock.js). SI-egységek. */
(function(W){
'use strict';
W.CLPDATA=Object.freeze({
  LIFE_S:10800,         // ennyi JÁTÉKIDŐ (s) után omlik be egy járat, ha a gép közben nem járt benne (szünet, háttér, bezárt játék nem számít)
 WARN_S:900,LV:3,      // az utolsó ennyi másodpercben repedezik, ennyi lépcsőben
 FADE:.06,             // lépcsőnként ennyivel halványabb a járat
 SAFE_M:12,LEN_M:14,   // a gép (LEN_M hosszú: az orra és a farka) ekkora körzetében semmi nem omlik be; a képen ennél távolabb még látszik
 TOUCH_M:2.4,          // ezen belül a gép a járatban jár: az óra elölről indul
 STEP_S:1,MAX:48,      // az ellenőrzés üteme (s) és az egyszerre beomló szakaszok legnagyobb száma
  FALL_S:1.1,           // az omlás kezdetétől ennyi idő (s) múlva tűnik el a járat – addig potyognak bele a kövek
 HEAR_M:300,           // ezen belül hallatszik a moraj
 VIEW_M:60,PT_M:2.2,PTS:36, // a képen lévő rész: a géptől mért távolság (m), a kőhullás pontjainak köze (m) és legnagyobb száma
 HW:2.2,               // a járat fél szélessége (m)
 CRK_M:3.2,            // a repedések köze a járatfalon (m)
 PX:4,HAP:[25,30,60]   // a képrengés legnagyobb kitérése (képpont) és a rezgés mintája (ms) közeli omlásnál
});
W.SHKDATA=Object.freeze({
 G:9.81,
 ST:224,RG:6,          // egyszerre élő kövek és lökéshullám-gyűrűk
 RING_S:.7,RING_M:9,RING_N:40, // a gyűrű élettartama (s), végső sugara (m) és töréspontjai
 LIGHT_S:1.5,LIGHT_M:13,LIGHT_A:.85, // a felvillanás fénye a sötét járatban: ideje (s), sugara (m), erőssége
 THUD_S:1.8,THUD_M:9,  // puffanás: a repedések és a lapos porgyűrű ideje (s) és legnagyobb sugara (m)
 SHARD:30,SV:[5,15],SZ:[.25,.75],SL:[.7,1.5], // durranás: repülő szilánkok száma, sebessége (m/s), mérete (m), élettartama (s)
 HOP:16,HV:[2.5,7],    // puffanás: felpattanó kövek száma és sebessége (m/s)
 BZ:[1.1,2.3],BLK:4,  // beomló tömbök mérete (m) és száma pontonként
 FILL_S:1.75,          // a tömbök az omlás kezdetétől legalább eddig látszanak (a járat addigra eltűnik alóluk)
 HOLD_S:.55,           // a leesett tömb ennyi ideig látszik még, közben elhalványul
 DUST:18,DUR:[1.1,2.4],DR:[9,26], // porpamacsok: szám teljes erősségnél, élettartam (s), méret (képpont)
 VMIN:2                // ennél (m/s) lassabb földet érésnél nincs puffanás
});
})(typeof window!=='undefined'?window:globalThis);
