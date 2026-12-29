/* data/catalog.js – statikus játék-katalógus (CLAUDE.md 2.1 data/): üzemanyagok, gépek, páncélok, tartályok, rakterek,
   fúrófejek, rétegek és leletek. Az index.html-ből kiemelve, értékre változatlanul. Egységek a sorok előtti megjegyzésekben;
   a fizikai mag (core/physics/drill.js) a data/units.js váltószámaival számol SI-ben. Klasszikus szkript: a const-ok globálisak. */
'use strict';
// üzemanyag: e = fűtőérték MJ/kg, p = Ft/kg
const F={coal:{n:'Szén',e:24,p:40},diesel:{n:'Gázolaj',e:43,p:450},uran:{n:'Dúsított urán',e:3.9e6,p:1.2e6}};
// meghajtás: név, mechanikus teljesítmény MW, hatásfok, üzemanyag, tömeg t, ár
const D=[['Rozsdás gőzkazán (rozsdatemető)',.2,.05,'coal',22,0],['Foltozott gőzgép',.28,.07,'coal',24,1.2e5],['Gőzgép',.4,.1,'coal',25,5e5],['Nagy gőzgép',1.5,.15,'coal',35,2e6],['Dízel-hidraulika',6,.38,'diesel',60,1.2e7],['Gázturbina',25,.4,'diesel',120,1.5e8],['Nukleáris Mk1 (kompakt PWR)',150,.3,'uran',400,2e9],['Nukleáris Mk2 (gyorsneutronos)',1000,.35,'uran',900,3e10],['Nukleáris Mk3 (a fizika határán)',6000,.4,'uran',2000,2.5e11],['Ősmag-hajtómű (idegen acél)',3e4,.5,'uran',2500,3e12]];
// páncél: név, hőtűrés °C, nyomástűrés GPa, tömeg t, ár
const H=[['Rozsdás bádogpáncél (rozsdatemető)',80,.015,4,0],['Foltozott acéllemez',105,.025,4.5,6e4],['Szegecselt gőzkori acél',130,.038,5,2.5e5],['Acélpáncél',150,.05,5,6e5],['Titánötvözet',400,.4,10,1.2e6],['Volfrám-karbid kerámia',900,3,25,2e7],['Szintetikus gyémánt',2000,40,60,4e8],['Nanogyémánt kompozit',4000,150,120,8e9],['Hipotetikus szuperkeményanyag',6000,420,300,1.5e11],['Ősi idegen acél (a Föld magjából)',9000,1000,250,2e12]];
const T=[['Lyukas rozsdás hordó (rozsdatemető)',300,0],['Foltozott olajoshordó',500,2e4],['Acéltartály',800,1e5],['Nagy tartály',3000,5e5],['Tankkonténer',12000,2.5e6],['Ipari tartály',6e4,2e7],['Mélytartály',2.5e5,3e8],['Szuper tartály',1e6,5e9],['Maxi tartály',4e6,5e10],['Idegen acél nyomástartály',1.6e7,8e11]];
const C=[['Rozsdás talicska (rozsdatemető)',600,0],['Foltozott csille',1200,4e4],['Vödrös kocsi',2000,2.5e5],['Bányakocsi',8000,1.2e6],['Vonatszerelvény',3e4,6e6],['Konténersor',1.2e5,8e7],['Ércszállító modul',5e5,1.2e9],['Mélységi vontató',2e6,2e10],['Mamut raktár',1e7,2e11],['Idegen acél tömörítő raktár',5e7,3e12]];
const HD=[['Csorba rozsdás fogas fúrófej (rozsdatemető)',60,0],['Foltozott, ráhegesztett fogas fúrófej',85,5e4],['Edzett gőzkori fogas fúrófej',100,3e5],['Acélfogas fúrófej',120,1e6],['Volfrám-karbid fúrófej',300,4e6],['PDC gyémántlapkás fúrófej',500,2e7],['Gyémántimpregnált fúrófej',900,2.5e8],['Kerámia–gyémánt hibrid fúrófej',2000,5e9],['Hipotetikus szuperkemény fúrófej',5000,1.5e11],['Ősi idegen acél fúrófej',12000,3e12]];
// fúrási sebesség-szorzó a fúrófej szintje szerint (a 4–9. szint a régi 1+0,35·i lépcső), és a páncéljavítás szorzója
const HSP=[.55,.7,.85,1,1.35,1.7,2.05,2.4,2.75,3.3];
// réteg: név, tól m, ig m, keménység MJ/m³, szín, [ásvány, kg/m, Ft/kg]
/* v7.09: a 0 kg/m-es ásványok (a sor végén) csak ásványzsebből jönnek (data/ores.js, core/terrain/pockets.js) – a folyamatos fúrási hozamban és az érctelérekben nem szerepelnek */
const LY=[['Talaj (humusz, kavics)',0,3,10,'#7f4e1f',[['Kavics',200,15],['Humusz',100,5]]],
['Üledék (homok, agyag)',3,400,40,'#be964e',[['Homok',500,8],['Agyag',300,20],['Kőszén',80,45],['Borostyán',.02,4e5],['Limonit',0,70],['Bauxit (gibbsit)',0,150]]],
['Üledékes kőzet (mészkő, homokkő)',400,4e3,90,'#a9a98b',[['Mészkő',400,12],['Kősó',100,60],['Vasérc',60,55],['Rézérc',.8,3500],['Kalcit',0,800],['Gipsz',0,300],['Pirit',0,1500],['Galenit',0,2500]]],
['Gránit és gneisz (felső kéreg)',4e3,2e4,150,'#c46767',[['Gránitzúzalék',300,25],['Ezüst',.03,3e5],['Arany',.002,3e7],['Ón',.5,9e3],['Wolfram',.1,2e4],['Uránérc',.05,14e3],['Kvarc',0,2000],['Kalkopirit',0,4000],['Fluorit',0,6000],['Kianit',0,9000],['Korund (rubin)',0,2e5]]],
['Bazalt és gabbró (alsó kéreg)',2e4,35e3,250,'#485165',[['Titánérc',5,3e3],['Nikkel',3,6e3],['Kobalt',1,18e3],['Platina',.003,28e6],['Termésréz',0,4500],['Ametiszt',0,25000]]],
['Felső köpeny (peridotit)',35e3,410e3,400,'#398231',[['Olivin (peridot)',100,500],['Krómit',10,2500],['Gyémánt',.003,4e7],['Platinacsoport-fémek',.01,3e7]]],
['Átmeneti zóna (ringwoodit)',410e3,660e3,600,'#1f8da5',[['Ringwoodit',200,1500],['Wadsleyit',150,1200],['Gránát',20,8e3]]],
['Alsó köpeny (bridgmanit)',660e3,2700e3,800,'#c34c15',[['Bridgmanit',300,4e3],['Ferroperiklász',100,3e3],['Davemaoit',2,1.5e5]]],
['D″ réteg (köpeny–mag határ)',2700e3,2890e3,900,'#d42a13',[['Poszt-perovszkit',200,9e3],['Ősi bazaltmaradék',1,4e5]]],
['Külső mag (folyékony vas-nikkel)',2890e3,5150e3,500,'#ff9410',[['Vas–nikkel ötvözet',800,2e3],['Kén',100,800],['Ozmium',.02,8e6]]],
['Belső mag (szilárd vas-nikkel)',5150e3,6371e3,1500,'#ffde80',[['Szilárd vas–nikkel',1500,3500],['Irídium',.3,1.2e6]]]];
// leletek: név, tól m, ig m, esély/m, kg, érték Ft, leírás
// v7.90: elírt lelet-név a régi mentésekben (régi: új); betöltéskor a fdFix írja át
const FDOLD={'K–Pg iridiumréteg':'K–Pg irídiumréteg'};
const fdFix=o=>{for(const m of[o.fin,o.disc,o.dpf,o.far&&o.far.w&&o.far.w.dpf])if(m&&typeof m==='object'&&!Array.isArray(m))for(const k in FDOLD)if(Object.prototype.hasOwnProperty.call(m,k)){const n=FDOLD[k],a=+m[k]||0;m[n]=m===o.disc?1:(+m[n]||0)+a;delete m[k]}};
const FD=[['Antropocén jelzőréteg',0,1,.1,.2,3e3,'Plutónium-239 és mikroműanyag: az atomkísérletek (1945-től) nyoma.'],
['Római ezüstdénár',0,3,.05,.01,8e3,'Kb. i. sz. 2. század.'],['Őskori cserépedény',1,3,.03,2,4.5e4,'Újkőkori település maradványa.'],
['Mamutagyar',5,60,.004,40,5e5,'Pleisztocén, kb. 30 ezer éves.'],['Miocén kagylófosszília',40,300,.02,.5,9e3,'Egykori tengerfenék, ~15 millió éves.'],
['K–Pg irídiumréteg',140,170,.06,.2,8e5,'66 millió éve: a Chicxulub-becsapódás és a dinoszauruszok vége.'],
['Dinoszaurusz-csont',200,1500,.003,300,4e6,'Kréta kori ragadozó csontja.'],['Trilobita',1500,3000,.01,.3,2e5,'Kambrium, ~500 millió év.'],
['Permi kihalási réteg',2500,3500,.01,1,8e5,'252 millió éve: minden élet 90%-a eltűnt.'],['Sztromatolit',6e3,12e3,.005,25,3e6,'3,4 milliárd éves élet nyoma.'],
['Meteorit-vas',5e3,15e3,.003,80,5e6,'Földön kívüli vas-nikkel.'],['4,4 milliárd éves cirkon',15e3,3e4,.002,.001,2e8,'A Föld legősibb ismert anyaga.'],
['Kimberlit-gyémánt',150e3,200e3,2e-4,.1,5e6,'Köpenyből felhozott gyémánt.'],['Vizes ringwoodit',410e3,660e3,2e-5,.5,5e7,'Óceánnyi vizet rejthet a köpeny.'],
['Theia-maradvány',2700e3,2890e3,4e-5,50,9e8,'Az elmélet szerint a Holdat létrehozó ütközés bolygójának anyaga.'],['Ősi hélium-3 zseb',3e6,5e6,1e-5,.01,4e9,'Primordiális gáz a Föld születéséből.']];
