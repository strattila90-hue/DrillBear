# itch.io: mit hova írj be

Két oldal kell, mert az itch.io leírása szerint a böngészőben játszható (HTML) oldal csak adományt fogadhat, kötelező árat nem ([forrás](https://itch.io/docs/creators/html5)). A két oldal egymásra mutat. Amíg nem szólsz, mindkettő maradjon **Draft** (piszkozat).

| Mező | Fizetős oldal | Ingyenes próba |
|---|---|---|
| Title | DrillBear™ | DrillBear™ Demo |
| Project URL vége | `drillbear` | `drillbear-demo` |
| Classification | Games | Games |
| Kind of project | **Downloadable** | **HTML** |
| Release status | Released | Demo, ha választható, különben Released |
| Pricing | Paid, **6 USD** minimum | No payments |
| Uploads | `DrillBear-android-8.52.apk` („Android” bejelölve) és `DrillBear-windows-8.52.zip` („Windows” bejelölve) | `DrillBear-demo-web-8.52.zip`, „played in the browser” bejelölve |
| Embed options | – | 1100 × 700, Mobile friendly, Fullscreen button |
| Description | `leiras-teljes.html` (angol fent, magyar alatta) | `leiras-demo.html` (angol fent, magyar alatta) |
| Genre | Simulation | Simulation |
| Tags | drilling, mining, tycoon, management, geology, educational, singleplayer | ugyanezek |
| Cover image | `en/cover-630x500.png` | ugyanez |
| Screenshots | `en/1-main.jpg` – `en/8-depot-wide.jpg` (nyolc kép, ebben a sorrendben) | ugyanezek |
| Banner (Edit theme) | `en/banner-960x300.png` | ugyanez |

- **Címek:** fizetős oldal https://strattila.itch.io/drillbear, próba https://strattila.itch.io/drillbear-demo. A szövegekben és a játék „Teljes játék” gombjában már ezek vannak, ezért a „Project URL” pontosan ez legyen.
- **Leírás beillesztése:** a két `leiras-*.html` az `en/` és a `hu/` szövegeiből készül: `python3 tools/itchdesc.py`. Az itch.io szerkesztőjében kapcsolj HTML-nézetre (`<>`), és oda illeszd be. A cím és a rövid leírás a fájl elején, megjegyzésben áll.
- **Generative AI disclosure:** Yes. A Code és a Text & Dialog biztosan jelölendő, mert ezek AI segítségével készültek. A Graphics és a Sound pontot aszerint jelöld, hogy a képek és hangok közül készült-e valami AI-jal.
- **Gameplay video:** csak YouTube- vagy Vimeo-link adható meg; a videó: `docs/promo-en.mp4` (75 mp, az új befejezéssel).
- **Ár fájlonként:** ne adj meg külön árat a feltöltött fájloknak, mert a leírás szerint egy vásárlással az androidos és a windowsos változat is jár.
- **Kifizetés:** a fizetős oldalhoz az itch.io-fiókban be kell állítani a fizetést és az adózási adatokat. Ezt csak te tudod kitölteni.
