/* DrillBear v8.25 – a bázis tetős épületeinek távlata: tiszta számítás (SBLC), felület és rajz nélkül. Adat: data/sitebld.js, data/yard.js.
   Egy épület a saját méterében: x a homlokzat bal szélétől, z a talajtól, y a homlokzat síkjától hátrafelé.
   A képek a homlokzat közepe előtt állva készültek; ha a kamera c méterrel oldalt áll, az y mélységben lévő pont c·(1 − s) métert csúszik, s = d/(d+y).
   Sík tetőnél ez a képen magasság szerint egyenletes (nyírás), oldalfalnál egyszerű vízszintes nyújtás: rétegenként egyetlen másolás a pontos távlat.
   Hibás bemenetre véges, semleges érték jön. */
(function(W){
'use strict';
const Y=()=>W.YARDDATA,num=(v,d)=>Number.isFinite(v)?v:d;
const SBLC={
 // a szem távolsága a homlokzattól és magassága, az épület saját méterében
 d(b){return(Y().D+b.Y)/b.K},
 h(b){return Y().H/b.K},
 // y mélység méretaránya a homlokzathoz képest
 s(b,y){const d=SBLC.d(b);return d/(d+Math.max(-d*.5,num(y,0)))},
 // egy (y, z) pont képmagassága a homlokzat síkjában
 z(b,y,z){const h=SBLC.h(b);return h-(h-num(z,0))*SBLC.s(b,y)},
 // oldalcsúszás (m) az y mélységben, ha a kamera c méterrel van a homlokzat közepétől
 shift(b,y,c){return num(c,0)*(1-SBLC.s(b,y))},
 // a tető nyírása: csúszás = out[0] + out[1]·(képmagasság)
 roof(b,c,out){const a=SBLC.shift(b,b.RF,c),e=SBLC.shift(b,b.DP,c),za=SBLC.z(b,b.RF,b.H),ze=SBLC.z(b,b.DP,b.H+b.RISE),q=(e-a)/Math.max(1e-6,ze-za);out[1]=q;out[0]=a-q*za;return out},
 // az oldalfal nyújtása: > 0 bal fal, < 0 jobb fal, 0: egyik sem látszik
 side(b,c){const q=num(c,0),e=b.W/2,S=W.SITEBD.SIDE;return q<-e?(-q-e)/S:q>e?-(q-e)/S:0},
 /* Egy sík lap képe pontosan követi a kamerát: az 1/távolság a képen a hely elsőfokú függvénye. f = out[0] + out[1]·x + out[2]·z, ahol x, z a kép pontja a gépek síkjában,
    ha a szem xb-nél áll. p: a lap három pontja (x, y, z), i-től. Elfajuló lapra f = 1 (nem csúszik). */
 fit(p,i,xb,out){const H=Y().H,D=Y().D,u=[],v=[],f=[];for(let k=0;k<3;k++){const q=D/(D+Math.max(-D*.5,num(p[i+k*3+1],0)));f.push(q);u.push(xb+(num(p[i+k*3],0)-xb)*q);v.push(H-(H-num(p[i+k*3+2],0))*q)}
  const a=u[1]-u[0],b=v[1]-v[0],c=u[2]-u[0],d=v[2]-v[0],e=a*d-b*c;if(!(Math.abs(e)>1e-9)){out[0]=1;out[1]=out[2]=0;return out}
  out[1]=((f[1]-f[0])*d-(f[2]-f[0])*b)/e;out[2]=((f[2]-f[0])*a-(f[1]-f[0])*c)/e;out[0]=f[0]-out[1]*u[0]-out[2]*v[0];return out},
 // a kép pontjának új helye, ha a szem rx-nél áll: x' = out[0] + out[1]·x + out[2]·z; out[1] <= 0: a lap hátulról látszana, nem kell rajzolni
 plane(f,xb,rx,out){const q=num(rx,xb)-xb;out[0]=q*(1-f[0]);out[1]=1-q*f[1];out[2]=-q*f[2];return out},
 // a homlokzat bal szélének világbeli helye (m)
 x0(b){return b.X-b.W*b.K/2}
};
W.SBLC=SBLC;
})(typeof window!=='undefined'?window:globalThis);
