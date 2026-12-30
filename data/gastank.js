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
 BURST_S:.75,JET_MIN:.55, // v8.38: a gomb bármikor nyomható; alacsony nyomásnál is legalább ennyi ideig (mp) és ilyen erővel fúj ki
 BASE_TAU_S:1.5,     // a bázison magától, csendben ürül
 WARN:.8,FULL:.999,  // sárga és tele, a legnagyobb nyomás arányában
 SPD_K:.8,           // tele tartállyal a fúrás tempójának szorzója (tulajdonosi döntés)
 DEPTH_M:2,          // ennél sekélyebben nem telik
 DT_MAX_S:1,         // egy lépésben legfeljebb ennyi valós idő számít (háttér, akadás után nem telik meg egyszerre)
 // a tartály a gépen, az oldalajtó mögött (azt nem takarja): tengelyének két vége és magassága a gép helyi rendszerében, sugár, m
 AT:F({A0:-12.8,A1:-9.55,B:-.47,R:.4}),
 /* v8.20: a tartály a testbe süllyesztett fülkében ül. X0…X1, Y0…Y1 a fülke, LIP a peremének szélessége, G a nézőüveg (x, y, szélesség, magasság),
    CL a két bilincs közepe és fél szélessége, PIPE a rézcső helye és felső vége, VALVE a fedélzeti szelep talpa (itt fúj ki a gőz) és mérete; PPM a sütött kép felbontása */
 NICHE:F({X0:-13,X1:-9.35,Y0:-1.12,Y1:.12,LIP:.08,G:F([-12.05,-.6,1.75,.3]),CL:F([-12.45,-10.02,.1]),PIPE:F([-9.77,-1.62]),VALVE:F([-9.77,-1.56,.36]),PPM:110,TOP:-2.3}),
 // gőzsugár a gépen: darab / mp, egyszerre legfeljebb (képkockánként MAX), sebesség és szórás (m/s), élettartam (mp), sugár (m), szín, szivárgás tele tartálynál (db / mp)
 // v8.38 (tulajdonosi kérés: látványosabb): FWD a gép orra felé kifújó rész aránya, DROP a gyors, apró páracseppek aránya; PLUME a szelepnél álló sugár hossza és fél szélessége (m);
 // WAVE a nyitás nyomáshulláma: idő (mp), sugár (m); SHAKE a kép rázkódása (képpont); DEEP_IN: zárt járatban ennyivel beljebb indul (m)
 JET:F({N:300,POOL:300,MAX:16,V:19,DV:8,SPR:4.2,L:.9,DL:1.1,R0:.6,DR:.8,COL:'238,243,247',LEAK:7,FWD:.32,DROP:.22,PLUME:F([8,1.7]),WAVE:F([.38,7]),SHAKE:3.2,DEEP_IN:1.1}),
 GAIN:2.5,           // a lefúvatás hangereje a v8.13-ashoz képest (tulajdonosi kérés: 2–3-szoros)
 // rajz: a pulton a gőzfelhők száma, élettartama (mp), a gőz magassága a kijelző fölött és kétoldalt (= dials.css .dGtJ), sebessége és sugara (CSS képpont)
 PUFF:F({N:64,MAX:10,L:.75,UP:74,SIDE:34,V:110,DV:170,R0:6,DR:8}),
 PULSE_S:1.6         // a lüktetés üteme: ugyanaz, mint az ntf jelzésé (ui/components/notify.css)
});
})(typeof window!=='undefined'?window:globalThis);
