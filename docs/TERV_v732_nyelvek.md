# v7.32 – nyelvek, nyelvválasztó, nagyobb szöveg, szétválasztott felület

**Fordítás útja:** magyar forrásszöveg → angol (`lang/en.js`: szótár, hosszú szövegek, `{0}` sablonok) → választott nyelv (`lang/<kód>.js`, `I18N_PACK`, angol kulcsokkal; `js/i18n_tr.js`). A modulok `L(hu,en)` párjainak angol szövege is ezen megy át, ezért ezek a párok a kódban maradtak.

**Kimaradt szándékosan:** a hibakereső napló és a grafikai jelentés (`js/dlog.js`, `fprof`, `gpub`) csak magyar/angol.

**Betűk:** `ui/theme/fonts-lang.css` – ugyanazok a családnevek `unicode-range`-dzsel, így a CSS és a vászon változatlan. Kínai, japán: rendszerbetű.

**Arab:** a szöveg jobbról balra folyik, az irányítógombok és a műszerek helye nem tükröződik.

**Szétválasztás:** a régi `ui.css`, az `index.html` stílusa és öt modul beinjektált stílusa szabályonként a képernyő fájljába került. Ellenőrzés: a régi és az új stílus számított értékei minden képernyőn, három kijelzőméreten és két témában egyeztek (0 eltérés).

**Új szöveg felvétele:** `lang/en.js` + mind a 8 csomag; `tests/i18n732.js` jelzi a hiányt.
