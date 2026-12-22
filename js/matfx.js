/* DrillUp – a géptest anyagai a Dioráma (HD-2D) témában (v6.15 F).
   A HMACH.grade az egész gépet réz árnyalatúra színezi – ettől lett egyszínű barnás. Ez a réteg a színezés UTÁN fut,
   csak a meglévő képpontokon (source-atop / 'color' / 'multiply': a sziluett és a körvonal nem változik), és élesen
   különválasztja az anyagokat:
   • sötét edzett acél páncéllemezek ('color' + 'multiply'), mély lemezillesztések fényperemmel,
   • világos, csiszolt sárgaréz oszlopok és szegecsek (árnyék – alap – fénycsík – csillanás),
   • éles sárga-fekete veszélyjelző sávok (a hajótesten és a pajzson), üveg-kék ablakok.
   hull(c, m): a statikus réteg (MLAY.build, illetve OUTL / OUTLpx) – gyorsítótárazott, csak állapotváltáskor rajzolódik.
   front(c): a pajzs (mozgó réteg, a HEADFX.post hívja a fej transzformációjában).
   Színek és helyek: THEMEDATA.MATFX (gépi méter). Zero-GC: nincs objektum, tömb, closure vagy szöveg-összefűzés. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('matfx');
const T=()=>W.THEMEDATA&&W.THEMEDATA.MATFX;
// sárgaréz henger függőlegesen (árnyék, alap, fénycsík, csillanás)
function post(c,B,x,y0,y1,w){c.fillStyle=B[0];c.fillRect(x-w*.5,y0,w,y1-y0);c.fillStyle=B[1];c.fillRect(x-w*.5,y0,w*.72,y1-y0);c.fillStyle=B[2];c.fillRect(x-w*.32,y0,w*.22,y1-y0);c.fillStyle=B[3];c.fillRect(x-w*.27,y0+.08,w*.08,(y1-y0)*.35)}
function rivet(c,B,x,y,r){c.fillStyle=B[0];c.beginPath();c.arc(x+r*.25,y+r*.3,r*1.05,0,7);c.fill();c.fillStyle=B[1];c.beginPath();c.arc(x,y,r,0,7);c.fill();c.fillStyle=B[3];c.fillRect(x-r*.55,y-r*.6,r*.5,r*.5)}
// ferde sárga-fekete csíkok egy téglalapban
function haz(c,t,x,y,w,h){c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.fillStyle=t.HAZ[0];c.fillRect(x,y,w,h);c.fillStyle=t.HAZ[1];const s=t.HAZ_W;
 for(let yy=y-w-s*2;yy<y+h+s;yy+=s*2){c.beginPath();c.moveTo(x,yy);c.lineTo(x+w,yy-w*.9);c.lineTo(x+w,yy-w*.9+s);c.lineTo(x,yy+s);c.closePath();c.fill()}
 c.fillStyle='rgba(255,255,255,.28)';c.fillRect(x,y,w*.18,h);c.fillStyle='rgba(0,0,0,.35)';c.fillRect(x+w*.82,y,w*.18,h);c.restore()}
const MATFX={
 on(){return !!(W.HMACH&&HMACH.on()&&T())},
 lf(){try{return W.TBM&&TBM.on&&TBM.on()?(TBM.L||0):0}catch(e){return 0}},
 // a statikus test (c transzformációja = a gép rendszere, vagy m)
 hull(c,m){const t=T();if(!MATFX.on())return;c.save();if(m)c.setTransform(m.a,m.b,m.c,m.d,m.e,m.f);const L=MATFX.lf();if(L)c.translate(0,-L);
  const H=t.HULL;
  // 1) sötét edzett acél: a réz árnyalat helyett hideg acél, mélyebb tónus
  c.globalCompositeOperation='color';c.globalAlpha=t.PLATE_A;c.fillStyle=t.PLATE;c.fillRect(H[0],H[1],H[2],H[3]);
  c.globalCompositeOperation='multiply';c.globalAlpha=t.PLATE_MA;c.fillStyle=t.PLATE_M;c.fillRect(H[0],H[1],H[2],H[3]);
  // ablakok: üvegkék
  if(!(W.HATCH&&HATCH.on())){const G=t.WINS;c.globalCompositeOperation='color';c.globalAlpha=t.GLASS_A;c.fillStyle=t.GLASS;c.fillRect(G[0],G[1],G[2],G[3])}/* js/hatch.js: ablak helyett szegecselt lemez és ajtó */
  // 2) a többi csak a meglévő képpontokra
  c.globalCompositeOperation='source-atop';c.globalAlpha=1;
  // mély lemezillesztések: sötét vonal + fényperem
  c.lineWidth=t.SEAM_W;for(let i=0;i<t.SEAMS_X.length;i++){const sx=t.SEAMS_X[i];c.strokeStyle=t.SEAM;c.beginPath();c.moveTo(sx,H[1]+.1);c.lineTo(sx,H[1]+H[3]-.1);c.stroke();
   c.strokeStyle=t.SEAM_HI;c.beginPath();c.moveTo(sx+t.SEAM_W,H[1]+.1);c.lineTo(sx+t.SEAM_W,H[1]+H[3]-.1);c.stroke()}
  for(let i=0;i<t.SEAMS_Y.length;i++){const sy=t.SEAMS_Y[i];c.strokeStyle=t.SEAM;c.beginPath();c.moveTo(H[0]+.3,sy);c.lineTo(H[0]+H[2]-.3,sy);c.stroke();
   c.strokeStyle=t.SEAM_HI;c.beginPath();c.moveTo(H[0]+.3,sy+t.SEAM_W);c.lineTo(H[0]+H[2]-.3,sy+t.SEAM_W);c.stroke()}
  // csiszolt sárgaréz oszlopok és szegecsek
  const B=t.BRASS;for(let i=0;i<t.POSTS.length;i++)post(c,B,t.POSTS[i],t.POST_Y[0],t.POST_Y[1],t.POST_W);
  const RX=t.RIVET_X;for(let j=0;j<t.RIVET_Y.length;j++)for(let x=RX[0];x<=RX[1]+1e-6;x+=RX[2]){let skip=false;for(let i=0;i<t.POSTS.length;i++)if(Math.abs(x-t.POSTS[i])<t.POST_W)skip=true;if(!skip)rivet(c,B,x,t.RIVET_Y[j],t.RIVET_R)}
  // veszélyjelző sáv
  const Z=t.HAZ_HULL;haz(c,t,Z[0],Z[1],Z[2],Z[3]);
  c.restore()},
 // a pajzs (mozgó réteg): acél + veszélyjelző sáv – c transzformációja: a fej helye (stroke)
 front(c){const t=T();if(!MATFX.on())return;const SH=t.SH;c.save();c.beginPath();c.rect(SH[0],SH[1],SH[2],SH[3]);c.clip();
  c.globalCompositeOperation='color';c.globalAlpha=t.PLATE_A;c.fillStyle=t.PLATE;c.fillRect(SH[0],SH[1],SH[2],SH[3]);
  c.globalCompositeOperation='multiply';c.globalAlpha=t.PLATE_MA*.7;c.fillStyle=t.PLATE_M;c.fillRect(SH[0],SH[1],SH[2],SH[3]);
  c.globalCompositeOperation='source-atop';c.globalAlpha=1;const Z=t.HAZ_SHIELD;haz(c,t,Z[0],Z[1],Z[2],Z[3]);c.restore()}
};
W.MATFX=MATFX;
})(typeof window!=='undefined'?window:globalThis);
