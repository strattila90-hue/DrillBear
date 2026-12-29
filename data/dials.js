/* DrillBear – v8.13: a műszerfal két kettős órájának számai (render/dials.js) és a negyedek élő képei (render/dialpics.js).
   NYOMÁS: a gép keresztmetszete a kőzetben, izobár-sávokkal és befelé mutató erőnyilakkal; HŐ: hőkamera-kép; RAKTÁR: a megtelő raktér metszete;
   FEJKOPÁS: a felszerelt fúrófej műhelyképe. */
(function(W){
'use strict';
const F=Object.freeze;
W.DIALDATA=F({
 // színskálák: [arány, R, G, B]
 HEAT:F([F([0,14,30,92]),F([.18,38,62,160]),F([.34,120,38,150]),F([.5,205,40,70]),F([.66,240,110,30]),F([.82,255,205,60]),F([1,255,250,220])]),
 BLUE:F([F([0,226,232,226]),F([.25,164,192,202]),F([.5,92,136,164]),F([.75,40,80,114]),F([1,14,32,54])]),
 // feliratok a nagy órán: [magyar, angol]
 LAB:F({pres:F(['NYOMÁS','PRESSURE']),temp:F(['HŐ','TEMP']),cargo:F(['RAKTÁR','CARGO']),bit:F(['FEJKOPÁS','BIT WEAR'])}),
 BIG_H:120,           // e magasság fölött (CSS képpont) nagy óra: felirat és érték is van, vastagabb skála
 LAB_W:300,           // ennél keskenyebb nagy órán csak az érték látszik, felirat nélkül
 BAND:F([19,30]),     // az értéksáv magassága kicsi / nagy órán
 STEP:.01,            // ennyi változásnál (a skála arányában) sül újra egy negyed képe
 REST_S:.2,           // két kép sütése között legalább ennyi idő (mp): zuhanásnál se torlódjon
 MIX_S:1,             // a rakomány összetételének figyelése (mp)
 MIX_N:4,             // ennyi legnehezebb anyag látszik a raktárban
 FIELD_MAX:300,       // a kiszámolt képek (nyomásmező, hőkép) legnagyobb oldala, képpont
 LUMP:F({A:0,C:2,R:0,PX:96,TINT:.62,EDGE:.07}), // a rakomány darabja: kép nélküli anyagnál ez az atlasz-cella (limonit) a színére festve; mérete, a színezés ereje, a sötét szegély
 HEAD:F({SRC:'assets/gfx/head_spin.webp',W:250,H:430}) // a hőkép fúrófeje: a sütött fej első kockája
});
})(typeof window!=='undefined'?window:globalThis);
