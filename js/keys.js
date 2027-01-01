/* DrillUp Core Quest – billentyűzetes irányítás számítógépen (automatikusan aktív, nem kell bekapcsolni).
   • W / ^ = fel · S / v = fúrás lefelé · A / <- és D / -> = oldalra fúrás, a felszínen pedig haladás balra / jobbra.
   • Röviden lenyomva: a gép elindul és megy tovább (reteszel, mint a végállásba tolt kar). Ugyanazt még egyszer: a felszínen gyorsabb fokozat, kanyar közben
     szűkebb ív (v7.95, mint az érintőgombokon); egyenesen fúrva: állj.
   • Nyomva tartva: csak addig megy, amíg nyomod (elengedve megáll).
   • Shift + irány: lassú, pontos menet (25%-os sebesség).
   • + / − (vagy a számbillentyűzeten): a világ nagyítása / távolítása, 0: azonnal vissza alapnézetbe (look.js).
   • B: zuhanófék be/ki.
   • Szóköz vagy X: állj · H: haza a bázisra (a Felszín-kar).
   A meglévő go()/lvH() vezérlést hívja (ugyanazok a szabályok, mint az érintéses karnál), és az irányváltókar képét is együtt mozgatja.
   Szövegmezőben, menüben, nem a Fúrás fülön, illetve Ctrl/Alt/Cmd-dal nem reagál. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('keys');
const MAP={KeyW:'U',ArrowUp:'U',KeyS:'D',ArrowDown:'D',KeyA:'L',ArrowLeft:'L',KeyD:'R',ArrowRight:'R'},HOLD=260;
const KB={cur:null,hinted:false,slow:false,SLOW:.25,
 // szabad-e most a billentyűzetnek irányítania
 ok(e){try{if(e.ctrlKey||e.metaKey||e.altKey)return false;const t=e.target;if(t&&(t.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName||'')))return false;
  if(typeof S==='undefined'||typeof go!=='function')return false;if(typeof tab!=='undefined'&&tab!==0)return false;
  if(document.getElementById('mm'))return false;if(W.RIG&&RIG.isOpen)return false;if(W.CIN&&CIN.on&&CIN.lec)return false;return true}catch(_){return false}},
 // az irányváltókar képe kövesse a billentyűt
 joy(d,lat){const J=W.JOY;if(!J)return;try{if(!d){J.dir=null;J.center();return}J.dir=d;J.lat=!!lat;const j=J.el(),R=j?j.getBoundingClientRect().width*.34:30,v={U:[0,-1],D:[0,1],L:[-1,0],R:[1,0]}[d];J.put(v[0]*R,v[1]*R,!!lat)}catch(_){}},
 snd(f){try{if(typeof aInit==='function')aInit();if(typeof AC!=='undefined'&&AC&&AC.state==='suspended')AC.resume();if(typeof clk==='function')clk(f)}catch(_){}},
 down(e){if(e.repeat){if(MAP[e.code]||e.code==='Space')e.preventDefault();return}
  const k=MAP[e.code];
  if(k){e.preventDefault();if(W.LEV&&LEV.steer(k))return;/* v7.99: sodrásban ellenkormányzás */const L=KB.last;if(!e.shiftKey&&!KB.slow&&!KB.cur&&W.JOY&&JOY.again&&S.st!=='idle'&&JOY.again(k)){KB.snd(560);return}/* v7.95: sebesség- és kanyarfokozat */if(!KB.cur&&S.st!=='idle'&&L&&L.k===k&&S.st===L.st){KB.snd(300);go('idle');KB.last=null;KB.joy(null);return}
   KB.snd(520);KB.slow=!!e.shiftKey;if(W.JOY&&JOY.pre){JOY.pre(k);if(KB.slow)JOY.g=0}const kg=W.JOY?JOY.g:0;go(k);if(W.ARC)ARC.ws=-1;if(W.STEER)STEER.hint();if(S.st!=='idle'){KB.last={k,st:S.st};KB.cur={k,st:S.st,t:performance.now()};KB.joy(k,true);if(W.JOY)JOY.g=kg}else{KB.cur=KB.last=null;KB.joy(null)}return}
  if(e.code==='Space'||e.code==='KeyX'){e.preventDefault();KB.cur=null;if(W.JOY&&JOY.rolls&&JOY.rolls()){KB.last=null;JOY.brake();return}/* v8.69: a felszínen fékezve áll meg */if(S.st!=='idle'){KB.snd(260);go('idle')}KB.joy(null);return}
  if(W.LOOK&&(e.code==='Equal'||e.code==='NumpadAdd'||e.code==='Minus'||e.code==='NumpadSubtract'||e.code==='Digit0'||e.code==='Numpad0')){/* nézelődés: + / − nagyít, 0 vissza */const zi=e.code==='Equal'||e.code==='NumpadAdd',zo=e.code==='Minus'||e.code==='NumpadSubtract';if(zi||zo?LOOK.key(zi?1.25:.8):LOOK.home())e.preventDefault();return}
  if(e.code==='KeyB'){e.preventDefault();try{if(W.BK&&BK.down)BK.down()}catch(_){}return}
  if(e.code==='KeyH'){e.preventDefault();KB.cur=null;KB.joy(null);try{if(typeof lvH==='function')lvH()}catch(_){}}},
 up(e){const c=KB.cur,k=MAP[e.code];if(k&&W.JOY)JOY.hb=0;if(!c||k!==c.k)return;KB.cur=null;
  // nyomva tartva -> elengedéskor megáll; röviden lenyomva -> reteszel, megy tovább
  if(performance.now()-c.t>HOLD&&typeof S!=='undefined'&&S.st===c.st){KB.last=null;if(W.JOY&&JOY.rolls&&JOY.rolls()){JOY.brake();return}KB.snd(300);go('idle');KB.joy(null)}},
 // egyszeri tipp az első asztali (egeres) indításkor
 hint(){if(KB.hinted)return;KB.hinted=true;try{if(!(W.matchMedia&&matchMedia('(pointer:fine)').matches))return;if(localStorage.getItem('drillup.kbhint'))return;localStorage.setItem('drillup.kbhint','1');
  setTimeout(()=>{try{if(typeof toast==='function')toast('{i:keys} Billentyűzet: W A S D (vagy nyilak) – fúrás és haladás · Shift: lassan · Szóköz: állj · H: haza · +/−: nagyítás, 0: alapnézet')}catch(_){}},2500)}catch(_){}}
};
W.KB=KB;
if(typeof document!=='undefined'&&document.addEventListener){
 document.addEventListener('keydown',e=>{if(KB.ok(e))KB.down(e)});
 document.addEventListener('keyup',e=>{KB.up(e)});
 // ablakváltáskor ne maradjon „beragadt” nyomva tartás
 W.addEventListener&&W.addEventListener('blur',()=>{const c=KB.cur;KB.cur=null;if(W.JOY)JOY.hb=0;try{if(c&&performance.now()-c.t>HOLD&&S.st===c.st){go('idle');KB.joy(null)}}catch(_){}});
 if(W.on)on('frame',()=>{try{if(typeof document.getElementById!=='function')return;if(KB.last&&!KB.cur&&typeof S!=='undefined'&&S.st!==KB.last.st){KB.last=null;if(!(W.JOY&&JOY.drag))KB.joy(null)}if(!KB.hinted&&typeof S!=='undefined'&&typeof tab!=='undefined'&&tab===0&&!document.getElementById('mm'))KB.hint()}catch(_){}})}
})(typeof window!=='undefined'?window:globalThis);
