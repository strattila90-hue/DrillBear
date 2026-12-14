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
  BG:Object.freeze([])}),        // a parallax hegyeket Dioráma módban a js/hd2dsky.js rajzolja
 NIGHT_DARK:.34,               // éjszakai sötétítés (a klasszikusban .74) – a holdfényes táj látszódjon
 // felszíni háttér (js/hd2dsky.js): színpárok [éjjel, nappal] a látványtervből
 HSKY:Object.freeze({
  TW:1200,DP:.68,               // csempe szélessége (px) és felbontása (a világ-pixelhez igazítva)
  L:Object.freeze(['far','mt','pine']),PF:Object.freeze([.04,.09,.3]),DY:Object.freeze([-34,0,6]),// rétegek, parallaxis, függőleges eltolás
  H:Object.freeze({far:150,mt:190,pine:78}),PINES:150,
  far:['#1d3150','#9fb6cc'],farL:['#2a4466','#b3c6d8'],farSnow:['#6f86a6','#e6eef6'],
  mt:['#22385a','#5a6f8a'],mtL:['#3d5f88','#8199b6'],snowL:['#b8c8dc','#f4f8fb'],snowS:['#6f86a6','#c4d2e2'],
  hill:['#141f22','#3a5a34'],pine:['#16242a','#2f5a34'],pineL:['#24383c','#4a7a44'],trunk:['#1a1410','#4a3420'],
  MOON:'#e8ecf2',MOON_GLOW:'190,210,240',SUN:'#fff1b8',SUN_GLOW:'255,214,140',
  BRICK:Object.freeze([12,6]),MORTAR:'#3a2a20',BRICKS:Object.freeze(['#7f4a32','#8a5236','#74432c','#90603e'])
 }),
 // föld alatti csempék és akna (js/hd2dtex.js)
 HTEX:Object.freeze({
  TP:216,TS:320,                // csempe: 216 képpont = 320 CSS-képpont (≈ 1,5 CSS-képpont / világ-pixel, mint a puffer)
  JIT:.44,                      // a kőtömbök sarkainak elmozdítása (a cellaméret arányában)
  PEB:Object.freeze(['#8a7a66','#6e5a48','#9a8a72','#5a4a3c','#7a6650']),// kavicsok (felszíni látványterv)
  GLOW_LY:Object.freeze([7,8]),CRACK:Object.freeze([.42,.6]),// izzó rétegek és a repedések gyakorisága
  GLOW_STROKE:Object.freeze([Object.freeze([4,'rgba(148,39,17,.55)']),Object.freeze([2.2,'#f47e22']),Object.freeze([1,'#ffd27a'])]),
  GLOW_A:.85,GLOW_PULSE:.3,GLOW_MS:700,// izzás erőssége, lüktetése (ms / radián)
  GLOW_PASS:2,                  // ennyi menetben adódik össze az izzás (a hő-tónus alatt is fényes maradjon)
  HOLE_A:.95,                   // ennyire vágja ki a repedés a föld alatti sötétítést (a láva saját fénye)
  BACK_A:.2,                    // az akna hátsó fala ennyire veszi fel a réteg színét
  INNER:Object.freeze([Object.freeze([16,.34]),Object.freeze([8,.36])]),// belső árnyék [vonalvastagság px, átlátszatlanság]
  RIM:'rgba(255,226,180,.32)',RIM2:'rgba(255,226,180,.16)',LEDGE:.55,LEDGE_C:'rgba(40,28,20,.9)',
  UNDER_DARK:.82,               // a föld alatti sötétítés szorzója (a köpeny izzó rétegeinél tovább csökken)
  HOT_LIGHT:.55,                // forró mélységben ennyivel kevesebb sötétítés (a láva világít)
  HEAT_TINT:.4                  // a forróság narancs színezése Dioráma módban ennyire erős (a klasszikushoz képest)
 }),
 // rétegszínek (a data/catalog.js LY sorrendjében); a klasszikus téma a LY saját színét használja
 LY:Object.freeze([
  '#4e3420',   // talaj: sötét humusz
  '#7a5532',   // üledék: barna homok-agyag sávok
  '#665a4a',   // üledékes kőzet: szürkésbarna mészkő
  '#6e4c44',   // gránit, gneisz: vörösesszürke
  '#363844',   // bazalt, gabbró: kékes sötétszürke
  '#3a4630',   // felső köpeny: sötét olivin
  '#24434c',   // átmeneti zóna: mély kékeszöld (bioszféra-árnyalat)
  '#3a2a22',   // alsó köpeny: sötét vörösbarna kő (izzó repedésekkel)
  '#561c10',   // D″: izzó, sötétvörös
  '#c2601a',   // külső mag: olvadt narancs
  '#e8b860'    // belső mag: fehéren izzó arany
 ])
});
})(typeof window!=='undefined'?window:globalThis);
