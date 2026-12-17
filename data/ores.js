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
 R_M:Object.freeze([1.1,1.9]), // a zseb sugara, m (a kép átmérője SPR_K·r)
 SPR_K:2.3,          // a kép átmérője a sugárhoz képest
 DMIN_M:5,           // ennél sekélyebben nincs zseb (a zseb teteje is ez alatt), m
 TUN_R_M:2.2,        // a járat fél szélessége (4,4 m-es járat): ennél közelebb a zseb közepéhez = kibányászva, m
 M_EQ:20,            // egy közepes zseb értéke ennyi méternyi fúrás hozamának felel meg a rétegben
 VAL_EXP:.25,        // a drágább ásvány zsebe ennyiszer értékesebb: (ár / a réteg mértani középára)^VAL_EXP
 RARE_EXP:.5,        // ritkaság: a választási súly (ár / a réteg legolcsóbb zseb-ásványa)^−RARE_EXP
 W_MIN:.015,         // v7.10: egy ásvány részaránya a rétegén belül legalább ennyi (arany, gyémánt, platina ~1,5%)
 KG_MIN:.05,         // egy zseb tömegének korlátai, kg (a raktér kicsi a játék elején)
 KG_MAX:350,
 KG_MAX_TOP:200,     // v7.10: a felső rétegekben (LY ≤ TOP_LI) kisebb zseb – a kezdő raktér 600 kg
 TOP_LI:2,
 MINED_MAX:6000,     // ennyi kibányászott zseb azonosítója marad a mentésben (a legrégebbi esik ki)
 VIS_MAX:64,         // egyszerre legfeljebb ennyi látható zseb (sprite-készlet mérete)
 GLOW_K:1.8,         // v7.10: fényudvar a sötétség fölött – átmérője a zseb képének ennyiszerese, legalább GLOW_MIN_PX
 GLOW_MIN_PX:26,
 GLOW_A:.5,          // a fényudvar erőssége kis (távoli) zsebnél; a kép méretével GLOW_FULL_PX és GLOW_NONE_PX között GLOW_FLOOR-ig halványul
 GLOW_FULL_PX:30,
 GLOW_NONE_PX:90,
 GLOW_FLOOR:.25,
 GLOW_RGB:'255,214,140',
 SALT:0x5bd1e995     // a zsebmező hash-sója (más mező, mint az érctelér)
});
const ORESDATA={ATLAS,ORES,POCKET,CELL_PX:256,COLS:4,ROWS:2,
 /* az új ásványok képlete, sűrűsége (t/m³) és felhasználása a raktár és a rétegnapló MI-táblájához (index.html) */
 MI:Object.freeze({'Kvarc':['SiO₂',2.65,'optika, elektronika (rezgőkvarc)'],'Kalcit':['CaCO₃',2.71,'optika, mész, töltőanyag'],
  'Limonit':['FeO(OH)·nH₂O',3.6,'vasérc, okker festékföld'],'Gipsz':['CaSO₄·2H₂O',2.32,'gipszkarton, vakolat'],'Bauxit (gibbsit)':['Al(OH)₃',2.34,'alumínium'],
  'Pirit':['FeS₂',5.0,'kénsav, ékszer'],'Galenit':['PbS',7.5,'ólom, ezüst'],'Kalkopirit':['CuFeS₂',4.2,'réz'],'Fluorit':['CaF₂',3.18,'folyósítószer, optika'],
  'Termésréz':['Cu',8.96,'vezetékek, ötvözetek'],'Ametiszt':['SiO₂ (Fe)',2.65,'ékkő'],'Kianit':['Al₂SiO₅',3.6,'tűzálló kerámia'],'Korund (rubin)':['Al₂O₃ (Cr)',4.0,'ékkő, csiszolóanyag']})};
W.ORESDATA=ORESDATA;
})(typeof window!=='undefined'?window:globalThis);
