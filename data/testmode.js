/* Drill Up – v7.25.2: a Műhely Tesztüzemének adatai (js/testmode.js, js/meltfx.js, core/physics/meltdown.js). tulajdonos 2026-12-21, docs/TERV_v7252.md.
   Mértékegységek: °C, s, m, m/s, m/s². A töredékek és az elemek helye a gép képének befoglaló téglalapjában, arányszámmal (u: 0 hátul … 1 a fej csúcsa;
   v: 0 a kémény teteje … 1 a lánctalp talpa) – így a valódi géprajz bármely szintjére illeszkedik. */
(function(W){
'use strict';
const F=Object.freeze;
W.TSTDATA=F({
 // hőcsúszka (°C): határok, lépés, jelölések; a végpont indítja az olvadást
 T_MIN:0,T_MAX:1300,T_STEP:10,
 MARKS:F([F([525,'Izzás kezdete','Glow starts']),F([1150,'Láva','Lava'])]),
 HOLD_S:.35,             // ennyi ideig kell a csúszka végén maradni (véletlen érintés ne indítsa)
 MELT_T_C:1450,          // az acél olvadáspontja – a kijelzett hő eddig nő tovább
 T_AMB_C:20,
 // fázisok (s a végpont elérése óta): fehér izzás, olvadás, robbanás
 WHITE_S:1.2,BOOM_S:14,   // v7.30 (tulajdonos): hosszabb, fokozatos olvadás – nem egyszerre roskad a gép
 COOL_TAU_S:6,           // a robbanás után a darabok és a tócsa kihűlése (időállandó)
 // elemek olvadása: [kulcs, kezdés (s, az olvadás kezdetétől), időtartam (s), legnagyobb roskadás (0…1)]
 // a fej a legvékonyabb és a legforróbb: elsőként csöppen le; a lánctalp a legtömörebb: utoljára ereszkedik meg
 // v7.30: a vékony részek (fej, kémény és gépház) előbb, a tömör test, a váz és a lánctalp később; a hő a fejtől hátrafelé terjed (FRONT_S)
 EL:F([F(['f',0,2.6,.85]),F(['top',1.0,3.4,.8]),F(['body',3.0,4.4,.7]),F(['frame',4.8,3.6,.6]),F(['trk',6.2,3.2,.45])]),
 FRONT_S:2.6,            // a hőfront ennyi idő alatt ér a fej csúcsától (u = 1) a gép hátuljáig (u = 0)
 GLOW_S:1.6,
 GLOW_A:.32,             // a front izzásának többlet-átlátszatlansága (sötétvörös -> sárgásfehér), a TINT fölött             // a front odaérése után egy oszlop ennyi idő alatt izzik fel teljesen (sötétvörös -> narancs -> sárgásfehér)
 // csepegő fém: a megolvadó rész alján csepp gyűlik (DRIP_GROW_S), leszakad, a nehézségi gyorsulással esik, a tócsába csobban (SPLASH_S)
 DRIP_N:160,             // egyszerre legfeljebb ennyi csepp (előre lefoglalt tár)
 DRIP_RATE:1.1,          // cseppszám másodpercenként egy épp olvadó oszlopra (az olvadás közepén a legtöbb)
 DRIP_GROW_S:.55,DRIP_R0:2.2,DRIP_R1:4,// a csepp gyűlésének ideje és sugara (képpont)
 DRIP_ON:.04,DRIP_OFF:.94,// ebben az olvadási tartományban csepeg egy rész
 SPLASH_S:.32,           // a becsapódás (fröccs) ideje
 PUD_DRIP:.004,PUD_DRIP_MAX:.3,// a tócsa cseppenkénti növekedése és korlátja (a szélesség arányában)
 // az elemek sávjai a befoglaló téglalapban: [kulcs, u0, v0, u1, v1] – elsőbbségi sorrendben, ami kimarad, a test
 BANDS:F([F(['trk',0,.82,1,1]),F(['f',.84,0,1,.82]),F(['frame',0,.7,1,.82]),F(['top',0,0,.84,.26])]),
 COL_PX:5,               // olvadáskor a kép ilyen széles oszlopokra bomlik (képpont), oszloponként saját csepp-zajjal
 DRIP_K:.35,             // a csepp-zaj súlya (0: egyenletes roskadás, 1: erős csíkok)
 NOISE_SPAN:10,           // a csepp-zaj ennyi oszloponként vált (köztük simítva) – nem csíkos, hanem hullámzó roskadás
 NOISE_JIT:.1,           // oszloponkénti apró eltérés a simított zajon
 TINT_A0:.16,TINT_A1:.34,// az izzás-réteg átlátszatlansága az olvadás elején és teljes olvadásnál (foltos hőtérkép, nem egyszínű)
 HOT_BLOBS:22,           // a hőtérkép forró foltjainak száma
 DRIP_MIN:.62,           // e zaj felett az oszlop tetejéről izzó csepp-csík fut le a tócsába
 DRIP_A:.55,
 PUD_W:256,PUD_H:40,     // a tócsa előre rajzolt képe (képpont): sötét kéreg, izzó mag, hűlő foltok – nem egyszínű ellipszis             // a csepp-csík legnagyobb átlátszatlansága
 SQUASH:.75,             // teljes olvadásnál az oszlop magassága ennyivel lapul
 // töredékek (28): [u0, v0, u1, v1] – gépház és kémény 6, test 6×2, fej 2, futómű-váz 4, lánctalp-egységek 2×2
 FRAG:F([
  F([.06,0,.3,.13]),F([.3,0,.54,.13]),F([.54,0,.78,.13]),F([.06,.13,.3,.26]),F([.3,.13,.54,.26]),F([.54,.13,.78,.26]),
  F([0,.26,.14,.48]),F([.14,.26,.28,.48]),F([.28,.26,.42,.48]),F([.42,.26,.56,.48]),F([.56,.26,.7,.48]),F([.7,.26,.84,.48]),
  F([0,.48,.14,.7]),F([.14,.48,.28,.7]),F([.28,.48,.42,.7]),F([.42,.48,.56,.7]),F([.56,.48,.7,.7]),F([.7,.48,.84,.7]),
  F([.84,0,1,.41]),F([.84,.41,1,.82]),
  F([0,.7,.25,.82]),F([.25,.7,.5,.82]),F([.5,.7,.75,.82]),F([.75,.7,1,.82]),
  F([.05,.82,.27,1]),F([.27,.82,.49,1]),F([.51,.82,.73,1]),F([.73,.82,.95,1])]),
 V0:12,V1:22,            // a töredékek indulósebessége (m/s)
 UP_MIN:.35,             // az indulás iránya legalább ennyire felfelé mutat (a talajba nem repülhet)
 SPIN:9,                 // legnagyobb szögsebesség (rad/s)
 G:9.81,                 // nehézségi gyorsulás (m/s²)
 BOUNCE:.25,             // pattanási tényező (függőleges sebesség aránya), egyszer pattan
 MU:.55,                 // csúszósúrlódás a talajon
 // a Műhely-csarnok falai és mennyezete (gépi m): a töredékek ezekről visszapattannak (WALL_E), így a kép keretén belül maradnak
 WALL_L:-24,WALL_R:10.5,CEIL:-13,WALL_E:.3,
 REST_V:.08,             // ez alatti sebességnél (m/s) a darab megáll
 FIXED_DT:1/120,         // a töredékek fix időlépése (s)
 MAX_DT:.1,              // egy képkocka legfeljebb ennyi időt léptet (háttérből visszatérve sem ugrik)
 // rajz: kameratávolodás a robbanáskor, villanás, lökéshullám, szikra, füst
 ZOOM_OUT:.42,ZOOM_S:.7,FLASH_S:.25,RING_S:.6,RING_M:14,
 SPARK_N:64,SMOKE_N:20,
 VIEW_FPS:15             // nyugalmi állapotban a valódi gép képe ennyiszer frissül másodpercenként (izzás-lüktetés); csúszkáláskor azonnal
});
})(typeof window!=='undefined'?window:globalThis);
