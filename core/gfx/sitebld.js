/* DrillBear v8.25 – a bázis tetős épületeinek távlata: tiszta számítás (SBLC), felület és rajz nélkül. Adat: data/sitebld.js, data/yard.js.
   Egy épület a saját méterében: x a homlokzat bal szélétől, z a talajtól, y a homlokzat síkjától hátrafelé.
   A képek a homlokzat közepe előtt állva készültek; ha a kamera c méterrel oldalt áll, az y mélységben lévő pont c·(1 − s) métert csúszik, s = d/(d+y).
   Sík tetőnél ez a képen magasság szerint egyenletes (nyírás), oldalfalnál egyszerű vízszintes nyújtás: rétegenként egyetlen másolás a pontos távlat.
   Hibás bemenetre véges, semleges érték jön. */
(function(W){
'use strict';
const Y=()=>W.YARDDATA,num=(v,d)=>Number.isFinite(v)?v:d;
const SBLC={
 // a szem távolsága a homlokzattól és magassága, az épület saját méterében
 d(b){return(Y().D+b.Y)/b.K},
 h(b){return Y().H/b.K},
 // y mélység méretaránya a homlokzathoz képest
 s(b,y){const d=SBLC.d(b);return d/(d+Math.max(-d*.5,num(y,0)))},
 // egy (y, z) pont képmagassága a homlokzat síkjában
 z(b,y,z){const h=SBLC.h(b);return h-(h-num(z,0))*SBLC.s(b,y)},
 // oldalcsúszás (m) az y mélységben, ha a kamera c méterrel van a homlokzat közepétől
 shift(b,y,c){return num(c,0)*(1-SBLC.s(b,y))},
 // a tető nyírása: csúszás = out[0] + out[1]·(képmagasság)
 roof(b,c,out){const a=SBLC.shift(b,b.RF,c),e=SBLC.shift(b,b.DP,c),za=SBLC.z(b,b.RF,b.H),ze=SBLC.z(b,b.DP,b.H+b.RISE),q=(e-a)/Math.max(1e-6,ze-za);out[1]=q;out[0]=a-q*za;return out},
 // az oldalfal nyújtása: > 0 bal fal, < 0 jobb fal, 0: egyik sem látszik
 side(b,c){const q=num(c,0),e=b.W/2,S=W.SITEBD.SIDE;return q<-e?(-q-e)/S:q>e?-(q-e)/S:0},
 // a homlokzat bal szélének világbeli helye (m)
 x0(b){return b.X-b.W*b.K/2}
};
W.SBLC=SBLC;
})(typeof window!=='undefined'?window:globalThis);
