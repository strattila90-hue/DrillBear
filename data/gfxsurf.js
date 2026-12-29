/* Drill Up – a felszín PixiJS-rétegének adatai (v7.0, 7. lépés): égbolt (hegyek, erdősáv, felhők, hold), talajsáv, depóvágány,
   fenyők és a bázis épületei. A 11 végleges kép @2x (64 px/m), az assets/gfx mappában; a méretek a docs/PixiJS_v7_MVP_grafikai_lista.md
   7. lépésének táblázatából. A hegy- és erdőrétegek képernyő-képpontban (THEMEDATA.HSKY H, PF, DY, LZ), a többi méterben.
   A tint szorzó: a szürke kép átlagos világosságát a GAIN emeli vissza, hogy a C2D célszín jöjjön ki. */
(function(W){
'use strict';
const F=Object.freeze;
W.GSDATA=F({
 DIR:'assets/gfx/',PPM:64,
 FILES:F({ridge:'sky_ridge.png',tree:'sky_treeline.png',cloud:'sky_clouds.png',moon:'sky_moon.png',turf:'ground_turf.png',rail:'rail_track.png',
  pine:'tree_pine.png',brick:'bld_brick.png',panel:'bld_panel.png',lattice:'bld_lattice.png',parts:'base_parts.png',wood:'bld_wood.png',roof:'bld_roof.png'}),
 SIZE:F({ridge:F([1024,512]),tree:F([1024,256]),cloud:F([1024,512]),moon:F([256,256]),turf:F([512,256]),rail:F([128,256]),
  pine:F([256,512]),brick:F([256,256]),panel:F([256,256]),lattice:F([128,256]),parts:F([1024,1024]),wood:F([256,256]),roof:F([256,256])}),
 REPEAT:F({ridge:1,tree:1,turf:1,rail:1,brick:1,panel:1,lattice:1,wood:1,roof:1}),
 // a szürke képek átlagos világossága (a nem átlátszó részen) -> a tint erősítése (célszín / átlag), csatornánként 255-re vágva
 GAIN:F({ridge:1/.445,tree:1/.361,pine:1/.327,panel:1/.503,lattice:1/.416}),
 // ---- égbolt (képernyő-képpont, a THEMEDATA.HSKY rétegei szerint: far, mt, wood, pine) ----
 SKY_TEX:F(['ridge','ridge','tree','tree']),
 SKY_HMUL:F([1,1,1.35,1.35]),// a kép magassága a C2D réteg magasságához (a hegyek a kép alsó ~65%-a)
 SKY_FLIP:F([-1,1,1,-1]),        // vízszintes tükrözés rétegenként (a két hegy- és erdőréteg ne legyen azonos)
 SKY_COL:F(['farL','mtL','pine','pine']),SKY_HAZE_MIX:F([0,0,.42,0]),// színkulcs a HSKY palettából; a távoli erdő a párába keveredik
 HAZE_TOP:.25,                   // a köd a réteg ennyiedik magasságától lefelé erősödik (HSKY.HAZE_A rétegenként)
 // felhők: 2×2-es atlasz, a C2D ellipszisek helyén (Ys − 110 − i·22), lassú sodródással
 CLOUD_N:4,CLOUD_CELL:F([512,256]),CLOUD_W:150,CLOUD_Y0:110,CLOUD_DY:22,CLOUD_GAP:170,CLOUD_PAR:.1,CLOUD_V:2.5,
 CLOUD_A:F([.3,.8]),CLOUD_TINT:F(['#56607a','#ffffff']),
 // hold: korong + sarló-maszk (a C2D HSKY.orb arányai: belső kör eltolás .45, −.2, sugár .86); a derengést a C2D adja
 SKY_TILE_PAD:4,UV_EPS:1.5/256,// a REPEAT-csempék szélén ne szűrődjön át a túloldali sor (felső kitöltés CSS px-ben, háló-UV tartalék)
 MOON_HOLE:F([.45,-.2,.86]),MOON_SEG:40,MOON_R:12,// v7.16: a sütött holdsarló sugara (CSS px, = index.html holdméret)
 SKY_PAD:8,                      // a beillesztett sáv alja a felszín alatt (képernyő-képpont)
 // ---- talaj, vágány, fenyők (méter) ----
 TURF_M:F([4.8,2.4]),TURF_GND_V:145/256,TURF_STEP_PX:6,MESH_MAX:640,TURF_NIGHT:'#3a4250',
 RAIL_M:.8,RAIL_TOP_M:.25,RAIL_X:F([10,800]),RAIL_NIGHT:'#4a505a',
 PINE_MAX:48,PINE_FREE:F([-54,280]),// fenyő nélküli sáv (m): a bázis és a depólánc (= index.html fenyőciklus)
 PINE_BASE_V:505/512,PINE_HK:1.1,PINE_AR:.5,
 // ---- bázis (méter, a műhely bal széle −46 m; a sütött képek felbontása a BAKE_PPM egyik lépcsője) ----
 BAKE_PPM:F([12,24,48,96]),// lépcsők: a legkisebb, ami ≥ a képernyő eszköz-px/m-e (legfeljebb 2× kicsinyítés -> éles felirat); zoomnál legfeljebb lépcsőnként sül újra
 BRICK_M:6,PANEL_M:4,LATTICE_M:F([2,4]),
 WS:F({X0:-46,W:22,H:9,ROOF:11,TEETH:3,WIN_X:F([2,6,10,14]),WIN_Y:3.3,CHIM_X:1.9,SIGN:F([4,7,10,1.6]),DOOR_X:16,ROOF_C:'#4a4d52',SIGN_C:'#5a3a1e'}),
 TANK:F({X0:-21.5}),
 TRAFO:F({X0:14,FENCE:F([-.4,9.2,2.6]),T1:.4,T2:5.2,T2K:.85,MAST_X:9.6,MAST_H:9.2,MAST_W:1,ARM:F([2.8,.3]),INS:F([-1.2,0,1.2]),
  SPARK:F([.2,.5,.8]),SPARK_Z:4.3,MAST_C:'#5b6166',POLE_C:'#9aa0a4',CONC_C:'#6b6e70',INS_C:'#d7dde0',ARM_C:'#4b5055'}),
 SHED:F({X0:22,W:11,Y0:.4,H:5.4,ROOF:7.4,EAVE:.6,WALL_C:'#6b6f78',ROOF_C:'#4a4d54',STOCK:F([.5,2.8,.4,.8,4])/* v7.34: csak a Tudományos központ bal széléig */,STOCK_C:'#8a6a3a'}),
 WORKER_X:-24.2,DECOR:F([F(['crate',-48.8]),F(['barrel',-47.4])]),
 LIT_WIN:'#ffd070',LIT_DOOR:'#ffe0a0',NIGHT_K:.45,NIGHT_K_MET:.2,// a C2D éjszakai fátyla a műhelyfalon (.45·(1−nappal))
 // vonat (depot.js oldalnézete): kocsi 3,4 m, mozdony 1,3× hosszabb, a kerék alja a vágány fölött
 // v7.16 F3b: a bázis sávjának 2D csempéi (render/surfbake.js): zóna (m; fenyő nélküli sáv), a látható tartomány a zóna széleitől
 // ennyi méterre maradjon (a szomszéd fenyők miatt), csempe-szélesség (m, a nagyítástól független), csempék száma, nagyítás-tűrés, ég- és talajtartalék (m),
 // a vonatképek fölötti tartalék a rakománynak (a kocsi magasságának arányában); K_REF: a világ px/m-e (index.html K)
 SBAKE:F({ZONE:F([-54,280]),EDGE_M:F([4,5]),MARGIN_PX:20,K_REF:10,TILE_M:20,MAX_T:8,TOL:.08,UP_M:30,DN_M:2,UP_PAD:.5,TR_TOP:.5}),
 // v7.16 F4: olajtartály az SG-3 fúróállomás mellett (m): középvonal, átmérő, palásttest-magasság, kupola, talapzat; cső a kútfejhez (z, vastagság),
 // töltőkar a vágány fölé; F5: a depólánc a meglévő épületek mögött, fizikai sorrendben: rakodógép -> garat -> szalag -> konténerudvar -> daru -> kocsik -> mozdony
 OIL:F({X:49,D:3.4,H:5,DOME:.5,BASE:F([.3,.4]),C:'#9aa0a6',BAND:F([1.4,3.6]),BAND_C:'#c99a2e',RIB_C:'#6d7278',LAD:F([1.2,.35]),
  PIPE:F([50.7,53,.6,.24]),PIPE_C:'#5d6268',VALVE_C:'#b8362c',ARM:F([51.4,3.2,1.6,.18]),BOX:F([46.4,7.2]),SIGN:.5}),
 YARD:F({LD:F({X:192,BODY:F([-1.8,1.1,3.6,1.5]),CAB:F([-1.4,2.6,1.8,1.6]),WH:F([-1.1,1.3,.75]),ARM:F([1.4,1.6,3.3,.9]),BUCKET:F([3.1,.15,1.4,1.1]),C:'#d9a521',CAB_C:'#3d4249',WIN_C:'#8fb4c8'}),
  HOP:F({X:199.5,TOP:4.8,W:3.6,NECK:1.1,Z_NECK:2.4,LEGS:F([-1.5,1.5]),C:'#7d838a',RIM_C:'#c99a2e'}),
  BELT:F({X0:200.4,Z0:2,X1:215.2,Z1:8.3,TH:.32,LEGS:F([.3,.55,.8]),C:'#3b3f45',ROLL_C:'#8a9097'}),
  CY:F({X0:214.6,BOX:F([6.06,2.59]),STACK:F([F([0,0,0]),F([0,1,1]),F([0,2,2]),F([6.3,0,3]),F([6.3,1,4]),F([12.6,0,1])]),COL:F(['#b0452f','#2f6d8a','#c58a2a','#4e7a3a','#7a7f86']),RIB:.45}),
  CR:F({X0:234,X1:246,H:12.5,LEG:.6,BEAM:F([-1.5,15,1.1]),C:'#d4a017',TROL:F([241.5,1.8,.9]),HOOK_Z:5.2,LOAD_C:'#2f6d8a',SIGN:F([3.4,1,'#1e2127','#ffe28a'])}),
  BAKE:F([F([188,26.5]),F([213.5,34])]),TOP:15}),
 TRAIN:F({WL:3.4,LOCO_K:1.3,GAP:.15,HOME0:238,RUN:460,WHEEL_UP:.22,MAX:24,LOAD_W:.8,LOAD_C:'#c8a070'}),
 // a base_parts.png cellái: x, y, w, h (képpont), szélesség, magasság (m)
 PARTS:F({
  silo:F([2,2,262,422,4.346,7.0]),chimney:F([268,2,154,361,2.56,6.0]),boiler:F([426,2,397,287,6.6,4.771]),trafo:F([2,428,283,267,4.7,4.434]),
  door:F([289,428,313,260,5.2,4.319]),cab:F([606,428,223,233,3.7,3.866]),ladder:F([833,428,80,181,1.326,3.0]),loco:F([2,699,265,166,4.4,2.756]),
  cabinet:F([271,699,120,162,2.0,2.7]),arch:F([395,699,108,136,1.8,2.267]),win:F([507,699,145,130,2.4,2.152]),hopper:F([656,699,205,129,3.4,2.14]),
  rock1:F([865,699,145,110,2.4,1.821]),hook:F([2,869,44,108,.733,1.8]),worker:F([50,869,42,108,.7,1.8]),wheel:F([96,869,96,96,1.6,1.6]),
  rock2:F([196,869,120,93,2.0,1.55]),flood:F([320,869,72,86,1.2,1.433]),vent:F([396,869,72,79,1.2,1.317]),flatcar:F([472,869,205,73,3.4,1.211]),
  crate:F([681,869,72,73,1.2,1.217]),barrel:F([757,869,46,72,.767,1.2]),caster:F([807,869,48,59,.8,.983]),pebbles:F([859,869,96,52,1.6,.867])}),
 CREST:F({N:10,C:0xc9973f,EDGE:0x2a1c10,HI:0xf2cf86}), // v8.20: a műhely homlokzatának réz jelvénye: fogak száma, réz, perem, csillogás
 FONT:'Georgia, serif'
});
})(typeof window!=='undefined'?window:globalThis);
