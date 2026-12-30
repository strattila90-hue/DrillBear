/* Drill Up – Filmes relikviák és a Dicsőségfal.
   Fúrás közben (ritkán, a megfelelő mélységtartományban) kitalált filmek rekvizitumai kerülnek elő a földből: időgép-kupé, óraműves automata,
   teherűrhajó, segéd-drón, sugárpisztoly, drágaköves bálvány, sárkánykard, némafilm-kamera, űrsisak, kristálytojás, filmtekercs – és egy óriás ragadozó dinoszaurusz-koponya.
   • A relikviák SAJÁT tervezésű, kitalált filmekből valók (a nevek és a formák eredetiek, nem utalnak létező filmes tárgyakra); a leletek egyediek.
   • Egy relikvia csak egyszer kerül elő; a Tudás fülön a Dicsőségfalra kerül, a gyűjtési mérföldkövekért (3/6/9/12) jutalom jár.
   • Mentés: S.rel = {id: időbélyeg}. Az ismeretlen kulcsokat a betöltés megtartja; hibás értékeket itt szűrjük. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('relics');
/* v7.16: a relikviák képei a tulajdonos által adott festett képek (assets/relics/<id>.webp, 720×510, offline gyorsítótárban);
   a korábbi eljárásos vászonrajzok helyett. */
const IMGDIR='assets/relics/';
const REL=[
 {id:'automata',n:'Az óraműves feje',film:'„A Gépész és a Hold” (1927, kitalált némafilm)',z:[20,150],p:0,v:1.8e6,t:'Sárgaréz fej porcelán arccal, borostyánszínű üvegszemekkel és fogaskerék-fülekkel. A hűlt óraszerkezete még felhúzható.'},
 {id:'koponya',n:'Óriás ragadozó-koponya',film:'valódi lelet · késő kréta',z:[150,500],p:0,v:4e6,t:'Egy tyrannosaurus-szerű ragadozó koponyája kőzetbe ágyazva: bicikli-kerék méretű, banán-nagyságú fogakkal. A filmes „ősvilág-kalandok” klasszikus főszereplője ilyen volt.'},
 {id:'kamera',n:'Némafilm-kamera',film:'forgatási rekvizitum · 1919',z:[500,1500],p:0,v:1.1e6,t:'Fa dobozos, kézi hajtókás kamera két magazinnal. Egyetlen kocka sem veszett el belőle: a tekercs még bent van.'},
 {id:'pisztoly',n:'Atom-pisztoly',film:'„Rakéták a hold felé” (1954, kitalált film)',z:[1500,4e3],p:0,v:9e5,t:'Art deco sugárpisztoly üvegcsöves tekerccsel és három uszonnyal. A gyerekek a kilencvenes években még pótolták a hiányzó szikra-effekteket.'},
 {id:'dron',n:'Pötty, a segéd-drón',film:'„A Kis Szerelő” (2004, kitalált film)',z:[4e3,8e3],p:0,v:1.5e6,t:'Gömb testű, egyszemű lebegő drón, bal oldalán égésnyommal. A film közönségkedvence volt: sosem beszélt, csak villogott.'},
 {id:'kupe',n:'Kronosz-kupé',film:'„Tegnap holnap” (1987, kitalált film)',z:[8e3,15e3],p:0,v:2.5e6,t:'A hatvanas évek formájú sportkocsi, tetején sárgaréz kronogyűrűvel. A forgatás után a kocsit „elásták az időben” – a gyűrű belsejében ma is halványan világít valami.'},
 {id:'sisak',n:'Orbit-1 űrsisak',film:'„Az első lépés” (1969, kitalált film)',z:[15e3,35e3],p:0,v:2e6,t:'Halszem-ablakú sisak aranyozott napellenzővel. A visszatükröződő csillagok nem festettek – az ablaküveg valódi tükörbevonat.'},
 {id:'tekercs',n:'Filmtekercs és csapótábla',film:'„Kincses Barlang” (1976, kitalált film)',z:[35e3,150e3],p:0,v:1.3e6,t:'Fémdobozos filmtekercs és hozzátartozó csapótábla: a rendező kézírásával. A film utolsó jelenete nincs meg – talán ez az.'},
 {id:'hajo',n:'Vándor-kalapács teherűrhajó',film:'„Vasút a csillagok közt” (1992, kitalált film)',z:[150e3,660e3],p:0,v:6e6,t:'Hosszú gerincű vontatóhajó, hat konténerrel és két hajtóművel. Egy kisebb forgatási modell – 1:12 léptékű, de minden szegecs a helyén.'},
 {id:'balvany',n:'A Holdisten feje',film:'„A Zöld Szem átka” (1961, kitalált film)',z:[660e3,2890e3],p:0,v:3.2e6,t:'Faragott kőfej két zöld drágakő-szemmel. Aki a nyakába teszi a lámpát, azt mondják, a szemek visszanéznek.'},
 {id:'kard',n:'Sárkánycsont-kard',film:'„A Hamu Lovagja” (1983, kitalált film)',z:[2890e3,5150e3],p:0,v:5e6,t:'Fehér, sárkányszárny-keresztvasú kard, vörös markolatgombbal. A penge a kőből nem akart kijönni – a rekvizitesek mindenféle tréfát megengedtek maguknak.'},
 {id:'tojas',n:'Kristálytojás',film:'„A Mélység Fészke” (1998, kitalált film)',z:[5150e3,6371e3],p:0,v:8e6,t:'Fényes, csiszolt, belülről világító kristálytojás gyökérszerű tartóban. Melegebb, mint ahogy egy kődarabnak lennie kellene.'}];
/* v7.10 (tulajdonosi kérés: ritkábbak legyenek, és az utolsó tartson ki a legaljáig): minden relikviának saját, egymást nem fedő
   mélységsávja van a felszín közelétől a Föld középpontjáig; a sávok mélyen egyre hosszabbak. Méterenkénti esély p = BAND_K / sávhossz,
   így egy sáv végigfúrásakor a találat esélye 1 − e^(−BAND_K) ≈ 70% – sávonként legfeljebb egy relikvia, összesen legfeljebb 12.
   Az utolsó (Kristálytojás) a belső magban van; ha addig nem került elő, a középponttól LAST_SURE_M-en belül biztosan előkerül. */
const RC=Object.freeze({BAND_K:1.2,LAST_SURE_M:2e3});
for(const r of REL)r.p=RC.BAND_K/Math.max(1,r.z[1]-r.z[0]);
const LAST=REL[REL.length-1];
const MS=[[3,2e6],[6,1.2e7],[9,6e7],[12,3e8]];
const R={list:REL,RC,
 got(){try{return(S.rel&&typeof S.rel==='object')?S.rel:(S.rel={})}catch(e){return{}}},
 has(id){return!!R.got()[id]},count(){return REL.filter(r=>R.has(r.id)).length},
 img(id){return REL.some(r=>r.id===id)?IMGDIR+id+'.webp':''},
 // fúrás közben, a megtett új távolsággal hívódik
 drill(dist){try{if(!(dist>0)||typeof S==='undefined'||!S||S.depth<=0)return;const d=S.depth;
  for(const r of REL){if(d<r.z[0]||d>r.z[1]||R.has(r.id))continue;if(Math.random()<r.p*dist||(r===LAST&&d>=r.z[1]-RC.LAST_SURE_M)){R.find(r.id);break}}}catch(e){}},
 find(id){const r=REL.find(q=>q.id===id);if(!r||R.has(id))return false;R.got()[id]=Date.now();
  try{ding&&ding()}catch(e){}try{msg('{i:film} FILMES RELIKVIA: '+r.n+' – a Dicsőségfalra került!',true)}catch(e){}
  const n=R.count();for(const[k,rw]of MS)if(n===k){S.cash+=rw;try{msg('{i:trophy} '+k+' relikvia a falon! Jutalom: '+ft(rw),true)}catch(e){}}
  R.card(id);return true},
 card(id){try{const r=REL.find(q=>q.id===id);if(!r||typeof document==='undefined'||!document.body)return;let c=document.getElementById('relCard');if(!c){c=document.createElement('div');c.id='relCard';document.body.appendChild(c)}
  c.innerHTML=`<div class="rcIn"><button type="button" class="du-btn du-btn--secondary du-btn--icon du-btn--compact xb" aria-label="Bezár" onclick="REL.close()">{i:close}</button><div class="rcK">{i:film} ÚJ RELIKVIA · ${R.count()}/${REL.length}</div><img src="${R.img(id)}" alt=""><b>${r.n}</b><div class="rcF">${r.film}</div><p>${r.t}</p><div class="rcB"><button class="du-btn du-btn--secondary b g" onclick="REL.close()">Tovább fúrok</button><button class="du-btn du-btn--primary b" onclick="REL.close();tab=4;view()">{i:hall} Dicsőségfal</button></div></div>`;c.style.display='flex'}catch(e){}},
 close(){const c=document.getElementById('relCard');if(c)c.style.display='none'},
 open(id){R.card(id)},
 give(id){return R.find(id)},
 html(){try{const n=R.count(),next=MS.find(m=>m[0]>n);
  let h=`<h3>{i:hall} Dicsőségfal – filmes relikviák</h3><div class="card relHd"><b>${n} / ${REL.length}</b> relikvia a falon${next?` · következő jutalom ${next[0]}-nál: <b>${ft(next[1])}</b>`:' · <b>a fal teljes!</b>'}<div class="bar"><i style="width:${n/REL.length*100}%"></i></div><div class="mu">Fúrás közben ritkán kerülnek elő a földből kitalált filmek rekvizitumai. Mindegyik egyedi: egyszer lehet megtalálni.</div></div><div class="relWall">`;
  for(const r of REL){const f=R.has(r.id);h+=f?`<button class="du-tile relFr" onclick="REL.open('${r.id}')"><img src="${R.img(r.id)}" alt=""><b>${r.n}</b><small>${r.film.split(' (')[0]}</small></button>`:`<div class="relFr lk"><div class="relQ">?</div><b>Ismeretlen relikvia</b><small>${fd(r.z[0])} – ${fd(r.z[1])} között keresd</small></div>`}
  if(W.GMOU)h+=GMOU.tile();return h+'</div>'}catch(e){return''}}};
W.REL=R;
})(typeof window!=='undefined'?window:globalThis);
