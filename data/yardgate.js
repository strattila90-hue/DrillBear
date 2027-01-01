/* DrillBear v8.43 – a telep eleje: kapu portával, kerítés, fák, bokrok, fű, teherautó; a daru két sínje és kerete; az akna szája. Csak adat, fagyasztva.
   Rajz: render/yardgate.js (YGATE); képek: tools/yard/gate.py (az SPR sorát az írja ki). Hosszak m-ben; a hely mindig [tárgy, hol, mennyivel hátrébb, kerítésnél a hossza]. */
(function(W){
'use strict';
const F=Object.freeze;
W.YGATED=F({
 // a kép helye a lapon (képpont), bal széle, szélessége, magassága, ennyi látszik belőle a talaj alatt (m)
 SPR:F({t2:F([0,0,115,263,-3.2,6.4,14.6,0.4]),
  gate:F([119,0,624,229,-9.5,24,8.8,0.4]),
  t3:F([747,0,130,227,-3.6,7.2,12.6,0.4]),
  t1:F([0,267,180,191,-5,10,10.6,0.4]),
  gen:F([184,267,275,189,-0.8,8.6,5.9,0.3]),
  truck:F([463,267,438,158,-0.6,14.6,5.25,0.35]),
  mb:F([0,462,307,93,-4.8,9.6,2.9,1.3]),
  mf:F([311,462,307,93,-4.8,9.6,2.9,1.3]),
  fence:F([0,559,528,75,0,24,3.4,0.3]),
  b1:F([532,559,177,72,-3.4,6.8,2.75,0.25]),
  b2:F([0,638,338,44,-6.5,13,1.7,0.2]),
  ft:F([342,638,352,29,0,16,1.3,0.8]),
  gr:F([0,686,420,25,-7,14,0.82,0.12]),
  rail:F([0,715,768,20,0,24,0.62,0.12])}),
 SIGN:F({X:0,Z:6.55,W:8,H:.72,C:'#f2efe6',T:'DRILLBEAR™'}),     // a kapu táblája: közepe, betűk helye
 // hátulról előre
 LIST:F([
  F(['t3',-128,98]),F(['t2',-120,97]),F(['t1',-74,96]),F(['t3',-60,95]),F(['t2',206,95]),F(['t3',262,94]),F(['t1',274,92]),F(['t2',288,90]),
  // az épületek töve: talajárnyék és a falnak fújt homok (az épület után rajzolódik)
  F(['ft',21,71.9,16]),F(['ft',37,71.9,8]),F(['ft',48,71.9,16]),F(['ft',64,71.9,16]),F(['ft',80,71.9,10]),F(['ft',130,69.9,16]),F(['ft',146,69.9,10]),F(['ft',164,67.9,16]),F(['ft',180,67.9,16]),F(['ft',196,67.9,5]),
  F(['t3',-142,62]),F(['t2',-134,60]),F(['t1',-122,58]),F(['t3',-112,56]),F(['t2',-68,55]),F(['t1',-54,54]),F(['t3',-40,53]),F(['t2',-30,53]),F(['t1',-16,52]),F(['t3',250,50]),F(['t1',262,48]),F(['t2',274,47]),
  F(['b1',30,45]),F(['b1',66,44]),F(['b2',112,44]),F(['b1',150,44]),F(['b1',192,43]),
  F(['b2',-126,37]),F(['b2',-114,37]),F(['b2',-52,37]),F(['b2',-30,37]),F(['b1',-14,37]),
  F(['fence',228,34,24]),F(['fence',257,34,24]),
  F(['t1',-113,25]),F(['t2',-61,25]),F(['b1',-54,24]),F(['b1',-36,24]),F(['t1',222,23]),F(['b1',232,22]),
  F(['fence',-157,20,24]),F(['fence',-133,20,24]),F(['fence',-101,20,6]),F(['fence',-70,20,6]),F(['fence',-58,20,24]),F(['fence',-34,20,24]),F(['gate',-84.8,20]),
  F(['truck',-112,12]),F(['b1',-124,11]),F(['t3',-132,10]),F(['b2',-60,9]),F(['t1',-142,8]),F(['b1',206,8]),
  F(['gr',-118,5]),F(['gr',-74,5]),F(['gr',-36,5]),F(['gr',28,5]),F(['gr',70,5]),F(['gr',118,5]),F(['gr',166,5]),F(['gr',214,5]),
  F(['gr',-104,2.2]),F(['gr',-58,2.2]),F(['gr',-12,2.2]),F(['gr',46,2.2]),F(['gr',94,2.2]),F(['gr',142,2.2]),F(['gr',190,2.2])]),
 // a gépek síkjában álló épületek töve: [bal szél, hossz]
 FRONT:F([F([-46.4,16]),F([-30.4,6.6]),F([-21.2,6])]),
 // a bázis generátora: bal széle a világban, legkisebb és legnagyobb mérete (szintenként nő)
 GEN:F({X:-64,W:7.4,K:F([.8,1.25])}),
 // a daru: a két keret és a két sín ennyivel áll a gépek síkja mögött és előtt; a sínpálya két vége; a keret oldala (fél hossz), a főtartó alja, teteje; a piros lámpák magassága
 CRANE:F({Y:3.6,X0:-54,X1:-22.8,L:12.85,Z0:19.4,Z1:21.2,LAMP:21.35}),
 // az akna szája: ennyi méter mélyre érve nyílik ki teljesen; kezdő mérete
 MOUTH:F({GROW:1.6,MIN:.45})
});
// a nap és a hold: sugár (képpont), alacsonyan ennyivel nagyobbnak látszik, eddig alacsony, az ív magassága a látható égbolthoz, legalább; az égbolt legfeljebb a kép ekkora része; a horizont a homokos udvar mögött és anélkül (m)
W.ORBD=F({SUN_R:15,MOON_R:12,BIG:.35,LOW:.42,K:.66,MIN:120,TOP:.62,HOR:18,HOR0:1.4,LOW_C:'#ff9b3d',LOW_G:'255,120,40'});
})(typeof window!=='undefined'?window:globalThis);
