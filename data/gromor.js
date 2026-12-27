/* Gro'Mor, a mag lakója (v7.81). EGYETLEN feje van: a tulajdonos festményéből kivágott, szarvas fej; minden jelenet ezt használja.
   Nagyban a képe (assets/story/gm.webp, tools/gromor_art.py), kicsiben ugyanennek a tónusrajza (HEAD). Foga nincs. */
(function(W){
'use strict';
W.GROMOR={
 // a tulajdonos arányai, km: hossz, testvastagság, a szem mérete
 LEN_KM:10000,THICK_KM:400,EYE_KM:85,
 // a Föld-metszeten: tekervények száma, a hurok sugara a farknál és a fejnél, dőlése, a menetek távolsága (Föld-sugárban), a fej szöge; a rajzolt test az olvashatóság miatt vastagabb a valódinál
 TURNS:1.3,RHO0:.37,RHO1:.43,TILT:.66,DRIFT:.12,A1:-.62,TH:.058,CELL:1/92,
 // a fej tónusrajza (0: üres, 1–9 sötéttől világosig), a két szem és a száj helye benne, a nyak csatlakozása
 HEAD:['000000000000000000000000000',
  '000040000000000000000000000',
  '000340000000000000000040000',
  '000040000000000000000040000',
  '000044000000000000000040000',
  '000045000000000000000540000',
  '000035500000050000005540000',
  '000004543400444054055400000',
  '000003454444454444454400000',
  '040043444444454444444340040',
  '044443444445454544544340450',
  '004433345544544445544445500',
  '000344345554555455544444000',
  '000035458555455556954530000',
  '044334558644555446855433440',
  '005444454445555544454444500',
  '000444544444565444544544000',
  '000034444454555454454440000',
  '000333444445444554444334000',
  '000444455545555445554445000',
  '000044456667898766654440000',
  '000044456789999987644440000',
  '000044446788999887644500000',
  '000004445778898866644400000',
  '000000545667888766555000000',
  '000000045666777666550000000',
  '000000005565777566400000000',
  '000000005565777565400000000',
  '000000000566687665400000000',
  '000000000466576664000000000',
  '000000000467555764000000000',
  '000000000556766755000000000',
  '000000000055676550000000000',
  '000000000056555550000000000',
  '000000000006666600000000000',
  '000000000000070000000000000'],HEYE:[8,14,18.6,14],HNECK:[14,15],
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
