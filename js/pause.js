/* DrillUp – v7.50: szünet (PAU). A gép, a veszélyek és a gép hangja áll, ha
   • az alkalmazás a háttérben van (a hang is teljesen elhallgat) – kihagyott idő utólag sem fut le (index.html sim, PHYSDATA.GAP_S);
   • a Szünet gomb be van nyomva (#tbP a felső sávban, billentyű: P) – ilyenkor a kép is áll, minden hang hallgat;
   • más lap van a játék előtt (Depó, Műhely, Tudás, menü, adatlap, párbeszéd …). Visszatéréskor magától folytatódik.
   A bázis épületei (Depó, kutak) közben is dolgoznak. Az órához kötött mozgások (csörlő, felállító, felszínre törés) kezdete a szünet hosszával eltolódik. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('pause');
const L=(hu,en)=>W.I18N&&I18N.lang!=='hu'?en:hu,d=typeof document!=='undefined'?document:null,q=s=>{try{return d&&d.querySelector?d.querySelector(s):null}catch(e){return null}};
const SETTLE=4;/* ennyi képkockát még kirajzol a megállás / átméretezés után, mielőtt a kép megáll */
const PAU={user:false,held:false,t0:0,live:false,cv:null,cw:0,ch:0,n:0,
 hidden(){return !!(d&&d.hidden)},
 /* más lap a játék előtt */
 cover(){try{if(typeof tab!=='undefined'&&tab!==0)return true;if(typeof sheetT!=='undefined'&&sheetT)return true;if(W.BOOK&&BOOK.on||W.SHT&&SHT.on||W.WLK&&WLK.on||W.CERT&&CERT.on||W.EPI&&EPI.on||W.GMO&&GMO.on)return true}catch(e){}
  const b=d&&d.body;return !!(b&&b.getAttribute&&b.getAttribute('data-mm')==='1')||!!q('#mm')||PAU.dlg()},
 dlg(){return !!(d&&d.getElementById&&d.body&&d.body.contains&&(d.getElementById('natDlg')||W.SMAP&&SMAP.open_))},
 want(){return PAU.user||PAU.hidden()||PAU.cover()},
 /* a sim() elején: igaz = a játék áll */
 hold(){const w=PAU.want();if(w!==PAU.held){if(w)PAU.t0=Date.now();else PAU.shift(Date.now()-PAU.t0);PAU.held=w}
  if(w){if(PAU.user||PAU.hidden())PAU.mute();if(W.SBX)SBX.sim()}PAU.ui();return w},
 shift(ms){if(!(ms>0))return;for(const o of[W.WIN,W.HYD,W.SFP])if(o&&o.seq&&Number.isFinite(o.seq.t0))o.seq.t0+=ms},
 mute(){try{if(typeof AC!=='undefined'&&AC&&AC.state==='running'&&AC.suspend)AC.suspend()}catch(e){}},
 wake(){try{if(typeof AC!=='undefined'&&AC&&AC.state!=='running'&&AC.resume&&!PAU.hidden())AC.resume()}catch(e){}},
 set(v){v=!!v;if(v===PAU.user)return;PAU.user=v;PAU.n=0;PAU.cv=null;if(v){if(typeof pu==='function'&&typeof hold!=='undefined'&&hold)pu();try{if(typeof save==='function')save()}catch(e){}PAU.mute()}else PAU.wake();PAU.hold()},
 toggle(){PAU.set(!PAU.user)},
 /* a szünet alatt a kép áll: néhány képkocka után nem rajzol, amíg a vászon ugyanaz */
 still(){if(!PAU.user||PAU.cover())return false;const c=q('#cv');if(!c)return false;if(c!==PAU.cv||c.clientWidth!==PAU.cw||c.clientHeight!==PAU.ch){PAU.cv=c;PAU.cw=c.clientWidth;PAU.ch=c.clientHeight;PAU.n=0}return ++PAU.n>SETTLE},
 ov:null,sh:null,
 ui(){if(!d||!d.getElementById||!d.body||!d.body.contains)return;const b=d.getElementById('tbP'),vis=typeof tab!=='undefined'&&tab===0;
  if(b&&vis!==PAU.sh){PAU.sh=vis;b.hidden=!vis}
  if(PAU.user&&vis){if(PAU.ov&&PAU.ov.isConnected)return;const s=d.getElementById('stage');if(!s)return;const o=PAU.ov=d.createElement('div');o.id='pauOv';
   o.innerHTML='<button class="du-btn du-btn--primary" onclick="PAU.set(0)">'+(W.ICN?ICN('play'):'')+'<span>'+L('FOLYTATÁS','RESUME')+'</span></button>';o.addEventListener('pointerdown',e=>e.stopPropagation());s.appendChild(o)}
  else if(PAU.ov){PAU.ov.remove();PAU.ov=null}}
};
W.PAU=PAU;
if(d&&d.addEventListener){d.addEventListener('visibilitychange',()=>{try{PAU.hold()}catch(e){}});
 d.addEventListener('keydown',e=>{try{if(e.code!=='KeyP'||e.repeat||e.ctrlKey||e.metaKey||e.altKey||PAU.cover()||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target&&e.target.tagName||''))return;PAU.toggle()}catch(_){}})}
})(typeof window!=='undefined'?window:globalThis);
