/* DrillUp Core Quest – szabad nézelődés a világban (ujjal, egérrel, billentyűzettel).
   • Egy ujj / egér húzása: a kamera oldalra és fel-le mozog (tájékozódás a felszínen, a járatokban, a magasban).
   • Két ujj csippentése / egérgörgő (laptopon a touchpad csippentése is): közelítés és távolítás az ujjak / az egér helye körül.
     v7.19 (tulajdonosi jóváhagyás, docs/TERV_depo_kamera.md 2. pont): a távolítás ÖSSZESÍTVE (kamera × nézelődés, LOOK.cz × LOOK.z) legalább
     ZMIN_TOT (0,5×; a kirajzolt terület legfeljebb a normál nézet 4-szerese); gyenge minőségen a régi, szigorúbb határ (közepes 0,5×, alap 0,6×)
     marad. Távoli nézetben (0,55×) így alig lehet tovább távolítani, közeli kamerában (2×) 0,25×-ig. Legnagyobb közelítés 3×.
     LOOK.cz = a ténylegesen kirajzolt kameraszorzó (az index.html drawF() írja; Dioráma módban CAM_Z-vel és CAM_ZMAX-szal), előtte CAM.zoom().
   • v7.19: a húzás legfeljebb PAN_K (1,5; tulajdonosi döntés) képernyőnyire viheti a képet a géptől (a látható képhez mérve, LIM felső korláttal) – mélyről a felszín
     nem húzható be, így a felszíni darabkészlet nem töltődik fel a mélyben. A távoli tájékozódásra a minitérkép való.
   • Billentyűzet: + / − nagyít / távolít, 0: azonnal vissza alapállásba.
   • Dupla koppintás a világon: azonnal vissza alapállásba (nem kell kivárni az 5 mp-et).
   • Ha 4,5 mp-ig nem nyúlsz hozzá, a kamera finoman visszaáll alapállásba (a gép a kép közepén, eredeti nagyítás).
   • Felfedező-jelölés: nézelődés közben a radar halvány „?” jellel mutatja a gép 160–450 m-es körzetében lévő, még fel nem fedezett üregeket.
   • A kamera a rajzolás ELŐTT módosul, így a nagyított / eltolt nézetben is minden kirajzolódik.
     A világra koppintás nagyított nézetben is a helyére talál: LOOK.map() a koppintás helyét a nagyításon át számolja át.
   Az index.html drawF() olvassa: LOOK.z (nagyítás), LOOK.px / LOOK.py (a kamera eltolása a rajz egységeiben). */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('look');
const cl=(v,a,b)=>v<a?a:v>b?b:v;
const LOOK={z:1,px:0,py:0,zo:1,W0:0,H0:0,last:0,gt:0,IDLE:4500,MAX:3,LIM:6000,PAN_K:1.5,ZMIN_TOT:.5,cz:0,pts:new Map(),g:null,hinted:false,fast:false,tp:null,R0:160,R1:450,
 // a legnagyobb távolítás: összesítve (kamera × nézelődés) legalább ZMIN_TOT, gyengébb minőségen a régi, szigorúbb határ (kitávolítva sokkal nagyobb terület rajzolódik);
 // legfeljebb 1 (a nézelődés magától sosem nagyít); hibás kameraérték -> 1
 minZ(){const q=W.Gov&&Gov.q!=null?Gov.q:2,f=q>=2?.4:q===1?.5:.6,t=f>LOOK.ZMIN_TOT?f:LOOK.ZMIN_TOT;let c=LOOK.cz;if(!(c>1e-6&&c<1e6))try{c=W.CAM&&CAM.zoom?+CAM.zoom():1}catch(e){c=1}if(!(c>1e-6&&c<1e6))c=1;const m=t/c;return m<1?m:1},
 // eltér-e az alapállástól
 active(){return Math.abs(LOOK.z-1)>.004||Math.abs(LOOK.px)>.5||Math.abs(LOOK.py)>.5},
 // közvetlenül egy húzás / csippentés után a felengedés ne számítson koppintásnak
 busy(){return Date.now()-LOOK.gt<350},
 // koppintás (DESK.pt egységben) -> a világ rajzának egysége (ebben vannak a koppintási téglalapok)
 map(px,py){const z=(LOOK.z||1)*(W.CAM&&CAM.z>1?CAM.z:1);return[px/z,py/z]}, // v5.99: a közeli kamera (CAM.z > 1) nagyítását is átszámolja
 // csak a Fúrás fülön, menü / fúrótorony / kisfilm / bevezető nélkül
 ok(){try{if(typeof tab!=='undefined'&&tab!==0)return false;if(document.querySelector&&document.querySelector('#mm'))return false;if(W.RIG&&RIG.isOpen)return false;if(W.CIN&&CIN.on)return false;if(W.INTRO&&INTRO.on)return false;if(W.CUT&&CUT.on)return false;return true}catch(e){return false}},
 mark(){LOOK.last=LOOK.gt=Date.now();LOOK.fast=false;if(!LOOK.hinted){LOOK.hinted=true;try{if(!localStorage.getItem('drillup.lookhint')){localStorage.setItem('drillup.lookhint','1');toast('{i:lens} Nézelődés: húzással oldalra és fel-le, csippentéssel vagy görgővel nagyítás – 5 mp után a kamera magától visszaáll.')}}catch(e){}}},
 // a kép „közepe” (a vászonhoz képest): vízszintesen a vászon közepe, függőlegesen a kijelzősáv fölötti rész közepe
 C(){return[LOOK.W0/2,Math.max(60,(LOOK.H0-(W.HUDB||0))/2)]},
 // v7.19: a húzás határa a látható képhez mérve (PAN_K képernyő a rajz egységeiben: W0 / zo, H0 / zo), legfeljebb LIM; az első képkocka előtt (W0 = H0 = 0) LIM; nem véges érték -> 0
 clampP(){const zo=LOOK.zo>1e-6&&LOOK.zo<1e6?LOOK.zo:1,L=LOOK.LIM;let lx=LOOK.PAN_K*LOOK.W0/zo,ly=LOOK.PAN_K*LOOK.H0/zo;if(!(lx>0&&lx<L))lx=L;if(!(ly>0&&ly<L))ly=L;
  const x=LOOK.px,y=LOOK.py;LOOK.px=x===x?cl(x,-lx,lx):0;LOOK.py=y===y?cl(y,-ly,ly):0},
 // húzás: a világ az ujjal együtt mozog
 pan(dx,dy){const s=(LOOK.zo||1)*(W.ZM&&ZM.az>1?ZM.az:1);/* v8.34: a ránagyított gépnél is az ujjal együtt */LOOK.px+=dx/s;LOOK.py+=dy/s;LOOK.clampP();LOOK.mark()},
 // nagyítás r-szeresére az (sx,sy) képernyőpont körül: a pont alatti világpont helyben marad
 zoomAt(r,sx,sy){if(!(r>0))return;const z0=LOOK.z,z1=cl(z0*r,Math.min(z0,LOOK.minZ()),LOOK.MAX);if(z1===z0)return;const zo0=LOOK.zo||1,zo1=zo0*z1/z0,[cx,cy]=LOOK.C(),q=(1/zo1-1/zo0)/(W.ZM&&ZM.az>1?ZM.az:1);
  LOOK.px+=(sx-cx)*q;LOOK.py+=(sy-cy)*q;LOOK.z=z1;LOOK.zo=zo1;LOOK.clampP();LOOK.mark()},
 // billentyűzet: nagyítás a kép közepe körül
 key(r){if(!LOOK.ok())return false;const[cx,cy]=LOOK.C();LOOK.zoomAt(r,cx,cy);return true},
 // gyors visszaállás (dupla koppintás, 0 billentyű)
 home(){if(!LOOK.active())return false;LOOK.fast=true;LOOK.last=0;return true},
 reset(){LOOK.z=1;LOOK.px=LOOK.py=0;LOOK.g=null;LOOK.fast=false;LOOK.pts.clear()},
 // képkockánként: tétlenség után sima visszaállás; ha a minőség közben csökkent, a távolítás is visszajön a határig
 frame(dt){if(!LOOK.ok()){if(LOOK.active()||LOOK.pts.size)LOOK.reset();return}
  const k=Math.min(1,(dt||.016)*(LOOK.fast?9:3.2)),mz=LOOK.minZ();if(LOOK.z<mz-.001)LOOK.z+=(mz-LOOK.z)*Math.min(1,(dt||.016)*4);
  if(!(LOOK.z>0&&LOOK.z<=LOOK.MAX))LOOK.z=1;LOOK.clampP();/* v7.19: forgatás, átméretezés, kameraváltás után is a határon belül (két összehasonlítás, foglalás nélkül) */
  if(LOOK.pts.size||!LOOK.active()||Date.now()-LOOK.last<LOOK.IDLE)return;
  LOOK.z+=(1-LOOK.z)*k;LOOK.px+=(0-LOOK.px)*k;LOOK.py+=(0-LOOK.py)*k;if(!LOOK.active()){LOOK.z=1;LOOK.px=LOOK.py=0;LOOK.fast=false}},
 // ---- felfedező-jelölés (a kijelzők rétegén) ----
 marks(V){if(!LOOK.active()||!W.CAV||!CAV.near||!V||!V.SX||!V.SY||V.rx==null||typeof S==='undefined')return 0;if(W.ZM&&ZM.z>1.02)return 0;if(W.CAM&&CAM.z<.99)return 0;
  const x=V.x,K=V.K||10,k=(LOOK.zo||1)/((W.DESK&&DESK.s)||1),c0x=V.SX(V.rx),c0y=V.SY(V.ry),mX=h=>V.rx+(h/k-c0x)/K,mY=h=>V.ry+(h/k-c0y)/K;
  const x0=Math.max(S.x-LOOK.R1,mX(-30)),x1=Math.min(S.x+LOOK.R1,mX(V.w+30)),d0=Math.max(3,mY(-30),S.depth-LOOK.R1),d1=Math.min(mY(V.h+30),S.depth+LOOK.R1);if(!(x1>x0&&d1>d0))return 0;
  const F=CAV.found?CAV.found():{},t=(V.ts||Date.now())/1e3;let n=0;
  for(const c of CAV.near(x0,x1,d0,d1)){if(F[c.id])continue;const dist=Math.hypot(c.x-S.x,c.d-S.depth);if(dist<LOOK.R0||dist>LOOK.R1)continue;
   const hx=V.SX(c.x)*k,hy=V.SY(c.d)*k;if(hx<-40||hx>V.w+40||hy<-40||hy>V.h+40)continue;n++;
   const r=cl(Math.min(c.rx,c.ry)*K*k*.8,9,34),a=.35+.2*Math.sin(t*2.4+c.x);x.save();x.globalAlpha=a;x.strokeStyle='#7fe8d0';x.lineWidth=1.5;if(x.setLineDash)x.setLineDash([4,4]);
   x.beginPath();x.arc(hx,hy,r,0,6.2832);x.stroke();if(x.setLineDash)x.setLineDash([]);x.globalAlpha=a+.25;x.fillStyle='#bffff0';x.font='bold 13px "JetBrains Mono",ui-monospace,monospace';x.textAlign='center';x.fillText('?',hx,hy+4.5);
   x.font='11px "IBM Plex Sans",system-ui,sans-serif';x.fillText('~'+Math.round(dist/10)*10+' m',hx,hy+r+11);x.textAlign='left';x.restore()}
  return n},
 // ---- bemenet ----
 rel(e){const c=document.getElementById&&document.getElementById('cv'),r=c?c.getBoundingClientRect():{left:0,top:0};const D=W.DESK&&DESK.pt?DESK.pt:v=>v;return[D(e.clientX-r.left),D(e.clientY-r.top)]},
 gest(){const p=[...LOOK.pts.values()];if(p.length>=2){const a=p[0],b=p[1];return{n:2,d:Math.max(10,Math.hypot(a[0]-b[0],a[1]-b[1])),m:[(a[0]+b[0])/2,(a[1]+b[1])/2]}}const a=p[0];return a?{n:1,d:0,m:[a[0],a[1]]}:null},
 down(e){if(!LOOK.ok())return;LOOK.pts.set(e.pointerId,LOOK.rel(e));const g=LOOK.gest();LOOK.g=g?{n:g.n,d:g.d,m:g.m,s:g.m.slice(),go:g.n>1,mt:g.n>1}:null;try{e.target.setPointerCapture&&e.target.setPointerCapture(e.pointerId)}catch(_){}},
 move(e){if(!LOOK.pts.has(e.pointerId))return;LOOK.pts.set(e.pointerId,LOOK.rel(e));const g=LOOK.gest(),o=LOOK.g;if(!g||!o)return;
  if(g.n!==o.n){LOOK.g={n:g.n,d:g.d,m:g.m,s:g.m.slice(),go:true,mt:true};return}
  // egy ujj: csak 8 px elmozdulás után indul (a koppintás 9 px-ig koppintás marad)
  if(!o.go){if(Math.hypot(g.m[0]-o.s[0],g.m[1]-o.s[1])<8)return;o.go=true;o.mt=true;o.m=g.m}
  if(g.n>=2)LOOK.zoomAt(g.d/o.d,g.m[0],g.m[1]);
  LOOK.pan(g.m[0]-o.m[0],g.m[1]-o.m[1]);o.d=g.d;o.m=g.m;if(e.cancelable)e.preventDefault()},
 up(e){if(!LOOK.pts.has(e.pointerId))return;const o=LOOK.g;LOOK.pts.delete(e.pointerId);if(o&&o.go)LOOK.mark();
  // dupla koppintás (két mozdulat nélküli, egyujjas koppintás 350 ms-on belül, közel egymáshoz) -> azonnal alapállás
  if(o&&!o.mt&&o.n===1&&!LOOK.pts.size){const n=Date.now(),p=LOOK.tp;if(p&&n-p.t<350&&Math.hypot(o.s[0]-p.x,o.s[1]-p.y)<30){LOOK.tp=null;LOOK.home()}else LOOK.tp={t:n,x:o.s[0],y:o.s[1]}}
  const g=LOOK.gest();LOOK.g=g?{n:g.n,d:g.d,m:g.m,s:g.m.slice(),go:true,mt:true}:null},
 wheel(e){if(!LOOK.ok())return;e.preventDefault();const[sx,sy]=LOOK.rel(e),dy=e.deltaMode===1?e.deltaY*16:e.deltaY;LOOK.zoomAt(Math.exp(-cl(dy,-240,240)*(e.ctrlKey?.01:.0018)),sx,sy)}
};
W.LOOK=LOOK;
if(typeof document!=='undefined'&&document.addEventListener){
 const isCv=e=>e.target&&e.target.id==='cv';
 document.addEventListener('pointerdown',e=>{if(isCv(e))LOOK.down(e)},true);
 document.addEventListener('pointermove',e=>{if(LOOK.pts.size)LOOK.move(e)},{capture:true,passive:false});
 document.addEventListener('pointerup',e=>LOOK.up(e),true);
 document.addEventListener('pointercancel',e=>LOOK.up(e),true);
 document.addEventListener('wheel',e=>{if(isCv(e))LOOK.wheel(e)},{capture:true,passive:false});
 // a böngésző ne görgessen / nagyítson az oldalon, amikor a világot húzod
 try{const st=document.createElement('style');st.textContent='#cv{touch-action:none}';(document.head||document.body).appendChild(typeof LAYER==='function'?LAYER(st):st)}catch(e){}}
if(W.on){on('frame',dt=>{try{LOOK.frame(dt)}catch(e){if(W.DBG)DBG.err='look: '+(e.message||e)}});
 on('hud',V=>{try{LOOK.marks(V)}catch(e){if(W.DBG)DBG.err='look-jel: '+(e.message||e)}})}
})(typeof window!=='undefined'?window:globalThis);
