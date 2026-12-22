/* Drill Up – a csuklós gép (v7.27) pontos külseje: csak rajzi adatok, befagyasztva. A mozgás, a fizika és a mentés a v7.27-é (data/joint.js, js/blade.js).
   Gépi méter: a (hossztengely) az orrtól hátrafelé negatív, b lefelé pozitív. A rajzolt gép THEMEDATA.VEH_SC-szeres (1,3): a festett harmonika
   (a = HX) a világban 6,7 m-re van az orrtól – ez felel meg a fizika csuklójának (ARTDATA.LF_M = 7 m). */
(function(W){
'use strict';
const F=o=>{for(const k in o)if(o[k]&&typeof o[k]==='object')F(o[k]);return Object.freeze(o)};
W.JSKDATA=F({
 ON:true,           // false: a v7.27 eredeti rajza
 HX:-5.15,          // a rajzolt csukló: a festett harmonika közepe
 LG:7.2,            // hátsó tag: csukló -> hátsó vezetőpont (húr)
 MAX_B:.98,         // a rajzolt csuklószög korlátja (rad)
 E_MAX:.75,         // a rajzolt pajzslöket korlátja (m)
 GRIT_S:.25,        // a szemcsés betét előtolásának ideje (s)
 // ---- pajzsok (gépi m) ----
 SH_A:-3.45,        // a pajzslap közepe a hossztengely mentén
 SH_L:2.1,SH_H:.36, // a lap hossza és vastagsága
 SH_B:1.93,         // a behúzott lap közepe a tengelytől
 GRIT:.07,          // a szemcsés betétek előtolása a belső oldalon
 ARM_A:[-4.2,-2.75],ARM_B:1.42,// a két kar csuklója a testen
 ROD_A:-3.45,ROD_B:1.05,       // a kitoló henger bekötése
 // ---- kormányhengerek (gépi m) ----
 CYL_R:-6.95,CYL_F:-3.75,CYL_B:1.4,// bekötés: hátsó tag, elülső tag, oldaltávolság
 CYL_T:1.4,         // a köpeny hossza: a legrövidebb állásnál (MAX_B) is rövidebb a hengernél; a rúd kétfokozatú teleszkóp
 // ---- kivágás: a két tag és a harmonika ----
 CUT_R:-5.56,CUT_F:-4.76,BEL_H:1.52,   // a hátsó / az elülső tag széle, a harmonika fél magassága
 TRK_Y:1.8,TRK_Y0:1.1,TRK_X:-6.35,                // e mélység alatt (lánctalp) a két lánctalpegység közötti rés a vágás helye
 BOX:[-15.6,-5.6,3.4,3.6],             // a gép befoglalója a közbülső vásznon
 // ---- hő, szikra ----
 HEAT_S:1.2,COOL_S:2.5,
 // ---- színek (a festett gép palettájából) ----
 C:{line:'#0b0d10',ring:'#25282d',ring2:'#4a4f57',pin:'#e8842a',pin2:'#ffc070',cop:'#b8683a',copL:'#e8a878',copD:'#5a2c16',
  rod:'#dfe3e8',rodD:'#868d96',st:'#4c5158',stL:'#8b929b',stD:'#26292e',bel:'#140d0a',belR:'#4a2a1a',belL:'#7a4a30'}
});
})(typeof window!=='undefined'?window:globalThis);
