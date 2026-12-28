// Önpróba (DrillBear.exe --smoke): elindul-e a teljes játék, él-e a kép, megmarad-e a mentés újratöltés után, és megnyílik-e a gép 3D-s ablaka. Kilépési kód: 0 = jó.
'use strict';
const WAIT_MS=12e3,LIMIT_MS=12e4,WALK_MS=6e4,CASH=123456;
// a 3D-s ablak (ui/screens/walk.js) akkor él, ha a modell is betöltött; igaz vagy hamis
const WALK=`new Promise(r=>{WLK.open();const t=Date.now(),i=setInterval(()=>{let on=false;try{on=!!document.querySelector('#wlkOv iframe').contentWindow.MEDVE}catch(e){}if(on||Date.now()-t>${WALK_MS}){clearInterval(i);WLK.close();r(on)}},250)})`;
module.exports=(win,app)=>{const w=win.webContents,errs=[];let n=0;
 const end=(bad,o)=>{console.log((bad?'HIBA ':'OK ')+JSON.stringify(o));app.exit(bad?1:0)};
 setTimeout(()=>end(1,{ok:'időtúllépés',errs}),LIMIT_MS);
 w.on('console-message',e=>{if(e.level==='error')errs.push(e.message)});
 w.on('did-fail-load',(e,c,d)=>end(1,{c,d}));
 w.on('did-finish-load',()=>setTimeout(async()=>{try{
  if(!n++){await w.executeJavaScript(`hideMM();S.cash=${CASH};save();0`);w.reload();return}
  const o=await w.executeJavaScript(`({ver:VER,cash:S.cash,demo:DEMO.on,app:!!window.DESKTOP,gl:!!document.createElement('canvas').getContext('webgl'),px:document.querySelectorAll('canvas').length,upd:/upd\\(\\)/.test(MM2.html())})`);
  o.walk=await w.executeJavaScript(WALK);
  end(o.cash<CASH||o.demo||!o.app||!o.px||o.upd||!o.walk||errs.length,{...o,errs})}catch(e){end(1,{hiba:String(e),errs})}},WAIT_MS))};
