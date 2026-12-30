/* core/gfx/oreline.js – az útvonal vonalának számításai (ORLC): a gép helye az úton, a hátralévő hossz, a látható szakaszok. Tiszta, foglalás nélkül.
   P: az út pontjai sorban [x, d, x, d, …] (m), s: a kezdetétől mért úthossz (m). */
(function(W){
'use strict';
const T=new Float64Array(2),fin=Number.isFinite;
const C={
 // a P út (x, d)-hez legközelebbi pontja: o[0] az úthossza, o[1] a távolsága; egyenlőnél a korábbi
 near(P,x,d,o){let s=0,b=Infinity,bs=0;for(let i=2;i<P.length;i+=2){const ax=P[i-2],ay=P[i-1],vx=P[i]-ax,vy=P[i+1]-ay,l=Math.hypot(vx,vy);if(!(l>1e-9))continue;const t=Math.max(0,Math.min(1,((x-ax)*vx+(d-ay)*vy)/(l*l))),q=Math.hypot(ax+vx*t-x,ay+vy*t-d);if(q<b-1e-9){b=q;bs=s+l*t}s+=l}o[0]=bs;o[1]=b;return fin(b)},
 len(P){let s=0;for(let i=2;i<P.length;i+=2)s+=Math.hypot(P[i]-P[i-2],P[i+1]-P[i-1]);return s},
 // az (x0,y0)–(x1,y1) szakasz az [a,b]×[c,d] téglalapban: o[0], o[1] a be- és kilépés aránya; hamis, ha kívül van
 clip(x0,y0,x1,y1,a,b,c,d,o){let u=0,v=1;for(let k=0;k<2;k++){const p=k?y0:x0,r=(k?y1:x1)-p,l=k?c:a,h=k?d:b;if(Math.abs(r)<1e-12){if(!(p>=l&&p<=h))return false;continue}let m=(l-p)/r,n=(h-p)/r;if(m>n){const z=m;m=n;n=z}if(m>u)u=m;if(n<v)v=n;if(!(u<=v))return false}o[0]=u;o[1]=v;return true},
 /* az út s0–s1 része, a téglalapra vágva: B-be [x0,y0,x1,y1] szakaszonként; visszaad: hány szakasz */
 cut(P,s0,s1,a,b,c,d,B){let s=0,n=0;const N=B.length>>2;if(!(s1>s0))return 0;for(let i=2;i<P.length&&n<N&&s<s1;i+=2){const ax=P[i-2],ay=P[i-1],vx=P[i]-ax,vy=P[i+1]-ay,l=Math.hypot(vx,vy);if(!(l>1e-9))continue;const u=Math.max(0,(s0-s)/l),v=Math.min(1,(s1-s)/l);s+=l;if(!(v>u))continue;
   const x0=ax+vx*u,y0=ay+vy*u,x1=ax+vx*v,y1=ay+vy*v;if(!C.clip(x0,y0,x1,y1,a,b,c,d,T))continue;const j=n*4;B[j]=x0+(x1-x0)*T[0];B[j+1]=y0+(y1-y0)*T[0];B[j+2]=x0+(x1-x0)*T[1];B[j+3]=y0+(y1-y0)*T[1];n++}return n},
 // s0-tól mennyi út van a téglalapig (m); 0, ha már benne van, -1, ha nem ér oda
 to(P,s0,a,b,c,d){let s=0;for(let i=2;i<P.length;i+=2){const ax=P[i-2],ay=P[i-1],vx=P[i]-ax,vy=P[i+1]-ay,l=Math.hypot(vx,vy);if(!(l>1e-9))continue;const u=Math.max(0,(s0-s)/l),q=s;s+=l;if(u>1)continue;const x=ax+vx*u,y=ay+vy*u;if(C.clip(x,y,ax+vx,ay+vy,a,b,c,d,T))return Math.max(0,q+l*(u+(1-u)*T[0])-s0)}return -1}
};
W.ORLC=C;if(typeof module!=='undefined'&&module.exports)module.exports=C;
})(typeof window!=='undefined'?window:globalThis);
