/* ui/screens/oreguide.js – rávezetés a nyersanyag keresésére (OREGU): egyszeri buborékok a valódi gombok mellett.
     ws a Műhelyben a hiányzó érc gombjánál › cat a kereső katalógusánál › go az Odafúrás gombnál › home, ha megvan az érc
   A játékot nem állítja meg. „Értem” vagy maga a megmutatott gomb zárja; „Több tippet nem kérek”: a többi sem jön. Újra: a kereső „?” lapján.
   Szabály és bitek: core/game/orecat.js guide(), data/orecat.js GUIDE (mentésben S.sth, az 1. és 2. bit a js/steer.js-é). Stílus: ui/screens/oreguide.css. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('oreguide');
const D=W.ORCD,G=D.GUIDE,ALL=G.ws|G.cat|G.go|G.home|G.bay,L=(hu,en)=>W.I18N&&I18N.lang!=='hu'?en:hu,TR=s=>W.I18N&&I18N.tr?I18N.tr(s):s,$i=id=>typeof document!=='undefined'&&document.getElementById?document.getElementById(id):null;
const F=(s,...a)=>TR(s).replace(/\{(\d)\}/g,(m,i)=>a[i]);
let tg=null;
const shown=k=>{const e=$i(k);return !!(e&&e.style.display&&e.style.display!=='none')};
const OREGU={cur:'',
 // más ablak, jelenet, szünet alatt nem szól
 calm(){return !$i('mm')&&!$i('natDlg')&&!shown('wrnB')&&!shown('tutBox')&&!(W.PAU&&PAU.held&&!SMAP.open_&&typeof tab!=='undefined'&&tab===0)&&!(W.EPI&&EPI.on)&&!(W.TST&&TST.on)&&!NET.falling&&!OREF.off()},
 // [hely, elem] a képernyőn: ahol most lépni lehet
 find(){const q=s=>document.querySelector(s);if(SMAP.open_){const c=OREC.goal()&&q('#sciMap .ocC'),b=q('#sciMap .ocGo'),n=b&&b.dataset&&!b.disabled?b.dataset.n:'';if(c&&OREGU.due('cat',''))return['cat',c];if(b&&OREGU.due('go',n))return['go',b];return b&&OREGU.done()&&OREGU.due('home',n)?['home',b]:null}
  if(typeof tab==='undefined')return null;if(tab===1){const b=!BP.sheet&&q('.mwN .orB');return b&&!b.disabled&&OREGU.due('ws','')?['ws',b]:null}
  if(tab===0){const b=q('#oreG:not([hidden]) .ogG');return b&&b.dataset&&OREGU.done()&&OREGU.due('home',b.dataset.n)?['home',b]:OREGU.bay()}return null},
 // v8.67: a bázison, ha van megvehető fejlesztés, és a gép nincs a műhelyállásban
 bay(){if(!W.WBAY||!WBAY.need()||WBAY.at||WBAY.act||!OREGU.due('bay','')||!base()||S.st!=='idle'||WBAY.inside()||!(S.max>0)||!(BP.canN&&BP.canN()))return null;const e=document.querySelectorAll('#nv .du-btn--nav')[1];return e?['bay',e]:null},
 due(w,n){return ORCC.guide(S.sth,w,n)===w},
 done(){const g=OREC.goal();return !!g&&!(OREF.need(g.k,g.l)>1e-6)},
 text(w){if(w==='ws'){const k=BP.sel,l=(S.u[k]|0)+1,o=UMTC.mat(l);if(!o)return'';return F(L('Ehhez a fejlesztéshez {0} kell. Amit ad: {1}.','This upgrade needs {0}. What it gives: {1}.'),TR(o),ORECU.gain(k,l))+' '+(SMAP.own()?TR(L('Ez a gomb megmutatja, hol találod.','This button shows where to find it.')):TR(L('A szkenner megmutatja, hol találod.','The scanner shows where to find it.')))}
  if(w==='cat')return TR(L('Itt látod, melyik érc hiányzik, és mire való. Koppints arra, amelyiket keresed.','Here you can see which ore is missing and what it is for. Tap the one you are looking for.'));
  if(w==='go')return TR(L('A gép magától odamegy. Bármelyik iránygombbal átveheted.','The machine drives there by itself. Any direction button takes over.'));
  if(w==='home')return TR(L('Megvan az érc! Vidd haza: a műhely félreteszi, és mehet a fejlesztés.','You have the ore! Take it home: the workshop sets it aside, and you can upgrade.'));
  if(w==='bay')return TR(L('A Műhely a daru alatt, a kijelölt szakaszon nyílik. Koppints a Műhely gombra: a gép magától odagurul.','The Workshop opens under the crane, on the marked section. Tap the Workshop button: the machine rolls there by itself.'));return''},
 seen(b){S.sth=(S.sth|0)|b;try{save()}catch(e){}},
 // lezárás: a lépés többet nem jön; all: egyik sem
 close(all){const w=OREGU.cur;if(w)OREGU.seen(all?ALL:G[w]);OREGU.hide()},
 hide(){OREGU.cur='';tg=null;const e=$i('oreT');if(e)e.remove()},
 again(){S.sth=(S.sth|0)&~ALL;OREGU.hide()},
 show(w,el){const h=OREGU.text(w);if(!h)return;OREGU.hide();OREGU.cur=w;tg=el;const e=document.createElement('div');e.id='oreT';e.setAttribute('role','status');
  e.innerHTML=`<p>${h}</p><div><button type="button" class="du-ctl otN" data-t="all">${TR(L('Több tippet nem kérek','No more tips'))}</button><button type="button" class="du-btn du-btn--primary otY" data-t="ok">${TR(L('Értem','Got it'))}</button></div><i></i>`;
  e.addEventListener('pointerdown',v=>v.stopPropagation());e.addEventListener('click',v=>{v.stopPropagation();const b=v.target.closest&&v.target.closest('[data-t]');if(b)OREGU.close(b.dataset.t==='all')});document.body.appendChild(e);OREGU.place()},
 // a megmutatott elem fölé, ha nem fér, alá; a nyíl az elem közepére mutat
 place(){const e=$i('oreT');if(!e||!tg)return;const r=tg.getBoundingClientRect(),w=e.offsetWidth,h=e.offsetHeight,vw=W.innerWidth,m=D.TIP_PX,up=r.top-h-m>=m,x=Math.max(m,Math.min(vw-w-m,r.left+r.width/2-w/2)),dk=OREGU.cur==='bay'&&document.querySelector('.con.dock')/* v8.67: a kormánygombokat ne takarja: a műszerfal fölé kerül */,dt=dk?dk.getBoundingClientRect().top:0,y=dt>h+2*m?dt-h-m:up?r.top-h-m:Math.min(W.innerHeight-h-m,r.bottom+m);
  e.className=up?'up':'dn';e.style.left=Math.round(x)+'px';e.style.top=Math.round(y)+'px';e.style.setProperty('--ax',Math.round(Math.max(18,Math.min(w-18,r.left+r.width/2-x)))+'px')},
 // a megmutatott gombra koppintva a lépés kész
 hit(v){if(OREGU.cur&&tg&&tg.contains(v.target))OREGU.close(false)},
 tick(){if(typeof S==='undefined'||!S||((S.sth|0)&ALL)===ALL||!document.querySelector)return;
  const f=OREGU.calm()?OREGU.find():null;if(!f){if(OREGU.cur)OREGU.hide();return}
  if(f[0]!==OREGU.cur)OREGU.show(f[0],f[1]);else{tg=f[1];OREGU.place()}}
};
W.OREGU=OREGU;
// a 'tick' szünetben, a Műhelyben és nyitott kereső mellett is jár (a 'frame' ott áll)
if(W.on)on('tick',()=>{try{OREGU.tick()}catch(e){if(W.DBG)DBG.err='rávezetés: '+(e.message||e)}});
if(typeof document!=='undefined'&&document.addEventListener)document.addEventListener('click',v=>{try{OREGU.hit(v)}catch(e){}},true);
})(typeof window!=='undefined'?window:globalThis);
