/* ui/components/notify.js – v8.10: a lüktető gombok (`ntf` osztály, notify.css) egyszerre lüktetnek, bármikor kerülnek a lapra (NTF).
   A böngésző animáció-óráját használja: a jelzések kezdetét közös nullára teszi. Játékállapotot nem ír. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('notify');
const EVERY=.25/* mp */;let ac=0;
const NTF={
 cls:on=>on?' ntf':'',
 sync(){const d=W.document;if(!d||!d.getAnimations)return 0;let n=0;for(const a of d.getAnimations())if(a.animationName==='ntf'){n++;if(a.startTime!==null&&a.startTime!==0)a.startTime=0}return n}
};
W.NTF=NTF;
if(W.on)on('frame',dt=>{ac+=dt||0;if(ac<EVERY)return;ac=0;try{NTF.sync()}catch(e){if(W.DBG)DBG.err='notify: '+(e.message||e)}});
})(typeof window!=='undefined'?window:globalThis);
