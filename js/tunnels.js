/* Drill Up – 2. fázis: járathálózat-felismerés, szabadesés, becsapódási sérülés, fék.
   Modell: a gép "orrpontja" (S.x, S.depth) mozog; a meglévő járatok 4,4 m széles kapszulák (S.tn szakaszok).
   Ahol az orrpont szabad térben van, nem fúr (nincs hozam, olcsó haladás); függőlegesen lefelé szabadon esik. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('tunnels');
const HW=2.2,PIS=1+4*Math.pow(1.85/2.2,2),G=9.81,AB=40,A=Math.PI*1.85*1.85,VTOL=[5,7,8.5,10,14,20,28,40,60,90],VMIN=1.6,SAFE=3,
 /* v7.23 (a): lefelé menet bekapcsolt zuhanófékkel – utazósebesség (m/s), a leszálló-pálya lassulásának tartaléka (a legrosszabb, felhevült fék
    lassulásának hányada), a sebességszabályozás erősítése (1/s) és az előretekintés ideje (s, a fék felfutási késése); EMIN: a fék legkisebb hatásfoka (felhevülve) – a 2026-12-20-i 1383 m-es
    gépvesztésnél a fékasszisztens a hűvös fékkel számolt, a fék a zuhanás végére a legkisebb hatásfokra hevült */
 VDN=20,DN_K=.5,DN_P=4,DN_LAG=.4,EMIN=.4;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const FALL_V={X:8,GAP:14,HALF:5.2,MIN:30,TOP:118}; // v7.47: a zuhanás kis kijelzése a gép mellett, balra: legkisebb x, hézag (px), a gép félszélessége (m; legalább MIN px), a riasztósáv alatti legfelső hely (px)
const say=(t)=>{msg(t,true);if(W.FEEL&&FEEL.now)FEEL.now(t);else if(typeof toast==='function')toast(t)}; // zuhanáskor az üzenet azonnal kint van, nem áll sorba
// a szakasz mentén egy irányban megtehető út a (cx,cd) pontból (-1: a pont nincs a szakasz kapszulájában) – NET.reach belső lépése
const rch=(g,cx,cd,dx,dd,PD)=>{if(!NET.hit(g,cx,cd,PD))return -1;
 if(g[0]===g[2]){const lo=Math.min(g[1],g[3]),hi=Math.max(g[1],g[3]);return dd>0?hi-cd:dd<0?cd-lo:(dx>0?g[0]+HW-cx:cx-(g[0]-HW))}
 const lo=Math.min(g[0],g[2]),hi=Math.max(g[0],g[2]);return dx>0?hi-cx:dx<0?cx-lo:(dd>0?g[1]+HW-cd:cd-(g[1]-HW))};
// ---------- a fékszámláló előrejelzésének (NET.eta) előre lefoglalt munkaterülete (v7.04 noGC) ----------
// EC: a hívás állandói · ES: a pálya futó állapota · EB: a fékezés próbaállapota · EP: a pálya állapotai (d, v, bk, fin, T, fd) egymás után – mind típusos tömb (a double mezők nem dobozolódnak)
// a függőleges g akna tartalmazza-e a (d + 0,05) pontot, és ér-e HW-nél mélyebbre (NET.shaft belső lépése)
const shf=(g,x,d)=>g[0]===g[2]&&NET.hit(g,x,d+.05,0)&&Math.max(g[1],g[3])>d+HW;
const EMAX=3002,EP=new Float64Array(EMAX*6),EC=new Float64Array(9),ES=new Float64Array(7),EB=new Float64Array(7);
// állapot-indexek (ES, EB: d, v, bk, fin, T, fd, vi) és az EC állandók (h, m, k, fl, vs, hc, co, db: a legutóbbi fékút)
const D_=0,V_=1,BK_=2,FN_=3,T_=4,FD_=5,VI_=6,CH=0,CM=1,CK=2,CFL=3,CVS=4,CHC=5,CCO=6,CDB=7;
const ePut=(i,s)=>{const o=i*6;for(let k=0;k<6;k++)EP[o+k]=s[k]};
const eGet=(i,s)=>{const o=i*6;for(let k=0;k<6;k++)s[k]=EP[o+k];s[VI_]=0};
// egy lépés (tgt: a kézi fék fokozata) – 0: zuhan tovább, 1: a fék megállította (rögzül), 2: földet ért (s[VI_]: a becsapódás sebessége)
const eStep=(s,tgt)=>{const h=EC[CH],fl=EC[CFL],T=s[T_],eff=T<1?1:Math.max(.4,1-(T-1)*.5);let bk=s[BK_]+(tgt-s[BK_])*Math.min(1,h/.25);s[BK_]=bk;
 const fin=s[FN_]+((bk>.03||tgt?1:0)-s[FN_])*Math.min(1,h/.08);s[FN_]=fin;const v=s[V_],d=s[D_];
 const ab=bk*AB*eff;let a=G-EC[CK]*(1+.8*fin)*v*v-ab;if(v<=0&&a<0)a=0;const man=tgt>=.9&&bk>.85;let vN=Math.max(0,v+a*h);if(v>=VMIN&&vN<VMIN&&!man)vN=VMIN;
 const dd=(v+vN)/2*h;s[T_]=Math.max(0,T+EC[CM]*ab*(v+vN)/2*h/EC[CHC]-EC[CCO]*h);
 if(d+dd>=fl-1e-9){s[VI_]=Math.max(0,vN-2.2*clamp(bk*1.15,0,1));s[FD_]+=fl-d;s[D_]=fl;return 2}
 s[D_]=d+dd;s[V_]=vN;s[FD_]+=dd;return man&&vN<=.05?1:0};
const eLand=s=>s[FD_]<SAFE||s[VI_]<=EC[CVS];
// teljes fék a pálya i. állapotából: sértetlen marad-e (EC[CDB]: a fékút)
const eBrake=i=>{const s=EB;eGet(i,s);const d0=s[D_];for(let k=0;k<10000;k++){const r=eStep(s,1);if(r===1){EC[CDB]=s[D_]-d0;return true}if(r===2){EC[CDB]=s[D_]-d0;return eLand(s)}}EC[CDB]=s[D_]-d0;return true};
const NET={lv:0,hw:HW,piston:PIS,sw:0,sv:0,fd:0,falling:false,vz:0,bk:0,bkIn:0,bkT:0,bkP:0/* v7.24 D: a fék súrlódási teljesítménye (W) – csak a szikrák olvassák */,fin:0,asp:0,shake:0,alarmT:0,idx:null,
 // a páncél becsapódási tűréshatára (m/s) és az a sebesség, amelynél a becsapódás a mostani páncélállapotnál már halálos (warn.js)
 tol(){return VTOL[(S.u&&S.u.h)|0]||VTOL[0]},lethalV(){const hp=Math.max(0,+S.hp||0);return NET.tol()*Math.sqrt(.36+hp/55)},
 // ---------- gyors keresés: 32 m-es rács (az utolsó, éppen növekvő szakasz és a nagyon hosszúak külön listában) ----------
 CELL:32,
 cells(g,fn){const P=HW+.1,x0=Math.min(g[0],g[2])-P,x1=Math.max(g[0],g[2])+P,d0=Math.min(g[1],g[3])-P,d1=Math.max(g[1],g[3])+P,C=NET.CELL;
  const nx=Math.floor(x1/C)-Math.floor(x0/C)+1,nd=Math.floor(d1/C)-Math.floor(d0/C)+1;if(nx*nd>400)return false;
  for(let i=Math.floor(x0/C);i<=Math.floor(x1/C);i++)for(let j=Math.floor(d0/C);j<=Math.floor(d1/C);j++)fn(i,j);return true},
 // v7.04 noGC: kétszintű rács (oszlop -> sor -> szakaszok), egész kulcsokkal – a keresés nem épít szöveget
 addStatic(g){const I=NET.idx;if(!NET.cells(g,(i,j)=>{let r=I.grid.get(i);if(!r)I.grid.set(i,r=new Map());let a=r.get(j);if(!a)r.set(j,a=[]);a.push(g)}))I.long.push(g)},
 build(){const t=S.tn,I={ref:t,n:t.length,first:t[0],grid:new Map(),long:[],last:t[t.length-1]};NET.idx=I;for(let i=0;i<t.length-1;i++)NET.addStatic(t[i])},
 ensure(){const I=NET.idx,t=S.tn,n=t.length;
  if(!I||I.ref!==t||I.first!==t[0]||n<I.n||n>I.n+1)return NET.build();
  if(n===I.n+1){if(I.last)NET.addStatic(I.last);I.last=t[n-1];I.n=n}},
 cell(x,d){const I=NET.idx,C=NET.CELL,r=I.grid.get(Math.floor(x/C));return r?r.get(Math.floor(d/C))||null:null},
 each(x,d,fn){NET.ensure();const I=NET.idx,a=NET.cell(x,d);
  if(a)for(let i=0;i<a.length;i++)if(fn(a[i])===true)return true;
  for(let i=0;i<I.long.length;i++)if(fn(I.long[i])===true)return true;
  return I.last?fn(I.last)===true:false},
 // a szakasz kapszulája (4,4 m széles) tartalmazza-e a pontot; pad: tűrés
 hit(g,x,d,pad){const E=HW+1e-6;if(g[0]===g[2])return Math.abs(x-g[0])<=E+pad&&d>=Math.min(g[1],g[3])-pad-1e-9&&d<=Math.max(g[1],g[3])+pad+1e-9;
  if(g[1]===g[3])return Math.abs(d-g[1])<=E+pad&&x>=Math.min(g[0],g[2])-pad-1e-9&&x<=Math.max(g[0],g[2])+pad+1e-9;return false},
 free(x,d){NET.ensure();const I=NET.idx,a=NET.cell(x,d);/* v7.04 noGC: closure nélkül (képkockánként és esés-lépésenként hívódik) */
  if(a)for(let i=0;i<a.length;i++)if(NET.hit(a[i],x,d,0))return true;
  for(let i=0;i<I.long.length;i++)if(NET.hit(I.long[i],x,d,0))return true;
  return I.last?NET.hit(I.last,x,d,0):false},
 // a szabad téren belül egy irányban megtehető távolság (összefüggő járatok láncán át; 6 cm-es tűréssel)
 reach(x,d,dx,dd){const PD=.06;let cx=x,cd=d,total=0;
  NET.ensure();const I=NET.idx;/* v7.04 noGC: closure nélkül, ugyanaz a bejárási sorrend (cella, hosszúak, utolsó) */
  for(let it=0;it<64;it++){let best=0,p=0;const a=NET.cell(cx,cd);
   if(a)for(let i=0;i<a.length;i++){p=rch(a[i],cx,cd,dx,dd,PD);if(p>best)best=p}
   for(let i=0;i<I.long.length;i++){p=rch(I.long[i],cx,cd,dx,dd,PD);if(p>best)best=p}
   if(I.last){p=rch(I.last,cx,cd,dx,dd,PD);if(p>best)best=p}
   if(best<=1e-9)break;total+=best;cx+=dx*best;cd+=dd*best}
  return total},
 floor(x,d){const f=W.OREG?OREG.floor(NET.bottom(x,d)):NET.bottom(x,d)/* v8.29: odafúrásnál a fordulópontig */;return W.DEMO?DEMO.floor(f):f},/* a próbaverzióban a mélységhatárnál nincs lejjebb */
 bottom(x,d){const t=d+NET.reach(x,d,0,1);if(W.CAVG){const c=CAVG.floorAt(x,d);if(c===c)return NET.shaft(x,c)?Math.max(t,c+NET.reach(x,c,0,1)):c}/* v7.13 C: a barlang feneke (és az onnan lefelé fúrt akna); v7.49 J2: a széléhez csatlakozó vízszintes járat alsó fele (HW) nem a barlang padlója – eddig 2,2 m-rel a fenék alatt ért földet */return t},
 // v7.49 J2: van-e az (x, d) pontból lefelé induló, HW-nél hosszabb függőleges akna
 shaft(x,d){NET.ensure();const I=NET.idx,a=NET.cell(x,d);if(a)for(let i=0;i<a.length;i++)if(shf(a[i],x,d))return true;for(let i=0;i<I.long.length;i++)if(shf(I.long[i],x,d))return true;return I.last?shf(I.last,x,d):false},
 openBelow(x,d){return NET.free(x,d+.05)},
 /* v7.26.1: íves forduló közben (ARC.pl) a lépcsős ív lefelé lépése nem szabadesés: a gép a kanyar pályáján halad, a vízszintes járat alsó fele
    (a furat fél szélessége) nem üres tér alatta. Enélkül a vízszintesből lefelé forduló gép 2,2 m-t zuhant a járat aljára, és lecsúszott a pályáról.
    A barlangi gravitáció (CAVG) ettől független; a barlangban a lemezkar sem indul (js/blade.js) */
 arcHeld(){return !!(((W.ARC&&ARC.pl)||(W.GRN&&GRN.ln)/* v7.40: átállás aknába: a gép a célpontig a karokon ereszkedik */||(W.LK&&LK.gx&&LK.pose()))&&!(W.CAV&&CAV.edge&&CAV.edge(S.x,S.depth)))},/* v7.26.2: a lemezkar húrja alatt (a gép még ferde) sem esik be – csak ha a teste már egyenes */
 // a mozgás irányában mennyi szabad tér van közvetlenül előtte (0 = kőzet: fúrni kell)
 ahead(x,d,dx,dd){const nx=x+dx*.05,nd=d+dd*.05;if(!NET.free(nx,nd))return 0;return .05+NET.reach(nx,nd,dx,dd)},
 // ---------- a megtett út beírása a visszaút-vermébe ----------
 trail(m,dist){const tr=S.tr,op={D:'U',U:'D',L:'R',R:'L'}[m];let left=dist;
  while(left>1e-9&&tr.length&&tr.at(-1)[0]===op){const t=tr.at(-1),use=Math.min(t[1],left);t[1]-=use;left-=use;if(t[1]<1e-6)tr.pop()}
  if(left>1e-9){const t=tr.at(-1);if(t&&t[0]===m)t[1]+=left;else tr.push([m,left])}},
 // vízszintes járatban a gép a járat tengelyére "felül" (az esés után a padlón áll)
 settle(dt){if(S.st!=='L'&&S.st!=='R')return;if(W.ARC&&ARC.pl)return; /* v5.98: íven (pl. felfelé ívelő U-kanyar) nem húzza vissza a vízszintes járat tengelyére */let ds=null,inV=false;
  NET.each(S.x,S.depth,g=>{if(!NET.hit(g,S.x,S.depth,0))return false;if(g[0]===g[2])inV=true;else if(ds===null)ds=g[1];return false});
  if(ds===null||inV||Math.abs(S.depth-ds)<.02)return;
  const dd=Math.max(-S.depth,clamp(ds-S.depth,-4*dt,4*dt));S.depth+=dd;NET.trail(dd>0?'D':'U',Math.abs(dd))},
 hcap(){const h=S.u.h|0;return 1.9e8*(h>=3?h-2:.55+.15*h)}/* v5.88: a régi 0. páncél (most 3.) = 1×; a rozsdás 1–3. szint gyengébb fék-hőtároló */,
 // szabadesési sebességkorlát (m/s): a valós végsebesség a tömeg gyökével nő (v = √(m·g / (½·ρ·Cd·A))), a nehéz gép gyorsabban zuhan.
 // Alapgép (~30 t) ≈ 40 m/s, 180 t ≈ 98 m/s, a legnehezebb gépek 160 m/s-ig; a fékasszisztens ennél lassabban érkezik le.
 vmax(m){return clamp(40*Math.sqrt((m||3e4)/3e4),40,160)},
 cool(){return .04+(W.ENG&&ENG.ready()?.2:0)}, // a fék hűlése: működő motor (olajhűtő) mellett sokkal gyorsabb
 begin(q){if(NET.falling)return;const rel=!!S.bkh;S.bkh=0;if(!NET.free(S.x,S.depth)){S.depth+=.05;NET.trail('D',.05)}NET.falling=true;NET.assist=false;NET.fd=0;NET.dn=q!=='cave'&&S.st==='D'&&NET.bkIn>=.9&&!rel;/* v7.32: csak az INDULÁSKOR már behúzott fék jelent lassított leereszkedést; a zuhanás közben behúzott fék LE állásban is megállítja és rögzíti a gépet */S.mode='';NET.alarmT=0;if(rel&&BK.on)BK.set(false);/* [down]-ral elengedve a kapcsoló KI állásba ugrik, különben a fék azonnal újra megfogná */
  if(q==='cave'){msg(W.CAVG&&CAVG.wet(S.x,S.depth)?'{i:drop} A gép a tóba merül – lassan süllyed a fenékre.':'{i:cave} A barlangban nincs alatta talaj – a gép a barlang aljára zuhan! A ZUHANÓFÉK itt is fékez.');if(!(W.CAVG&&CAVG.wet(S.x,S.depth))&&W.alarm3)alarm3();return}
  if(NET.dnB(false)){msg('{i:brake} Lefelé az aknában: a zuhanófék lassít, és épen leteszi a gépet az akna aljára – ott tovább fúr.');return}
  say(rel?'{i:down} A karok elengedtek – a gép újra zuhan.':NET.ab()?'{i:down} Szabadesés – a gép az akna alján magától fékez.':'{i:warn} SZABADESÉS! Kapcsold BE a ZUHANÓFÉKET!');if(W.alarm3)alarm3()},
 // v7.45: az automata fék a hátralévő úton a sérülésmentes sebességre tud lassítani (a legrosszabb, felhevült fékkel is) – ilyenkor nincs veszély
 /* automata fék: a beállítás szerint, odafúrás közben mindig */ab(){return !!(S.set&&S.set.abk||W.OREG&&OREG.act)},
 sure(){if(!NET.ab())return false;const vl=Math.min(6,NET.tol()*.5),v=NET.vz;return v<=vl||(v*v-vl*vl)/(2*Math.max(.3,NET.floor(S.x,S.depth)-S.depth))<=Math.max(1,AB*EMIN-G)},
 // teljes megállás: a karok rögzítik a gépet az aknában (S.bkh) – [up]: felfelé megy az aknában, [home]: a csörlő felhúzza, [down]: elengedi
 /* v7.23 (a): lefelé indított zuhanás bekapcsolt fékkel (a barlang levegőjében nem) */
 dn:false,dnB(cav){return !!(NET.dn&&typeof S!=='undefined'&&S&&S.st==='D'&&NET.bkIn>=.9&&!cav)},
 grip(){NET.falling=false;NET.assist=false;NET.vz=0;S.bkh=1;S.st='idle';S.mode='';
  msg('{i:brake} A zuhanófék megállította a gépet – a karok rögzítik az aknában. {i:up}: felfelé az aknában · {i:home}: haza a felszínre · {i:down}: elengedés.');try{if(W.clank)clank(.7)}catch(e){}try{if(navigator.vibrate)navigator.vibrate([30,40,30])}catch(e){}},
 slip(){if(S.bkh)return;if(!NET.falling&&NET.openBelow(S.x,S.depth)&&(S.st==='U'||S.st==='H')){if(S.st==='U'){/* v8.12: felfelé menet kifogyva a karok megfogják, nem esik vissza */S.st='idle';S.mode='';S.bkh=1;return}S.st='idle';NET.begin()}},
 crash(v){NET.lv=+v||0;/* v7.15: a napló a becsapódás sebességét írja (a földet érés után NET.vz már 0) */const tol=VTOL[S.u.h],dmg=NET.fd<SAFE?0:Math.max(0,Math.pow(v/tol,2)-.36)*55;NET.shake=clamp(v/tol,0,1);if(v>W.SHKDATA.VMIN&&!(W.CAVG&&CAVG.wet(S.x,S.depth))){SHK.thud(S.x,S.depth,.35+.65*clamp(v/tol,0,1));if(W.MX)MX.thud(.25+.3*clamp(v/tol,0,1),64)}/* v7.50: megrajzolt puffanás */
  if(dmg>0){S.hp=Math.max(0,S.hp-dmg);if(W.CRH)CRH.hit(dmg);msg('{i:blast} Becsapódás '+v.toFixed(1)+' m/s sebességgel – a váz '+dmg.toFixed(0)+'%-ot sérült.');if(W.clank){clank(1);scr(.5,200,50,.8)}}
  else if(v>2){msg('{i:arrD} Landolás '+v.toFixed(1)+' m/s sebességgel – sérülés nélkül.');if(W.clank)clank(.4)}
  if(S.hp<=0){if(window.DMG)DMG.explode('A gép a becsapódástól szétroncsolódott, a pajzs nem bírta.',{k:'impact',v,tol,fd:NET.fd||0,bk:W.BK&&BK.on?1:0});else strand('A gép a becsapódástól összeroppant.')}},
 // v7.59: a felszínen még fekvő vagy épp felálló gép nem esik a kész aknába – előbb a felállító (js/hyd.js) függőlegesre emeli
 rising(){return S.depth<=1&&!!W.HYD&&HYD.enabled()&&(HYD.on()||HYD.pose!==null&&HYD.pose<.5)},
 // a szimuláció lépése előtt hívódik; igaz, ha a lépést a szabadesés fizikája elvégezte
 physics(dt){if(!S)return false;
  if(W.CAVG)CAVG.tick(dt);
  if(!NET.falling){if(S.st==='D'&&S.depth<R-1&&!(W.JOY&&JOY.gl)/* v6.13: a mágneses rávezetés végéig nem esik be */&&!NET.arcHeld()&&!NET.rising()&&!(W.OREG&&OREG.held())&&NET.openBelow(S.x,S.depth))NET.begin();else if(W.CAVG&&S.depth<R-1&&!(W.JOY&&JOY.gl)&&CAVG.should())NET.begin('cave');/* v7.13 C: barlangi gravitáció, iránytól függetlenül */else{NET.settle(dt);if(W.CAVG)CAVG.settle(dt);return false}
   dt=Math.min(dt,PHYSDATA.FIXED_DT_S)/* v7.59: a zuhanás valós időben fut – az első lépése sem a fúrás gyorsított belső óráján, különben a gép akár 5 m-t ugrana */}
  const m=mass(),k=.6*A/m*PIS,d0=S.depth;let left=dt;
  while(left>1e-9&&NET.falling){const h=Math.min(left,.02);left-=h;
   const fl=NET.floor(S.x,S.depth),dist=fl-S.depth,eff=NET.bkT<1?1:Math.max(EMIN,1-(NET.bkT-1)*.5);let tgt=clamp(+NET.bkIn||0,0,1);if(NET.bkIn<.9)NET.dn=false;/* útközben elengedve: az újra behúzott fék már megállít *//* v5.85: fokozatos (0..1) kézi fék a függőleges csúszkáról */
   const cav=!!(W.CAVG&&CAVG.cur&&CAVG.inAir(S.x,S.depth)),dnB=NET.dnB(cav);
   if(dnB){/* v7.23 (a): lefelé indított gép, bekapcsolt fék – nem rögzít: a sebesség a leszálló-pályán (a legrosszabb fékkel is megállítható), legfeljebb VDN */
    const vl=Math.min(6,VTOL[S.u.h]*.5),aw=Math.max(1,AB*EMIN-G)*DN_K,vd=Math.min(VDN,Math.sqrt(vl*vl+2*aw*Math.max(0,dist-NET.vz*DN_LAG)))/* DN_LAG: a fék felfutási késésének idejére előre néz */;
    tgt=clamp((G-k*(1+.8*NET.fin)*NET.vz*NET.vz+DN_P*(NET.vz-vd))/(AB*eff),0,1)}
   else if(NET.ab()){const vl=Math.min(6,VTOL[S.u.h]*.5),avail=Math.max(1,AB*eff-G),need=NET.vz>vl?(NET.vz*NET.vz-vl*vl)/(2*Math.max(.3,dist)):0;
    /* v7.23: a beavatkozás kezdete a legrosszabb (felhevült, EMIN) fékkel számolt lassulásból – hosszú zuhanásnál a fék a végére felhevül */
    if(!NET.assist&&need>.3*Math.max(1,AB*EMIN-G))NET.assist=true;
    if(NET.assist)tgt=Math.max(tgt,clamp((NET.vz>vl?need*1.15+G-k*NET.vz*NET.vz:G-k*NET.vz*NET.vz)/(AB*eff),0,1));
    const vm=NET.vmax(m);if(NET.vz>vm)tgt=Math.max(tgt,clamp((G-k*NET.vz*NET.vz+3)/(AB*eff),0,1))} // sebességkorlátozó: a tonnatömeggel arányos végsebességnél nem gyorsul tovább
   NET.bk+=(tgt-NET.bk)*Math.min(1,h/.25);
   // 1. fokozat: rácsszárnyak – gyorsan nyílnak, a légellenállást növelik (v²); 2. fokozat: súrlódó kitámasztók blokkolásgátlóval (~9 Hz, átlagban változatlan fékerő)
   NET.fin+=((NET.bk>.03||NET.bkIn?1:0)-NET.fin)*Math.min(1,h/.08);NET.asp=(NET.asp+h*Math.PI*18)%(Math.PI*2);
   const ab=NET.bk*AB*eff*(NET.vz>4&&NET.bk>.5?1+.12*Math.sin(NET.asp):1);let a=G-k*(1+.8*NET.fin)*NET.vz*NET.vz-ab;if(NET.vz<=0&&a<0)a=0;
   const man=NET.bkIn>=.9&&NET.bk>.85&&!cav&&!dnB/* v7.13 C: a barlang közepén a karok nem foghatnak falat; v7.23 (a): lefelé menetben nem rögzít */;let vN=Math.max(0,NET.vz+a*h);if(NET.vz>=VMIN&&vN<VMIN&&!man)vN=VMIN;if(cav){if(CAVG.wet(S.x,S.depth))vN=CAVG.water(NET.vz,h);/* tó: lassú süllyedés */else if(vN<VMIN)vN=VMIN/* a fék lassít, de a levegőben nem állhat meg */}const dd=(NET.vz+vN)/2*h; // kézi zuhanófék: megállhat (az asszisztens csak lassít a landoláshoz)
   NET.bkP=m*ab*(NET.vz+vN)/2;NET.bkT=Math.max(0,NET.bkT+NET.bkP*h/NET.hcap()-NET.cool()*h);
   if(S.depth+dd>=fl-1e-9){S.depth=fl;NET.falling=false;NET.assist=false;NET.vz=0;NET.crash(Math.max(0,vN-2.2*clamp(NET.bk*1.15,0,1)));break} // a kinyitott teleszkópok elnyelik az ütközés egy részét
   S.depth+=dd;NET.vz=vN;NET.fd+=dd;if(man&&vN<=.05){NET.grip();break}}
  const fell=S.depth-d0;if(fell>1e-9){S.max=Math.max(S.max,S.depth);NET.trail('D',fell)}if(!NET.falling&&W.CAVG)CAVG.land();
  return true},
 // v5.87: fékezési előrejelzés a műszerfal fékszámlálójához. A fenti esés-fizikát számolja előre (ugyanazokkal a képletekkel és 20 ms-os lépéssel, mint a játék – nagy sebességnél már 0,02 mp késés is sérülést jelent):
 // a mostani fékállással zuhan tovább, majd egy adott pillanattól teljes kézi fékkel (BE). Felezéses kereséssel a legkésőbbi pillanat,
 // amikor a BE kapcsolt fék még sérülés nélkül megállítja vagy leteszi a gépet (a becsapódási sebesség a sérülésmentes 0,6·tűréshatár alatt).
 // Csak olvas: a játék állapotát nem változtatja. Eredmény (vagy null, ha nem zuhan):
 //  {t: mp a legkésőbbi biztonságos fékezésig (0 = most), late: már teljes fékkel sem úszható meg sérülés nélkül, ok: fék nélkül is sértetlen,
 //   brk: a fék már BE (megáll-e: safe), auto: a fékasszisztens dolgozik, imp: mp a talajig fék nélkül, dist: m a talajig, v: m/s}
 ETA_H:.02,
 eta(){if(!NET.falling||typeof S==='undefined'||!S)return null;
  const h=NET.ETA_H,m=mass(),fl=NET.floor(S.x,S.depth),tol=VTOL[(S.u&&S.u.h)|0]||VTOL[0],in0=clamp(+NET.bkIn||0,0,1);
  const dist=Math.max(0,fl-S.depth),v0=Math.max(0,+NET.vz||0),base={dist,v:v0};
  if(in0>=.9&&NET.dnB(!!(W.CAVG&&CAVG.cur&&CAVG.inAir(S.x,S.depth)))){base.auto=true;base.dn=true;base.imp=v0>.5?dist/v0:null;return base}/* v7.23 (a): szabályozott leszállás */
  if(NET.ab()){base.auto=true;base.imp=v0>.5?dist/v0:null;return base}
  /* v7.04 noGC: az előrejelzés (200 ms-onként) előre lefoglalt állapotokkal és a pálya Float64Array-ében számol – korábban hívásonként
     akár 3000 állapotobjektum és sok closure készült. A képletek és a lépések sorrendje változatlan (a tesztek ugyanazt az eredményt várják). */
  EC[CH]=h;EC[CM]=m;EC[CK]=.6*A/m*PIS;EC[CFL]=fl;EC[CVS]=.6*tol*.97;EC[CHC]=NET.hcap();EC[CCO]=NET.cool();
  const s=ES;s[D_]=S.depth;s[V_]=v0;s[BK_]=+NET.bk||0;s[FN_]=+NET.fin||0;s[T_]=+NET.bkT||0;s[FD_]=+NET.fd||0;s[VI_]=0;
  if(in0>=.9){ePut(0,s);base.brk=true;base.safe=eBrake(0);return base}
  // fék nélküli (a mostani fokozattal folytatott) pálya, legfeljebb 60 mp-ig; EP: a pálya állapotai (0 = a kezdő)
  const N=Math.min(EMAX-1,Math.round(60/h));let n=1,imp=null,hit=false;ePut(0,s);
  for(let i=0;i<N;i++){const r=eStep(s,in0);if(r===2){imp=(i+1)*h;hit=true;break}if(r===1)break;ePut(n++,s)}
  if(hit&&eLand(s)){base.ok=true;base.t=imp;base.imp=imp;return base}
  if(!eBrake(0)){base.late=true;base.t=0;base.imp=imp;return base}
  let lo=0,hi=n-1;if(eBrake(hi)){
   // a 60 mp-es ablakon túl is biztonságos: a hátralévő út egyenletes (vég)sebességgel, mínusz a fékút
   if(!hit){const o=hi*6;eBrake(hi);base.t=hi*h+Math.max(0,fl-EP[o]-EC[CDB])/Math.max(1,EP[o+1]);base.imp=null;return base}
   lo=hi}
  else while(hi-lo>1){const md=(lo+hi)>>1;if(eBrake(md))lo=md;else hi=md}
  base.t=lo*h;base.imp=imp;return base}};
W.NET=NET;
// ---------- fék ----------
// csúszkás be/ki kapcsoló: KI = szabadesés (gyors lefelé haladás, a tömeggel arányos végsebességig; a fékasszisztens a talaj előtt lassít),
// BE = a karok behúzva: a gép lefékez és rögzül az aknában. Koppintás vagy B billentyű vált.
const BK={held:false,on:false,lv:0,drag:null,
 // régi (vízszintes) kapcsoló – a fedélzeti konzol nélküli elrendezéshez
 btn(){return `<button id="bBK" class="du-ctl pb brk sm${BK.on?' bkon':''}" role="switch" aria-checked="${BK.on}" style="--lc:#ffb020;width:100%" onpointerdown="BK.down(event)" aria-label="Zuhanófék be/ki"><b>${W.ICN?ICN('brake'):'{i:brake}'}</b><span class="bl">ZUHANÓFÉK</span><i class="bkSw" aria-hidden="true"><i></i></i><small class="bkS">${BK.txt()}</small></button>`},
 // v5.85: függőleges ipari tolókar – lent KI, fent BE (teljes fék, megáll az aknában), közte arányos fékerő; koppintás = BE/KI
 sld(){const p=Math.round(BK.lv*100);return `<div id="bBK" class="bkV${BK.on?' bkon':''}${BK.lv>0?' bkp':''}" role="slider" tabindex="0" aria-orientation="vertical" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${p}" aria-valuetext="${BK.txt()}" aria-label="Zuhanófék: húzd fel = erősebb fék, fent = BE (megáll); koppintás = be/ki" style="--v:${BK.lv}" onpointerdown="BK.sd(event)" onkeydown="BK.key(event)"><span class="bkT"><i class="bkL" aria-hidden="true"></i>${BK.lng()?'BRAKE':'FÉK'}</span><i class="bkR" aria-hidden="true"><i class="bkF"></i><i class="bkN"></i><i class="bkH"></i></i><b class="bkS">${BK.txt()}</b></div>`},
 // v7.49: fékautomata (S.set.abk) kapcsolója a tolókar fölött
 autoBtn(){const a=!!S.set.abk;return `<button id="bAbk" type="button" class="du-ctl" role="switch" aria-checked="${a}" aria-label="${BK.lng()?'Automatic brake on/off':'Fékautomata be/ki'}" onclick="BK.autoTog()"><b>AUTO</b><span>${BK.lng()?(a?'ON':'OFF'):(a?'BE':'KI')}</span></button>`},
 autoTog(){S.set.abk=S.set.abk?0:1;const a=!!S.set.abk;try{const b=document.getElementById('bAbk');if(b){b.setAttribute('aria-checked',String(a));const s=b.querySelector('span');if(s)s.textContent=BK.lng()?(a?'ON':'OFF'):(a?'BE':'KI')}}catch(e){}
  BK.fb(a);toast(a?'{i:brake} Fékautomata BE: zuhanáskor a gép magától lefékez.':'{i:warn} Fékautomata KI: zuhanáskor neked kell fékezned!');if(typeof save==='function')save()},
 lng(){return !!(W.I18N&&I18N.lang!=='hu')},
 txt(){return BK.lv<=0?(BK.lng()?'OFF':'KI'):BK.lv>=.9?(BK.lng()?'ON':'BE'):Math.round(BK.lv*100)+'%'},
 setLv(v){const was=BK.lv,n=Math.round(clamp(+v||0,0,1)*20)/20;BK.lv=n;BK.on=n>=.9;NET.bkIn=n;BK.upd();
  // a fék lazításakor az aknában rögzített gép elenged és tovább zuhan (a maradék fékerővel)
  try{if(n<.9&&S.bkh&&!NET.falling&&NET.openBelow(S.x,S.depth))NET.begin()}catch(e){}return was!==n},
 set(v){BK.setLv(v?1:0)},
 upd(){try{const b=document.getElementById('bBK');if(!b)return;const t=BK.txt();b.classList.toggle('bkon',BK.on);
  if(b.classList.contains('bkV')){b.classList.toggle('bkp',BK.lv>0);if(b.style.getPropertyValue('--v')!==String(BK.lv))b.style.setProperty('--v',String(BK.lv));b.setAttribute('aria-valuenow',String(Math.round(BK.lv*100)));b.setAttribute('aria-valuetext',t)}
  else b.setAttribute('aria-checked',String(BK.on));const e=b.querySelector('.bkS');if(e&&e.textContent!==t)e.textContent=t}catch(e){}},
 fb(on){try{if(W.clk)clk(on?300:520);if(navigator.vibrate)navigator.vibrate(on?[20,30,20]:14)}catch(_){}},
 down(e){if(e){e.preventDefault();e.stopPropagation()}try{aInit()}catch(_){}BK.set(!BK.on);BK.fb(BK.on)},
 up(){},
 // tolókar-kezelés: húzás = fokozat (5%-os lépések, 10%-onként kattan), mozdulat nélküli koppintás = BE/KI
 at(y){const r=BK.drag&&BK.drag.r;if(!r||!(r.height>0))return BK.lv;return 1-(y-r.top)/r.height},
 sd(e){if(!e)return;e.preventDefault();e.stopPropagation();try{aInit()}catch(_){}const el=e.currentTarget&&e.currentTarget.querySelector?e.currentTarget:document.getElementById('bBK'),tr=el&&el.querySelector('.bkR');if(!tr)return;
  BK.drag={id:e.pointerId,y0:e.clientY,t:Date.now(),moved:false,r:tr.getBoundingClientRect()};try{el.setPointerCapture(e.pointerId)}catch(_){}},
 mv(e){const g=BK.drag;if(!g||e.pointerId!==g.id)return;if(!g.moved){if(Math.abs(e.clientY-g.y0)<6)return;g.moved=true}const a=Math.floor(BK.lv*10);if(BK.setLv(BK.at(e.clientY))){const b=Math.floor(BK.lv*10);if(a!==b){try{if(W.clk)clk(BK.lv>=.9?300:420)}catch(_){}try{navigator.vibrate&&navigator.vibrate(6)}catch(_){}}}},
 en(e){const g=BK.drag;if(!g||e.pointerId!==g.id)return;BK.drag=null;if(!g.moved&&Date.now()-g.t<450){BK.set(!BK.on);BK.fb(BK.on)}else BK.fb(BK.lv>=.9)},
 key(e){const k=e&&e.key;if(k==='ArrowUp'||k==='ArrowRight'){e.preventDefault();BK.setLv(BK.lv+.1)}else if(k==='ArrowDown'||k==='ArrowLeft'){e.preventDefault();BK.setLv(BK.lv-.1)}else if(k===' '||k==='Enter'){e.preventDefault();BK.down()}}};
if(typeof document!=='undefined'&&document.addEventListener){document.addEventListener('pointermove',e=>{if(BK.drag)BK.mv(e)},true);document.addEventListener('pointerup',e=>{if(BK.drag)BK.en(e)},true);document.addEventListener('pointercancel',e=>{if(BK.drag)BK.en(e)},true)}
W.BK=BK;
const st=document.createElement('style');st.textContent=`.pb.brk{background:linear-gradient(#6a4a12,#3a2808)}.pb.brk.on{box-shadow:0 5px 0 #14120f,0 0 14px #ffb020,inset 0 0 12px #ffb020}#bBK .bkSw{position:relative;flex:none;width:28px;height:14px;border-radius:7px;background:#1a1410;box-shadow:inset 0 1px 3px #000,0 0 0 1px #5a4520}#bBK .bkSw i{position:absolute;top:2px;left:2px;width:10px;height:10px;border-radius:50%;background:linear-gradient(#d8d2c4,#8a8478);transition:left .15s}#bBK.bkon .bkSw{background:#5a1a10;box-shadow:inset 0 1px 3px #000,0 0 6px #ff6a3a}#bBK.bkon .bkSw i{left:16px;background:linear-gradient(#ffd07a,#e0802a)}#bBK .bkS{font:800 9px var(--hd-font);color:#cdb98e;min-width:16px}#bBK.bkon .bkS{color:#ffb020}`;(document.head||document.body).appendChild(typeof LAYER==='function'?LAYER(st):st);
// ---------- hangok: fékcsikorgás, szél ----------
let AU=null;
function aud(){if(typeof AC==='undefined'||!AC)return;if(!AU){AU={};AU.so=AC.createOscillator();AU.so.type='sawtooth';AU.sf=AC.createBiquadFilter();AU.sf.type='bandpass';AU.sf.frequency.value=1800;AU.sf.Q.value=6;AU.sg=AC.createGain();AU.sg.gain.value=0;AU.so.connect(AU.sf);AU.sf.connect(AU.sg);AU.sg.connect(AC.destination);AU.so.start()}
 if(!AU.fg&&typeof NB!=='undefined'&&NB){const mk=(ty,f,q)=>{const s=AC.createBufferSource();s.buffer=NB;s.loop=true;const fl=AC.createBiquadFilter();fl.type=ty;fl.frequency.value=f;fl.Q.value=q;const g=AC.createGain();g.gain.value=0;s.connect(fl);fl.connect(g);g.connect(AC.destination);s.start(Math.random());return{fl,g}};const a=mk('bandpass',1500,1.2),b=mk('highpass',900,.7);AU.fb=a.fl;AU.fg=a.g;AU.wg=b.g}
 const t=AC.currentTime,v=W.PAU&&PAU.held?0:(S.set.vol||0)/100,sp=Math.min(1,NET.vz/30),b=NET.bk;
 if(AU.fg){AU.fg.gain.setTargetAtTime(v>0?b*sp*.35*v*(Math.random()<.6?1:.5):0,t,.04);AU.fb.frequency.setTargetAtTime(900+NET.vz*25+Math.random()*300,t,.05);AU.wg.gain.setTargetAtTime(v>0&&NET.falling?clamp(NET.vz/70,0,1)*.28*v:0,t,.1)}
 AU.so.frequency.setTargetAtTime(900+NET.vz*35+Math.random()*80,t,.04);AU.sg.gain.setTargetAtTime(v>0?b*sp*.07*v:0,t,.05)}
const rr=(x,a,b,c,d,r)=>{x.beginPath();if(x.roundRect)x.roundRect(a,b,c,d,r);else x.rect(a,b,c,d)};
if(W.on){
 // nem eséskor: a fék nyomása és hűlése valós időben, rázkódás lecsengése, riasztás
 on('frame',dt=>{if(S.bkh&&(S.depth<=0||!NET.openBelow(S.x,S.depth)))S.bkh=0; // kiért az aknából (felszín, oldaljárat, akna alja)
  if(!NET.falling){NET.bk+=((S.bkh?1:clamp(+NET.bkIn||0,0,1))-NET.bk)*Math.min(1,dt/.25);NET.fin+=((NET.bk>.03||NET.bkIn?1:0)-NET.fin)*Math.min(1,dt/.08);NET.bkT=Math.max(0,NET.bkT-NET.cool()*dt)}
  NET.shake=Math.max(0,NET.shake-dt/.8);
  if(NET.falling&&NET.vz>12&&NET.bk<.5){NET.alarmT+=dt;if(NET.alarmT>.35){NET.alarmT=0;if(W.beep)beep(1500,.1,.1)}}
  NET.t=(NET.t||0)+dt;if(NET.t>=.08){NET.t=0;try{aud()}catch(e){}const b=$('#bBK');if(b)b.classList.toggle('on',NET.bk>.1);const mm=$('#mmap');if(mm&&mm._fl!==NET.falling){mm._fl=NET.falling;mm.classList.toggle('fall',NET.falling)} /* v5.99: zuhanáskor a minitérkép a sáv alá húzódik */}});
 on('world.front',V=>{if(NET.bk>.2&&NET.vz>4&&V.lw){const n=V.dt*60*NET.bk*Math.min(1,NET.vz/30);for(let i=0;i<n+Math.random();i++)[-1,1].forEach(sg=>{const[a,b]=V.lw(W.JKT&&JKT.sealed()?-3.45:-7.4,sg*1.95);PP.s(pr,'sp',V.rx+(a-V.cx)/V.K,V.ry+(b-V.cy)/V.K,(Math.random()-.5)*5,(Math.random()-.3)*5,.3+Math.random()*.4)});
   if(NET.bkT>1&&Math.random()<V.dt*8){const[a,b]=V.lw(W.JKT&&JKT.sealed()?-3.45:-7.4,1.9);PP.s(pr,'k',V.rx+(a-V.cx)/V.K,V.ry+(b-V.cy)/V.K,0,-1.5,2)}}});
 on('hud',V=>{if(!NET.falling&&NET.bk<.05&&NET.shake<.02)return;const x=V.x,w=V.w;x.save();
  if(NET.falling){x.strokeStyle='rgba(255,255,255,.28)';x.lineWidth=1.5;const sp=NET.vz;for(let i=0;i<26;i++){const px=(i*47.3)%w,q=((V.ts*sp*.0012*(.7+i%4*.15)+i*.37)%1),py=V.h*(1-q);x.beginPath();x.moveTo(px,py);x.lineTo(px,py+Math.min(60,6+sp*.8));x.stroke()}
   // v7.45: csak a sebesség, kicsiben és villogás nélkül; v7.47: mellette a talajig hátralévő méter, alatta (ha kell) a fékezésig hátralévő idő (CDK.fallTx, js/drillui.js); a veszélyt a js/warn.js sávja
   x.font='700 12px "JetBrains Mono",ui-monospace,monospace';x.textAlign='left';x.textBaseline='middle';const F=W.CDK&&CDK.fallTx?CDK.fallTx():null,tx=F?F.a:Math.round(NET.vz)+' m/s',t1=x.measureText(tx).width,tw=Math.max(t1+(F&&F.m?12+x.measureText(F.m).width:0),F&&F.b?x.measureText(F.b).width:0);
   /* v8.41: csöves elrendezésnél a cső és a gép közt kevés a hely: a sebesség, a hátralévő méter és a fékezés ideje egymás alatt */
   const I=W.TUB?TUB.ins():0,st=I>0,ww=st?Math.max(t1,F&&F.m?x.measureText(F.m).width:0,F&&F.b?x.measureText(F.b).width:0):tw,bh=st?22+(F&&F.m?17:0)+(F&&F.b?17:0):F&&F.b?40:22,cx=Number.isFinite(V.cx)?V.cx:w/2,cy=Number.isFinite(V.cy)?V.cy:V.h/2,FX=Math.max(st?I+4:FALL_V.X,Math.round(cx-Math.max(FALL_V.MIN,FALL_V.HALF*(V.K||0))-FALL_V.GAP-ww-16)),FY=Math.max(Math.min(FALL_V.TOP,V.h-bh-8),Math.min(V.h-bh-8,Math.round(cy-bh/2)));
   x.fillStyle='rgba(10,8,6,.72)';rr(x,FX,FY,ww+16,bh,6);x.fill();x.fillStyle='#f4ecdc';x.fillText(tx,FX+8,FY+11.5);let q=FY+11.5;if(F&&F.m){if(st)q+=17;x.fillText(F.m,st?FX+8:FX+20+t1,q)}if(F&&F.b){q=st?q+17:FY+29;x.fillStyle=F.c;x.fillText(F.b,FX+8,q)}x.textBaseline='alphabetic'}
  if(NET.shake>.02&&!(W.DMG&&DMG.B)){x.fillStyle=`rgba(255,60,30,${NET.shake*.35})`;x.fillRect(0,0,V.w,V.h)}
  x.restore()});
}
})(typeof window!=='undefined'?window:globalThis);
