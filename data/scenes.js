/* DrillBear™ – a játékbeli átvezetők adatai (v7.85). Terv: docs/TERV_atvezetok.md. Méretek képpontban a jelenet saját rajzterében.
   AT: a rajzkészlet lapjai (assets/story/ep, tools/ep_crew.py): [lap, x, y, szél, mag]; PT: a festett kellékek és a gyerekek (tools/ep_paint.py); CAM: kamera [idő, x, y, látott magasság (álló) ill. szélesség (fekvő), mód]. */
(function(W){
'use strict';
W.SCENES={
 DIR:'assets/story/ep/',IMG:['ep','kt','fc','cb','pg','cv','mg','sn','gv','gk'],EXT:'.webp',
 AT:{fig:['ep',0,0,240,330],max:['ep',242,0,226,250],l0:['ep',470,0,226,250],l1:['ep',0,332,226,250],l2:['ep',228,332,226,250],lst:['ep',456,332,100,190],lb:['ep',558,332,44,26,104,34],maxb:['ep',604,332,42,22,106,40],maxs:['ep',648,332,24,16,122,68],lstb:['ep',674,332,25,15,21,32],ls:['ep',701,332,24,14,120,70]},
 PT:{gs:['kt',0,0,380,380],da:['kt',382,0,340,340],po:['kt',724,0,105,274],ey:['kt',0,382,352,272],n0:['kt',354,382,114,271],n1:['kt',470,382,125,266],n2:['kt',597,382,112,263],d0:['kt',711,382,141,249],d1:['kt',0,656,194,245],cr:['kt',196,656,92,206],ca:['kt',290,656,236,158],wn:['kt',528,656,104,152],bo:['kt',634,656,136,134],cc:['kt',772,656,199,122],ra:['kt',0,903,360,112],ar:['kt',362,903,268,64],d0b:['fc',0,0,34,21,82,53],pob:['fc',36,0,34,21,37,42],n1b:['fc',72,0,33,19,28,25],n2b:['fc',107,0,31,19,16,24],pos:['fc',140,0,18,18,54,57],n0b:['fc',160,0,33,18,32,53],n1s:['fc',0,23,14,18,30,41],n2s:['fc',16,23,16,18,14,40],d1b:['fc',34,23,35,17,86,54],d0s:['fc',71,23,20,16,80,64],d1s:['fc',93,23,20,16,87,65]},
 CAB:{WIN:[415,255,163],SEAT:[236,601],Z:1.3,Y:772,SCR:[318,831,196,166],LAMP:[[41,934],[261,934],[570,934],[791,934],[46,150],[789,150]]},// a festett fülkén (832 x 1248): ablak x, y, sugár; ülések közepe; alakok nagyítása és alja (a pult pereme); képernyő; lámpák
 JOINT:313,// a gép képén (d7) a csukló magassága
 CAM:{cab:{P:[0,416,612,1240,1, 16,418,600,1150,0],L:[0,416,470,832,1, 16,418,570,790,0]},
  pit:{P:[0,416,625,1230,1, 6,432,800,820,0],L:[0,416,816,832,1, 6,430,858,740,0]},
  cave:{P:[0,416,625,1230,1, 6,416,770,900,0],L:[0,416,760,832,1, 6,416,800,740,0]},
  hang:{P:[0,600,240,560,1, 13,612,264,500,0],L:[0,391,300,782,1, 13,420,326,720,0]},
  bend:{P:[0,366,640,1190,1, 8,326,690,1040,0],L:[0,416,640,832,1, 8,400,690,780,0]},
  scope:{P:[0,414,405,830,1, 16,414,378,760,0],L:[0,414,350,832,1, 16,414,342,700,0]},
  meet:{B:[0,-200,2471,1590],P:[0,384,1150,560,1, 2.2,400,1120,640,0, 7.2,1700,690,1380,0, 14,1905,690,1560,0],L:[0,560,1080,1000,1, 2.2,620,1030,1120,0, 7.2,1240,660,2050,0, 14,1400,600,2250,0]},
  gift:{P:[0,400,440,860,1, 16,404,440,780,0],L:[0,391,440,782,1, 16,396,440,720,0]}}
};
// ---- ütemterv: id; at: mélység (m), null: a középpont eseménye indítja; st: csak ebben a mozgásban indul; IMG: a jelenet saját lapjai; NX: vágás nélkül ezután jön;
//      SH: beállítások [rajz, kezdet]; CP: feliratok [kezdet, vég, ki beszél (1 Max, 2 Lina), szöveg]; idők mp-ben ----
const D=W.SCENES,CORE=['kt','gv','gk'];
D.NEAR=.9;D.CALM_S=1.2;D.OLD_M=30;D.WAIT_MS=7000;D.OUT_S=.5;D.BAR=[0,.05,.075,1e9,.05,.075];// a jelenet a határ 90%-ánál feljebb nem indul; ennyi nyugodt mp kell előtte; ennél mélyebb rekordú, jelenet nélküli mentés régi; képbetöltés korlátja; elsötétülés; fekete sávok (álló, fekvő)
D.NAME={hu:['Max','Lina'],uk:['Макс','Ліна'],ru:['Макс','Лина'],ar:['ماكس','لينا'],zh:['马克斯','莉娜'],ja:['マックス','リナ'],hi:['मैक्स','लीना']};// a többi nyelven a magyar
D.LIST=[
 {id:'go',n:'Indulás',at:0,st:'D',DUR:12,IMG:['ep','kt','fc','cb','sn'],SH:[['go',0]],CP:[[.8,3.2,2,'Páncélzat zárva. Készen állunk.'],[3.8,6.7,1,'Ez az utolsó napfelkelte egy darabig.'],[8.5,11.7,2,'A rádió elhallgatott. Innentől ketten vagyunk.']]},
 {id:'pit',n:'A homokozó',at:400,DUR:12,IMG:['ep','kt','fc','pg','cv'],SH:[['pit',0],['cave',8.2]],CP:[[.8,3.6,1,'Gyerekként a homokozóban kezdtük.'],[4.2,7.9,2,'Ehhez nem lapát kell. Hanem egy gép.'],[8.8,11.5,1,'Akkor majd építek egyet.']]},
 {id:'hang',n:'Az árnyék',at:35e3,DUR:13,IMG:['ep','fc'],SH:[['hang',0]],CP:[[.8,4.4,1,'A befektetőnk a nevét sem árulta el.'],[4.9,8.6,2,'Mert sejti, mi vár ránk 5150 km mélyen.'],[9.1,12.5,1,'Ha találunk valamit, az mindenkié lesz.']]},
 {id:'bend',n:'Átépítés',at:1200e3,DUR:16,IMG:['ep','kt','fc','cb','sn','mg'],SH:[['bend',0],['forge',8]],CP:[[.6,3.6,2,'Magma előttünk! A páncél nem bírja tovább!'],[4,7.4,1,'Csukló balra! Kikerüljük!'],[8.4,11.9,1,'Körülöttünk minden kohó. Menet közben átépítjük.'],[12.3,15.6,2,'A gépünk együtt fejlődik a mélységgel.']]},
 {id:'scope',n:'A jel',at:4850e3,DUR:16,IMG:['kt','sn','gv','gk'],SH:[['scope',0]],CP:[[.8,4.6,2,'Ez nem földrengés. Tíz másodpercenként ismétlődik.'],[5,7.6,1,'Miért mutat a szonár egy falat?'],[8,10.6,2,'Ez nem fal, Max. Mozog.'],[11.2,15.2,1,"Gro'Mor… Hát mégsem csak legenda."]]},
 {id:'meet',n:'A találkozás',at:5150e3,NX:'gift',DUR:14,IMG:CORE,SH:[['meet',0]],CP:[[.8,4,2,'Várj! Ne mozdulj! Nézd, hogy lélegzik…'],[4.6,8.4,2,'Körbeöleli a magot. Mintha a bolygó szíve volna.'],[9,12.6,1,'Csak porszemek vagyunk neki.']]},
 {id:'gift',n:'Az ajándék',at:5150e3,DUR:16,IMG:CORE,SH:[['gift',0]],CP:[[.8,4.2,2,'Ilyen hővezetőt még senki sem látott.'],[4.6,8,1,'Nem egyetlen cégé lesz. Mindenkié.'],[8.5,11.3,2,'A járat beomlik mögöttünk!'],[11.8,15.2,1,'Akkor előre. Át a Föld szívén.']]},
 {id:'zero',n:'A Föld szíve',at:null,DUR:12,IMG:['ep','kt','fc','cb'],SH:[['zero',0]],CP:[[1,4.4,2,'Nulla gravitáció. Ez a Föld közepe.'],[5.2,8.8,1,'Innen minden irány felfelé vezet.']]}];
})(typeof window!=='undefined'?window:globalThis);
