/* DrillBear – a főmenü gépének és fúrófejének méretei és időzítése (rajz: render/mmmach.js, működés: js/mmdrill.js, stílus: ui/screens/mainmenu.css).
   Hossz a menü saját egységében (d): a gombsor magassága H egység; y a gombsor tetejétől lefelé. A gombok belső éle ívben követi a gépet (ARC, GAP távolságra). Idők másodpercben. */
(function(W){'use strict';const F=Object.freeze;
W.MMDDATA=F({
 H:104,W:93,               // a gombsor magassága és legfeljebb ekkora szélessége
 SHAFT:16,                 // a rúd hossza a fej fölött; a tetején ül a kis bányász (render/mmrider.js)
 RIDER:F({UP:23,DOWN:13,HALF:14,HEAD:38,WAVE_S:1.7,SWING:.24,LOOK_S:9,BLINK_S:3.7,GRAB_S:.22}), // a rajz mérete az ülőhelytől fel, le, oldalra; a gombsor fölött fenntartott hely (d); integetés, lábmozgás (rad), körülnézés, pislogás, kapaszkodás
 COL:F({W:35,H:18.4}),     // az indító gomb: fél szélesség, magasság
 CONE:F({W:15,Y:75,H:19}), // a fúrófej kúpja: fél szélesség a tetején, kezdete, hossza
 HULL:17,                  // a gép testének fél szélessége
 ARC:F({Y:55,POW:9}),ARC_N:8,TXT_Y:.72,      // az almenük belső íve: Y-ig függőleges, onnan a hegyig boltívben szűkül
 HITS:F([.03,.11,.22]),    // induláskor ennyi süllyedésnél törnek a gombsorok
 GAP:1.8,
 ROWS:F([F([43.2,16.5]),F([64.5,16.5]),F([85.8,16.5])]), // gombsorok: [y, magasság] – v7.39: magasabbak, hogy a nagy ikon alatt a felirat is elférjen
 // v7.76: a gép a játék saját rajza (assets/menu/mach.webp, bit.webp; tools/menu_mach.js): a kép szélessége, a teljes hossz és a test-fej határ képpontban, a kivágás bal széle, a fej kockái,
 // képpont/d, a gép hátuljának helye (y), a test és a fej sötétítése, egy fordulatra jutó horony
 MACH:F({IW:280,IL:862,CUT:712,X0:10,N:8,PPD:7.78,Y:-16.8,TINT:'#85786f',BTINT:'#7384a0',FLUTES:6}),
 // lámpák (hátsó helyzetjelző, két résfény a fej mögött, a csukló közepe): hely a tengelytől és a gombsor tetejétől (d), sugár, szín, villogás periódusa (s, 0 = állandó) és mélysége
 LAMPS:F([F([4.6,-11.9,1.3,'255,60,40',2.6,.75]),F([-13.7,74.6,.9,'255,226,160',0,0]),F([13.7,74.6,.9,'255,226,160',0,0]),F([0,48.6,1.6,'255,150,50',4.4,.35])]),
 SCREEN:F({X:5,Y:28.2,W:4.6,H:3.6,BARS:5,RGB:'90,240,140'}), // a kis zöld kijelző
 // szemes háttér (assets/menu, tools/menu_eye.py): a szem közepe (d, a gombsor tetejétől), a kép mérete, a kőzetcsempe mérete; ellenfény a kezelő és a fej mögött [y, sugár, erő]; a sziluett színe
 EYE:F({Y:3,W:176,H:136,ROCK:150,SIDE:F([58,150,.86]),LEDGE:F({Y:34,W:230,H:86}),BACK:F([F([-27,20,.3]),F([34,26,.35]),F([92,24,.75])])}),
 SIL:F({C:'#0d0503',SINK:-.5}),
 // pislogás: két pislogás köze, csukódás, zárva, nyitás (s); a szemhéj kockái (assets/menu/lid.webp) ennyire csukottak
 BLINK:F({GAP_S:F([7,14]),CLOSE_S:.12,HOLD_S:.06,OPEN_S:.24,CLOSE:F([.34,.7,1])}),
 IDLE_RPS:.12,MAX_RPS:3.2,IDLE_FPS:60,LOW_FPS:30,LOW_DPR:1.25,/* gyenge gépen ritkábban és kisebb felbontásban rajzol */IDLE_HEAT:.16,
 RUN_S:1.65,SPIN_S:.5,FADE_S:.3,BACK_S:1.05,CALM_S:.16,DROP:150, // indulás, felpörgés, áttűnés, visszatérés, „kevesebb mozgás”; a lesüllyedés útja (d)
 // v8.35: a lefelé induló gép mögött beomló járat (assets/menu/fill.webp, tools/menu_fill.py): a kép helye és mérete (d); ennyivel a gép hátulja fölött van a törmelék alja (a kezelő feje fölött); az alja ennyire egyenetlen
 FILL:F({Y:36,W:56,H:82,UP:21,EDGE:F([0,3.2,-1.6,2.4,-2.6,1.2,3.4,-1.2,2])}),
 SHARD:F([4,2]),SHARD_S:.75,SPARKS:150,     // egy gomb darabjai (oszlop, sor; cellánként 2 háromszög), a szétrepülés ideje (js/mmshard.js)
 SHARD_BOX:F([22,34]),SHARD_DPR:1.5          // a darabok vászna ennyivel nyúlik a gombsorok fölé és a gombsor alá (d); felbontás-korlát
})})(typeof window!=='undefined'?window:globalThis);
