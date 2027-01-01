/* DrillUp Core Quest – telefonos simaság és kezelőpult-méret.
   • Képkocka-korlát: 120/144 Hz-es kijelzőn a játék nem rajzol képkockánként (az kétszer-háromszor annyi munka, melegedés, akadás),
     hanem egyenletes 60 fps-sel (vagy kímélő módban 30-cal). Időgyűjtős ütemezés: 90 Hz-en is valóban 60 fps lesz, nem 45.
     A minőségszabályzó (Gov) így a valós rajzolási időt méri – 120 Hz-en eddig a lassú képkocka is „gyorsnak” tűnt neki.
   • Kezelőpult mérete (Beállítások): Automatikus / Kisebb / Normál / Nagy / Extra nagy. Automatikusan telefonon nagyobb (≈1,15×),
     nagyobb joystick, gombok és mérőórák. CSS zoom (ugyanaz a technika, mint a nagy kijelzős nagyítás) – a joystick érintése a valós méretből számol.
   • A joystick árnyék-szűrője (minden mozdulatnál újrafestette az egész kart) és a lángcsík szélesség-animációja lekerül.
   • A játéktér fölötti elemekről lekerül a háttér-elmosás (backdrop-filter): mozgó vászon fölött Androidon képkockánként újra kell mosni.
   Beállítások: S.set.fps (60 | 30 | 0 = a kijelző saját frissítése, null = automatikus), S.set.uiz ('a' | szám). */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('mobfit');
const cl=(v,a,b)=>v<a?a:v>b?b:v,L=(hu,en)=>W.I18N&&I18N.lang!=='hu'?en:hu;
/* v7.20 R1 (docs/TERV_asvany_meleg_mentes.md 2.): nyugalmi képfrissítés. Ha a kép nem változik – a gép áll (S.st 'idle'), nem zuhan,
   nincs íves forduló, rácsos célzás, filmjelenet vagy diagnosztikai mérés, és REST.IDLE_MS óta nem mozdult és nem érkezett érintés,
   egér, görgő vagy billentyű –, a világ legfeljebb REST.FPS-sel rajzolódik; az első mozdulatra azonnal visszavált. A fizika a fix
   lépéssel fut tovább, csak a rajzolás ritkul (melegedés: állva a GPU a másodperc 65–80%-ában dolgozott). H2: a rajzolt képkockák
   száma (MOB.fr) és ebből a nyugalmiak (MOB.frR) – a napló percenkénti állapotképe olvassa és nullázza. */
const REST=Object.freeze({FPS:30,IDLE_MS:1500});
/* v8.46: takarékos mód (SAVC, data/saver.js): ha rég nem nyúlt senki a telefonhoz, fúrás közben is ritkul a rajz (MOB.sv = kép/mp, 0: nincs). Zuhanás, jelenet, mérés és
   lenyomva tartott gomb közben nem él; az első érintésre azonnal vége. A játék ugyanúgy halad. */
const MOB={acc:0,last:0,kk:false,z0:null,rs:false,inT:0,mvT:0,sv:0,dn:false,fr:0,frR:0,REST,
 rest(ts){let t=+ts;if(!(t>0))t=0;try{if(S.st!=='idle'||(W.NET&&NET.falling)||(W.ARC&&ARC.pl)||(W.GRN&&GRN.act)||(W.CIN&&CIN.on)||(W.DIAG&&DIAG.busy)||(W.DLF&&DLF.busy())){MOB.mvT=t;return false}}catch(e){return false}
  if(MOB.mvT>t||MOB.inT>t){MOB.mvT=t;MOB.inT=t}return t-MOB.mvT>=REST.IDLE_MS&&t-MOB.inT>=REST.IDLE_MS},
 save(ts){const t=+ts,C=W.SAVC;if(!C||!(t>0)||MOB.dn)return 0;try{if((W.NET&&NET.falling)||(W.CIN&&CIN.on)||(W.DOOM&&DOOM.on())||(W.GMO&&GMO.on)||(W.INTRO&&INTRO.on)||(W.EPI&&EPI.on)||(W.FLIP&&FLIP.on)||(W.DIAG&&DIAG.busy)||(W.DLF&&DLF.busy())||(W.MMD&&MMD.mode))return 0;return C.fps((t-MOB.inT)/1e3,S.st!=='idle',!!(W.HEAT&&W.HEAT.hot),W.SAVERD)}catch(e){return 0}},
 // a rajz felső határa nyugalomban vagy takarékos módban (kép/mp)
 lim(){return MOB.sv>0?MOB.rs?Math.min(MOB.sv,REST.FPS):MOB.sv:REST.FPS},
 // a bemenet ideje (érintés, egér, görgő, billentyű): az első mozdulatra azonnal teljes képfrissítés
 poke(){try{MOB.inT=W.performance&&performance.now?performance.now():0}catch(e){}},
 fps(){try{const r=S.set&&S.set.fps;if(r==null&&MOB.half())return 30;/* v8.34: a 60-as fokozat „kijelző saját” mellett is él, és a meleg telefon is ide vált */if(!r&&!(W.NET&&NET.falling)&&(W.Gov&&Gov.c60&&Gov.mode==='a'||W.HEAT&&W.HEAT.hot))return 60;const v=+r;return v===0?0:v===30?30:60}catch(e){return 60}},
 /* v6.12: automatikus képfrissítés (alapbeállítás): ha a minőség-szabályozó már a legalacsonyabb fokozat alá is lelépett (lassú telefon),
    a világ 30 fps-sel rajzolódik (fele annyi munka); a fizika fix lépésben fut tovább. Ilyenkor a szabályozó a valódi munkaidőt méri (draw). */
 /* v7.25.2 F1: zuhanás közben a 30 fps-es tartalék nem érvényes (álló szabály: 120 fps zuhanás közben) – a takarékos szint megmarad,
    és a zuhanás végén visszaáll; zuhanás közben a szabályozó nem is lép rá (Gov.frame) */
 half(){try{return S.set.fps==null&&!!W.Gov&&Gov.mode==='a'&&Gov.lr>=1&&!(W.NET&&NET.falling)}catch(e){return false}},
 // egy képkocka ideje (ms); 0 = nincs korlát
 period(){let f=MOB.fps();if(MOB.rs||MOB.sv>0){const l=MOB.lim();f=f>0?Math.min(f,l):l}return f>0?1000/f:0},
 // a rajzolóciklus elején: rajzoljon-e most (időgyűjtős – a kihagyott idő nem vész el)
 /* v7.91: a nézet újraépítése után (view()) a következő képkocka kihagyás nélkül rajzol */
 kick(){MOB.kk=true},
 due(ts){const r=MOB.rest(ts),v=MOB.save(ts),ch=r!==MOB.rs||v!==MOB.sv;MOB.rs=r;MOB.sv=v;const p=MOB.period();if(W.REV&&REV.need())MOB.kk=true;if(!p){MOB.kk=false;MOB.fr++;return true}if(MOB.kk){MOB.kk=false;MOB.acc=0;MOB.last=ts;MOB.fr++;if(MOB.rs||MOB.sv)MOB.frR++;return true}if(ch){MOB.acc=p;MOB.last=ts}/* váltáskor azonnal rajzol, torlódás nélkül */const d=MOB.last?ts-MOB.last:p;MOB.last=ts;if(!(d>=0&&d<1000)){MOB.acc=p;}else MOB.acc=Math.min(MOB.acc+d,p*3);if(MOB.acc<p-1.5)return false;MOB.acc-=p;MOB.fr++;if(MOB.rs||MOB.sv)MOB.frR++;return true},
 coarse(){try{return !!(W.matchMedia&&W.matchMedia('(pointer:coarse)').matches)}catch(e){return false}},
 /* telefonon nagyobb (a szélességhez igazítva, hogy a pult elemei kiférjenek): 427 px-en ≈1,15×, 371 px alatt 1× */
 auto(){/* v5.83: a fedélzeti konzol (drillui.js) eleve telefonra méretezett – nagy joystick, egyforma órák, ≥42 px-es gombok –, így alapból nincs nagyítás */if(W.CDK)return 1;const w=W.innerWidth||0,h=W.innerHeight||0;if(!MOB.coarse()||!(w>0)||w>560||h<640)return 1;return Math.round(cl(w/371,1,1.15)*100)/100},
 z(){let v;try{v=S.set&&S.set.uiz}catch(e){}if(v==null||v==='a')return MOB.auto();const n=+v;return isFinite(n)?cl(n,.8,1.5):1},
 apply(){if(typeof document==='undefined'||!document.documentElement||!document.documentElement.style)return;const de=document.documentElement,dsk=de.classList&&de.classList.contains('dsk'),z=dsk?1:MOB.z();
  if(z===MOB.z0)return;MOB.z0=z;de.style.setProperty('--uiz',String(z));if(de.classList)de.classList.toggle('uiz',Math.abs(z-1)>.01);if(W.JOY)JOY.w=0;/* a joystick újramérje magát */},
 set(k,v){try{S.set[k]=v;if(k==='fps'&&W.Gov)Gov.c60=0;save()}catch(e){}MOB.z0=null;MOB.apply();try{view()}catch(e){}},
 // a Beállítások lapra
 setHTML(){let s={};try{s=S.set||{}}catch(e){}const u=s.uiz==null?'a':String(s.uiz),f=s.fps==null?'a':+s.fps,o=(v,n,c)=>`<option ${c===v?'selected':''} value="${v}">${n}</option>`;
  return`<div style="margin-top:10px">Kezelőgombok mérete<select onchange="MOB.set('uiz',this.value==='a'?'a':+this.value)">${o('a',L('Automatikus','Automatic'),u)}${o('0.9',L('Kisebb','Smaller'),u)}${o('1','Normál (eredeti)',u)}${o('1.15',L('Nagy','Large'),u)}${o('1.25','Extra nagy',u)}</select></div>
  <div style="margin-top:10px">Képfrissítés <small style="display:block;font-weight:400;opacity:.8">${L('Automatikus: lassú telefonon 30 fps. 60 fps: ajánlott, sima. 30 fps: akkumulátorkímélő. Kijelző saját: 120 Hz+, sok munka; ha a telefon melegszik vagy nem bírja, 60 fps-re vált.','Automatic: 30 fps on slow phones. 60 fps: recommended, smooth. 30 fps: saves battery. Display native: 120 Hz+, heavy load; switches to 60 fps when the phone gets warm or cannot keep up.')}</small><select onchange="MOB.set('fps',this.value==='a'?null:+this.value)">${o('a',L('Automatikus','Automatic'),String(f))}${o('60','60 fps',String(f))}${o('30',L('30 fps (kímélő)','30 fps (saver)'),String(f))}${o('0',L('Kijelző saját (120 Hz+)','Display native (120 Hz+)'),String(f))}</select></div>`}
};
W.MOB=MOB;
if(typeof document!=='undefined'&&document.addEventListener){try{const pk=()=>MOB.poke(),o={capture:true,passive:true};for(const ev of['pointerdown','pointermove','wheel','keydown','touchstart'])document.addEventListener(ev,pk,o);/* v8.46: a nyomva tartott gomb jelenlét */document.addEventListener('pointerdown',()=>{MOB.dn=true},o);for(const ev of['pointerup','pointercancel'])document.addEventListener(ev,()=>{MOB.dn=false;MOB.poke()},o);document.addEventListener('visibilitychange',()=>{MOB.dn=false;MOB.poke()})}catch(e){}}
if(typeof document!=='undefined'&&document.createElement){try{const st=document.createElement('style');st.textContent=
 /* a játéktér fölött nincs háttér-elmosás (mozgó vászon fölött drága); helyette kicsit sötétebb háttér */
 '#top,#toast,.dock,#cinBtn,#pnBtn,#lgBtn,#lecBtn,#ckBtn,#rgBtn,#relCard{-webkit-backdrop-filter:none!important;backdrop-filter:none!important}'+
 '#cinBtn,#pnBtn,#lgBtn,#lecBtn,#ckBtn,#rgBtn{background-color:rgba(10,12,14,.74)}'+
 /* joystick: a gomb saját rétegen mozog (nem festi újra a kart), a drága árnyék-szűrő helyett egyszerű árnyék; a lángcsík szélessége nem animálódik képkockánként */
 '.joy{filter:none!important;border-radius:50%;box-shadow:0 4px 10px rgba(0,0,0,.5)}.joy .jK{will-change:transform}'+
 /* kezelőpult-méret (telefonon); a gombok alsó távolsága a pult valós magasságához igazodik */
 'html.uiz .dock.hudB,html.uiz .gauges.hudR,html.uiz #stage #cinBtn,html.uiz #stage #ckBtn,html.uiz #stage #pnBtn,html.uiz #stage #rgBtn,html.uiz #stage #lgBtn,html.uiz #stage #lecBtn,html.uiz #homeBig{zoom:var(--uiz,1)}'+
 'html.uiz #stage #cinBtn,html.uiz #stage #ckBtn,html.uiz #stage #pnBtn,html.uiz #stage #rgBtn,html.uiz #stage #lgBtn,html.uiz #stage #lecBtn{bottom:calc(var(--hb,0px) / var(--uiz,1) + 34px)!important}'+
 'html.uiz #homeBig{bottom:calc(var(--hb,0px) / var(--uiz,1) + 14px)}';
 (document.head||document.body).appendChild(typeof LAYER==='function'?LAYER(st):st)}catch(e){}}
if(W.addEventListener)W.addEventListener('resize',()=>{MOB.z0=null;try{MOB.apply()}catch(e){}});
if(W.on){let t=1;on('frame',dt=>{t+=dt||0;if(t<.5)return;t=0;try{MOB.apply()}catch(e){}})}
})(typeof window!=='undefined'?window:globalThis);
