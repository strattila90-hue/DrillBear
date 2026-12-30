# A felszíni telep új képe

A tulajdonos két mintaképe és a jóváhagyott látványterv alapján. A játékmenet, a mentés, a műszerfal és a feliratok nem változnak; minden lépés után képek és jóváhagyás.

1. **Udvar és távlat – kész (v8.28).** Homokos udvar, hátrafutó vágányok, konténerek, csarnokok, víztornyok, távoli gyársor. A hegyek és az erdő csak a bázison tűnik el. A kőzet a barna festmény.
2. **Épületek – kész (v8.28).** Új, tetős irányítóközpont, alkatrészraktár, személyzeti épület és energetikai központ, nappali rajzzal és éjjeli saját fénnyel; a koppintás és a mozgó részek megmaradtak.
3. **Daru, árnyékok, gép – KÉSZ.** Rácsos, kékes acél daru (3 m-rel alacsonyabb), vetett árnyékok, mattabb gép; a 10 páncélszint megkülönböztethető marad (`render/gantry.js`, `render/machskin.js`, `render/machbake.js`).
4. **Éjszaka, időjárás, mérés – KÉSZ.** A kinézet és a távlat a mintaképhez igazítva, éjjeli ablakfények, tócsák, hótakaró (`render/yardwx.js`, `tools/yard/ref.py`).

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

## A 4. lépés működése (éjszaka, időjárás, mintakép szerinti távlat)

- **Forrás:** a felszín képei a tulajdonos nappali mintaképéből készülnek (`tools/yard/ref_day.jpg`): homok, elülső sín, konténerek, kerítés, vasúti kocsi, a személyzeti és az energetikai épület homlokzata. Előállítás: `tools/yard/ref.py ground far props site` (a másik két épület a `site.py` rajza, a mintakép színeire hangolva).
- **Távlat:** az épületek 68–72 m-rel hátrébb állnak és nagyobbak (a képen ugyanakkorák), a talaj a képen 8,5 m magasan ér a falukhoz, a látóhatár 15,6 m-en van. A kamera a talajt lejjebb viszi (`SURF_SFY` 0,1), így a daru teteje is látszik telefonon.
- **Elülső csík** (`YARDDATA.STRIP`): a gép alatt keresztben futó sín, előtte homok kövekkel és perem. Az aszfaltút, a rajzolt sín és a négy lámpaoszlop az udvaron megszűnt.
- **Daru:** X-rácsos főtartó, sötétebb acél, kívül sárga létra. A felirat lekerült róla.
- **Gép:** sötétebb, szürkésbarna (`tools/machskin.py` `dusk()`), a gyári lánctalp kékes acél.
- **Éjszaka:** a képek éjszakai színe `NIGHT`, a távoli soroké `NIGHT_FAR`, a homok hátrafelé sötétbe vész (`DEEP`). Az udvaron a sötétítő réteg, a lámpák párája és a fénykúp gyengébb (`LIGHT`). Meleg ablakok a `site_light.webp`-ben.
- **Időjárás** (`render/yardwx.js`, `YWX`): esőben sötétebb homok és tócsák, lassú száradás (`HWX.damp`); hóban takaró a homokon és a tetőkön, hósapka a tárgyakon és a darun. Csak a lapok sütésekor fut, képkockánként nem kerül semmibe.
- Teszt: `tests/night827.js`.
