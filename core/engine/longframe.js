/* DensityCore – hosszú képkockák a böngésző saját mérése szerint (LFRC, terv: docs/TERV_medvecore.md 3/0.). Tiszta szabályok, DOM nélkül.
   A Chrome „long-animation-frame” bejegyzéséből (csak LONG.MS fölött jön) összegzi: mennyi volt a kód, a stílus és elrendezés, és melyik
   hívás volt a legnagyobb – érintéskezelő, időzítő, a rajzolás. Az utolsó LONG.N bejegyzés marad meg. Idő: ms, a performance.now() szerint. */
(function(W){'use strict';if(!W.MCOREDATA)return;
const D=W.MCOREDATA.LONG,N=D.N,num=v=>typeof v==='number'&&isFinite(v)&&v>0?v:0;
const A=new Float64Array(N),E=new Float64Array(N),CO=new Float32Array(N),FO=new Float32Array(N),ST=new Float32Array(N),BG=new Float32Array(N),NM=new Array(N).fill('');
// címből csak a fájl neve marad (se eredet, se útvonal, se lekérdezés)
const file=u=>{const s=String(u||'').split(/[?#]/)[0];return s?s.slice(s.lastIndexOf('/')+1)||'index.html':''};
const L={n:0,on:false,
 file,
 // a hívás neve: ki indította (pl. BUTTON#bD.onpointerdown), melyik függvény, melyik fájl
 name(s){const i=String(s.invoker||''),v=/:\/\//.test(i)?file(i):i,f=String(s.sourceFunctionName||''),u=file(s.sourceURL),q=[v,f&&f!==v?f:''].filter(Boolean).join(' ');return((q||'?')+(u&&u!==v?' ('+u+')':'')).slice(0,D.CH)},
 add(e){if(!e||!isFinite(e.startTime)||!num(e.duration))return false;const k=L.n%N,q=e.scripts||[],end=e.startTime+e.duration,s0=num(e.styleAndLayoutStart);let c=0,f=0,b=0,w=null;
  for(let i=0;i<q.length;i++){const d=num(q[i].duration);c+=d;f+=num(q[i].forcedStyleAndLayoutDuration);if(d>b){b=d;w=q[i]}}
  A[k]=e.startTime;E[k]=end;CO[k]=c;FO[k]=f;ST[k]=s0?Math.max(0,end-s0):0;BG[k]=b;NM[k]=w?L.name(w):'';L.n++;return true},
 // az [a, b] időközt legjobban fedő bejegyzés sorszáma; -1: nem volt; -2: már nem tudni (azóta felülíródott)
 find(a,b){const m=Math.min(L.n,N);let r=-1,o=0,old=Infinity;for(let i=0;i<m;i++){if(A[i]<old)old=A[i];const v=Math.min(E[i],b)-Math.max(A[i],a);if(v>o){o=v;r=i}}return r<0&&L.n>N&&a<old?-2:r},
 // a napló szövege egy akadáshoz (csak kiíráskor); nem támogatott böngészőben üres
 text(a,b,en){if(!L.on)return'';const k=L.find(a,b),r=Math.round;if(k===-2)return'';
  if(k<0)return en?' · main thread: no work longer than '+D.MS+' ms':' · fő szál: nem volt '+D.MS+' ms-nál hosszabb munka';
  return(en?' · main thread: ':' · fő szál: ')+r(E[k]-A[k])+' ms ('+(en?'code ':'kód ')+r(CO[k])+(FO[k]>=1?(en?', of which forced layout ':', ebből kényszerített elrendezés ')+r(FO[k]):'')+(en?', style and layout ':', stílus és elrendezés ')+r(ST[k])+')'+(BG[k]>=D.SCR_MS?(en?', largest: ':', legnagyobb: ')+NM[k]+' '+r(BG[k])+' ms':'')},
 clear(){L.n=0}};
W.LFRC=L;
})(typeof window!=='undefined'?window:globalThis);
