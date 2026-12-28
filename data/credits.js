/* DrillBear™ – a vége főcím tartalma és tipográfiája (v8.00, tulajdonosi döntés: ez a film egyetlen feliratos része). Rajz: render/film/credits.js.
   Sorok: ['logo'] | ['line'] | ['gap', magasság] | ['h', fejléc] | ['b', kiemelt név] | ['n', szöveg] | ['n', bal, jobb] | ['s', kis szöveg] | ['e', zárószó].
   Magyarul állnak itt, a vászonra írt szöveget a játék fordítója teszi át a választott nyelvre (lang/*.js). */
(function(W){'use strict';
const L=['line'],G=['gap',46],ST='MedveApp Studio™';
W.CREDD=Object.freeze({
 BASE:640,TOP:.16,HOLD:4,FADE:.8,LOGO:430,LINE:300,COL:18,PAD:20,// 640 egység magas képre méretezve; a halványuló sáv; a végén álló kép (mp); logó, vonal szélessége; a két oszlop köze fele; margó
 //        vastagság, méret, szín, betű (0 címbetű, 1 folyó), sormagasság
 ST:{h:[600,17,'#c98a4c',1,40],b:[700,36,'#ffe3a6',0,46],n:[400,21,'#e6d8c2',1,33],s:[400,17,'#a8957d',1,28],e:[700,64,'#ffe3a6',0,20]},SUB:'#a8957d',BG:'#050303',GOLD:'201,138,76',
 FONT:['"Zilla Slab",Georgia,"Noto Serif CJK SC","Hiragino Mincho ProN",serif','"IBM Plex Sans",system-ui,sans-serif'],
 IMG:{lj:'joint',lf:'front',lp:'pin',lc:'cone'},REAR:['rear-hu','rear-en'],// a logó darabjai: assets/logo
 LIST:[['logo'],['s','Utazás a Föld középpontjáig és tovább'],['gap',54],
  ['h','Készítette'],['b',ST],['s','Komárom, Magyarország'],G,L,
  ['h','Szereplők'],['n','Max','gépkezelő'],['n','Lina','gépkezelő'],['n','Gro’Mor','a mélység lakója'],['n','M.E.D.V.E. 01','a fúrógép'],G,L,
  ['h','Stílus és grafika'],['n','Művészeti vezetés',ST],['n','Látványvilág','pixeles gőzkorszak'],['n','Figurák, gépek, hangár',ST],['n','Színek, betűk, felület',ST],['n','Képek finomítása','Gemini Nano Banana'],G,L,
  ['h','Eszközök'],['n','Claude Code','programozás'],['n','JavaScript · HTML5 Canvas','játék és film'],['n','PixiJS','megjelenítés'],['n','Web Audio','zene és hangok'],['n','Capacitor','Android-alkalmazás'],['n','Zilla Slab · IBM Plex Sans','betűk'],G,L,
  ['h','Tesztelés'],['n','Fizika, mentés, felület','automata tesztek · Node.js'],['n','Képernyők, film','képes ellenőrzés · Playwright'],['n','Kiadás','csak hibátlan tesztek után'],['n','Játék közben','a tesztelők jelentései'],G,L,
  ['h','Ihlet'],['n','Jules Verne: Utazás a Föld középpontja felé'],G,L,
  ['h','Köszönet'],['n','a tesztelőknek és minden játékosnak'],['gap',50],['s','© 2026 MedveApp Studio™ · Minden jog fenntartva'],['gap',330],['e','Vége']]
});
})(typeof window!=='undefined'?window:globalThis);
