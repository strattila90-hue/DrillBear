/* ui/screens/depot2.js – a Depó 2.0 kezelőfelülete (D2U), v8.09: a festmény tölti ki a lapot, rajta egyetlen fő gomb, amely mindig a következő lépést mutatja
   (Csere -> Ürítés -> Vagontöltés -> Vonat indítása), felül három vékony állapotcsík, a fő gomb mellett a kerek Fejlesztés gomb.
   A kerek gomb lüktet és számot mutat, ha futja fejlesztésre; a felugró lapon a négy fejlesztés az árával és az Automata kapcsoló.
   A HTML a fül megnyitásakor készül, utána csak a változó szövegek és méretek íródnak (tick, 0,1 mp-enként). Működés: js/depotlift.js (DLF), stílus: depot2.css.
   A gomb csak akkor aktív, ha a lépés tényleg elvégezhető; tiltáskor az okát írja ki. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('depot2ui');
const D=W.DEPOT2,F=W.DLF;if(!D||!F)return;
const Q=i=>{try{return document.getElementById?document.getElementById(i):null}catch(e){return null}},P=n=>D.IMG.DIR+n+'.webp',NB=s=>String(s).replace(/ /g,'\u00a0');
// a fő gomb: művelet -> cím, alcím
const GO={lift:['Tartálycsere','tartsd nyomva: a tele ki, az üres be'],dump:['Ürítés','a gép már mehet fúrni'],load:['Vagontöltés','tartsd nyomva, a kocsik között engedd el'],loading:['Vagontöltés','a kocsik sorban megtelnek'],ship:['Vonat indítása',''],away:['Úton',''],none:['Nincs mit kirakodni vagy eladni',''],x:['','']},ONE='egy koppintás, a hidraulika végigviszi';
const UP=[['s','Siló'],['b','Szalag'],['v','Vagonok'],['m','Mozdony']],SHORT_FT=1e7/* e fölött rövid ár, hogy a gombra kiférjen */;
const pic=k=>P(k==='s'?'icoS':k==='b'?'icoB':k==='v'?(W.D2T?D2T.car():'wa'):'l'+(W.D2T?D2T.tier():0));
const gauge=(id,n,act)=>`<button type="button" class="d2f" onclick="${act}"><span>${n}</span><b id="d2t${id}"></b><i><u id="d2b${id}"></u></i></button>`;
const txt=(id,t)=>{const e=Q(id);if(e&&e._t!==t){e._t=t;e.textContent=t}},cls=(e,c)=>{if(e&&e._c!==c){e._c=c;e.className=c}},bar=(id,v)=>{const e=Q(id),p=(v>0?Math.min(100,v*100):0).toFixed(1);if(e&&e._w!==p){e._w=p;e.style.width=p+'%'}};
const price=k=>{const p=DEP.pAt(k,DEP.lvl(k)+1);return NB(p>=SHORT_FT&&W.GL&&GL.fm?GL.fm(p):ft(p))};
let last='',key=0,down=0,open=false,n0=-1;
const U={
 live(){return F.on()&&!!Q('d2go')},
 html(){DEP.age();last='';n0=-1;F.plan();const a=F.act();
  return`<div class="dpW d2W"><div class="d2D"><div class="dpSc"><canvas id="dp2" style="width:100%;height:100%;display:block;touch-action:none"></canvas><div class="dpNB" id="d2nb"${base()?' style="display:none"':''}>${W.ICN?ICN('home'):''}<span>Kirakodás, eladás és fejlesztés csak a bázison</span></div></div></div>
  <div class="d2H" id="d2h" role="status" hidden>${W.MOB&&MOB.coarse()?'Két ujjal közelebb hajolhatsz.':'Egérgörgővel közelebb hajolhatsz.'}</div>
  <div class="d2F">${gauge(0,'Gép','tab=2;view()')}${gauge(1,'Siló',"DX.open('s')")}${gauge(2,'Vonat',"DX.open('v')")}</div>
  <div class="d2P" id="d2sh" role="group" aria-label="Fejlesztés"${open?'':' hidden'}>${UP.map(([k,n])=>`<div class="d2u" id="up_${k}"><button type="button" class="d2n" onclick="DX.open('${k}')"><img src="${pic(k)}" alt=""><span>${n}<small id="d2l${k}">${U.lv(k)}</small></span></button><button type="button" class="d2buy" id="d2p${k}" onclick="D2U.buy('${k}')"></button></div>`).join('')}
   <button type="button" id="d2au" class="d2au" role="switch" aria-checked="${S.set.da?'true':'false'}" onclick="D2U.auto()"><span>Automata<small>${ONE}</small></span><i></i></button></div>
  <div class="d2G"><button type="button" id="d2go" class="d2go" data-d2="go"${a.dis?' disabled':''}><span id="d2gt"></span><small id="d2gs"></small><i id="d2gp"></i></button><button type="button" id="d2up" class="d2up" aria-label="Fejlesztés" aria-controls="d2sh" aria-expanded="${open}" onclick="D2U.sheet()"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20V5M5 12l7-7 7 7"/></svg><b id="d2un"></b></button></div></div>`},
 // „Lv 3 (nyíl) 4”, a legfelső szinten MAX
 lv(k){return DEP.gain(k)?'Lv\u00a0'+(DEP.lvl(k)+1)+' {i:arr} '+(DEP.lvl(k)+2):DX.lvT(k)},
 // hány fejlesztésre futja most
 can(){let n=0;if(base())for(const q of UP)if(DX.can(q[0]))n++;return n},
 get open(){return open},
 // a fejlesztések lapja: kinyit, becsuk
 sheet(v){open=v==null?!open:!!v;const e=Q('d2sh'),b=Q('d2up');if(e)e.hidden=!open;if(b)b.setAttribute('aria-expanded',String(open));U.tick()},
 buy(k){const l=DEP.lvl(k);DEP.upgrade(k);if(DEP.lvl(k)>l){U.sheet(false);if(W.D2Z)D2Z.home(true);if(W.D2L)D2L.buy(k)}U.tick()},
 // a két szöveg a fő gombon; az ár és a tömeg itt kerül bele
 sub(a){if(a.k==='ship')return(F.cash>0?'+'+NB(ft(F.cash))+' · ':'')+NB(fk(F.pkg));if(a.k==='away')return Math.max(0,Math.ceil((S.tw.t1-Date.now())/1e3))+' mp';if((a.k==='lift'||a.k==='load')&&(S.set.da||F.run))return ONE;if(a.k==='dump'&&F.has())return F.stall?'a siló tele: megvárja a vonatot':'a garat még tele: a szalag előbb elhordja';return GO[a.k][1]},
 tick(){if(!U.live())return;const a=F.act(),b=base(),t=a.k==='x'?a.why:GO[a.k][0],g=Q('d2go');
  if(last!==t){const p=last;last=t;const e=Q('d2gt');if(e){e.textContent=t;// váltáskor a felirat beúszik
    if(p&&e.animate&&!(W.NAT&&NAT.reduced&&NAT.reduced()))e.animate([{transform:'translateY(14px)',opacity:0},{transform:'none',opacity:1}],{duration:240,easing:'ease-out'})}g._l=t.length>18}
  txt('d2gs',U.sub(a));if(g.disabled!==!!a.dis)g.disabled=!!a.dis;cls(g,'d2go'+((F.hold||F.run)&&!a.dis?' dn':'')+(g._l?' lg':'')+(!a.dis&&!F.hold&&!F.run?' ntf':'')+(a.k==='away'||a.k==='loading'||a.k==='dump'?' run':''));bar('d2gp',a.pr);
  const cg=DEP.used(),st=Math.max(0,DEP.stock()-F.loaded()),ld=F.loaded(),sc=DEP.val('s');
  txt('d2t0',NB(fk(cg)));bar('d2b0',cg/Math.max(1,cap()));txt('d2t1',NB(fk(st)));bar('d2b1',st/Math.max(1,sc));txt('d2t2',NB(fk(ld)));bar('d2b2',ld/Math.max(1,DEP.val('v')));
  const nb=Q('d2nb');if(nb&&nb._b!==b){nb._b=b;nb.style.display=b?'none':''}
  const n=U.can();if(n!==n0){n0=n;cls(Q('d2up'),'d2up'+(n?' can':''));txt('d2un',n?String(n):'')}
  if(open)for(const q of UP){const k=q[0],e=Q('up_'+k);if(!e)continue;const l=U.lv(k),c=b&&DX.can(k),mx=!DEP.gain(k);cls(e,'d2u'+(c?' can':'')+(mx?' max':''));cls(Q('d2p'+k),'d2buy'+(c?' ntf':''));txt('d2p'+k,mx?'MAX':price(k));if(e._l!==l){e._l=l;txt('d2l'+k,l);const m=e.querySelector&&e.querySelector('img');if(m)m.src=pic(k)}}},
 auto(){F.auto();const e=Q('d2au');if(e)e.setAttribute('aria-checked',S.set.da?'true':'false');U.tick()},
 // lenyomás a fő gombon; kattintás-esemény csak billentyű nélküli segédeszközről számít (e.detail = 0)
 press(k){down=Date.now();if(open)U.sheet(false);if(W.D2Z)D2Z.home(true);/* a munka mindig az alapnézetben látszik */const a=F.act(),r=F.press(k==='go'?a.k:k);U.tick();return r},
 release(){if(F.hold){F.release();U.tick()}}
};
W.D2U=U;
let tm=0;if(W.on)on('frame',dt=>{tm-=dt||0;if(tm>0)return;tm=.1;if(typeof tab==='undefined')return;if(tab==3&&F.on())U.tick();else open=false});
if(typeof document==='undefined'||!document.addEventListener)return;
const hit=e=>{const t=e.target&&e.target.closest?e.target.closest('[data-d2]'):null;return t&&!t.disabled?t.getAttribute('data-d2'):''};
document.addEventListener('pointerdown',e=>{if(e.button>0)return;const k=hit(e);if(k)U.press(k)});
for(const n of['pointerup','pointercancel'])document.addEventListener(n,()=>U.release());if(W.addEventListener)W.addEventListener('blur',()=>U.release());
document.addEventListener('visibilitychange',()=>{if(document.hidden)U.release()});
document.addEventListener('contextmenu',e=>{if(hit(e))e.preventDefault()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&open){U.sheet(false);return}if(e.key!==' '&&e.key!=='Enter')return;const k=hit(e);if(!k)return;e.preventDefault();e.stopPropagation();key=1;if(!e.repeat)U.press(k)},true);
document.addEventListener('keyup',e=>{if(!key||e.key!==' '&&e.key!=='Enter')return;key=0;e.preventDefault();U.release()},true);
// képernyőolvasó, kapcsolós vezérlés: egyetlen kattintás, nyomva tartás nélkül – a hidraulika végigviszi
document.addEventListener('click',e=>{
 // a festményre koppintva a nyitott lap becsukódik, a mögötte lévő épület nem nyílik meg
 if(open&&e.target&&e.target.id==='dp2'){U.sheet(false);e.stopPropagation();return}
 const k=hit(e);if(!k||e.detail!==0||Date.now()-down<700)return;if(U.press(k)){if(F.hold)F.all();U.release()}},true);
})(typeof window!=='undefined'?window:globalThis);
