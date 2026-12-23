/* DrillBear™ – a kisfilm időszámítása és kameraútja (v7.39).
   Tiszta függvények: nincs DOM, nincs vászon, nincs állapot – a film bármely pillanata ugyanabból a t-ből mindig ugyanaz.
   Kameraút: lapos tömb, kulcsonként 5 szám: [idő mp, közép x, közép y, látómező (forrás-képpont), átmenet a következőhöz].
   Átmenet: 0 lágy (indul és megáll), 1 egyenletes, 2 gyorsuló, 3 lassuló. A nagyítás mértani arányban változik, ezért a zoom egyenletesnek látszik. */
(function(W){
'use strict';
const EPS=1e-6,ST=5;
const num=v=>v===v&&v!==Infinity&&v!==-Infinity?v:0;
const FTL={EPS,STRIDE:ST,
 cl(v,a,b){return v<a?a:v>b?b:v},
 lerp(a,b,u){return a+(b-a)*u},
 seg(t,a,b){const u=(num(t)-a)/Math.max(b-a,EPS);return u<0?0:u>1?1:u},
 sm(u){return u*u*(3-2*u)},
 in3(u){return u*u*u},
 out3(u){const q=1-u;return 1-q*q*q},
 back(u){const q=u-1;return 1+q*q*(2.7*q+1.7)},
 ss(t,a,b){return FTL.sm(FTL.seg(t,a,b))},
 // ablak: a–b között kinyílik, c–d között elhalványul
 win(t,a,b,c,d){return FTL.ss(t,a,b)*(1-FTL.ss(t,c,d))},
 // lecsengő ütés: t0-ban 1, k másodperc alatt e-ad részére csökken
 hit(t,t0,k){return t<t0?0:Math.exp(-(t-t0)/Math.max(k,EPS))},
 // determinisztikus „véletlen” 0–1 és simított zaj −1…1
 h(n){const s=Math.sin(n*12.9898+78.233)*43758.5453;return s-Math.floor(s)},
 n1(v){const i=Math.floor(v),f=v-i;return (FTL.h(i)+(FTL.h(i+1)-FTL.h(i))*f*f*(3-2*f))*2-1},
 fb(v){return FTL.n1(v)*.55+FTL.n1(v*2.13+17)*.28+FTL.n1(v*4.7+41)*.17},
 ease(k,u){return k===1?u:k===2?u*u*u*.6+u*u*.4:k===3?FTL.out3(u):FTL.sm(u)},
 // a kameraút egy pontja: out = [x, y, látómező]
 track(T,t,out){const n=T.length;t=num(t);let i=0;while(i+ST<n&&t>=T[i+ST])i+=ST;
  if(i+ST>=n||t<=T[i]){out[0]=T[i+1];out[1]=T[i+2];out[2]=Math.max(T[i+3],1);return out}
  const e=FTL.ease(T[i+4],FTL.seg(t,T[i],T[i+ST])),a=Math.max(T[i+3],1),b=Math.max(T[i+ST+3],1);
  out[0]=T[i+1]+(T[i+ST+1]-T[i+1])*e;out[1]=T[i+2]+(T[i+ST+2]-T[i+2])*e;out[2]=a*Math.pow(b/a,e);return out},
 // képernyőre vetítés: P álló kép útja (látómező = magasság), L fekvőé (látómező = szélesség), B = [x0,y0,x1,y1] a háttér széle, m = tartalék a rázkódáshoz
 // out = [nagyítás, közép x, közép y]; a háttér mindig kitölti a képernyőt
 _a:new Float64Array(3),_b:new Float64Array(3),
 view(w,h,P,L,t,B,m,out){w=Math.max(w,1);h=Math.max(h,1);const k=FTL.ss(w/h,.72,1.45),a=FTL.track(P,t,FTL._a),b=L?FTL.track(L,t,FTL._b):a;
  let s=Math.exp(Math.log(h/a[2])*(1-k)+Math.log(L?w/b[2]:h/a[2])*k),cx=a[0]+(b[0]-a[0])*k,cy=a[1]+(b[1]-a[1])*k;
  if(B){const bw=Math.max(B[2]-B[0]-2*m,1),bh=Math.max(B[3]-B[1]-2*m,1);s=Math.max(s,w/bw,h/bh);const hx=w/2/s,hy=h/2/s;
   cx=FTL.cl(cx,B[0]+m+hx,Math.max(B[0]+m+hx,B[2]-m-hx));cy=FTL.cl(cy,B[1]+m+hy,Math.max(B[1]+m+hy,B[3]-m-hy))}
  out[0]=num(s)||1;out[1]=num(cx);out[2]=num(cy);return out},
 // hányadik jelenet: SC = [kezdet0, kezdet1, …, vég]
 scene(SC,t){t=num(t);let i=0;while(i+2<SC.length&&t>=SC[i+1])i++;return i}
};
W.FTL=FTL;if(typeof module!=='undefined')module.exports=FTL;
})(typeof window!=='undefined'?window:globalThis);
