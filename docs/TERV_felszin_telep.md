# A felszíni telep új képe

A tulajdonos két mintaképe és a jóváhagyott látványterv alapján. A játékmenet, a mentés, a műszerfal és a feliratok nem változnak; minden lépés után képek és jóváhagyás.

1. **Udvar és távlat – kész (v8.25).** Homokos udvar, hátrafutó vágányok, konténerek, csarnokok, víztornyok, távoli gyársor. A hegyek és az erdő csak a bázison tűnik el. A kőzet a barna festmény.
2. **Épületek.** Új, tetős épületképek nappalra és éjszakára; a fejlesztési szintek és a koppintás változatlan (`js/gfxbase.js`, `js/gfxsite.js`, `js/complex.js`, `js/complex2.js`, `render/gfxyard.js`).
3. **Daru, árnyékok, gép.** Rácsos, kékes acél daru (3 m-rel alacsonyabb), vetett árnyékok, mattabb gép; a 10 páncélszint megkülönböztethető marad (`render/gantry.js`, `render/machskin.js`, `render/machbake.js`).
4. **Éjszaka, időjárás, mérés** (`render/surflight.js`, `js/hd2dweather.js`).

## Az 1. lépés működése
- A szem 17 m magasan, 70 m-re van a gépek síkjától: ami `y` méterrel hátrébb áll, `17·y/(70+y)` m magasan, `70/(70+y)` méretben látszik.
- Négy lap sül 2D vászonra (homok, vágány, gyársor, tárgyak), napszakonként 16, borultságonként 6 lépcsőben, képkockánként legfeljebb egy.
- A képek hiányában, dombnál és a bázistól távol a régi rét és erdő rajzolódik.
