/* DrillUp – a „Dioráma” (HD-2D) grafikai téma adatai, v6.00.
   A színek a látványtervekből (felszín éjjel, alsó köpeny 800 km-en, mélységi bioszféra, depó) mintázva.
   Csak megjelenés: a játék fizikája, a mentés és a feliratok nem függnek tőle. */
(function(W){
'use strict';
W.THEMEDATA=Object.freeze({
 KEYS:Object.freeze(['classic','hd2d']),
 DEF:'classic',
 LS:'du_theme',                 // eszköz-szintű beállítás (localStorage), nem a mentés része
 // pixelméretezés: egy világ-képpont ennyi CSS képpont (a világ kisebb felbontásban készül, élesen nagyítva)
 PIX_CSS:1.5,
 PIX_MIN_DP:.34,               // ennél durvábbra nem megyünk (olvashatóság)
 PIX_MAX_DP:1,                 // ennél finomabbra sem (különben nem látszik pixelesnek)
 MAX_BUF_PX:2.2e6,             // a világpuffer legfeljebb ennyi képpont (nagy kijelzőn is gyors)
 // makett-keret (tilt-shift): a látható kép felső és alsó sávja elmosódik
 TILT_TOP:.13,                 // a felső sáv a látható magasság arányában
 TILT_BOT:.11,                 // az alsó sáv (a műszerfal fölött)
 TILT_STEPS:5,                 // ennyi lépcsőben halványul a homály
 TILT_DS:5,                    // a homály-kép kicsinyítése (nagyobb = erősebb homály)
 TILT_A:.85,                   // a homály legnagyobb átlátszatlansága a kép szélén
 // vignetta és színtónus
 VIG_IN:.42,                   // a vignetta belső sugara (a kép átlójának arányában)
 VIG_A:.42,                    // a sarkok sötétítése
 GRADE_A:.16,                  // a színtónus erőssége (soft-light)
 // ragyogás (bloom, halo) a fényforrások körül, teljes felbontásban
 BLOOM_R:1.7,                  // a fény sugarának szorzója
 BLOOM_A:.24,                  // átlátszatlanság a fény erősségének arányában
 // lebegő részecskék (por, parázs, spóra)
 PART_N:72,                    // a készlet mérete (előre lefoglalt)
 PART_LOW:.45,                 // gyenge gépen / Nyugodt képnél ennyi hányaduk látszik
 HOT_C:600,                    // e hőmérséklet fölött (°C) parázs repül
 // színek a látványtervekből
 PAL:Object.freeze({
  dust:'216,194,143',           // fénysugárban lebegő por (felszín, akna)
  ember:'244,126,34',           // parázs a forró mélyben
  emberHi:'255,210,122',
  spore:'107,181,169',          // biolumineszcens spóra
  warm:'255,186,96',            // lámpák halója
  gradeDay:'255,196,128',       // nappali meleg tónus
  gradeNight:'60,96,150',       // éjszakai hűvös kék
  gradeDeep:'255,140,60',       // forró mélység
  vig:'8,6,4'
 }),
 // égbolt és háttér [éjjel, nappal] – a felszíni látványterv holdfényes kékjei; BG: [parallaxis, éjjel, nappal, magasság px] (távoli hegyek, közeli fenyves domb)
 SKY:Object.freeze({top:Object.freeze(['#0d1628','#3a7fd0']),low:Object.freeze(['#34506a','#b4dcf2']),
  grass:Object.freeze(['#2a3a1e','#5a7a30']),
  BG:Object.freeze([Object.freeze([.25,'#33507a','#6f8cae',86]),Object.freeze([.5,'#18262a','#3f6e3c',44])])}),
 NIGHT_DARK:.34,               // éjszakai sötétítés (a klasszikusban .74) – a holdfényes táj látszódjon
 // rétegszínek (a data/catalog.js LY sorrendjében); a klasszikus téma a LY saját színét használja
 LY:Object.freeze([
  '#4e3420',   // talaj: sötét humusz
  '#7a5532',   // üledék: barna homok-agyag sávok
  '#665a4a',   // üledékes kőzet: szürkésbarna mészkő
  '#6e4c44',   // gránit, gneisz: vörösesszürke
  '#363844',   // bazalt, gabbró: kékes sötétszürke
  '#3a4630',   // felső köpeny: sötét olivin
  '#24434c',   // átmeneti zóna: mély kékeszöld (bioszféra-árnyalat)
  '#3e2418',   // alsó köpeny: sötét vörösbarna kő (izzó repedésekkel)
  '#561c10',   // D″: izzó, sötétvörös
  '#c2601a',   // külső mag: olvadt narancs
  '#e8b860'    // belső mag: fehéren izzó arany
 ])
});
})(typeof window!=='undefined'?window:globalThis);
