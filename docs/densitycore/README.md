# DensityCore Game Engine

![DensityCore](logo-on-dark.png)

**Built for the deep.** / **A mélység motorja.**

## English

DensityCore is the lightweight 2D game engine behind **DrillBear™**. It runs in the browser, on Android and on Windows from a single JavaScript codebase, with no build step. It is made for simulation games in which depth, pressure, heat and rock matter.

- **Real physics first.** Drilling speed, torque, pressure, heat, wear and free fall are computed in SI units, in fixed 1/60 s steps, separately from the picture.
- **A world 6,371 km deep.** Rock layers, tunnels, caves and collapses from the surface to the centre of the Earth, without loading screens between layers.
- **Hybrid 2D rendering.** WebGL (through PixiJS) and Canvas 2D work together; heavy artwork is prepared in small steps, one per frame.
- **Smooth on real phones.** An automatic governor balances resolution and frame rate, slows down on a hot phone and saves power when nobody touches the screen.
- **Sound without sound files.** Music, machines and rock are synthesised live with Web Audio.
- **Offline and multilingual.** Works without a connection, saves on the device, and speaks 12 languages, including right-to-left Arabic.
- **Knows why it stutters.** A built-in log names the cause of a late frame. Nothing leaves the device unless the player sends a report.

**What it is not:** it has no visual editor and is not a general 3D engine. Today it powers DrillBear only and is not available as a separate download.

## Magyarul

A DensityCore a **DrillBear™** könnyű, kétdimenziós játékmotorja. Egyetlen JavaScript-kódból fut böngészőben, Androidon és Windowson, fordítási lépés nélkül. Olyan szimulációs játékokhoz készült, amelyekben számít a mélység, a nyomás, a hő és a kőzet.

- **Első a valódi fizika.** A fúrás sebessége, a nyomaték, a nyomás, a hő, a kopás és a zuhanás SI-mértékegységben, rögzített, 1/60 másodperces lépésekben számolódik, a képtől függetlenül.
- **6371 km mély világ.** Kőzetrétegek, járatok, barlangok és omlások a felszíntől a Föld középpontjáig, a rétegek között töltőképernyő nélkül.
- **Kétféle rajzolás együtt.** A WebGL (a PixiJS-en át) és a Canvas 2D közösen dolgozik; a nehéz képek apró lépésekben, képkockánként készülnek.
- **Valódi telefonokra hangolva.** Önműködő szabályozó tartja egyensúlyban a felbontást és a képfrissítést, meleg telefonon visszavesz, érintés nélkül pedig takarékoskodik.
- **Hang hangfájlok nélkül.** A zene, a gépek és a kőzet hangja élőben, Web Audióval készül.
- **Internet nélkül, sok nyelven.** Kapcsolat nélkül is fut, a készüléken ment, és 12 nyelven szól, a jobbról balra írt arabot is beleértve.
- **Tudja, miért akad.** Beépített napló nevezi meg a késő képkocka okát. Semmi nem hagyja el a készüléket, amíg a játékos el nem küldi a jelentést.

**Ami nem:** nincs vizuális szerkesztője, és nem általános 3D-motor. Ma csak a DrillBeart hajtja, külön nem tölthető le.

## Files / Fájlok

One colour, no gradients: a bear head whose jaw is a drill bit. / Egyszínű, színátmenet nélkül: medvefej, amelynek az alja fúrófej.

`logo-on-dark`, `logo-on-light`, `mark` (white / fehér), `mark-black`, `icon`. Regenerate / újragyártás: `python3 tools/engine_logo.py`, `node tools/engine_logo_png.js`.
