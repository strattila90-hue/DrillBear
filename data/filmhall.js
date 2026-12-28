/* DrillBear™ – a zárófilm utolsó jelenete (v8.00): a hangár méretei, Max mozdulatai, a kamera. Rajz: render/film/hall.js, act_read.js.
   Egység: a gép képének képpontja (U / m), az origó a gép képének bal felső sarka. */
(function(W){'use strict';
const U=1064/14.3,B=[-900,-640,1400,1060];
W.HALLD=Object.freeze({U,B,
 WALL:539,TRACK:553,FLOOR:598,// a fal alja, a lánctalp talpa, Max talpa
 NEAR:[-330,300,680,350],SHARP:[960,1,1.35,2.4],// a finom kép területe; képpont / egység: a képernyő magassága / ennyi, legalább, legfeljebb, a finom képen
 LIGHT:[[0,'#fff2da'],[.25,'#f0c795'],[.55,'#bd8f6e'],[1,'#6e5244']],LAMP:[[-315,96],[-30,70],[1000,80]],
 // Max: 1,42 m magas, mint a játékban a gépből kiszálló kezelő; a képei 460×400-as keretben ülnek
 MAN:{K:1.42*U/332,X:15.3,H:400},SH:[116,595,46],
 // mikor melyik mozdulat látszik [mp, kép]; o0–o20 a kar és a könyv az xb alap fölött: összecsukás, átlendítés, letétel, a kéz visszahúzása
 ACT:[[0,'rd'],[3.4,'o0'],[3.52,'o1'],[3.62,'o2'],[3.72,'o3'],[4,'o4'],[5.1,'o5'],[5.2,'o6'],[5.29,'o7'],[5.38,'o8'],[5.47,'o9'],[5.56,'o10'],[5.65,'o11'],[5.75,'o12'],[5.87,'o13'],[6,'o14'],[6.4,'o15'],[6.52,'o16'],[6.63,'o17'],[6.74,'o18'],[6.84,'o19'],[6.95,'o20'],[7.7,'si']],CLAP:3.72,PUT:6,
 DOWN:6.4,// ettől a könyv (bk) magában fekszik a hordón
 BARREL:[22,599,.7],// hordó: bal széle, talpa, magassága (m)
 SCALE:{X:188,Y:572,H:.86,A:.2},// a lánctalpnak támasztott pikkely: talppontja, magassága (m), dőlése (rad)
 BEAT:[11.4,11.64,12.6,12.84],// a pikkely kétszer dobban
 FADE:[13.3,14.3],
 CAM:{B,P:[0,98,494,480,0, 4.6,100,492,462,0, 7,104,488,490,0, 10.6,120,240,1580,1, 11.4,120,244,1590,0, 14.4,104,720,680,0],
      L:[0,12,492,484,0, 4.6,14,493,470,0, 7,22,488,496,0, 10.6,178,228,1700,1, 11.4,178,232,1716,0, 14.4,60,880,853,0]}
});
})(typeof window!=='undefined'?window:globalThis);
