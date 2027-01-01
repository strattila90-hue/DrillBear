/* data/depotyard.js – a Depó élete (v8.14): a páncél köre, koksz, karbantartók, vasúti jelző, nagyítás, hangok. SI: m, s, kg, N, °C.
   Használja: core/game/depotline.js (DLIN), depotcrew.js (DCRW), depotzoom.js (DZMC), depotsound.js (DSNC). Terv: docs/TERV_depo_elet.md
   A jelenet tere a data/depot2.js-é: x jobbra, Y lefelé, a rakodó járófelülete Y = 0. Csak látvány: készlethez, pénzhez, mentéshez nem nyúl. */
(function(W){
'use strict';
const F=Object.freeze;
W.DYDATA=F({
 PLATES:14,            // ennyi lemez van összesen a körben (állvány, kocsi, kohó, formák, sor, rakat): sosem több, sosem kevesebb
 // ---- a lemezsor az előtérben: aljárat -> kalapács -> hűtőkapu -> emelő (balra halad) ----
 LINE:F({
  BEAT:14.8,           // egy lemez ennyi idő alatt lép tovább (egy targonca félköre, DYRD.HALF)
  X:F([-3.9,-8.3,-11.4,-14]),
  T_WORK:4.5,T_MOVE:3.5,// az ütem eleje: munka az állomásokon; utána áttolás a következőre
  BLOWS:3,T_BLOW:1.5,T_FALL:.16,H_RAM:1.25,// kalapács: ütések, egy ütés ideje, esés ideje, emelési magasság
  SQUASH:.76,          // egy ütés után ennyiszeresére lapul (a térfogat állandó, tehát a hossza ennyiszer nő)
  SINK:1.2,            // ennyi idő alatt süllyed el az öntecs a formából az aljáratba
  HOOK:8.4,LIFT:9.4,TOP:13,SET:14.6,// emelő: akasztás, emelés kezdete, fent, letéve (az ütemen belül, s)
  T_HOT:1050,T_COLD:60,TAU_AIR:38,TAU_WET:2.1 // °C; hűlés levegőn és a vízpermetben (időállandó, s)
 }),
 // ---- a kohó köre: beöntés, olvasztás, mintavétel, csapolás és öntés (a csapolás utáni rész számai: data/depot2.js SCENE.T_TAP…) ----
 FURN:F({CYC:59.2,CHARGE:4,T_CHARGE:4.5,SAMPLE:F([25,33]),TAP0:35.2,IDLE:.42}),
 // ---- koksz: a targoncák hordják, a kohó egy körben négy kosárral éget el ----
 COKE:F({MAX:6,START:4,BURN:4}),
 // ---- karbantartók a gépen ----
 CREW:F({
  // cserélhető lemezek a gép oldalán: bal szél, tető, szélesség, magasság; A és B sorrendben haladnak
  SLOT:F([F([-7.42,-4.04,0.65,0.88]),F([-6.77,-4.04,0.65,0.88]),F([-6.95,-2.66,0.65,0.66]),F([-6.3,-2.66,0.65,0.66]),F([-5.65,-2.66,0.65,0.66]),F([-5,-2.66,0.65,0.66]),F([-4.35,-2.66,0.65,0.66]),F([-3.7,-2.66,0.65,0.66]),F([-3.05,-2.66,0.65,0.66]),F([-2.4,-2.66,0.65,0.66]),F([-9.85,-2.66,0.65,0.66]),F([-10.5,-2.66,0.65,0.66]),F([-11.15,-2.66,0.65,0.66]),F([-11.8,-2.66,0.65,0.66])]),
  MIN:9,               // ennyi lemez kopik el mindig; a sérült gépen mind
  Y:.42,Y2:.98,        // az állvány és a kocsik sora a rakodón
  REACH:1.16,          // a járópadló ennyivel van a lemez közepe alatt
  T_CUT:5.6,T_LOWER:1.9,T_FIT:1.7,T_WELD:5.4,T_GRIND:1.8,T_CLIMB:1.8,T_OIL:3.4,T_REST:45,// szünet után újra átnézik, megolajozzák a futóművet
  OIL:F([-10.9,-6.2,-3.4]),// itt olajozzák meg a lánctalpat a végén
  V_WALK:1.35,V_CART:1.2,V_STAGE:.9,V_PLAT:.7,
  CART:2.2,CART_X:-1.35,SACK:-2.15, // az ócskavas-kocsi és a lemezhordó helye az állványhoz képest
  HATCH:-5.2,TIP_X:-3.95,T_TIP:3.4,T_LOAD:1.6,
  STACK:-12.9,SACK_X:-11.35,PER:7,// a kész lemezek rakata; egy oszlopban ennyi
  SEAT:F([-9.5,-7.9]),CHESS:-8.7,Y3:1.16,PARK:-3.6 // a pihenő helye, az állvány helye munka nélkül
 }),
 // ---- a többi ember és tárgy helye ----
 POST:F({
  HOIST:F([-14.9,1]),HOOK_X:-14,HOOK_Y:-.68,  // emelő talpa; a gém vége (x, Y)
  CHUTE:-.35,FUNNEL:15.95,HEAP:17.4,LOADER:17.45,
  SMELT:F([-3.25,9.3]),CRANE:F([8.1,9.3]),PUSH:-1.75,HAMMER:-6.35,HOISTER:-13.35,
  SIGNAL:28.35,SIGNALMAN:26.75,WASH:F([-12.03,4.2]),CAT:F([-6.2,13.24])
 }),
 SIGNAL:F({T_PULL:.7,T_ARM:.8,UP:.79}),        // a jelzőőr előbb húz, a kar utána emelkedik (rad)
 BIRDS:F({N:5,T_BACK:26,V:3.4,AT:F([-.92,-7.17,-.62,-7.25,1.35,-6.06,2.2,-5.9,2.7,-5.68])}),// galambok az átadófej tetején és a siló korlátjának hátsó ívén (x a siló tengelyétől, y; páronként); induláskor felszállnak, ennyi idő múlva visszatérnek
 // ---- nagyítás ----
 ZOOM:F({MAX:2,WHEEL:.0016,WHEEL_MAX:240,T_SNAP:.32,T_SHARP:.2,PAD:.08,DBL_MS:290,DBL_PX:34,HINT:3}),
 // ---- a figura részei az assets/depot2/man.webp lapon (tools/depot2/man.py írja ki): x, szélesség, magasság, csukló (x, y), a másik csukló (x, y) ----
 MAN:F({H:110,PPM:127,Y:F({torso:0,arm:0,fore:0,thigh:0,shin:0,legs:0,head:0,mask:0}),
  torso:F([0,60,94,27,78,27,14]),arm:F([62,33,54,19.2,15,11.2,45]),fore:F([97,27,57,10.8,7,13.2,38]),thigh:F([126,34,75,17.2,12,17.8,64]),shin:F([162,41,50,14.8,8,14.2,43.2]),
  legs:F([205,77,108,35,8,35,106]),head:F([284,56,53,28,46.8,28,0]),mask:F([342,56,55,28,46.8,28,0])}),
 // szerszámok az assets/depot2/tools.webp lapon: y, szélesség, magasság, a fogás helye (x, y), képpont/m
 TOOL:F({grind:F([0,99,48,33,24,110]),torch:F([50,72,33,17,11,110]),shovel:F([85,192,33,66,17,110]),rod:F([120,225,22,41,11,90]),pole:F([144,176,27,32,9,90]),lever:F([173,22,110,11,104,110]),oil:F([285,68,42,26,30,130])}),
 // ---- a képek helye a talppontjukhoz mérve (m): bal szél, tető, szélesség, magasság (a tools/depot2/life.py view() hívásaiból) ----
 PIC:F({hammer:F([-1.9,-6.1,3.8,6.5]),ram:F([-.7,-2.5,1.4,3]),pit:F([-2.1,-1.7,4.2,2.2]),spray:F([-1.5,-4,3.1,4.5]),mast:F([-.7,-7.05,1.4,7.35]),
  arm:F([-1.8,-.4,2.2,.8]),stage:F([-1.45,-4,2.9,4.3]),plat:F([-1.45,-.35,2.9,.7]),hoist:F([-.7,-4.4,2.1,4.7]),heap:F([-2.3,-2.9,6.6,3.2]),
  chute:F([-1.25,-1.5,2.5,1.9]),funnel:F([-1,-2.6,2.2,2.8]),hatch:F([-1.1,-.55,2.2,.9]),lid:F([-1.1,-.55,2.2,.9]),scart:F([-.85,-1.35,2.2,1.6]),
  sack:F([-.6,-1.6,1.2,1.75]),plf:F([-.85,-.35,1.7,.6]),chess:F([-.45,-1,.9,1.25]),seat:F([-.35,-.65,.7,.85]),lunch:F([-.1,-.36,.42,.41]),
  wash:F([0,-.15,3.6,1.3]),cat:F([-.36,-.36,.76,.48]),bask0:F([-.75,-1.05,1.5,1.3]),bask1:F([-.75,-1.05,1.5,1.3]),
  bird0:F([-.3,-.5,.6,.6]),bird1:F([-.3,-.5,.6,.6]),bird2:F([-.3,-.5,.6,.6]),hook:F([-.2,-.5,.4,.98])}),
 // a képek helye az assets/depot2/life.webp lapon: x, y, szélesség, magasság (a tools/depot2/life_pack.py írja)
 SHEET:F({arm:F([200,1576,198,72]),bask0:F([638,1297,135,117]),bask1:F([775,1297,135,117]),bil:F([400,1576,108,72]),bird0:F([369,1470,90,90]),bird1:F([461,1470,90,90]),bird2:F([553,1470,90,90]),cat:F([510,1576,114,72]),chess:F([537,1297,99,138]),chute:F([0,1297,225,171]),funnel:F([464,1071,176,224]),hammer:F([128,0,342,585]),hatch:F([873,1470,198,81]),heap:F([0,1071,462,224]),hoist:F([874,0,189,423]),hook:F([912,1297,44,108]),lid:F([0,1576,198,81]),lunch:F([1044,1576,46,45]),man:F([472,0,400,440]),mast:F([0,0,126,662]),pit:F([642,1071,378,198]),plat:F([626,1576,261,63]),plf:F([889,1576,153,54]),plo:F([759,1470,112,86]),plu:F([645,1470,112,86]),ram:F([771,664,126,270]),sack:F([227,1297,108,158]),scart:F([337,1297,198,144]),seat:F([290,1470,77,94]),spray:F([0,664,279,405]),stage:F([281,664,261,387]),tools:F([544,664,225,329]),wash:F([0,1470,288,104])}),
 // ---- hangok (audio/depotyard.js): hangerő, elsőbbség (nagyobb: fontosabb), hallótávolság (m) ----
 SOUND:F({PREP_MS:3/* a hangminták előkészítése képkockánként legfeljebb ennyi ms */,VOICES:8,MASTER:.8,PAN:.75,ZOOM:.9,FALL:.55,T_LOOP:.06,T_FREE:4,// egyszerre szóló hangok; közös szint; oldalra húzás; nagyításkor közelebb; távolság; a folyamatos hangok frissítése és felszabadítása (s)
  // [hangerő, elsőbbség]
  G:F({rec:F([1,9]),hydr:F([.11,9]),rig:F([.5,8]),rock:F([.6,8]),belt:F([.13,4]),train:F([.14,8]),truck:F([.06,2]),furn:F([.42,3]),water:F([.045,3]),grind:F([.1,5]),weld:F([.1,4]),grain:F([.6,8]),dump:F([.5,8]),
   brake:F([.24,7]),whistle:F([.4,9]),chuff:F([.34,6]),couple:F([.34,7]),clank:F([.26,5]),steam:F([.2,5]),charge:F([.4,5]),tap:F([.34,5]),pour:F([.3,5]),hammer:F([.6,7]),winch:F([.17,4]),coke:F([.2,3]),shovel:F([.13,2]),
   wrench:F([.13,3]),set:F([.28,4]),bell:F([.09,2]),arm:F([.24,6]),relief:F([.28,8]),lock:F([.42,9]),gate:F([.36,8]),door:F([.32,8]),birds:F([.16,2])})
 })
});
})(typeof window!=='undefined'?window:globalThis);
