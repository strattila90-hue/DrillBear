/* data/shopbay.js – v8.65: a műhelyállás adatai (WBAYD): a műhely épülete előtt, a bakdaru alatt kijelölt szakasz. A Műhely csak itt nyílik meg (tulajdonosi döntés):
   a gép magától odagurul, a daru vízszintesen megemeli, és a Műhely lapja ezt a jelenetet mutatja. SI: m, s.
   Szabályok: core/game/shopbay.js, működés: js/shopbay.js, rajz: render/shopbay.js, kinézet: ui/screens/shopbay.css. */
(function(W){
'use strict';
const F=Object.freeze;
W.WBAYD=F({
 X:-38.4,W:24,          // a kijelölt szakasz közepe (a műhely épületéé) és hossza
 LEAD:9.43,LEN:18.2,    // a fekvő gép közepe ennyivel van az orra mögött; a gép hossza
 UP:1.5,                // ennyire emeli meg a daru a gépet
 T_UP:1.5,T_DOWN:.8,    // az emelés és a letevés ideje
 FAR:280,              // a felszínen ennyi méterről még magától odagurul (a bázis és a környéke); messzebbről a HAZA gomb visz vissza
 V:13,A:5,T_MAX:9,      // az odagurulás legnagyobb sebessége és gyorsulása; messziről is legfeljebb nagyjából ennyi ideig tart
 // a két heveder helye a gép hosszában (gép-m, az orrtól hátra) és a himba karikája a gép tengelye fölött (gép-m; a képek: tools/bay/render.py BX, RZ)
 BELT:F([-3.6,-10.9]),RING:6.3,
 AXIS_Z:4.84,GM:1.3,    // a gép tengelye ennyivel van a talaj fölött (m); egy gép-méter a világban (data/erect.js SC)
 STRAP_S:.3,            // a hevederek ennyi idő alatt feszülnek rá (s)
 // a jelenet: legalább ekkora darab látszik a világból (szélesség, magasság); a kép közepe a talaj fölött; a vászon legfeljebb ennyiszeresére nő (élesség)
 VIEW_W:21,VIEW_H:15.6,VIEW_Z:6.9,ZOOM:1.35,
 // a kijelölés a talajon: a szegély egy képének hossza (m), a teteje ennyivel van a talaj fölött
 MARK:F({L:3,UP:.16,PX:48}),
 NEAR_S:.5              // ennyi időnként nézi, kell-e a rávezető buborék
});
})(typeof window!=='undefined'?window:globalThis);
