/* DrillBear – Gro'Mor ajándékai: a kristály és a kristálylap kártyája, helyük a Dicsőségfalon (GMOU, v7.86, v7.87). Működés: js/gromor.js */
(function(W){
'use strict';
const G=W.GMO,IMG='assets/relics/kristaly.webp',SCL='assets/relics/pikkely.webp';
const U={SCL,
 // a relikviák kártyáján
 show(k,img,n,t){try{if(typeof document==='undefined'||!document.body)return;let c=document.getElementById('relCard');if(!c){c=document.createElement('div');c.id='relCard';document.body.appendChild(c)}
  c.innerHTML=`<div class="rcIn"><button type="button" class="du-btn du-btn--secondary du-btn--icon du-btn--compact xb" aria-label="Bezár" onclick="REL.close()">{i:close}</button><div class="rcK">${k}</div><img src="${img}" alt=""><b>${n}</b><p>${t}</p><div class="rcB"><button class="du-btn du-btn--primary b" onclick="REL.close()">Tovább fúrok</button></div></div>`;c.style.display='flex'}catch(e){}},
 card(){U.show('{i:crystal} Ajándék a mélyből',IMG,"Gro'Mor kristálya",'A mag kristálya elvezeti a hőt: a forróság negyedével kevésbé lassítja és koptatja a fúrófejet.')},
 scale(){U.show('{i:hall} Dicsőségfal',SCL,"Gro'Mor kristálylapja",'Tíz darabból raktad össze, miközben a gazdája körülötted úszott.')},
 // Dicsőségfal: a 12 filmes relikviától külön
 tile(){if(!G.live())return'';const q=G.st();return(q.k?`<button class="du-tile relFr" onclick="GMOU.card()"><img src="${IMG}" alt=""><b>Gro'Mor kristálya</b><small>5150 km</small></button>`:'')+(q.r?`<button class="du-tile relFr" onclick="GMOU.scale()"><img src="${SCL}" alt=""><b>Gro'Mor kristálylapja</b><small>5150 km</small></button>`:'')}
};
W.GMOU=U;
})(typeof window!=='undefined'?window:globalThis);
