/* DrillBear™ – Gro'Mor a belső mag köré tekeredve, a kisfilm Föld-metszetéhez (v7.43; v7.81: ugyanaz a szarvas fej, mint a nagy képeken).
   Tónustérkép (0: üres, 1–255: fényerő) egy N×N-es négyzetben, amelybe a Föld korongja pont belefér. Egyszer készül el, utána csak olvassuk.
   DOM nélkül is működik (tesztelhető). A folyékony külső magban él (Q0–Q1 sugár): S-hullám ott nem terjed, őt a P-hullám rajzolja ki. */
(function(W){
'use strict';
const D=W.GROMOR,E=W.FILM.EARTH,Q0=E.ICB/E.R,Q1=E.CMB/E.R,NP=700,HW=D.HEAD[0].length,HH=D.HEAD.length,CELL=D.CELL,o=[0,0,0,0];
// a fej bal felső sarka: a nyak végéhez igazítva
W.SERP.at(1,o);const HX=o[0]-D.HNECK[0]*CELL,HY=o[1]-D.HNECK[1]*CELL;
const mask=N=>{N=N>2?N|0:0;const M=new Uint8Array(N*N),C=N/2,put=(x,y,v,back)=>{if(x<0||y<0||x>=N||y>=N)return;const a=(x+.5-C)/C,b=(y+.5-C)/C,q=a*a+b*b;if(q>Q1*Q1||(back&&q<Q0*Q0))return;M[y*N+x]=v<1?1:v>255?255:v};
 // k: 0 hátul, 1 elöl; előbb a sötét körvonal, aztán a pikkelyes test, felül megvilágítva
 const disc=(p,k,e)=>{W.SERP.at(p,o);if((o[2]>=0)!==!!k)return;const X=C+o[0]*C,Y=C+o[1]*C,R=(o[3]+e)*C,s=Math.floor(p*150)&1;for(let y=Math.floor(Y-R);y<=Y+R;y++)for(let x=Math.floor(X-R);x<=X+R;x++){const u=(x+.5-X)/R,v=(y+.5-Y)/R,q=u*u+v*v;if(q<=1)put(x,y,e?14:(k?218:150)-64*q-34*v-(s?26:0),!k)}};
 if(N)for(let k=0;k<2;k++)for(const e of[.014,0])for(let i=0;i<=NP;i++)disc(i/NP,k,e);
 // fej: körvonal, tónusok, két izzó szem
 const c=CELL*C,at=(x,y)=>{const a=Math.floor((x+.5-C-HX*C)/c),b=Math.floor((y+.5-C-HY*C)/c);return a>=0&&b>=0&&a<HW&&b<HH?+D.HEAD[b][a]:0};
 if(N)for(let y=0;y<N;y++)for(let x=0;x<N;x++){const v=at(x,y);if(v)put(x,y,58+v*22);else if(at(x-1,y)||at(x+1,y)||at(x,y-1)||at(x,y+1))put(x,y,10)}
 if(N)for(let i=0;i<4;i+=2){const X=Math.floor(C+(HX+(D.HEYE[i]+.5)*CELL)*C),Y=Math.floor(C+(HY+(D.HEYE[i+1]+.5)*CELL)*C);for(let a=-1;a<2;a++)put(X+a,Y,255);put(X,Y-1,255)}
 return M};
// EX, EY: a bal, EX2: a jobb szem helye a korong közepétől, Föld-sugárban
W.WYRM={mask,Q0,Q1,EX:HX+(D.HEYE[0]+.5)*CELL,EY:HY+(D.HEYE[1]+.5)*CELL,EX2:HX+(D.HEYE[2]+.5)*CELL};if(typeof module!=='undefined')module.exports=W.WYRM;
})(typeof window!=='undefined'?window:globalThis);
