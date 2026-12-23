# Terv v7.42: új kisfilm és történet – „Mi lehet odalent?”

Kérés: a kisfilm készüljön újra a 8 képes forgatókönyvből (lehet benne több jelenet is), időrendben, szép zoomos animációval; legyen a játéknak története; utána verzióemelés.
Módosítás: **nincs szöveg**, csak a képek mesélnek; moziszerű, izgalmas, felfedező hangulat. A szálba kerüljön bele, hogy mennyire nem ismerjük a Földet: Verne (Utazás a Föld középpontja felé), legendák, mítoszok, a földrengések ereje, mi lehet odalent.

## Mai állapot
- `js/intro.js`: kódból rajzolt, kb. 32 mp-es, feliratos film. Az üzenetsáv eltakarja a „Kihagyás” gombot, a film alatt a játék tovább fut.
- v7.16 tulajdonosi döntés: játék közben nincs kisfilm (`CUT.OFF`). Ez marad.

## A szál (szavak nélkül)
Régi könyv → életre kel (Verne, legendák) → a legenda óriáshala megmozdul → valódi földrengés → a Föld belseje sötét, csak karcolásnyit ismerünk → a könyv utolsó lapja üres → álom → rajz → építés → indulás → a mélyben valami kinyitja a szemét → az üres lapra megkezdődik az első vonal: onnan a játékos folytatja.

## Jelenetek (kb. 80 mp, 100 BPM, a vágások ütemre esnek)
| # | Kép | Mi történik |
|---|---|---|
| 1 | 1. kép | sötét, felkattan a lámpa, por száll, a szerelő olvas |
| 2 | 2. kép | a tűzhányó él, az ujj a lávacsatornán a magig vezet, a kamera belezuhan |
| 3 | új | Verne: hárman kötélen ereszkednek a kráterben, lámpással |
| 4 | új | óriásgomba-erdő |
| 5 | új | föld alatti tenger, tutaj, vihar, ősszörnyek |
| 6 | új | a legendák többfejű sárkánya |
| 7 | új | az óriáshal, hátán a világgal: lecsap a farka |
| 8 | 1–3. kép háttere | földrengés a műhelyben: kilengő lámpa, hulló por |
| 9 | új | éjszakai város, repedés fut végig rajta |
| 10 | új | szeizmográf tűje megőrül |
| 11 | új | fúrótorony apró karcolása, kizoomolva az óriási, sötét Föld; rengéshullámok futnak át rajta |
| 12 | új | a könyv üres utolsó lapja, rászáll a por |
| 13 | 3. kép | álom: a Föld kinyílik a feje fölött |
| 14 | 4. kép | a mosoly: megvan az ötlet |
| 15 | új | a tervrajz kirajzolódik |
| 16 | új | építés ritmusra vágva: lánctalp, törzs, hegesztés, a fúrófej a láncon |
| 17 | 5. kép | leleplezés: a fúró hegyétől a teljes gépig |
| 18 | 6. kép | hajnal, sisak, létra |
| 19 | 8. kép | fülke: lámpák, mutatók, gombnyomás |
| 20 | 7. kép | lefelé! |
| 21 | új | zuhanás a játék kőzetképein át, őscsontváz, kristályok |
| 22 | új | óriási sötét üreg, és kinyílik egy szem |
| 23 | új | üres lap, az első vonal; innen indul a játék |

A 8. kép időrendben a 7. elé kerül. Számtábla, képkeret, felirat, cím nem látszik. A kihagyás gomb csak ikon (a neve a képernyőolvasónak megvan).

## A történet a játékban
- Könyv a Tudás fülön, szöveg nélkül: a bal oldalon a réteg legendája (metszet), a jobb oldalon az „utolsó lap”, amelyre rétegenként rajzolódik ki a Föld, ahogy a játékos lefúr.
- Új rétegnél csak pötty jelzi; üzenet és megállás nincs. A középpontban a rajz teljes lesz, és gombbal rövid zárófilm nézhető meg.
- Mentés: `S.bk` = a lapon legutóbb látott mélység méterben (ebből tudja, mi új). A rajz állása `S.max`-ból számolódik, így régi mentésben is azonnal megvan.

## Fájlok
- új: `data/film.js`, `core/film/timeline.js`, `core/film/leaf.js` (lapok íve, a könyv esése), `render/film/*.js` (színpad, felvonások), `audio/filminst.js` (hangszerek), `audio/filmnotes.js` (kotta), `audio/filmscore.js` (lejátszó), `data/book.js`, `render/bookpage.js`, `render/bookdesk.js`, `render/pageturn.js`, `render/bookcover.js`, `render/bookopen.js` (a könyv kinyílása), `render/bookscenes.js`, `ui/screens/film.css`, `ui/screens/book.js`, `ui/screens/book.css`, `assets/story/*.webp`, `tests/v742.js`
- módosul: `js/intro.js` (lejátszó, a külső felülete ugyanaz), `js/appshell.js`, `ui/screens/hud.css`, `index.html`, `sw.js` (`A`, `STORY_PRE`, `V`), `mobile/copy-web.js`, `lang/*.js`, régi tesztek, `tools/monkey.js`, README-k, `THIRD_PARTY.md`

## Képletek
- Kamera: `u=(t−t0)/max(t1−t0,1e-6)`, `e=u²(3−2u)`, hely `p0+(p1−p0)·e`, nagyítás `z0·(z1/z0)^e`; álló és fekvő kameraút a képarány szerint keverve.
- Minden effekt az idő zárt képlete (nincs állapot), ezért a film bármely pillanata kirajzolható és tesztelhető.
- Könyv: `n` = hány réteg alsó határát érte el `S.max` (m); teljes: `S.max ≥ 6 371 000 − 50 m`.

## Különleges esetek
Hiányzó kép: a film kimarad, a játék elindul. Háttér: a film ideje megáll. Csökkentett mozgás: nincs rázkódás és villanás. Némítás. Álló, fekvő, tablet, asztali méret. A film alatt a játék áll, üzenet nem látszik. Régi játékosnál nem indul magától.

## Teljesítmény
Egy vászon, legfeljebb 2× képpontsűrűség; a saját rajzú jelenetek kis felbontású vászonra készülnek. Képkockánként nem jön létre új objektum. A játéktér a film alatt nem rajzolódik.

## Kiadás
v7.42, `drillup-v275`; teljes tesztfutás; weboldal és APK csak külön jóváhagyással.
