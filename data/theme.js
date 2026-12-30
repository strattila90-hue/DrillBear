/* DrillUp – a „Dioráma” (HD-2D) grafikai téma adatai, v6.00.
   A színek a látványtervekből (felszín éjjel, alsó köpeny 800 km-en, mélységi bioszféra, depó) mintázva.
   Csak megjelenés: a játék fizikája, a mentés és a feliratok nem függnek tőle. */
(function(W){
'use strict';
W.THEMEDATA=Object.freeze({
 KEYS:Object.freeze(['hd2d']),     // v7.14 (tulajdonosi döntés): a Klasszikus téma megszűnt – mindenki Diorámát kap
 DEF:'hd2d',
 LS:'du_theme',                 // eszköz-szintű beállítás (localStorage), nem a mentés része
 // pixelméretezés: egy világ-képpont ennyi CSS képpont (a világ kisebb felbontásban készül, élesen nagyítva)
 PIX_CSS:.5,                   // v6.10: egy világ-pixel = 0,5 CSS-képpont (telefonon 2× sűrűség: a gép éles, nem maszatos); a kőzet-csempék és a részletek saját, durvább pixelrácsa marad
 PIX_MIN_DP:.34,               // ennél durvábbra nem megyünk (olvashatóság)
 PIX_MAX_DP:2,                 // ennél finomabbra sem (különben nem látszik pixelesnek)
 CAST:Object.freeze({DX:.55,DY:.4,A:.34}),// v6.13: a gép vetett árnyéka – eltolás a gép egységében (jobbra-le, a fény balról-felülről), átlátszatlanság
 SPR_DP:1.5,                   // v6.13: a gép pixel-art sprite-rácsának sűrűsége (rácspont / CSS-képpont); a világpufferhez egész szorzóval nagyítódik, simítás nélkül
 FULL_BUF_PX:9e6,              // v6.13: Auto/natív módban a világpuffer memória-biztonsági korlátja (4K táblán is elfér); a felbontást a Gov lépcsője adja
 MAX_BUF_PX:.8e6,              // a világpuffer legfeljebb ennyi képpont (v6.11: 2,2 M helyett – telefonon lagot okozott)
 PIX_Q:Object.freeze([.75,1,1.15]),// v6.11/v6.12: a puffer sűrűségének felső korlátja a minőség-szint (Gov.q 0..2) szerint (v6.12: tovább csökkentve – lag)
 /* v7.14: a legalacsonyabb minőség (Gov.q = 0) látványprofilja – a kis felbontás felskálázási homályát élénkebb kép ellensúlyozza.
    Csak a rajz léptéke és színe változik; a kőzetek játékbeli mérete és a réteghatárok nem. */
 LOQ:Object.freeze({SAT:1.45,LIT:1.06,PAT:1.6,OUTL:1.7,WALL_A:1.3,WALL_DK:.7,POCK:1.3}),
 CAM_Z:1.03,CAM_ZMAX:1.14,                // v7.11: föld alatt is ~1,75× hátrébb (a közeli kamera 2× helyett legfeljebb 1,14×); (tulajdonosi kérés: az alapnézet hátrébb, mint a kicsinyített képen – a mérce 5,6 m helyett ~9,8 m): 1,8 -> 1,03; v6.13: 1,5 -> 1,8 (nagyobb gép a képen); v6.11: Dioráma módban a kamera ennyivel közelebb (a távoli nézet is): a gép ne vesszen el a képen
 VEH_SC:1.3,                   // v6.10: Dioráma módban a jármű ennyiszer nagyobb (a lánctalp alja a helyén marad)
 VEH_AY:2.05,                  // a lánctalp alja a gép koordinátájában (m), a nagyítás rögzített pontja vízszintes gépnél
 // makett-keret (tilt-shift): a látható kép felső és alsó sávja elmosódik
 TILT_TOP:.2,                  // a felső sáv a látható magasság arányában (v6.13: .07 -> .2, de a gép védett zónájáig sem ér el)
 TILT_BOT:.16,                 // az alsó sáv (a műszerfal fölött; v6.13: .06 -> .16)
 TILT_SAFE_M:6.5,              // v6.13: a gép középpontja körül ennyi méteren belül (fel és le) mindig tűéles a kép – a sávok ide nem érnek
 TILT_Q:8,                     // v6.13: a sávhatárok ennyi képpontos lépcsőkben követik a kamerát (ritka maszk-újraépítés)
 TILT_STEPS:5,                 // ennyi lépcsőben halványul a homály
 TILT_DS:4,                    // a homály-kép kicsinyítése (v6.13: negyed méret – krémesebb homály, töredék költség)
 TILT_STOPS:8,                 // v6.13: a lágy maszk színátmenet-pontjai (a lépcsős halványítás helyett)
 TILT_A:.5,                    // a homály legnagyobb átlátszatlansága a kép szélén
 // vignetta és színtónus
 VIG_IN:.42,                   // a vignetta belső sugara (a kép átlójának arányában)
 VIG_A:.5,                    // a sarkok sötétítése
 GRADE_A:.16,                  // a színtónus erőssége (soft-light)
 // ragyogás (bloom, halo) a fényforrások körül, teljes felbontásban
 BLOOM_R:1.7,                  // a fény sugarának szorzója
 BLOOM_A:.24,                  // átlátszatlanság a fény erősségének arányában
 // lebegő részecskék (por, parázs, spóra)
 PART_N:72,                    // a készlet mérete (előre lefoglalt)
 PART_LOW:.45,                 // gyenge gépen ennyi hányaduk látszik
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
 SKY:Object.freeze({top:Object.freeze(['#0d1628','#4a7fb8']),low:Object.freeze(['#34506a','#b4dcf2']),
  grass:Object.freeze(['#2a3a1e','#5a7a30']),
  BG:Object.freeze([])}),        // a parallax hegyeket Dioráma módban a js/hd2dsky.js rajzolja
 NIGHT_DARK:.34,               // éjszakai sötétítés (a klasszikusban .74) – a holdfényes táj látszódjon
 // felszíni háttér (js/hd2dsky.js): színpárok [éjjel, nappal] a látványtervből
 HSKY:Object.freeze({
  ORB_K:.72,                  // v8.23: a nap és a hold ívének magassága az égbolt magasságához (legalább 150 képpont)
  TW:1200,DP:2,                 // csempe szélessége (px) és felbontása (v6.11: 2 = a 2×-es világpufferhez igazítva, éles fenyves)
  L:Object.freeze(['far','mt','wood','pine']),PF:Object.freeze([.04,.09,.17,.3]),DY:Object.freeze([-34,0,2,6]),// rétegek, parallaxis, függőleges eltolás (v6.13: + távoli, párás erdősáv)
  H:Object.freeze({far:150,mt:190,wood:104,pine:78}),PINES:150,WOODS:170,
  // v6.13 dioráma-mélység: légperspektíva (a rétegek alja a párába vész; a csempébe sütve, képkockánként ingyen), sziklapárkányok, előhegyi fasor
  LZ:Object.freeze([.3,.45,.65,.85]),
  // v7.0 7b-3: távoli kamerán (zo<FAR_ZO[0]) a hegyrétegek fokozatosan (smoothstep) alacsonyabbak, hogy a nap delelő pályája kilásson; FAR_ZO[1]-nél teljes a süllyesztés, közelről (zo>=1) változatlan
  FAR_ZO:Object.freeze([1,.7]),FAR_DROP:Object.freeze([.42,.5,.25,0]),// v6.13: rétegenként a kameranagyítás ennyiedik hatványa hat (a távoli réteg alig nő a közelítéssel – dioráma-mélység)
  /* v8.22: fakóbb, valószerűbb nappali színek (a hó nem ég ki, az erdő sötét fenyőzöld); az éjszakaiak a régiek */HAZE:['#2a3a55','#aebccb'],HAZE_A:Object.freeze({far:.6,mt:.55,wood:.42,pine:.1}),HAZE_TOP:.25,WOOD_MIX:.42,
  STRATA:4,STRATA_A:.2,STRATA_L:'rgba(255,255,255,.1)',FOOT:90,FOOT_H:.13,PINE_VAR:.35,
  TEETH:5,TOOTH:.035,DETAIL_PX:14,UNDER:'rgba(0,0,0,.22)',// v6.11 fenyő: ágszél-fogak száma, mélysége (a fa magasságához), részletek ettől a magasságtól (px), alsó árnyék
  far:['#1d3150','#9fb6cc'],farL:['#2a4466','#5f6f82'],farSnow:['#6f86a6','#e6eef6'],
  mt:['#22385a','#5a6f8a'],mtL:['#3d5f88','#46525f'],snowL:['#b8c8dc','#f4f8fb'],snowS:['#6f86a6','#c4d2e2'],
  hill:['#141f22','#3a5a34'],pine:['#16242a','#253326'],pine2:['#122028','#27503a'],pineL:['#24383c','#4a7a44'],trunk:['#1a1410','#4a3420'],
  MOON:'#e8ecf2',MOON_GLOW:'190,210,240',SUN:'#fff1b8',SUN_GLOW:'255,214,140',
  BRICK:Object.freeze([12,6]),MORTAR:'#3a2a20',BRICKS:Object.freeze(['#7f4a32','#8a5236','#74432c','#90603e'])
 }),
 // föld alatti csempék és akna (js/hd2dtex.js)
 HTEX:Object.freeze({
  TP:216,TS:320,Q:2,            // v6.11: Q = a csempe felbontás-szorzója (2 -> 432 px; élesebb, finomabb pixelek a 2×-es pufferben)
  MICRO:Object.freeze({MAXL:9,BLOB:26,BR:Object.freeze([.05,.16]),BA:.05,DOT:5200,DA:.16}),// v6.11: finom tónusfoltok és egy-képpontos szemcse (csak csempe-készítéskor)
                 // csempe: 216 képpont = 320 CSS-képpont (≈ 1,5 CSS-képpont / világ-pixel, mint a puffer)
  // v6.03: repedéshálózat rétegenként (nincs rács): [repedések, lépés-szám, lépéshossz px, kanyargás rad, elágazás-esély, irány (null = bármerre; rad)]
  NET:Object.freeze([null,null,Object.freeze([5,10,6,.5,.05,1.45]),Object.freeze([3,24,6,.7,.08,null]),Object.freeze([7,14,6,.35,.1,1.5]),
   Object.freeze([4,16,6,.8,.1,null]),Object.freeze([4,16,6,.8,.1,null]),Object.freeze([6,22,5,.9,.16,null]),Object.freeze([9,22,5,.9,.2,null]),null,null]),
  PEB:Object.freeze(['#8a7a66','#6e5a48','#9a8a72','#5a4a3c','#7a6650']),// kavicsok (felszíni látványterv)
  GLOW_LY:Object.freeze([7,8]),CRACK:Object.freeze([.42,.6]),// izzó rétegek és a repedések gyakorisága
  GLOW_STROKE:Object.freeze([Object.freeze([4,'rgba(148,39,17,.55)']),Object.freeze([2.2,'#f47e22']),Object.freeze([1,'#ffd27a'])]),
  GLOW_A:.85,GLOW_PULSE:.3,GLOW_MS:700,// izzás erőssége, lüktetése (ms / radián)
  GLOW_PASS:2,                  // ennyi menetben adódik össze az izzás (a hő-tónus alatt is fényes maradjon)
  HOLE_A:.95,                   // ennyire vágja ki a repedés a föld alatti sötétítést (a láva saját fénye)
  BACK_A:.2,                    // az akna hátsó fala ennyire veszi fel a réteg színét
  INNER:Object.freeze([Object.freeze([16,.34]),Object.freeze([8,.36])]),// belső árnyék [vonalvastagság px, átlátszatlanság]
  RIM:'rgba(255,226,180,.32)',RIM2:'rgba(255,226,180,.16)',LEDGE:.55,LEDGE_C:'rgba(40,28,20,.9)',
  UNDER_DARK:.7,                // a föld alatti sötétítés szorzója (a köpeny izzó rétegeinél tovább csökken)
  HOT_LIGHT:.55,                // forró mélységben ennyivel kevesebb sötétítés (a láva világít)
  HEAT_TINT:.4                  // a forróság narancs színezése Dioráma módban ennyire erős (a klasszikushoz képest)
 }),
 // v6.03 C) szakasz: föld alatti részletek (js/hd2dground.js) – méterben és sprite-képpontban
 // v6.08: térbeli talajsáv a felszínen (js/hd2dslab.js) – a felszín vonala mögött hátrafelé futó terep, ferde (kabinet) vetítéssel.
 // Színpárok [éjjel, nappal]; DEPTH_M a sáv mélysége (m), OBL a vetítés rövidülése, PAR a hátsó sor lassabb görgése (parallaxis).
 HSLAB:Object.freeze({DEPTH_M:20,OBL:.3,DMIN:18,DMAX:84,BANDS:10,PAR:.22,LEDGE:Object.freeze([4,2,16]),LIP_H:7,ROWS:9,CELL:1.6,BASE:Object.freeze([-54,210]),ROAD:Object.freeze([.58,.8]),JOINT:6,
  NEAR:Object.freeze(['#18300f','#3c7a24']),FAR:Object.freeze(['#2a3a44','#8eae74']),ROADC:Object.freeze(['#2a2418','#8c7452']),RUT:Object.freeze(['#17130c','#5c4830']),
  PAD:Object.freeze(['#2a2a2c','#6f6a61']),PADF:Object.freeze(['#2e3034','#7a746a']),JNT:Object.freeze(['#18181a','#4a4740']),TUFT:Object.freeze(['#12260e','#3a7428']),TUFT2:Object.freeze(['#26421a','#8ccc5a']),
  STONE:Object.freeze(['#3a3a3c','#a29e94']),STONEH:Object.freeze(['#55555a','#d8d4c8']),PUD:Object.freeze(['#22303c','#a8c8da']),OIL:Object.freeze(['#101012','#3e3a36']),BUSH:Object.freeze(['#16300f','#3e7c2c']),
  // v6.08 2. szakasz: épületek mélysége – fajtánként [tető éjjel, tető nappal, oldalfal éjjel, oldalfal nappal]; 0 műhely, 1 tartály, 2 irányítóközpont, 3 raktár, 4 állomás, 5 energiaközpont, 6 beton, 7 sárga daru
  BLD:Object.freeze([Object.freeze(['#2a2c30','#5a5e66','#3a2018','#7a4630']),Object.freeze(['#30383e','#a8b4bc','#262c32','#6c7880']),Object.freeze(['#2c3036','#7c848e','#24282e','#5a626c']),
   Object.freeze(['#2a3036','#7a8a94','#20262c','#52606a']),Object.freeze(['#2e2a26','#8a7a68','#2a1e18','#6a4a38']),Object.freeze(['#2a2e34','#6e7884','#22262c','#4e5864']),Object.freeze(['#2a2a28','#8a8070','#1c1c1a','#5a5448']),Object.freeze(['#4a3a10','#e0b030','#3a2c0a','#a87e14'])]),
  SEAM:3,
  /* v8.22: festett rét és beton (assets/scene/meadow.webp, tools/meadow.py): W_M a kép szélessége (m), ROWS sor, CELL a sor magassága, TOP a fűszálak kezdete, SOLID ettől zárt a fű,
     STEP két sor távolsága, PAD_Y / PAD_H a beton helye (képpont), PAD_N ennyi csíkban görög, NIGHT az éjszakai árnyalás; LEDGE_A a rétegpárkány [világos lap, árnyék, él] ereje */
  MEADOW:Object.freeze({W_M:24,ROWS:10,CELL:60,TOP:2,SOLID:26,STEP:25.6,PAD_Y:600,PAD_H:120,PAD_N:10,NIGHT:'#56617a',JNT_A:.5}),LEDGE_A:Object.freeze([.035,.2,.09]),
  FLOW:Object.freeze(['#ffd84a','#ff7aa0','#ffffff','#9ad0ff']),LIP:Object.freeze(['#4a5a3a','#d8e8a0']),TREE_D:Object.freeze([.15,.95])}),
 // v6.10 Dioráma: véletlen időjárás a felszínen (js/hd2dweather.js). W: súlyok [nap, eső, vihar, hó]; DUR: tartam (s); TR: átúszás (s)
 HWX:Object.freeze({W:Object.freeze([.42,.26,.14,.18]),DUR:Object.freeze([120,300]),TR:20,DT_MAX:.25,DAY_P:.3,/* v8.36: ha ma még nem volt csapadék, ekkora eséllyel kezdődik a 2–5 percenkénti döntéskor */
  VEIL:Object.freeze([.22,.38,.12]),VEIL_C:'#1e2530',VEIL_SNOW:'#c8d2e0',
  /* v8.22: borult ég a háttéren, az épületek mögött (render/skybake.js SKB.cast): K az eső, a vihar és a hó súlya; C [éjjel, nappal] szín fent és a látóhatárnál, A az erősség fent, a hegyeknél, a talajnál */
  CAST:Object.freeze({K:Object.freeze([.85,1,.6]),TOP:Object.freeze(['#0d1118','#5d6771']),LOW:Object.freeze(['#171d26','#98a2aa']),A:Object.freeze([.97,.86,.34])}),
  POOL:1100,/* ebből egyszerre csak a talaj fölötti látszik */GND_DX:8,/* v7.49: a domb-vonal mintaköze, képpont */RAIN_N:260,STORM_N:1.6,RAIN_V:900,RAIN_L:14,RAIN_A:.55,RAIN_C:'#c8d8ec',WIND:.18,SPLASH:24,SPLASH_HZ:9,
  SNOW_N:220,SNOW_V:45,SNOW_SW:1.3,SNOW_AMP:14,SNOW_A:.85,SNOW_C:'#f4f8ff',SNOW_UP:1/90,SNOW_DN:1/240,SNOW_H:4,
  /* v7.16: a hósáv a nyitott aknák fölött kimarad (képpontban a járatfal szélessége), a felszínen dolgozó gép körül letaposott */
  SNOW_HOLE_PX:24,SNOW_FEATHER_PX:12,SNOW_HOLE_D:1.5,SNOW_HOLES:8,SNOW_TRAMPLE:.35,SNOW_TRAMPLE_M:5,SNOW_TRAMPLE_RY:3,
  BOLT_P:.12,FLASH_DEC:3.2,FLASH_A:.35,FLASH_C:'#e6eeff',BOLT_SEG:9,BOLT_JIT:40,THUNDER_D:Object.freeze([.4,1.8])}),
 // v6.10 Dioráma: a jármű koszolódása (js/hd2dmud.js). Sebességek 1/s (0..1 kosz); UP: [fúrás, haladás, állás] a föld alatt (UG_M mélység fölött);
 // DN: tisztulás a felszínen, esőben (1+RAIN_K)-szor gyorsabb. A sávok a gép rendszerében (m): [y0, y1, átlátszóság]; X: a gép hossza
 HMUD:Object.freeze({UG_M:2.5,UP:Object.freeze([1/60,1/150,1/900]),DN:1/300,RAIN_K:6,DT_MAX:.25,MIN:.01,DARK:'#2a2622',DARK_K:.55,DRY:'#d8cbb0',DRY_K:.55,X:Object.freeze([-14.6,3.6]),
  BANDS:Object.freeze([Object.freeze([1,2.4,.55]),Object.freeze([.3,1,.4]),Object.freeze([-1.2,.3,.24]),Object.freeze([-5.6,-1.2,.12])]),BODY:Object.freeze([-5,.4]),
  SPLAT_N:160,SPLAT_R:Object.freeze([.03,.12]),SPLAT_A:.55,DRIP_V:.4,DRIP_A:.5,DRIP_N:14,DRIP_W:.07}),
 // v6.10 Dioráma: kőtömbös rétegek (js/hd2drock.js). L rétegenként (index.html LY): null = nincs tömb, különben
 // [pad-osztás (m), tömbszélesség min, max (m), kontraszt 0..1, ízület-dőlés (pad-osztás arányában), perem-hullám (m), pad-szórás (arány)]
 HROCK:Object.freeze({L:Object.freeze([null,Object.freeze([2.4,1.8,9,.85,1,.25,.5]),Object.freeze([1.9,1.6,7.5,1,1,.2,.45]),Object.freeze([3.2,1.8,6,1,1.2,.34,.6]),
   Object.freeze([4.2,1.1,2.4,.95,.25,.1,.3])]),MERGE:.55,KINK:.7,CH:3,
   /* v8.21: a festett kőzet látszik, a tömbökből halvány tónuseltérés és hajszálrepedés maradt (TINT a tömbök tónusa, SH / SHW a pad alatti árnyék ereje és
      szélessége, JA / JW az ízület repedésének ereje és szélessége, HI a világos perem) */TINT:.05,SH:.2,SHW:2.4,JA:.34,JW:.8,HI:.09,LITE:'#fff1dc',DARK:'#000000',MAXR:60,MAXB:60,
   /* v7.10: kötegelt rajz (js/hd2drock.js) – a tömbök tónusa NQ alfa-fokozatra kerekítve, egy rétegben legfeljebb CAP tömb */NQ:4,CAP:2048}),
 // v6.09 Dioráma: akna-szerelvények (js/hd2dshaft.js); a távolságok képpontban az akna közepétől (a járat fél szélessége 22 px), a lépések méterben
 HSHAFT:Object.freeze({IN:19,SET_M:6,BRACE:.4,RUNG_M:.5,FLANGE_M:4,LAD:Object.freeze([-15,-9]),CAB:Object.freeze([2,5]),PIPE:9,COL:16,COL_H:9,HZ:4,
  WOOD:Object.freeze(['#5a3a1e','#a87a48']),WOODS:'rgba(0,0,0,.45)',LADC:'#8a6238',CABC:'#1c1814',CABH:'rgba(220,220,230,.35)',PIPEC:Object.freeze(['#5e646a','#a8b0b6']),
  CONC:Object.freeze(['#7a766e','#b8b2a6']),HAZ:Object.freeze(['#f0b020','#1a1b1e'])}),
 HGND:Object.freeze({
  PIX:1.5,                      // egy sprite-képpont ennyi CSS-képpont (mint a világpuffer)
  CELL:5,MIN_D:1.2,MAX_CELLS:900,// a részletek rácsa (m), legkisebb mélység (m), legfeljebb ennyi cella képkockánként (távoli nézet)
  // rétegenként (data/catalog.js LY sorrendjében): [sűrűség, arány, 1. fajta, 2. fajta, kristály-szín]; fajta: 0 semmi, 2 gyökér, 4 kristály, 5 parázs
  // v8.21: a pixelkő (1) és a pixelcsiga (3) megszűnt; a helyük üres, így a gyökerek, kristályok és zárványok pontosan a régi helyükön vannak
  RULE:Object.freeze([null/* v8.22: a pixelgyökerek helyett a festett talajkép saját gyökerei látszanak */,null,null,Object.freeze([.24,.4,4,0,0]),Object.freeze([.18,.45,4,0,1]),
   Object.freeze([.2,.5,4,0,2]),Object.freeze([.24,.62,4,0,3]),Object.freeze([.2,.55,5,4,4]),Object.freeze([.22,.7,5,0,4]),null,null]),
  ROOT:Object.freeze(['#5a3a20','#3a2414']),
  // kristályok: körvonal, test, fény (ez a derengés színe is), árnyék, csillanás – ametiszt, kék, olivin, türkiz (bioszféra), izzó narancs
  CRY:Object.freeze([Object.freeze(['#2a1440','#8a52d0','#c8a0ff','#5a2a90','#fff']),Object.freeze(['#102838','#3a8ac8','#9ad8ff','#1e5a88','#fff']),
   Object.freeze(['#18300e','#6aa83a','#c0f080','#3a6a1e','#fff']),Object.freeze(['#0a2c2c','#2ab8a8','#8af8e8','#147a70','#fff']),Object.freeze(['#401808','#e0601a','#ffc060','#902a08','#fff4c0'])]),
  EMBER:Object.freeze(['#5a1a08','#e8501a','#ffd070']),EMB_W:13,// parázsló zárvány színei és szélessége (sprite-képpont)
  CRY_PX:Object.freeze([96,66]),CRY_N:5,CRY_W:20,CRY_CUT_M:2.4,CRY_Z:Object.freeze([.65,1.35]), // kristályüregek: képméret, változat színenként, szélesség (sprite-képpont) és szórása; CRY_CUT_M: ilyen közel haladó járat átfúrta (a fénye kialszik)
  GLOW_MAX:48,CRY_R:9,EMB_R:7,  // kristály-fények: legfeljebb ennyi, sugár (sprite-képpontban)
  HOLE_A:.85,GLOW_A:.5,GLOW_R:1.4,PULSE:.25,PULSE_MS:900,// a sötétség kivágása, a derengés erőssége / mérete, lüktetés
  TURF_W:96,TURF_UP:6,TURF_DN:12,TURF_ROOTS:9,// fűszegély: csík szélessége, fű fölfelé, gyökér lefelé (sprite-képpont), gyökerek száma
  GRASS_N:Object.freeze(['#1e3a1c','#2c5426','#4a6a3a','#1a120c']),GRASS_D:Object.freeze(['#3e7a2a','#5aa03a','#a8d070','#3a2414']),// éjjel / nappal: fű, világos fű, hegy, humusz
  FLOWER:Object.freeze(['#ffe066','#ff8aa0','#f0f0ff']),
  CUT_M:14,CUT_A0:.18,CUT_STEPS:40// keresztmetszet: ennyi méter alatt éri el a sötétség a teljes erejét, a felszínnél ennyiszerese
 }),
 // v6.00 3. szakasz: a gép Dioráma-rajza (js/hd2dmach.js) – gépi koordináták méterben, a gép saját rendszerében
 /* v6.15 D: a jobb szélső 0–6371 km-es mélységskála (js/gauge.js) – réz-üveg műszercső. Képpontok a kijelzőn (logikai px).
    A cső, a keret, a szegecsek, a rétegtextúrák és a feliratok egy előre megrajzolt háttérvászonra kerülnek; képkockánként csak a kapszula és a kártya. */
 DSCALE:Object.freeze({
  TW:16,          // a cső belső szélessége
  RIGHT:10,       // a cső jobb széle és a kép jobb széle közti hely (benne a valós arányú csík)
  STRIP_W:4,      // a valós arányú (lineáris) csík szélessége
  FRAME:3,        // a rézkeret vastagsága
  CAP_H:8,        // a felső/alsó végkupak magassága
  TOP:50,         // a cső teteje
  BOTTOM:64,      // a cső alja a kijelző aljától
  MINH:11,        // a vékony (kéreg-) rétegek legkisebb magassága
  MIN_H:160,      // ennél rövidebb cső nem jelenik meg
  LBL_PX:9,       // a feliratok betűmérete (legalább 9 px)
  LBL_GAP:11,     // két felirat legkisebb függőleges távolsága (alapvonaltól alapvonalig)
  FLAG_GAP:9,     // a felirat közepe és a rekordzászló (10 px magas) legkisebb távolsága
  LBL_W:38,       // a feliratoszlop szélessége a cső bal oldalán
  RIV_STEP:30,    // szegecstávolság a kereten
  CAP_W:10,       // a mélységkapszula ennyivel szélesebb a csőnél
  CAP_HT:11,      // a kapszula magassága
  GLOW_HZ:.8,     // a kapszula ragyogásának lüktetése („kevesebb mozgás” beállításnál állandó)
  CARD_HZ:10,     // a réteg-kártya szövegének frissítése (Hz)
  FLAG_HZ:4,      // a rekordzászló legfeljebb ennyiszer rajzolja újra a hátteret (Hz)
  CARD_GAP:6,     // a kártya és a skála panelje közti hely
  BRASS:Object.freeze(['#f6dc8a','#c9963a','#7a5418','#3e2a0c']), // fény -> árnyék
  // rétegtextúrák (a katalógus LY sorrendjében): [alap, sötét, világos, minta]
  LAYERS:Object.freeze([
   Object.freeze(['#6e4420','#3f2410','#a5703a','soil']),   // talaj: kavicsok
   Object.freeze(['#c9a25a','#8f6c30','#ecd08e','sed']),    // üledék: homok-agyag csíkok
   Object.freeze(['#a8a68a','#6c6a52','#d6d4b8','strata']), // üledékes kőzet: rétegzett padok
   Object.freeze(['#c46a6a','#7c3434','#efb0a8','gran']),   // gránit: rózsaszín-szürke pöttyök
   Object.freeze(['#4a5468','#262c3a','#7d889e','bas']),    // bazalt: sötét, hólyagüregek
   Object.freeze(['#3c8a34','#1d4c19','#8fd070','grain']),  // felső köpeny: olivinszemcsék
   Object.freeze(['#1f8fa8','#0c4e60','#7fe0f0','grain']),  // átmeneti zóna: ringwoodit
   Object.freeze(['#b8501a','#6a2a0a','#f08a40','dense']),  // alsó köpeny: sűrű, sötétebb
   Object.freeze(['#c82c16','#6e1208','#ff7a50','dense']),  // D″ réteg
   Object.freeze(['#ff9418','#b84a00','#ffd060','flow']),   // külső mag: áramló, izzó
   Object.freeze(['#ffe39a','#e0a040','#ffffff','glow'])    // belső mag: fehéren izzó
  ])
 }),
 /* v6.15 B: a hidraulikus felállító ipari darujának elhelyezése (js/hyd.js). Hosszak a gép egységében (m), képpontok a vásznon.
    A daru a terepre (HILL.E) áll; meredek helyen nem jelenik meg; a magassága a nézethez igazodik, a gém csúcsa nem lóg ki. */
 // v6.15 F: a forgó fúrófej rajza (js/headfx.js) – a kúp a VART fej-sprite geometriája (assets/veh/head*.svg), gépi méterben
 HEADFX:Object.freeze({
  XB:-1.5,XT:.42,XTIP:.55,RB:1.85,// a kúp alapja (x), a spirálélek vége (x), a csúcs (x), az alap sugara
  TW:2.4,NS:14,                   // a spirál csavarodása az alaptól az él végéig (rad), mintapontok élenként
  DMAX:.2,B0:.1,B1:.45,           // a kirajzolt fázis legfeljebb ennyi élperiódust lép képkockánként; az elmosódás kezdete…teljes értéke
  STEEL:'#8b97a3',STEEL_A:.85,    // Dioráma-színezés után: az acél visszaállítása ('color' keverés)
  GROOVE:'#0b0d10',GROOVE_A:.8,   // sötét horony (a kúp felülete az élek között)
  FLANK:'#4a5560',FLANK_A:.45,    // a felső, fény felé néző oldal
  EDGE:Object.freeze(['#101215','#a9b4bf','#eef3f7']),// az él: sötét körvonal, acél, fényes csiszolt sáv
  EDGE_W:Object.freeze([.22,.14,.06]),
  HOT:Object.freeze(['#3a1006','#ff6a1a','#ffd08a']),// izzó él (a hő szerint keverve)
  TOOTH:'#f2c14e',TOOTH_D:'#4a3206',TOOTH_R:.1,TOOTH_T:Object.freeze([.1,.32,.54,.76]),// keményfém vágófogak az élen
  NT:3,TRAIL_K:1.6,TRAIL_A:.6,    // elmosódáskor: a nyomvonal tagjai, hossza (a képkockánkénti lépés szorzója), átlátszósága
  BLUR_C:'#97a2ad',BLUR_A:.32,    // elmosódó sáv a kúpon
  GLINT:'#ffffff',GLINT_R:.2,GLINT_TH:.8,// csillanás: szín, méret (m), küszöb (a fényirány és az él normálisának egyezése)
  LX:-.5,LY:-.86                  // fényirány a képen (balról-felülről)
 }),
 // v6.15 F: a géptest anyagai a Dioráma statikus rétegében (js/matfx.js), a réz-színezés után – gépi méterben (a hajótest-sprite szerint)
 MATFX:Object.freeze({
  PLATE:'#59636d',PLATE_A:.9,PLATE_M:'#6d7781',PLATE_MA:.55,// sötét edzett acél: 'color' + 'multiply'
  HULL:Object.freeze([-13.45,-1.72,7.85,3.46]),// a lemezelt felület (x, y, szélesség, magasság)
  GLASS:'#9cc8de',GLASS_A:.6,WINS:Object.freeze([-9.22,-1.32,3.26,1.1]),// ablakok: üveg-kék visszaállítás
  SEAM:'#07080a',SEAM_HI:'rgba(255,255,255,.22)',SEAM_W:.05,// mély lemezillesztés: sötét vonal + fényperem
  SEAMS_X:Object.freeze([-11.0,-7.6]),SEAMS_Y:Object.freeze([-1.38,1.3]),
  BRASS:Object.freeze(['#4e3706','#b98a1e','#f0c95a','#fff4c4']),// csiszolt sárgaréz: árnyék, alap, fény, csillanás
  POSTS:Object.freeze([-12.25,-9.35,-5.65]),POST_W:.17,POST_Y:Object.freeze([-1.66,1.74]),// sárgaréz oszlopok
  RIVET_Y:Object.freeze([-1.5,1.49]),RIVET_X:Object.freeze([-12.95,-6.0,.25]),RIVET_R:.045,// szegecssorok
  HAZ:Object.freeze(['#f5c400','#111214']),HAZ_W:.2,// veszélyjelző sáv
  HAZ_HULL:Object.freeze([-5.94,-1.72,.19,3.46]),HAZ_SHIELD:Object.freeze([-4.72,-1.63,.29,3.25]),// a hajótest és a pajzs sávja (x, y, sz, m)
  SH:Object.freeze([-4.8,-1.8,3.35,3.6]) // a pajzs (az elülső acél visszaállításához)
 }),
 // v6.15 A: független futómű rajza (js/vart.js, js/suspbind.js) – a fizikai állandók a data/physics.js-ben (SUSP_*, PITCH_*, ROCK_*)
 SUSPV:Object.freeze({
  GAIN:1,          // a görgő-elmozdulás rajzolt nagysága (1 = valódi, m)
  // a görgők helye és a felfüggesztés méretei: data/undercarriage.js
  ROCK:Object.freeze(['#6b5f50','#8a7c69','#3d342b','#a89a84']),// kő: test, fény, árnyék, csillanás
  HIT_V:1.1,       // ennél gyorsabb ütközésnél (m/s) koccanás és rezgés
  HIT_MS:260       // két koccanás között legalább, ms
 }),
 /* v6.14: a gép három rétege (js/mlayer.js): statikus test gyorsítótárból -> lánctalp -> elülső mozgó réteg.
    A mozgó részek téglalapjai a gép saját egységében [x0,y0,x1,y1]; a rajz, a színezés és a körvonal képkockánként csak ezeken fut. */
 MLAY:Object.freeze({
  ON:true,
  LIN_Q:1/512,                  // a transzformáció kerekítése (a méret arányában): 300 px-es spriteon ≤0,3 px eltérés, lejtőn ritka újrarajzolás
  STABLE:2,                     // ennyi változatlan képkocka után épül újra a statikus réteg (nagyítás/fordulás közben a régi, teljes út fut)
  BOX:Object.freeze([17.4,8.6]),// a gép doboza (OUTL: -14,2…3,2 × -5,2…3,4) – a puffer mérete ebből, nem a helyzetből
  PAD:2,                        // a mozgó téglalapok ráhagyása (sprite-képpont, élsimítás)
  MAXR:28,                      // legfeljebb ennyi mozgó téglalap
  DIRT_Q:32,                    // a kosz lépcsője (S.depth/2500 harminckettedei – ~78 m-enként rajzolódik újra a test)
  WEAR_Q:50,
  LF_Q:500,                     // a futómű-emelés lépcsője (gépegység)
  CREW:Object.freeze([-9.6,-1.6,-5.85,.55])/* ajtó és szárnya (js/hatch.js) */,
  SCREW:Object.freeze([-13.1,.55,-5.6,1.25]),
  HOPPER:Object.freeze([-15.2,.5,-13.0,2.0]),
  PLATE_X:Object.freeze([-8.95,-5.85]),PLATE_IN:1.38,PLATE_OUT:.36,
  TRACK:Object.freeze([-12.4,-.1,-.6,2.9]),// v6.15 A: + rugóút és a bólintás ellenforgatása
  LEGS:Object.freeze([-12.6,-1.2,-.6,2.5]),
  JOINT:Object.freeze([-6.45,-1.65,-4.55,1.65]),
  FRONT:Object.freeze([-4.95,-2.45,1.75,2.45]),
  ENGINE:Object.freeze([-13.3,-2.1,-8.8,.3]),ENG_RISE:3.6,
  MAST:Object.freeze([-8.45,-4.4,-6.5,-1.35]),
  LAMP_R:.72,                   // a test lámpáinak (VL.P) sugara fénykörrel
  SWEEP:Object.freeze([-13.15,-1.75,-5.9,.6]),// a lemezek (hullFx) csillanása 4+ szinten, mozgó felületi minta
  ALL:Object.freeze([-15.3,-6.5,3.3,4.2]) // sérülés, szenzor-szikrák, izzás: az egész gép
 }),
 HMACH:Object.freeze({
  COPPER:'#b8642c',COL_A:.55,   // a test színezése: réz árnyalat 'color' keveréssel, ennyire erős (a fényesség marad)
  WARM:'#c98a5a',OV_A:.5,       // meleg 'multiply' fátyol: sötétebb, telítettebb réz (éjjel se fakuljon ki)
  RIM:'#ffe0a8',RIM_A:0,RIM_M:.07,// peremfény a felső élen: szín, erősség, vastagság méterben (legalább 1 képpont)
  COP:Object.freeze(['#6a3418','#b8622c','#e8a060','#ffd8a0']),// réz: árnyék, alap, fény, csillanás
  BRS:Object.freeze(['#5a4410','#b08a2a','#e6c45a','#fff0b0']),// sárgaréz
  IRON:'#2a2622',
  DOME:Object.freeze([-9.75,-1.73,.46]),// gőzdóm: középpont x, talp y (v7.16: a festett test tetején, -1,73), sugár
  STACKS:Object.freeze([Object.freeze([-9.95,-2.13,-2.93,.11]),Object.freeze([-9.5,-2.13,-2.73,.09])]),// kémények: x, alj, tető, félszélesség
  TUCK_M:1.2,TUCK_Q:6,TUCK_A:0,// v7.32: a dóm és a kémények behúzása a tető alá (m), lépcsők száma, a gőz erőssége behúzva
  PIPE:Object.freeze([-9.3,-1.81,-6.05,-1.7,.08]),// v7.16: a cső a tetőn fekszik (−1,81 + 0,08 = −1,73)
  // sárgaréz gőzcső: kezdet x, magasság y, vég x, leágazás alja y, félvastagság
  FLANGE:1.05,                  // karimák távolsága a csövön (m)
  RIVET:Object.freeze([-13,-6,.38,-1.78,1.18,.045]),// szegecssorok: x-tól, x-ig, lépés, felső y, alsó y, sugár
  WIN:Object.freeze([-9.05,-1.15,3.05,.9]),// kabinablakok együtt (x, y, szélesség, magasság)
  WIN_A:.22,WIN_C:'rgba(255,200,120,1)',// éjjeli meleg ablakfény
  STEAM_N:5,STEAM_MS:2600,STEAM_RISE:2.2,STEAM_R:Object.freeze([.16,.62]),STEAM_A:.5,STEAM_C:'rgba(236,232,224,1)',// gőz a kéményekből
  CONE:'rgba(255,214,128,.3)',  // a fényszórók fénykúpja (meleg, erősebb a klasszikusnál)
  CONE0:.14,                    // a kúp hosszának ennyi részén erősödik fel (a gép teste fölött átlátszó marad)
  SURF_SFY:.1,                // felszíni kamera: a gép a kép közepe táján, hogy alatta a rétegek is látsszanak (klasszikus: .17)
  HOLE_A:.35,                   // v6.02: a gép lámpái ennyire oszlatják a sötétséget a gép körül (előre a fénykúp világít)
  SURF_D:20,CONE_FWD:.5,CONE_DAY:1 // v6.02: a felszín közelében (m) csak az előre néző (cos ≥ .5) kúp látszik; v6.13: nappal nem látszik (szürkén kimosta a tájat), szürkületben fokozatosan erősödik
 }),
 // v6.00 4. szakasz: izometrikus depó (js/hd2ddepot.js) – világkoordináták méterben (x jobbra-le, y balra-le, z fel)
 // v6.13 Dioráma: a felszíni műhely részletei (js/hd2dws.js); W×H: a műhely mérete (CSS-képpont, mint az index.html alaprajza)
 HWS:Object.freeze({W:220,H:90,
  SH_C:'#0a0806',SH_LEN:.5,SH_UP:9,SH_FOOT:.55,SH_DAY:1,SH_NIGHT:.35,// vetett árnyék: hossz a falmagassághoz, a talajsáv mélysége (px), nappal/éjjel
  AO_A:.28,AO_H:4,RIM:'#ffe2b0',RIM_A:.32,RIM_W:2,           // fal tövének sötétedése, peremfény (bal/felső él)
  GLASS:'#5d7d94',GLINT:'#e8f4ff',GLINT_A:.7,GUTTER:'#2c2e33',GUTTER_L:'#6a6e76',// felülvilágítók, ereszcsatorna
  CHIM_B:'#6a3a26',SOOT:'#151210',PIPE:'#3a3d42',FRAME:'#2a1e14',SILL:'#8a7a66',RIVET:'#d8b070',BULB_OFF:'#6a6a60',
  WARM:'#ffb84a',WARM_A:.55,REFL:'#e8f4ff',REFL_A:.35}),     // ablak: esti meleg fény alul, nappal ferde égbolt-tükröződés
 // v6.13: a főmenü HD-2D / taktilis steampunk megjelenése (js/mmhd.js). Színek: szálcsiszolt sárgaréz, sötét bronz/acél, meleg borostyán
 HMM:Object.freeze({BRASS:'#D4A359',BRASS_L:'#f3d58e',BRASS_D:'#7a5420',BRONZE:'#2b2219',STEEL:'#3a3632',AMBER:'#ffb447',OK:'#7ee08a',
  TOAST_TOP:70,                 // a főmenün a rendszerüzenet teteje a biztonsági sáv alatt (CSS-képpont) – a telemetria-fejléc alatt
  DUST:50,DUST_LOW:14,EMBER:40,EMBER_LOW:10,STEAM:9,STEAM_LOW:3,SPARK:120,// részecskék száma (teljes / gyenge gépen)
  STEAM_V:Object.freeze([10,22]),STEAM_R:Object.freeze([26,60]),STEAM_A:.11,STEAM_LIFE:Object.freeze([5,9]),// gőz: emelkedés (px/s), méret, átlátszóság, élettartam (s)
  LAMP:Object.freeze([[.16,.12,.34],[.84,.1,.3],[.5,.02,.42]]),LAMP_RGB:'255,178,92',LAMP_A:.3,// függő bányalámpák: x, y (a kép arányában), sugár; meleg fény
  EMB_TONES:8}),
 HDEP:Object.freeze({
  PW:56,PH:46,ZTOP:14,          // a telek mérete (m) és a legmagasabb elem (kémény, daru) a képkivágáshoz
  PIX:1.5,                      // egy pixel-art képpont ennyi CSS-képpont (mint a világnál)
  ZOOM_TALL:1.28,               // keskeny (álló) vásznon legfeljebb ennyivel nagyobb a telek, mint a szélesség (a széle kilóg, a magasság kitöltve)
  ZOOM_WIDE:1.45,               // fekvő vásznon legfeljebb ennyivel nagyobb, mint ami a magasságba fér
  ZOOM_WIDE_BIG:1.15,           // v7.91: magas (laptop) vásznon ennyi – a kémény, a konténerek és a kocsik is beférnek; köztes magasságon átmenet
  BIG_H:Object.freeze([240,420]),// a vászon CSS-magassága (px), amelyen a ZOOM_WIDE -> ZOOM_WIDE_BIG átmenet kezdődik és véget ér
  FOCUS:Object.freeze([26,22,2]),// a kép közepére kerülő pont (a telep közepe): x, y, z
  BG:'#3e5726',                 // a telken túli táj
  WS:Object.freeze([2,12,15,15,7]),// műhely: x, y, szélesség (x), mélység (y), falmagasság
  OF:Object.freeze([33,3,10,9,5]),// iroda
  YARD:Object.freeze([4,2,24,9]),// konténerudvar: x, y, szélesség, mélység (a raktártelep szintjével telik)
  CONT:Object.freeze([6,2.4,2.6]),// konténer: hossz, szélesség, magasság
  BELT:Object.freeze([17,21,41,21,1.6,1.2]),// szalag: x0, y, x1, y, szélesség, magasság (a műhelytől a darúig)
  RAIL_X:48,RAIL_W:3,           // vágány tengelye (x) és szélessége; a vonat a −y irányba (jobbra fel) indul
  HOME_Y:9,WAG_L:6.5,LOCO_L:9,// a mozdony orra itthon (v6.02: a teljes szerelvény a telken áll, a kocsik a daru alatt), kocsihossz, mozdonyhossz
  DPR_MAX:3,                    // a depóvászon legnagyobb képsűrűsége (eszköz-képpont / CSS-képpont)
  CRANE:Object.freeze([43,14,11]),// darutorony: x, y, magasság
  MACH:Object.freeze([17.2,12,13,6]),// a fúrógép dokkhelye (v7.31: hátával a Műhely jobb falának ürítőkapujánál; pihenőben DOCKDATA.REST_DX-szel előrébb): x, y, hossz (x), szélesség (y)
  PAD:Object.freeze([17,12,18.6,6.6]),// a gép placca a Műhely jobb fala előtt
  TREES:Object.freeze([[1,44],[8,45],[1,36],[55.5,19],[55.5,40],[55.5,30],[55.5,6],[44,1],[13,1],[1,3],[1,9],[55.5,42.2]]),// a bekötőút, a mellékvágány és a targonca útja mellől odébb
  LAMPS:Object.freeze([[22.6,29.6],[28.6,27],[43.6,28.4],[28.2,11.8],[18,9]]),
  WK_RIM:'rgba(255,236,190,.55)',// v6.13: a munkások peremfénye (bal-felső élek)
  WK_SH:Object.freeze({L:4.2,C:'rgba(0,0,0,.26)'}),// v6.13: a munkások vetett árnyéka: hossz a figura-egységben, szín
  GRASS:Object.freeze(['#4f6a2e','#5a7834','#46602a']),
  DIRT:'#8a7656',CONC:Object.freeze(['#8e8a80','#7e7a70','#a09a8e']),
  BRICK:Object.freeze(['#8a3a24','#a8482c','#6a2c1a']),ROOF:Object.freeze(['#4a4e58','#3a3d46','#5c616c']),
  WOOD:Object.freeze(['#7a5232','#9a6a40','#5a3a22']),ROOF2:Object.freeze(['#6a4a2e','#55391f','#80593a']),
  CC:Object.freeze([['#b8432f','#8a2e20','#d8604a'],['#2f6aa8','#204c7c','#4a88c8'],['#3f8a54','#2c6a3c','#5aa870'],['#d6a21f','#a87a14','#f0c040']]),
  IRON:Object.freeze(['#2a2c30','#1a1b1e','#44474e']),RAIL:'#b0b4ba',TIE:'#5a3a22',BALLAST:'#6a645a',
  COP:Object.freeze(['#b8622c','#7a3c18','#e8a060']),COP_D:Object.freeze(['#7a4020','#4e2410','#a8643a']),BRS:Object.freeze(['#c89a34','#8a6a1a','#f0d070']),
  ORE:Object.freeze(['#ffb030','#ff8a1a','#ffe08a']),WHEEL:Object.freeze(['#a8281c','#6a140c','#e8c060']),// mozdonykerék: perem, tárcsa, küllő
  INSIDE:Object.freeze(['#3a2c20','#2a1e14','#5a4a34']),// a műhely belseje: padló, hátsó fal, munkaterület
  PROC:Object.freeze([27,4]),
  // v6.07: gépház-acél (oldal, árnyék, teteje), veszélycsík, jelzőfények (munka, áll), a garatban izzó érc
  STEEL:Object.freeze(['#8a9099','#5c626c','#b4bac4']),STEEL_D:Object.freeze(['#4a4f58','#33373e','#666c76']),HAZ:Object.freeze(['#f0b020','#1a1b1e']),SIG:Object.freeze(['#40ff70','#ff4030']),FLY_SP:3.5,
  GATE:Object.freeze([5.5,10]),// a műhely kapuja a jobb falon: y-tól, y-ig (a műhely sarkától)
    // törő-osztályozó gép a szalagon: x, hossz
 WIN:'#ffd27a',WIN_D:'#3a4a5a',
  LOCO:Object.freeze([['#22252b','#c8a24a'],['#c8452f','#e8d070'],['#2f6aa8','#e0a830'],['#d8dce2','#e0a830']]),// szintcsoportonként: test, díszcsík
  NIGHT_A:.1,NIGHT:'#0a0e22',// v6.02 B): éjjel kevés sima sötétítés …
  NIGHT_MUL:'#7a8ac8',          // … és holdfényes kék szorzó-színezés (a színek telítettek maradnak)
  DAY:'#ffc070',DAY_A:.22,      // nappal: meleg, aranyos „overlay” tónus
  POOL_R:7,POOL_A:.3,           // a lámpák fényfoltja a földön: sugár (m), erősség
  WGLOW_R:1.6,WGLOW_A:.7,       // a világító ablakok fénye: sugár az ablakmérethez, erősség
  LAMP_R:5,STEAM:'rgba(236,232,224,1)',STEAM_A:.45,
  OUT:'rgba(20,14,10,.85)',     // pixel-art körvonal az épületeken
  // v6.04 D1: szórt anyag (js/hd2dbulk.js) – a szalagon, a halomban és a kocsikban a valódi rakomány színe látszik
  MAT:Object.freeze({'Kavics':'#9a8f7e','Humusz':'#4a3424','Homok':'#d8b878','Agyag':'#a8643a','Kőszén':'#2a2622','Borostyán':'#e89a28',
   'Mészkő':'#d6d0ba','Kősó':'#eeeae0','Vasérc':'#6a4438','Rézérc':'#3a9a7a','Gránitzúzalék':'#b89890','Ezüst':'#d8dce4','Arany':'#ffc832',
   'Ón':'#a8aab0','Wolfram':'#5a5e66','Uránérc':'#7a9a3a','Titánérc':'#6a6a78','Nikkel':'#b0a888','Kobalt':'#3a5ac8','Platina':'#e0e2e8',
   'Olivin (peridot)':'#8ab83a','Krómit':'#34302e','Gyémánt':'#e8f6ff','Platinacsoport-fémek':'#d0d4dc','Ringwoodit':'#3a6ad8','Wadsleyit':'#5a9a6a',
   'Gránát':'#a8243a','Bridgmanit':'#c8a070','Ferroperiklász':'#6a5a4a','Davemaoit':'#d8d0c0','Poszt-perovszkit':'#8a5a3a','Ősi bazaltmaradék':'#3a3a44',
   'Vas–nikkel ötvözet':'#9a9aa2','Kén':'#e8d830','Ozmium':'#7a8aa8','Szilárd vas–nikkel':'#a0a0a8','Irídium':'#d0d0d8','Kvarc':'#e6e2da','Kalcit':'#efe6cf','Limonit':'#8a5a2a','Gipsz':'#f2eee6','Bauxit (gibbsit)':'#b0603a','Pirit':'#c9b25a','Galenit':'#6e7278','Kalkopirit':'#b8923a','Fluorit':'#7ec8a8','Termésréz':'#b8643a','Ametiszt':'#8a5ab0','Kianit':'#5a7ec0','Korund (rubin)':'#b0283a'}),
  MAT_DEF:'#8a7a66',            // ismeretlen anyag (a lelőréteg színe sem található)
  SPARK_FT:1e5,                 // ennyi Ft/kg felett az anyag csillog (nemesfém, drágakő)
  MAT_DT:.5,                    // a színek frissítése (s) – nem képkockánként
  GRAIN_N:64,                   // a szalag rögmintája (ismétlődő, determinisztikus)
  GRAIN_SP:.32,                 // két rög távolsága (m) teljes terhelésnél; ritkább szalagon nagyobb
  GRAIN_SZ:Object.freeze([.3,.62]),// rögméret (m): legkisebb, legnagyobb (a törő után a fele)
  CRUSH_K:.5,
  PILE:Object.freeze([42.4,25.4]),// a halom közepe a szalag feje előtt (x, y)
  PILE_R:3.1,                   // a halom legnagyobb sugara (m), tele raktártelepnél
  REPOSE:.61,                   // természetes rézsűszög (rad, ~35°): a halom magassága = sugár · tg(φ)
  PILE_DOTS:70,                 // szemcsék a halom felszínén (legfeljebb)
  // v6.04 D1: forgó toronydaru markolóval – a halomból tölti a kocsikat (csak látvány; az eladás továbbra is a vonat indulásakor történik)
  TCR:Object.freeze([44.5,31,12]),// torony: x, y, magasság
  JIB:17,CJIB:5,                // gém és ellengém hossza (m)
  CYC:3.4,                      // egy markolás ideje (s)
  GRABS:4,                      // ennyi markolás tölt meg egy kocsit
  LOAD_H:.9,                    // a kocsi rakományának púpja (m) teli kocsinál
  DUST:'rgba(190,170,140,1)',DUST_A:.35,
  // v6.04 D1: depókamera (js/hd2dcam.js) – gomb, csippentés, húzás, görgő; kirakodáskor és rakodáskor magától követ
  ZMIN:1,ZMAX:3.2,ZNEAR:2,ZFOLLOW:1.7,// nagyítás: alapnézet (v7.31: ennél kijjebb nem lehet), legnagyobb, dupla koppintás, követés
  CAM_EASE:6,                   // a kamera simítása (1/s)
  IDLE_S:6,                     // ennyi mp-ig nem követ a kamera, miután a játékos mozgatta
  DRAG_PX:6,                    // ennyi CSS-képpont után húzás (nem koppintás)
  TAP_MS:320,                   // dupla koppintás ideje (ms)
  WHEEL_K:.0015,                // görgő-érzékenység
  ICO_W:60,ICO_H:44,            // v6.05 D2: a felület pixel-ikonjai (a dioráma mini-modelljei), képpontban
  // v6.05: kosz, kopás, élet (js/hd2ddirt.js) – a mozdulatlan rétegbe egyszer rajzolódik; a mozgó élet képkockánként, foglalás nélkül
  SOOT:'rgba(14,10,6,.38)',RUST:'rgba(122,52,18,.5)',OIL:'rgba(18,14,10,.42)',MUD:Object.freeze(['#5e4a32','#6e5838','#4e3c28']),
  PUDDLE:Object.freeze(['#6a8494','#b8d2de']),MOSS:'rgba(70,96,34,.75)',WEED:Object.freeze(['#46621f','#5f7f2a','#7a9a38']),
  ROOFP:Object.freeze(['#55595f','#3e3a34','#6a5a48']),// tetőfoltok: horgany, kátránypapír, rozsdás lemez
  STAINS:46,CRACKS:30,WEEDS:150,GRAVEL:160,STREAKS:9,// darabszámok
  PUDDLES:Object.freeze([[26,33,1.6],[38.5,16,1.1],[52,20,1.4],[51.5,37,1.8],[12.5,29.2,1]]),// x, y, sugár (m)
  TRACKS:Object.freeze([[9.6,41.1,29,41.1],[9.6,41.9,29,41.9],[9.6,35.5,9.6,41.9],[10.4,35.5,10.4,41.1]]),// a targonca keréknyomai: x0,y0 -> x1,y1
  BARRELS:Object.freeze([[31,14,0],[31.9,14.3,1],[31.3,15.1,2],[24,38.6,0],[24.9,38.9,2],[25.4,38,1],[44.6,13.6,2]]),// x, y, szín (0 piros, 1 kék, 2 rozsdás)
  DRUM:Object.freeze([['#a8321f','#7a2014','#c85a40'],['#2f5a8a','#1f3c5e','#4a7ab0'],['#7a4a26','#553018','#9a6a3a']]),
  TIRES:Object.freeze([[27.5,36.5],[28.6,37.2]]),PALLETS:Object.freeze([[7.6,33.2,0,2],[9.4,33.2,0,1],[11.2,33.2,0,0]]),
  SCRAP:Object.freeze([4.6,38]),BENCH:Object.freeze([37,13.8]),FLAG:Object.freeze([43.9,12.7,7]),
  FLAGC:Object.freeze(['#c8302a','#f2f2f2','#3a8a3a']),// zászló: piros-fehér-zöld
  BIRDS:3,BIRD_Z:15,BIRD_R:14,  // madarak: darab, magasság, a kör sugara (m)
  // v6.05: mozdonygenerációk a 20 fejlesztési szinten (js/hd2dloco.js). lm: ettől a szinttől (0-tól számolva), L: hossz (m),
  // B: test [bal, jobb, tető], T: díszcsík, W: kerék [abroncs, tárcsa, küllő/rúd], R: kerékátmérő-sugár (m) a hajtott tengelyen
  LOCOT:Object.freeze([
   Object.freeze({lm:0,k:'tank',L:7.6,R:.6,B:Object.freeze(['#5a643f','#414a2d','#727e55']),T:'#9a5a2a',W:Object.freeze(['#3a2a20','#7a2a1c','#c89a50'])}),
   Object.freeze({lm:2,k:'mogul',L:10.4,R:.66,B:Object.freeze(['#26282e','#17181c','#3a3d44']),T:'#d8b050',W:Object.freeze(['#1a1b1e','#a8281c','#e8c060'])}),
   Object.freeze({lm:5,k:'pacific',L:11.6,R:.86,B:Object.freeze(['#2f6a3a','#1f4a28','#4a8a54']),T:'#e8c868',W:Object.freeze(['#1a1b1e','#2f6a3a','#e8c868'])}),
   Object.freeze({lm:8,k:'shunter',L:8.4,R:.5,B:Object.freeze(['#e8b020','#b08010','#ffd050']),T:'#1c1c1e',W:Object.freeze(['#1a1b1e','#3a3c42','#8a8e96'])}),
   Object.freeze({lm:10,k:'diesel',L:10.6,R:.5,B:Object.freeze(['#c8452f','#8a2e20','#e0604a']),T:'#f2efe6',W:Object.freeze(['#1a1b1e','#3a3c42','#8a8e96'])}),
   Object.freeze({lm:13,k:'electric',L:10.2,R:.55,B:Object.freeze(['#2f6aa8','#204c7c','#4a88c8']),T:'#f2efe6',W:Object.freeze(['#1a1b1e','#3a3c42','#8a8e96'])}),
   Object.freeze({lm:16,k:'hs',L:11.6,R:.45,B:Object.freeze(['#e8eaee','#b8bcc4','#ffffff']),T:'#c8302a',W:Object.freeze(['#1a1b1e','#3a3c42','#8a8e96'])}),
   Object.freeze({lm:19,k:'fusion',L:11,R:0,B:Object.freeze(['#2a2f38','#181b21','#444b58']),T:'#40e8ff',W:Object.freeze(['#1a1b1e','#3a3c42','#40e8ff'])})]),
  LOCO_P:56,                    // füst- és gőzrészecskék (előre lefoglalt gyűrű)
  CHUFF:4,                      // gőzlöket kerékfordulatonként (kétoldali, kettős működésű henger)
  SMOKE:Object.freeze(['rgba(238,234,226,1)','rgba(92,88,82,1)','rgba(58,56,54,1)','rgba(250,250,250,1)','rgba(168,140,102,1)']),// gőz, szénfüst, dízelfüst, csapgőz, kerék felverte por
  GRIME:Object.freeze([1,1,1,.85,.8,.5,.3,.15]),// a mozdony koszossága generációnként (0..1)
  SWAY:.05                      // a test oldalra billegése mozgás közben (m)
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
/* v8.21: fényképes szűrő – a filmszemcse, a gép lágyítása és a képszélek számai. Szabályok: core/gfx/photo.js, rajz: render/photo.js, színezés: ui/theme/base.css.
   A világ képére kerül (Fúrás, Depó, főmenü), a gombokra és a kijelzők szövegére nem. */
W.PHOTODATA=Object.freeze({
 KEY:'du_pho',      // localStorage: '0' = kikapcsolva (képkészítéshez, összehasonlításhoz)
 TILE:256,          // a szemcse-csempe oldala (képpont, kettő hatványa), varrat nélkül ismétlődik
 SEED:7,
 AMP:36,            // a sötét szemcse erőssége (átlátszatlanság 0..255; a legerősebb szemcse ekkora, az átlagos kb. az ötöde)
 LIT:.5,            // a világos szemcse ennyiszer gyengébb (a sötét képrészen különben hóesésnek hatna)
 CLUMP:.35,         // a szomszédos szemcsék összemosása (0: egyképpontos zaj, 1: foltos)
 SIZE:.62,          // egy szemcse mérete (CSS-képpont)
 HZ:12,             // ennyiszer vált a szemcse másodpercenként; „kevesebb mozgás” mellett áll
 GRAIN:Object.freeze({world:1,depot:.7,menu:.6}), // erősség képernyőnként
 SOFT_PX:.6,        // a gép lágyításának eltolása (a sütött gépkép képpontja)
 SOFT_A:.42,        // az eltolt második rajz átlátszatlansága (0,5 fölött kettős kép látszana)
 EDGE_IN:.55,EDGE_A:.34 // sötétebb képszélek a Depóban: a félátló ekkora részétől, legfeljebb ekkora erővel
});
})(typeof window!=='undefined'?window:globalThis);
