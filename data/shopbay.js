/* data/shopbay.js – v8.67: a műhelyállás adatai (WBAYD): a műhely épülete előtt, a bakdaru alatt kijelölt szakasz. A Műhely csak itt nyílik meg (tulajdonosi döntés):
   a gép magától odagurul, a daru vízszintesen megemeli, és a Műhely lapja ezt a jelenetet mutatja. SI: m, s.
   Szabályok: core/game/shopbay.js, működés: js/shopbay.js, rajz: render/shopbay.js, kinézet: ui/screens/shopbay.css. */
(function(W){
'use strict';
const F=Object.freeze;
W.WBAYD=F({
 X:-38.4,W:24,          // a kijelölt szakasz közepe (a műhely épületéé) és hossza
 LEAD:10.215,LEN:18.2,  // a két emelőfül közepe ennyivel van a fekvő gép orra mögött; a gép hossza
 UP:1.5,                // ennyire emeli meg a daru a gépet
 T_UP:1.5,T_DOWN:.8,    // az emelés és a letevés ideje
 FAR:280,              // a felszínen ennyi méterről még magától odagurul (a bázis és a környéke); messzebbről a HAZA gomb visz vissza
 V:13,A:5,T_MAX:9,      // az odagurulás legnagyobb sebessége és gyorsulása; messziről is legfeljebb nagyjából ennyi ideig tart
 /* láncos megfogás (v8.72, tulajdonosi döntés: heveder nincs), gép-m: a far- és az orrgyűrűre hegesztett emelőfül csapja (hátrafelé negatív; a tengely fölött negatív; a képe: tools/paint/render.py lugs()),
    a himba karikája a gép tengelye fölött, a himba két szeme a közepétől és a karika alatt, egy lánc hossza csaptól csapig (tools/bay/render.py BX, BZ, RZ, LN) */
 LUG:F([-13.975,-1.74]),LUG_Y:-1.79,RING:7.8,EYE_X:5.35,EYE_Y:2.55,CHAIN:3.54,RING0:6.6,
 AXIS_Z:4.84,GM:1.3,    // a gép tengelye ennyivel van a talaj fölött (m); egy gép-méter a világban (data/erect.js SC)
 GRIP_S:.35,            // a láncok ennyi idő alatt akadnak a fülbe, illetve oldódnak ki (s)
 /* a jelenet (v8.73): legalább ekkora darab látszik a világból (szélesség, magasság); a kép alja ilyen magasan van a talaj fölött, magasabb kivágásnál a többlet VIEW_K-szorosával lejjebb;
    a vászon legfeljebb ennyiszeresére nő (élesség) */
 VIEW_W:22.6,VIEW_H:10.6,VIEW_Z:1.15,VIEW_K:-.28,ZOOM:1.35,
 // a kijelölés a talajon: a szegély egy képének hossza (m), a teteje ennyivel van a talaj fölött
 MARK:F({L:3,UP:.16,PX:48}),
 NEAR_S:.5              // ennyi időnként nézi, kell-e a rávezető buborék
});
})(typeof window!=='undefined'?window:globalThis);
