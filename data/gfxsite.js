/* Drill Up – az oldalnézeti telephely PixiJS-sütésének adatai (v7.0, 7b kör): vizsgálati központ (labor), indítóállás portáldaruval,
   SG-3 fúróállomás, valamint az éjjeli ablakfény. Minden méret méterben, a C2D rajz (js/surface.js lab, js/pad.js _dr, js/rig.js world)
   10 px/m-es képpontjaiból átszámolva; z = magasság a talaj fölött (a talaj alatti rész negatív). A színek a C2D színei; a tint szorzó,
   a szürke textúrák (panel, rács, tető) átlagát a GSDATA.GAIN, illetve a GAIN itt emeli vissza. */
(function(W){
'use strict';
const F=Object.freeze;
W.GTDATA=F({
 GAIN:F({roof:1/.448}),                // a bld_roof átlagos világossága (a bld_wood színes: tint nélkül)
 WOOD_M:2,ROOF_M:2.4,HAZ_M:.9,            // a fa, a tetőpala és a sárga-fekete csík csempéje (m)
 HAZ_C:F(['#f2b705','#1a1a1a']),
 SKIN_A:.5,                      // a textúra átlátszósága a színes felületeken (alapszín + erősített textúra)
 // ---- Tudományos központ: csak a helye és az alaplemeze; a méretei: data/scicenter.js ----
 LAB:F({X:26,BASE:F([-.6,19.6,.4])}),
 // ---- indítóállás (pad.js _dr, X = 0) – a lap a talaj alá is lenyúlik ----
 // v8.22: a sárga portáldaru megszűnt (a gépet a js/gantry.js bakdaruja fogja); a betonlap, a kútfej és a LIFT talapzata maradt
 PAD:F({X:0,W:32,TOP:1.5,BELOW:1.1,SLAB:F([-12.7,25.4,.9]),SLAB_C:'#55514a',WELL:F([-1.1,2.2,'#4b5057','#c8261c'])}),
 // ---- SG-3 fúróállomás (rig.js world, WX = 56 m) ----
 RIG:F({X:56,GND:F([-4,12,.3,'#e9f1f7']),HALL:F([-3,6,.3,2.3,'#c73a2c']),HALL_WIN:F([-2.4,1.4,1.4,.8,.6]),
  PUMP:F([3.2,3,.3,1.5,'#3d6fa8']),ROOF_H:.45,ROOF_C:'#5a5e66',TOWER_Z:2.6,H0:6,HK:1.4,BW0:1.4,BWK:.2,TOP_W:.3,TOWER_C:'#d8dde2',LEG_LW:.22,BRACE_LW:.1,BAYS:8,
  BANDS:F(['#e2352a','#f4f4f4']),BAND_H:.4,FLOOR:F([-.4,.8,1.8,.6,'#d8392d']),CROWN:F([1.2,.5,'#555555']),
  BLOCK:F([.8,.6,'#ffb02e']),CABLE:F([-.2,.2]),CABLE_W:.07,CABLE_C:'#1e2024',SIGN:F([6.4,1.3,'#101218','#ffe28a'])}),
 // ---- éjjeli ablakfény: külön ablak-sprite a sütésben + enyhe additív derengés képkockánként ----
 GLOW:F({MAX:24,PX:64,LIT_C:'#ffc070',DIM_C:'#7890c8',LIT_A:.42,DIM_A:.14,R:1.6,DAY_ON:.55})
});
})(typeof window!=='undefined'?window:globalThis);
