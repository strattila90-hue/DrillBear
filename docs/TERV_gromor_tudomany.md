# Gro'Mor legendája és tudományos alakja (az új alak mindenhol: tulajdonosi döntés)

Alapötlet: **a legenda és a valóság két külön kép.** A szarvas sárkányfej az, amit az emberek elképzeltek. Ami odalent él, annak nincs szeme, szája, végtagja – de a régi rajzolók mégsem tévedtek akkorát.

## A legenda (a könyv szövege)

> **Gro'Mor legendája**
>
> A bányászok tudták először. Ha éjjel a sziklára tették a fülüket, hallották, hogy a mélyben valami dobban. Lassan, nyugodtan, mindig ugyanúgy.
>
> Azt mondták: egy lény öleli át a Föld szívét. Olyan hosszú, hogy a teste körbeéri, mégsem éri el soha a saját farkát. Ha elérné, megállna a világ.
>
> Nem haragszik. Nem vadászik. Ő tartja melegen a mélyt, és ő mutatja az iránytűnek, merre van észak. Amikor megfordul álmában, észak és dél helyet cserél.
>
> Lerajzolták szarvakkal, tüzes szemekkel. Soha senki nem látta.
>
> Csak egyvalaki írta a lap szélére: *„Nincs szeme. Nem is kell neki. Már akkor tudta, hogy jövünk, amikor elindultunk.”*

## Mi igaz belőle, és mi kitalált

| A legenda | A valóság |
|---|---|
| A mélyben valami dobban. | A szeizmográfok az 1960-as évek óta mérnek egy kb. 26 másodpercenként ismétlődő, gyenge rengést. A forrása a Guineai-öböl környékén van, az oka máig vitatott. |
| Megfordul, és észak délre vált. | A mágneses pólusok valóban helyet cseréltek, legutóbb nagyjából 780 ezer éve. Az oka a külső mag áramlása. |
| Melegen tartja a mélyt. | A belső mag lassan nő, évente kb. 1 mm-t: a vas ráfagy, és ez hajtja a külső mag áramlását. |
| Átöleli a szívet. | A belső mag kerülete kb. 7700 km, a lény 10 000 km. 1550 km-es sugárnál épp egyszer éri körbe; több tekercsre nem futja. |
| Gro'Mor maga | **Kitalált.** Élőlényt ott senki nem mutatott ki. |

## A lény

- **Anyaga:** vas-nikkel kristály. A belső mag határán (5150 km mélyen, kb. 5000–6000 °C, 330 GPa) a vas épp a fagyás és az olvadás határán van: kristály és folyadék egyszerre létezhet.
- **Hogyan él:** elöl kristályosodik, hátul visszaolvad. Nem úszik, hanem *növekszik* előre, ahogy a jégvirág az üvegen. A fagyás hője és a mágneses tér hajtja.
- **Alakja:** lapos, hullámzó szalag, 10 000 km hosszú, 400 km széles; sok ezer egymásra simuló kristálylapból áll. Ami „pikkely” volt, az egy-egy kristálylap.
- **A szarvak:** a kristályok a mágneses erővonalak mentén nőnek hátra az elejéről. Ezt látták a régi műszerek rajzán szarvnak.
- **Érzékelése:** szeme nincs, az egész teste érzi a mágneses tér és a nyomás változását.
- **Természete:** békés marad.

## Két dolog, amit a Gemini szövegéből nem vennék át

1. **„Plazma”:** ekkora nyomáson a vas sűrű folyadék vagy kristály, nem plazma.
2. **„Szuper-sűrű”:** akkor lesüllyedne a belső magra. Ahhoz, hogy lebegjen, ugyanolyan sűrűnek kell lennie, mint a körülötte lévő vasnak (kb. 12 000 kg/m³).

A folyékony vas átlátszatlan, ezért szabad szemmel senki nem láthatja. A kép azt mutatja, amit a gép műszerei kirajzolnak: így a lézerszkenneres találkozás is hitelesebb lesz.

## Hol változik (tulajdonosi döntés: **mindenhol az új Gro'Mor**)

A régi, szarvas-szemes sárkányfej sehol nem marad, a legendás könyvben sem. Az alakot egyetlen kép adja (`tools/film3/gromor_minta.jpg`), a háttértől a `tools/film3/gromor_maszk.py` választja le.

| Hely | Mi lesz | Állapot |
|---|---|---|
| Nyitófilm, a legendás könyv | metszet az új alakról, mindkét lapon (`tools/film3/lapok.py`) | kész |
| Nyitófilm: az alvó kisváros | kimaradt (tulajdonosi döntés), a film végén közös poros szűrő: `tools/film3/poros.py` | kész |
| Nyitófilm vége | sötét kristályhegy, amely belülről kigyullad | kész |
| Átvezetők, zárófilm | az új stílusú filmekkel együtt | képes terv után |
| Játék: lézerszkenner | a fej pontfelhője (`data/gmhead.js`) az új alakból, `tools/gromor_kristaly.py`; szempont nincs | kész (kiadásra vár) |
| Játék: a könyv lapja és borítója (`render/bookpage.js`, `data/gromor.js` `HEAD`) | az új fej oldalról | kész (kiadásra vár) |
| Játék: 6. átvezető (`render/scene/act_deep.js`) | az új alak a mélyben | kész (kiadásra vár) |
| Játék: a pikkely képe és neve, a kártyák és a leírás | kristálylap, 12 nyelven | kész (kiadásra vár) |
| Játék: főmenü (`assets/menu/` sárkányszem) | a lénynek nincs szeme, ezért itt külön döntés kell | kérdés |

A mentés, a szabályok és a nehézség nem változik. A `CLAUDE.md` új pontja írja le. A régi fej a két régi filmben marad, amíg az új filmek be nem kerülnek.

## Mintakép (a tulajdonos képe)

`tools/film3/gromor_minta.jpg`: ez adja Gro'Mor kinézetét. A nyitófilm zárójelenete ebből készül (`tools/film3/mely.py`), a képen lévő kis gép helyén a film saját gépével (`melygep.py`). Próba: `docs/film3/gromor.mp4`.

## Ébredés (a nyitófilm vége)

Gro'Mor alva sötét: a külseje megszilárdult, fekete kristályhegynek látszik. Ébredéskor belülről gyullad ki, a fény végigfut a testén, a távolban egy pillanatra a szarvas fej is látszik, majd minden kialszik. Számítása: `tools/film3/ebred.py`, próba: `docs/film3/ebredes.mp4`. A világos feltárulás (`mely.py`, `gromor.mp4`) a későbbi találkozásé vagy a zárófilmé.
