/* data/bridge.js – a Szeizmikus-Szonár Vezérlőhíd megjelenítési adatai (v6.15 E). CLAUDE.md 2.1 data/.
   Csak színek, arányok és képpont-méretek (a fizikai állandók a data/physics.js PHYSDATA-ban). Befagyasztva. */
(function(W){
'use strict';
const F=o=>{for(const k in o)if(o[k]&&typeof o[k]==='object')F(o[k]);return Object.freeze(o)};
W.BRIDGEDATA=F({
 FPS_MS:30,                       // a híd rajza legfeljebb ennyi ms-onként (~33 fps), mint a régi fülkéé
 LAYOUT_MS:500,                   // a lebegő gombok helyének újramérése (ms)
 // a vászon fölé lebegő HUD-elemek: ezeket nem takarhatja a szonár és a periszkóp-rés
 HUD_SEL:'#cinBtn,#ckBtn,#pnBtn,#rgBtn,#lgBtn,#lecBtn,#tlB,#homeBig,#sciTb,#bldGo',
 PAD:8,                           // a gombok körüli szabad sáv (px)
 TOP:34,                          // a fejléc-címke alatti első sor (px)
 SON_K:.6,                        // a szabad magasságból a szonár része (a többi a periszkóp-rés)
 SON_MAXW:900,                    // a szonár legnagyobb szélessége (px)
 SLIT_MINH:56,                    // a periszkóp-rés legkisebb magassága (px)
 GAP:6,                           // rés a szonár és a periszkóp között (px)
 CON_MINW:150,                    // a pult legkisebb szélessége a gombok között (px); ha nem fér, a teljes szélesség
 CON_WIDE:330,                    // ennél keskenyebb pult: kompakt mód (2 műszer, címke nélküli lámpák, kar nélkül)
 CON_MAXW:560,                    // a pult legnagyobb szélessége (px)
 CON_MINH:64,                     // a pult legkisebb magassága (px)
 SAG:.09,                         // a panoráma ívének lehajlása (a magasság arányában)
 STRIPS:24,                       // a görbített szonárkép függőleges csíkjai
 NB:72,NR:44,                     // a szonár nyalábjai × távolság-cellái (a visszhangpuffer mérete)
 BEAMS_PER_FRAME:6,               // képkockánként ennyi nyaláb mintavétele
 CAVE_MS:1500,                    // az üregek listájának frissítése (ms; csak ha a szonár ablaka elmozdult)
 SHAKE_PX:2.2,                    // a pult rázkódása 120 1/min-en, fúrás közben (px); „kevesebb mozgás” beállításnál 0
 SHAKE_HZ:[37,61],                // a rázkódás két frekvenciája (1/s)
 // anyagok színei a szonáron [r, g, b] és a jelmagyarázat
 K_ROCK:0,K_CAVE:1,K_WATER:2,K_MAGMA:3,K_VEIN:4,K_SKY:5,
 KC:[[150,138,118],[10,14,22],[40,190,235],[255,96,24],[255,206,64],[40,70,110]],
 ROCK_SAT:.55,ROCK_LUM:[.2,.75],  // a kőzet a szonáron: telítettség és fényerő (alap + visszhang)
 LEG:['Kőzet','Barlang','Víz','Magma','Érc'],
 LEG_C:['#968a76','#3a4660','#28bee8','#ff6018','#ffce40'], // a jelmagyarázat négyzetei (a barlang üres belsejét a fénylő fal jelzi)
 PHOS_C:'#3cff96',                // a hullámfront foszforszíne
 DASH:[4,4],NODASH:[],            // szaggatott irányvonal / folytonos
 // a híd anyagai
 WALL:['#1a1d22','#2a2f36','#111317'],
 STEEL:['#3b434c','#59636d','#7d8893','#262b31'],
 BRASS:['#4e3706','#9a7418','#d6a93a','#fff0b8'],
 RIVET:'#c9a24a',GLASS:'rgba(140,220,255,.08)',
 HAZ:['#f5c400','#111214'],
 // hőkamera (ironbow) paletta: hideg -> forró
 IRON:[[0,0,10],[40,0,90],[120,0,140],[200,40,90],[240,110,20],[255,190,40],[255,250,200]],
 IRON_N:64,
 // a periszkóp nézete (gépi méter -> képpont): a fej a rés jobb harmadában
 PER_HEAD_X:.66,PER_R_K:.4,
 PER_LO_C:90,PER_HI_C:140,PER_CT_C:160, // a hőskála: kőzet − 90 °C … max(kőzet + 140, vágóél + 160)
 PER_BODY_C:45,PER_SHIELD_C:20,    // a géptest a kőzetnél ennyivel melegebb, a pajzs még ennyivel (°C)
 LAMPS:['ÉR ELŐTTE','BARLANG','VÍZ','MAGMA','HŐ'],
 LAMP_C:['#ffce40','#9fb4ff','#40c8ff','#ff6a20','#ff3a22']
});
})(typeof window!=='undefined'?window:globalThis);
