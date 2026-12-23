/* DrillBear – v7.38: a kezelőpanel acéllapja a pult mögött (rajza: render/dashplate.js, kinézet: ui/screens/dash.css).
   DPL.sync(): megméri a pult rekeszeit és névtábláit; csak akkor rajzol, ha a beosztás változott (a legutóbbiak eltárolva).
   A gombok sárgaréz és acél felületét egyszer készíti el, CSS-változóként (--tx-brs, --tx-stl). */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('dashplate');
const D=()=>W.DASHDATA,C=new Map();
// az elem helye a pulton belül, elrendezési képpontban (a nagyítás – zoom – nem számít bele)
function at(e,dk,o){let x=0,y=0,n=e;while(n&&n!==dk){x+=n.offsetLeft+(n===e?0:n.clientLeft||0);y+=n.offsetTop+(n===e?0:n.clientTop||0);n=n.offsetParent}if(!n)return null;o.x=x;o.y=y;o.w=e.offsetWidth;o.h=e.offsetHeight;return o.w>8&&o.h>4?o:null}
const DPL={n:0,key:'',tx:false,
 // a rekeszek peremének sarkai és a lap szabad sarkai: ide kerül csavar (tiszta függvény)
 screws(w,h,g){const P=[],free=(x,y,m)=>{for(const b of g)if(x>b.x-m&&x<b.x+b.w+m&&y>b.y-m&&y<b.y+b.h+m)return false;return true};
  for(const b of g){const q=3.2;for(const y of[b.y+q,b.y+b.h-q])P.push([b.x+q,y,.72],[b.x+b.w-q,y,.72])}
  for(const x of[5.5,w-5.5])for(const y of[14,h-6])if(free(x,y,2))P.push([x,y,.8]);return P},
 read(dk){const G=[],T=[];for(const e of dk.querySelectorAll('.cGrp,.joy.kpad')){const o=at(e,dk,{});if(o)G.push(o)}
  for(const e of dk.querySelectorAll('.cH')){const o=at(e,dk,{});if(o&&o.w>12)T.push(o)}return{w:dk.clientWidth,h:dk.clientHeight,g:G,t:T}},
 sig(o){let s=o.w+'x'+o.h;for(const a of[o.g,o.t])for(const b of a)s+='|'+b.x+','+b.y+','+b.w+','+b.h;return s},
 skin(){if(DPL.tx)return;DPL.tx=true;try{const t=DPLR.tiles(),r=document.documentElement.style;r.setProperty('--tx-brs','url('+t.brass.toDataURL('image/jpeg',.9)+')');r.setProperty('--tx-stl','url('+t.steel.toDataURL('image/jpeg',.9)+')')}catch(e){}},
 sync(){if(typeof document==='undefined'||!document.querySelector||!W.DPLR)return false;const dk=document.querySelector('.dock.hudB.cdk');if(!dk||!(dk.clientWidth>40))return false;DPL.skin();
  const o=DPL.read(dk),z=Math.min(D().DPR,Math.max(1,W.devicePixelRatio||1)),k=DPL.sig(o)+'@'+z;let c=C.get(k);
  if(!c){c=document.createElement('canvas');const x=c.getContext&&c.getContext('2d');if(!x)return false;c.className='cdPl';c.setAttribute('aria-hidden','true');c.width=Math.round(o.w*z);c.height=Math.round(o.h*z);o.s=DPL.screws(o.w,o.h,o.g);DPLR.paint(x,o,z);DPL.n++;C.set(k,c);if(C.size>D().CACHE)C.delete(C.keys().next().value)}
  if(c.parentNode!==dk){const p=dk.querySelector('.cdPl');if(p)p.remove();dk.insertBefore(c,dk.firstChild)}
  if(!dk.classList.contains('cdp'))dk.classList.add('cdp');DPL.key=k;return true}
};
W.DPL=DPL;
// új pult (view) után azonnal, egyébként negyed másodpercenként ellenőriz
let acc=0,last=null;
if(W.on)W.on('frame',dt=>{acc+=dt||0;if(acc<.25&&last&&last.isConnected)return;acc=0;try{const dk=document.querySelector('.dock.hudB.cdk');if(dk&&W.CDK&&!CDK.vis&&dk===last)return;last=dk;if(dk)DPL.sync()}catch(e){if(W.DBG)DBG.err='dashplate: '+(e.message||e)}});
})(typeof window!=='undefined'?window:globalThis);
