/* DrillBear – a főmenü indító fúrófejének méretei és időzítése (rajz: render/mmdrill.js, működés: js/mmdrill.js, stílus: ui/screens/mainmenu.css).
   Hossz a menü saját egységében (d): a gombsor magassága H egység; y a gombsor tetejétől lefelé. A gombok belső éle a kúp vonalát követi (GAP távolságra). Idők másodpercben. */
(function(W){'use strict';const F=Object.freeze;
W.MMDDATA=F({
 H:104,W:93,               // a gombsor magassága és legfeljebb ekkora szélessége
 SHAFT:46,                 // a rúd hossza a fej fölött
 COL:F({W:35,H:22}),       // gallér: fél szélesség, magasság
 CONE:F({W:32,Y:22,H:72}), // kúp: fél szélesség a tetején, kezdete, hossza
 GAP:2,
 ROWS:F([F([53,16.5]),F([71.5,16.5]),F([90.5,11])]), // gombsorok: [y, magasság]
 FLUTES:3,TWIST:4.6,TEETH:15,                        // spirálélek száma, csavarodás (fordulat-radián π-szerese), fogak spirálonként
 IDLE_RPS:.09,MAX_RPS:3.2,IDLE_FPS:24,LOW_FPS:12,IDLE_HEAT:.16,
 RUN_S:1.65,SPIN_S:.5,FADE_S:.3,BACK_S:1.05,CALM_S:.16,DROP:150, // indulás, felpörgés, áttűnés, visszatérés, „kevesebb mozgás”; a lesüllyedés útja (d)
 SHARD:F([4,2]),SHARD_S:.75,SPARKS:150
})})(typeof window!=='undefined'?window:globalThis);
