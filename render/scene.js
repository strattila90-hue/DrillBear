/* Drill Up v7.17 – a festett jelenetképek (data/scene.js) betöltése és bekötése (SCN).
   - Égbolt: a bányasziluett a közeli hegy-réteg textúrája, a felhőatlasz a 4 felhő-sprite cellái (js/gfxsurf.js, render/skybake.js újrasüti).
   - Csillagok: a C2D 60 pontja helyett a csíkkép (index.html égbolt-ág), áll.
   - Műhely: a GBASE sütésében a festett kép (+ éjjel a fényréteg), a felirat a fatáblán (HU/EN); a C2D lámpafény a kép ablakain.
   - Járat: a belső kitöltés a kő-ácsolat mintája (index.html tunH/tunV/capD/TNJ), a világhoz rögzítve.
   - Út: a bázis előtti talajsávon (js/gfxbase.js).
   Minden kép egyszer töltődik; amíg egy kép nincs meg, a régi rajz marad. Képkockánként nincs foglalás: a minták, textúrák és vásznak egyszer készülnek. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('scene');
const D=W.SCNDATA,KEYS=Object.keys(D.FILES),NK=KEYS.length,HOLD_MS=4000;
const md=(a,m)=>m>0?((a%m)+m)%m:0;
const SCN={on:true,I:{},n:0,loading:0,ver:0,app:null,T:null,cl:null,pat:null,ox:0,oy:0,st:{tun:0,stars:0,fb:0},
 /* v7.18: fb = átmeneti tartalékrajz (a sütött járatdarab még nem kész / nagyításváltás): a járat egyszínű, a darab elkészülte után a minta visszajön;
    cut = a rajzmunka-őr (js/fxguard.js) visszavette a járatfal-mintát (naplózva, visszaállítható) */
 fb:0,cut:0,
 // a képek betöltése (egyszer); a hiba nem ismétlődik
 load(){if(!D||typeof W.Image!=='function'||SCN.loading||SCN.n>=NK)return 0;let c=0;
  for(let i=0;i<NK;i++){const k=KEYS[i];if(SCN.I[k])continue;const im=new W.Image();SCN.I[k]=im;im.ok=false;c++;SCN.loading++;
   im.onload=()=>{SCN.loading--;im.ok=true;SCN.n++;SCN.ver++;SCN.loaded(k)};im.onerror=()=>{SCN.loading--};im.src=D.DIR+D.FILES[k]}return c},
 /* v8.47: a sütések forrásképe kicsomagolva (ImageBitmap), a háttérszálon: a böngésző a régen használt képet eldobja, és az első rajznál a képkocka közben
    bontaná ki újra. hot(a, b): igaz, ha mindkettő kész; px(k): a kép; HOLD_MS használat nélküli idő után felszabadul */
 B:{},hot(a,b){const r=SCN.need(a);return(!b||SCN.need(b))&&r},px(k){const q=SCN.B[k];return q&&q.b||SCN.I[k]},
 need(k){if(!W.IMGB||!IMGB.ok())return true;let q=SCN.B[k];const t=Date.now();if(q){q.t=t;return q.ok}q=SCN.B[k]={b:null,ok:false,t};IMGB.get(SCN.I[k]).then(b=>{if(SCN.B[k]===q){q.b=b;q.ok=true}else b.close()},()=>{q.ok=true});return false},
 sweep(){const t=Date.now();for(const k in SCN.B){const q=SCN.B[k];if(q.ok&&(t-q.t>HOLD_MS||t<q.t)){if(q.b)q.b.close();delete SCN.B[k]}}},
 ok(k){const im=SCN.I[k];return!!(SCN.on&&im&&im.ok&&im.width>0)},
 // betöltés után: a sütött képek érvénytelenítése (újrasütés a következő képkockákban)
 loaded(k){try{if(k==='ws'||k==='wsl'||k==='road'||k==='yg'||k==='yf'||k==='yp'){if(W.GSURF)GSURF.ver++}
  else if(k==='tun'){SCN.pat=null;if(W.WCH&&WCH.flush)WCH.flush()}
  else if(k==='mine'||k==='cloud'){SCN.app=null}}catch(e){}},
 // ---- égbolt: a sziluett és a felhőatlasz a GSURF sprite-jaira (új Pixi-példánynál újra) ----
 sky(){const S=W.GSURF,P=W.PIXI;if(!S||!S.sky0||!P||!S.ly||!S.ly[D.MINE_LAYER]||SCN.app===S.sky0)return false;let did=false;
  if(SCN.ok('mine')){const t=P.Texture.from(SCN.I.mine);if(t.baseTexture&&P.WRAP_MODES)t.baseTexture.wrapMode=P.WRAP_MODES.REPEAT;
   S.ly[D.MINE_LAYER].texture=t;S.lu[D.MINE_LAYER].texture=t;did=true;if(W.SKB&&SKB.L[D.MINE_LAYER])SKB.L[D.MINE_LAYER].ok=false}
  if(SCN.ok('cloud')&&S.cs&&S.cs.length){const b=P.Texture.from(SCN.I.cloud).baseTexture,cw=D.SIZE.cloud[0]/2,ch=D.SIZE.cloud[1]/2;
   for(let i=0;i<S.cs.length;i++)S.cs[i].texture=new P.Texture(b,new P.Rectangle((i%2)*cw,((i>>1)%2)*ch,cw,ch));did=true;if(W.SKB&&SKB.cld)SKB.cld.ok=false}
  if(SCN.ok('mine')&&SCN.ok('cloud'))SCN.app=S.sky0;return did},
 // ---- csillagok (C2D, az égbolt-ágban): true = a csíkkép kirajzolva ----
 stars(x,w,Ys,day){if(!SCN.ok('stars')||!(w>0)||!Number.isFinite(Ys))return false;const C=D.STARS,im=SCN.I.stars,h=C.H,tw=h*im.width/im.height,y=Ys-C.TOP;if(!(tw>1))return false;
  const ga=x.globalAlpha;x.globalAlpha=Math.max(0,Math.min(1,(1-day)*C.A));/* v8.28: a homokos udvar takarta alsó sáv kimarad */const Y=W.SYARD,v=Y&&Y.A>=1&&Y.K>0?Math.max(1,Math.min(h,Ys-(W.YARDDATA.FB-1.5)*Y.K-y)):h;for(let sx=0;sx<w;sx+=tw)x.drawImage(im,0,0,im.width,im.height*v/h,sx,y,tw,v);x.globalAlpha=ga;SCN.st.stars++;return true},
 // ---- járat: a világ origójának helye ebben a rajzban (tunLoop), majd a kitöltés a mintával ----
 o(ox,oy){SCN.ox=ox;SCN.oy=oy},
 mkPat(x){if(SCN.pat)return SCN.pat;if(!SCN.ok('tun'))return null;const d=W.document;if(!d||!d.createElement)return null;
  const im=SCN.I.tun,c=d.createElement('canvas');c.width=im.width;c.height=im.height;const g=c.getContext&&c.getContext('2d');if(!g)return null;
  g.drawImage(im,0,0);g.globalAlpha=1-D.TUN.DARK;g.fillStyle='#000';g.fillRect(0,0,c.width,c.height);g.globalAlpha=1;
  const p=x.createPattern?x.createPattern(c,'repeat'):null;if(!p)return null;SCN.pat=p;SCN.cl=c;return p},
 // a már felépített útvonal kitöltése a mintával (a minta a világhoz rögzítve: eltolás az origóval, lépték a csempe méretével)
 tun(x){if(!SCN.on||SCN.cut)return false;if(SCN.fb){SCN.st.fb++;return false}const p=SCN.pat||SCN.mkPat(x);if(!p)return false;const s=D.TUN.PX/(SCN.cl.width||512),L=D.TUN.PX;
  x.save();x.translate(md(SCN.ox,L),md(SCN.oy,L));x.scale(s,s);x.fillStyle=p;x.fill();x.restore();SCN.st.tun++;return true},
 // ---- műhely (GBASE sütés): true = a festett kép került a konténerbe ----
 ws(c,P,X,Y,lit,txt){if(!SCN.ok('ws'))return false;const w=D.WS,a=new P.Sprite(P.Texture.from(SCN.I.ws));a.position.set(X(w.X0),Y(w.H));a.width=w.W;a.height=w.H;c.addChild(a);
  if(lit&&SCN.ok('wsl')){const l=new P.Sprite(P.Texture.from(SCN.I.wsl));l.position.set(X(w.X0),Y(w.H));l.width=w.W;l.height=w.H;c.addChild(l)}
  const g=w.SIGN;if(txt)txt(X(w.X0+w.W*(g[0]+g[2])/2),Y(w.H*(1-(g[1]+g[3])/2)),w.H*(g[3]-g[1])*.62);return true},
 // a műhely ablakainak és lámpájának helye (méter; i = 0..3 ablak, 4 = lámpa) – a C2D fények ide kerülnek
 wsX(i){const w=D.WS;return w.X0+w.W*(i<4?w.WIN[i]:w.LAMP[0])},
 wsZ(i){const w=D.WS;return w.H*(1-(i<4?w.WIN_Y:w.LAMP[1]))}
};
W.SCN=SCN;
// előtöltés az első képkockákban; az égbolt-textúrák cseréje, amint a GSURF égbolt-gyökere elkészült (új Pixi-példánynál újra)
if(W.on)W.on('frame',()=>{SCN.sweep();if(!SCN.on)return;if(SCN.n<NK&&!SCN.loading)SCN.load();if(SCN.n>0&&W.GSURF&&GSURF.sky0&&SCN.app!==GSURF.sky0)try{SCN.sky()}catch(e){if(W.DBG)DBG.err='scene: '+(e.message||e)}});
})(typeof window!=='undefined'?window:globalThis);
