/* Drill Up – a grafikus motor (Canvas2D / PixiJS WebGL) állandói. Csak adat, fagyasztva; a motorváltó a js/gfx.js.
   v7.01: a választás automatikus (nincs kapcsoló az appban); a du_gfx kulcsot már nem olvassuk, csak mérésre a ?gfx=c2d URL-paraméter. */
(function(W){
'use strict';
const deep=o=>{Object.values(o).forEach(v=>{if(v&&typeof v==='object')deep(v)});return Object.freeze(o)};
W.GFXDATA=deep({
 KEY:'du_gfx',                       // localStorage kulcs
 MODES:['c2d','pixi'],               // c2d = a meglévő Canvas2D rajz; pixi = PixiJS v7 WebGL réteg a #cv alatt
 DEF:'pixi',                         // v7.0: alapértelmezésben PixiJS; WebGL nélkül / hibánál magától Canvas2D. Visszaállítás: 'c2d' (a kifejezett választás a du_gfx-ben marad)
 SRC:'vendor/pixi.min.js',           // helyi csomag (PixiJS 7.4.3, MIT) – CDN nélkül, a sw.js előre gyorsítótárazza
 VER_MAJOR:7,                        // csak ezzel a főverzióval indul
 LOAD_MS:15000,                      // ennyi idő alatt be kell töltődnie, különben Canvas2D tartalék
 PRESENT:'composite',                // composite: a Pixi-kép a Canvas2D világpufferbe kerül a kőzet helyére (js/gfxworld.js);
                                     // overlay: a Pixi-vászon a #cv alatt (későbbi lépés, ha a gép és a HUD is átköltözik)
 ID:'gfxv',                          // a Pixi-vászon azonosítója (a #stage-ben közvetlenül a #cv előtt -> alatta)
 LAYOUT_MS:500,                      // méret- és helyellenőrzés gyakorisága (DOM-olvasás nem minden képkockán)
 RES_MAX:2,                          // legnagyobb renderelési felbontás (devicePixelRatio felső korlát)
 GL_OPT:{alpha:true,antialias:false,depth:false,stencil:true,failIfMajorPerformanceCaveat:false,premultipliedAlpha:true,preserveDrawingBuffer:false,powerPreference:'high-performance'},
 RESTORE_MS:8000,                    // elvesztett WebGL-környezet: ennyi ideig várunk a visszaállásra, utána Canvas2D
 LOSS_MAX:3,                         // ennyi környezetvesztés LOSS_WIN_MS-on belül -> Canvas2D (instabil eszköz)
 LOSS_WIN_MS:60000,
 // rétegek alulról felfelé (a specifikáció 7.3. pontja); a HUD és a vezérlőhíd a #cv-n / DOM-ban marad
 LAYERS:['sky','parallax','rock','shaft','machine','fx','overlay']
});
})(typeof window!=='undefined'?window:globalThis);
