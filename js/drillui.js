/* DrillUp Core Quest – a Fúrás képernyő fedélzeti vezérlőfelülete (v5.83).
   Öt terület: A) felső állapotsáv (idő, mélység, oldaltávolság, páncél, rendszerállapot), B) szabad játéktér (a műszeroszlop a pultba került),
   C) műszerfal (nyomás, hőmérséklet, raktár, fúrófej – egyforma órák, alattuk valós érték + zöld/sárga/piros állapotlámpa),
   D) vezérlőpult csoportokba rendezve (MOZGÁS: joystick + állapot · FÚRÁS: fordulat, terhelés, fej · ENERGIA: üzemanyag, PORG., motor,
   generátor, HYD · MŰVELETEK: szonda, felszín, zuhanófék), E) alsó navigáció (változatlan).
   Riasztási rendszer: a meglévő jelzések (WRN előrejelzés, HZH veszélylámpák, hidraulika, páncél, fúrófej, fordulat, oxigén, üzemanyag, raktár)
   egy prioritásos listában: kritikus > túlmelegedés > nyomás > üzemanyag > meghibásodás > egyéb. A legsúlyosabb a felső sávban, a lista
   a rendszerállapot-gombra koppintva. Művelet csak a játék meglévő függvényeivel és csak koppintásra történik ([home] haza, fék BE, szellőztetés, tankolás).
   v5.84 (nagyobb játéktér): a műszerfal egysoros, tömör sávvá csukható (alacsony kijelzőn alapból az – a [caretD] gomb nyitja, a választás megmarad),
   a játéktér kerek eszközgombjai ([film] fülke [eye] [cap]) egyetlen eszközgomb mögé kerülnek, vékonyabb a felső sáv és a HAZA gomb,
   a páncél-kisablak pedig – mert a felső sáv és a műszerfal már mutatja – telefonon alapból rejtett (a [eye] Kijelzők listából visszakapcsolható).
   Semmilyen játékszabályt, gazdaságot, fizikát vagy mentést nem módosít – csak olvas, és a meglévő kezelőket köti át. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('drillui');
const EN=()=>!!(W.I18N&&I18N.lang!=='hu'),L=(hu,en)=>EN()?en:hu;
const cl=(v,a,b)=>v<a?a:v>b?b:v,num=(v,d)=>typeof v==='number'&&isFinite(v)?v:d;
const dec=(v,d)=>{const s=(+v).toFixed(d);return W.I18N?s.replace('.',I18N.dc):s.replace('.',',')};
const GN={drl:['FÚRÁS','DRILLING'],en:['ENERGIA','POWER'],ops:['MŰVELETEK','OPERATIONS'],ins:['MŰSZERFAL','INSTRUMENTS']};
// riasztási kategóriák (sorrend = prioritás azonos szinten belül)
const CAT={crit:[0,'Kritikus veszély','Critical danger'],heat:[1,'Túlmelegedés','Overheating'],pres:[2,'Nyomásprobléma','Pressure problem'],
 fuel:[3,'Üzemanyaghiány','Fuel shortage'],fault:[4,'Meghibásodás','Malfunction'],other:[5,'Egyéb figyelmeztetés','Other warning']};
const IVI={pres:'press',temp:'temp',cargo:'box',bit:'drill'};// összecsukott műszer-lapka ikonja keskeny kijelzőn (a felirat helyett)
const INS=['pres','temp','cargo','bit'],PAIR=[['pres','temp'],['cargo','bit']],SH={pres:['NYOM.','PRES.'],temp:['HŐ','TEMP'],cargo:['RAKTÁR','CARGO'],bit:['FEJ','BIT']};
const CDK={vis:false,acc:0,A:[],open:false,
 // ---------- sablon-darabok (az index.html vDrill hívja) ----------
 h6(k){const g=GN[k];return g?`<h6 class="cH">${L(g[0],g[1])}</h6>`:''},
 grp(k,html){return`<div class="cGrp c-${k}">${CDK.h6(k)}${html}</div>`},
 ins(){const D=W.GAU?GAU.DEF:[],mi=CDK.mini(),iv=k=>`<div class="dIv" id="dIv_${k}" data-k="${k}" onclick="void 0" aria-label="${L(SH[k][0],SH[k][1])}"><i></i><small><b class="dIvT">${L(SH[k][0],SH[k][1])}</b><b class="dIvI">{i:${IVI[k]}}</b></small><span></span></div>`;
  return`<div class="cGrp c-ins${mi?' mini':''}" id="cIns">${CDK.h6('ins')}<button type="button" class="du-btn du-btn--secondary du-btn--icon du-btn--compact cTg" id="cTg" aria-expanded="${!mi}" aria-label="${CDK.tgLab(mi)}">${mi?'{i:caretD}':'{i:caretU}'}</button>${CDK.ctr()}<div class="dGr hudI">`+PAIR.map(([a,b])=>{const da=D.find(q=>q.k===a),db=D.find(q=>q.k===b);if(!da||!db)return'';
   return`<div class="dIn" data-k="${a}"><canvas class="dG" data-k="${a}" data-b="${b}" role="button" aria-label="${da.lab} · ${db.lab}" onclick="void 0"></canvas>${iv(a)}${iv(b)}</div>`}).join('')+'</div></div>'},
 // v5.87: mechanikus mélységszámláló (görgős dobok) és fékszámláló (hány mp múlva kell a zuhanóféket BE kapcsolni); v5.90: egymás alatt, a két kettős óra mellett
 ctr(){return`<div class="dCt" id="dCt"><div class="dCw"><div class="dOd" id="dOd" role="img" aria-label="${L('Mélységszámláló','Depth counter')}"><canvas id="dOdC"></canvas></div>`
  +`<button type="button" class="du-ctl dBc" id="dBc" aria-label="${L('Fékszámláló: hány másodperc múlva kell a zuhanóféket BE kapcsolni. Zuhanás közben koppintás = fék BE','Brake counter: seconds left until the fall brake must be switched ON. While falling, tap = brake ON')}"><canvas id="dBcC"></canvas></button></div></div>`},
 // ---------- v5.85: a teljes pult (az index.html vDrill hívja) ----------
 // MŰSZERFAL (számlálók + 2 kettős óra: NYOMÁS|HŐ, RAKTÁR|FEJ) · MOZGÁS (joystick) | FÚRÁS (automata fordulat, terhelés) + MŰVELETEK (szonda) · ENERGIA (2-az-1-ben tartály, MOTOR és GENERÁTOR billenőkapcsoló, HYD) | ZUHANÓFÉK (függőleges tolókar)
 // v5.90: tömör pult – a képernyő ~24%-a (korábban ~40%)
 dock(){return CDK.ins()+`<div class="hbRow"><div class="cMov">${W.JOY?JOY.ui():''}${CDK.jst()}</div><div class="hbSide"><div class="hbR1">`
  +CDK.grp('drl',`<div class="dDr"><span class="dRp" id="dRp" title="${L('Automata fordulatszám: a kőzet biztonságos határa alatt','Automatic RPM: below the safe limit of the rock')}"><small>AUTO</small><b id="dRpm">–</b><small>rpm</small></span>${CDK.load()}</div>${W.WOB?WOB.chip():''}`)
  +/* v7.32: ha van tudományos oldal, a szonda ott van (js/scipage.js) */(W.SCI&&SCI.has()?'':`<div class="hbFn cGrp cOps"><h6 class="cH">${L('SZONDA','PROBE')}</h6><div class="fP">${W.SP?SP.btn():''}</div></div>`)+'</div>'
  +CDK.grp('en',`<div class="enR">${CDK.tank()}${CDK.rk('swM',L('MOT.','ENG.'),'PW.toggleEng()',L('Motor be/ki','Engine on/off'))}${CDK.rk('swG',L('GEN.','GEN.'),'PW.toggleGen()',L('Generátor be/ki','Generator on/off'))}<span id="hydSlot" class="hydSlot"></span></div>`)
  +`</div>${W.SCI?SCI.page():''}<div class="cGrp c-brk">${W.BK&&BK.sld?BK.sld():''}</div></div>`},
 // billenőkapcsoló: a meglévő PW kezelő és állapot (PW.live a #swM / #swG osztályát frissíti: run / start / bad)
 rk(id,lab,fn,al){return`<button id="${id}" class="du-ctl tb sw lv" type="button" onclick="${fn}" aria-label="${al}" title="${al}"><small class="rkL">${lab}</small><i class="rkP" aria-hidden="true"><i class="rkK"><i class="rkT">I</i><i class="rkB">O</i></i></i><b class="rkV"><i class="led"></i><span id="${id}V"></span></b></button>`},
 rkTxt(){const o={m:'',g:''};try{o.m=!S.en?L('KI','OFF'):(W.ENG&&ENG.ready&&ENG.ready()?''+Math.round(cl(num(ENG.ld,0),0,1)*100)+'%':L('IND.','STRT'))}catch(e){}
  try{o.g=!S.gon?L('KI','OFF'):(S.gf>1e-6?''+Math.round(cl(num(W.GEN&&GEN.sat?GEN.sat():0,0),0,1)*100)+'%':L('ÜRES','EMPT'))}catch(e){}return o},
 // üzemanyag + porgenerátor egy kijelzőben (bal: üzemanyag, jobb: porgenerátor töltése); a két érték a műszerek saját adatfüggvényéből
 tank(){return`<button type="button" class="du-ctl dTk" id="dTk" aria-label="${L('Üzemanyag és porgenerátor: bal oldal = tankolás, jobb oldal = porgenerátor','Fuel and dust generator: left = refuel, right = dust generator')}"><canvas id="dTkC"></canvas><b id="dTkV"></b></button>`},
 tkData(){const D=W.GAU?GAU.DEF:[],f=D.find(q=>q.k==='fuel'),g=D.find(q=>q.k==='spg');let fv=0,gv=0,gl=0,act=false;try{fv=cl(num(f&&f.v(),0),0,1)}catch(e){}try{gv=cl(num(g&&g.v(),0),0,1);gl=g&&g.lamp?num(g.lamp(),0):0}catch(e){}
  try{act=!!(W.SPG&&(SPG.glow>.05||(SPG.need&&SPG.need())))}catch(e){}return{f:fv,g:gv,gl,act,low:fv<.15}},
 tkTap(e){const D=W.GAU?GAU.DEF:[],el=document.getElementById('dTk');let right=false;try{const r=el.getBoundingClientRect();right=e&&e.clientX>r.left+r.width*.66}catch(_){}const d=D.find(q=>q.k===(right?'spg':'fuel'));if(d&&d.tap){try{d.tap()}catch(_){}}},

 // tömör (egysoros) műszerfal: a játékos választása (S.set.insMini), különben alacsony telefonkijelzőn alapból tömör
 wide(){return(W.innerWidth||0)>=720},
 mini(){if(CDK.wide())return false;try{const v=S.set&&S.set.insMini;if(v===true||v===false)return v}catch(e){}return(W.innerHeight||900)<700},
 tgLab(mi){return mi?L('Műszerfal kinyitása (nagy órák)','Expand instruments (large gauges)'):L('Műszerfal összecsukása (több hely a játéknak)','Collapse instruments (more room for the game)')},
 tgIns(){const mi=!CDK.mini();try{S.set.insMini=mi;if(typeof save==='function')save()}catch(e){}
  try{const g=document.getElementById('cIns'),b=document.getElementById('cTg');if(g&&g.classList)g.classList.toggle('mini',mi);if(b){b.textContent=mi?'{i:caretD}':'{i:caretU}';b.setAttribute('aria-expanded',String(!mi));b.setAttribute('aria-label',CDK.tgLab(mi))}}catch(e){}
  try{if(W.FEEL)FEEL.hap(8)}catch(e){}CDK.tick();if(!mi)try{CDK.gauges(1,true)}catch(e){}},
 // a játéktér kerek eszközgombjai egy gomb mögött (telefonon); a helyzetfüggő gombok ([pylon] fúróállomás, [bulb] világítás) mindig látszanak
 dsk(){try{const de=typeof document!=='undefined'&&document.documentElement;return !!(de&&de.classList&&de.classList.contains('dsk'))}catch(e){return false}},
 tlOn(){return !CDK.dsk()&&!CDK.wide()},
 tlOpen(){try{return !!(S.set&&S.set.tlo)}catch(e){return false}},
 tgTools(){try{S.set.tlo=!CDK.tlOpen();if(typeof save==='function')save()}catch(e){}try{if(W.FEEL)FEEL.hap(8)}catch(e){}CDK.tools();try{if(W.ICNrail)ICNrail()}catch(e){}},
 tools(){if(typeof document==='undefined'||!document.getElementById||!document.createElement)return;const de=document.documentElement,st=document.getElementById('stage'),on=!!st&&CDK.tlOn();let b=document.getElementById('tlB');
  if(!on){if(b&&b.remove)b.remove();if(de.classList&&de.classList.contains('cdktc'))de.classList.remove('cdktc');return}
  if(!b){b=document.createElement('button');b.id='tlB';b.className='du-btn du-btn--secondary du-btn--round';b.type='button';b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation()});b.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();CDK.tgTools()});st.appendChild(b)}
  const o=CDK.tlOpen();if(de.classList&&de.classList.contains('cdktc')===o)de.classList.toggle('cdktc',!o);if(b.classList&&b.classList.contains('on')!==o)b.classList.toggle('on',o);
  const lab=o?L('Eszközök elrejtése','Hide tools'):L('Eszközök: film, vezérlőhíd, kijelzők, tanterem','Tools: cinema, control bridge, displays, classroom');if(b._cdk_lab!==lab){b._cdk_lab=lab;b.setAttribute('aria-label',lab);b.title=lab;b.setAttribute('aria-expanded',String(o))}},
 // telefonon a páncél-kisablak alapból rejtett (a felső sáv [shield] és a műszerfal mutatja); kifejezett választás ([eye] lista) mindig érvényes
 hullOff(){try{return !CDK.wide()&&!CDK.dsk()&&PN.ph().hull===undefined}catch(e){return false}},
 hookP(){if(!W.PN||PN._cdk)return;PN._cdk=1;const v0=PN.vis;PN.vis=function(id){try{if(id==='hull'&&W.CDK&&CDK.hullOff())return false;
   /* v5.85: a felszínen a minitérkép és a réteg-kártya nem takarja a bázist (föld alatt újra látszanak) */if((id==='map'||id==='gg')&&W.CDK&&CDK.vis&&CDK.surf()&&!CDK.dsk())return false}catch(e){}return v0.apply(this,arguments)};
  PN.nHidden=function(){let n=0;try{const o=PN.ph();for(const k in PN.NAMES)if(o[k]||(k==='hull'&&CDK.hullOff()))n++}catch(e){}return n}},
 jst(){return'<div class="jSt" id="jSt" aria-live="polite"></div>'},
 load(){return`<div class="dLd" title="${L('Terhelés','Load')}"><span class="dLl">${L('TERHELÉS','LOAD')}</span><i class="dLb"><i id="dLbI"></i></i><b id="dLv"></b><span class="dBw" id="dBw"></span></div>`},
 top(){return CDK.vis},
 // a gép a felszínen áll (bázis vagy domboldal) – a felület és a kamera ehhez igazodik
 surf(){try{return typeof S!=='undefined'&&!(num(S.depth,0)>.5)&&!(W.NET&&NET.falling)}catch(e){return false}},
 // ---------- adatok (csak olvasás) ----------
 armor(){try{const u=S.u&&S.u.h|0;return typeof H!=='undefined'&&H[u]?H[u]:null}catch(e){return null}},
 calc(){try{return typeof calc==='function'?calc():null}catch(e){return null}},
 // a négy fő műszer: kijelzett szöveg + állapot (0 zöld, 1 sárga, 2 piros)
 insData(){const o={},c=CDK.calc(),h=CDK.armor();
  if(c){const P=num(c.P,0),T=num(c.Tm,0),rp=h&&h[2]?P/h[2]:0,rt=h&&h[1]?T/h[1]:0;
   o.pres={t:P<1?Math.round(P*1000)+' MPa':dec(P,2)+' GPa',s:rp>=1?2:rp>=.85?1:0};o.temp={t:Math.round(T)+' °C',s:rt>=1?2:rt>=.85?1:0}}
  else{o.pres={t:'–',s:0};o.temp={t:'–',s:0}}
  let f=0;try{const d=W.GAU&&GAU.DEF.find(q=>q.k==='cargo');f=d?cl(num(d.v(),0),0,1):0}catch(e){}o.cargo={t:Math.round(f*100)+'%',s:f>=.98?2:f>=.8?1:0};
  const w=cl(num(typeof S!=='undefined'?S.hw:0,0),0,100);o.bit={t:L('kopás ','wear ')+Math.round(w)+'%',m:Math.round(w)+'%',s:w>=80?2:w>=60?1:0};return o},
 // fúrási terhelés: a mostani kőzet keménysége a fúrófej határához képest (ugyanaz, mint a Fúrófej-lap „Terhelés” sora)
 loadData(){try{const c=CDK.calc();if(!c||typeof LY==='undefined'||typeof HR==='undefined')return null;const li=LY.indexOf(c.L),hd=HR[li],cp=W.BIT&&BIT.cap?BIT.cap():(typeof HD!=='undefined'&&HD[S.u.f]?HD[S.u.f][1]:0);
  if(!(hd>0)||!(cp>0))return null;const r=hd/cp;return{r,s:r>1?2:r>.8?1:0}}catch(e){return null}},
 // a mozgás állapota a joystick alatt
 jText(){try{if(W.WIN&&WIN.on&&WIN.on())return L('{i:hook} CSÖRLŐ · felhúzás','{i:hook} WINCH · hoisting');if(W.NET&&NET.falling)return L('{i:warn} SZABADESÉS','{i:warn} FREE FALL');
  if(S.st==='H')return L('{i:home} HAZA · automatikus','{i:home} HOME · automatic');if(!S.st||S.st==='idle')return CDK.surf()?(typeof base==='function'&&base()?L('{i:stop} ÁLL · BÁZIS','{i:stop} STOPPED · BASE'):L('{i:stop} ÁLL · FELSZÍN','{i:stop} STOPPED · SURFACE')):L('{i:stop} ÁLL','{i:stop} STOPPED');
  const n={U:L('{i:up} FEL','{i:up} UP'),D:L('{i:down} LE','{i:down} DOWN'),L:L('{i:left} BALRA','{i:left} LEFT'),R:L('{i:play} JOBBRA','{i:play} RIGHT')}[W.ARC?ARC.shown(S.st):S.st]||S.st;
  const J=W.JOY,gs=J&&J.gas?J.gas():1,pct=gs<1?' · '+L('gáz ','gas ')+Math.round(gs*100)+'%':'';
  return n+(S.mode==='drill'?L(' · fúrás',' · drilling'):'')+pct}catch(e){return''}},
 // a felső állapotsáv adatai
 stData(){const now=new Date(),hr=now.getHours()+now.getMinutes()/60,day=cl(Math.sin((hr-6)/12*Math.PI)*3+.35,0,1);
  const d=Math.max(0,num(S.depth,0)),x=num(S.x,0),hp=cl(num(S.hp,100),0,100);
  return{time:(day>.5?'{i:sun} ':'{i:moon} ')+String(now.getHours()).padStart(2,'0')+':'+String(now.getMinutes()).padStart(2,'0'),
   depth:CDK.surf()?L('felszín','surface'):d>=1000?dec(d/1000,d>=1e5?0:d>=1e4?1:2)+' km':(d<10?dec(d,1):String(Math.round(d)))+' m',x:(typeof nf==='function'?nf(x,0):String(Math.round(x)))+' m',hp:Math.round(hp)+'%',hs:hp>60?0:hp>30?1:2}},
 // ---------- riasztások ----------
 alarms(){const A=[];if(typeof S==='undefined')return A;const add=(id,cat,lv,ic,t,d,act,al)=>{if(lv>0)A.push({id,cat,lv,ic,t,d:d||'',act:act||null,al:al||''})};
  const deep=num(S.depth,0)>0||(S.tr&&S.tr.length>0),home=deep&&S.st!=='H'?()=>{try{go('H')}catch(e){}}:null,hl=L('{i:home} Haza','{i:home} Home');
  const mmss=s=>s>=120?L('kb. '+Math.round(s/60)+' perc','about '+Math.round(s/60)+' min'):L('kb. '+Math.ceil(s)+' mp','about '+Math.ceil(s)+' s');
  try{if(W.WRN){const f=WRN.fall();if(f)add('fall','crit',3,'{i:blast}',f.dead?L('Halálos zuhanás','Lethal fall'):L('Veszélyes zuhanás','Dangerous fall'),
    dec(f.v,1)+' m/s · '+L('halálos ','lethal ')+dec(f.lv,1)+L(' m/s fölött',' m/s and above'),()=>{try{if(W.BK)BK.set(true)}catch(e){}},L('{i:brake} Fék BE','{i:brake} Brake ON'));
   const h=WRN.heat();if(h)add('heat',h.hot?'heat':'pres',h.ttl<30?3:h.ttl<180?2:1,h.hot?'{i:flame}':'{i:press}',h.hot?L('Túlhevülés','Overheating'):L('Túl nagy nyomás','Pressure too high'),
    L('a páncél '+mmss(h.ttl)+' múlva felmond','armor fails in '+mmss(h.ttl)),home,hl);
   const u=WRN.fuel();if(u)add('fuel','fuel',u.short?3:2,'{i:fuel}',u.short?L('Nem elég üzemanyag a visszaútra','Not enough fuel for the way back'):L('Csak a visszaútra elég üzemanyag','Fuel only covers the way back'),'',home,hl)}}catch(e){}
  // üzemanyagszint (a műszer saját küszöbe: 15%)
  try{if(!A.some(a=>a.id==='fuel')){const fr=typeof tank==='function'?S.fuel/Math.max(1e-9,tank()):1;
   if(fr<.15)add('fuelLow','fuel',fr<.05?2:1,'{i:fuel}',L('Alacsony üzemanyagszint','Low fuel level'),Math.round(fr*100)+'%',typeof base==='function'&&base()&&typeof fill==='function'?()=>{try{fill(1)}catch(e){}}:null,L('{i:fuel} Tankolás','{i:fuel} Refuel'))}}catch(e){}
  // páncél (ugyanazok a színhatárok, mint a páncél-kijelzőn)
  try{const hp=num(S.hp,100);if(hp<=30)add('hp',num(S.depth,0)>0?'crit':'fault',num(S.depth,0)>0?3:2,'{i:shield}',L('Páncél kritikus','Armor critical'),Math.round(hp)+'% · '+L('javítás a Műhelyben','repair in the Workshop'),home,hl);
   else if(hp<=60)add('hp','fault',1,'{i:shield}',L('Sérült páncél','Damaged armor'),Math.round(hp)+'% · '+L('javítás a Műhelyben','repair in the Workshop'))}catch(e){}
  // geológiai veszélyek és hidraulika (a veszélyjelző lámpák adataiból, ugyanazokkal a küszöbökkel)
  try{if(W.HZH){const v=HZH.vals(),Ls=HZH.lamps(v),T=HZH.TX||{};for(const l of Ls){if(!l.lv)continue;
    if(l.k==='rock')add('rock','pres',l.lv===2?3:2,'{i:warn}',L(T.rock||'Kőzetütés-kockázat','Rock burst risk'),l.txt);
    else if(l.k==='conv')add('conv','pres',l.lv===2?3:2,'{i:squeeze}',L(T.conv||'Falösszenyomódás','Wall convergence'),l.txt);
    else if(l.k==='gas')add('gas','other',l.lv===2?3:2,'{i:cloud}',L('Gáz','Gas'),l.txt+' ppm',W.DRV&&DRV.vent?()=>{try{DRV.vent()}catch(e){}}:null,L('{i:wind} Szellőztetés','{i:wind} Ventilate'));
    /* v5.93: vízbetörés nem riaszt (a kis HUD-jelző mutatja) */}
   const hy=HZH.hyd(v.hydraulicTempC,v.hydraulicLeakRate);if(hy.lv||hy.leak)add('hyd','fault',hy.lv===2||hy.leak?2:1,'{i:oil}',hy.leak?L('Hidraulika: szivárgás / túlhevülés','Hydraulics: leak / overheating'):L('Hidraulika meleg','Hydraulics hot'),hy.t+' °C');
   const o2=v.oxygenPct;if(typeof o2==='number'&&isFinite(o2)){if(o2<10)add('o2','crit',3,'{i:o2}',L('Oxigén kritikus','Oxygen critical'),Math.round(o2)+'%');else if(o2<30)add('o2','other',2,'{i:o2}',L('Kevés oxigén','Low oxygen'),Math.round(o2)+'%')}}}catch(e){}
  // fúrófej és fordulat
  try{const w=num(S.hw,0);if(w>=60)add('bit','fault',w>=95?3:w>=80?2:1,'{i:pick}',L('Fúrófej kopás','Drill bit wear'),Math.round(w)+'% · '+L('csere / javítás a Műhelyben','replace / repair in the Workshop'))}catch(e){}
  try{if(W.RPM&&RPM.ov&&RPM.ov()>0&&S.st!=='idle'&&S.mode==='drill')add('rpm','fault',2,'{i:gear}',L('Túl nagy fordulat','RPM too high'),L('a fúrófej gyorsan kopik – csökkentsd a fordulatot','the bit wears fast – lower the RPM'))}catch(e){}
  // v5.93: kőzetelakadás (stick-slip) és szárfáradás
  try{if(W.SSL){const sa=SSL.last.a,f=SSL.f();if(sa>=PHYSDATA.SLIP_WARN_A&&S.st!=='idle'&&S.mode==='drill')add('slip','fault',2,'{i:undo}',L('Stick-slip: a fúrószár akadozik','Stick-slip: drill string sticking'),L('csökkentsd a WOB-ot, vagy kapcsolj AUTO-ra','reduce WOB or switch to AUTO'),W.WOB?()=>{try{WOB.setAuto(true)}catch(e){}}:null,'AUTO');
   if(f>=PHYSDATA.SLIP_WARN_F)add('ssf','fault',f>=.9?3:2,'{i:nut}',L('Fúrószár-fáradás','Drill string fatigue'),Math.round(f*100)+'% · '+L('csere / javítás a Műhelyben','replace / repair in the Workshop'))}}catch(e){}
  // raktár
  try{const d=W.GAU&&GAU.DEF.find(q=>q.k==='cargo'),f=d?num(d.v(),0):0;if(f>=.999)add('cargo','other',1,'{i:box}',L('A raktár megtelt','Cargo hold full'),L('kirakodás a Depóban','unload at the Depot'))}catch(e){}
  A.sort((a,b)=>b.lv-a.lv||CAT[a.cat][0]-CAT[b.cat][0]);return A},
 worst(A){return A&&A.length?A[0].lv:0},
 catName(k){const c=CAT[k];return c?L(c[1],c[2]):k},
 act(i){const a=CDK.A[i];if(a&&a.act){a.act();try{if(W.FEEL)FEEL.hap(10)}catch(e){}CDK.tick()}},
 // ---------- DOM ----------
 strip(){if(typeof document==='undefined'||!document.getElementById||!document.createElement)return null;let s=document.getElementById('dSt');
  if(!s){const t=document.getElementById('top');if(!t)return null;s=document.createElement('div');s.id='dSt';s.setAttribute('role','status');
   s.innerHTML='<span class="dS dT"></span><span class="dS dD"><i>{i:vt}</i><b></b></span><span class="dS dX"><i>{i:hz}</i><b></b></span><span class="dS dA"><i>{i:shield}</i><b></b></span><button type="button" class="du-ctl dS dAl" id="dAl"><i></i><b></b></button>';
   /* v5.94: az állapotsor a fejléc része (egy sor; több hely a játéktérnek) */const rg=t.querySelector('.rg');if(rg)t.insertBefore(s,rg);else t.parentNode.insertBefore(s,t.nextSibling);const b=s.querySelector('#dAl');if(b)b.addEventListener('click',e=>{e.stopPropagation();CDK.toggleA()})}
  return s},
 // írás csak változáskor; az utolsó értéket az elem maga őrzi (a nézet újrarajzolásakor új elem = új írás)
 set(el,k,v,prop){if(!el)return;const p=prop||'textContent',f='_cdk_'+k;if(el[f]===v)return;el[f]=v;if(p==='className')el.className=v;else el[p]=v},
 shown(){try{if(typeof tab!=='undefined'&&tab!==0)return false;if(document.getElementById('mm'))return false;if(document.body&&document.body.classList&&document.body.classList.contains('cin'))return false;return true}catch(e){return false}},
 tick(force){if(typeof S==='undefined'||typeof document==='undefined'||!document.getElementById)return;const s=CDK.strip(),on=CDK.shown();CDK.vis=!!(s&&on);
  if(s){const dv=on?'':'none';if(s.style.display!==dv)s.style.display=dv;try{const de=document.documentElement;if(de.classList&&de.classList.contains('cdkon')!==CDK.vis)de.classList.toggle('cdkon',CDK.vis)}catch(e){}}
  const A=CDK.alarms();CDK.A=A;
  if(s&&on){const d=CDK.stData(),q=c=>s.querySelector(c);CDK.set(q('.dT'),'t',d.time);CDK.set(q('.dD b'),'d',d.depth);CDK.set(q('.dX b'),'x',d.x);CDK.set(q('.dA b'),'a',d.hp);CDK.set(q('.dA'),'ac','dS dA s'+d.hs,'className');
   const w=CDK.worst(A),n=A.length,b=q('#dAl');CDK.set(b,'lc','du-ctl dS dAl l'+w,'className');CDK.set(q('#dAl b'),'lt',(w>=3?L('KRITIKUS','CRITICAL'):w>=1?L('FIGYELEM','CAUTION'):L('RENDBEN','ALL OK'))+(n>1?' '+n:''));
   if(b)CDK.set(b,'la',L('Rendszerállapot – riasztások listája','System status – list of alarms'),'title');
   try{const r=s.getBoundingClientRect();const v=Math.round(r.bottom)+'px';if(CDK.tpb!==v){CDK.tpb=v;document.documentElement.style.setProperty('--tpb',v)}}catch(e){}}
  // műszerfal-értékek
  const I=CDK.insData(),gI=document.getElementById('cIns'),mi=gI&&gI.classList&&gI.classList.contains?gI.classList.contains('mini'):CDK.mini();for(const k of INS){const e=document.getElementById('dIv_'+k);if(!e)continue;const o=I[k]||{t:'–',s:0};CDK.set(e,'ic'+k,'dIv s'+o.s,'className');CDK.set(e.lastChild,'it'+k,mi&&o.m?o.m:o.t)}
  const ld=CDK.loadData(),li=document.getElementById('dLbI'),lv=document.getElementById('dLv');if(li&&lv){const w=ld?Math.round(cl(ld.r,0,1.25)/1.25*100)+'%':'0%';if(li.style.width!==w)li.style.width=w;CDK.set(li,'lsc','s'+(ld?ld.s:0),'className');CDK.set(lv,'lv',ld?Math.round(ld.r*100)+'%':'–')}
  const bw=document.getElementById('dBw');if(bw){const o=I.bit;CDK.set(bw,'bw',L('FEJ ','BIT ')+Math.round(cl(num(S.hw,0),0,100))+'%');CDK.set(bw,'bwc','dBw s'+o.s,'className')}
  const js=document.getElementById('jSt');if(js)CDK.set(js,'js',CDK.jText());CDK._I=I;
  // automata fordulat, billenőkapcsolók, tartály
  const rp=document.getElementById('dRpm');if(rp){let r='–',ov=false;try{r=String(W.RPM?Math.round(RPM.ens()*(1-(W.SSL&&S.mode==='drill'&&S.st!=='idle'?SSL.last.rpmDrop:0))):S.rp);/* v5.93: stick-slip fordulatesés */ov=!!(W.RPM&&RPM.ov()>0)}catch(e){}CDK.set(rp,'rp',r);CDK.set(document.getElementById('dRp'),'rpc','dRp'+(ov?' ov':''),'className')}
  if(document.getElementById('swM')){try{if(W.PW)PW.live()}catch(e){}const o=CDK.rkTxt();CDK.set(document.getElementById('swMV'),'m',o.m);CDK.set(document.getElementById('swGV'),'g',o.g)}
  if(on)tkDraw();
  if(on)CDK.tools();if(CDK.open)CDK.renderA()},
 toggleA(){CDK.open=!CDK.open;if(CDK.open)CDK.renderA();else{const p=document.getElementById('almP');if(p)p.remove()}},
 renderA(){if(typeof document==='undefined'||!document.createElement)return;let p=document.getElementById('almP');if(!CDK.vis){if(p)p.remove();CDK.open=false;return}
  if(!p){p=document.createElement('div');p.id='almP';p.setAttribute('role','dialog');p.addEventListener('click',e=>{e.stopPropagation();const b=e.target&&e.target.closest&&e.target.closest('[data-a]');if(b)CDK.act(+b.getAttribute('data-a'));else if(e.target&&e.target.closest&&e.target.closest('.aX'))CDK.toggleA()});document.body.appendChild(p)}
  const A=CDK.A,h=`<div class="aH"><b>${L('Rendszerállapot','System status')}</b><button type="button" class="du-btn du-btn--secondary du-btn--icon du-btn--compact aX" aria-label="${L('Bezár','Close')}">{i:close}</button></div>`+(A.length?A.map((a,i)=>`<div class="aR l${a.lv}"><span class="aI">${a.ic}</span><div class="aT"><small>${CDK.catName(a.cat)}</small><b>${a.t}</b>${a.d?`<span>${a.d}</span>`:''}</div>${a.act?`<button type="button" class="du-btn du-btn--primary du-btn--compact aB" data-a="${i}">${a.al}</button>`:''}</div>`).join(''):`<div class="aR l0"><span class="aI">{i:check}</span><div class="aT"><b>${L('Minden rendszer rendben','All systems normal')}</b></div></div>`);
  if(p._h!==h){p._h=h;p.innerHTML=h}}
};
W.CDK=CDK;
// ---------- v5.90: kettős (2 az 1-ben) műszer – közös tengely, bal félív = az első érték, jobb félív = a második (mint a hajók iker-óráin) ----------
// A számlap (keret, ívek, osztás, feliratok) előre rajzolva, képkockánként csak a két mutató, a lámpák és az értékek.
const TAU=Math.PI*2,TL0=-Math.PI+.12,TL1=-Math.PI/2-.1,TR0=-.12,TR1=-Math.PI/2+.1;
const GD={nd:{},key:{},face:{},last:0,tk:''};
function rr(x,a,b,w,h,r){x.beginPath();if(x.roundRect)x.roundRect(a,b,w,h,r);else{x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath()}}
const GG={px:0,py:0,R:0};// újrahasznosított geometria (nincs képkockánkénti objektum)
function g2Geo(w,h){const py=h-22;GG.px=w/2;GG.py=py;GG.R=Math.max(14,Math.min(py-10,w/2-12));return GG}
// s = 0: bal félív (lentről felfelé nő), s = 1: jobb félív (lentről felfelé nő)
function g2an(s,v){return s?TR0+(TR1-TR0)*v:TL0+(TL1-TL0)*v}
function g2arc(x,G,r,s,v0,v1){const a=g2an(s,v0),b=g2an(s,v1);x.beginPath();x.arc(G.px,G.py,r,Math.min(a,b),Math.max(a,b));x.stroke()}
// Kettős műszer (újradizájn F3): bronz tok szegecsekkel, pergamen számlap tustinta skálával, kúpos mutató, üveg-csillanás.
// Minden statikus réteg (tok, számlap, skála, felirat; illetve agy + üveg) méretenként egyszer készül el, gyorsítótárból
// rajzolódik; a képkockánként futó ág csak a mutatót, a lámpát és az értéket rajzolja – objektum- és szöveg-allokáció nélkül.
// A színek a ui/tokens.css tokenjeiből jönnek (a felület újraépítésekor olvasva).
const FN=[],FNL='700 11px "JetBrains Mono",ui-monospace,monospace';for(let i=0;i<=2;i++)FN[i]='700 '+(11+i*.5)+'px "JetBrains Mono",ui-monospace,monospace';
const PAL={};
function tok(n,f){try{const v=getComputedStyle(document.documentElement).getPropertyValue(n).trim();return v||f}catch(e){return f}}
function palRead(){PAL.b3=tok('--c-bronze-300','#C9A774');PAL.b5=tok('--c-bronze-500','#9C7A4D');PAL.b6=tok('--c-bronze-600','#7D5E3A');PAL.b7=tok('--c-bronze-700','#5C4428');
 PAL.p1=tok('--c-parchment-100','#F7EFE2');PAL.p2=tok('--c-parchment-200','#EDE2CC');PAL.p4=tok('--c-parchment-400','#C8B898');PAL.p6=tok('--c-parchment-600','#9A8B70');
 PAL.ink=tok('--c-ink','#19110A');PAL.i9=tok('--c-iron-950','#0E0F11');PAL.i7=tok('--c-iron-700','#25282E');PAL.cu3=tok('--c-copper-300','#ECC078');PAL.cu7=tok('--c-copper-700','#8A5319');
 PAL.ok=tok('--c-gauge-green','#8FD06A');PAL.am=tok('--c-gauge-amber','#F0B44A');PAL.rd=tok('--c-gauge-red','#E2553D')}
function rivet(x,px,py,r){const g=x.createRadialGradient(px-r*.35,py-r*.35,0,px,py,r);g.addColorStop(0,PAL.p1);g.addColorStop(.45,PAL.b3);g.addColorStop(1,PAL.b7);x.fillStyle=g;x.beginPath();x.arc(px,py,r,0,TAU);x.fill()}
function gFace2(da,db,w,h,dp){const c=document.createElement('canvas');c.width=Math.round(w*dp);c.height=Math.round(h*dp);const x=c.getContext('2d');if(!x)return c;x.scale(dp,dp);palRead();
 const G=g2Geo(w,h),RW=G.R+5;
 // tok: szálcsiszolt bronz keret, belső élfény, négy szegecs
 let g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,PAL.b3);g.addColorStop(.35,PAL.b5);g.addColorStop(1,PAL.b7);x.fillStyle=g;rr(x,0,0,w,h,6);x.fill();
 x.strokeStyle=PAL.ink;x.lineWidth=1;rr(x,.5,.5,w-1,h-1,6);x.stroke();
 if(W.DPLR){x.save();rr(x,0,0,w,h,6);x.clip();DPLR.soil(x,0,0,w,h,1);g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(255,244,210,.22)');g.addColorStop(.4,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(20,10,2,.5)');x.fillStyle=g;x.fillRect(0,0,w,h);x.restore()}
 x.globalAlpha=.55;x.strokeStyle=PAL.p1;rr(x,1.5,1.5,w-3,h-3,5);x.stroke();x.globalAlpha=1;
 rivet(x,5,5,2);rivet(x,w-5,5,2);rivet(x,5,h-5,2);rivet(x,w-5,h-5,2);
 // számlap-ablak: vastag sárgaréz gyűrű, sötét mélyedés, benne pergamen félkorong
 g=x.createLinearGradient(G.px-RW,G.py-RW,G.px+RW,G.py);g.addColorStop(0,'#fff0c4');g.addColorStop(.35,'#c08a3e');g.addColorStop(1,'#4a2f0e');x.fillStyle=g;x.beginPath();x.arc(G.px,G.py,RW+4.5,Math.PI,TAU);x.lineTo(G.px+RW+4.5,G.py+3);x.lineTo(G.px-RW-4.5,G.py+3);x.closePath();x.fill();
 x.fillStyle=PAL.ink;x.beginPath();x.arc(G.px,G.py,RW+2,Math.PI,TAU);x.lineTo(G.px+RW+2,G.py+3);x.lineTo(G.px-RW-2,G.py+3);x.closePath();x.fill();
 g=x.createRadialGradient(G.px-RW*.25,G.py-RW*.55,RW*.1,G.px,G.py-RW*.2,RW*1.1);g.addColorStop(0,PAL.p1);g.addColorStop(.7,PAL.p2);g.addColorStop(1,PAL.p4);
 x.fillStyle=g;x.beginPath();x.arc(G.px,G.py,RW,Math.PI,TAU);x.lineTo(G.px+RW,G.py+1);x.lineTo(G.px-RW,G.py+1);x.closePath();x.fill();
 if(W.DPLR){x.save();x.beginPath();x.arc(G.px,G.py,RW,Math.PI,TAU);x.closePath();x.clip();DPLR.soil(x,G.px-RW,G.py-RW,RW*2,RW,.42);x.restore()}
 // a gyűrű árnyéka a számlapon
 g=x.createRadialGradient(G.px+1,G.py+3,RW*.62,G.px,G.py,RW);g.addColorStop(0,'rgba(20,10,2,0)');g.addColorStop(1,'rgba(20,10,2,.62)');x.fillStyle=g;x.beginPath();x.arc(G.px,G.py,RW,Math.PI,TAU);x.closePath();x.fill();
 // értéksáv: vasfekete mélyedés a forgáspont alatt
 x.fillStyle=PAL.i9;rr(x,6,G.py+4,w-12,h-G.py-8,3);x.fill();x.strokeStyle=PAL.b7;x.lineWidth=1;rr(x,6.5,G.py+4.5,w-13,h-G.py-9,3);x.stroke();
 for(let s=0;s<2;s++){const d=s?db:da,red=d.red||1;
  x.lineCap='butt';x.globalAlpha=.55;x.strokeStyle=PAL.ok;x.lineWidth=2.5;g2arc(x,G,G.R-3,s,0,red);x.globalAlpha=1;
  if(d.red){x.strokeStyle=PAL.rd;x.lineWidth=4;g2arc(x,G,G.R-3,s,red,1)}
  x.strokeStyle=PAL.ink;for(let i=0;i<=10;i++){const a=g2an(s,i/10),m=i%5===0,l=m?6.5:3.5;x.lineWidth=m?1.6:.9;x.beginPath();x.moveTo(G.px+Math.cos(a)*(G.R+1),G.py+Math.sin(a)*(G.R+1));x.lineTo(G.px+Math.cos(a)*(G.R+1-l),G.py+Math.sin(a)*(G.R+1-l));x.stroke()}
  // felirat a félív belsejében (HUD-padló: 11px)
  x.fillStyle=PAL.ink;x.font=FNL;x.textAlign='center';x.textBaseline='middle';x.fillText(L(SH[d.k][0],SH[d.k][1]),G.px+(s?1:-1)*G.R*.5,G.py-G.R*.36,G.R*.78)}
 // elválasztó a két félív és a két érték között
 x.strokeStyle=PAL.ink;x.globalAlpha=.5;x.lineWidth=1;x.beginPath();x.moveTo(G.px+.5,G.py-RW);x.lineTo(G.px+.5,G.py-G.R+8);x.stroke();x.globalAlpha=1;
 x.strokeStyle=PAL.b7;x.beginPath();x.moveTo(G.px+.5,G.py+7);x.lineTo(G.px+.5,h-7);x.stroke();
 return c}
// fedőréteg: mutatóagy (sárgaréz) és – ha nincs nyugodt kép – üveg-csillanás a számlap bal felső részén
function gGlass2(w,h,dp){const c=document.createElement('canvas');c.width=Math.round(w*dp);c.height=Math.round(h*dp);const x=c.getContext('2d');if(!x)return c;x.scale(dp,dp);
 const G=g2Geo(w,h),RW=G.R+5;
 {x.save();x.beginPath();x.arc(G.px,G.py,RW,Math.PI,TAU);x.closePath();x.clip();
  let g=x.createLinearGradient(G.px-RW,G.py-RW,G.px+RW*.2,G.py-RW*.1);g.addColorStop(0,'rgba(255,255,255,.42)');g.addColorStop(.5,'rgba(255,255,255,.08)');g.addColorStop(1,'rgba(255,255,255,0)');
  x.fillStyle=g;x.beginPath();x.ellipse(G.px-RW*.35,G.py-RW*.72,RW*.85,RW*.32,-.38,0,TAU);x.fill();
  x.globalAlpha=.18;x.strokeStyle='#fff';x.lineWidth=1;x.beginPath();x.arc(G.px,G.py,RW-2.5,Math.PI*1.08,Math.PI*1.42);x.stroke();x.restore()}
 const g=x.createRadialGradient(G.px-1.4,G.py-1.4,0,G.px,G.py,5);g.addColorStop(0,PAL.p1);g.addColorStop(.4,PAL.cu3);g.addColorStop(1,PAL.cu7);
 x.fillStyle=g;x.beginPath();x.arc(G.px,G.py,4.6,0,TAU);x.fill();x.strokeStyle=PAL.ink;x.lineWidth=.8;x.stroke();
 return c}
function needle2(x,G,a,len,col){const ca=Math.cos(a),sa=Math.sin(a),tl=len*.2,bw=2.1;
 // árnyék, majd a kúpos mutató ellensúlyos farokkal
 for(let p=0;p<2;p++){const ox=p?0:1.2,oy=p?0:1.8;x.fillStyle=p?col:'rgba(0,0,0,.3)';x.beginPath();
  x.moveTo(G.px+ox+ca*len,G.py+oy+sa*len);x.lineTo(G.px+ox-sa*bw,G.py+oy+ca*bw);x.lineTo(G.px+ox-ca*tl-sa*bw*1.3,G.py+oy-sa*tl+ca*bw*1.3);
  x.lineTo(G.px+ox-ca*tl+sa*bw*1.3,G.py+oy-sa*tl-ca*bw*1.3);x.lineTo(G.px+ox+sa*bw,G.py+oy-ca*bw);x.closePath();x.fill()}}
function gDraw2(cv,da,db,va,vb,oa,ob,force){const r=cv.getBoundingClientRect();if(!(r.width>4&&r.height>4))return;const dp=Math.min(3,Math.max(1,W.devicePixelRatio||1)),w=r.width,h=r.height,W2=Math.round(w*dp),H2=Math.round(h*dp);
 const fid=da.k+'|'+db.k,fk=fid+':'+W2+'x'+H2+':'+(EN()?1:0);if(cv.width!==W2||cv.height!==H2){cv.width=W2;cv.height=H2;force=true}
 if(!GD.face[fid]||GD.face[fid].k!==fk){GD.face[fid]={k:fk,c:gFace2(da,db,w,h,dp),g:gGlass2(w,h,dp)};force=true}
 const key=va.toFixed(3)+'|'+vb.toFixed(3)+'|'+oa.t+'|'+oa.s+'|'+ob.t+'|'+ob.s;if(!force&&GD.key[fid]===key)return;GD.key[fid]=key;
 const x=cv.getContext('2d');if(!x)return;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,W2,H2);x.drawImage(GD.face[fid].c,0,0);x.setTransform(dp,0,0,dp,0,0);
 const G=g2Geo(w,h);
 for(let s=0;s<2;s++){const o=s?ob:oa,a=g2an(s,cl(s?vb:va,0,1.02));
  needle2(x,G,a,G.R-2,o.s>=2?PAL.rd:PAL.ink);
  // állapotlámpa a saját felső sarkában (nyugodt képben izzás nélkül)
  const lc=o.s>=2?PAL.rd:o.s===1?PAL.am:PAL.ok,lx=s?w-11:11;x.fillStyle=PAL.ink;x.beginPath();x.arc(lx,11,4.4,0,TAU);x.fill();
  x.fillStyle=lc;x.shadowColor=lc;x.shadowBlur=5;x.beginPath();x.arc(lx,11,3.2,0,TAU);x.fill();x.shadowBlur=0;
  // érték a saját fél alján: 11–12px, keskenyebb helyen vízszintesen sűrítve (maxWidth), nem kisebb betűvel
  x.font=FN[w<100?0:2];x.fillStyle=o.s>=2?PAL.rd:o.s===1?PAL.am:PAL.p2;x.textAlign='center';x.textBaseline='alphabetic';x.fillText(o.t,G.px+(s?1:-1)*w/4+(s?-2:2),h-7,w/2-14)}
 x.setTransform(1,0,0,1,0,0);x.drawImage(GD.face[fid].g,0,0)}
function tkDraw(force){const c=document.getElementById('dTkC');if(!c)return;const r=c.getBoundingClientRect();if(!(r.width>4&&r.height>4))return;const dp=Math.min(3,Math.max(1,W.devicePixelRatio||1)),w=r.width,h=r.height,W2=Math.round(w*dp),H2=Math.round(h*dp);
 const t=CDK.tkData(),key=W2+'x'+H2+'|'+t.f.toFixed(3)+'|'+t.g.toFixed(3)+'|'+(t.gl>.5?1:0)+'|'+(t.act?1:0);if(c.width!==W2||c.height!==H2){c.width=W2;c.height=H2;force=true}if(!force&&GD.tk===key)return;GD.tk=key;
 const x=c.getContext('2d');if(!x)return;x.setTransform(dp,0,0,dp,0,0);x.clearRect(0,0,w,h);
 let g=x.createLinearGradient(0,0,w,0);g.addColorStop(0,'#5a3e10');g.addColorStop(.5,'#e8c070');g.addColorStop(1,'#5a3e10');x.fillStyle=g;rr(x,0,0,w,h,7);x.fill();
 x.fillStyle='#0a0806';rr(x,2.5,2.5,w-5,h-5,5);x.fill();
 const top=5,bot=h-5,hh=bot-top,fw=Math.round((w-11)*.64),gx=5+fw+2,gw=w-5-gx-1;
 // üzemanyag-oszlop
 const fh=hh*t.f;g=x.createLinearGradient(0,bot-fh,0,bot);g.addColorStop(0,t.low?'#ff6a4a':'#ffc04a');g.addColorStop(1,t.low?'#7a1a10':'#9a5a10');x.fillStyle=g;x.fillRect(5,bot-fh,fw,fh);
 // porgenerátor-oszlop (kék)
 const gh=hh*t.g;g=x.createLinearGradient(0,bot-gh,0,bot);g.addColorStop(0,'#9fe6ff');g.addColorStop(1,'#0b3350');x.fillStyle=g;x.fillRect(gx,bot-gh,gw,gh);
 // osztás és üveg
 x.strokeStyle='rgba(255,240,210,.55)';x.lineWidth=1;for(const q of[.25,.5,.75]){const y=Math.round(bot-hh*q)+.5;x.beginPath();x.moveTo(5,y);x.lineTo(5+(q===.5?8:5),y);x.stroke()}
 x.strokeStyle='rgba(255,90,60,.9)';const yl=Math.round(bot-hh*.15)+.5;x.beginPath();x.moveTo(5,yl);x.lineTo(5+fw,yl);x.stroke();
 x.fillStyle='rgba(255,255,255,.1)';x.fillRect(6,top,3,hh);x.fillStyle='#3a2c18';x.fillRect(gx-2,top,2,hh);
 if(t.gl>.5||t.act){x.fillStyle='#7fd8ff';x.shadowColor='#7fd8ff';x.shadowBlur=6;x.beginPath();x.arc(gx+gw/2,top+4,2.4,0,TAU);x.fill();x.shadowBlur=0}
 const lb=document.getElementById('dTkV');if(lb){const v=t.act?'{i:vortex} '+Math.round(t.g*100)+'%':'{i:fuel} '+Math.round(t.f*100)+'%';if(lb._v!==v){lb._v=v;lb.textContent=v}const cc=t.act?'#9fe6ff':t.low?'#ff8a6a':'#f0e2c4';if(lb._c!==cc){lb._c=cc;lb.style.color=cc}}}
CDK.gDraw=gDraw2;CDK.g2an=g2an;CDK.tkDraw=tkDraw;
// ---------- v5.87: mechanikus számlálók – görgős dobok, mint egy régi kilométeróra ----------
// Mélységszámláló: 7 dob (méter), a legkisebb folyamatosan gördül, a nagyobbak csak az alattuk lévők 9->0 átfordulásakor (valódi számlálómű).
// Fékszámláló: zuhanás közben a NET.eta() előrejelzéséből: hány mp múlva kell legkésőbb a zuhanóféket BE kapcsolni, hogy a gép ne csapódjon be
// (1 mp tartalék a reakcióra – a korai fékezés nem árt: a karok megállítják és rögzítik a gépet az aknában, [down] elengedi). 3-2-1 hangjelzés, „MOST!” villogás; koppintás zuhanás közben = fék BE. Csak olvas, a fizikát nem módosítja.
const CT={eta:null,et:0,beep:99,now:false,MARGIN:1,od:'',bc:''};
// az i. dob (0 = legkisebb helyiérték) számjegye és gördülési hányada (0..1)
function odDig(v,n){const o=[];v=Math.max(0,+v||0);for(let i=0;i<n;i++){const p=Math.pow(10,i),d=Math.floor(v/p)%10;let f;if(i===0)f=v-Math.floor(v);else{const r=v%p;f=r>p-1?r-(p-1):0}o.push([d,cl(f,0,1)])}return o}
// a fékszámláló állapota (k) és ideje (t mp, vagy null)
function ctState(){const N=W.NET;if(!N||typeof S==='undefined'||!S)return{k:'idle',t:null};if(S.bkh)return{k:'grip',t:null};if(!N.falling){CT.eta=null;return{k:'idle',t:null}}
 const now=Date.now();if(!CT.eta||now-CT.et>200){try{CT.eta=N.eta?N.eta():null}catch(e){CT.eta=null}CT.et=now}
 const e=CT.eta,el=(now-CT.et)/1000;if(!e)return{k:'idle',t:null};
 let m=null;try{m=Math.max(0,N.floor(S.x,S.depth)-S.depth);if(!isFinite(m))m=null}catch(er){m=null}
 if(e.auto)return{k:'auto',m,t:e.imp==null?null:Math.max(0,e.imp-el)};if(e.brk)return{k:e.safe?'brk':'brkX',t:null,m};
 if(e.ok)return{k:'ok',m,t:e.imp==null?null:Math.max(0,e.imp-el)};if(e.late)return{k:'late',t:0,m};
 const t=Math.max(0,e.t-CT.MARGIN-el);return{k:t<=0?'now':'cd',t,m}}
// felirat, lámpaszín, villogás
const CTX={idle:['FÉKSZÁMLÁLÓ','BRAKE TIMER',''],grip:['RÖGZÍTVE','LOCKED','#4fd06a'],auto:['AUTO FÉK · TALAJIG','AUTO BRAKE · GROUND','#f0b030'],
 brk:['FÉKEZ · RENDBEN','BRAKING · OK','#4fd06a'],brkX:['FÉKEZ · ÜTKÖZIK!','BRAKING · IMPACT!','#ff3b2f',1],ok:['NEM KELL FÉK','NO BRAKE NEEDED','#4fd06a'],
 cd:['FÉK BE … MÚLVA','BRAKE ON IN',''],now:['FÉK BE MOST!','BRAKE ON NOW!','#ff3b2f',1],late:['KÉSŐ · FÉK BE!','TOO LATE · BRAKE!','#ff3b2f',1]};
function ctInfo(st){const c=CTX[st.k]||CTX.idle;let lc=c[2];if(st.k==='cd')lc=st.t>5?'#4fd06a':st.t>2?'#f0b030':'#ff3b2f';const hot=!!c[3]||(st.k==='cd'&&st.t<=2);
 return{lab:L(c[0],c[1]),lc,bl:hot,lv:hot?3:st.k==='cd'&&st.t<=5?2:0}}
// a keret (koszos sárgaréz, sötét belső) méretenként egyszer készül el
const CF={};
function ctBase(w,h,dp){const k=w.toFixed(1)+'x'+h.toFixed(1)+'@'+dp;if(CF.k===k)return CF.c;const c=document.createElement('canvas');c.width=Math.round(w*dp);c.height=Math.round(h*dp);const x=c.getContext('2d');if(!x)return null;x.scale(dp,dp);
 let g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#e6c178');g.addColorStop(.45,'#94682a');g.addColorStop(1,'#3e2a08');x.fillStyle=g;rr(x,0,0,w,h,7);x.fill();if(W.DPLR){x.save();rr(x,0,0,w,h,7);x.clip();DPLR.soil(x,0,0,w,h,1);x.restore()}
 g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#0d0a07');g.addColorStop(1,'#241c13');x.fillStyle=g;rr(x,2.5,2.5,w-5,h-5,5);x.fill();x.strokeStyle='rgba(255,244,212,.6)';x.lineWidth=.8;x.beginPath();x.moveTo(7,.7);x.lineTo(w-7,.7);x.stroke();CF.k=k;CF.c=c;return c}
function ctFrame(x,w,h,lab,lc,on){const dp=Math.min(3,Math.max(1,W.devicePixelRatio||1)),b=ctBase(w,h,dp);if(b)x.drawImage(b,0,0,w,h);
 const ly=h<33?7.5:8.5;let fs=h<33?8.5:9;x.font='800 '+fs+'px "JetBrains Mono",ui-monospace,monospace';const mw=w-12-(lc?10:0);while(fs>5&&x.measureText(lab).width>mw){fs-=.5;x.font='800 '+fs+'px "JetBrains Mono",ui-monospace,monospace'}
 x.fillStyle='#d8b878';x.textAlign='left';x.textBaseline='middle';x.fillText(lab,6,ly);
 if(lc){x.fillStyle=on?lc:'#2a2118';if(on){x.shadowColor=lc;x.shadowBlur=6}x.beginPath();x.arc(w-8,ly,h<33?2.6:3,0,TAU);x.fill();x.shadowBlur=0}}
// egy dob: d = számjegy (gördül a következőre) vagy jel; red = piros (tized) dob
function ctDrum(x,X,Y,w,h,d,f,red){x.save();x.beginPath();x.rect(X,Y,w,h);x.clip();const c=red?['#2a0503','#9a2414']:['#070706','#34322d'];
 let g=x.createLinearGradient(0,Y,0,Y+h);g.addColorStop(0,c[0]);g.addColorStop(.5,c[1]);g.addColorStop(1,c[0]);x.fillStyle=g;x.fillRect(X,Y,w,h);
 x.fillStyle=red?'#fff0e4':'#f2ead8';x.font='700 '+Math.max(8,Math.round(Math.min(h*.8,w*1.45)))+'px "JetBrains Mono",ui-monospace,monospace';x.textAlign='center';x.textBaseline='middle';
 const cx=X+w/2,cy=Y+h/2+1;if(typeof d==='number'){const yo=-f*h;x.fillText(String(d),cx,cy+yo);if(f>0)x.fillText(String((d+1)%10),cx,cy+yo+h)}else x.fillText(d,cx,cy);
 g=x.createLinearGradient(0,Y,0,Y+h);g.addColorStop(0,'rgba(0,0,0,.8)');g.addColorStop(.3,'rgba(0,0,0,0)');g.addColorStop(.62,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.8)');x.fillStyle=g;x.fillRect(X,Y,w,h);
 x.fillStyle='rgba(255,255,255,.07)';x.fillRect(X,Y+h*.18,w,h*.16);x.restore()}
// dobsor: cells = [[számjegy|jel, hányad, piros?, rés előtte]], jobbra az egység
function ctRow(x,w,h,cells,unit){const X0=5,Y=h<33?11.5:14,H=h-Y-(h<33?3.5:4),uw=unit?Math.max(7,unit.length*5+3):0;let gaps=0;cells.forEach((c,i)=>{if(i)gaps+=c[3]||1});
 const dw=Math.max(5,(w-X0*2-uw-gaps)/cells.length);let X=X0;x.fillStyle='#000';x.fillRect(X0-1,Y-1,w-X0*2-uw+2,H+2);
 cells.forEach((c,i)=>{if(i)X+=c[3]||1;ctDrum(x,X,Y,dw,H,c[0],c[1],c[2]);X+=dw});
 if(unit){x.fillStyle='#bfae8c';x.font='700 11px "JetBrains Mono",ui-monospace,monospace';x.textAlign='center';x.textBaseline='middle';x.fillText(unit,w-X0-uw/2+1,Y+H/2+1)}}
function cvPrep(id){const c=document.getElementById(id);if(!c||!c.getBoundingClientRect)return null;const r=c.getBoundingClientRect();if(!(r.width>8&&r.height>8))return null;const dp=Math.min(3,Math.max(1,W.devicePixelRatio||1)),W2=Math.round(r.width*dp),H2=Math.round(r.height*dp);
 let rs=false;if(c.width!==W2||c.height!==H2){c.width=W2;c.height=H2;rs=true}const x=c.getContext&&c.getContext('2d');if(!x)return null;return{c,x,w:r.width,h:r.height,dp,k:W2+'x'+H2+(EN()?'e':'h'),rs}}
function odDraw(force){const P=cvPrep('dOdC');if(!P)return;const v=Math.max(0,num(typeof S!=='undefined'&&S?S.depth:0,0)),key=P.k+'|'+v.toFixed(2);if(!force&&!P.rs&&CT.od===key)return;CT.od=key;
 const x=P.x;x.setTransform(P.dp,0,0,P.dp,0,0);x.clearRect(0,0,P.w,P.h);ctFrame(x,P.w,P.h,L('MÉLYSÉG','DEPTH'),'',false);
 const D=odDig(v,7),cells=[];for(let i=6;i>=0;i--)cells.push([D[i][0],D[i][1],false,i===5||i===2?3:1]);ctRow(x,P.w,P.h,cells,'m')}
function bcDraw(st,force){const I=ctInfo(st),b=document.getElementById('dBc');if(b)CDK.set(b,'bcl','du-ctl dBc l'+I.lv,'className');const P=cvPrep('dBcC');if(!P)return;
 const blink=I.bl?Math.floor(Date.now()/250)%2:1,tv=st.t==null?null:Math.min(99.9,st.t);
 const mv=st.m==null?null:Math.min(9999,st.m),key=P.k+'|'+st.k+'|'+(tv==null?'-':tv.toFixed(2))+'|'+(mv==null?'-':mv.toFixed(1))+'|'+blink+'|'+I.lc;if(!force&&!P.rs&&CT.bc===key)return;CT.bc=key;
 const x=P.x;x.setTransform(P.dp,0,0,P.dp,0,0);x.clearRect(0,0,P.w,P.h);/* v5.99: zuhanás közben a dobok a talajig hátralévő MÉTERT mutatják (4 dob), a másodperc a felirat mögé kerül */
 if(mv!=null){ctFrame(x,P.w,P.h,I.lab+(tv!=null?' · '+tv.toFixed(1).replace('.',W.I18N?I18N.dc:',')+' s':''),I.lc||'#4fd06a',!!I.lc&&!!blink);const D=odDig(mv,4),c4=[];for(let i=3;i>=0;i--)c4.push([D[i][0],D[i][1],mv<20&&i===0,1]);ctRow(x,P.w,P.h,c4,'m');if(I.lv>=3&&!blink){x.fillStyle='rgba(255,40,20,.22)';rr(x,2,2,P.w-4,P.h-4,6);x.fill()}return}
 ctFrame(x,P.w,P.h,I.lab,I.lc||'#4fd06a',!!I.lc&&!!blink);
 /* két egész dob + piros tized dob (legfeljebb 99,9 mp) */let cells;if(tv==null)cells=[['–',0,false],['–',0,false],['–',0,true,3]];else{const D=odDig(tv*10,3);cells=[[D[2][0],D[2][1],false],[D[1][0],D[1][1],false],[D[0][0],D[0][1],true,3]]}
 ctRow(x,P.w,P.h,cells,'s');if(I.lv>=3&&!blink){x.fillStyle='rgba(255,40,20,.22)';rr(x,2,2,P.w-4,P.h-4,6);x.fill()}}
// hangjelzés: 3-2-1 másodpercnél rövid csippanás, „MOST!” (és késő) pillanatában hosszabb, magasabb hang + rezgés
function ctSfx(st){try{if(st.k==='cd'){const s=Math.ceil(st.t);if(s<CT.beep&&s<=3&&s>=1){if(typeof beep==='function')beep(880,.07,.05)}CT.beep=s;CT.now=false;return}
  if(st.k==='now'||st.k==='late'){if(!CT.now){CT.now=true;if(typeof beep==='function')beep(1320,.2,.08);if(typeof navigator!=='undefined'&&navigator.vibrate)navigator.vibrate([60,40,60])}return}
  CT.beep=99;CT.now=false}catch(e){}}
CDK.ctDraw=function(force){if(typeof document==='undefined'||!document.getElementById||!CDK.vis)return;if(!document.getElementById('dCt'))return;const st=ctState();ctSfx(st);
 const ci=document.getElementById('cIns'),ac=st.k!=='idle';if(ci&&ci._bc!==ac){ci._bc=ac;if(ci.classList)ci.classList.toggle('bcA',ac)}odDraw(force);bcDraw(st,force)};
CDK.ctState=ctState;CDK.ctInfo=ctInfo;CDK.odDig=odDig;CDK.CT=CT;
// koppintás a fékszámlálóra zuhanás közben: zuhanófék BE (ugyanaz, mint a tolókar felhúzása)
CDK.bcTap=function(){try{if(W.NET&&NET.falling&&W.BK&&!BK.on){BK.set(true);BK.fb(true);return true}}catch(e){}return false};
// a négy érték mutatója (két kettős órán) rugózva követi a valós értéket (~30 fps, csak ha látszik és változik)
CDK.gauges=function(dt,force){if(typeof document==='undefined'||!document.querySelectorAll||!CDK.vis)return;const g=document.getElementById('cIns');if(!g||g.classList.contains('mini'))return;
 const D=W.GAU?GAU.DEF:[],I=CDK._I||CDK.insData(),sm=(k,d)=>{let v=0;try{v=cl(num(d.v(),0),0,1.02)}catch(e){}const n=GD.nd[k]==null?v:GD.nd[k]+(v-GD.nd[k])*Math.min(1,(dt||.033)*7);GD.nd[k]=Math.abs(n-v)<.0008?v:n;return GD.nd[k]};
 for(const cv of document.querySelectorAll('.cdk canvas.dG')){const a=cv.getAttribute('data-k'),b=cv.getAttribute('data-b'),da=D.find(q=>q.k===a),db=D.find(q=>q.k===b);if(!da||!db)continue;
  gDraw2(cv,da,db,sm(a,da),sm(b,db),I[a]||{t:'–',s:0},I[b]||{t:'–',s:0},force)}};
// kettős órán a koppintás oldala dönt: bal fél = első érték, jobb fél = második
CDK.gSide=function(cv,cx){const a=cv.getAttribute('data-k'),b=cv.getAttribute('data-b');if(!b)return a;try{const r=cv.getBoundingClientRect();return cx>r.left+r.width/2?b:a}catch(e){return a}};
// ---------- a kiemelt figyelmeztető sáv (WRN): a legsúlyosabb riasztás nem veszhet el ----------
// A WRN saját előrejelzései (zuhanás, hő/nyomás, üzemanyag) változatlanok; ha ezeknél súlyosabb, FÜGGETLEN, azonnali veszély van
// (kritikus oxigén, gáz, kőzetütés, falösszenyomódás), a sáv azt mutatja.
function hookW(){if(!W.WRN||WRN._cdk)return;WRN._cdk=1;const p0=WRN.pick,a0=WRN.act;
 WRN.pick=function(){const o=p0.apply(this,arguments);let A=[];try{A=CDK.alarms()}catch(e){}const ind=['o2','gas','rock','conv'],t=A.find(a=>a.lv>=3&&ind.includes(a.id));/* csak független, azonnali veszély kerül a sávba; a többi (pl. kritikus páncél) a rendszerállapot-lámpán és a listában – a WRN saját működése változatlan */
  if(t&&(!o||o.lv<3))return{k:'alm',lv:3,a:t,t:t.ic+' '+t.t.toUpperCase()+(t.d?' – '+t.d:'')+(t.act?L(' · koppints: ',' · tap: ')+t.al.replace(/^\S+\s/,''):L(' · koppints a részletekért',' · tap for details'))};return o};
 WRN.act=function(){const w=WRN.cur;if(w&&w.k==='alm'){if(w.a&&w.a.act)w.a.act();else{CDK.open=false;CDK.toggleA()}return true}return a0.apply(this,arguments)}}
hookW();CDK.hookP();
if(typeof document!=='undefined'&&document.createElement){try{const st=document.createElement('style');st.textContent=[
 /* A) felső állapotsáv */
 '#dSt{display:flex;align-items:center;gap:6px;padding:2px 8px;background:linear-gradient(#1d1711,#15110c);border-bottom:1px solid #5a4020;box-shadow:inset 0 1px 0 rgba(255,210,140,.08);font:700 12px/1.2 var(--hd-font);color:#f0e2c4;white-space:nowrap;overflow:hidden;position:relative;z-index:7}',
 '#dSt .dS{display:inline-flex;align-items:center;gap:3px;min-width:0;font-variant-numeric:tabular-nums}#dSt .dS i{font-style:normal;color:#c9a26a;font-size:11px}',
 '#dSt .dD,#dSt .dX{padding-left:6px;border-left:1px solid #3a2c18}#dSt .dA{padding-left:6px;border-left:1px solid #3a2c18}#dSt .dA.s0 b{color:#7fe08f}#dSt .dA.s1 b{color:#f0c050}#dSt .dA.s2 b{color:#ff6a55}',
 '#dSt .dAl{margin-left:auto;display:inline-flex;align-items:center;gap:5px;min-height:36px;padding:0 10px;border-radius:18px;border:1px solid #6b4a12;background:#0f0c08;color:#cfe8c8;font:800 11px/1 var(--hd-font);letter-spacing:.04em;cursor:pointer;touch-action:manipulation}',
 '#dSt .dAl i{width:9px;height:9px;border-radius:50%;background:#4fd06a;box-shadow:0 0 6px #4fd06a}',
 '#dSt .dAl.l1 i,#dSt .dAl.l2 i{background:#f0b030;box-shadow:0 0 6px #f0b030}#dSt .dAl.l1,#dSt .dAl.l2{color:#ffd88a;border-color:#a8781c}',
 '#dSt .dAl.l3{color:#fff;border-color:#ff3b2f;background:#5a0c06}#dSt .dAl.l3 i{background:#ff3b2f;box-shadow:0 0 8px #ff3b2f;animation:duiP .8s steps(2,jump-none) infinite}',
 '@keyframes duiP{50%{opacity:.25}}@media (prefers-reduced-motion:reduce){#dSt .dAl.l3 i{animation:none}}',
 'body.cin #dSt,body[data-mm="1"] #dSt{display:none!important}',
 '@media (max-width:380px){#dSt{gap:4px;font-size:11px;padding:4px 6px}#dSt .dD,#dSt .dX,#dSt .dA{padding-left:4px}#dSt .dAl{padding:0 7px;font-size:10px}}',
 '@media (max-width:340px){#dSt .dX{display:none}}',
 /* riasztási lista és a kiemelt sáv helye: közvetlenül a felső állapotsáv alatt */
 'html #wrnB{top:calc(var(--tpb,120px) + 6px)}',
 'html.cdkon body:not([data-mm="1"]) #toast{top:calc(var(--tpb,50px) + 6px)!important}',
 '#almP{position:fixed;left:50%;transform:translateX(-50%);top:calc(var(--tpb,120px) + 6px);z-index:8800;width:min(94vw,480px);max-height:60vh;overflow:auto;border-radius:12px;border:1px solid #8a6424;background:#14100b;box-shadow:0 10px 30px rgba(0,0,0,.7);font:13px/1.3 var(--hd-font);color:#f0e2c4}',
 '#almP .aH{display:flex;align-items:center;justify-content:space-between;padding:8px 10px;border-bottom:1px solid #3a2c18;color:#e8c27a}#almP .aX{all:unset;cursor:pointer;width:36px;height:32px;text-align:center;font-size:16px;color:#cdbfa8}',
 '#almP .aR{display:flex;align-items:center;gap:8px;padding:8px 10px;border-bottom:1px solid #2a2016;border-left:4px solid #4fd06a}#almP .aR.l1{border-left-color:#c9a03a}#almP .aR.l2{border-left-color:#f0a020;background:rgba(240,160,32,.06)}#almP .aR.l3{border-left-color:#ff3b2f;background:rgba(255,59,47,.1)}',
 '#almP .aI{font-size:18px;width:24px;text-align:center}#almP .aT{flex:1;min-width:0;display:flex;flex-direction:column}#almP .aT small{font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:#a89070}#almP .aT span{font-size:12px;color:#cdbfa8}',
 '#almP .aB{min-height:36px;padding:0 10px;border-radius:9px;border:1px solid #b07f2c;background:linear-gradient(#3a2a14,#22180c);color:#ffe0a0;font:700 12px var(--hd-font);white-space:nowrap}',
 /* D) vezérlőpult: tömör ipari konzol, csoportokba rendezve (v5.85) */
 '#v .dock.hudB.cdk{background:linear-gradient(#4e483f,#272320)!important;border-top:0!important;box-shadow:0 -2px 8px rgba(0,0,0,.6)!important;padding:13px 6px 5px!important;pointer-events:auto}',
 '.cdk .cGrp{position:relative;border:1px solid #3e2d14;border-radius:8px;background:rgba(0,0,0,.28);box-shadow:inset 0 1px 0 rgba(255,210,140,.05);padding:7px 5px 4px;min-width:0;box-sizing:border-box}',
 '.cdk .cH{position:absolute;top:-6px;left:8px;margin:0;padding:0 4px;font:800 8px/12px var(--hd-font);letter-spacing:.14em;color:#c9a26a;background:#18130d;border-radius:3px;pointer-events:none;z-index:1}',
 /* C) műszerfal (v5.90): balra a két számláló egymás alatt, mellette két kettős óra (NYOMÁS|HŐ, RAKTÁR|FEJ) – egyetlen sor */
 '.cdk .c-ins{display:flex;align-items:stretch;gap:4px;padding:7px 4px 4px}.cdk .dGr{flex:1 1 0;min-width:0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px}',
 '.cdk .dIn{min-width:0;display:flex;flex-direction:column}.cdk .dIn canvas.dG{display:block;width:100%;height:var(--gh,68px);border-radius:10px;cursor:pointer;touch-action:manipulation;filter:none}',
 '.cdk .dIv{display:none;align-items:center;justify-content:center;gap:4px;max-width:100%;font:700 11px/14px var(--hd-font);color:#f0e2c4;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-variant-numeric:tabular-nums}',
 '.cdk .dIv i{flex:0 0 auto;width:8px;height:8px;border-radius:50%;background:#4fd06a;box-shadow:0 0 5px #4fd06a}.cdk .dIv.s1 i{background:#f0b030;box-shadow:0 0 5px #f0b030}.cdk .dIv.s2 i{background:#ff3b2f;box-shadow:0 0 6px #ff3b2f}.cdk .dIv.s2{color:#ffb4a8}',
 '.cdk .cTg{position:absolute;top:-10px;right:8px;z-index:2;width:46px;height:20px;padding:0;border-radius:7px;border:1px solid #8a6424;background:linear-gradient(#2e2416,#18120b);color:#ffe0a0;font:700 13px/1 var(--hd-font);cursor:pointer;touch-action:manipulation}',
 '.cdk .cTg::after{content:"";position:absolute;inset:-6px -4px}.cdk .dIv small{display:none}',
 /* v5.87: mélységszámláló + fékszámláló; v5.90: egymás alatt, az órák mellett */
 '.cdk .dCt{flex:0 0 37%;min-width:0;display:flex;margin:0}.cdk .dCw{flex:1;display:flex;flex-direction:column;gap:4px;min-width:0;height:var(--gh,68px)}',
 '.cdk .dOd{flex:1 1 0;min-width:0;min-height:0}.cdk .dBc{flex:1 1 0;min-height:0;min-width:0;padding:0;margin:0;border:0;background:none;border-radius:8px;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}',
 '.cdk .dOd canvas,.cdk .dBc canvas{display:block;width:100%;height:100%;border-radius:8px}.cdk .dBc.l2{box-shadow:0 0 8px rgba(240,176,48,.55)}.cdk .dBc.l3{animation:dBcP .5s infinite}',
 '@keyframes dBcP{50%{box-shadow:0 0 14px 3px rgba(255,59,47,.85)}}@media (prefers-reduced-motion:reduce){.cdk .dBc.l3{animation:none;box-shadow:0 0 10px 2px rgba(255,59,47,.8)}}',
 /* v5.90: tömör mód = egyetlen sor: a 4 érték + nyitógomb; zuhanáskor a fékszámláló a FEJ helyére kerül (a mélység a felső állapotsávban is látszik) */
 '.cdk .c-ins.mini .dCt{flex:0 0 66px;margin:0}.cdk .c-ins.mini:not(.bcA) .dCt{display:none}.cdk .c-ins.mini.bcA .dIv[data-k="bit"]{display:none}.cdk .c-ins.mini.bcA .dGr{grid-template-columns:minmax(0,1.3fr) minmax(0,1fr) minmax(0,1fr)!important}.cdk .c-ins.mini .dCw{flex-direction:row;height:32px}.cdk .c-ins.mini .dOd{display:none}.cdk .c-ins.mini .dIn{display:contents}.cdk .c-ins.mini .cTg{order:9}',
 /* tömör (egysoros) műszerfal */
 '.cdk .c-ins.mini{display:flex;align-items:center;gap:3px;padding:5px 3px 4px}.cdk .c-ins.mini .dGr{flex:1;min-width:0;gap:3px;grid-template-columns:minmax(0,1.32fr) minmax(0,1fr) minmax(0,1.05fr) minmax(0,.82fr)}',
 '.cdk .c-ins.mini .cTg{position:relative;top:auto;right:auto;flex:0 0 34px;width:34px;height:32px;font-size:15px}.cdk .c-ins.mini canvas.dG{display:none}',
 '.cdk .c-ins.mini .dIv{display:flex;box-sizing:border-box;width:100%;height:32px;padding:0 3px;gap:3px;border:1px solid #3a2c18;border-radius:7px;background:#0d0a07;font-size:var(--text-2xs);letter-spacing:-.01em;line-height:1;cursor:pointer;touch-action:manipulation}',
 '.cdk .c-ins.mini .dIv small{display:inline;flex:0 0 auto;font:800 var(--text-2xs)/1 var(--hd-font);letter-spacing:0;color:#a89070}.cdk .c-ins.mini .dIv span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.cdk .c-ins.mini .dIv i{width:7px;height:7px}',
 '.cdk .c-ins.mini .dIv.s1{border-color:#a8781c}.cdk .c-ins.mini .dIv.s2{border-color:#ff3b2f;background:#2a0805}',
 /* MOZGÁS | FÚRÁS + ENERGIA + MŰVELETEK | ZUHANÓFÉK */
 '.cdk .hbRow{display:grid!important;grid-template-columns:auto minmax(0,1fr) auto!important;gap:5px!important;align-items:stretch!important;margin-top:6px;pointer-events:auto}',
 '.cdk .cMov{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;min-width:0}.cdk .joy.lev{width:var(--jw,90px);height:var(--jw,90px)}.cdk .cMov{justify-content:stretch!important;align-items:stretch!important}.cdk .joy.kpad{width:calc(var(--jw,90px) + 34px)!important;height:auto!important;min-height:var(--jw,90px);flex:1 1 auto}.cdk .cMov .kpad~.jSt{display:none}',
 '.cdk .jSt{max-width:calc(var(--jw,90px) + 8px);min-height:14px;padding:1px 6px;border-radius:7px;background:#0d0a07;border:1px solid #3a2c18;font:700 10px/12px var(--hd-font);color:#e8d6b0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;letter-spacing:.02em}',
 '.cdk .jSt.stop{cursor:pointer;touch-action:none;user-select:none;-webkit-user-select:none;min-height:22px;line-height:20px;border-color:#a33a2a;background:linear-gradient(#2a1410,#160a07);box-shadow:inset 0 1px 0 rgba(255,140,110,.18),0 0 6px rgba(255,80,50,.25)}.cdk .jSt.stop::before{content:attr(data-stop) " · ";color:#ff6a55;padding-left:12px;background:linear-gradient(#ff6a55,#ff6a55) 0 50%/8px 8px no-repeat}.cdk .jSt.stop:active{transform:translateY(1px)}',
 '.cdk .hbSide{display:flex!important;flex-direction:column!important;justify-content:space-between!important;gap:7px!important;height:auto!important;min-width:0;max-width:none!important}',
 /* v5.90: FÚRÁS és SZONDA egy sorban (hibrid sáv) */
 '.cdk .hbR1{display:flex;gap:5px;min-width:0}.cdk .hbR1>.c-drl{flex:1 1 auto;min-width:0}',
 '.cdk .hbR1 .dLl{display:none}.cdk .hbR1 .dLb{min-width:24px}',
 /* FÚRÁS: automata fordulat + terhelés + fej (a csúszka megszűnt) */
 '.cdk .c-drl{padding:6px 4px 3px;display:flex;align-items:center}.cdk .c-drl>.dDr{flex:1}.cdk .dDr{display:flex;align-items:center;gap:5px;min-width:0;white-space:nowrap}',
 '.cdk .dRp{flex:0 0 auto;display:inline-flex;align-items:baseline;gap:3px;padding:2px 5px;border-radius:6px;background:#0d0a07;border:1px solid #2f4a24;font:700 9px/12px var(--hd-font);color:#9fd890}.cdk .dRp small{font-size:7.5px;letter-spacing:.05em;color:#a89070}.cdk .dRp b{font-size:11px;font-variant-numeric:tabular-nums;color:#e8f6d8}.cdk .dRp.ov{border-color:#a33}.cdk .dRp.ov b{color:#ff8a6a}',
 '.cdk .dLd{flex:1;min-width:0;display:flex;align-items:center;gap:4px;font:700 9.5px/12px var(--hd-font);color:#cdbfa8;white-space:nowrap}',
 '.cdk .dLl{letter-spacing:.04em;color:#a89070;font-size:8px}.cdk .dLb{flex:1;min-width:16px;height:6px;border-radius:3px;background:#2a2218;overflow:hidden;box-shadow:inset 0 1px 2px #000}.cdk .dLb i{display:block;height:100%;width:0;background:#4fb86a}.cdk .dLb i.s1{background:#e0a030}.cdk .dLb i.s2{background:#e5533a}',
 '.cdk #dLv{min-width:28px;text-align:right;color:#f0e2c4}.cdk .dDr .dBw{display:none}.cdk .dBw{padding-left:4px;border-left:1px solid #3a2c18}.cdk .dBw.s1{color:#f0c050}.cdk .dBw.s2{color:#ff6a55}',
 /* ENERGIA: 2-az-1-ben tartály + MOTOR és GENERÁTOR billenőkapcsoló + HYD – egyforma magasság */
 '.cdk .c-en{padding:6px 4px 4px}.cdk .enR{display:flex;align-items:stretch;gap:4px;height:var(--eh,54px)}',
 '.cdk .dTk{flex:0 0 42px;margin:0;padding:0;border:0;background:none;color:inherit;font:inherit;display:flex;flex-direction:column;align-items:center;gap:2px;min-width:0;cursor:pointer;touch-action:manipulation}.cdk .dTk canvas{display:block;width:100%;flex:1;min-height:0}.cdk .dTk b{font:800 9px/10px var(--hd-font);color:#f0e2c4;white-space:nowrap;font-variant-numeric:tabular-nums}',
 /* v5.86: használt, koszos, térhatású ipari billenőkapcsoló – festett acéllemez szegecsekkel, karcokkal, olajfoltokkal; mélyített keretben bakelit billenő,
    amelynek a megnyomott fele perspektívával befelé dől, a kiálló fele fényesre kopott (ujjnyom); kopott I / O festés */
 '.cdk{--gr:url("data:image/svg+xml;utf8,<svg xmlns=%27http://www.w3.org/2000/svg%27 width=%2764%27 height=%2764%27><filter id=%27n%27><feTurbulence type=%27fractalNoise%27 baseFrequency=%27.85%27 numOctaves=%272%27 stitchTiles=%27stitch%27/><feColorMatrix values=%270 0 0 0 .2 0 0 0 0 .14 0 0 0 0 .07 0 0 0 .6 0%27/></filter><rect width=%27100%25%27 height=%27100%25%27 filter=%27url(%23n)%27/></svg>")}',
 '.cdk .enR .tb.sw{flex:1 1 0;min-width:0;height:100%!important;min-height:0!important;margin:0!important;padding:4px 2px 3px!important;display:flex!important;flex-direction:column;align-items:center;justify-content:space-between;gap:2px;border-radius:7px!important;border:1px solid #1a140c!important;color:#e8d6b0!important;text-shadow:0 1px 0 rgba(0,0,0,.8)!important;position:relative;cursor:pointer;touch-action:manipulation;font:inherit;'
 +'background:linear-gradient(170deg,#4a4030,#2c251a 45%,#1d1810);box-shadow:0 3px 0 #0a0705,0 4px 6px rgba(0,0,0,.6)}',
 '.cdk .enR .tb.sw .rkL{font:800 7.5px/10px var(--hd-font);letter-spacing:0;white-space:nowrap;color:#bfa070;opacity:.85;max-width:100%;overflow:hidden;text-overflow:ellipsis;text-shadow:0 1px 0 #000,0 -1px 0 rgba(255,220,160,.08)}',
 /* mélyített keret */
 '.cdk .enR .tb.sw .rkP{position:relative;display:flex;flex-direction:column;width:30px;flex:1;min-height:0;max-height:42px;padding:3px;box-sizing:border-box;border-radius:6px;background:var(--gr),linear-gradient(#0c0a08,#1a1612);box-shadow:inset 0 3px 5px rgba(0,0,0,.95),inset 0 -1px 0 rgba(255,235,190,.1),0 1px 0 rgba(255,225,170,.14),0 -1px 0 rgba(0,0,0,.6)}',
 /* a billenő teste: kopott bakelit, perspektívával dől (KI: az O fele befelé, BE: az I fele befelé) */
 '.cdk .enR .tb.sw .rkK{flex:1;display:flex;flex-direction:column;border-radius:4px;overflow:hidden;background:var(--gr),linear-gradient(#34302b,#1b1916);transform:perspective(70px) rotateX(-20deg);transform-origin:50% 50%;transition:transform .11s cubic-bezier(.3,1.5,.5,1),box-shadow .11s;box-shadow:0 -3px 0 #4a443c,0 -4px 0 #15120e,0 3px 4px rgba(0,0,0,.85)}',
 '.cdk .enR .tb.sw .rkP i.rkT,.cdk .enR .tb.sw .rkP i.rkB{flex:1;display:flex;align-items:center;justify-content:center;font:700 var(--text-2xs)/1 var(--font-mono);font-style:normal;background:none;box-shadow:none;border-radius:0;margin:0}',
 /* kiálló fél: fényesre kopott ujjnyom; megnyomott fél: árnyékban, kosz a peremén */
 '.cdk .enR .tb.sw .rkT{color:rgba(235,228,210,.82);background:radial-gradient(ellipse 60% 55% at 46% 42%,rgba(255,245,225,.22),transparent 70%),linear-gradient(rgba(255,255,255,.12),rgba(255,255,255,0))!important;text-shadow:0 0 1px rgba(255,255,255,.3)}',
 '.cdk .enR .tb.sw .rkB{color:rgba(200,192,175,.55);background:linear-gradient(rgba(0,0,0,.25),rgba(0,0,0,.6)),radial-gradient(ellipse 80% 40% at 50% 100%,rgba(60,40,15,.5),transparent 70%)!important;box-shadow:inset 0 3px 4px rgba(0,0,0,.7)!important}',
 '.cdk .enR .tb.sw.run .rkK,.cdk .enR .tb.sw.start .rkK,.cdk .enR .tb.sw.bad .rkK{transform:perspective(70px) rotateX(20deg);box-shadow:0 3px 0 #4a443c,0 4px 0 #15120e,0 -2px 3px rgba(0,0,0,.6)}',
 '.cdk .enR .tb.sw.run .rkT,.cdk .enR .tb.sw.start .rkT,.cdk .enR .tb.sw.bad .rkT{color:#8dff96;background:linear-gradient(rgba(0,0,0,.6),rgba(0,0,0,.25)),radial-gradient(ellipse 80% 40% at 50% 0%,rgba(60,40,15,.5),transparent 70%)!important;box-shadow:inset 0 -3px 4px rgba(0,0,0,.7)!important;text-shadow:0 0 4px rgba(80,255,110,.8)}',
 '.cdk .enR .tb.sw.start .rkT{color:#ffc65a;text-shadow:0 0 4px rgba(255,180,60,.8)}.cdk .enR .tb.sw.bad .rkT{color:#ff7a5a;text-shadow:0 0 4px rgba(255,80,50,.8)}',
 '.cdk .enR .tb.sw.run .rkB,.cdk .enR .tb.sw.start .rkB,.cdk .enR .tb.sw.bad .rkB{color:rgba(235,228,210,.8);background:radial-gradient(ellipse 60% 55% at 52% 58%,rgba(255,245,225,.2),transparent 70%),linear-gradient(rgba(255,255,255,0),rgba(255,255,255,.1))!important;box-shadow:none!important;text-shadow:0 0 1px rgba(255,255,255,.3)}',
 /* poros lámpaüveg */
 '.cdk .enR .tb.sw .led{position:static;display:inline-block;vertical-align:0;flex:0 0 auto;width:7px;height:7px;margin:0 3px 0 0;border:1px solid #0a0806;border-radius:50%;background:radial-gradient(circle at 35% 30%,rgba(255,255,255,.25),transparent 45%),#3a1a14!important;box-shadow:inset 0 -1px 1px rgba(0,0,0,.6)!important}',
 '.cdk .enR .tb.sw.run .led{background:radial-gradient(circle at 35% 30%,rgba(255,255,255,.5),transparent 45%),#4fd06a!important;box-shadow:0 0 6px #4fd06a!important}.cdk .enR .tb.sw.start .led{background:radial-gradient(circle at 35% 30%,rgba(255,255,255,.5),transparent 45%),#f0b030!important;box-shadow:0 0 6px #f0b030!important}.cdk .enR .tb.sw.bad .led{background:radial-gradient(circle at 35% 30%,rgba(255,255,255,.5),transparent 45%),#ff3b2f!important;box-shadow:0 0 6px #ff3b2f!important}',
 '.cdk .enR .tb.sw:active .rkK{filter:brightness(.92)}@media (prefers-reduced-motion:reduce){.cdk .enR .tb.sw .rkK{transition:none}}',
 '.cdk .enR .tb.sw .rkV{display:flex;align-items:center;font:700 9px/10px var(--hd-font);color:#f0e2c4;white-space:nowrap;font-variant-numeric:tabular-nums}',
 '.cdk .hydSlot{flex:0 0 auto;display:flex;align-items:stretch}.cdk #hydM{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;height:100%;min-width:34px;padding:2px 3px;margin:0;border-radius:9px;box-sizing:border-box}.cdk #hydM .hzB{width:20px}',
 /* MŰVELETEK: SZONDA (a FELSZÍN kar megszűnt – a HAZA gomb ugyanazt teszi) */
 '.cdk .hbFn.cOps{flex:0 0 auto;display:flex!important;align-items:center;gap:5px!important;height:auto!important;padding:6px 4px 3px;max-width:none}.cdk .cOps>div{flex:1;min-width:0}',
 '.cdk .cOps .pb{width:100%;height:100%!important;min-height:44px!important;padding:3px!important;border-radius:8px!important;display:flex!important;align-items:center;justify-content:center;gap:4px}.cdk .cOps .pb .spl{display:none}.cdk .cOps .pb b{font-size:14px;line-height:1}.cdk .cOps .pb .icn{width:16px;height:16px}',
 '.cdk .cOps .pb{flex-direction:column!important}.cdk .cOps .pb::after{display:none}.cdk .cOps .pb u{position:static;min-width:16px;height:16px;font-size:10.5px;line-height:14px}.cdk .cOps{min-width:62px}',
 /* ZUHANÓFÉK: függőleges ipari tolókar – lent KI, fent BE, közte arányos fékerő */
 '.cdk .c-brk{display:flex;flex-direction:column;align-items:stretch;padding:5px 3px 4px;width:50px;box-sizing:border-box}',
 '.bkV{display:flex;flex-direction:column;align-items:center;gap:4px;width:100%;height:100%;min-height:96px;cursor:ns-resize;touch-action:none;-webkit-user-select:none;user-select:none;outline:none}',
 '.bkV .bkT{font:800 8px/9px var(--hd-font);letter-spacing:.04em;color:#c9a26a;text-align:center}',
 '.bkV .bkR{position:relative;display:block;flex:1;min-height:48px;width:30px;border-radius:8px;background:repeating-linear-gradient(135deg,#e8a018 0 6px,#1a1208 6px 12px);box-shadow:inset 0 0 0 2px #0a0806,0 0 0 1px #6b4a12,inset 0 0 8px rgba(0,0,0,.6)}',
 '.bkV .bkN{position:absolute;left:50%;top:9px;bottom:9px;width:10px;margin-left:-5px;border-radius:5px;background:#060504;box-shadow:inset 0 1px 3px #000,0 0 0 1px rgba(255,220,150,.15)}',
 '.bkV .bkF{position:absolute;left:50%;bottom:9px;width:6px;margin-left:-3px;height:calc((100% - 18px) * var(--v,0));border-radius:3px;background:linear-gradient(#ff5a32,#ffb020);z-index:1}',
 '.bkV .bkH{position:absolute;left:-5px;right:-5px;height:20px;bottom:calc(9px + (100% - 18px) * var(--v,0) - 10px);z-index:2;border-radius:5px;background:linear-gradient(#f4f6f8,#9aa0a6 45%,#5a6066 55%,#c8ccd0);box-shadow:0 2px 4px rgba(0,0,0,.7),inset 0 1px 0 #fff;transition:bottom .08s linear}',
 '.bkV .bkH::before,.bkV .bkH::after{content:"";position:absolute;left:7px;right:7px;height:1.5px;background:rgba(0,0,0,.45)}.bkV .bkH::before{top:7px}.bkV .bkH::after{bottom:7px}',
 '.bkV .bkS{font:800 11px/12px var(--hd-font);color:#cfe8c8;font-variant-numeric:tabular-nums;min-height:12px}.bkV.bkp .bkS{color:#ffc060}.bkV.bkon .bkS{color:#ff7a5a}',
 '.bkV.on .bkR{box-shadow:inset 0 0 0 2px #0a0806,0 0 0 1px #ffb020,0 0 10px rgba(255,160,32,.6)}.bkV:focus-visible .bkR{outline:2px solid #ffe0a0;outline-offset:2px}',
 /* egységes gombméret: a játéktér kerek gombjai mind 40 px, sárgaréz peremmel */
 '#stage #cinBtn,#stage #ckBtn,#stage #pnBtn,#stage #rgBtn,#stage #lgBtn,#stage #lecBtn,#stage #tlB{width:40px!important;height:40px!important;border:1.5px solid #8a6424!important;box-shadow:0 2px 6px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,220,150,.15)!important}',
 /* eszközgomb: a [film] fülke [eye] [cap] gombok mögötte; zárva csak ez az egy kerek gomb látszik */
 '#stage #tlB{position:absolute;left:8px;bottom:calc(var(--hb,0px) + 34px);z-index:6;width:38px;height:38px;padding:0;border-radius:50%;border:1.5px solid #8a6424;background:rgba(12,13,15,.78);color:#f0e2c4;display:flex;align-items:center;justify-content:center;cursor:pointer;touch-action:manipulation;box-shadow:0 2px 6px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,220,150,.15)}',
 '#stage #tlB .icn{width:20px;height:20px}#stage #tlB.on{border-color:#e0b860;color:#ffe0a0;background:#2a2015;box-shadow:0 0 8px rgba(224,184,96,.55)}',
 'html.cdktc #stage #cinBtn,html.cdktc #stage #ckBtn,html.cdktc #stage #pnBtn,html.cdktc #stage #lecBtn,html.cdktc #pnPop{display:none!important}',
 'body.cin #tlB,body.rgOn #tlB{display:none!important}',
 'html.uiz #stage #tlB{zoom:var(--uiz,1);bottom:calc(var(--hb,0px) / var(--uiz,1) + 34px)}',
 /* vékonyabb felső sáv és állapotsáv a Fúrás képernyőn (a gombok ≥36 px-esek, a koppintási terület nagyobb) */
 '@media (max-width:719px){html.cdkon #top{padding-top:2px;padding-bottom:2px}html.cdkon #top .tbn{width:36px;height:36px;min-width:36px;min-height:36px}',
 '#dSt{padding-top:1px;padding-bottom:1px}',
 /* tömörebb HAZA gomb (a részletes ok a rendszerállapot-listában látszik) */
 'html.cdkon #homeBig{min-height:42px;padding:4px 12px 4px 8px;gap:6px}html.cdkon #homeBig svg{width:26px;height:26px}html.cdkon #homeBig b{font-size:16px}html.cdkon #homeBig small{display:none}}',
 /* kijelzőmagasság szerint: a műszerek és az energiasor magassága */
 '@media (max-height:820px){.cdk{--gh:64px;--eh:50px;--jw:88px}}',
 '@media (max-height:700px){.cdk{--gh:60px;--eh:46px;--jw:84px}.bkV{min-height:84px}}',
 '@media (min-height:880px){.cdk{--gh:72px;--eh:56px;--jw:96px}}',
 /* keskeny kijelző */
 '@media (max-width:380px){.cdk .c-ins.mini .dIv{padding:0 2px;gap:2px;font-size:var(--text-2xs)}.cdk .c-ins.mini .dGr{gap:2px;grid-template-columns:minmax(0,1.27fr) minmax(0,.98fr) minmax(0,1.1fr) minmax(0,.9fr)}.cdk .c-ins.mini .cTg{flex-basis:30px;width:30px}.cdk{--jw:88px}.cdk .c-brk{width:46px}.cdk .dTk{flex-basis:38px}.cdk .dCt{flex-basis:35%}.cdk .enR{gap:3px}.cdk .dLl{display:none}.cdk .enR .tb.sw .rkL{font-size:7px}.cdk .enR .tb.sw .rkV{font-size:8px}.cdk .hbRow{gap:5px!important}}',
 /* széles kijelző (fekvő telefon, tablet, asztali gép): egysoros konzol */
 '@media (min-width:720px){.cdk .cTg{display:none}.cdk{--gh:96px;--jw:112px;--eh:62px;display:grid!important;grid-template-columns:minmax(320px,420px) minmax(0,600px);justify-content:center;column-gap:10px;align-items:stretch}.cdk>.lcd{display:none!important}.cdk .c-ins{grid-column:1;grid-row:1;align-self:stretch;align-items:center}.cdk .hbRow{grid-column:2;grid-row:1;margin-top:0}}'
 ].join('');(document.head||document.body).appendChild(typeof LAYER==='function'?LAYER(st):st)}catch(e){}}
if(W.on){let ga=0;on('frame',dt=>{ga+=dt||0;if(ga<.033)return;if(W.GPUB&&GPUB.off('dash'))return;/* v7.09 (d) GPU-bontás: 4. szakasz */const d=ga;ga=0;try{CDK.gauges(d)}catch(e){}try{CDK.ctDraw()}catch(e){}})}
if(W.on)on('frame',dt=>{CDK.acc+=dt||0;if(CDK.acc<.25)return;CDK.acc=0;try{hookW();CDK.hookP();CDK.tick()}catch(e){if(W.DBG)DBG.err='drillui: '+(e.message||e)}});
// műszerfal: [caretD]/[caretU] = nyit/csuk; tömör sávban egy érték koppintása ugyanazt teszi, mint a nagy órán (pl. FEJ -> Fúrófej-lap), különben kinyit
if(typeof document!=='undefined'&&document.addEventListener)document.addEventListener('click',e=>{const t=e.target;if(!t||!t.closest)return;
 if(t.closest('#cTg')){e.preventDefault();e.stopPropagation();CDK.tgIns();return}
 if(t.closest('#dTk')){e.preventDefault();e.stopPropagation();CDK.tkTap(e);return}
 if(t.closest('#dBc')){e.preventDefault();e.stopPropagation();CDK.bcTap();return}
 const gc=t.closest('.cdk canvas.dG');if(gc){const k=CDK.gSide(gc,e.clientX),d=W.GAU&&GAU.DEF.find(q=>q.k===k);if(d&&d.tap){e.preventDefault();e.stopPropagation();try{d.tap()}catch(_){}}return}
 const c=t.closest('.c-ins.mini .dIv');if(!c)return;e.preventDefault();e.stopPropagation();const k=c.getAttribute('data-k'),d=W.GAU&&GAU.DEF.find(q=>q.k===k);if(d&&d.tap){try{d.tap()}catch(_){}}else CDK.tgIns()});
// a riasztási lista bezárul, ha mellé koppintasz
if(typeof document!=='undefined'&&document.addEventListener)document.addEventListener('pointerdown',e=>{if(!CDK.open)return;const p=document.getElementById&&document.getElementById('almP');if(p&&!p.contains(e.target)&&!(e.target&&e.target.closest&&e.target.closest('#dAl'))){CDK.open=false;p.remove()}},true);
})(typeof window!=='undefined'?window:globalThis);
