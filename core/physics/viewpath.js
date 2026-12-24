/* core/physics/viewpath.js – v7.53: a rajzolt csuklós gép sima pályája (VPATH). Tiszta geometria, SI (m); Node alatt is fut, UI/DOM és S. nélkül.
   A forduló pályája (js/arc.js) apró vízszintes / függőleges lépcsőkből áll. A fizikának ez megfelel, de a húrok szöge lépcsőfokonként
   ide-oda billen (R9-en akár 5°). A sima pálya minden szakaszból a közepét (hosszú szakaszból a két végétől cut-ra lévő pontot) köti össze:
   egyenesben azonos az eredetivel, ívben annak közepén fut. P: [x0, y0, …], L: halmozott hossz, n: pontszám. Nem foglal. */
(function(W){
'use strict';
const VX={L:-1,R:1,U:0,D:0},VY={L:0,R:0,U:-1,D:1},fin=Number.isFinite;
const VPATH={
 push(P,L,n,x,y){if(n*2+1>=P.length||n>=L.length)return n;if(n>0){const l=Math.hypot(x-P[n*2-2],y-P[n*2-1]);if(!(l>1e-6))return n;L[n]=L[n-1]+l}else L[0]=0;P[n*2]=x;P[n*2+1]=y;return n+1},
 /* a lábak ([irány, hossz]) hozzáfűzése az (x, y) ponttól, a végén ext m egyenes. n: a már meglévő (előzmény) pontok száma; 0 esetén ext m egyenes a kezdet elé is.
    Az azonos irányú szomszédos lábak egy szakasznak számítanak. Visszaad: pontszám. */
 add(P,L,n,x,y,legs,ext,cut){if(!legs||!legs.length||!fin(x)||!fin(y)||!(ext>0)||!(cut>0))return n;
  let i=0;while(i<legs.length&&(VX[legs[i][0]]===undefined||!(+legs[i][1]>0)))i++;if(i>=legs.length)return n;
  let d=legs[i][0],l=0;const fresh=!(n>0);if(fresh)n=VPATH.push(P,L,0,x-VX[d]*ext,y-VY[d]*ext);
  let first=true;for(;i<=legs.length;i++){const e=i<legs.length?legs[i]:null;if(e&&(VX[e[0]]===undefined||!(+e[1]>0)))continue;
   if(e&&e[0]===d){l+=+e[1];continue}
   const last=!e,vx=VX[d],vy=VY[d],c=l>2*cut?cut:l/2;if(!(first&&fresh))n=VPATH.push(P,L,n,x+vx*c,y+vy*c);if(!last&&(l>2*cut||(first&&fresh)))n=VPATH.push(P,L,n,x+vx*(l-c),y+vy*(l-c));
   x+=vx*l;y+=vy*l;first=false;if(last){n=VPATH.push(P,L,n,x+vx*ext,y+vy*ext);break}d=e[0];l=+e[1]}
  return n},
 /* az előzmény: az s ívhossz mögötti keep méter a tömb elejére tolva (helyben). q: ≥ 2 elem, az s-hez tartozó pont. Visszaad: pontszám */
 keep(P,L,n,s,keep,q){let k=0;for(let i=0;i<n&&L[i]<s-1e-6;i++){if(i+1<n&&L[i+1]<s-keep)continue;P[k*2]=P[i*2];P[k*2+1]=P[i*2+1];k++}
  L[0]=0;for(let i=1;i<k;i++)L[i]=L[i-1]+Math.hypot(P[i*2]-P[i*2-2],P[i*2+1]-P[i*2-1]);return VPATH.push(P,L,k,q[0],q[1])},
 /* az első és az utolsó töréspont ívhossza: out = [első, utolsó]; egyenes pályán [Infinity, −Infinity] */
 bends(P,L,n,out){out[0]=Infinity;out[1]=-Infinity;for(let i=1;i+1<n;i++){const ax=P[i*2]-P[i*2-2],ay=P[i*2+1]-P[i*2-1],bx=P[i*2+2]-P[i*2],by=P[i*2+3]-P[i*2+1];
   if(Math.abs(Math.atan2(ax*by-ay*bx,ax*bx+ay*by))>1e-3){if(L[i]<out[0])out[0]=L[i];out[1]=L[i]}}return out}
};
W.VPATH=VPATH;
if(typeof module!=='undefined'&&module.exports)module.exports=VPATH;
})(typeof window!=='undefined'?window:globalThis);
