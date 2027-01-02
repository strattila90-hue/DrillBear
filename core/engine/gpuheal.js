/* core/engine/gpuheal.js – v8.76: mikor kell a játék képeit helyreállítani (GHC). Tiszta szabályok, DOM nélkül; számok: data/gpuheal.js. */
(function(W){'use strict';
const num=v=>{v=+v;return Number.isFinite(v)?v:0};
const GHC={
 // egyszerre vesztek-e el a vásznak; st = [az első vesztés ideje, darab], helyben számol
 burst(st,t,D){t=num(t);if(!(st[1]>0)||t-st[0]>D.BURST_MS||t<st[0]){st[0]=t;st[1]=0}st[1]++;return st[1]>=D.MIN},
 // a szonda képpontja a várt színű-e
 same(p,D){if(!p||p.length<4)return false;for(let i=0;i<4;i++)if(!(Math.abs(p[i]-D.COL[i])<=D.TOL))return false;return true},
 // a következő helyreállítás: go = magától mehet, n = hányadik gyors ismétlődés, lo = kisebb felbontással
 plan(r,up,hid,D){const k=hid||num(up)>=D.CALM_MS?0:Math.max(0,num(r&&r.n)|0),n=Math.min(k+1,D.MAX);return{go:k<D.MAX,n,lo:n>=D.LOW_AT||!!(r&&r.lo)?1:0}},
 // érvényes, friss visszatérés-e; hibás adatnál null
 back(s,now,D){let r=null;try{r=JSON.parse(s)}catch(e){}if(!r||typeof r!=='object'||Array.isArray(r))return null;
  const age=now-r.at,tab=r.tab;return{n:Math.min(D.MAX,Math.max(0,num(r.n)|0)),lo:r.lo?1:0,b:r.b===1&&age>=0&&age<=D.BACK_MS,tab:Number.isInteger(tab)&&tab>=0&&tab<=4?tab:-1,f:r.f===-1?-1:1,tx:typeof r.tx==='string'?r.tx.slice(0,80):'',why:String(r.why||'').slice(0,12),l:Math.max(0,num(r.l)|0),up:Math.max(0,num(r.up)|0)}}
};
W.GHC=GHC;
})(typeof window!=='undefined'?window:globalThis);
