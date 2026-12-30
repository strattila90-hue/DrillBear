// Domborzat: a vulkánokhoz vezető hegy/domb a felszínen (emelkedő-kihívás, a motor teljesítményétől függ)
(function(W){
const cl=(v,a,b)=>Math.min(b,Math.max(a,v)),sm=u=>{u=cl(u,0,1);return u*u*(3-2*u)};
const G=9.81;
// v6.15 B: a talaj egyenetlensége (m) – modulszintű függvény, a tilt() nem hoz létre closure-t
const bump=wx=>/* csak emel (rögön átbillen), soha nem süllyeszt a talajba */sm((Math.abs(wx)-40)/40)*(.04*(1+Math.sin(wx*1.1))+.02*(1+Math.sin(wx*2.9+1.3)));
const HILL={e0:0,rot:0,sl:0,cr:0,CRAWL:.16,
 // terep magassága (m) a vízszintes x helyen
 E(x){const a=Math.abs(x);let e=0;
  if(x>0){const t=sm((x-400)/520);e=180*t;const env=sm((x-420)/220)*(1-sm((x-860)/80));e+=env*(1.4*Math.sin(x*.043)+.4*Math.sin(x*.17)+.9*Math.sin(x*.012+1))}
  else{const t=sm((-x-300)/600);e=90*t;const env=sm((-x-320)/220)*(1-sm((-x-880)/60));e+=env*(1.6*Math.sin(x*.05)+.6*Math.sin(x*.19))}
  return e},
 // lejtő (dE/dx), pozitív = jobbra emelkedik
 g(x){return(HILL.E(x+1.5)-HILL.E(x-1.5))/3},
 // a gép alatti átlagos lejtő (a ~8 m hosszú talpon)
 gAvg(x,face){const L=8;return(HILL.E(x)-HILL.E(x-L*face))/(L*face)},
 // a lánctalp alatti felület (m): a terep és rajta a LIFT talapzata
 T(x){return HILL.E(x)+(W.LIFTC?LIFTC.deck(x):0)},
 // látható-e valamilyen domborzat a [x0,x1] tartományban (vagy el van tolva a viszonyítási szint)
 vis(x0,x1){if(Math.abs(HILL.e0)>.05)return true;if(x1<330&&x0>-280)return false;return true},
 /* v7.21 P1: a domb a képen lehet-e. A vis() csak a vízszintes sávot nézi, ezért a bázistól 330 m-nél messzebb minden mélységben igaz volt,
    és a drawF a sütött darabokat (A/B/C), a TCH-t és a domb-vágás nélküli réteg-rajzot ott mindig kikapcsolta. A terep csak emel (E ≥ 0),
    így a felszín legmélyebb lehetséges képernyő-helye Ys + e0·K; ha ez DEEP_M ráhagyással is a lim (CSS-képpont, a WCHDATA.SURF_PX) fölött
    van, a domb nem látszik. Hibás bemenetnél a régi viselkedés (látszik). */
 DEEP_M:2,
 seen(Ys,K,lim){if(!Number.isFinite(Ys)||!(K>0)||!Number.isFinite(lim))return true;const e0=Number.isFinite(HILL.e0)?Math.max(0,HILL.e0):0;return Ys+(e0+HILL.DEEP_M)*K>=lim},
 zone(x){return cl((Math.abs(x)-760)/160,0,1)},
 // frissítés minden képkockán: a felszínen a viszonyítási szint követi a terepet, föld alatt befagy
 frame(dt,rx,ry){if(typeof S==='undefined')return;if(S.depth<.5&&ry<.6&&!(W.WIN&&WIN.seq)){/* csörlőzés közben a viszonyítási szint befagy */const t=HILL.E(rx),k=Math.min(1,dt*10);HILL.e0+=(t-HILL.e0)*k;if(Math.abs(t-HILL.e0)<.002)HILL.e0=t;S.e0=+HILL.e0.toFixed(3)}
  else if(typeof S.e0==='number'&&isFinite(S.e0)&&Math.abs(S.e0-HILL.e0)>.001&&S.depth>=.5&&!HILL._fz){HILL.e0=S.e0}
  HILL._fz=S.depth>=.5},
 // v7.95: a jármű futófelülete: a talaj (a LIFT talapzatával), a bázison a sín teteje
 V(x){return HILL.T(x)+W.GLN.rise(x)},
 // v8.34: az x helyen, d mélyen (a kamera szintjétől), r sugárral beágyazott rajz láthatósága: a lejtő fölé nem lóghat ki
 cov(x,d,r){return W.GLN.cover(d,r,HILL.e0-HILL.E(x))},
 // a gép dőlése és függőleges eltolása a lejtőn (pixelben K-val szorozva a hívó oldalon)
 tilt(dt,wx,face,ry,ang){const on=ry<.6?1:0,vert=Math.abs(Math.sin(ang||0)),f=face||1;
  // a lánctalp két támaszpontja (-10,4 és -2,2 m a fúrófej csúcsától): a gép e két pontra, a köztes terepre pedig fölé ül
  const xa=wx-10.4*f,xb=wx-2.2*f,s0=Math.min(xa,xb),s1=Math.max(xa,xb),y0=HILL.V(s0),y1=HILL.V(s1),sl=(y1-y0)/(s1-s0);
  let lift=0;for(let k=1;k<8;k++){const xs=s0+(s1-s0)*k/8;lift=Math.max(lift,HILL.V(xs)-(y0+sl*(xs-s0)))}
  const target=on*(1-vert)*-Math.atan(sl);HILL.rot+=(target-HILL.rot)*Math.min(1,dt*9);
  // a talaj egyenetlensége (a burkolt bázistól ~40 m-re kezdődik): rögök, nyomvályúk – a gép a haladással együtt finoman bólint és ringatózik (a hely függvénye, állva nyugton van)
  const bm=on*(1-vert)*(bump(xa)+bump(xb))/2,bp=on*(1-vert)*(bump(xb)-bump(xa))/8.2;
  /* v6.15 B: újrahasznosított eredmény – képkockánként nincs új objektum (a hívó azonnal kiolvassa) */
  const dy=on*(1-vert)*-((y0+y1)/2+lift-HILL.e0+W.GNDDATA.TRACK_FIX)-bm,R=HILL._tr;R.rot=HILL.rot-Math.atan(bp);R.dy=dy;return R},
 _tr:{rot:0,dy:0},
 // v6.15 A: a talaj egyenetlensége (m) a futómű görgőinek (js/suspbind.js)
 bump,
 // haladás a lejtőn: sebesség- és fogyasztás-szorzó (a motor teljesítménye szerint)
 // lánctalp tapadása (μ): a meghajtás szintje szerint (nagyobb gép, szélesebb, mélyebb talpú lánctalp)
 mu(){let d=0;try{d=ERA('d')}catch(e){}return Math.min(.95,.48+.06*d)},
 // haladás a lejtőn: sebesség- és fogyasztás-szorzó, tapadási határ, visszacsúszás
 // v: a sík talajon elérhető sebesség (m/s); a lejtőn a teljesítmény (P·η/(m·g·ellenállás)) és a tapadás korlátoz
 drive(c,x,dx,v0){const g=HILL.gAvg(x,1)*Math.sign(dx||1),rr=.1,mu=HILL.mu();let res=Math.max(.03,rr+g);const m=c.m||1e5,P=(c.d?c.d[1]:1)*1e6,eta=.28;
  const vflat=Math.min(v0||5,P*eta/(m*G*rr)),vNew=Math.min(vflat,P*eta/(m*G*res));let rv=vflat>0?vNew/vflat:1;
  // tapadás: a határ közelében kúszik, fölötte megcsúszik
  // kapaszkodás: a tapadási határ fölött (μ+0,15-ig) a gép nem áll meg és nem csúszik vissza, hanem lassan, kis fokozatban felkúszik
  // (a meghajtás fejlesztése gyorsítja); csak ennél meredekebb lejtőn csúszik vissza
  let sl=0,cr=0;if(g>0){const lim=mu*.72,top=mu+.15;if(g>lim){rv*=cl((mu-g)/(mu-lim),0,1)}if(g<=top&&rv<HILL.CRAWL){rv=HILL.CRAWL;cr=1}if(g>top)sl=cl((g-top)*9,.2,3)}
  if(cr&&typeof toast==='function'&&Date.now()-(HILL._crT||0)>60000){HILL._crT=Date.now();try{toast('{i:mountain} Kapaszkodás: meredek ('+Math.round(g*100)+'%), a gép lassan felkúszik – a meghajtás fejlesztése gyorsítja.')}catch(e){}}
  rv=cl(rv,0,1.6);HILL.cr=cr;const rf=g<0?Math.max(.3,res/rr):res/rr;HILL.sl=g;HILL.mu_=mu;return{v:rv,f:rf,g,s:sl,mu,cr}},
 // szükséges motorteljesítmény 1 m/s-os emelkedéshez
 needMW(x,dx){const g=HILL.gAvg(x,1)*Math.sign(dx||1);if(g<=0)return 0;return massKg()*G*(.1+g)/.28/1e6},
 hud(V){if(typeof S==='undefined'||S.depth>2)return;const g=HILL.g(S.x),e=HILL.E(S.x);if(Math.abs(g)<.03&&e<3)return;const x=V.x;x.save();const t=`{i:mountain} ${Math.round(e)} m · lejtő ${Math.round(Math.abs(g)*100)}% (${Math.round(Math.atan(Math.abs(g))*57.3)}°) · tapadás ${Math.round(HILL.mu()*100)}%`;x.font='11px "Zilla Slab",Georgia,serif';const w=x.measureText(t).width+14;x.fillStyle='rgba(0,0,0,.55)';x.fillRect(6,32,w,20);x.fillStyle=Math.abs(g)>.3?'#ffb060':'#fff';x.fillText(t,13,46);x.restore()}
};
function massKg(){try{return typeof mass==='function'?mass():1e5}catch(e){return 1e5}}
W.HILL=HILL;
if(typeof on==='function')on('hud',V=>{try{HILL.hud(V)}catch(e){}});
})(typeof window!=='undefined'?window:globalThis);
