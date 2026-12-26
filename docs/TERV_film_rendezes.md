# Terv: a nyitófilm rendezése (v7.82) – jóváhagyva, elkészült

Tulajdonosi kérés: titokzatosabb, sötétebb hangulat, egységes összkép, érthető eleje; pontos rajzok (fej, állkapocs, sisak, létra). A zene marad, ezért a jelenetek kezdete és hossza nem változik. A tengeri sárkányok régi feje marad. Felirat továbbra sincs.

## A történet egy mondatban
Egy bányász olyan könyvet olvas, amelynek hiányzik a vége; a föld megmozdul, de ez nem rengés, hanem szívverés, ezért lemegy, hogy megtudja, mi él ott lent.

## Vörös fonal: a szívverés és a szempár
| Jelenet | Most | Ezután |
|---|---|---|
| draw, lamp | rajzolt férfi, világos papír | gyertyafényű, sötét papír; a könyv borítóján szarvas fej jele, a lámpa a szívverésre megremeg |
| book | az ujj a vulkánt követi | az ujj lefelé követi a járatot a lap aljáig, ahol a rajz félbeszakad |
| crater, shroom, sea | különálló képek | ugyanaz a három utazó, végig felismerhetően, metszetként a könyv lapján; a háttérben egyszer-egyszer két távoli fénypont |
| dragon, fish | szörnyek sora | a könyv szörnyei; a legvégén mögöttük egy náluk sokkal nagyobb árnyék |
| quake, town | rengés | egyenletes dobbanások; minden dobbanásra kialszik egy sor ablak |
| needle | kilengő görbe | a görbe szabályos: szívverés |
| earth | a hullám megmutatja Gro'Mort | marad, nagyobb és tisztább rajzzal |
| blank | üres lap | kitépett utolsó lap: a hiányzó vége a könyvnek |
| dream, smile | színes földgömb, széles mosoly | gondolatbuborék: a fejéből induló felhőben a Föld metszete valódi rétegarányokkal, benne a mag felé fúró gép (tulajdonosi kérés; `render/film/thought.js`); elszánt tekintet |
| dawn, cabin | napos hajnal | hajnal előtti sötét, köd, a gép lámpái; a műszer mutatója is a szívverésre rezdül |
| last | a kéz szemet rajzol | a kéz a hiányzó utolsó lapra rajzolja a szemet: bezárul a kör |

## A találkozás (tulajdonosi kérés a v7.82 első videója után: „sokkal titokzatosabb”)
- coil: sötétben alszik a mag körül, csak a szívverés fénye villantja fel; a gép szikrája a végén kialszik.
- rise: ködből derengő szarvak és tüskés hát, háttérfényben; a gép lámpái elalszanak.
- maw: a lámpa a pikkelyeit tapogatja, a lehelete eloltja; a zene négy ütésére egy-egy részlet villan fel.
- eye: a szeme itt nyílik ki először és egyetlenegyszer.

## Egységes kép
- Egy színvilág: feketésbarna alap, borostyán fény, kevés hideg kékeszöld. Egyetlen fényforrás jelenetenként, a többi árnyék.
- Azonos képpontméret, körvonal és szemcse minden jelenetben.

## Pontosítandó rajzok
- A három utazó (crater, shroom, sea): most fejetlen foltok; új, részletesebb alak kalappal, arcéllel, kézzel, kötélfogással.
- Sisakigazítás (dawn): nincs szem az arcon; új arc, rendes állkapocs, kézfej.
- Létra: a kezek és a lábak a fokokat fogják, az alkar összeér a felkarral, a sisaklámpa fénye hátulról is látszik.
- Az állkapcsok átnézése (hétfejű sárkány, hal).

## Érintett fájlok
`render/film/act_verne.js`, `act_myth.js`, `act_draw.js`, `act_book.js`, `act_idea.js`, `act_quake.js`, `act_go.js`, `stage.js`; `data/film.js`; `tools/film_mach.py` és a filmképek; `tests/v782.js`. A képek együttes korlátja marad (1,25 MB). Kevesebb mozgásnál a remegés tompított.

## Sorrend
1. Pontos figurák, sisak, létra. 2. Az eleje és a vörös fonal. 3. Színvilág és fények. 4. Teljes teszt, videó.
A zárófilm ezután következik (v7.83), a találkozás utána (v7.84).
