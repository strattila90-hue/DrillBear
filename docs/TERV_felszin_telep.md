# A felszíni telep új képe

A tulajdonos két mintaképe és a jóváhagyott látványterv alapján. A játékmenet, a mentés, a műszerfal és a feliratok nem változnak; minden lépés után képek és jóváhagyás.

1. **Udvar és távlat – kész (v8.25).** Homokos udvar, hátrafutó vágányok, konténerek, csarnokok, víztornyok, távoli gyársor. A hegyek és az erdő csak a bázison tűnik el. A kőzet a barna festmény.
2. **Épületek – kész (v8.25).** Új, tetős irányítóközpont, alkatrészraktár, személyzeti épület és energetikai központ, nappali rajzzal és éjjeli saját fénnyel; a koppintás és a mozgó részek megmaradtak.
3. **Daru, árnyékok, gép – KÉSZ.** Rácsos, kékes acél daru (3 m-rel alacsonyabb), vetett árnyékok, mattabb gép; a 10 páncélszint megkülönböztethető marad (`render/gantry.js`, `render/machskin.js`, `render/machbake.js`).
4. **Éjszaka, időjárás, mérés** (`render/surflight.js`, `js/hd2dweather.js`).

## Az 1. lépés működése
- A szem 17 m magasan, 70 m-re van a gépek síkjától: ami `y` méterrel hátrébb áll, `17·y/(70+y)` m magasan, `70/(70+y)` méretben látszik.
- Négy lap sül 2D vászonra (homok, vágány, gyársor, tárgyak), napszakonként 16, borultságonként 6 lépcsőben, képkockánként legfeljebb egy.
- A képek hiányában, dombnál és a bázistól távol a régi rét és erdő rajzolódik.

## A 2. lépés működése
- Számok, kivágások, feliratok `data/sitebld.js` (`SITEBD`), képletek `core/gfx/sitebld.js` (`SBLC`), rajz `render/sitebld.js` (`SITEB`).
- Egy épület rétegei: homlokzat, tető, bal és jobb oldalfal, tetőtárgyak. A tető nyírása és az oldalfal nyújtása a pontos távlatot adja, rétegenként egyetlen másolással.
- Épületenként egy lap sül (napszak, borultság, világítás, nyelv), képkockánként legfeljebb egy. A táblák a képen üresek, a szöveget a játék írja rá.
- A mozgó részek a régi rajzok (`CX.dyn`, `CX2.dyn`), az új helyen és méretben. A rajz az `SYARD.draw`-ból indul, az udvar tárgyaival mélység szerint keverve.
- Amíg a képek nincsenek kész, és a bázistól távol a régi épületek látszanak.
- Képek: `tools/yard/site.py cc wh st en small` (Blender, `NIGHT`, `VIEWS`, `SPP`), majd `tools/yard/site.py pack`; a kiírt sorok a `data/sitebld.js`-be kerülnek.
- Teszt: `tests/site825.js`.

## A 3. lépés működése
- A LIFT betonlapja, két feljárója, a műhely és a csarnok teteje, oldalfala: síkonként egy kép, egyetlen egyenes vonalú átalakítással (`SBLC.plane`), ezért a távlat a kamera bármely helyén pontos, és a síkok élei összeérnek.
- A négy új épület oldalfala a hátrafelé emelkedő tetőig ér (`flank()` a `tools/yard/site.py`-ban).
- Rácsos, karcsúbb daru; a tervezett 3 m-es süllyesztés nem fér el (a felállított gép emelőfüle 17,2 m-en van, fölötte horog és kötél kell), ezért a teteje csak 0,7 m-rel került lejjebb; a futómacska és a horog egyszer sül.
- Vetett árnyékok egyetlen napirányból (1 m magasság 0,85 m balra, 0,75 m hátra), előre kiszámolva, éjjel és borult időben eltűnnek, illetve halványulnak.
- Matt gép: csak a képek változtak, futás közbeni költsége nincs.
