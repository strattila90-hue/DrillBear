/* data/ores.js – ásványzsebek: a 24 ásvány atlasz-képe, rétege és a zsebmező paraméterei (v7.09). CLAUDE.md 2.1 data/.
   • Az ásvány neve a data/catalog.js LY-sorában szereplő név: az ár, a raktár, az eladás és az Ásványtár onnan dolgozik.
     A 11 meglévő ásvány (kősó, ezüst, arany, platina, olivin, gyémánt, gránát, ringwoodit, bridgmanit, ozmium, irídium) a saját
     rétegében és árán marad; a 13 új 0 kg/m-rel került a katalógusba (csak zsebből jön), a földtanilag helyes rétegben.
   • li: a rétegek (LY index), ahol zsebben előfordul; az első a katalógus-sora. a / c / r: atlasz, oszlop, sor (4×2-es rács, 256 px-es cellák).
   • A zseb értéke a réteg méterenkénti hozamához igazodik (POCKET.M_EQ méternyi fúrás), a ritkaság az árból jön (a data/ores.js-ből a core/terrain/pockets.js-be).
   Klasszikus szkript, globális: ORESDATA. Nincs DOM. */
(function(W){
'use strict';
const ATLAS=Object.freeze(['assets/ores/ores_upper.webp','assets/ores/ores_mid.webp','assets/ores/ores_deep.webp']);
//          id              magyar (katalógus-név)   angol                 rétegek     a  c  r
const ORES=Object.freeze([
 ['quartz',      'Kvarc',            'Quartz',             [3],        0, 0, 0],
 ['calcite',     'Kalcit',           'Calcite',            [2,1],      0, 1, 0],
 ['limonite',    'Limonit',          'Limonite',           [1],        0, 2, 0],
 ['gypsum',      'Gipsz',            'Gypsum',             [2,1],      0, 3, 0],
 ['halite',      'Kősó',             'Halite',             [2],        0, 0, 1],
 ['gibbsite',    'Bauxit (gibbsit)', 'Bauxite (gibbsite)', [1],        0, 1, 1],
 ['pyrite',      'Pirit',            'Pyrite',             [2,1],      0, 2, 1],
 ['galena',      'Galenit',          'Galena',             [2],        0, 3, 1],
 ['chalcopyrite','Kalkopirit',       'Chalcopyrite',       [3],        1, 0, 0],
 ['fluorite',    'Fluorit',          'Fluorite',           [3],        1, 1, 0],
 ['copper',      'Termésréz',        'Native copper',      [4],        1, 2, 0],
 ['silver',      'Ezüst',            'Silver',             [3],        1, 3, 0],
 ['gold',        'Arany',            'Gold',               [3],        1, 0, 1],
 ['amethyst',    'Ametiszt',         'Amethyst',           [4],        1, 1, 1],
 ['garnet',      'Gránát',           'Garnet',             [6],        1, 2, 1],
 ['kyanite',     'Kianit',           'Kyanite',            [3],        1, 3, 1],
 ['olivine',     'Olivin (peridot)', 'Olivine',            [5],        2, 0, 0],
 ['corundum',    'Korund (rubin)',   'Corundum (ruby)',    [3],        2, 1, 0],
 ['diamond',     'Gyémánt',          'Diamond',            [5],        2, 2, 0],
 ['ringwoodite', 'Ringwoodit',       'Ringwoodite',        [6],        2, 3, 0],
 ['bridgmanite', 'Bridgmanit',       'Bridgmanite',        [7],        2, 0, 1],
 ['platinum',    'Platina',          'Platinum',           [4],        2, 1, 1],
 ['iridium',     'Irídium',          'Iridium',            [10],       2, 2, 1],
 ['osmium',      'Ozmium',           'Osmium',             [9],        2, 3, 1]].map(Object.freeze));
const POCKET=Object.freeze({
 CELL_M:18,          // a zsebmező cellamérete, m (minden mélységben azonos: a zseb a géphez mért célpont, nem a réteghez)
 P:.5,               // egy cellában zseb valószínűsége
 R_M:Object.freeze([1.1,1.9]), // a zseb méret-változója, m (v7.20: az alak méretszorzója r / R_REF; a tömeg (r/R_M[1])²)
 SPR_K:2.3,          // a fényudvar alapmérete a méret-változóhoz képest (v7.20 előtt a kerek kép átmérője)
 DMIN_M:5,           // ennél sekélyebben nincs zseb (a zseb teteje is ez alatt), m
 TUN_R_M:2.2,        // a járat fél szélessége (4,4 m-es járat), m (v7.20: a gyűjtés a CUT_M falperemig)
 M_EQ:20,            // egy közepes zseb értéke ennyi méternyi fúrás hozamának felel meg a rétegben
 VAL_EXP:.25,        // a drágább ásvány zsebe ennyiszer értékesebb: (ár / a réteg mértani középára)^VAL_EXP
 RARE_EXP:.5,        // ritkaság: a választási súly (ár / a réteg legolcsóbb zseb-ásványa)^−RARE_EXP
 W_MIN:.015,         // v7.10: egy ásvány részaránya a rétegén belül legalább ennyi (arany, gyémánt, platina ~1,5%)
 KG_MIN:.05,         // egy zseb tömegének korlátai, kg (a raktér kicsi a játék elején)
 KG_MAX:350,
 KG_MAX_TOP:200,     // v7.10: a felső rétegekben (LY ≤ TOP_LI) kisebb zseb – a kezdő raktér 600 kg
 TOP_LI:2,
 MINED_MAX:6000,     // ennyi (részben) kibányászott zseb marad a mentésben (S.pk: [azonosító, szakasz-maszk] párok; a legrégebbi esik ki)
 VIS_MAX:64,         // egyszerre legfeljebb ennyi látható zseb (sprite-készlet mérete)
 GLOW_K:1.8,         // v7.10: fényudvar a sötétség fölött – átmérője a zseb képének ennyiszerese, legalább GLOW_MIN_PX
 GLOW_MIN_PX:26,
  GLOW_A:.34,         // a fényudvar erőssége kis (távoli) zsebnél; a kép méretével GLOW_FULL_PX és GLOW_NONE_PX között GLOW_FLOOR-ig halványul
 GLOW_FULL_PX:30,
 GLOW_NONE_PX:90,
 GLOW_FLOOR:.25,
 GLOW_RGB:'255,214,140',
 SALT:0x5bd1e995,    // a zsebmező hash-sója (más mező, mint az érctelér)
 /* v7.20 (docs/TERV_asvany_meleg_mentes.md 3.): természetes alak és elrendezés.
    A1 ércvidék: REG_M rácsú lágy értékzaj -> szorzó 0…REG_MAX (várható értéke 1: az átlagos sűrűség = P zseb / cella).
    A2 csoport: a cellában CLU_P0·szorzó eséllyel egy csoport, 1…CLU_MAX zsebbel (a gazdag vidéken nagyobb); a zsebek a csoport-
    középpont körül CLU_SIG_M szórással, a cellán belül (tükrözve), rácscsomóponton, csomópontonként legfeljebb egy.
    A3 társulás: a csoport zsebeinek ASSOC része a vezető ásvány (a többi és a peremi más réteg a réteg súlyozásával).
    A4 a csoport-középpont a cella teljes területén. A7 barlang levegőjében és lávában nincs zseb (js/orebind.js PK.setExcl). */
 REG_M:150,          // az ércvidék-zaj rácsa, m
 REG_MAX:2,          // a vidék-szorzó felső határa (alsó 0; kétszeres simítás -> sok üres és sok gazdag folt)
 CLU_MAX:4,          // egy csoport legfeljebb ennyi zseb
 CLU_SIG_M:Object.freeze([4,6]), // a csoporton belüli szórás, m
 ASSOC:.7,           // a csoporton belül ennyi a vezető ásvány aránya
 /* A5 alak: törött vonal szakaszokkal (zsebenként legfeljebb SEG_MAX); méretszorzó = r / R_REF (r ∈ R_M, a tömeg (r/R_M[1])² – mint eddig).
    Repedés: SEG_N_SIDE szakasz a horgony két oldalán, hossz CR_L_M, törés ±CR_BEND_DEG, vastagság CR_T_M (a végek felé CR_TAPER-rel
    vékonyodik), CR_BR_P eséllyel 1–2 szakaszos oldalág CR_BR_DEG szögben. Karmolás: SC_N párhuzamos, 2 szakaszos csík, hossz SC_L_M,
    távolság SC_GAP_M, vastagság SC_T_M, a réteges (b) ásványnál közel vízszintes (±SC_FLAT_DEG). Fészek: NE_N folt NE_R_M sugáron belül. */
 R_REF:1.5,
 SEG_MAX:8,
 SEG_N_SIDE:Object.freeze([1,3]),
 CR_L_M:Object.freeze([1.2,2.5]), CR_BEND_DEG:25, CR_T_M:Object.freeze([.45,1.1]), CR_TAPER:.45, CR_BR_P:.3, CR_BR_DEG:Object.freeze([30,60]),
 SC_N:Object.freeze([2,4]), SC_L_M:Object.freeze([2,4]), SC_GAP_M:Object.freeze([.6,1]), SC_T_M:Object.freeze([.35,.65]), SC_SKEW_DEG:8, SC_KINK_DEG:6, SC_FLAT_DEG:10,
 NE_N:Object.freeze([3,5]), NE_R_M:1.5, NE_L_M:Object.freeze([.6,1.2]), NE_T_M:Object.freeze([.9,1.6]),
 EXT_M:11,           // egy zsebszakasz kép-széle legfeljebb ennyire a horgonytól (a keresési ráhagyás), m – teszt ellenőrzi
 /* gyűjtés: a szakasz SUB részre oszlik; egy rész kibányászott, ha a teljes keresztmetszete a járatba esik: mindkét vége CUT_M − CUT_IN·vastagság
    távolságon belül van a fúrás tengelyétől, és a fúrófej túlhaladt rajta. CUT_M a rajzolt járat falpereme = (GWDATA.TUN_HALF 22 + WALL_W 7 képpont) /
    10 képpont/m. CUT_TK: a lemezkar láncánál (js/blade.js) elég, ha a lánc a rész képét eléri. TAKE_K: a falban maradó rész miatt a kifúrt
    rész ennyiszeres tömeget ad – az átlagos ásványbevétel ugyanannyi, mint amikor a járat érintette szakasz egészben került a raktérbe. */
 SUB:3,
 CUT_M:2.9,
 CUT_IN:.45,
 CUT_TK:.7072,
 BACK_M:1.5,
 TAKE_K:1.75,
 TELL_MS:900,        // ennyi szünet után jön az átfúrt ásvány összesített üzenete
 /* rajz: szakaszonként egy beágyazott darab (VEIN atlasz): hossz L + DR_L·t, magasság DR_H·t, a kép oldalaránya DR_ASP között; DR_SP eséllyel szórt
    szemcsefolt mellette. DR_PAD_M: a kép ennyivel lóghat túl a szakasz befoglalóján. Egyszerre legfeljebb PIECE_MAX darab (sprite-készlet). */
 DR_L:1.2, DR_H:2.4, DR_ASP:Object.freeze([1.35,2.5]), DR_SP:.45, DR_PAD_M:4, PIECE_MAX:1024,
 CACHE:1024          // a zsebcellák gyorsítótára (kétutas, előre lefoglalt), cella
});
/* a kőzetbe ágyazott darabok atlasza (tools/ores_vein.py): atlaszonként 8 ásvány (sor), 4 változat (oszlop): 0–1 összefüggő, 2 töredezett, 3 szórt szemcsék */
const VEIN=Object.freeze({ATLAS:Object.freeze(['assets/ores/vein_upper.webp','assets/ores/vein_mid.webp','assets/ores/vein_deep.webp','assets/ores/vein_need.webp']),W:256,H:128,N:4});
/* v7.20: az alakfajta ásvány szerint (tulajdonos döntése): v = telér (repedés), b = réteges (karmolás), n = fészek / gumó.
   SHAPE_W[osztály] = [repedés, karmolás, fészek] súlyok. */
const SHAPE_W=Object.freeze({v:Object.freeze([.7,.15,.15]),b:Object.freeze([.15,.7,.15]),n:Object.freeze([.15,.15,.7])});
const SHAPE_OF=Object.freeze({quartz:'v',calcite:'v',limonite:'n',gypsum:'b',halite:'b',gibbsite:'n',pyrite:'v',galena:'v',chalcopyrite:'v',
 fluorite:'v',copper:'v',silver:'v',gold:'v',amethyst:'n',garnet:'n',kyanite:'b',olivine:'n',corundum:'n',diamond:'n',ringwoodite:'b',
 bridgmanite:'b',platinum:'n',iridium:'n',osmium:'n'});
/* v8.26: a fejlesztésekhez kellő, zsebben nem előforduló ércek képei (tools/ores_need.py): a beágyazott darabok a VEIN negyedik atlaszában, az ORES utáni sorszámokkal */
const NEED=Object.freeze({ICON:'assets/ores/ores_need.webp',ORE:Object.freeze(['Vasérc','Rézérc','Wolfram','Kobalt','Davemaoit'])});
const ORESDATA={ATLAS,VEIN,ORES,NEED,POCKET,SHAPE_W,SHAPE_OF,CELL_PX:256,COLS:4,ROWS:2,
 /* az új ásványok képlete, sűrűsége (t/m³) és felhasználása a raktár és a rétegnapló MI-táblájához (index.html) */
 MI:Object.freeze({'Kvarc':['SiO₂',2.65,'optika, elektronika (rezgőkvarc)'],'Kalcit':['CaCO₃',2.71,'optika, mész, töltőanyag'],
  'Limonit':['FeO(OH)·nH₂O',3.6,'vasérc, okker festékföld'],'Gipsz':['CaSO₄·2H₂O',2.32,'gipszkarton, vakolat'],'Bauxit (gibbsit)':['Al(OH)₃',2.34,'alumínium'],
  'Pirit':['FeS₂',5.0,'kénsav, ékszer'],'Galenit':['PbS',7.5,'ólom, ezüst'],'Kalkopirit':['CuFeS₂',4.2,'réz'],'Fluorit':['CaF₂',3.18,'folyósítószer, optika'],
  'Termésréz':['Cu',8.96,'vezetékek, ötvözetek'],'Ametiszt':['SiO₂ (Fe)',2.65,'ékkő'],'Kianit':['Al₂SiO₅',3.6,'tűzálló kerámia'],'Korund (rubin)':['Al₂O₃ (Cr)',4.0,'ékkő, csiszolóanyag']})};
W.ORESDATA=ORESDATA;
})(typeof window!=='undefined'?window:globalThis);
