/* DrillBear – a főmenü indító fúrófejének méretei és időzítése (rajz: render/mmdrill.js, működés: js/mmdrill.js, stílus: ui/screens/mainmenu.css).
   Hossz a menü saját egységében (d): a gombsor magassága H egység; y a gombsor tetejétől lefelé. A gombok belső éle a kúp vonalát követi (GAP távolságra). Idők másodpercben. */
(function(W){'use strict';const F=Object.freeze;
W.MMDDATA=F({
 H:104,W:93,               // a gombsor magassága és legfeljebb ekkora szélessége
 SHAFT:16,                 // a rúd hossza a fej fölött; a tetején ül a kis bányász (render/mmrider.js)
 RIDER:F({UP:23,DOWN:13,HALF:14,HEAD:38,WAVE_S:1.7,SWING:.24,LOOK_S:9,BLINK_S:3.7,GRAB_S:.22}), // a rajz mérete az ülőhelytől fel, le, oldalra; a gombsor fölött fenntartott hely (d); integetés, lábmozgás (rad), körülnézés, pislogás, kapaszkodás
 COL:F({W:35,H:22}),       // gallér: fél szélesség, magasság
 CONE:F({W:32,Y:22,H:72}), // kúp: fél szélesség a tetején, kezdete, hossza
 GAP:2.6,
 ROWS:F([F([43.2,16.5]),F([64.5,16.5]),F([85.8,16.5])]), // gombsorok: [y, magasság] – v7.39: magasabbak, hogy a nagy ikon alatt a felirat is elférjen
 FLUTES:3,TWIST:4.6,TEETH:15,SEG:64,BOLTS:14,                        // spirálélek száma, csavarodás (fordulat-radián π-szerese), fogak spirálonként, rajzszakaszok, csavarok
 // v7.45: a 3D-s fej (core/mesh/drillmesh.js, render/mmdrillgl.js): a menet kezdete és vége, élek száma, fordulatok, szakaszok, lapkák élenként, a koszorú fogai, dőlés (rad), a felső rész emelése (d), a körvonal vastagsága (d)
 GL:F({Y0:23.2,Y1:92.5,FLIGHTS:2,TURNS:9.5,SEG:760,TEETH:0,GEAR:44,TILT:.05,UP:2.4,LINE:.62}),
 // szemes háttér (assets/menu, tools/menu_eye.py): a szem közepe (d, a gombsor tetejétől), a kép mérete, a kőzetcsempe mérete; ellenfény a kezelő és a fej mögött [y, sugár, erő]; a sziluett színe
 EYE:F({Y:3,W:176,H:136,ROCK:150,SIDE:F([58,150,.86]),LEDGE:F({Y:34,W:230,H:86}),BACK:F([F([-27,20,.3]),F([34,26,.35]),F([92,24,.75])])}),
 SIL:F({C:'#0d0503',SINK:1.1,RGB:F([.05,.02,.012])}),
 IDLE_RPS:.12,MAX_RPS:3.2,IDLE_FPS:60,LOW_FPS:30,LOW_DPR:1.25,/* gyenge gépen ritkábban és kisebb felbontásban rajzol */IDLE_HEAT:.16,
 RUN_S:1.65,SPIN_S:.5,FADE_S:.3,BACK_S:1.05,CALM_S:.16,DROP:150, // indulás, felpörgés, áttűnés, visszatérés, „kevesebb mozgás”; a lesüllyedés útja (d)
 SHARD:F([4,2]),SHARD_S:.75,SPARKS:150,     // egy gomb darabjai (oszlop, sor; cellánként 2 háromszög), a szétrepülés ideje (js/mmshard.js)
 SHARD_BOX:F([22,34]),SHARD_DPR:1.5          // a darabok vászna ennyivel nyúlik a gombsorok fölé és a gombsor alá (d); felbontás-korlát
})})(typeof window!=='undefined'?window:globalThis);
