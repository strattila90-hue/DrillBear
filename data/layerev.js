/* data/layerev.js – három réteghelyzet (v7.99). Terv: docs/TERV_v797_tempo.md 5. Működés: js/layerev.js (LEV), képletek: core/physics/layerev.js (LEVC), rajz: render/layerev.js, hang: audio/layerev.js.
   Mértékegység: SI (m, s, Pa); az idő valós másodperc. Új hely csak a mélység szerinti sorrendben kerülhet a LIST-be. */
(function(W){
'use strict';
const F=Object.freeze,L=[],put=(k,a,step,n)=>{for(let i=0;i<n;i++)L.push(F({k,at:a+i*step}))};
put('steam',440e3,40e3,6);put('reso',2120e3,40e3,2);put('reso',2240e3,40e3,2);put('drift',2950e3,200e3,11);
W.LAYEREV=F({
 LIST:F(L),         // a helyzetek helye, növekvő mélységben; a jelek (425, 2200, 3500, 4400 km) és az átvezetők közé esnek
 LATE_M:2000,       // ennél jobban túlhaladott hely csendben kimarad
 CALM_S:1.5,        // ennyi nyugodt másodperc kell előtte
 AWAY_M:150,        // ennyire eltávolodva (vagy hazaúton) a helyzet következmény nélkül véget ér
 HP_MIN:50,         // ez alatt az épség (%) alatt egyik sem sebez
 DT:1/60,           // a számítás fix lépése
 // gőz: a kőzet kötött vize a gép hőjétől gőzzé válik; a fúrás terhelése fűti, álló gépnél a nyomás elszivárog
 STEAM:F({PK:12e6,        // ennél a túlnyomásnál (Pa) tör ki
  P0:22.8e6,              // teli zseb egyensúlyi túlnyomása automata terhelésnél, Pa
   TAU:10,                 // a nyomás beállásának ideje, s
  TB:26,TB_ST:7,          // PK nyomáson ennyi s alatt ürül ki a zseb: fúrás közben, illetve álló gépnél (nyitott szeleppel)
  Q_SAFE:.5,P_SAFE:.25,  // vége: a maradék gőz és a nyomás (PK arányában) már ennyi alatt van
  HURT:10,BACK_M:12,BACK_V:34, // kitöréskor: sérülés %, ennyit löki vissza a gépet (m), ekkora sebességgel (m/s)
  WARN:.35}),
 // rezonancia: gerjesztett, csillapított lengés; a fej ütéseinek frekvenciája a terheléssel nő, automata terhelésnél esik egybe a kristályokéval
 RESO:F({ZETA:.2,         // csillapítási arány
  AS:.0072,AK:.012,       // a gerjesztés (m) és a kristályok törési kitérése (m)
  TAU:7,                  // a lengés felépülésének ideje, s
  PASS_S:16,LEN:F([60,600]), // a szakasz hossza: ennyi s automata tempóban, korlátok közt (m)
  HURT:8,OK:.95}),        // OK: a tartós kitérés (AK arányában) ez alatt biztonságos
 // sodrás: a gép oldalra csúszik az áramlatban; a nyíl oldalra tolja, a kitérés hosszabb utat jelent
 DRIFT:F({LEN:24,C:.7,    // hossz (s), az áramlat legnagyobb sebessége (m/s); félidőben megfordul
  U:2,TAU:.6,             // egy nyílnyomás kezdősebessége (m/s) és lecsengése (s): kb. 1,2 m
  Y:5,LOSS:.6,            // legnagyobb kitérés (m); ott ennyivel hosszabb az út (0,6 = +60%)
  DEAD:.8,GOOD:.15}),     // ekkora kitérésig (m) nincs teendő; ennél kisebb átlagos többletút a szép kormányzás
 // rádióüzenetek: [ki (1 Max, 2 Lina), szöveg]; legfeljebb 45 betű
 SAY:F({
  steam:F([F([2,'Gőz szorult a kőzetbe, nő a nyomás!']),F([1,'Elszökött a gőz. Mehetünk tovább!']),F([1,'Kitört a gőz! Visszalökött minket!'])]),
  reso:F([F([2,'Berezonáltak a kristályok! Lassíts!']),F([2,'Átjutottunk, elcsendesedtek a kristályok.']),F([1,'Kristály zuhant ránk!'])]),
  drift:F([F([1,'Elkapott az áramlat! Kormányozz ellen!']),F([2,'Kiértünk a sodrásból. Szép munka!']),F([2,'Kiértünk, de nagy kerülőt tettünk.'])])}),
 // a teendő a figyelmeztető sávon
 BAR:F({
  steam:'{i:press} NŐ A NYOMÁS – koppints ide: ÁLLJ! Vagy felezd a terhelést (WOB)',
  steamW:'{i:press} Szökik a gőz – várj még',
  steamR:'{i:press} Maradt még gőz – indulj, és figyeld a nyomást',
  steamG:'{i:press} Jó így – lassan elfogy a gőz',
  reso:'{i:warn} ERŐS REZGÉS – koppints ide: ÁLLJ! Vagy felezd a terhelést (WOB)',
  resoW:'{i:warn} Csillapodik a rezgés – várj, aztán indulj tovább',
  resoG:'{i:warn} Jó így – lassan át a kristályok között',
  driftL:'{i:left} BALRA SODOR – nyomd a jobb nyilat',driftR:'{i:right} JOBBRA SODOR – nyomd a bal nyilat',driftG:'{i:target} Jó irány – figyeld az áramlatot'}),
 FX:F({N:64,RISE:8,SPR:3.1,R:F([.7,2.9]),LIFE:1.4,BURST_S:1.3,SHARD_S:.8,SHARD_H:9,FLOW:15,HZ:17}) // gőzpamacsok, a kitörés és a kristályhullás ideje; FLOW: a csíkok sebessége (m/s); HZ: a kristályok látható remegése
});
})(typeof window!=='undefined'?window:globalThis);
