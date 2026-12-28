/* data/physics.js – a fizikai modell állandói és mélységprofiljai, SI egységekben (CLAUDE.md 2.1 data/, 3.).
   Nincs logika, csak paraméterek. A régi, megjelenítési egységű nézetek (PT GPa-ban, HR MPa-ban) ebből származnak,
   pontosan ugyanazokkal az értékekkel, mint korábban (a modulok és a mentések ezekre épülnek). */
(function(W){
'use strict';
const U=W.UNIT;
W.PHYSDATA=Object.freeze({
 G:9.81,                    // nehézségi gyorsulás, m/s²
 EARTH_R_M:6371e3,          // a Föld sugara = a fúrás célmélysége, m
 FACE_AREA_M2:Math.PI*.36,  // a fúrófej homlokfelülete (r = 0,6 m), m²
 PRESS_HARDEN_PA:100e9,     // ekkora nyomáson duplázódik a kőzet fajlagos fúróenergiája, Pa
 CLIMB_EFF:.5,              // a hajtás teljesítményének ennyi része fordítódik emelésre/haladásra
 ROLL_RES:.1,               // vízszintes haladás gördülési ellenállás-tényezője (a súly arányában)
 V_DRILL_MAX:3,             // legnagyobb fúrási sebesség, m/s
 V_TRAVEL_MAX:5,            // legnagyobb haladási sebesség (kész járatban / felszínen), m/s
 DESCEND_FUEL_K:.2,         // lefelé haladás (kész járatban) üzemanyaga az emelésének arányában
 // behatolási sebesség (ROP, core/physics/rop.js): v = min(V_DRILL_MAX, v_telj·HSP/(A0 + A1·min(r, R_MAX)))·f_WOB, r = UCS/fej-határ
 ROP_A0:.55,                // alap-ellenállás (puha kőzetben is ennyi a fej „terhe”)
 ROP_A1:.9,                 // a keménységi arány súlya
 ROP_R_MAX:1.15,            // a keménységi arány felső korlátja a képletben
 // v7.13: furadék-kihordási korlát – a szorzók UTÁN, lágy telítődéssel: v = v_n / (1 + (v_n/V_lim)^N)^(1/N)
 // V_lim puha kőzetben (UCS ≤ ROP_UCS_SOFT_PA) ROP_V_SOFT, kemény kőzetben (UCS ≥ ROP_UCS_HARD_PA) V_DRILL_MAX, köztük log-lineárisan.
 // Puha, laza rétegben a furadék kihordása és a falstabilitás korlátoz, nem a fej keménysége; a lassú (kezdő) fúrást gyakorlatilag nem érinti.
 ROP_V_SOFT:1,              // a furadék-kihordási korlát puha kőzetben, m/s
 ROP_UCS_SOFT_PA:5e6,       // eddig puha a kőzet (talaj, üledék), Pa
 ROP_UCS_HARD_PA:250e6,     // innen kemény (gránit és lejjebb): a korlát V_DRILL_MAX, Pa
 ROP_SAT_N:4,               // a telítődés élessége (nagyobb = élesebb könyök)
 // v7.13 C: barlangi gravitáció (core/terrain/cavefloor.js, js/cavegrav.js). A barlang ellipszis; a fenék az ellipszis alsó íve.
 CAVE_FALL_MIN_M:.6,        // ennél nagyobb rés a gép és a barlang feneke közt: szabadesés (kisebbnél a gép a fenékre ereszkedik)
 CAVE_FLOOR_EPS_M:.05,      // a gép a fenék fölött ennyivel áll (az ellipszis belsejében marad, így az üregben halad, nem fúr)
 TRAIL_TOL_M:1.5,          // v7.14: a visszaút-verem (S.tr) tömörítésének tűrése, m – a durvább lépcső ennyire térhet el a finom úttól (a járat fél-szélessége 2,2 m)
 TRAIL_TAIL_N:96,          // v7.14: ív végén a verem utolsó ennyi eleme tömörül (egy fél-U 2×32 eleme belefér)
 CAVE_TRAIL_MIN_M:.5,      // v7.49 J1: a fenék ívét követő apró függőleges lépések ennyinként (nettó, m) kerülnek a visszaút-verembe
 CAVE_SNAP_V_MS:4,          // a fenékre ereszkedés / felkapaszkodás sebessége kis résnél, m/s
 CAVE_WALK_SLOPE:1,         // a fenéken járható legnagyobb lejtés (dz/dx = 1 -> 45°); meredekebb falnál a gép fúr
 LAKE_SURF_K:.15,           // a tó vízszintje: d_víz = d_közép + K·ry (mint a rajz, js/caves.js d_lake)
 LAKE_VT_MS:1.2,            // lassú süllyedés a tóban: a víz közegellenállása ennyire fékezi (végsebesség), m/s
 LAKE_TAU_S:.8,             // a süllyedési sebesség beállási időállandója a vízben, s
 // fúrási terhelés (WOB): a gép súlyának hidraulikusan a fejre nyomható része; w = WOB/WOB_max ∈ [0,1]
 WOB_THRUST_FRAC:.6,        // WOB_max = ennyi · m · g
 WOB_OPT_HI:.75,            // w_opt = clamp(HI − SLOPE·r, LO, HI): puha kőzetben nagyobb, keményben kisebb optimum
 WOB_OPT_SLOPE:.35,
 WOB_OPT_LO:.35,
 WOB_EXP:.8,                // optimum alatt f_WOB = (w/w_opt)^EXP
 WOB_OVER_GAIN:.3,          // optimum fölött f_WOB = 1 + GAIN·(w − w_opt)
 WOB_OVER_WEAR:4,           // optimum fölött a kopás ×(1 + WEAR·((w − w_opt)/(1 − w_opt))²)
 // kőzetelakadás (stick-slip, core/physics/stickslip.js): túlterhelés (ov) × keménység (h) × alacsony fordulat (k_rpm) -> A 0..1
 SLIP_R0:.3,                // r = UCS/fej-határ: ez alatt a kőzet „puha” (h = 0)
 SLIP_R1:1,                 // e fölött teljesen kemény (h = 1)
 SLIP_BASE:.25,             // A = ov·(BASE + HARD·h)·k_rpm – puha kőzetben is van enyhe elakadás
 SLIP_HARD:.75,
 SLIP_OMEGA_REF:2*Math.PI,  // referencia-fordulat: 60 rpm = 2π rad/s
 SLIP_KRPM_MIN:.7,          // k_rpm = clamp(√(ω_ref/ω), MIN, MAX): alacsony fordulaton erősebb
 SLIP_KRPM_MAX:1.6,
 SLIP_V_LOSS:.5,            // sebességszorzó 1 − V_LOSS·A (az elakadt szakaszokban nem halad)
 SLIP_WEAR:2,               // kopásszorzó 1 + WEAR·A
 SLIP_MU:.2,                // fúrófej–kőzet súrlódási tényező a nyomatékhoz: T = μ·WOB·D/3
 BIT_DIAM_M:1.2,            // a fúrófej átmérője (r = 0,6 m, lásd FACE_AREA_M2), m
 SLIP_TORQUE_SWING:1.5,     // csúcsnyomaték T·(1 + SWING·A) – kijelzés
 SLIP_RPM_DROP:.4,          // fordulatesés A arányában (0,4 = 40% teljes elakadásnál) – kijelzés
 SLIP_A_MIN:.15,            // ez alatt nincs szárfáradás
 SLIP_FAT_LIFE_FRAC:.05,    // A = 1 mellett a szár a fej élettartamának ennyi része alatt törik
 SLIP_WARN_A:.35,           // figyelmeztetés: elakadás
 SLIP_WARN_F:.75,           // figyelmeztetés: kritikus szárfáradás
 SLIP_LIFE_FALLBACK_M:1e3,  // fej-élettartam, ha a bits.js nincs betöltve, m
 // felfelé fúrás és felszínre tolás (core/physics/updrill.js, v5.98)
 //   energia: méterenként a kőzet kifúrása (e·A) mellett a gépet is emelni kell (m·g/CLIMB_EFF) -> v_fel = P / (e·A + m·g/CLIMB_EFF)
 //   tapadás: a fal ellen feszülő talpak súrlódása tartja a gépet: F_max = μ·p·A_talp·n_talp; ha m·g ≥ F_max, a gép megcsúszik (nem halad)
 GRIP_MU:.4,                // acél talp – kőzet súrlódási tényező
 GRIP_P_PA:35e6,            // a feszítő hidraulika legnagyobb nyomása, Pa (ipari határ ~35 MPa)
 GRIP_A_M2:1.2,             // egy talp felülete, m²
 GRIP_PADS:4,               // talpak száma
 UP_WARN_HOLD:.15,          // e tartalék alatt (1 − m·g/F_max) figyelmeztetés: a gép alig bírja magát
 //   felszínre tolás: két pár teleszkópos oldalkar tolja ki a gépet; olajnyomás p = m·g / (n·A_henger)
 ARM_N:4,                   // oldalkarok száma
 ARM_BORE_M:.8,             // munkahenger furata, m
 ARM_P_MAX_PA:35e6,         // a karok hidraulikájának határa, Pa – fölötte a karok nem bírják (csörlő kell)
 SURF_CRACK_S:1.2,          // áttörés: a föld megreped, kipúposodik, s
 SURF_PUSH_S:2.6,           // kitolás a lyukból, s
 SURF_TILT_S:2.2,           // ledöntés a lyuk mellé (vízszintesre), s
 SURF_FOLD_S:1,             // a karok behajlanak, s
 SURF_LIFT_M:14.8,          // ennyivel tolják ki a gépet (a gép hossza), m
 // időlépés (CLAUDE.md 2.3): valós idejű ciklus fix lépéssel, hosszú szünet/offline idő nagy lépésekben
 TUN_STEP_M:2.4/* v7.95: az ív két egymás utáni lépcsője között legfeljebb ennyi a járatlistából hiányzó oldallépés */,TUN_MAX:4500,               // a járatlista (S.tn) legtöbb szakasza; a legrégebbi esik ki
 FIXED_DT_S:1/60,           // a valós idejű fizika lépésköze, s
 GAP_S:1,                   // v7.50: ennél hosszabb kimaradás (alvó kijelző, bezárt játék) nem játékidő: a gép közben állt, semmi nem fut le utólag, s
 CATCHUP_S:.25,             // ennél hosszabb kimaradás (háttér, alvás, offline) felzárkóztató integrálás, s
 MAX_TICKS:8,               // ennyi fix lépésnél többet egy képkocka nem futtat (spirál-védelem)
 // v6.15 A: független futómű (core/physics/susp.js) – görgőnként rugó + csillapító, a lánc/talaj merev kontaktus-rugó
 SUSP_WHEEL_KG:450,         // egy futógörgő a lengőkarral (rugózatlan tömeg), kg
 SUSP_LOAD_N:6e4,           // a test súlyának egy görgőre jutó része (a rugó előfeszítése), N
 SUSP_K_NPM:6e5,            // a tekercsrugó merevsége, N/m
 SUSP_C_NSPM:2.4e4,         // a lengéscsillapító, N·s/m
 SUSP_KT_NPM:6e6,           // a lánc és a talaj kontaktus-merevsége (csak nyomóerő), N/m
 SUSP_CT_NSPM:3e4,          // a kontaktus csillapítása, N·s/m
 SUSP_UP_M:.36,             // berugózás határa (ütköző), m – nagy terepjáró lánctalpasoknál 0,3–0,4 m
 SUSP_DN_M:.18,             // kirugózás határa, m
 SUSP_SUB:4,                // allépések egy fix lépésen belül (a merev kontaktus miatt: ω·dt ≈ 0,5)
 // a test bólintása a hátsó lánctalp-támasz körül: θ'' = −ω0²·θ − 2ζω0·θ' + a·h_cg / r_g²  (a: hosszirányú gyorsulás, előre +)
 PITCH_HZ:.55,              // saját frekvencia, Hz
 PITCH_ZETA:.32,            // csillapítási tényező
 PITCH_HCG_M:1.6,           // a súlypont magassága a lánctalp-sík fölött, m
 PITCH_RG_M:3.8,            // tehetetlenségi sugár (≈ hossz / √12), m
 PITCH_UP_RAD:.05,          // legnagyobb orr-fel bólintás (≈2,9°), rad – a test eleje ennyivel emelkedik el a futóműtől
 PITCH_CLEAR_M:.2,          // a fúrófej alja és a talaj közti hézag nyugalomban, m – ebből az orr-le határ
 PITCH_ARM_M:8.8,           // a hátsó támasz és a fúrófej alja közti távolság, m
 PITCH_PIV_X_M:-10.4,       // a forgáspont (hátsó lánctalp-támasz) a gép rendszerében (a fúrófej csúcsától), m
 PITCH_PIV_Y_M:2.1,         // a forgáspont magassága a gép rendszerében (lefelé +, a lánctalp alja), m
 PITCH_VTAU_S:.3,           // a sebesség simítási ideje a gyorsulás becsléséhez, s
 PITCH_ATAU_S:.12,          // a gyorsulás-becslés második simítása (a képkockánkénti helyzet-zaj ellen), s
 PITCH_AGAIN:12,            // a játékbeli haladás léptéke: a felszíni sebesség ~1/12-e egy valódi lánctalpas gépének (0,3 vs. ~3,5 m/s),
                            // a test tehetetlensége a valódi léptékű gyorsulással bólint (a bemenet így is AMAX-ra korlátozott)
 PITCH_AMAX:6,              // a gyorsulás-bemenet korlátja, m/s²
 // rögprofil (core/terrain/rocks.js): determinisztikus kövek a felszínen, a bázistól távolabb
 // v6.15 F: a fúrófej forgása (core/physics/bitspin.js) – ω = 2π·RPM/60
 BIT_RPM_MAX:240,           // a fordulatszám bemenet felső korlátja, 1/min
 BIT_IDLE_RPM:18,           // haladás közben (nem fúr) a fej lassú üresjárati forgása, 1/min
 BIT_SPIN_TAU_DOWN_S:1.8,     // v7.25.1: kifutás megálláskor (a hajtás elenged, csak a súrlódás fékez) – lassú, fokozatos lassulás, s
 BIT_SPIN_TAU_S:.6,         // a fej felpörgésének / kifutásának időállandója (a fej és a hajtómű tehetetlensége), s
 BIT_R_M:1.85,              // a vágófej sugara (a vágóélek kerületi sebessége v_c = ω·R), m
 BIT_EDGES:6,               // spirális vágóélek száma (egy élperiódus 2π/6)
 SPARK_VC_REF_MPS:11.6,     // viszonyítási kerületi sebesség (60 1/min-nél ω·R), m/s
 SPARK_HARD0:.25,           // ennél keményebb kőzetben pattan szikra (FACE.hard, 0…1)
 SPARK_HEAT0:.5,            // ennél forróbb fejen az izzó élekről is pattan szikra (HEAT, 0…1,2)
 SPARK_KMAX:1.6,            // a szikra-intenzitás felső korlátja (1 = 60 1/min, teljesen kemény kőzet)
 CHIP_SOFT:.35,             // forgács-intenzitás puha kőzetben a kemény kőzethez képest
 CHIP_KMAX:1.6,             // a forgács-intenzitás felső korlátja
 ROCK_CELL_M:5.5,           // cellánként legfeljebb egy kő, m
 ROCK_P:.62,                // egy cellában kő valószínűsége
 ROCK_H_M:[.14,.34],        // a kő magassága, m (a görgő sugara 0,34 m; a rugóút 0,36 m)
 ROCK_HW_M:[.3,.6],         // a kő fél szélessége, m
 ROCK_FREE_M:40,            // a bázis körül kő nélküli sáv, m
 ROCK_RAMP_M:40,            // ezen a távolságon nő a kövek mérete a teljesre, m
 // v6.15 E: szeizmikus szonár (core/physics/seismic.js) – rétegenként (a data/catalog.js LY sorrendjében), PREM-közeli értékek
 SEIS_VP_MPS:[300,1800,3500,6000,6800,8100,9600,12000,13700,8000,11100], // P-hullám sebessége, m/s (a külső mag folyékony: lassabb)
 SEIS_RHO_KGM3:[1600,1900,2400,2700,2950,3380,3850,4900,5500,11000,12900], // sűrűség, kg/m³
 SEIS_AIR:[1.2,343],        // üreg (levegő): [ρ kg/m³, vp m/s] – szinte teljes visszaverődés
 SEIS_WATER:[1000,1480],    // föld alatti tó
 SEIS_MAGMA:[2700,2500],    // olvadt kőzet (lávató, magmavezeték)
 SEIS_VEIN_ZK:1.75,         // az érctelér impedanciája a befogadó kőzetéhez képest (sűrű szulfid/oxid érc)
 SEIS_F_HZ:40,              // a szonár impulzus frekvenciája, Hz
 SEIS_Q:180,                // kőzet jósági tényező (csillapítás: α = π·f/(Q·vp))
 SEIS_TVG:.85,              // időfüggő erősítés: a csillapítás és a szóródás ennyi részét a vevő kompenzálja (0…1)
 SEIS_SPEC:.06,             // a kőzet belső szemcsés visszaverődése (speckle), az R együtthatóhoz adódik
 SEIS_PING_S:1.4,           // impulzusok közti idő (s, megjelenítési idő)
 SEIS_SWEEP_S:1.1,          // ennyi idő alatt ér a hullámfront a hatótáv végére (s, megjelenítési idő)
 SEIS_GLOW_TAU_S:2.6,       // az utánvilágítás (visszhangpuffer) lecsengési ideje, s
 SEIS_FRONTS:4,             // egyszerre futó hullámfrontok (gyűrűpuffer)
 SON_RK:1.5,                // a szonár hatótávja = SON_RK · VEIN_CELL0_M · max(1, d / VEIN_D0_M), m
 SON_RMAX_M:600e3,          // a hatótáv felső korlátja, m
 SON_FOV_RAD:2.1,           // a panoráma látószöge (rad, ≈ 120°)
 // v6.15 E: determinisztikus érctelér-mező (core/terrain/veins.js)
 VEIN_CELL0_M:24,           // a cellaméret a felszín közelében, m (mélyebben sávonként duplázódik)
 VEIN_D0_M:40,              // az első mélységsáv alja, m (sáv b: d < VEIN_D0_M·2^(b+1))
 VEIN_DMIN_M:6,             // ennél sekélyebben nincs ér, m
 VEIN_DMAX_M:2890e3,        // a köpeny alja: a folyékony külső magban nincs ér, m
 VEIN_P:.42,                // egy cellában ér valószínűsége
 VEIN_W_K:.075,             // az ér fél vastagsága a cellamérethez képest
 VEIN_L_K:[.45,.95],        // az ér fél hossza a cellamérethez képest
 VEIN_G:[.45,1],            // az ér érctartalma (fokozat, 0…1)
 VEIN_BONUS:2.5,            // az érben a réteg legjobb ásványából ennyiszer több jön (× fokozat), kg/m-ben
 VEIN_MIN_G:.12,            // ennél gyengébb érintés nem számít érnek (hozam, üzenet)
 VEIN_SUB:8,                // egy fúrási lépés legfeljebb ennyi mintára oszlik (a vékony ér nagy lépésnél se maradjon ki)
 // mélységprofilok: [mélység m, érték]
 PRESSURE_PA:[[0,0],[35e3,1e9],[410e3,13.4e9],[660e3,23.8e9],[2890e3,135.8e9],[5150e3,328.9e9],[6371e3,364e9]],
 TEMP_C:[[0,15],[35e3,900],[410e3,1500],[660e3,1700],[2890e3,3700],[5150e3,5000],[6371e3,5400]],
 // kőzet egyirányú nyomószilárdsága rétegenként (a data/catalog.js LY sorrendjében), Pa
 ROCK_UCS_PA:[1e6,5e6,80e6,250e6,350e6,600e6,900e6,1500e6,2200e6,1000e6,4000e6]
});
const P=W.PHYSDATA;
// régi nézetek (megjelenítési egység) – a meglévő modulok ezeket olvassák; az osztás itt pontos (egész / 10^n)
W.PT_GPA=P.PRESSURE_PA.map(r=>[r[0],r[1]/U.GPA]);
W.HR_MPA=P.ROCK_UCS_PA.map(p=>p/U.MPA);
})(typeof window!=='undefined'?window:globalThis);
