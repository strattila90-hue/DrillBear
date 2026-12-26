/* DrillBear™ – a nyitófilm egységes fénye és színe (v7.82): jelenetenként egyetlen fényforrás, körülötte sötét.
   [tónus erőssége, sötétség, a fény helye x, y (a kép arányában), sugara, hideg (1) vagy borostyán (0) tónus] */
(function(W){
'use strict';
const L={draw:[.18,.62,.5,.5,.62,0],lamp:[.34,.8,.48,.5,.56,0],book:[.3,.72,.5,.52,.6,0],crater:[.12,.6,.5,.66,.66,0],shroom:[.12,.6,.6,.7,.66,0],sea:[.16,.62,.55,.48,.66,0],dragon:[.1,.4,.5,.55,.8,0],fish:[.2,.66,.42,.55,.62,0],
 quake:[.34,.82,.46,.5,.56,0],town:[.3,.62,.55,.5,.7,1],needle:[.1,.72,.55,.5,.56,0],earth:[0,.3,.5,.5,.8,0],blank:[.3,.8,.5,.55,.5,0],dream:[.3,.82,.55,.42,.6,0],smile:[.34,.84,.52,.48,.5,0],plan:[.42,.74,.5,.55,.58,0],
 build:[.26,.74,.5,.5,.6,0],reveal:[.26,.74,.52,.48,.6,0],dawn:[.2,.5,.5,.56,.72,0],cabin:[.2,.66,.5,.52,.6,0],launch:[.32,.72,.5,.52,.62,0],dive:[.32,.7,.5,.52,.64,0],coil:[0,.3,.5,.5,.8,0],rise:[0,.3,.5,.5,.8,0],maw:[0,.3,.5,.5,.8,0],eye:[0,.3,.5,.55,.8,0],last:[.12,.5,.5,.55,.7,0]};
W.FILM.LOOK=L;W.FILM.TINT=['#b98d58','#6d8794'];
if(typeof module!=='undefined')module.exports=L;
})(typeof window!=='undefined'?window:globalThis);
