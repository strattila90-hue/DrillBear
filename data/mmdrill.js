/* DrillBear – a főmenü gépének és fúrófejének méretei és időzítése (rajz: render/mmmach.js, működés: js/mmdrill.js, stílus: ui/screens/mainmenu.css).
   Hossz a menü saját egységében (d): a gombsor magassága H egység; y a gombsor tetejétől lefelé. A gombok belső éle ívben követi a gépet (ARC, GAP távolságra). Idők másodpercben. */
(function(W){'use strict';const F=Object.freeze;
W.MMDDATA=F({
 H:104,W:93,               // a gombsor magassága és legfeljebb ekkora szélessége
 SHAFT:16,                 // a rúd hossza a fej fölött; a tetején ül a kis bányász (render/mmrider.js)
 RIDER:F({UP:23,DOWN:13,HALF:14,HEAD:38,WAVE_S:1.7,SWING:.24,LOOK_S:9,BLINK_S:3.7,GRAB_S:.22}), // a rajz mérete az ülőhelytől fel, le, oldalra; a gombsor fölött fenntartott hely (d); integetés, lábmozgás (rad), körülnézés, pislogás, kapaszkodás
 CONE:F({Y:80,H:14,P:F([F([80,19.6]),F([82.3,19.2]),F([87.2,13.3]),F([92,6.9]),F([94,0])])}), // a fúrófej kupolája: kezdete, hossza, [y, fél szélesség] pontokban
 HULL:19.6,                // a gép fél szélessége
 ARC:F({Y:55,POW:9}),ARC_N:8,TXT_Y:.72,      // az almenük belső íve: Y-ig függőleges, onnan a hegyig boltívben szűkül
 HITS:F([.03,.11,.22]),    // induláskor ennyi süllyedésnél törnek a gombsorok
 GAP:1.8,
 ROWS:F([F([43.2,16.5]),F([64.5,16.5]),F([85.8,16.5])]), // gombsorok: [y, magasság] – v7.39: magasabbak, hogy a nagy ikon alatt a felirat is elférjen
 // v8.46: a gép a térbeli modell felülnézete (assets/menu/mach.webp, bit.webp; tools/menu_mach.js, .py): a kép szélessége, a teljes hossz és a forgó rész teteje képpontban, a fej kockáinak száma és mérete,
 // képpont/d, a kép tetejének helye (y), egy fordulatra jutó horony
 MACH:F({IW:411,IL:1014,CUT:794,N:10,BW:329,BH:176,PPD:8.6,Y:-19.95,FLUTES:6}),
 // a csukló: a képnek ennél a soránál nyílik szét a gép, induláskor ennyit tolnak rajta a kormányhengerek (d), ennyi idő alatt (s)
 JOINT:F({CUT:524,S:2.4,T:.9}),
 // az indító gomb nyomólapja (assets/menu/key.webp) az elülső törzs keretében: közepe (y), szélessége, magassága; az érinthető rész teteje, magassága, fél szélessége (d)
 KEY:F({Y:54.56,W:27.18,H:17.06,HIT:F([42,52,17])}),
 // lámpák (két első fényszóró, két résfény a hátsó törzsön, a csukló közepe): hely a tengelytől és a gombsor tetejétől (d), sugár, szín, villogás periódusa (s, 0 = állandó) és mélysége
 LAMPS:F([F([-7.8,71.7,1.1,'255,226,160',0,0]),F([7.8,71.7,1.1,'255,226,160',0,0]),F([-15.1,3,.8,'255,226,160',0,0]),F([15.1,3,.8,'255,226,160',0,0]),F([0,38.3,1.3,'255,150,50',4.4,.5])]),
 // szemes háttér (assets/menu, tools/menu_eye.py): a szem közepe (d, a gombsor tetejétől), a kép mérete, a kőzetcsempe mérete; ellenfény a kezelő és a fej mögött [y, sugár, erő]; a sziluett színe
 EYE:F({Y:3,W:176,H:136,ROCK:150,SIDE:F([58,150,.86]),LEDGE:F({Y:34,W:230,H:86}),BACK:F([F([-27,20,.3]),F([34,26,.35]),F([92,24,.75])])}),
 SIL:F({C:'#0d0503',SINK:-.5}),
 // pislogás: két pislogás köze, csukódás, zárva, nyitás (s); a szemhéj kockái (assets/menu/lid.webp) ennyire csukottak
 BLINK:F({GAP_S:F([7,14]),CLOSE_S:.12,HOLD_S:.06,OPEN_S:.24,CLOSE:F([.34,.7,1])}),
 IDLE_RPS:.12,MAX_RPS:3.2,IDLE_FPS:60,LOW_FPS:30,LOW_DPR:1.25,/* gyenge gépen ritkábban és kisebb felbontásban rajzol */IDLE_HEAT:.16,
 RUN_S:1.65,SPIN_S:.5,FADE_S:.3,BACK_S:1.05,CALM_S:.16,DROP:153, // indulás, felpörgés, áttűnés, visszatérés, „kevesebb mozgás”; a lesüllyedés útja (d)
 // v8.35: a lefelé induló gép mögött beomló járat (assets/menu/fill.webp, tools/menu_fill.py): a kép helye és mérete (d); ennyivel a gép hátulja fölött van a törmelék alja (a kezelő feje fölött); az alja ennyire egyenetlen
 FILL:F({Y:36,W:66,H:82,UP:21,EDGE:F([0,3.2,-1.6,2.4,-2.6,1.2,3.4,-1.2,2])}),
 SHARD:F([4,2]),SHARD_S:.75,SPARKS:150,     // egy gomb darabjai (oszlop, sor; cellánként 2 háromszög), a szétrepülés ideje (js/mmshard.js)
 SHARD_BOX:F([22,34]),SHARD_DPR:1.5          // a darabok vászna ennyivel nyúlik a gombsorok fölé és a gombsor alá (d); felbontás-korlát
})})(typeof window!=='undefined'?window:globalThis);
