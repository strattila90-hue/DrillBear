/* DrillUp – védőháló (SAFE). v7.25.2: a js/realism.js-ből kiemelve, amikor az Élethű effektek megszűntek – maga nem effekt, a gép és
   a világ rajzát védi: bármilyen rajzhiba után a vászon állapota (save-verem, átlátszóság, keverés) pontosan visszaáll. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('safe');
// Védőháló: bármilyen hiba esetén a vászon állapota (save/clip/transzform/keverés/átlátszóság) pontosan visszaáll,
// így egy effekt-hiba soha nem rejtheti el a gépet vagy a világot.
/* v7.05: zero-GC – a save/restore-számláló kontextusonként EGYSZER kerül fel (eddig minden hívás két új függvényt tett fel és delete-tel vett le,
   képkockánként többször, a fő vásznon is). A számláló csak aktív SAFE alatt számol, szintenként (SFD[SFL]); egymásba ágyazott SAFE-nél a belső
   a saját szintjén számol, és kilépéskor kiegyenlít, így a külső számát nem érinti. A viselkedés változatlan. */
const SFD=new Int32Array(64);let SFL=0;
function sfHook(x){if(x.__sfo)return;const os=x.save,or=x.restore;
 x.__sfo=os;x.__sfr=or;x.save=function(){if(SFL>0)SFD[SFL]++;return os.call(x)};x.restore=function(){if(SFL>0&&SFD[SFL]>0)SFD[SFL]--;return or.call(x)}}
W.SAFE=function(x,fn,tag){const ga=x.globalAlpha,gc=x.globalCompositeOperation;let hooked=false;
 try{sfHook(x);hooked=true}catch(_){}
 const or=hooked?x.__sfr:x.restore;
 try{(hooked?x.__sfo:x.save).call(x)}catch(_){}
 if(SFL<SFD.length-1)SFL++;SFD[SFL]=0;
 try{fn()}catch(e){if(typeof DBG!=='undefined')DBG.err=(tag||'fx')+': '+(e&&e.message||e)}
 finally{let d=SFD[SFL];SFD[SFL]=0;if(SFL>0)SFL--;
  try{while(d-->0)or.call(x);or.call(x);x.globalAlpha=ga;x.globalCompositeOperation=gc}catch(_){}}};
})(typeof window!=='undefined'?window:globalThis);
