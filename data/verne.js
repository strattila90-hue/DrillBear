/* DrillBear™ – Verne-beszámolók (v7.80): „Utazás a Föld középpontja felé” (1864) jelenetei a regénybeli mélységükön.
   Saját szöveg és saját fordítású idézetek a szabadon használható eredeti alapján – védett magyar kiadás szövege ide ne kerüljön.
   Minden kártya: jelenet vagy idézet + egy mondat a valóságról. Átváltás: 1 lieue = 4 km (a regény a Föld sugarát 1600 lieue-nek veszi).
   id: a mentésben (S.sty) ez a szám áll, ezért már kiadott azonosító nem változhat; az 1–24. a js/story.js régi beszámolóié. */
(function(W){
'use strict';
const e=(id,d,t,s)=>({id,d,k:'{i:book}',y:'1864',t,s});
W.VERNE=[
 e(25,900,'Verne: Az út kezdete a kráterben','„Szállj le a Sneffels kráterébe, merész utazó, és eljutsz a Föld középpontjába. Én megtettem.” Arne Saknussemm titkos üzenete indítja útnak Lidenbrock professzort, Axelt és Hansot. Kb. 900 m mélyen érik el a kürtő alját. A Snæfellsjökull valódi, jéggel fedett vulkán Izlandon.'),
 e(26,3300,'Verne: A hőmérő rejtélye','Axel számításai szerint itt 81 °C-nak kellene lennie, a hőmérő mégis csak 15 °C-ot mutat. A valóságban a kéreg kilométerenként átlag 25–30 °C-kal melegszik, ezért ilyen mélyen kb. 100 °C a jellemző.'),
 e(27,10000,'Verne: A Hans-patak','Elfogy a víz. Hans a gránitfalra tapasztja a fülét, patakot hall, és csákánnyal utat vág neki. A kitörő víz forró, de megmenti őket, és lefelé mutatja az utat. A Kola-fúrás is talált vizet a mély kőzetrepedésekben.'),
 e(28,64e3,'Verne: Öt és fél év a középpontig','64 km: a Föld sugarának századrésze. Axel kiszámolja, hogy ebben a tempóban öt és fél évig tartana az út. A tudósok szerint itt 1500 °C-nak kellene lennie, a regénybeli hőmérő 28 °C-ot mutat. A valóságban itt már több száz fok van.'),
 e(29,120e3,'Verne: Suttogás a kőben','Axel eltéved, és a lámpája is kialszik. A fal mentén mégis meghallja a professzor hangját. A hang 40 másodperc alatt ér oda és vissza, tehát kb. 7,2 km választja el őket. Az íves falak valóban messzire vezetik a hangot: ilyen a londoni Szent Pál-székesegyház suttogó galériája.'),
 e(30,140e3,'Verne: A Lidenbrock-tenger','Föld alatti óceán, óriásgombák és két ősi tengeri hüllő harca. „A tudomány tévedésekből áll, de ezeket jó elkövetni, mert lassan az igazsághoz vezetnek.” Ilyen tenger nincs, de a köpeny egyes ásványai valóban kötnek meg vizet a kristályukban.'),
 e(31,145e3,'Verne: Kijárat a Strombolin át','Egy robbantás után a tenger magával rántja a tutajt, majd egy kitörés Olaszországban, a Stromboli vulkánon löki ki őket. „Amíg a szíve ver, akaraterős ember nem eshet kétségbe.” A Stromboli valódi, és több mint ezer éve szinte folyamatosan működik.'),
 e(32,6370e3,'Verne: Ahová a könyv nem jutott el','Lidenbrock professzor sosem érte el a Föld középpontját: az utolsó feljegyzett mélysége kb. 140 km volt. Te már az utolsó kilométernél jársz.')
];
if(typeof module!=='undefined')module.exports=W.VERNE;
})(typeof window!=='undefined'?window:globalThis);
