/* DrillBear v7.49 – visszaszámlálás: ha fúrás közben 100%-ra kopik a fej, a hajtómű megszalad. WRECK.CD_S másodperc van a motor
   leállítására (a panel gombja vagy a pult MOT. kapcsolója); különben a gép felrobban (DMG.explode, ok: 'core').
   Állapot: S.cdn = hátralévő másodperc (hiányzó / hibás = nincs). Csak futó játékban fogy; menüben és bezárt játéknál áll.
   Nincs visszaszámlálás távollét (felzárkóztatás) alatt, eltört szárnál, álló motornál, a felszínen és sandboxban. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('coredown');
const L=(hu,en)=>W.I18N&&I18N.lang!=='hu'?en:hu,TX={
 on:'{i:warn} A fúrófej elkopott, a hajtómű megszaladt! Állítsd le a motort 10 másodpercen belül!',
 ok:'{i:check} A hajtómű leállt, a gép megmenekült. Menj haza ({i:home}), és cseréld ki a fúrófejet.',
 why:'A fúrófej elkopott, és a hajtómű nem állt le időben.'};
const CDN={TX,el:null,_b:0,
 left(){if(typeof S==='undefined')return 0;const v=S.cdn;return typeof v==='number'&&v>0&&isFinite(v)?Math.min(v,WRECK.CD_S):0},
 menu(){return !!(W.PAU&&PAU.held)||!!(document.getElementById&&document.getElementById('mm'))/* v7.52: szünetben is áll */},
 can(){return !!S.en&&S.depth>0&&!S.sbx&&!(typeof SIM_CU!=='undefined'&&SIM_CU)&&!(W.DMG&&DMG.busy())},
 start(){if(CDN.left()||!CDN.can())return;S.cdn=WRECK.CD_S;CDN._b=0;msg(TX.on);if(typeof alarm3==='function')alarm3()},
 stop(){if(S.en&&W.ENG)ENG.stop();if(W.PW&&PW.live)PW.live()},
 clear(){S.cdn=0;if(CDN.el){CDN.el.remove();CDN.el=null}},
 hook(){const B=W.BIT;if(!B||B._cdn)return;B._cdn=1;const w=B.wear;B.wear=function(){const a=S.hw,r=w.apply(B,arguments);if(a<100&&S.hw>=100)CDN.start();return r}},
 frame(dt){CDN.hook();const s=CDN.left();if(!s){if(S.cdn||CDN.el)CDN.clear();return}
  if(W.DMG&&DMG.busy()){CDN.clear();return}
  if(!S.en||S.hw<100||S.depth<=0){const saved=!S.en;CDN.clear();if(saved)msg(TX.ok);return}
  if(CDN.menu()){if(CDN.el)CDN.el.style.display='none';return}
  const n=Math.max(0,s-Math.min(dt,.25));S.cdn=n;CDN._b-=dt;if(CDN._b<=0){CDN._b=n>3?1:.5;if(typeof beep==='function')beep(n>3?900:1400,.12,.16);try{if(W.NAT&&NAT.hap)NAT.hap(CDN.HAP)}catch(e){}}
  if(n<=0){CDN.clear();if(W.DMG)DMG.explode(TX.why,NUK.info());return}
  CDN.show(n)},
 HAP:[60],
 show(n){let p=CDN.el;if(!document.getElementById)return;if(!p){p=CDN.el=document.createElement('div');p.id='cdnP';p.className='cdnBox';p.setAttribute('role','alertdialog');
   p.innerHTML=`<div class="cdH">${L('HAJTÓMŰ TÚLPÖRÖG','CORE RUNAWAY')}</div><b class="cdN" id="cdnN"></b><p>${L('A fúrófej elkopott. Ha a motor nem áll le, a gép felrobban.','The drill bit is worn out. If the engine keeps running, the machine explodes.')}</p><button type="button" class="du-btn du-btn--primary">${L('MOTOR LEÁLLÍTÁSA','SHUT DOWN ENGINE')}</button>`;
   const b=p.querySelector&&p.querySelector('button');if(b)b.addEventListener('click',e=>{e.stopPropagation();CDN.stop()});document.body.appendChild(p)}
  if(p.style.display)p.style.display='';const k=Math.ceil(n);if(p._k!==k){p._k=k;const e=document.getElementById('cdnN');if(e)e.textContent=String(k)}}
};
W.CDN=CDN;CDN.hook();
if(W.on)on('frame',dt=>{try{if(typeof S!=='undefined')CDN.frame(dt||0)}catch(e){if(W.DBG)DBG.err='coredown: '+(e.message||e)}});
})(typeof window!=='undefined'?window:globalThis);
