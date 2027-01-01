/* DrillBear – a fúrófej izzása és sötétje, véletlen szikrák, az álló gép remegése, rezgés (v8.48). Szabály: core/gfx/bitfeel.js, menet: js/bitfeel.js, rajz: render/bitfeel.js.
   Hossz méterben, idő másodpercben, hőfok °C-ban, szín 0…1 vagy 'r,g,b'. */
(function(W){'use strict';const F=Object.freeze;
W.BITFD=F({
 RED:F([.6,.035,0]),STEEL:.85,HOT_C:F([600,850]),         // fémes mélyvörös; STEEL: ennyire festi át az acélt; e két vágóél-hőfok között vált a régi, narancsos (figyelmeztető) izzásra
 LIGHT:F({                                       // a fej fénye: [kikapcsolt generátor, működő generátor]
  R:F([3.2,7]),A:F([.42,.9]),                     // a sötétség oszlatása: sugár (m), erősség
  GR:F([3.6,7]),GA:F([.15,.2]),C:'190,22,4',CH:'255,120,40'}),// a derengés sugara (m), erőssége, színe; CH: túlhevülve
 DARK:F({K:.36,MAX:.8,D0:4,D1:24}),             // generátor nélkül a föld alatti sötétítés ennyivel erősebb, legfeljebb MAX; D0 és D1 mélység (m) között nő fel
 SPARK:F({EVERY:F([5,1.7]),VAR:F([.35,1.8]),N:F([10,18]),LIFE:F([.25,.7]),V:F([5,15]),G:9.81,MAX:18,LR:4,LA:.5}),// szikracsomó: átlagos szünet puha…kemény kőben, szórás, darab, élet, sebesség (m/s), a felvillanás sugara (m), ereje
 TREM:F({PX:.22,HZ:F([8.3,10.7])}),              // az álló, járó motorú gép remegése: legnagyobb kitérés a KÉPERNYŐN (CSS-képpont, bármekkora közelítésnél), két frekvencia
 HAP:F({MIN_MS:50,TAP_MS:F([30,45,60]),TEST_MS:700,NAT_MS:F([50,55,70]),AMP:F([140,200,255]),AGAIN_MS:60000,EVERY:F([2.4,.8]),VAR:F([.5,1.5]),HARD:.5}) // rezgés: legrövidebb érezhető lökés; gyenge, közepes, erős koppanás; próba; NAT_MS, AMP: az appban a három koppanás hossza és ereje (1…255); AGAIN_MS: ennyin belül újra nyomva a próba a következő módot kéri; fúrási koppanások szünete puha…kemény kőben
});
})(typeof window!=='undefined'?window:globalThis);
