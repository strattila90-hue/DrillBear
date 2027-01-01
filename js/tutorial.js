/* DrillUp DrillBear™ – rövid, kihagyható bevezető (tutorial). Az állapot (du_tut) a böngésző tárában van, nem a mentésben.
   Első indításkor automatikusan megjelenik; bármikor kihagyható (Kihagyás), és a Beállításokból újraindítható. HU + EN. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('tutorial');
const en=()=>{try{return W.I18N&&I18N.lang!=='hu'}catch(e){return false}};
/* v7.28: frissített lépések (Auto fúrás, fék, raktér és HAZA, Depó, Műhely, csuklós kanyar); az 5. elem a kiemelt gomb CSS-választója (ha épp látszik) */
const ST=[
 ['{i:pick} Üdv a DrillBear™ játékban!','{i:pick} Welcome to DrillBear™!','Egy lánctalpas fúrógépet irányítasz a Föld rétegein át. Fúrj mélyre, hozz fel ásványokat, add el őket, és fejleszd a gépet.','You steer a tracked drilling machine down through the real layers of the Earth. Drill deep, bring up minerals, sell them and upgrade your machine.',''],
 ['{i:pad} Irányítás és fék','{i:pad} Controls and brake','A LE gombbal fúrsz lefelé, a FEL gomb visszafelé visz, a BAL / JOBB gombbal oldalra fordulsz. A FÉK kar megállítja a gépet – üregbe zuhanáskor húzd be!','DOWN drills downwards, UP takes you back, LEFT / RIGHT turn sideways. The BRAKE lever stops the machine – pull it if you fall into a cavity!','#joy'],
 ['{i:drill} Fúrás','{i:drill} Drilling','A fúrás magától megy: AUTO fordulatszám és AUTO fúrási terhelés (WOB). Kemény kőzetben lassabb, a fúrófej melegszik és kopik – a BIT műszeren látod a kopást.','Drilling runs by itself: AUTO speed and AUTO weight on bit (WOB). Hard rock is slower, the bit heats up and wears – the BIT gauge shows the wear.','.c-drl'],
 ['{i:hold} Raktér és HAZA','{i:hold} Hold and HOME','A kifúrt ásvány a gép rakterébe kerül (CARGO műszer). Ha megtelt, a HAZA és a Depó gomb villog: nyomd meg a HAZA gombot, és a gép magától felmegy. Kevés üzemanyagnál is ezt tedd!','Mined minerals go into the machine’s hold (CARGO gauge). When it is full, the HOME and Depot buttons blink: press HOME and the machine drives up by itself. Do the same when fuel runs low!','#homeBig'],
 ['{i:box} Depó és eladás','{i:box} Depot and selling','A Depóban rakodod ki és adod el a rakományt, és itt bővíted a tárolót, a szállítószalagot és a vonatot.','In the Depot you unload and sell your haul, and expand the storage yard, conveyor and train.','#nv .du-btn--nav:nth-child(4)'],
 ['{i:wrench} Műhely','{i:wrench} Workshop','A Műhelyben fejleszted a gépet: motor, páncél, fúrófej, lánctalp és dörzspajzs. A fejlesztéshez pénz és a mélyből hozott alapanyag kell; ezt a műhely magától félreteszi. A Szervizben egy gombbal mindent megjavíthatsz. A daru alatt, a kijelölt szakaszon nyílik: koppints a gombra, és a gép magától odagurul.','Upgrade the machine in the Workshop: engine, armour, drill bit, tracks and friction shield. Upgrades need money and raw material from the depths; the workshop sets it aside by itself. In Service you can fix everything with one button. It opens under the crane, on the marked section: tap the button and the machine rolls there by itself.','#nv .du-btn--nav:nth-child(2)'],
 ['{i:arc} Kanyar','{i:arc} Turning','A gép csuklós. A föld alatt az oldalnyíl enyhe kanyart indít. Ugyanazt a nyilat újra megnyomva a kanyar szűkebb lesz, három fokozatban. A felszínen ugyanez a sebességet emeli. A SÁV gombbal párhuzamos sávba állhatsz át.','The machine is articulated. Underground, a side arrow starts a gentle turn. Press the same arrow again for a tighter turn, in three steps. On the surface the same press raises the speed. The LANE button moves you into a parallel lane.',''],
 ['{i:steam} Kazán','{i:steam} Boiler','A gép gőzhajtású, de a kazánnal nincs dolgod: magától tüzel, magától engedi le a túlnyomást, és a szivárgást meg a leesett láncot is maga javítja. Jobb kazánnal mindez gyorsabb – a Műhelyben fejleszted.','The machine runs on steam, but you never have to touch the boiler: it stokes itself, releases overpressure, and repairs leaks and a thrown chain on its own. A better boiler does all this faster – upgrade it in the Workshop.','#nv .du-btn--nav:nth-child(2)'],
 ['{i:menu} Menü','{i:menu} Menu','A Menüben vannak a beállítások (nyelv, hang, zene), és itt újra megnézheted ezt a bemutatót. Jó fúrást!','The Menu holds the settings (language, sound, music) and lets you replay this guide. Happy drilling!','#tbM']];
const TUT={i:0,on:false,
 done(){try{return localStorage.getItem('du_tut')==='1'}catch(e){return true}},
 mark(){try{localStorage.setItem('du_tut','1')}catch(e){}},
 ok(){return typeof document!=='undefined'&&document.body&&document.createElement&&document.getElementById},
 start(){if(!TUT.ok())return;TUT.i=0;TUT.on=true;TUT.draw()},
 draw(){if(!TUT.ok())return;let b=document.getElementById('tutBox');if(!b){b=document.createElement('div');b.id='tutBox';document.body.appendChild(b)}
  const s=ST[TUT.i],e=en(),last=TUT.i===ST.length-1;TUT.hi(s[4]);
  b.innerHTML=`<div class="tth"><b>${e?s[1]:s[0]}</b><small>${TUT.i+1}/${ST.length}</small></div><div class="ttb">${e?s[3]:s[2]}</div><div class="ttr"><button class="du-btn du-btn--secondary du-btn--compact tts" onclick="TUT.skip()">${e?'Skip':'Kihagyás'}</button><button class="du-btn du-btn--primary du-btn--compact ttn" onclick="TUT.next()">${last?(e?'Done':'Kész'):(e?'Next {i:play}':'Tovább {i:play}')}</button></div>`;b.style.display='block'},
 /* a tárgyalt gomb kiemelése (keret); ha nincs a képernyőn, nincs kiemelés */
 hi(sel){try{const o=document.querySelectorAll('.tutHi');for(let i=0;i<o.length;i++)o[i].classList.remove('tutHi');if(sel){const t=document.querySelector(sel);if(t&&t.offsetParent!==null)t.classList.add('tutHi')}}catch(e){}},
 next(){if(TUT.i>=ST.length-1)return TUT.skip();TUT.i++;TUT.draw()},
 skip(){TUT.on=false;TUT.mark();TUT.hi('');try{const b=document.getElementById('tutBox');if(b)b.style.display='none'}catch(e){}},
 steps:ST.length,
 setHtml(){return`<button class="du-btn du-btn--secondary b g" style="width:100%" onclick="TUT.start()">{i:cap} ${en()?'Replay the tutorial':'Bemutató újra'}</button>`},
 tick(){if(TUT.on||TUT.done()||!TUT.ok())return;if(W.INTRO&&(INTRO.on||!INTRO.done()))return;/* előbb a bevezető animáció */if(document.getElementById('mm')||!document.getElementById('cv'))return;TUT.start()}
};
W.TUT=TUT;
if(W.on){let a=0;on('frame',dt=>{a+=dt;if(a>1.5){a=0;try{TUT.tick()}catch(e){}}})}
})(typeof window!=='undefined'?window:globalThis);
