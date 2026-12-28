/* data/build.js – három döntés a Műhelyben (v8.00). Terv: docs/TERV_v797_tempo.md 6. Szabály: core/game/build.js (BCHC), működés és kártya: js/build.js (BCH), stílus: ui/screens/build.css.
   Bármikor, a bázison ingyen átállítható; választás nélkül (gyári állapot) minden szorzó 1. A sorrend rögzített: a mentés (S.bch.c) ezt követi, új döntés csak a végére kerülhet.
   Szorzók: v a látható fúrási tempó (a 40 m/s-os határ után, tulajdonosi döntés), w a fúrófej kopása, q a hőkár (páncél, vágóél), r a szonár hatótávja, c az áramlat ereje, z a rengések kára.
   as, al: ennyi méterrel előbb szól a különös jelek, illetve a sodrás előtt. FX: a kártyán látható hatások [szöveg, 1 jó / 0 rossz]. */
(function(W){
'use strict';
const F=Object.freeze,o=(n,k,...fx)=>F({n,k:F(k),FX:F(fx.map(F))});
W.BUILDD=F({
 KEYS:F(['v','w','q','r','c','z']),
 LIST:F([
  F({id:'bit',n:'Fúrófej',ic:'drill',at:425e3,OPT:F([o('Áttörő',{v:1.15,w:1.25},['+15% tempó',1],['+25% fejkopás',0]),o('Kímélő',{v:.9,w:.75},['−25% fejkopás',1],['−10% tempó',0])])}),
  F({id:'frame',n:'Váz',ic:'shield',at:2200e3,OPT:F([o('Könnyű',{v:1.1,q:1.2},['+10% tempó',1],['+20% hőkár',0]),o('Páncélozott',{v:.9,q:.75},['−25% hőkár',1],['−10% tempó',0])])}),
  F({id:'sens',n:'Szenzor',ic:'target',at:3500e3,OPT:F([o('Messzelátó',{r:1.5,as:2000},['+50% szonár-hatótáv',1],['2 km-rel a különös jelek előtt szól',1]),o('Rezonátor',{c:.7,z:.5,al:1000},['−30% sodrás, 1 km-rel előtte szól',1],['−50% rengéskár',1])])})
 ]),
 SAY:F({as:F([1,'Valami van előttünk, alig két kilométerre!']),al:F([2,'Áramlatot jelez a rezonátor előttünk!'])})
});
})(typeof window!=='undefined'?window:globalThis);
