/* Drill Up – v6.12: IRÁNYGOMB-BLOKK (a forgó választókapcsoló / joystick helyett).
   A pult bal oldali mezőjét négy dombornyomott gomb tölti ki: felül [up] FEL teljes szélességben, alatta [down] LE, legalul [left] és [play].
   • Koppintás: a gép arra indul, és megy tovább (rögzítve); a világító gombra koppintva megáll; másik gombra = irányváltás.
   • v7.95 fokozatok: a felszínen ugyanaz a nyíl újra = gyorsabb fokozat (1–3), az ellenkező = eggyel lassabb, 1-ről megáll; föld alatt kanyar közben
     ugyanaz a nyíl = szűkebb ív (36, 18, 9 m). A fokozatot három lámpa mutatja a nyílon. Megállás: ÁLL, vagy egyenesben a világító nyíl.
   • v8.69 ÁLL: a felszínen, guruló gépnél a (ott amúgy halott) FEL gomb helyén piros ÁLL áll: egy nyomás, és a gép bármelyik fokozatból röviden, láthatóan
     fékezve megáll (brake, DRVC.brake). Ugyanígy fékez a nyomva tartott ellenkező nyíl; fékezés közben ugyanaz a nyíl elengedi a féket, a másik irány és a LE a megállás után indul.
   • Nyomva tartás (HOLD_MS-nél tovább): csak addig halad, amíg nyomod – elengedve megáll (mint a billentyűzeten).
   • Minden lenyomás rövid rezgés (haptika) és kattanás; a lenyomott gomb besüllyed.
   • A felszínen a [up] halvány és nem indít (a hazaút a HAZA gomb). [down] a felszínen: ha SNAP_M méteren belül van meglévő akna,
     a gép mágnesesen az akna tengelyére siklik (v6.13: kritikusan csillapított rugó, fix időlépésben, megfordulás és
     oldalmenet nélkül), miközben a hidraulikus felállító már függőlegesbe emeli; lefelé csak a tengelyen indul.
   • A régi API megmaradt (JOY.dir, lat, drag, k, go, center, put, vis, lbl, el, dirOf, place), a billentyűzet is ezt használja. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('joy');
const L=(hu,en)=>{try{return I18N.lang!=='hu'?en:hu}catch(e){return hu}};
const ARW={U:'{i:up}',D:'{i:down}',L:'{i:left}',R:'{i:right}'},NM={U:['FEL','UP'],D:['LE','DOWN'],L:['BALRA','LEFT'],R:['JOBBRA','RIGHT']},DS='UDLR';
const surf=()=>{try{return S.depth<=.5}catch(e){return true}};
const JOY={dir:null,sel:'D',lat:false,drag:null,thr:1,HOLD_MS:260,SNAP_M:4,SNAP_OK:.35,
 GL_W:4.5/* rad/s – a rávezető rugó sajátfrekvenciája (~1 s alatt simul be) */,GL_VMAX:3.5/* m/s */,GL_H:1/120/* s – belső lépés */,GL_EPS:.002/* m */,GL_SETTLE:2/* s – ennél hosszabb lépésnél azonnal a tengelyen */,gl:null,
 pd:null,pid:null,t0:0,stopTap:false,snapX:null,sk:-1,je:null,
 el(){return typeof document!=='undefined'&&document.getElementById?document.getElementById('joy'):null},
 // sebesség-szorzó: teljes; billentyűzeten Shift + irány = lassú menet
 // v8.10: dt-vel hívva (js: a szimuláció lépése) a felszínen álló helyzetből fokozatosan gyorsul; rv: a pillanatnyi szorzó, rs: melyik irányhoz tartozik
 rv:0,rs:'',
 k(dt){if(JOY.br)return JOY.slow(dt);const to=JOY.k0();let s='';try{s=S.depth<=.01&&(S.st==='L'||S.st==='R')?S.st:''}catch(e){}if(!s||!(dt>=0)){if(!s)JOY.rs='';return to}if(JOY.rs!==s){JOY.rs=s;JOY.rv=0}return JOY.rv=W.DRVC.ramp(JOY.rv,to,dt)},
 k0(){try{if(typeof S==='undefined'||S.st==='H'||S.st==='idle')return 1;if(W.KB&&KB.slow&&KB.last&&KB.last.st===S.st)return KB.SLOW||.25;if(JOY.g>0&&S.depth<=.01&&(S.st==='L'||S.st==='R'))return W.DRVC.speed(JOY.g,W._hv)}catch(e){}return 1},
 /* v7.95: fokozatok. A felszínen g a sebességfokozat (0: nincs, rendes sebesség; 1 lassú, 2 rendes, 3 gyors), föld alatt a kanyar szűkülő íve (js/arc.js) */
 g:0,
 // a kijelzett fokozat (1–3) a d nyílon, vagy 0
 gv(d){try{if(surf())return JOY.g>0&&JOY.act()===d?JOY.g:0;const p=W.ARC&&(ARC.pl||ARC.df);return p&&p.sg>=0&&p.tgt===d?p.sg+1:0}catch(e){return 0}},
 // az irányparancs elé: a felszínen az 1. fokozat, föld alatt a legenyhébb kanyar
 pre(d){const s=surf();JOY.g=s&&(d==='L'||d==='R')?1:0;if(W.ARC)ARC.ws=!s&&W.GRN&&GRN.on()?0:-1},
 /* újabb nyomás menet közben: fokozatváltás vagy szűkebb kanyar. Igaz, ha a nyomás ezzel el van intézve */
 again(d){try{if(JOY.br){JOY.sk=-1;if(d===JOY.act()){JOY.br=false;JOY.nx=null;JOY.g=1}else JOY.nx=d==='U'?null:d;return true}/* v8.69: fékezés közben */if(W.OREG&&OREG.act){OREG.cancel();return false}/* v8.29: bármelyik nyíl átveszi az odafúrást */if(W.LEV&&LEV.steer(d)){JOY.sk=-1;return true}/* v7.99: sodrásban ellenkormányzás */if(!surf()){if(!(W.ARC&&ARC.tight(d)))return false;JOY.sk=-1;return true}
   const a=JOY.act();if((d!=='L'&&d!=='R')||(a!=='L'&&a!=='R')||!(JOY.g>0))return false;const g=W.DRVC.gear(JOY.g,a,d);JOY.sk=-1;if(!g){JOY.brake();return true}if(a!==d)JOY.hb=Date.now();JOY.g=g;return true}catch(e){return false}},
 /* v8.69: fékezés. br: most fékez; bs: melyik menetben kezdte; nx: a megállás után induló irány; hb: mióta nyomják az ellenkező nyilat */
 br:false,bs:'',nx:null,hb:0,
 // guruló gép a felszínen: ilyenkor a FEL helyén ÁLL gomb van
 rolls(){try{return S.depth<=.01&&(S.st==='L'||S.st==='R'||S.st==='H')&&JOY.moving()}catch(e){return false}},
 /* a pillanatnyi sebességről nulláig fékez; a még nem mozduló vagy épp megforduló gép azonnal áll. Igaz, ha volt mit megállítani */
 brake(){JOY.hb=0;if(JOY.br)return true;if(!JOY.rolls()||S.mode!=='travel')return JOY.halt();let k=JOY.rs===S.st?JOY.rv:JOY.k0();
  try{if(W.WBAY&&WBAY.act){k=WBAY.spd()/Math.max(.1,calc().vh*PACEDATA.T_TRAVEL);WBAY.cancel()}if(W.GRN&&GRN.act)GRN.cancel();if(W.OREG&&OREG.act)OREG.cancel()}catch(e){}
  if(!(k>.02))return JOY.halt();JOY.rv=Math.min(k,W.DRIVEDATA.GEAR[W.DRVC.NG]);JOY.rs=JOY.bs=S.st;JOY.br=true;JOY.nx=null;JOY.sk=-1;try{clk(260);if(JOY.rv>.5)hiss(.16)}catch(e){}JOY.buzz(20);return true},
 // ÁLL: a felszínen fékez, másutt azonnal megállít
 stop(){return JOY.brake()},
 // a fékezés egy lépése (a szimulációból); ha közben mást parancsoltak, a fék elenged
 slow(dt){if(S.st!==JOY.bs||!(S.depth<=.01)){JOY.br=false;JOY.nx=null;return JOY.k(dt)}JOY.rv=W.DRVC.brake(JOY.rv,dt);if(!(JOY.rv>0))JOY.rest();return JOY.rv},
 rest(){JOY.br=false;JOY.rv=0;JOY.rs='';JOY.dir=null;JOY.g=0;S.st='idle';S.mode='';JOY.sk=-1;JOY.buzz(12)},
 thrOf(){return 1},
 dirOf(dx,dy){return Math.abs(dx)>Math.abs(dy)?(dx>0?'R':'L'):(dy>0?'D':'U')},
 buzz(ms){try{if(W.navigator&&navigator.vibrate&&!(typeof S!=='undefined'&&S.set&&S.set.vib===false))navigator.vibrate(ms||10)}catch(_){}},
 tick(f){try{if(typeof beep==='function')beep(f||900,.02,.035,'square')}catch(_){}},
 btn(d){return'<button type="button" class="du-ctl kpB" data-d="'+d+'" aria-label="'+L(NM[d][0],NM[d][1])+'"><b>'+ARW[d]+'</b><span>'+L(NM[d][0],NM[d][1])+'</span>'+(d==='U'?'<b class="kpS">{i:stop}</b><span class="kpS">'+L('ÁLL','STOP')+'</span>':'')+'<i class="kpG" aria-hidden="true"><i></i><i></i><i></i></i></button>'},
 ui(){return'<div class="joy kpad" id="joy" role="group" aria-label="'+L('Irány: koppintás = indul; ugyanaz a nyíl újra = gyorsabb menet, kanyarban szűkebb ív; nyomva tartva csak amíg nyomod','Direction: tap = go; same arrow again = faster, or a tighter turn; hold = only while held')+'">'+
  JOY.btn('U')+JOY.btn('D')+JOY.btn('L')+JOY.btn('R')+'</div>'},
 lbl(){},flush(){},arm(){},place(){},
 // billentyűzet / külső vezérlés: csak a kijelzést frissíti (a gombok a tényleges mozgást mutatják)
 put(dx,dy){if(dx||dy)JOY.sel=JOY.dirOf(dx,dy);JOY.sk=-1},
 vis(dx,dy){JOY.put(dx,dy)},
 center(){JOY.dir=null;JOY.g=0;JOY.lat=false;JOY.sk=-1},
 go(d){if(d===JOY.dir)return;JOY.dir=d;if(!d)JOY.g=0;try{if(d)go(d);else stp()}catch(e){}JOY.sk=-1},
 // indulás (felszíni LE: előbb az akna szájához gurul, ha közel van)
 drive(d){JOY.sel=d;JOY.snapX=null;JOY.gl=null;if(d==='D'&&surf()&&typeof S!=='undefined'&&S.tn){const bx=JOY.axis(S.x);
   if(bx!=null&&!(W.PAD&&PAD.at&&PAD.at(S.x)&&Math.abs(bx-PAD.X)<.01)/* az indítóálláson a daru húzza a kútfejre */){JOY.gl={x:bx,v:0};JOY.go('D');if(S.st!=='D')JOY.gl=null;return}}JOY.go(d)},
 // a legközelebbi függőleges akna tengelye SNAP_M-en belül (a felszínről induló), vagy null
 axis(x){let bx=null,bd=JOY.SNAP_M;for(let i=0;i<S.tn.length;i++){const t=S.tn[i];if(!t||t[0]!==t[2]||Math.min(t[1],t[3])>.5)continue;const dd=Math.abs(t[0]-x);if(dd<bd&&dd>JOY.GL_EPS*.5){bd=dd;bx=t[0]}}return bx},
 /* mágneses rávezetés (a fix időlépésű szimulációból hívva): x'' = ω²(x*−x) − 2ωx', a sebesség GL_VMAX-ra korlátozva.
    Igazat ad, amíg tart – addig a gép nem indul lefelé (nem fúr új lyukat az akna mellé). A hazaút-lista is követi (PAD.shift). */
 glide(dt){const g=JOY.gl;if(!g)return false;let st='';try{st=S.st}catch(e){}if(st!=='D'||!surf()||!(dt>0)){JOY.gl=null;return false}
  const w=JOY.GL_W;let x=S.x,v=g.v;if(dt>=JOY.GL_SETTLE){x=g.x;v=0}/* hosszú kimaradás (felzárkózás): a rugó rég beállt volna */else for(let i=0,n=Math.ceil(dt/JOY.GL_H),h=dt/n;i<n;i++){v+=(w*w*(g.x-x)-2*w*v)*h;if(v>JOY.GL_VMAX)v=JOY.GL_VMAX;else if(v<-JOY.GL_VMAX)v=-JOY.GL_VMAX;x+=v*h}
  if(!isFinite(x)||!isFinite(v)){x=g.x;v=0}const done=Math.abs(g.x-x)<JOY.GL_EPS&&Math.abs(v)<.05;if(done)x=g.x;
  const d=x-S.x;if(W.PAD&&PAD.shift)PAD.shift(d);else S.x=x;g.v=done?0:v;if(done){S.x=g.x;JOY.gl=null;return false}return true},
 // az éppen „világító” irány: amerre a gép a gombok miatt halad (aknára gurulás közben a [down])
 act(){let st='idle';try{st=S.st}catch(e){}if(JOY.snapX!=null||JOY.gl)return'D';return JOY.dir&&st!=='idle'&&st!=='H'?JOY.dir:null},
 // gomb lenyomása
 press(d){if(!d||!ARW[d])return;JOY.pd=d;JOY.t0=Date.now();JOY.stopTap=false;JOY.hb=0;
  if(d==='U'&&JOY.rolls()){JOY.brake();JOY.pd=d;JOY.stopTap=true;return}/* v8.69: ÁLL */
  if(d==='U'&&surf()){JOY.pd=null;JOY.buzz(30);try{toast(L('A felszínen nincs FEL – a hazaút: HAZA gomb','No UP on the surface – use the HOME button'))}catch(_){}return}
  if(JOY.again(d)){JOY.stopTap=true;const v=JOY.gv(d)||JOY.g;JOY.tick(640+180*v);JOY.buzz(8+4*v);return}/* v7.95: fokozat */
  if(JOY.act()===d){JOY.stopTap=true;JOY.snapX=null;JOY.gl=null;JOY.go(null);JOY.tick(600);JOY.buzz(8);return}
  JOY.tick(d==='U'?1100:860);JOY.buzz(14);JOY.pre(d);JOY.drive(d);if(W.ARC)ARC.ws=-1;if(W.STEER)STEER.hint()},
 // felengedés: hosszan nyomva -> megáll; rövid koppintás -> megy tovább
 release(){const d=JOY.pd;JOY.pd=null;JOY.pid=null;JOY.hb=0;if(!d||JOY.stopTap){JOY.stopTap=false;return}
  if(Date.now()-JOY.t0>JOY.HOLD_MS&&JOY.act()===d){if(JOY.rolls()){JOY.brake();return}JOY.snapX=null;JOY.gl=null;JOY.go(null);JOY.buzz(6)}},
 /* v6.13: megszakítás (beragadás ellen): ha az ujj lecsúszik a gombról, a böngésző elveszi az érintést (pointercancel,
    lostpointercapture), az ablak elveszti a fókuszt vagy háttérbe kerül, a lenyomással indított mozgás azonnal megáll –
    koppintással rögzítettnek sem marad (csak a szándékos, rendesen felengedett koppintás rögzít). */
 SLOP:14/* px – ennyit csúszhat le az ujj a gombról, mielőtt megszakítjuk */,rc:null,
 abort(){if(!JOY.pd)return false;JOY.pd=null;JOY.pid=null;JOY.stopTap=false;JOY.rc=null;JOY.hb=0;if(JOY.rolls()){JOY.brake();return true}JOY.snapX=null;JOY.gl=null;JOY.go(null);JOY.buzz(6);return true},
 /* v6.13: ÁLL – a gombblokk alatti állapotsor menet közben ÁLL gomb: azonnal oldja a rögzítést (tempomat) és megállítja a gépet */
 moving(){try{return !!S.st&&S.st!=='idle'&&!(W.WIN&&WIN.on&&WIN.on())}catch(e){return false}},
 halt(){const m=JOY.moving()||!!JOY.gl;JOY.br=false;JOY.nx=null;JOY.hb=0;JOY.pd=null;JOY.pid=null;JOY.stopTap=false;JOY.rc=null;JOY.snapX=null;JOY.gl=null;JOY.dir=null;JOY.g=0;if(!m)return false;
  try{if(typeof stp==='function')stp();else go('idle')}catch(e){}JOY.sk=-1;JOY.buzz(12);return true},
 out(x,y){const r=JOY.rc;if(!r)return false;const m=JOY.SLOP;return x<r.left-m||x>r.right+m||y<r.top-m||y>r.bottom+m},
 /* v8.69: képkockánként, a szimuláción kívül (felület nélkül is fut): a nyomva tartott ellenkező nyíl végigfékez; a közben másképp megállt vagy
    elakadt gép féke elenged; a megállás után indul a fékezés közben kért irány */
 tend(){if(!JOY.hb&&!JOY.br&&!JOY.nx)return;let st='idle';try{st=S.st}catch(e){}
  if(JOY.hb&&Date.now()-JOY.hb>JOY.HOLD_MS){JOY.hb=0;if(JOY.rolls())JOY.brake();return}
  if(JOY.br){if(st!==JOY.bs){JOY.br=false;JOY.nx=null;if(st==='idle'){JOY.dir=null;JOY.g=0;JOY.rs=''}}else if(S.mode!=='travel')JOY.rest();else return}
  const d=JOY.nx;JOY.nx=null;if(d&&S.st==='idle'){JOY.pre(d);JOY.drive(d);if(W.ARC)ARC.ws=-1}},
 // képkockánként: aknára gurulás, megállt gép követése, gombok állapota (csak változáskor nyúl a DOM-hoz)
 sync(){let st='idle';try{st=S.st}catch(e){}
  if(JOY.snapX!=null){if(!(st==='L'||st==='R'))JOY.snapX=null;else if(Math.abs(S.x-JOY.snapX)<=JOY.SNAP_OK||(st==='R'&&S.x>JOY.snapX)||(st==='L'&&S.x<JOY.snapX)){S.x=JOY.snapX;JOY.snapX=null;JOY.dir=null;JOY.go('D')}}
  if(JOY.dir&&st==='idle'&&!(W.HYD&&HYD.on&&HYD.on())&&JOY.snapX==null)JOY.dir=null;if(!JOY.dir||!surf())JOY.g=0;
  if(typeof document!=='undefined'&&document.getElementById){const js=document.getElementById('jSt'),mv=JOY.moving();if(js&&js._mv!==mv){js._mv=mv;js.classList.toggle('stop',mv);if(mv){js.setAttribute('data-stop',L('ÁLL','STOP'));js.setAttribute('role','button');js.setAttribute('aria-label',L('ÁLL – a gép megállítása','STOP – halt the machine'))}else{js.removeAttribute('data-stop');js.removeAttribute('role');js.removeAttribute('aria-label')}}}
  if(st==='idle')JOY.rs='';const j=JOY.el(),a=JOY.act();let gd='',gn=0;for(let i=0;i<4&&!gn;i++)if((gn=JOY.gv(DS[i])))gd=DS[i];const ro=JOY.rolls(),k=(surf()?1:0)+(ro?4096:0)+2*(DS.indexOf(a)+1)+(JOY.pd?16*(DS.indexOf(JOY.pd)+1):0)+(gn?128*(gn+4*DS.indexOf(gd)):0);if(k===JOY.sk&&j===JOY.je)return;JOY.sk=k;JOY.je=j;
  if(!j||!j.querySelectorAll)return;const sf=surf(),bs=j.querySelectorAll('.kpB');for(let i=0;i<bs.length;i++){const b=bs[i],d=b.getAttribute('data-d');b.classList.toggle('on',d===a);b.classList.toggle('dn',d===JOY.pd);b.classList.toggle('off',d==='U'&&sf&&!ro);if(d==='U'&&b._ro!==ro){b._ro=ro;b.classList.toggle('stp',ro);b.setAttribute('aria-label',ro?L('ÁLL – a gép megállítása','STOP – halt the machine'):L(NM.U[0],NM.U[1]))}const g=d===gd?gn:0;if(b._g!==g){b._g=g;b.setAttribute('data-g',g)}}}};
W.JOY=JOY;
if(typeof document!=='undefined'&&document.addEventListener){
 document.addEventListener('pointerdown',e=>{const b=e.target&&e.target.closest&&e.target.closest('#joy .kpB');if(!b)return;e.preventDefault();if(JOY.pd)JOY.release();JOY.pid=e.pointerId;try{JOY.rc=b.getBoundingClientRect()}catch(_){JOY.rc=null}JOY.press(b.getAttribute('data-d'));JOY.sync()},true);
 const up=e=>{if(JOY.pd&&e.pointerId===JOY.pid){JOY.rc=null;JOY.release();JOY.sync()}};
 const ab=e=>{if(JOY.pd&&(!e||e.pointerId==null||e.pointerId===JOY.pid)){JOY.abort();JOY.sync()}};
 document.addEventListener('pointerdown',e=>{const t=e.target&&e.target.closest&&e.target.closest('#jSt');if(!t||!JOY.moving())return;e.preventDefault();e.stopPropagation();JOY.stop();JOY.sync()},true);
 document.addEventListener('pointerup',up,true);document.addEventListener('pointercancel',ab,true);document.addEventListener('lostpointercapture',e=>{if(e.target&&e.target.closest&&e.target.closest('#joy'))ab(e)},true);
 document.addEventListener('pointermove',e=>{if(JOY.pd&&e.pointerId===JOY.pid&&JOY.out(e.clientX,e.clientY))ab(e)},true);
 document.addEventListener('pointerleave',e=>{if(e.target===document.documentElement)ab(e)},true);
 if(W.addEventListener)W.addEventListener('blur',()=>ab(null));document.addEventListener('visibilitychange',()=>{if(document.hidden)ab(null)});
 document.addEventListener('contextmenu',e=>{if(e.target&&e.target.closest&&e.target.closest('#joy'))e.preventDefault()},true)}
if(W.on)on('frame',()=>{try{JOY.tend();if(typeof document!=='undefined'&&document.getElementById)JOY.sync()}catch(e){if(W.DBG)DBG.err='joy: '+(e.message||e)}});
})(typeof window!=='undefined'?window:globalThis);
