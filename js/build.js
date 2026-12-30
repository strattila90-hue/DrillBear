/* DrillBear – a három döntés a Műhelyben (BCH, v8.00): fúrófej, váz, szenzor. Számok és szövegek: data/build.js, szabály: core/game/build.js, stílus: ui/screens/build.css.
   A hatás: js/pace.js (tempó), index.html step (kopás, páncél), js/geomech.js és js/warn.js (hő), js/sonar.js, js/layerev.js (sodrás), js/seismo.js.
   Mentés: S.bch = {c: [0 gyári | 1 | 2], n}, elhagyható. A fúrófejé a Műhely Fúrófej fülén, a másik kettő a Modulok tetején van. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('build');
const D=W.BUILDD,C=W.BCHC,L=D.LIST,K=D.KEYS,M=Object.create(null);
let ok=null,kn=-1,ks=null;
const tr=s=>W.I18N&&I18N.tr?I18N.tr(s):s,ic=n=>W.ICN?ICN(n):'';
const BCH={an:-1,al:-1,t:0,
 st(){const q=S.bch;if(q&&q===ok)return q;kn=-1;return ok=S.bch=C.fix(q)},
 // Sandboxban és a túloldalon mind nyitva van
 open(){return S.sbx===1||S.won||W.FAR&&FAR.side()?L.length:C.open(S.max)},
 sync(){kn=BCH.open();ks=S;const c=BCH.st().c;for(let i=0;i<K.length;i++)M[K[i]]=C.mul(c,kn,K[i])},
 // a hatások szorzója (allokációmentes; csak változáskor számol újra)
 k(key){if(typeof S==='undefined'||!S)return 1;if(S!==ks||S.bch!==ok||kn!==BCH.open()){BCH.st();BCH.sync()}return M[key]},
 pick(i,s){if(!base())return toast('{i:wrench} Átállítani csak a bázison lehet.');if(!(i>=0&&i<BCH.open())||s!==1&&s!==2)return;const c=BCH.st().c;c[i]=c[i]===s?0:s;BCH.sync();
  try{if(typeof clank==='function')clank(.4)}catch(e){}try{if(W.FEEL)FEEL.hap([25,40,60])}catch(e){}try{save()}catch(e){}view()},
 // van-e megnyílt, de még el nem döntött az a. és a z. között (pont a fülön: az első a Fúrófej fülé, a többi a Moduloké)
 todo(a=0,z=L.length){const c=BCH.st().c;for(let i=a,n=Math.min(z,BCH.open());i<n;i++)if(!c[i])return true;return false},
 html(a=0,z=L.length){const n=BCH.open(),c=BCH.st().c,b=base();
  return`<section class="card bch"><h3>${tr('Változatok')}</h3><p class="mu">${tr('Ingyenes, és a bázison bármikor átállítható. A kijelöltre újra koppintva visszaáll a gyári.')}</p>`+L.map((e,i)=>i<a||i>=z?'':i>=n?`<div class="bchR lk"><b>${ic(e.ic)} ${tr(e.n)}</b><span class="mu">${tr('Megnyílik')}: ${DPT.fmt(e.at)}</span></div>`
   :`<div class="bchR" role="group" aria-label="${tr(e.n)}"><b>${ic(e.ic)} ${tr(e.n)}${c[i]?'':` <i>${tr('gyári')}</i>`}</b><div class="bchO">${e.OPT.map((o,j)=>`<button class="du-tile${c[i]===j+1?' sel':b&&!c[i]?' ntf':''}" aria-pressed="${c[i]===j+1}" ${b?'':'disabled'} onclick="BCH.pick(${i},${j+1})"><b>${tr(o.n)}</b>${o.FX.map(f=>`<span class="${f[1]?'ok':'bad'}">${tr(f[0])}</span>`).join('')}</button>`).join('')}</div></div>`).join('')+'</section>'},
 frame(dt){if((BCH.t-=dt)>0)return;BCH.t=.5;if(S.sbx===1||W.PAU&&PAU.held)return;
  if(base()&&S.st==='idle'){const q=BCH.st(),n=W.SGN&&SGN.off?0:BCH.open();if(n>q.n&&!(document.getElementById&&document.getElementById('mm'))){q.n=n;msg('{i:wrench} Új döntés vár a Műhelyben!')}return}
  if(!W.SGN||!SGN.live()||S.mode!=='drill'||S.st!=='D'||SGN.i>=0||W.LEV&&LEV.i>=0)return;const c=BCH.st().c,n=BCH.open();
  let i=C.near(SIGNS.LIST,S.depth,C.ahead(c,n,'as'));if(i>=0&&i!==BCH.an&&!(SGN.st().m>>i&1)){BCH.an=i;return SGN.say([0,D.SAY.as[0],D.SAY.as[1]])}
  i=W.LAYEREV?C.near(LAYEREV.LIST,Math.max(S.depth,+S.le||0),C.ahead(c,n,'al')):-1;if(i>=0&&i!==BCH.al&&LAYEREV.LIST[i].k==='drift'){BCH.al=i;SGN.say([0,D.SAY.al[0],D.SAY.al[1]])}}
};
W.BCH=BCH;
if(W.on)on('frame',dt=>{try{BCH.frame(dt>0?dt:0)}catch(e){if(W.DBG)DBG.err='döntések: '+(e&&e.message||e)}});
})(typeof window!=='undefined'?window:globalThis);
