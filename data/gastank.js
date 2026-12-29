/* DrillBear – v8.13: nyomástartó gáztartály (GTK): a fúrásból felszabaduló gázt gyűjti, koppintásra lefúvat.
   Képletek: core/physics/gastank.js, menet: js/gastank.js, rajz: render/gastank.js, hang: audio/gastank.js. SI: Pa, m³, K, mol/s. */
(function(W){
'use strict';
const F=Object.freeze;
W.GTKDATA=F({
 // a tartály: túlnyomás (0 = légköri), 16 bar fölött a szelep nem enged többet be
 P_MAX:1.6e6,V_M3:2,T_K:293.15,R:8.314462618,
 // anyagáram fúrás közben: kőzetből (üledékben metán, lejjebb vízgőz, CO₂, hélium) kb. 5 perc, PPM_REF erős gázzsebben kb. 40 mp alatt telik meg
 N_ROCK:4.376,N_POCKET:28.45,PPM_REF:650,PPM_MAX:1000,
 PPM_HOLD:280,       // amíg van hely, a járatban legfeljebb ennyi gáz marad (a figyelmeztetés határa 300 ppm)
 // lefúvatás: p(t) = p·e^(−t/τ); P_EPS alatt üres
 TAU_S:.5,P_EPS:2e4,
 BASE_TAU_S:1.5,     // a bázison magától, csendben ürül
 WARN:.8,FULL:.999,  // sárga és tele, a legnagyobb nyomás arányában
 SPD_K:.8,           // tele tartállyal a fúrás tempójának szorzója (tulajdonosi döntés)
 DEPTH_M:2,          // ennél sekélyebben nem telik
 DT_MAX_S:1,         // egy lépésben legfeljebb ennyi valós idő számít (háttér, akadás után nem telik meg egyszerre)
 // a tartály a gépen, az oldalajtó mögött (azt nem takarja): tengelyének két vége és magassága a gép helyi rendszerében, sugár, m
 AT:F({A0:-12.95,A1:-9.4,B:-.5,R:.42}),
 // gőzsugár a gépen: darab / mp, egyszerre legfeljebb (képkockánként MAX), sebesség és szórás (m/s), élettartam (mp), sugár (m), szín, szivárgás tele tartálynál (db / mp)
 JET:F({N:170,POOL:128,MAX:16,V:15,DV:6,SPR:2.6,L:.55,DL:.5,R0:.32,DR:.4,COL:'238,243,247',LEAK:7}),
 // rajz: a sütött kép magassága a gépen (képpont); a pulton a gőzfelhők száma, élettartama (mp), a gőz magassága a kijelző fölött és kétoldalt (= dials.css .dGtJ), sebessége és sugara (CSS képpont)
 SPR_H:96,PUFF:F({N:64,MAX:10,L:.75,UP:74,SIDE:34,V:110,DV:170,R0:6,DR:8}),
 PULSE_S:1.6         // a lüktetés üteme: ugyanaz, mint az ntf jelzésé (ui/components/notify.css)
});
})(typeof window!=='undefined'?window:globalThis);
