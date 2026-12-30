/* DrillUp Core Quest – nagy kijelző (laptop, asztali gép, nagy tábla) és kezdőbarát hazatérés.
   • DESK.ds(w,h): a világ ÉS a vászonra rajzolt kijelzők nagyítása a játéktér méretéből (telefonon 1, 1920×1080-on ~1,5, 4K-n 2).
     Így nagy képernyőn a gép, a terep és a feliratok arányosan nagyobbak, és a teljes felbontást kihasználja a rajz.
   • DESK.pt(px): koppintás-koordináta (CSS px) -> a rajz saját (nagyított) koordinátája. Minden vászon-találatvizsgálat ezt használja.
   • --uis CSS-változó: a kezelőpult, a műszerek és a gombok nagyítása (CSS zoom) ugyanígy az ablakméretből.
   • HAZA gomb: nagy, feliratos gomb a játéktéren, amikor a gép nincs a bázison. Első ránézésre érthető (ikon + „HAZA” + mit csinál),
     kevés üzemanyagnál / sérült páncélnál lüktet és figyelmeztet. A meglévő Felszín-kart (lvH) kapcsolja, a játéklogika nem változik. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('desk');
const cl=(v,a,b)=>v<a?a:v>b?b:v;
const DESK={s:1,u:1,
 // a játéktér mérete alapján (CSS px); kis lépésekben kerekítve, hogy átméretezéskor ne „remegjen” a kép
 ds(w,h){if(!(w>0&&h>0))return 1;const v=cl(Math.min(w/1000,h/560),1,2.2),r=Math.round(v*20)/20;if(r!==DESK.s||!DESK._ds){DESK._ds=1;try{document.documentElement.style.setProperty('--dss',String(r))}catch(e){}}DESK.s=r;return DESK.s},
 pt(p){return p/(DESK.s||1)},
 wide:false,wz:1,
 uis(){try{const w=W.innerWidth||0,h=W.innerHeight||0,wd=!!W.VMODE&&VMODE.wide(w,h);const v=wd?VMODE.content(w,h):Math.round(cl(Math.min(w/1000,h/620),1,2)*20)/20;
  /* v8.10: széles kijelző – menü balra, műszerfal jobbra (ui/screens/wide.css). A pult HTML-je is más, ezért váltáskor újrarajzol */
  {const z=wd?VMODE.zoom(w,h):1,de=document.documentElement;if(z!==DESK.wz||wd!==DESK.wide){const ch=wd!==DESK.wide;DESK.wz=z;DESK.wide=wd;if(W.TUB)TUB.fit();/* v8.38: a csövek a már friss széles / keskeny állapotból döntsenek, különben visszakeskenyítve eltűntek */de.style.setProperty('--wz',String(z));de.classList.toggle('wide',wd);if(ch&&DESK._set&&typeof view==='function')try{view()}catch(e){}}}/* laptopon (1366×768) már ~1,25×, 1920×1080-on ~1,55× */
  const g=Math.round(cl(Math.min(v,h/760),1,2)*20)/20;/* a jobb oldali műszeroszlop a magassághoz igazodik, hogy mind a 4 óra kiférjen */
  if(v!==DESK.u||g!==DESK.g||!DESK._set){DESK.u=v;DESK.g=g;DESK._set=1;document.documentElement.style.setProperty('--uis',String(v));document.documentElement.style.setProperty('--uisG',String(g));document.documentElement.classList.toggle('dsk',v>1.04)}}catch(e){}},
 // ---- HAZA gomb ----
 el:null,fullNow:false,
 /* v7.28: tele a raktér (HUDDATA.FULL_K) – ilyenkor a Depó gomb villog, a föld alatt a HAZA gomb is */
 full(){try{const H=W.HUDDATA,c=typeof cap==='function'?cap():0;if(!H||!(c>0)||typeof cargoKg!=='function')return false;const k=cargoKg()/c;return Number.isFinite(k)&&k>=H.FULL_K}catch(e){return false}},
 flash(){const f=DESK.fullNow=DESK.full();try{const H=W.HUDDATA,nb=document.querySelectorAll('#nv .du-btn--nav');for(let i=0;i<nb.length;i++){const on=f&&H&&i===H.NAV_DEPOT_I;if(nb[i].classList.contains('nvFull')!==on)nb[i].classList.toggle('nvFull',on)}const hb=DESK.el;if(hb&&hb.classList.contains('hFull')!==f)hb.classList.toggle('hFull',f)}catch(e){}return f},
 want(){try{if(typeof S==='undefined'||(W.CIN&&CIN.on)||document.getElementById('mm'))return false;if(document.body.getAttribute('data-tab')&&document.body.getAttribute('data-tab')!=='0')return false;
  const away=S.depth>1.5||(typeof base==='function'&&!base());return !!away}catch(e){return false}},
 urg(){try{const fl=FRNG.lvl(),hp=S.hp/100;if(fl<.15||hp<.25)return 2;if(fl<.3||hp<.45)return 1}catch(e){}return 0},
 ui(){const st=document.getElementById('stage');if(!st)return;let b=document.getElementById('homeBig');
  if(!b){b=document.createElement('button');b.id='homeBig';b.className='du-btn du-btn--primary';b.type='button';
   b.innerHTML='<svg viewBox="0 0 32 32" aria-hidden="true"><path class="hR" d="M4 15 16 5l12 10"/><path class="hW" d="M8 13v13h16V13"/><path class="hD" d="M14 26v-7h4v7"/><path class="hA" d="M16 30v-8m-3.5 3 3.5-3.5 3.5 3.5"/></svg><span class="hT"><b>HAZA</b><small>vissza a bázisra</small></span>';
   b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();try{if(typeof lvH==='function')lvH(e)}catch(_){}DESK.paint(true)});
   st.appendChild(b);DESK.el=b}
  DESK.el=b;const on=DESK.want();b.style.display=on?'':'none';DESK.flash();if(on)DESK.paint();
  /* v5.96: a gomb teteje és bal széle vászon-koordinátában (¼ mp-enként, nem képkockánként) – a mélységskála e fölött ér véget */
  DESK.hb=null;if(on){try{const cv=document.getElementById('cv');if(cv){const r=b.getBoundingClientRect(),c=cv.getBoundingClientRect(),k=c.width>0&&cv.clientWidth>0?c.width/cv.clientWidth:1,ds=(DESK.s||1)*k;
   if(r.height>0)DESK.hb={y:(r.top-c.top)/ds,x:(r.left-c.left)/ds,x2:(r.right-c.left)/ds}}}catch(e){}}},
 paint(force){const b=DESK.el;if(!b)return;let go=false;try{go=S.st==='H'}catch(e){}const u=go?0:DESK.urg(),fu=!go&&DESK.fullNow,k=(go?'g':'i')+u+(fu?'f':'');if(!force&&b._k===k)return;b._k=k;
  b.classList.toggle('go',go);b.classList.toggle('u1',u===1);b.classList.toggle('u2',u===2);
  const t=b.querySelector('b'),s=b.querySelector('small');if(!t||!s)return;
  if(go){t.textContent='ÚTON HAZA';s.textContent='koppints: megállás'}
  else if(u===2){t.textContent='HAZA!';s.textContent='kevés üzemanyag / sérült páncél'}
  else if(fu){t.textContent='HAZA';s.textContent='tele a raktér'}/* v7.28 */
  else if(u===1){t.textContent='HAZA';s.textContent='ideje visszafordulni'}
  else{t.textContent='HAZA';s.textContent='vissza a bázisra'}
  b.setAttribute('aria-label',t.textContent+' – '+s.textContent)}
};
W.DESK=DESK;
if(typeof document!=='undefined'){
 DESK.uis();W.addEventListener&&W.addEventListener('resize',()=>DESK.uis());
 if(W.on){let acc=0;on('frame',dt=>{acc+=dt||0;if(acc<.25)return;acc=0;DESK.uis();try{DESK.ui()}catch(e){}})}
}
})(typeof window!=='undefined'?window:globalThis);
