/* Drill Up v7.17 – a festett jelenetképek (Gemini-sorozat) adatai: fájlok, méretek és a játékbeli helyük.
   Csak adat, fagyasztva. A betöltő és a bekötés: render/scene.js (SCN). A képek az assets/scene mappában, WebP-ben,
   az sw.js alap-listáján (offline). A panelkeret (panel_frame.webp) a ui/components.css 9-szeletes border-image-e. */
(function(W){
'use strict';
const F=Object.freeze;
W.SCNDATA=F({
 DIR:'assets/scene/',
 FILES:F({ws:'ws_day.webp',wsl:'ws_light.webp',mine:'sky_mine.webp',cloud:'sky_clouds.webp',stars:'sky_stars.webp',tun:'tunnel_wall.webp',road:'road.webp',mead:'meadow.webp',yg:'yard_ground.webp',yf:'yard_far.webp',yp:'yard_props.webp',gt:'yard_gate.webp',sd:'site_day.webp',sl:'site_light.webp',fd:'front_day.webp',fl:'front_light.webp'}),
 SIZE:F({ws:F([2048,944]),wsl:F([2048,944]),mine:F([2048,512]),cloud:F([1024,512]),stars:F([2048,512]),tun:F([512,512]),road:F([2048,256]),mead:F([1024,720]),yg:F([1664,440]),yf:F([2048,288]),yp:F([1024,1280]),gt:F([1024,736]),sd:F([2048,2160]),sl:F([1024,1080]),fd:F([2048,1226]),fl:F([448,365]),panel:F([2046,1246])}),
 PANEL:'panel_frame.webp',PANEL_SLICE:320,// a 9-szeletes keret sarka (kép-px): a díszes sarokelemek teljesen beleférnek
 // ---- műhely (méter; a kép a GBASE sütési sávját tölti ki: X0 .. X0+W, alja a talajszinten) ----
 WS:F({X0:-47,W:24,H:24*944/2048,
  SIGN:F([.2056,.4574,.5017,.5524]),// az üres fatábla a képen (bal, felső, jobb, alsó; a kép arányában) -> a „DRILLBEAR™ MŰHELY” felirat
  WIN:F([.1811,.2954,.4093,.5262]),WIN_Y:.7643,// a négy ablak közepe (vízszintesen a kép arányában; függőlegesen felülről)
  LAMP:F([.768,.387])}),// a sárgaréz lámpa az ajtó fölött
 // ---- égbolt: a bányasziluett a közeli hegy-réteg (HSKY 'mt', index 1) helyén, ugyanazzal a tint-erősítéssel (átlag-világosság .445) ----
 MINE_LAYER:1,
 // ---- csillagok: a C2D 60 pontja helyett a sütött csíkkép (CSS px), éjjel ((1 − nappal)·A) átlátszósággal ----
 STARS:F({H:230,TOP:260,A:.9}),
 // ---- járatfal: a járat belseje (eddig egyszínű #0e0a07) a kő-ácsolat csempével; a világhoz rögzítve, sötétítve ----
 TUN:F({PX:88,DARK:.5}),// a csempe mérete világ-képpontban (K = 10 px/m mellett 8,8 m); a sötétítés (0 = fekete, 1 = eredeti)
 // ---- út: a bázis előtti földút-sáv a talajsávon (méter); a felső szegély a talajszinten ----
 ROAD:F({X:F([-58,12]),M:F([16,2]),GND_V:.26,NIGHT:'#3a4250'})
});
})(typeof window!=='undefined'?window:globalThis);
