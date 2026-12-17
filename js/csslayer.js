/* DrillUp Core Quest – stílusrétegek (újradizájn F3).
   Sorrend: dsbase (a komponensek elrendezés-alapértékei) < legacy (a régi ui.css, a fej beágyazott stílusa és a modulok által beinjektált stílusok) < ds (dizájnrendszer: ui/components.css)
   < screens (képernyőnkénti finomítás: ui/screens.css). Rétegek között a későbbi nyer, a szelektor erősségétől függetlenül –
   így a gombok, panelek és betűk egy helyről (tokenekből) kapják a kinézetüket, a régi szabályok pedig csak elrendezést adnak.
   LAYER(styleElem): a beinjektált <style> szövegét a legacy rétegbe teszi (egyszer; az elemet adja vissza). */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('csslayer');
W.LAYER=function(e){try{const t=e&&e.tagName==='STYLE'&&e.textContent;if(t&&t.indexOf('@layer')!==0)e.textContent='@layer legacy{'+t+'}'}catch(x){}return e};
// a vásznon (műszerek) használt betűk előtöltése: a vászon csak betöltött betűvel rajzol, DOM-használat nélkül nem töltődnének be
try{const F=W.document&&W.document.fonts;if(F&&F.load)for(const f of['700 12px "JetBrains Mono"','500 12px "JetBrains Mono"','700 12px "Zilla Slab"','400 12px "IBM Plex Sans"','600 12px "IBM Plex Sans"'])F.load(f).catch(()=>{})}catch(e){}
})(typeof window!=='undefined'?window:globalThis);
