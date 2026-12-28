/* DrillUp Core Quest – fókusz: a kiválasztott rész mindig a nézet közepén legyen, ne kelljen görgetni.
   • Fülváltáskor a fül fő része kerül középre (Depó: a depó-jelenet; a többi fül a tetejéről indul).
   • Almenüben kiválasztáskor (pl. műhely: alkatrész-csip / blueprint-tű) a kiválasztott rész részletei kerülnek középre;
     alfül-váltáskor a tartalom elejére ugrik.
   • A háttérfrissítések (pl. a depó újrarajzolása) NEM mozdítják el a nézetet – csak a felhasználó választása.
   A view() végén hívódik (index.html), a #v görgető konténeren dolgozik. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('focus');
const FOC={last:-1,want:null,
 // a fülek fő része (fülváltáskor ez kerül középre); ami nincs itt, az a tetejéről indul
 MAIN:{3:'#dpc,#dp2'},
 // kérés: a következő view() után ez az elem kerüljön középre ('top' = a tartalom eleje)
 ask(sel){FOC.want=sel||'top'},
 // az elem a görgető doboz közepére; ha magasabb a dobozánál, a teteje kerül a doboz tetejére
 y(box,el){const br=box.getBoundingClientRect(),er=el.getBoundingClientRect(),ch=box.clientHeight,top=box.scrollTop+(er.top-br.top);
  const t=er.height<=ch-24?top-(ch-er.height)/2:top-8;return Math.max(0,Math.min(Math.max(0,box.scrollHeight-ch),Math.round(t)))},
 to(box,y,smooth){if(Math.abs(y-box.scrollTop)<2)return;try{if(smooth&&box.scrollTo){box.scrollTo({top:y,behavior:'smooth'});return}}catch(e){}box.scrollTop=y},
 after(){const want=FOC.want;FOC.want=null;try{if(typeof document==='undefined'||!document.getElementById)return;const box=document.getElementById('v');if(!box||typeof tab==='undefined')return;
  let sel=null,smooth=true;
  if(tab!==FOC.last){FOC.last=tab;sel=FOC.MAIN[tab]||'top';smooth=false}
  if(want)sel=want;
  if(!sel||tab===0)return;
  const run=()=>{try{if(sel==='top')return FOC.to(box,0,smooth);const el=box.querySelector(sel);if(el)FOC.to(box,FOC.y(box,el),smooth)}catch(e){}};
  // a böngésző előbb tördelje a frissen beírt tartalmat
  if(typeof requestAnimationFrame==='function')requestAnimationFrame(run);else run()}catch(e){}}
};
W.FOC=FOC;
})(typeof window!=='undefined'?window:globalThis);
