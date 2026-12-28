/* ui/screens/depot2.js – a Depó 2.0 kezelőfelülete (D2U): állapotsor (gép -> siló -> vonat), jelenet, négy lépés, fő gomb, Automata, fejlesztések.
   A HTML a fül megnyitásakor készül, utána csak a változó szövegek és méretek íródnak (tick, 0,1 mp-enként). Működés: js/depotlift.js (DLF), stílus: depot2.css.
   Egy gomb csak akkor aktív, ha a lépés tényleg elvégezhető; tiltáskor az okát írja ki. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('depot2ui');
const D=W.DEPOT2,F=W.DLF;if(!D||!F)return;
const Q=i=>{try{return document.getElementById?document.getElementById(i):null}catch(e){return null}},P=n=>D.IMG.DIR+n+'.webp',NB=s=>String(s).replace(/ /g,'\u00a0');
const svg=p=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+p+'</svg>';
// a négy lépés: művelet, felirat, jel
const ST=[['lift','Kiemelés',svg('<path d="M5 21h14M8 21v-9M16 21v-9M4 11h16M7 3h10v6H7z"/>')],['tilt','Billentés',svg('<path d="M4 9l8-5 4 7-8 5zM17 13v2M19 16v2M16 18v2M4 21h8M7 21v-4"/>')],['load','Vagontöltés',svg('<path d="M6 2h12v4l-4 4h-4L6 6zM12 11v3M4 15h16l-2 5H6z"/>')],['ship','Indítás',svg('<path d="M3 5h7v12H3zM10 10h9v7h-9M15 10V5h3v5M21 17h-2"/><circle cx="7" cy="19" r="2"/><circle cx="15" cy="19" r="2"/>')]];
// a fő gomb: művelet -> cím, alcím
const GO={lift:['Kiemelés','tartsd nyomva a hidraulikához'],tilt:['Billentés','tartsd nyomva, amíg kiürül'],back:['Tartály vissza','a tartály visszagördül a gépbe'],load:['Vagontöltés','nyitja a siló tolózárát'],loading:['Vagontöltés','a kocsik sorban megtelnek'],ship:['Vonat indítása',''],away:['Úton',''],none:['Nincs mit kirakodni vagy eladni',''],x:['','']},ONE='egy koppintás, a hidraulika végigviszi';
const UP=[['s','Siló'],['b','Szalag'],['v','Vagonok'],['m','Mozdony']];
const pic=k=>P(k==='s'?'icoS':k==='b'?'icoB':k==='v'?(W.D2T?D2T.car():'wa'):'l'+(W.D2T?D2T.tier():0));
const gauge=(id,n,act)=>`<button type="button" class="d2p d2f" onclick="${act}"><span>${n}</span><b id="d2t${id}"></b><i><u id="d2b${id}"></u></i></button>`;
const txt=(id,t)=>{const e=Q(id);if(e&&e._t!==t){e._t=t;e.textContent=t}},cls=(e,c)=>{if(e&&e._c!==c){e._c=c;e.className=c}},bar=(id,v)=>{const e=Q(id),p=(v>0?Math.min(100,v*100):0).toFixed(1);if(e&&e._w!==p){e._w=p;e.style.width=p+'%'}};
let last='',key=0,down=0;
const U={
 live(){return F.on()&&!!Q('d2go')},
 html(){DEP.age();last='';F.plan();const a=F.act();
  return`<div class="dpW d2W"><div class="d2F">${gauge(0,'Gép tartálya','tab=2;view()')}<em id="d2a0"></em>${gauge(1,'Siló',"DX.open('s')")}<em id="d2a1"></em>${gauge(2,'Vonat',"DX.open('v')")}</div>
  <div class="d2D"><div class="dpSc"><canvas id="dp2" style="width:100%;height:100%;display:block;touch-action:manipulation"></canvas><div class="dpNB" id="d2nb"${base()?' style="display:none"':''}>${W.ICN?ICN('home'):''}<span>Kirakodás, eladás és fejlesztés csak a bázison</span></div></div></div>
  <div class="d2S">${ST.map((s,i)=>`<button type="button" class="d2p d2s" id="d2s${i}" data-d2="${s[0]}">${s[2]}<span>${s[1]}</span></button>`).join('')}</div>
  <div class="d2G"><button type="button" id="d2go" class="d2go" data-d2="go"${a.dis?' disabled':''}><span id="d2gt"></span><small id="d2gs"></small><i id="d2gp"></i></button><button type="button" id="d2au" class="d2p d2au" role="switch" aria-checked="${S.set.da?'true':'false'}" onclick="D2U.auto()"><i></i>Automata</button></div>
  <div class="d2U">${UP.map(([k,n])=>`<button type="button" class="d2p d2u" id="d2u${k}" onclick="DX.open('${k}')"><img src="${pic(k)}" alt=""><span>${n}</span><b id="d2l${k}">${DX.lvT(k)}</b></button>`).join('')}</div></div>`},
 // a két szöveg a fő gombon; az ár és a tömeg itt kerül bele
 sub(a){if(a.k==='ship')return(F.cash>0?'+'+NB(ft(F.cash))+' · ':'')+NB(fk(F.pkg));if(a.k==='away')return Math.max(0,Math.ceil((S.tw.t1-Date.now())/1e3))+' mp';if((a.k==='lift'||a.k==='tilt')&&(S.set.da||F.run))return ONE;return GO[a.k][1]},
 tick(){if(!U.live())return;const a=F.act(),T=D.TRAIN,b=base(),t=a.k==='x'?a.why:GO[a.k][0],g=Q('d2go');
  if(last!==t){last=t;const e=Q('d2gt');if(e)e.textContent=t;g._l=t.length>24}txt('d2gs',U.sub(a));if(g.disabled!==!!a.dis)g.disabled=!!a.dis;cls(g,'d2go'+((F.hold&&!F.L.lk||F.run)&&!a.dis?' dn':'')+(g._l?' lg':''));bar('d2gp',a.pr);
  const cg=DEP.used(),cp=cap(),st=Math.max(0,DEP.stock()-F.loaded()),sc=DEP.val('s'),ld=F.loaded(),vc=DEP.val('v');
  txt('d2t0',NB(fk(cg))+' / '+NB(fk(cp)));bar('d2b0',cg/Math.max(1,cp));txt('d2t1',NB(fk(st))+' / '+NB(fk(sc)));bar('d2b1',st/Math.max(1,sc));txt('d2t2',NB(fk(ld))+' / '+NB(fk(vc)));bar('d2b2',ld/Math.max(1,vc));
  cls(Q('d2a0'),F.b0<1||F.q>0?'on':'');cls(Q('d2a1'),F.F.g>0?'on':'');
  const cur=a.k==='none'||a.k==='x'?-1:a.step;for(let i=0;i<4;i++){const e=Q('d2s'+i);if(!e)continue;const on=i===cur&&!a.dis||a.k==='loading'&&i===2,can=F.can(ST[i][0]);cls(e,'d2p d2s'+(on?' on':i<cur||a.k==='away'?' ok':can?' can':''));if(e.disabled!==!can)e.disabled=!can}
  const nb=Q('d2nb');if(nb&&nb._b!==b){nb._b=b;nb.style.display=b?'none':''}
  for(const q of UP){const k=q[0],e=Q('d2u'+k);if(!e)continue;cls(e,'d2p d2u'+(DX.can(k)?' can':''));const l=DX.lvT(k);if(e._l!==l){e._l=l;txt('d2l'+k,l);const m=e.querySelector&&e.querySelector('img');if(m)m.src=pic(k)}}},
 auto(){F.auto();const e=Q('d2au');if(e)e.setAttribute('aria-checked',S.set.da?'true':'false');U.tick()},
 // lenyomás a fő gombon vagy egy lépésen; kattintás-esemény csak billentyű nélküli segédeszközről számít (e.detail = 0)
 press(k){down=Date.now();const a=F.act(),r=F.press(k==='go'?a.k:k);U.tick();return r},
 release(){if(F.hold){F.release();U.tick()}}
};
W.D2U=U;
let tm=0;if(W.on)on('frame',dt=>{tm-=dt||0;if(tm>0)return;tm=.1;if(typeof tab!=='undefined'&&tab==3&&F.on())U.tick()});
if(typeof document==='undefined'||!document.addEventListener)return;
const hit=e=>{const t=e.target&&e.target.closest?e.target.closest('[data-d2]'):null;return t&&!t.disabled?t.getAttribute('data-d2'):''};
document.addEventListener('pointerdown',e=>{if(e.button>0)return;const k=hit(e);if(k)U.press(k)});
for(const n of['pointerup','pointercancel'])document.addEventListener(n,()=>U.release());if(W.addEventListener)W.addEventListener('blur',()=>U.release());
document.addEventListener('visibilitychange',()=>{if(document.hidden)U.release()});
document.addEventListener('contextmenu',e=>{if(hit(e))e.preventDefault()});
document.addEventListener('keydown',e=>{if(e.key!==' '&&e.key!=='Enter')return;const k=hit(e);if(!k)return;e.preventDefault();e.stopPropagation();key=1;if(!e.repeat)U.press(k)},true);
document.addEventListener('keyup',e=>{if(!key||e.key!==' '&&e.key!=='Enter')return;key=0;e.preventDefault();U.release()},true);
// képernyőolvasó, kapcsolós vezérlés: egyetlen kattintás, nyomva tartás nélkül – a hidraulika végigviszi
document.addEventListener('click',e=>{const k=hit(e);if(!k||e.detail!==0||Date.now()-down<700)return;if(U.press(k)){if(F.hold)F.run=1;U.release()}});
})(typeof window!=='undefined'?window:globalThis);
