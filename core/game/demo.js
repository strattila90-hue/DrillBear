/* core/game/demo.js – a próbaverzió tiszta szabályai (DEMOC). Node alatt is fut; UI, DOM és S nélkül. */
(function(W){
'use strict';
const num=v=>typeof v==='number'&&Number.isFinite(v)?v:NaN;
W.DEMOC={
 /* melyik változat fut. q: {build: külön próbacsomag, live: a web próba, full: fizetős csomag, app: natív app, mark: a tárolt jelző, save: van-e már mentés}
    eredmény: {on: próba-e, mark: a beírandó jelző vagy null}. A régi webes játékosnál (már volt mentése) teljes marad. */
 mode(q){if(q.full||q.app)return{on:false,mark:null};if(q.build)return{on:true,mark:null};if(!q.live)return{on:false,mark:null};
  if(q.mark==='1')return{on:false,mark:null};if(q.mark==='0')return{on:true,mark:null};return q.save?{on:false,mark:'1'}:{on:true,mark:'0'}},
 // ennyit mehet még lefelé (m) d mélységből, ha dist-et menne; hibás bemenetre 0
 cap(d,dist,lim){d=num(d);dist=num(dist);if(!(dist>0)||d!==d||!(lim>0))return 0;const r=lim-d;return r<=0?0:dist<r?dist:r},
 // betölthető-e egy mentés a próbában: a határnál mélyebben járt vagy Sandbox-mentés nem
 saveOk(o,lim){if(!o||typeof o!=='object')return true;/* nem mentés: a hibát a betöltő írja ki */
  return!(+o.max>lim+1e-6||+o.depth>lim+1e-6||o.sbx===1||o.won||o.far&&typeof o.far==='object'&&(o.far.sd||o.far.brk))}
};
})(typeof window!=='undefined'?window:globalThis);
