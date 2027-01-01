/* Gro'Mor, a mag lakója (v7.81). Kristályos alakja a tulajdonos mintaképéből való, szeme nincs; a HEAD ennek a kis tónusrajza (tools/gromor_kristaly.py).
   A régi, szarvas fej (assets/story/gm.webp, tools/gromor_art.py) már csak a két régi filmben él. */
(function(W){
'use strict';
W.GROMOR={
 // a tulajdonos arányai, km: hossz, testvastagság, a szem mérete
 LEN_KM:10000,THICK_KM:400,EYE_KM:85,
 // a Föld-metszeten: tekervények száma, a hurok sugara a farknál és a fejnél, dőlése, a menetek távolsága (Föld-sugárban), a fej szöge; a rajzolt test az olvashatóság miatt vastagabb a valódinál
 TURNS:1.3,RHO0:.37,RHO1:.43,TILT:.66,DRIFT:.12,A1:-.62,TH:.058,CELL:1/92,
 // a fej tónusrajza (0: üres, 1–9 sötéttől világosig), a két szem és a száj helye benne, a nyak csatlakozása
 HEAD:[
  '000003000000000000000300000',
  '000003000000000000000300000',
  '000003004000000000400300000',
  '000043004000000000400340000',
  '000040003000000000300040000',
  '000054003000000000300450000',
  '000044004000000000400440000',
  '000345005000000000500543000',
  '000355006000000000600553000',
  '004365006000000000600563400',
  '003005305000000000503500300',
  '004006435000000000534600400',
  '004005445000000000544500400',
  '005034544600040006445430500',
  '005033644650040056446330500',
  '005030654660444066456030500',
  '005540053450545054350045500',
  '005453055456535654550354500',
  '000443006455545554600344000',
  '000553007656646656700355000',
  '000055300765757567003550000',
  '000055500666767666005550000',
  '000005550066656660055500000',
  '000000755666757666557000000',
  '000000055666646666550000000',
  '000000005677545776500000000',
  '000000000005545500000000000',
  '000000000005545500000000000',
  '000000000005434500000000000',
  '000000000006434600000000000',
  '000000000000555000000000000',
  '000000000000777000000000000',
  '000000000000878000000000000',
  '000000000000777000000000000',
  '000000000000070000000000000',
  '000000000000000000000000000'],HNECK:[14,15],
 // a nagy rajz a barlang képén (782 × 1390): a fej és a nyak helye, léptéke; csukló: az állkapocs forgáspontja; a szemek és a torok a fej képpontjaiban
 K:.5397,HX:212.6,HY:166.2,NX:286,NY:113.3,NK:.8995,HINGE:[285,352],EYES:[182,284,386,284],THROAT:[285,478],LAKE:770,JAW0:.14};
// ---- találkozás fúrás közben (v7.86; v7.87: lopakodás, data/stealth.js): szabályok core/game/gromor.js, működés js/gromor.js. SI ----
W.GROMOR.MEET=Object.freeze({
 AT_M:5150e3,NEAR_M:2000,       // a találkozás mélysége; ennyivel előtte kezdődik a szívdobbanás
 HURT:8,HP_MIN:50,              // sérülés omláskor, %; ennél lejjebb nem viszi
 HEAT_K:.25,                    // a kristály: a hő okozta lassulás és többletkopás ennyivel kisebb
 SKIP_M:2000,                   // ennél messzebb már nem indul: távollétben, nagy lépésekkel futott át rajta
 BEAT_S:Object.freeze([2.6,1.7])// szívdobbanás köze távol és közel
});
if(typeof module!=='undefined')module.exports=W.GROMOR;
})(typeof window!=='undefined'?window:globalThis);
