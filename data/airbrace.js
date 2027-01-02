/* data/airbrace.js – v8.74: a Légtámasz számai (ABRD; terv: docs/TERV_fuvokak.md). Felállás végén, amikor a hátsó lánctalp behúzódik, a gépet semmi nem tartja: ittasan billeg, és a hátsó
   gyűrű nyolc sűrített levegős fúvókája rántja vissza, amíg a fej bele nem kap a talajba (tulajdonosi döntés). Számítás: core/physics/airbrace.js (ABRC), menete: js/airbrace.js (ABR), rajz: render/airbrace.js, hang: audio/airbrace.js.
   SI: m, kg, s, N, rad. A helyek a gép rendszerében, gép-méterben (data/erect.js SC). Előjel: θ > 0, ha a gép farka a teteje felőli oldalra dől. */
(function(W){
'use strict';
const F=Object.freeze,R=Math.PI/180;
W.ABRD=F({
 // a gép mint az orrán álló, fordított inga: a súlypont és a gyűrű távolsága az orrtól (m), a tehetetlenségi sugár négyzete az orrhoz képest (m²)
 LC:9.1,LT:18.2,K2:110,
 THR:5,              // két fúvóka tolóereje a gép tömegére vetítve (N/kg): a szelepek a gép tömegéhez méretezettek, ezért a billegés minden szinten egyforma
 SHIFT:1.57,         // ennyivel viszi el oldalra a súlypontot a még kint lógó hátsó lánctalp (m): ezért dől előbb mindig a lánctalp felé
 GEAR:F([.3,.85]),   // a behúzás e két állása közt fogy el ez a húzás (data/erect.js STOW.T)
 KICK:5*R,           // a talajtól elváló lánctalp lökése (rad/s)
 VAR:F([.25,.14,.2]),// ennyivel tér el alkalmanként a lökés, a reagálás és a túlhúzás: nincs két egyforma felállás
 /* a szelepek „ittas” vezérlése: a dőlés TA idővel előre becsült értéke ON fölött kezd korrigálni, és csak OV-vel a túloldalon hagyja abba, ezért lendül túl; WAKE alatt józanodik ki.
    Közben a szelep lüktet (tulajdonosi döntés: másodpercenként 2–3 hangos, látványos kifúvás): OPEN ideig nyitva, SHUT ideig zárva, de legalább MIN ideig fúj (s) */
 ON:F([4*R,.35*R]),TA:F([.05,.4]),OV:2*R,WAKE:3.2,OPEN:.18,SHUT:.21,MIN:.08,
 CALM:F([1.5*R,8*R]), // ekkora dőlés és szögsebesség alatt indulhat a fúrás
 WAIT_S:1.4,         // … de legfeljebb ennyit vár a behúzás után (s)
 MAX:6*R,            // a dőlés korlátja
 DIG:.25,            // ilyen mélyen a fej már szilárdan fog (m)
 TOUCH:.06,          // a lánctalp a behúzásnak ekkora részénél válik el a talajtól, illetve ér vissza
 HOLD_W:9,           // a talaj megfogása: kritikusan csillapított rugó saját körfrekvenciája (rad/s)
 DT:1/240,DT_MAX:1,  // belső lépés; ennél hosszabb kimaradás után a gép egyenesen áll (s)
 NOZ:F([-14.2,-13.76]),NOZ_B:2.2, // a fúvókapár helye a gyűrűn: hosszirány, illetve távolság a tengelytől (gép-m)
 STH:128,            // az egyszeri üzenet jele a mentésben (S.sth; a többi bit: js/steer.js, data/orecat.js GUIDE)
 /* a hang (audio/airbrace.js): három felvétel, váltakozó sebességgel; G: hangerő, FADE: a szelep zárása után ennyi idő alatt hal el (s, időállandó) */
 SND:F({SRC:F(['assets/snd/air_1.mp3','assets/snd/air_2.mp3','assets/snd/air_3.mp3']),RATE:F([1,1.06,.95,1.03]),G:1.25,FADE:.07}),
 // a légsugár képe (assets/scene/airjet.webp, áramlástani számításból: tools/airjet/): oszlop, sor, egy kocka mérete, képkocka/mp; W, H: mérete (m), X0: a fúvóka helye a képen; GAP: ennyi időnként indul új pamacs; POOL: egyszerre ennyi él
 JET:F({SRC:'assets/scene/airjet.webp',NX:5,NY:6,FW:300,FH:120,FPS:58,W:21,H:8.8,X0:.012,GAP:.09,A:1,NIGHT:.55,POOL:24}),
 JOLT:F([2.6,.2])    // egy kifúvás rázása a képen (képpont) és lecsengése (s)
});
})(typeof window!=='undefined'?window:globalThis);
