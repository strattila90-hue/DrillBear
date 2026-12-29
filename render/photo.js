/* DrillBear – fényképes szűrő (v8.21): filmszemcse a kész világképen, a kijelzők és feliratok előtt.
   • PHO.grain(x, w, h, dp, ts, hely): a szemcse (Fúrás: js/hd2dfx.js post vége; Depó: render/depot2/scene.js; főmenü: js/mm2.js).
   • PHO.edge(x, w, h): sötétebb képszélek (Depó). • PHO.soft(): a gép pixeléleinek lágyítása – a render/machbake.js a már kész gépképet
     halványan, fél képponttal arrébb még egyszer kirajzolja. A vásznat önmagára másolni tilos: telefonon az a legdrágább lépés (tests/sect708.js).
   A színezés (kontraszt, telítettség, fényerő) CSS a vásznon: ui/theme/base.css, a html.pho osztállyal; a képkockában nincs munkája.
   Lassú telefonon a felbontás-szabályozó legalsó lépcsőjén a lágyítás és a szemcse kimarad (PHOC.level).
   Képkockánként nincs foglalás: a csempe és a minta egyszer készül. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('photo');
const D=W.PHOTODATA,C=W.PHOC;
let pat=null,cls=-1,off=false,vg=null,vw=0,vh=0;
try{off=!!(W.localStorage&&W.localStorage.getItem(D.KEY)==='0')}catch(e){}
const still=()=>!!(W.NAT&&NAT.reduced&&NAT.reduced());
function tile(){const d=W.document,n=D.TILE;if(!d||!d.createElement)return null;const c=d.createElement('canvas');c.width=c.height=n;
 const g=c.getContext&&c.getContext('2d');if(!g||!g.createImageData)return null;const im=g.createImageData(n,n);if(!im||!im.data)return null;C.noise(n,im.data);g.putImageData(im,0,0);return c}
const PHO={
 lv:0,
 // a szűrő mostani szintje; váltáskor a html.pho osztály is
 level(){const G=W.Gov;PHO.lv=off?0:G?C.level(G.q,G.rs,G.RS?G.RS.length-1:1,G.lr):2;
  if(PHO.lv!==cls){cls=PHO.lv;const h=W.document&&W.document.documentElement;if(h&&h.classList)h.classList.toggle('pho',cls>0)}return PHO.lv},
 set(on){off=!on;PHO.level()},
 pattern(x){if(!pat){const t=tile();pat=t&&x.createPattern?x.createPattern(t,'repeat'):null}return pat},
 // a látható kép: w×h vászon-képpont, dp: vászon-képpont / CSS-képpont
 grain(x,w,h,dp,ts,at){if(PHO.level()<2||!x||!(w>0&&h>0))return false;const p=PHO.pattern(x),a=D.GRAIN[at];if(!p||!(a>0))return false;
  const s=Math.max(1,(dp>0?dp:1)*D.SIZE),k=C.tick(ts,still()),ox=C.shift(k,0),oy=C.shift(k,1);
  x.save();x.setTransform(s,0,0,s,-ox*s,-oy*s);x.globalCompositeOperation='source-over';x.globalAlpha=a;x.fillStyle=p;x.fillRect(ox,oy,w/s,h/s);x.restore();return true},
 // sötétebb képszélek (Depó; a Fúrásé a THEMEDATA.VIG_A, a főmenüé a .m3vig): méretváltásig egyetlen kész színátmenet
 edge(x,w,h){if(PHO.level()<1||!x||!(w>0&&h>0))return false;
  if(!vg||vw!==w||vh!==h){vw=w;vh=h;const r=Math.hypot(w,h)/2;vg=x.createRadialGradient(w/2,h/2,r*D.EDGE_IN,w/2,h/2,r);if(vg){vg.addColorStop(0,'rgba(6,5,8,0)');vg.addColorStop(1,'rgba(6,5,8,'+D.EDGE_A+')')}}
  if(!vg)return false;x.save();x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.globalCompositeOperation='source-over';x.fillStyle=vg;x.fillRect(0,0,w,h);x.restore();return true},
 // a gép második, eltolt rajzának ereje (render/machbake.js); 0 = nincs
 soft(){return PHO.level()<2?0:D.SOFT_A}
};
W.PHO=PHO;
// a minőség menet közbeni váltásakor (turbó) a színezés is ki-be kapcsol
if(W.on)W.on('frame',()=>PHO.level());
})(typeof window!=='undefined'?window:globalThis);
