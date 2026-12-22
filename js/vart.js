/* Drill Up – a M.E.D.V.E. jármű kézzel rajzolt illusztrációja (assets/veh/*.svg), a referenciakép stílusában.
   A statikus test (hajótest, ablakkeretek, sárga-fekete panel, hátsó daru horoggal, lámpák, poroltó) és a gőzkazán kéménnyel képből jön;
   a mozgó részeket (lánctalp, fúrófej, legénység, füst, fények, fogaskerék, tolólapok) továbbra is a játék rajzolja.
   A képek az aktuális nagyításhoz igazodva, egyszer raszterizálódnak (méretenként gyorsítótárazva). Amíg nincsenek betöltve, a régi rajz látszik. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('vart');
const IMG={},CACHE=new Map();
/* v5.88: LRU-gyorsítótár képpont-kerettel. Korábban 140 elem fölött az egész tár törlődött: mélyen (izzó fúrófej) a fej
   8 fázisa × 9 hőfokozata × nagyítás 140 fölé vitte, így néhány másodpercenként minden alkatrész újra raszterizálódott az SVG-ből
   (akadozás), és a tár akár 150 MB vászonmemóriát foglalt. Most a legrégebben használt képek esnek ki, a memória ~24 MB-on marad. */
const BUDGET=6e6,MAXN=180;let PX=0;
function cget(k){const c=CACHE.get(k);if(c){CACHE.delete(k);CACHE.set(k,c)}return c}
function cput(k,c){const o=CACHE.get(k);if(o){CACHE.delete(k);PX-=o.width*o.height}CACHE.set(k,c);PX+=c.width*c.height;
 while((PX>BUDGET||CACHE.size>MAXN)&&CACHE.size>2){const e=CACHE.entries().next().value;CACHE.delete(e[0]);PX-=e[1].width*e[1].height;try{e[1].width=e[1].height=0}catch(_){}}}
const ART={hull:{f:'hull',x0:-13.65,y0:-1.85,w:8.2,h:3.7},body:{f:'body',x0:-13.9,y0:-2.9,w:8.45,h:4.22},boiler:{f:'boiler',x0:-12.45,y0:-4.6,w:3.2,h:3.15}};
function im(n){if(typeof Image==='undefined')return null;let i=IMG[n];if(!i){i=IMG[n]=new Image();i.src='assets/veh/'+n+'.svg'}return i.complete&&i.naturalWidth?i:null}
const LH={};/* v6.15 A: az utolsó találat alkatrészenként – a forró úton nincs kulcs-szöveg */
function spr(f,w,h,scale){const i=im(f);if(!i||typeof document==='undefined')return null;const pw=Math.max(8,Math.round(w*scale/8)*8);const lh=LH[f];if(lh&&lh.pw===pw&&lh.c.width>0)return lh.c;const ph=Math.max(8,Math.round(pw*h/w)),k=f+'|'+pw;
 let c=cget(k);if(!c){c=document.createElement('canvas');c.width=pw;c.height=ph;const g=c.getContext('2d');if(!g)return null;g.drawImage(i,0,0,pw,ph);cput(k,c)}if(lh){lh.pw=pw;lh.c=c}else LH[f]={pw,c};return c}
function scl(x){try{const m=x.getTransform();return Math.hypot(m.a,m.b)||40}catch(e){return 40}}
function draw(x,a){const c=spr(a.f,a.w,a.h,Math.min(160,Math.max(8,scl(x))));if(!c)return false;x.drawImage(c,a.x0,a.y0,a.w,a.h);return true}
// forgatott alkatrész: a kép (box: -b..b) középpontja (cx,cy), méret 2·R méterben
function rot(x,f,cx,cy,R,ang){const c=spr(f,2*R,2*R,Math.min(160,Math.max(8,scl(x))));if(!c)return false;x.save();x.translate(cx,cy);if(ang)x.rotate(ang);x.drawImage(c,-R,-R,2*R,2*R);x.restore();return true}
const cl=(v,a,b)=>v<a?a:v>b?b:v;
function hot(a,scale,hb){const b=spr(a.f,a.w,a.h,scale);if(!b)return null;const k=a.f+'|'+b.width+'|h'+hb;let c=cget(k);if(c)return c;
 c=document.createElement('canvas');c.width=b.width;c.height=b.height;const g=c.getContext('2d');if(!g)return b;g.drawImage(b,0,0);g.globalCompositeOperation='source-atop';
 const u=hb/8,tx=(.55-a.x0)/a.w*c.width,ty=c.height/2,R=c.width*(.35+u*.5),gr=g.createRadialGradient(tx,ty,0,tx,ty,R);
 gr.addColorStop(0,`rgba(255,${90+u*150|0},${20+u*120|0},${(.35+u*.5).toFixed(3)})`);gr.addColorStop(.45,`rgba(230,${50+u*70|0},10,${(.22+u*.3).toFixed(3)})`);gr.addColorStop(1,'rgba(140,20,0,0)');
 g.fillStyle=gr;g.fillRect(0,0,c.width,c.height);cput(k,c);return c}
// v5.88: a fúrófej anyaga a szint szerint (rozsda/lyukak … olvadt erek) – csak a fej festett pixelein, fázisonként tárolva
function skn(a,scale,L){const b=spr(a.f,a.w,a.h,scale);if(!b||!W.LVS||L===3)return b;const k=a.f+'|'+b.width+'|s'+L;let c=cget(k);if(c)return c;
 c=document.createElement('canvas');c.width=b.width;c.height=b.height;const g=c.getContext('2d');if(!g)return b;g.drawImage(b,0,0);g.globalCompositeOperation='source-atop';
 const m=c.width/a.w;g.setTransform(m,0,0,m,-a.x0*m,-a.y0*m);try{LVS.skin(g,[[a.x0,a.y0,a.w,a.h]],L,0,{u:1,seed:9})}catch(e){}g.setTransform(1,0,0,1,0,0);cput(k,c);return c}
const COMP=['wheel','sprocket','roller','link','gear','light','shield','diesel','turbine','reactor','head0','head1','head2','head3','head4','head5','head6','head7'];
const OL='#1a1712';
/* v6.15 A: a lánctalp rajzának újrahasznosított pufferei (zero-GC) */
const UNITS0=[[-10.9,-7.15],[-5.75,-1.9]],GMAX=96,GPB=new Float32Array(2*GMAX),PO=new Float32Array(4),CX=new Float32Array(8),CZ=new Float32Array(8),CM=new Float32Array(8);let CN=0;
const clp=(v,a,b)=>v<a?a:v>b?b:v;
// a lánc s ívhossznyi pontja -> PO = [x, y, szög, q] (q ≥ 0: felső szakasz, -1: ív, -2: alsó szakasz)
function pos(s0,xr,xf,L2,Pm,r,cyT){let q=((s0%Pm)+Pm)%Pm;if(q<L2){PO[0]=xr+q;PO[1]=cyT-r;PO[2]=0;PO[3]=q;return}q-=L2;
 if(q<Math.PI*r){const a=-Math.PI/2+q/r;PO[0]=xf+r*Math.cos(a);PO[1]=cyT+r*Math.sin(a);PO[2]=a+Math.PI/2;PO[3]=-1;return}q-=Math.PI*r;
 if(q<L2){PO[0]=xf-q;PO[1]=cyT+r;PO[2]=Math.PI;PO[3]=-2;return}q-=L2;const a=Math.PI/2+q/r;PO[0]=xr+r*Math.cos(a);PO[1]=cyT+r*Math.sin(a);PO[2]=a+Math.PI/2;PO[3]=-1}
// az alsó szakasz emelkedése (m, fel +) az aktuális forgóváz töréspontjai közt, lineárisan
function offAt(lx){if(CN<2||lx<=CX[0]||lx>=CX[CN-1])return 0;for(let i=1;i<CN;i++)if(lx<=CX[i]){const a=CX[i-1],b=CX[i];return b>a?CZ[i-1]+(CZ[i]-CZ[i-1])*(lx-a)/(b-a):CZ[i]}return 0}
const VART={
 ok(){return !!(im('body')&&im('boiler'))},
 body(x,o){draw(x,ART.body);
  // éjjel / a mélyben a kabin ablakai meleg fénnyel világítanak; a legénységet a meglévő modul rajzolja az ablakokba
  if(o.lit2&&!(W.HATCH&&HATCH.on())){x.fillStyle='rgba(255,214,140,.32)';for(let i=0;i<3;i++)x.fillRect(-9.1+i*1.05,-1.2,.95,.9)}
  if(W.BG&&BG.crew)BG.crew(x,{ts:o.ts,act:o.act,hyd:o.hyd,lit2:o.lit2})},
 ok2(){for(const n of COMP)if(!im(n))return false;return true},
 ok3(){return VART.ok2()&&!!im('hull')&&!!im('boiler')},
 // pajzsos (TBM) hajótest: hengeres, a fúrófejnél kisebb átmérő; a kabin ablakaiban a legénység
 /* v6.14: MLAY.cur 1 = csak a kép + ablakfény (statikus réteg), 2 = csak a legénység (mozgó réteg) */
 hull(x,o){const L=W.MLAY?MLAY.cur:0;if(L===2){if(!im('hull'))return false}else{/* PixiJS 5. lépés: a testkép a Pixi-rétegen (js/gfxmach.js) */if(!(o.main&&W.GMACH&&GMACH.on)&&!draw(x,ART.hull))return false;
  if(o.lit2&&!(W.HATCH&&HATCH.on())){x.fillStyle='rgba(255,214,140,.32)';for(let i=0;i<3;i++)x.fillRect(-9.1+i*1.05,-1.2,.95,.9)}}
  if(L!==1&&W.BG&&BG.crew)BG.crew(x,{ts:o.ts,act:o.act,hyd:o.hyd,lit2:o.lit2});return true},
 shield(x){return draw(x,{f:'shield',x0:-4.8,y0:-1.8,w:3.35,h:3.6})},
 light(x,ox,oy){return draw(x,{f:'light',x0:ox-.05,y0:oy-.05,w:.9,h:.85})},
 // fúrófej: 8 előre rajzolt fázis egy 60°-os (6 vágóél) periódusra
 head(x,o){const P=Math.PI/3,ph=(((o.sp||0)%P)+P)%P,f=Math.floor(ph/P*8)%8,a={f:'head'+f,x0:-1.75,y0:-2,w:2.45,h:4};
  // izzó fém: a hő szerint a csúcs felől sötétvörös -> narancs -> sárgás fehér (feketetest-sugárzás), csak a fej festett pixelein
  // v5.88: fázisonként csak két izzó változat (közepes és fehéren izzó), átúsztatva – korábban mind a 9 hőfokozat külön
  // ~1 MB-os képet kapott (8 fázis × 9 = 72), és hűlés/melegedés közben folyamatosan újak készültek (akadozás mélyen)
  const sc=Math.min(160,Math.max(8,scl(x))),u=cl((o.heat||0)-.3,0,.9)/.9,c=o.ht!=null&&W.LVS?skn(a,sc,Math.max(0,Math.min(9,o.ht|0))):spr(a.f,a.w,a.h,sc);if(!c)return false;x.drawImage(c,a.x0,a.y0,a.w,a.h);
  if(u>.02){const lo=hot(a,sc,4),hi=u>.5?hot(a,sc,8):null,ga=x.globalAlpha;
   if(lo){x.globalAlpha=ga*Math.min(1,u/.5);x.drawImage(lo,a.x0,a.y0,a.w,a.h)}
   if(hi){x.globalAlpha=ga*(u-.5)/.5;x.drawImage(hi,a.x0,a.y0,a.w,a.h)}x.globalAlpha=ga}
  const ht=o.ht||0;if(ht>0&&typeof HDC!=='undefined'&&HDC[ht]){x.save();x.globalAlpha=.16;x.globalCompositeOperation='source-atop';x.fillStyle=HDC[ht][0]||HDC[ht];x.beginPath();x.ellipse(-1.6,0,1.6,1.85,0,-Math.PI/2,Math.PI/2);x.fill();x.restore()}
  return true},
 gear(x,sp){return rot(x,'gear',-11.4,.8,.75*.85,sp*.3)},
 // meghajtás: 2–3 dízel, 4 gázturbina (forgó szívótorok), 5–6 reaktor (pulzáló izzás)
 engine(x,o){const t=o.tier,ts=o.ts||0;
  if(t<4){if(!draw(x,{f:'diesel',x0:-12.45,y0:-3.4,w:3.15,h:2}))return false;
   // kipufogó füst
   for(let k=0;k<3;k++){const ph=(ts/1000*.8+k/3)%1;x.fillStyle=`rgba(70,72,76,${(.45*(1-ph)).toFixed(3)})`;x.beginPath();x.arc(-9.95-ph*.9,-3.4-ph*1.6,.15+ph*.5,0,7);x.fill()}
   return true}
  if(t===4){if(!draw(x,{f:'turbine',x0:-12.5,y0:-2.65,w:3.4,h:1.3}))return false;
   x.save();x.translate(-12.0,-1.95);x.rotate((o.sp||0)*1.4+ts/90);x.fillStyle='rgba(30,32,36,.75)';for(let i=0;i<8;i++){x.rotate(Math.PI/4);x.beginPath();x.moveTo(0,0);x.lineTo(.36,-.07);x.lineTo(.36,.07);x.closePath();x.fill()}x.fillStyle='#c9ced4';x.beginPath();x.arc(0,0,.08,0,7);x.fill();x.restore();return true}
  if(!draw(x,{f:'reactor',x0:-12.5,y0:-3.0,w:3.5,h:1.6}))return false;
  const c=t===6?'190,140,255':'90,200,255',pu=.5+.5*Math.sin(ts/400);x.fillStyle=`rgba(${c},${(.18+.18*pu).toFixed(3)})`;x.beginPath();x.ellipse(-10.75,-2.2,1.2,.5,0,0,7);x.fill();
  if(o.lw&&o.GL){const[a,b]=o.lw(-10.75,-2.2);o.GL.push({x:a,y:b,r:80,c,i:.3+.15*pu});if(o.lamp)o.lamp(a,b,55,.5)}return true},
 // lánctalp: illusztrált lánctagok, hajtó- és vezetőkerék, tartógörgők, futógörgők rugós-lengéscsillapítós felfüggesztéssel
 // v6.15 A: a futógörgők a független futómű (SUSP) elmozdulásával mozognak, a lengőkar szöge és a tekercsrugó összenyomódása ezt mutatja,
 // a lánc alsó szakasza a görgők pillanatnyi magasságát követi (egyik görgő sem válik el tőle). Zero-GC: előre lefoglalt pufferek, nincs closure.
 track(x,o){if(W.DMG&&DMG.trk())return false;const dep=o.dep||0,trk=o.trk||0,r=.45,cyT=1.55,sp0=.434,TV=W.THEMEDATA&&THEMEDATA.SUSPV;if(!TV)return false;
  const s=Math.min(160,Math.max(8,scl(x)));let lk=spr('link',1.2,.8,s*sp0);if(!lk)return false;if(W.TRK)try{lk=TRK.tint(lk)}catch(e){}
  const units=W.TRK?TRK.units():UNITS0,NW=TV.NW,G=TV.GAIN,wy0=cyT+TV.W_Y,WR=TV.W_R;let gn=0,wk=0;
  x.save();x.beginPath();x.rect(-13,-9+10.5*clp(dep*4,0,1),16,12);x.clip();x.translate(0,-dep*1.0);
  // a két forgóváz közti csuklós híd (a test alatt)
  {const a=units[0][1],b=units[1][0];x.fillStyle='#24221f';x.fillRect(a-.1,cyT-.5,b-a+.2,.34);x.strokeStyle=OL;x.lineWidth=.05;x.strokeRect(a-.1,cyT-.5,b-a+.2,.34);x.fillStyle='#4a4741';x.beginPath();x.arc((a+b)/2,cyT-.33,.13,0,7);x.fill()}
  for(let ui=0;ui<units.length;ui++){const xr=units[ui][0],xf=units[ui][1],L2=xf-xr,Pm=2*L2+2*Math.PI*r,N=Math.max(12,Math.round(Pm/sp0)),sp=Pm/N;
   // a görgők helye és elmozdulása -> a lánc alsó szakaszának töréspontjai (a forgóváz végein 0)
   CX[0]=xr;CZ[0]=0;for(let i=0;i<NW;i++){const k=wk+i;CX[i+1]=xr+TV.W_IN+i*(L2-2*TV.W_IN)/Math.max(1,NW-1);const z=W.SUSPB?SUSPB.z(k)*G:0;CZ[i+1]=Number.isFinite(z)?z:0;CM[i]=W.SUSP&&k<SUSP.n?SUSP.comp(k):.41}
   CX[NW+1]=xf;CZ[NW+1]=0;CN=NW+2;
   // alváz-gerenda
   x.fillStyle='#24221f';x.beginPath();x.rect(xr,cyT-.32,L2,.64);x.fill();x.strokeStyle=OL;x.lineWidth=.05;x.stroke();
   x.fillStyle='#4a4741';x.fillRect(xr+.3,cyT-.24,L2-.6,.1);
   // tartógörgő (középen)
   {const wx=(xr+xf)/2;x.strokeStyle=OL;x.lineWidth=.07;x.beginPath();x.moveTo(wx,cyT-r+.18);x.lineTo(wx,cyT-.3);x.stroke();rot(x,'roller',wx,cyT-r+.2,.17,trk/.17)}
   // lengőkarok + lengéscsillapítók (a görgők mögött): a kar a csuklóból a görgő agyáig – a szöge a rugóúttal változik
   x.lineCap='round';
   for(let i=0;i<NW;i++){const wx=CX[i+1],wy=wy0-CZ[i+1],px=wx-TV.ARM_DX,py=cyT+TV.ARM_DY,top=cyT-.3;
    x.strokeStyle=OL;x.lineWidth=.14;x.beginPath();x.moveTo(px,py);x.lineTo(wx,wy);x.stroke();x.strokeStyle='#6b675e';x.lineWidth=.08;x.beginPath();x.moveTo(px,py);x.lineTo(wx,wy);x.stroke();
    const mx=(px+wx)/2+.06,my=(py+wy)/2,hx=mx+.22,hy=top-.02;x.strokeStyle=OL;x.lineWidth=.11;x.beginPath();x.moveTo(mx,my);x.lineTo(hx,hy);x.stroke();
    x.strokeStyle='#c9a227';x.lineWidth=.07;x.beginPath();x.moveTo(hx,hy);x.lineTo(hx+(mx-hx)*.55,hy+(my-hy)*.55);x.stroke();
    x.strokeStyle='#d8dde2';x.lineWidth=.03;x.beginPath();x.moveTo(hx+(mx-hx)*.55,hy+(my-hy)*.55);x.lineTo(mx,my);x.stroke();
    x.fillStyle='#3a3834';x.beginPath();x.arc(px,py,.07,0,7);x.fill()}
   // lánctagok: a felső szakasz belóg, az alsó a görgőket követi
   for(let i=0;i<N;i++){pos(i*sp+trk,xr,xf,L2,Pm,r,cyT);let px=PO[0],py=PO[1],th=PO[2];const q=PO[3];
    if(q>=0)py+=.04*Math.sin(Math.PI*q/L2);else if(q===-2){const zo=offAt(px);py-=zo;th=Math.atan2((offAt(px+.05)-offAt(px-.05))/.1,-1)}
    x.save();x.translate(px,py);x.rotate(th);x.drawImage(lk,-.6*sp,-.4*sp,1.2*sp,.8*sp);x.restore();if(i%2===0&&gn<GMAX){GPB[2*gn]=px;GPB[2*gn+1]=py;gn++}}
   // futógörgők a lánc belső oldalán
   for(let i=0;i<NW;i++){const wx=CX[i+1],wy=wy0-CZ[i+1];rot(x,'wheel',wx,wy,WR,trk/.31);if(W.TRK)TRK.hub(x,wx,wy,WR)}
   // tekercsrugók (a görgők előtt): a felső rögzítéstől a görgő agya fölé – összenyomva rövidebb, sűrűbb és melegebb színű
   for(let i=0;i<NW;i++){const wx=CX[i+1],wy=wy0-CZ[i+1],ax=wx+TV.SPR_DX,ay=cyT+TV.SPR_TOP,bx=wx+.05,by=wy-TV.SPR_HUB,dx=bx-ax,dy=by-ay,ln=Math.hypot(dx,dy)||1e-6,nx=-dy/ln*TV.SPR_W,ny=dx/ln*TV.SPR_W,n=TV.SPR_N;
    x.strokeStyle=OL;x.lineWidth=.13;x.beginPath();x.moveTo(ax,ay);x.lineTo(bx,by);x.stroke();// rugóvezető rúd
    x.beginPath();x.moveTo(ax,ay);for(let k=1;k<n;k++){const f=k/n,sg=k%2?1:-1;x.lineTo(ax+dx*f+nx*sg,ay+dy*f+ny*sg)}x.lineTo(bx,by);
    x.lineWidth=.075;x.stroke();const ci=Math.round(clp(CM[i],0,1)*(TV.SPR_C.length-1));x.strokeStyle=TV.SPR_C[ci];x.lineWidth=.04;x.stroke();
    x.fillStyle='#3a3834';x.beginPath();x.arc(ax,ay,.06,0,7);x.fill();x.beginPath();x.arc(bx,by,.05,0,7);x.fill()}
   // hajtókerék (hátul) és vezetőkerék (elöl) feszítőrugóval
   rot(x,'sprocket',xr,cyT,.54,trk/.45);if(W.TRK)TRK.hub(x,xr,cyT,.54);
   x.strokeStyle=OL;x.lineWidth=.06;x.beginPath();for(let i=0;i<=10;i++){const qx=xf-.85+i*.06,qy=cyT+(i%2?.07:-.07);i?x.lineTo(qx,qy):x.moveTo(qx,qy)}x.stroke();x.strokeStyle='#b8432a';x.lineWidth=.03;x.stroke();
   rot(x,'wheel',xf,cyT,.5,trk/.46);if(W.TRK)TRK.hub(x,xf,cyT,.5);wk+=NW}
  if(W.TRK)try{TRK.glow(x,GPB,gn,o.ts)}catch(e){}
  x.restore();return true},
 boiler(x,o){draw(x,ART.boiler);
  // füst a kémény tetejéből
  const t=(o.ts||0)/1000;for(let k=0;k<5;k++){const ph=(t*.55+k/5)%1;x.fillStyle=`rgba(225,228,232,${(.5*(1-ph)).toFixed(3)})`;x.beginPath();x.arc(-10.96-ph*1.2,-4.5-ph*2.2,.22+ph*.7,0,7);x.fill()}}};
W.VART=VART;
VART.preload=()=>{im('body');im('boiler');COMP.forEach(im)};VART.preload();
})(typeof window!=='undefined'?window:globalThis);
