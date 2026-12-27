/* DrillBear™ – a játékbeli átvezetők szabályai (SCNC): melyik jelenet esedékes, mi számít látottnak. Tiszta függvények, Node alatt is futnak; adatok: data/scenes.js.
   A látott (a gyűjteményben elérhető) jeleneteket egy egész szám bitjei jelzik, a LIST sorrendjében. */
(function(W){
'use strict';
const num=v=>typeof v==='number'&&isFinite(v);
const C={
 // érvényes maszk n jelenethez (sérült mentés: 0)
 mask(v,n){return Number.isInteger(v)&&v>=0?v&((1<<n)-1):0},
 // az esedékes jelenet sorszáma vagy -1: a legmélyebb, amelynek határát a rekord átlépte, a gép a közelében (határ · near) vagy mélyebben van, és még nem volt.
 // Azonos határnál az első.
 due(L,m,max,depth,near){if(!num(max)||!num(depth))return-1;let b=-1;for(let i=0;i<L.length;i++){const a=L[i].at;if(a===null||m&(1<<i)||max<a||depth<a*near)continue;if(b<0||a>L[b].at)b=i}return b},
 // az i. jelenet indulása: ő és minden sekélyebb a gyűjteménybe kerül (egyszerre több határ átlépése után csak a legmélyebb indul); a folytatása is
 pass(L,m,i){const e=L[i];if(!e)return m;m|=1<<i;if(e.at!==null)for(let k=0;k<L.length;k++)if(L[k].at!==null&&L[k].at<e.at)m|=1<<k;const x=C.next(L,i);return x<0?m:m|1<<x},
 next(L,i){const n=L[i]&&L[i].NX;if(n)for(let k=0;k<L.length;k++)if(L[k].id===n)return k;return-1},
 // jelenetek nélküli, régi mentés: a már elhagyott mélységek jelenetei nem indulnak el, de megnézhetők; R: a középpont mélysége
 old(L,max,oldM,R){if(!num(max)||max<=oldM)return 0;let m=0;for(let i=0;i<L.length;i++)if(L[i].at===null?max>=R:max>=L[i].at)m|=1<<i;return m},
 // a t időpontban futó beállítás (SH) és felirat (CP) sorszáma; felirat nélkül -1
 shot(e,t){let k=0;for(let i=1;i<e.SH.length;i++)if(t>=e.SH[i][1])k=i;return k},
 cap(e,t){const c=e.CP;for(let i=0;i<c.length;i++)if(t>=c[i][0]&&t<c[i][1])return i;return-1},
 count(m){let n=0;for(;m;m&=m-1)n++;return n}
};
W.SCNC=C;if(typeof module!=='undefined')module.exports=C;
})(typeof window!=='undefined'?window:globalThis);
