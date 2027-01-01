/* Drill Up – v6.00 Dioráma (HD-2D) téma, 3. szakasz: a gép réz-acél gőzgép külseje.
   A klasszikus téma rajzát nem érinti: csak a gép körvonal-rétegén (OUTL, index.html) dolgozik, és csak hd2d módban.
   - props(c): sárgaréz gőzcső karimákkal, rézdóm két kéménnyel, szegecssorok (gépi koordinátában, a test része -> körvonalat kap)
   - grade(c,bw,bh,m): réz színezés + meleg fátyol a gép képpontjain (a maszk megmarad), felső peremfény
   - post(x,m,ts,lit): a körvonal után: meleg ablakfény éjjel és gőz a kéményekből (ezek nem kapnak sötét körvonalat)
   Zero-GC: a segédvásznak újrahasznosulnak, színek és számok a data/theme.js THEMEDATA.HMACH alatt. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('hd2dmach');
const D=()=>W.THEMEDATA&&W.THEMEDATA.HMACH;
let mk=null,rm=null;
function cv(c,w,h){if(!c){if(typeof document==='undefined'||!document.createElement)return null;c=document.createElement('canvas')}if(c.width<w||c.height<h){c.width=Math.max(c.width,w);c.height=Math.max(c.height,h)}return c}
// sárgaréz/réz henger vízszintesen: árnyék, alap, fénycsík (lapos pixel-árnyalás, színátmenet nélkül)
function bar(c,P,x0,y,x1,r){c.fillStyle=P[0];c.fillRect(x0,y-r,x1-x0,2*r);c.fillStyle=P[1];c.fillRect(x0,y-r,x1-x0,r*1.3);c.fillStyle=P[2];c.fillRect(x0,y-r*.75,x1-x0,r*.35)}
function vbar(c,P,x,y0,y1,r){c.fillStyle=P[0];c.fillRect(x-r,y1,2*r,y0-y1);c.fillStyle=P[1];c.fillRect(x-r,y1,r*1.3,y0-y1);c.fillStyle=P[2];c.fillRect(x-r*.7,y1,r*.4,y0-y1)}
const HMACH={
 /* v7.32: a dóm és a kémények a páncél alá húzódnak, ha a gép fúrásra kész (TBM.cu: 1 kinyitva, 0 behúzva); lépcsőzve (TUCK_Q), hogy a statikus réteg
    csak mozgás közben épüljön újra (js/mlayer.js kulcs) */
 tuck(){const d=D(),q=d&&d.TUCK_Q||6,u=W.TBM&&Number.isFinite(TBM.cu)?TBM.cu:1;return Math.round((u<0?0:u>1?1:u)*q)/q},
 on(){return !!(W.THEME&&THEME.hd()&&D())},
 // a test kiegészítői (csak a pajzsos/TBM testen, mert a méretek ahhoz igazodnak); c transzformációja = a gép rendszere
 props(c){const d=D();if(!d||!(W.TBM&&TBM.on&&TBM.on()))return;const L=TBM.L||0;c.save();if(L)c.translate(0,-L);
  const C=d.COP,B=d.BRS,p=d.PIPE,dx=d.DOME[0],dy=d.DOME[1],dr=d.DOME[2];
  // gőzcső a dómtól a csuklós szakaszig, karimákkal, a végén leágazás
  bar(c,B,p[0],p[1],p[2],p[4]);vbar(c,B,p[2],p[3],p[1]-p[4],p[4]);
  c.fillStyle=B[0];for(let fx=p[0]+d.FLANGE*.5;fx<p[2];fx+=d.FLANGE)c.fillRect(fx-.05,p[1]-p[4]*1.6,.1,p[4]*3.2);
  c.fillStyle=B[2];for(let fx=p[0]+d.FLANGE*.5;fx<p[2];fx+=d.FLANGE)c.fillRect(fx-.05,p[1]-p[4]*1.6,.04,p[4]*3.2);
  // kémények (a gőz a post-ban)
  const u=HMACH.tuck();if(u>0){c.save();if(u<1){c.beginPath();c.rect(dx-3,dy-4,6,4);c.clip();c.translate(0,(1-u)*d.TUCK_M)}
  for(let i=0;i<d.STACKS.length;i++){const s=d.STACKS[i];vbar(c,C,s[0],s[1],s[2],s[3]);c.fillStyle=C[0];c.fillRect(s[0]-s[3]*1.5,s[2]-.06,s[3]*3,.14);c.fillStyle=C[2];c.fillRect(s[0]-s[3]*1.5,s[2]-.06,s[3]*3,.04)}
  // rézdóm: félgömb sárgaréz övvel és csillanással
  c.fillStyle=C[0];c.beginPath();c.arc(dx,dy,dr,Math.PI,0);c.closePath();c.fill();
  c.fillStyle=C[1];c.beginPath();c.arc(dx-dr*.08,dy,dr*.86,Math.PI,0);c.closePath();c.fill();
  c.fillStyle=C[2];c.beginPath();c.arc(dx-dr*.3,dy-dr*.45,dr*.28,0,7);c.fill();c.fillStyle=C[3];c.fillRect(dx-dr*.42,dy-dr*.62,dr*.14,dr*.14);
  c.fillStyle=B[1];c.fillRect(dx-dr*1.05,dy-.1,dr*2.1,.12);c.fillStyle=B[3];c.fillRect(dx-dr*1.05,dy-.1,dr*2.1,.035);c.restore()}
  // szegecssorok
  const r=d.RIVET;c.fillStyle=B[2];for(let rx=r[0];rx<=r[1];rx+=r[2]){c.fillRect(rx-r[5],r[3]-r[5],2*r[5],2*r[5]);c.fillRect(rx-r[5],r[4]-r[5],2*r[5],2*r[5])}
  c.restore()},
 // a kész gépréteg (képpontokban, 0..bw × 0..bh) színezése; m = a gép transzformációja (méret a peremfényhez)
 /* v6.13: mask = kész sziluett-vászon (csak az alfája számít) – ekkor nincs külön maszkmásolat */
 /* v6.14: nor = peremfény nélkül (a három rétegű gép mozgó rétege: a peremfény a teljes sziluettből készül, js/mlayer.js) */
 grade(c,bw,bh,m,mask,nor){const d=D(),mg=W.MSK?MSK.grade():null;/* v8.03: a szint féme a réz helyett: [szín, fátyol, erősségek] */if(!d||!(bw>0&&bh>0))return;if(!mask){mk=cv(mk,bw,bh);if(!mk)return}let q=null;if(d.RIM_A>0){rm=cv(rm,bw,bh);if(!rm)return;q=rm.getContext('2d');if(!q)return}
  c.save();c.setTransform(1,0,0,1,0,0);
  if(!mask){const g=mk.getContext('2d');if(!g){c.restore();return}g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.globalAlpha=1;g.clearRect(0,0,bw,bh);g.drawImage(c.canvas,0,0,bw,bh,0,0,bw,bh)}const MK=mask||mk;
  c.globalCompositeOperation='color';c.globalAlpha=mg?mg[2]:d.COL_A;c.fillStyle=mg?mg[0]:d.COPPER;c.fillRect(0,0,bw,bh);
  c.globalCompositeOperation='multiply';c.globalAlpha=mg?mg[3]:d.OV_A;c.fillStyle=mg?mg[1]:d.WARM;c.fillRect(0,0,bw,bh);
  c.globalAlpha=1;c.globalCompositeOperation='destination-in';c.drawImage(MK,0,0,bw,bh,0,0,bw,bh);
  if(nor||!(d.RIM_A>0)){c.restore();return}/* v8.28: a matt gépen nincs peremcsillogás (öt teljes másolás is kimarad) */
  // peremfény: a maszk mínusz a lefelé tolt maszk = a felső él sávja
  const sc=Math.hypot(m.a,m.b),o=Math.max(1,Math.round(sc*d.RIM_M)),ux=m.c/(Math.hypot(m.c,m.d)||1),uy=m.d/(Math.hypot(m.c,m.d)||1);
  q.setTransform(1,0,0,1,0,0);q.globalAlpha=1;q.globalCompositeOperation='source-over';q.clearRect(0,0,bw,bh);q.drawImage(MK,0,0,bw,bh,0,0,bw,bh);
  q.globalCompositeOperation='source-in';q.fillStyle=d.RIM;q.fillRect(0,0,bw,bh);
  q.globalCompositeOperation='destination-out';q.drawImage(MK,0,0,bw,bh,Math.round(ux*o),Math.round(uy*o),bw,bh);
  c.globalCompositeOperation='lighter';c.globalAlpha=d.RIM_A;c.drawImage(rm,0,0,bw,bh,0,0,bw,bh);
  c.restore()},
 // a körvonal után, a fő vásznon (x transzformációja = m): ablakfény és gőz
 post(x,m,ts,lit){const d=D();if(!d||W.JKT&&JKT.sealed())return;/* v8.20: zárt páncél alatt nincs ablakfény és kéménygőz */const TB=!!(W.TBM&&TBM.on&&TBM.on()),L=TB?(TBM.L||0):0;x.save();x.setTransform(m.a,m.b,m.c,m.d,m.e,m.f);if(L)x.translate(0,-L);
  if(lit&&!(W.HATCH&&HATCH.on())){const w=d.WIN;x.globalCompositeOperation='lighter';x.globalAlpha=d.WIN_A;x.fillStyle=d.WIN_C;x.fillRect(w[0],w[1],w[2],w[3]);x.globalCompositeOperation='source-over'}
  if(TB){const n=d.STEAM_N,r0=d.STEAM_R[0],r1=d.STEAM_R[1],t=(ts||0)/d.STEAM_MS,u=HMACH.tuck(),dn=(1-u)*d.TUCK_M,ka=d.STEAM_A*(d.TUCK_A+(1-d.TUCK_A)*u);/* behúzott kéménynél a tetőnyíláson át, halványabban gőzöl */x.fillStyle=d.STEAM_C;
   const pb=W.PBD&&PBD.on()?W.PBDATA.STACK:null;for(let i=0;i<(pb?1:d.STACKS.length);i++){const s=pb||d.STACKS[i];for(let k=0;k<n;k++){const ph=(t+k/n+i*.37)%1;x.globalAlpha=ka*(1-ph)*(ph<.08?ph/.08:1);
    const px=s[0]-ph*.7-Math.sin(ph*6+i)*.12,py=s[2]+dn-.1-ph*d.STEAM_RISE,r=(r0+(r1-r0)*ph)*1.35,q=W.SMK?SMK.puff(0,(k+i)%3):null;/* v8.35: lágy pamacs a korong helyett */if(q)x.drawImage(q,px-r,py-r,r*2,r*2)}}}
  x.restore()}
};
W.HMACH=HMACH;
})(typeof window!=='undefined'?window:globalThis);
