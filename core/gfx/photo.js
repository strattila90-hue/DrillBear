/* DrillBear – a fényképes szűrő szabályai (v8.20). Tiszta számítás: nincs DOM, vászon, idő. Számok: data/theme.js, rajz: render/photo.js. */
(function(W){
'use strict';
const D=W.PHOTODATA;
const fin=(v,d)=>Number.isFinite(v)?v:d;
// Park–Miller véletlen: ugyanabból a magból mindig ugyanaz a szemcse
const next=s=>(s*16807)%2147483647;
const PHOC={
 /* mennyi fut a szűrőből: 0 semmi, 1 csak a színezés, 2 teljes (szemcse és lágyítás is).
    q: minőség (Gov.q), rs: a felbontás-szabályozó lépcsője, last: a legkisebb felbontás lépcsője, lr: takarékos szint */
 level(q,rs,last,lr){if(!(fin(q,2)>=1))return 0;return fin(rs,0)>=Math.max(1,fin(last,1))||fin(lr,0)>0?1:2},
 // hányadik szemcsekockánál tartunk (ts ms); álló képnél mindig a 0.
 tick(ts,still){const t=fin(ts,0);return still||!(t>0)?0:Math.floor(t*D.HZ/1000)},
 // a csempe eltolása (0..TILE-1) a k. kockánál; ax 0 = vízszintes, 1 = függőleges. Két szomszédos kocka soha nem esik egybe
 shift(k,ax){const n=D.TILE;k=Math.floor(fin(k,0));return(((k*(ax?151:97))%n)+n)%n},
 /* a szemcse-csempe RGBA képpontjai: fekete és fehér szemcsék, a zaj nagysága az átlátszatlanság. A széleken átfordul */
 noise(n,out){n=Math.max(1,Math.floor(fin(n,D.TILE)));const N=n*n,v=new Float32Array(N);let s=D.SEED,m=0;
  for(let i=0;i<N;i++){let a=0;for(let j=0;j<3;j++){s=next(s);a+=s/2147483647}v[i]=a/3-.5;m+=v[i]}m/=N;
  const p=out||new Uint8ClampedArray(N*4),c=Math.min(1,Math.max(0,D.CLUMP))*.5;
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=y*n+x,b=(v[y*n+(x+1)%n]+v[((y+1)%n)*n+x])*.5,g=(v[i]-m)*(1-c)+(b-m)*c,o=i*4,k=g>0?255:0;
   p[o]=p[o+1]=p[o+2]=k;p[o+3]=Math.min(255,Math.round(Math.abs(g)*2*D.AMP*(k?D.LIT:1)))}
  return p}
};
W.PHOC=PHOC;
})(typeof window!=='undefined'?window:globalThis);
