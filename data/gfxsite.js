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
 // ---- vizsgálati központ (surface.js lab: wx = 26 m, a kabin bal széle +0,8 m) ----
 LAB:F({X:26,BX:.8,BW:13,Z0:1.4,BH:4.4,BASE:F([-.6,19.6,.4]),BASE_C:'#74777a',
  BODY_C:'#e6eaee',BAND:F([2.2,.4,'#2f6fb0']),STRIPE:F([1.9,.2,'#e3a82a']),
  LEGS:F([.8,11.6]),LEG:F([.5,'#2b2d30']),FOOT:F([1.1,.2]),WHEELS:F([8.6,10]),WHEEL:F([1.1,.8,.35,'#232427','#666b70']),
  TOW:F([-1.4,.9,1.6,.3,'#3a3d40']),WIN:F([3,2.4,4,1.8,1.4]),DOOR:F([.6,1.6,1.6,3.2,'#4c5a66']),
  VENT:F([8.3,1.2]),MAST:F([11.2,.15,2.6,'#4a4f54']),SIGN:F([2.6,9.2,6.3,1.2,'#17446f']),
  MOD:F([1.6,8,3,'#e9edf0']),MOD_WIN:F([.8,2.4,3,1.6,1.2]),SOLAR:F([.6,2.6,9.3,2.2,.4,-.3,'#1d3a63']),DISH_MAST:F([11.8,.2,3.4]),
  RACK:F([15,3.4,2.6,.3]),RACK_BOX:F(['#a88a55','#9a9a88','#b06a6a','#4a4f5a','#3f6f3a']),TOP:10.5}),
 // ---- indítóállás (pad.js _dr, X = 0) – a lap a talaj alá is lenyúlik ----
 PAD:F({X:0,W:32,TOP:17.6,BELOW:1.1,SLAB:F([-12.7,25.4,.9]),SLAB_C:'#8c9096',LEGS:F([-11.5,11.5]),LEG_W:1.3,LEG_H:14.5,LEG_C:'#e0a800',
  BEAM:F([-15.4,30.8,14.5,1.3]),BEAM_C:'#e8b412',BEAM_HI:'#fff0a0',BEAM_LO:'#7a5c00',HAZ_END:2.7,
  CAB:F([-15.2,2.9,12,2.5,'#b88a00']),CAB_WIN:F([-14.9,1.9,12.9,1.15]),WIN_C:'#18232d',WIN_LIT:'#ffd678',
  CW:F([12.7,2.6,12,.7,'#6a6e75','#767a82']),MASTS:F([-15.05,14.93]),SIGN:F([-3.4,6.8,12.9,1.3]),SIGN_C:'#101218',SIGN_T:'#ffd23f',
  WELL:F([-1.1,2.2,'#4b5057','#c8261c']),
  // futómacska és horog (a C2D front() helyén; képpontban K-val szorozva)
  TROL:F([1.8,.75,'#2b2d31','#e0a800']),ROPE:F([-.36,-.12,.12,.36]),ROPE_W:.09,ROPE_C:'#23262b',BLOCK:F([1.1,.45,'#2b2d31']),HOOK_H:.9}),
 // ---- SG-3 fúróállomás (rig.js world, WX = 56 m) ----
 RIG:F({X:56,GND:F([-4,12,.3,'#e9f1f7']),HALL:F([-3,6,.3,2.3,'#c73a2c']),HALL_WIN:F([-2.4,1.4,1.4,.8,.6]),
  PUMP:F([3.2,3,.3,1.5,'#3d6fa8']),ROOF_H:.45,ROOF_C:'#5a5e66',TOWER_Z:2.6,H0:6,HK:1.4,BW0:1.4,BWK:.2,TOP_W:.3,TOWER_C:'#d8dde2',LEG_LW:.22,BRACE_LW:.1,BAYS:8,
  BANDS:F(['#e2352a','#f4f4f4']),BAND_H:.4,FLOOR:F([-.4,.8,1.8,.6,'#d8392d']),CROWN:F([1.2,.5,'#555555']),
  BLOCK:F([.8,.6,'#ffb02e']),CABLE:F([-.2,.2]),CABLE_W:.07,CABLE_C:'#1e2024',SIGN:F([6.4,1.3,'#101218','#ffe28a'])}),
 // ---- éjjeli ablakfény: külön ablak-sprite a sütésben + enyhe additív derengés képkockánként ----
 GLOW:F({MAX:24,PX:64,LIT_C:'#ffc070',DIM_C:'#7890c8',LIT_A:.42,DIM_A:.14,CALM_K:.55,R:1.6,DAY_ON:.55})
});
})(typeof window!=='undefined'?window:globalThis);
