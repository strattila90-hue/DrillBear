# Komolyabb robbanás, megmaradó lyuk nélkül (jóváhagyva, elkészült: v8.20)

Tulajdonosi kérés: a robbanás utáni lyuk a következő játékra tűnjön el; a robbanás legyen komolyabb. A v7.79 terve (`TERV_robbanas.md`) ennyiben módosul.
Kép: `docs/robbanas-terv.jpg` (fent a mostani, lent a terv; a játékban futó vázlatból).

## Mit lát a játékos
1. **0–4 mp:** a gép ég és gyűrődik, a legénység kirepül (marad).
2. **Robbanás:** egyetlen, 0,3 mp-es felvillanás a másfél másodperces üres fehér kép helyett; fekete papírfolt és fénycsík nincs.
3. **Tűzgolyó, ~2,5 mp:** a gép helyén üreget szakít a kőzetbe, a láng a járaton felfelé is kicsap, a páncéldarabok szétrepülnek és visszapattannak,
   lökéshullám fut végig a kőzeten, izzó repedések nyílnak. A hang a lökéshullámmal jön (ma 1,35 mp késéssel).
4. **Füst és omlás:** a korom a járaton át elszívódik, látszik a parázsló roncs, majd a mennyezet beomlik.
5. **Szúrólángok** (a tulajdonos utólagos kérése): az égő gép négy résén, a legénység elrepülése után, sziszegve; a robbanáskor a járaton végig és
   hét repedésen át. Hossz: L = K·d·√(p/p₀) (lendületvezérelt gázsugár lángja), a rés a robbanásig tágul.
6. **Új játék:** sem lyuk, sem roncs nincs a mélyben. A felszíni sírkő és a „Mi történt?” ablak marad.

## Hogyan
- **Tűz:** előre kiszámított, térbeli áramlás képkockái (`tools/boom/`), ~40 kocka egy képen (`assets/scene/boom.webp`, ~450 KB). A jelenet első
  4 mp-ében töltődik be, utána felszabadul; ha nincs meg, a mostani lángrajz fut. A Canva állóképet ad, a tűznek viszont mozognia kell.
- **Számok** `data/doom.js`; **képletek** `core/game/doom.js` (villanás, tűzgolyó sugara: Taylor–Szedov, R ~ t^(2/5) az üreg méretéig; darabok mozgása
  és visszapattanása SI-ben), teszttel: normál, 0, szélső érték.
- **Rajz:** új `render/boomfx.js` (tűz, üreg, darabok, lökéshullám); `render/doomfx.js`, `render/nukefx.js` ezt hívja. Az üreg és a darabok egyszer sülnek,
  képkockánként nincs foglalás. Új fájl: `index.html`, `sw.js`.
- **Lyuk:** a `NUK.list()` nem ad több üreget, a sírkő nem menti a roncs helyét (`js/damage.js`); régi mentésben is eltűnik. Az „üreget hagyott” üzenet kikerül.
- **Hiba, ami közben derült ki:** a gáztartály a robbanás után a járatban lebegve marad (`render/gastank.js` nem nézi, megvan-e még a gép). Javul.

## Szélső esetek
- „Kevesebb mozgás”: tompított felvillanás, rázkódás nélkül. Felszín közelében az üreg nem lóg a talaj fölé. Összeroppanás: a régi jelenet marad.
- Gyenge telefon: képkockánként 4–8 képrajzolás, nincs képpontonkénti számítás; mérés kiadás előtt.
- A `v751`, `v779`, `wreckimg` tesztek a megmaradó üreget várták: az új döntés szerint átírva, a többi elvárásuk maradt.
