/* DrillBear™ – a kisfilm fizikája (v7.42): zárt képletek SI-ben, amelyek bármely t-re közvetlenül adják a helyzetet.
   Tiszta függvények: nincs DOM, nincs vászon. A képpontra váltás a jelenet dolga (data/film.js PPM: képpont/méter).
   Szabadesés:   y = ½·g·t²,  T = √(2h/g);   pattanás: v₂ = e·v₁
   Inga:         φ = φ₀·e^(−kt)·cos(√(g/L)·t)
   Dőlő torony:  φ″ = 3g/(2L)·φ, tehát φ = φ₀·ch(ωt) + (v₀/ω)·sh(ωt)   (talpán elforduló rúd, 90°-nál megáll)
   Műszer:       csillapított lengő rendszer ugrásválasza
   Rengés:       t = d/v; vp/vs = √3 (Poisson-test), Rayleigh-hullám: 0,92·vs
   Hullámfront a Földben: |∇T| = 1/v(r) (eikonál-egyenlet) sík polárrácson, a PREM sebességeivel */
(function(W){
'use strict';
const F=W.FTL||require('./timeline.js'),E=(W.FILM||require('../../data/film.js')).EARTH,G=9.81,EPS=1e-6;
const pos=v=>v>0&&v<1e12?v:0;/* véges, nem negatív; hibás érték: 0 */
const NR=64,NA=96,INF=1e9;
const FPH={G,NR,NA,INF,
 fall(t){t=pos(t);return .5*G*t*t},
 fallT(h){return Math.sqrt(2*pos(h)/G)},
 // h magasról leejtett test magassága a padló felett; e: ütközési tényező (0–1)
 bounce(t,h,e){t=pos(t);h=pos(h);e=F.cl(e||0,0,.95);let T=FPH.fallT(h);if(t<T)return h-FPH.fall(t);t-=T;let v=G*T*e;for(let i=0;i<8&&v>.05;i++){T=2*v/G;if(t<T)return Math.max(0,v*t-.5*G*t*t);t-=T;v*=e}return 0},
 pend(t,L,a,k){t=pos(t);return a*Math.exp(-(k||0)*t)*Math.cos(Math.sqrt(G/Math.max(pos(L),EPS))*t)},
 topple(t,L,a,v){t=pos(t);const w=Math.sqrt(1.5*G/Math.max(pos(L),EPS)),q=Math.min(w*t,20);return Math.min(Math.PI/2,a*Math.cosh(q)+v/w*Math.sinh(q))},
 // 0-ból 1-be; w: sajátfrekvencia (rad/s), z: csillapítás (0–1)
 step(t,w,z){t=pos(t);z=F.cl(z,.01,.99);const d=w*Math.sqrt(1-z*z);return 1-Math.exp(-z*w*t)*(Math.cos(d*t)+z*w/d*Math.sin(d*t))},
 // ---- szeizmogram ----
 // érkezések: [P, S, felszíni hullám]; t0: a rengés ideje, dp: a P-hullám futási ideje
 arrive(t0,dp,o){o[0]=t0+dp;o[1]=t0+dp*Math.sqrt(3);o[2]=t0+dp*Math.sqrt(3)/.92;return o},
 // kitérés −1…1: a P kicsi és sűrű, az S nagyobb, a felszíni hullám a legnagyobb és a leglassabb rezgésű
 // szívverés kitérése (−1…1): dobbanás és visszhangja, 0,4 mp-enként pontosan ugyanúgy
 heart(t){t=Number.isFinite(t)?t:0;const T=.4,q=t/T-Math.floor(t/T),g=(m,w)=>Math.exp(-(q-m)*(q-m)/(2*w*w));return g(.22,.035)-.45*g(.31,.035)+.5*g(.55,.04)-.22*g(.64,.04)},
 seis(t,A){t=F.cl(t||0,-1e3,1e3);const w=(q,up,dn)=>q<=0?0:(1-Math.exp(-q/up))*Math.exp(-q/dn),p=t-A[0],s=t-A[1],r=t-A[2];
  return F.cl(.012*Math.sin(t*61)+.008*Math.sin(t*97+1)+.17*w(p,.03,.3)*Math.sin(147*p+.5*Math.sin(61*p))+.5*w(s,.03,.28)*Math.sin(78*s+.6*Math.sin(29*s))+w(r,.2,4)*Math.sin(33*r+9*r*r),-1,1)},
 // ---- a Föld belseje ----
 // sebesség (km/s) q = r/R sugárnál; s: S-hullám (folyadékban 0)
 vel(q,s){const V=E.V,r=F.cl(q||0,0,1)*E.R,c=s?2:1;for(let i=0;i+3<V.length;i+=3)if(r<=V[i]&&r>=V[i+3]){const u=(V[i]-r)/Math.max(V[i]-V[i+3],EPS);if(V[i]===V[i+3])continue;return V[i+c]+(V[i+3+c]-V[i+c])*u}return V[V.length-3+c]},
 // első beérkezés (mp) minden pontra; a forrás a felszínen, a 0 szögnél. Rács: (NR+1)·(NA+1), sorok: szög
 times(s){const n=NR+1,m=NA+1,T=new Float32Array(n*m).fill(INF),S=new Float32Array(n),hr=E.R/NR,ha=Math.PI/NA;for(let i=0;i<n;i++){const v=FPH.vel((i+(i===NR?-.01:0))/NR,s);S[i]=v>0?1/v:0}T[NR]=0;
  for(let k=0;k<24;k++){const ax=k&1,rx=k&2;let ch=0;for(let a=0;a<m;a++){const j=ax?m-1-a:a;for(let b=0;b<n;b++){const i=rx?n-1-b:b,o=j*n+i;if(!S[i]||o===NR)continue;
    const x=Math.min(i?T[o-1]:INF,i<NR?T[o+1]:INF),y=i?Math.min(j?T[o-n]:INF,j<NA?T[o+n]:INF):INF,hy=Math.max(i*hr*ha,EPS),f=S[i];let v;
    if(!i){v=INF;for(let z=0;z<m;z++)v=Math.min(v,T[z*n+1]+hr*f)}
    else{v=Math.min(x+hr*f,y+hy*f);const A=1/(hr*hr)+1/(hy*hy),B=x/(hr*hr)+y/(hy*hy),C=x*x/(hr*hr)+y*y/(hy*hy)-f*f,D=B*B-A*C;if(x<INF&&y<INF&&D>=0){const z=(B+Math.sqrt(D))/A;if(z>=Math.max(x,y))v=Math.min(v,z)}}
    if(v<T[o]-1e-3){T[o]=v;ch=1}}}if(!ch&&k>3)break}
  return T},
 // futási idő a q sugárnál, a szögnél (0…π), a rácspontok közt simítva
 at(T,q,a){const n=NR+1,x=F.cl(q||0,0,1)*NR,y=F.cl(a||0,0,Math.PI)/Math.PI*NA,i=Math.min(NR-1,x|0),j=Math.min(NA-1,y|0),u=x-i,v=y-j,o=j*n+i;return(T[o]*(1-u)+T[o+1]*u)*(1-v)+(T[o+n]*(1-u)+T[o+n+1]*u)*v}
};
W.FPH=FPH;if(typeof module!=='undefined')module.exports=FPH;
})(typeof window!=='undefined'?window:globalThis);
