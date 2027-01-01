/* DrillBear – a fúrófej izzásának, a véletlen eseményeknek és a rezgésnek a szabályai (v8.48). Tiszta függvények, foglalás nélkül. Számok: data/bitfeel.js. */
(function(W){'use strict';
const D=W.BITFD,num=(v,d)=>Number.isFinite(v)?v:d,cl=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,k)=>a+(b-a)*k;
const C={
 // 0 = mélyvörös munkahő, 1 = túlhevült (figyelmeztető narancs); stall: a fej megakadt a túl kemény kőben
 hot(ct,stall){const H=D.HOT_C;return stall?1:cl((num(ct,0)-H[0])/Math.max(H[1]-H[0],1e-6),0,1)},
 // a [sötét, világos] pár értéke a lámpák fényerejénél (g: 0…1)
 lit(q,g){return mix(q[0],q[1],cl(num(g,1),0,1))},
 // a föld alatti sötétítés: a a mostani erősség, g a lámpák fényereje, d a mélység (m)
 dark(a,g,d){const K=D.DARK,u=cl((num(d,0)-K.D0)/Math.max(K.D1-K.D0,1e-6),0,1);a=cl(num(a,0),0,1);return Math.max(a,Math.min(K.MAX,a*(1+K.K*(1-cl(num(g,1),0,1))*u)))},
 // szünet a következő eseményig (s): E [puha, kemény], V szórás, r 0…1 véletlen
 wait(E,V,hard,r){return mix(E[0],E[1],cl(num(hard,0),0,1))*mix(V[0],V[1],cl(num(r,.5),0,1))},
 // a remegés helye az o tömbbe, a világ rajzi egységében; e: a motor ereje 0…1; z: a kép nagyítása (a közelítés a remegést nem nagyíthatja fel)
 trem(o,t,e,z){const T=D.TREM,k=cl(num(e,0),0,1)*T.PX/Math.max(num(z,1),1),u=num(t,0)*Math.PI*2;o[0]=k*.6*Math.sin(u*T.HZ[0]);o[1]=k*Math.sin(u*T.HZ[1]+.9);return o},
 // rezgésminta: a túl rövid lökést a telefon motorja nem adja vissza
 pat(p){const m=D.HAP.MIN_MS;if(!Array.isArray(p)){p=num(+p,0);return p>0?Math.max(p,m):0}return p.map((v,i)=>{v=Math.max(0,num(+v,0));return i%2||!(v>0)?v:Math.max(v,m)})}
};
W.BITFC=Object.freeze(C);
})(typeof window!=='undefined'?window:globalThis);
