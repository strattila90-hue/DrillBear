/* core/game/build.js – a három döntés tiszta szabályai (BCHC, v8.00). Node alatt is fut. */
(function(W){
'use strict';
const X=W.PHX,D=W.BUILDD,N=D.LIST.length;
const C={
 // a mentett mező javítása: {c: döntésenként 0 gyári, 1 vagy 2; n: ennyi megnyílt döntésről szólt már}
 fix(q){const o=q&&typeof q==='object'&&!Array.isArray(q)?q:{},a=Array.isArray(o.c)?o.c:[],c=[];for(let i=0;i<N;i++)c.push(a[i]===1||a[i]===2?a[i]:0);return{c,n:Number.isInteger(o.n)?X.clamp(o.n,0,N):0}},
 // hány döntés nyílt meg az eddigi legnagyobb mélységig
 open(max){let n=0;while(n<N&&max>=D.LIST[n].at)n++;return n},
 // egy szorzó a megnyílt döntésekből; hiányzó hatás 1
 mul(c,n,key){let k=1;for(let i=0;i<n&&i<N;i++){const s=c[i];if(s===1||s===2){const v=D.LIST[i].OPT[s-1].k[key];if(v>0)k*=v}}return X.fin(k,1)},
 // előre szólás távolsága, m (0: nincs)
 ahead(c,n,key){for(let i=0;i<n&&i<N;i++)if(c[i]){const v=D.LIST[i].OPT[c[i]-1].k[key];if(v>0)return v}return 0},
 // egy hő okozta szorzó (1 = nincs hatás) eltérésének arányos változtatása: lassulásra (≤ 1) és kopásra (≥ 1) is
 heat(x,q){return Math.max(0,1-(1-X.fin(x,1))*Math.max(0,X.fin(q,1)))},
 // a d mélység alatti a m-en belüli hely sorszáma a mélység szerint rendezett listában, vagy −1
 near(L,d,a){if(a>0)for(let i=0;i<L.length;i++)if(L[i].at>d)return L[i].at-d<=a?i:-1;return -1}
};
W.BCHC=C;if(typeof module!=='undefined')module.exports=C;
})(typeof window!=='undefined'?window:globalThis);
