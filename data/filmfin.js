/* DrillBear™ – a zárófilm adatai (v7.83): ütemterv, képek, kameraút, fény, léptékek. Rajz: render/film/act_fin.js (mag, szem, lap, műhely),
   act_far.js (menekülés, emelkedés), act_break.js (rét, feltörés, kiszállás, ünnep), ground.js (a talaj törése), act_award.js (díjátadó); zene: audio/filmnotes.js coda().
   FIN: a teljes film, a túloldali feltörés után; MID: csak az eleje, a középpont elérésekor (a folytatást nem árulja el). */
(function(W){
'use strict';
const D=W.FILM,M=[-60,-760,1477,1190],S=[-120,-620,1537,1240];
D.FIN={ID:['core','wake','chase','climb','meadow','burst','cheer','award','page','shut'],SC:[0,4.8,10.2,15,18.6,21,25.8,31.8,37.8,42.6,48],DUR:48,
 BAR:[0,0,0, 4.8,.07,.06, 10.2,.1,.09, 15,.04,.04, 18.6,.12,.1, 21,.12,.1, 21.6,.02,.02, 25.8,.02,.02, 31.8,.07,.06, 37.8,.07,.06, 39,.02,.02, 41.8,.02,.02, 42.6,.13,.11, 48,.13,.11],
 HAP:[11.4,16,11.68,12,12.6,[40,30,60],13.2,[60,40,60],15,[30,60,30,60,40,60,50],18.6,10,19.8,[30,50,40,50,50,40,70],21.6,[180],22.8,[70],23.4,[40],26.9,20,29.1,20,30.1,20,32.4,18,33.2,18,34.1,18,34.8,[40,40,80],38.42,16,45.6,14,45.84,12,46.8,14,47.04,12],
 HD:{core:1.5,wake:1.5},// finomabb képpontok a képpontos jelenetekben
 DIR:'assets/story/fin/',IMG:['fm','fg','fs','fd'],PLATE:'assets/cert/plate.webp',
 // képpont/m a réten (a gép 14,3 m hosszú); a gödör közepe; a talaj szintje a gép alatt
 PPM:53,PIT:[430,590],EDGE:590,
 // a gép: képének léptéke; a perem, amelyen átbillen; dőlés (rad); a lánctalp alatti támaszpont helye a hosszán: [kibukkan, átbillen, földet ér]; előregurulás (képpont)
 MX:{K:.5/.7,R:596,A:-1.08,C:[1,.47,.35],ROLL:70,TIP:[1062,272],LAMP:[866,174,372],HUB:[628,272],CHIM:[[198,4],[270,52]],
  DOOR:[385,238,39,56]/* az ajtó nyílása: közép, féltengelyek */,LAD:675,SILL:398},
 // a feltörés pillanata, a földet érés, a gurulás vége a jelenet elejétől (mp)
 OUT:.6,LAND:1.8,STOP:3.3,
 // talajlapok: gyűrűk [sugár, darab], a folt és a gödör sugara, a sík lapulása, hova hullanak a lapok; repedések száma, hossza, szélessége; kövek
 GR:{RING:[[52,6],[104,10],[158,14],[206,17]],OUT:232,HOLE:168,SQ:.34,LANDR:[205,330],TILT:.9,MAIN:11,CR:[120,290],CW:11,STONES:46},
 // tűzijáték: [mp, x, y, sugár, szín]; a dörrenések a kottában ugyanakkor
 FIRE:[[3.4,430,-70,150,0],[3.9,700,-190,190,1],[4.4,300,-250,170,2],[4.9,560,-330,200,0],[5.4,860,-90,160,1]],
 FCOL:['#ffb04a','#ff7a5a','#ffdc9a'],CONF:['#e8b04a','#c8452c','#3f8f8a','#f0e2c0','#8a5aa8'],
 // a közönség oszlopai a háttérképen (bal és jobb tömb): x, y, szélesség, magasság, oszlopok
 MOB:[[0,392,368,222,8],[1040,392,377,222,8]],
 // második, közelebbi nézősor: [sprite, x, y, méret]
 NEAR:[['p3',70,790,1.75],['p8',250,815,1.8],['p11',420,800,1.7],['p13',590,825,1.8],['p5',770,800,1.75],['p9',930,820,1.8],['p12',1110,800,1.75],['p14',1290,815,1.8]],
 // a kiszállás (mp a jelenet elejétől): az ajtó képkockái, a létra leereszkedése; Max, majd Lina [elölről, háttal: törzs, felkar, alkar; megjelenik, lelép, földet ér, helye x, y, odaér, nála van a kristály]
 OPEN:[.1,1.05],LADT:[1,1.3],MS:.577,
 CREW:[['f1',['k1','wu','wf'],1.05,1.45,2.5,752,612,2.95,0],['f2',['k2','u2','wf'],2.25,2.6,3.6,812,604,4.1,1]],
 // díjátadó: reflektorok [mp, tető x, talp x, fél szélesség]; mikor van teljes fény; az oklevél közelről
 SPOT:[[.6,430,578,104],[1.4,985,838,104],[2.3,708,712,300]],MEDAL:[586,579,827,587,901,356],CRY:[901,378],CRW:[438,324,.42]/* a kristály a műhelyben: x, talpa, méret */,FULL:3,CERT:4.2,FLOOR:700,
 AT:{
  mx:['fg',0,0,1064,553,0,0], md0:['fg',0,555,141,165,306,154], md1:['fg',143,555,141,165,306,154], md2:['fg',286,555,141,165,306,154], md3:['fg',429,555,141,165,306,154],
  md4:['fg',572,555,141,165,306,154], md5:['fg',715,555,141,165,306,154], md6:['fg',858,555,141,165,306,154], md7:['fg',1001,555,141,165,306,154],
  ms0:['fg',0,722,67,41,825,527], ms1:['fg',69,722,39,25,869,539], ms2:['fg',110,722,42,28,770,575], ms3:['fg',154,722,69,43,816,593], ms4:['fg',225,722,38,28,861,578],
  p0:['fg',265,722,51,138,0,659], p1:['fg',318,722,71,163,58,634], p2:['fg',391,722,46,84,146,700], p3:['fg',439,722,81,157,231,640], p4:['fg',522,722,67,133,325,664],
  p5:['fg',591,722,71,137,431,650], p6:['fg',664,722,72,146,511,651], p7:['fg',738,722,71,136,604,639], p8:['fg',811,722,74,153,676,644], p9:['fg',887,722,68,144,787,653],
  p10:['fg',957,722,73,157,875,640], p11:['fg',1032,722,66,153,957,644], p12:['fg',1100,722,76,152,1042,645], p13:['fg',1178,722,78,153,1144,644],
  p14:['fg',1258,722,75,151,1236,646], p15:['fg',0,887,73,135,1319,662],
  wb:['fg',254,887,51,142,0,0], wu:['fg',307,887,15,28,-7,-3], wf:['fg',324,887,13,32,-6,-2],
  // Max és Lina (tools/film_duo.py): elölről, háttal, Lina felkarja, a kristály
  f1:['fd',0,0,154,288,0,0], f2:['fd',156,0,154,288,0,0], k1:['fd',312,0,102,284,0,0], k2:['fd',416,0,102,284,0,0], u2:['fd',520,0,15,28,-7,-3], cr:['fd',537,0,92,206,0,0]},
 CAM:{
  meadow:{B:M,P:[0,190,480,640,1, 1.2,330,480,760,0, 2.4,436,510,700,1],L:[0,520,440,1000,1, 2.4,520,470,980,1]},
  burst:{B:M,P:[0,436,520,640,1, .6,436,520,600,0, 1.05,520,370,1040,0, 1.8,610,330,1260,0, 2.9,735,310,1560,0, 4.8,692,400,860,1],L:[0,450,500,880,1, .6,446,500,840,0, 1.1,580,400,1230,0, 1.8,640,390,1330,0, 2.9,706,385,1400,0, 4.8,690,415,900,1]},
  cheer:{B:M,P:[0,672,392,400,1, .9,684,420,500,0, 1.6,700,446,540,0, 3.2,730,446,560,0, 4.4,745,235,1230,0, 6,745,205,1330,1],L:[0,672,392,620,1, .9,690,420,820,0, 1.6,706,440,920,0, 3.2,730,446,940,0, 4.4,706,380,1480,0, 6,706,370,1500,1]},
  award:{B:S,P:[0,572,505,700,1, 1.1,576,505,680,0, 1.7,842,500,680,0, 2.2,846,495,670,0, 2.75,884,440,500,0, 3.35,712,350,1420,0, 4.2,712,360,1370,1],L:[0,590,500,760,1, 1.2,610,500,760,0, 1.9,800,495,760,0, 2.7,860,440,640,0, 3.3,708,440,1410,0, 4.2,708,444,1380,1]}},
 LOOK:{core:[.26,.62,.5,.5,.6,0],wake:[.12,.4,.5,.52,.7,0],chase:[.2,.35,.5,.55,.8,0],climb:[.3,.6,.5,.5,.64,0],meadow:[.14,.42,.5,.5,.8,0],burst:[.1,.3,.5,.5,.86,0],cheer:[.08,.22,.5,.5,.9,0],award:[.08,.24,.5,.5,.9,0],page:[.14,.5,.5,.5,.7,0],shut:[.3,.6,.5,.52,.6,0]}
};
D.MID={IMG:['fd'],DIR:D.FIN.DIR,ID:D.FIN.ID.slice(0,3),SC:D.FIN.SC.slice(0,4),DUR:15,BAR:[0,0,0, 4.8,.07,.06, 10.2,.1,.09, 15,.1,.09],HAP:[11.4,16,11.68,12,12.6,[40,30,60],13.2,[60,40,60]],LOOK:D.FIN.LOOK,HD:D.FIN.HD};
if(typeof module!=='undefined')module.exports=D.FIN;
})(typeof window!=='undefined'?window:globalThis);
