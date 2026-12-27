# Robbanás-jelenet, megmaradó roncs, hangár (v7.79)

Tulajdonosi kérés, jóváhagyva. Zuhanás, túlhevülés és elkopott fej: egy közös jelenet; összeroppanás: a régi jelenet mentődrónnal.

1. **Ég (0–4 mp):** láng, füst, a gép szeletenként begyűrődik; belülről sziréna. A legénység az oldalajtótól a farnál álló drónhoz mászik, a drón a járaton (`S.tr`) át elrepül.
2. **Villanás (4 mp):** minden hang elnémul, a kép fehér, benne a gép fekete sziluettje és egy fénycsík. Egyetlen villanás; „kevesebb mozgás”: tompított. A roncs és a kövek képe ekkor, a fehér alatt sül meg.
3. **Hang (5,35 mp):** dörrenés, rázkódás, lökéshullám; utána omlás, por.
4. **Roncs (10–14 mp):** kormos, betemetett, parázsló roncs, majd a felirat és új játék. A „Mi történt?” ablak magától megnyílik, felül a hangárral.

Mentés: a sírkő bejegyzése (`S.tb[i]`) kap egy `wk:{a,g,s,o}` mezőt (a gép szöge, tükrözése, nagyítása, oldala). Régi bejegyzésnél hiányzik: nincs roncs. A roncs barlangként (`wrk`, ill. a `nuk` üregben) él tovább a `NUK.list()`-ben.

Fájlok: `data/doom.js` (számok), `core/game/doom.js` (tiszta képletek), `js/doom.js` (menet), `render/wreckfx.js` (a roncs képe), `render/doomfx.js` (tűz, kő, villanás), `render/escapepod.js`, `audio/doom.js`, `render/hangar.js`, `ui/screens/blackbox.css`.

Elvetett változatok: előre rajzolt videó (nagy fájl, nem követi a gép helyzetét és festését); csak a jelenet végéig látszó roncs (a tulajdonos a megmaradót választotta).
