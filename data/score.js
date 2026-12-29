/* DrillBear™ – v8.24: a játék két saját zenéjének kottája és számai. Eredeti dallamok és akkordmenetek.
   dock: fúrás közben – orgona-ostinato, ketyegő óra, lépésenként épülő zenekar; dawn: napkelte a felszínen, egyszer egy nap.
   Akkord: [basszus MIDI, felrakás MIDI…]; dallam: [ütem, lépés (tizenhatod), hossz (lépés), MIDI]. */
(function(W){
'use strict';
const F=Object.freeze,f=a=>F(a.map(x=>Array.isArray(x)?f(x):x));
W.SCOREDATA=F({
 LOOK_S:.45,MAX_N:6,START_S:.3, // ennyi idővel előre kerülnek ki a hangok, egyszerre legfeljebb ennyi, hogy a kép ne akadjon; indulás (s)
 GAIN:F({dock:.62,dawn:.8}),OUT:.8, // a két darab hangereje a háttérzenéhez képest
 HALL:F({D1:.31,D2:.43,FB:.42,LP:2400,WET:.34}), // terem: két visszacsatolt késleltetés (s), fény (Hz), arány
 dock:F({BPM:104,BARS:48,PHRASE:4,
  SEC:F([0,8,16,32,44]),     // szakaszok kezdete (ütem): óra – mozgás – dallam – csúcs – elcsendesedés
  DEEP_M:2.9e6,DEEP_ST:-3,   // a köpeny alatt mélyebben szól (félhang)
  KEY:f([0,3,-2,5]),         // a ciklusok hangneme (félhang)
  PROG:f([[[36,60,63,67],[36,60,63,68],[39,58,63,67],[35,59,62,67]],
          [[41,60,65,68],[36,60,63,67],[37,61,65,68],[31,59,62,67]]]),
  ARP:f([[0,1,2,1,3,1,2,1,0,1,2,1,3,2,1,2],[0,2,1,3,2,1,3,2,0,2,1,3,2,3,1,2]]),
  TUNE:f([[[0,0,12,67],[0,12,4,65],[1,0,16,63],[2,0,8,70],[2,8,8,67],[3,0,12,62],[3,12,4,59]],
          [[0,0,8,68],[0,8,8,72],[1,0,12,67],[1,12,4,63],[2,0,8,65],[2,8,8,68],[3,0,16,67]]]),
  TOP:f([[[0,0,16,79],[1,0,12,80],[1,12,4,79],[2,0,8,82],[2,8,8,79],[3,0,16,83]],
         [[0,0,8,80],[0,8,8,84],[1,0,16,79],[2,0,12,85],[2,12,4,84],[3,0,16,86]]])}),
 dawn:F({BPM:76,BARS:25,SUN:16,FROM_H:5.75,TO_H:8,SEEN_BAR:4, // SUN: a csúcs üteme; FROM_H–TO_H: mikor szólhat (óra; a nap 6-kor kel)
  PROG:f([[38,62,66,69],[38,62,67,71],[43,62,67,71],[45,61,64,69],[35,62,66,71],[43,62,67,71],[40,64,67,71],[45,62,64,69]]),
  CALL:f([[3,0,6,69],[3,6,2,71],[3,8,8,76],[5,0,6,74],[5,6,2,71],[5,8,8,67],[7,0,8,69],[7,8,8,64]]),
  SONG:f([[8,0,12,66],[8,12,4,69],[9,0,16,71],[10,0,12,74],[10,12,4,71],[11,0,16,69],[12,0,8,71],[12,8,8,74],[13,0,8,74],[13,8,8,71],[14,0,16,76],[15,0,16,74]]),
  PEAK:f([[16,0,12,78],[16,12,4,76],[17,0,16,74],[18,0,12,79],[18,12,4,76],[19,0,16,76],[20,0,8,78],[20,8,8,74]])})
});
})(typeof window!=='undefined'?window:globalThis);
