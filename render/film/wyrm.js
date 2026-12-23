/* DrillBear™ – a mag köré tekeredett sárkány rajza a kisfilm Föld-metszetéhez (v7.43).
   Tónustérkép (0: üres, 1–255: fényerő) egy N×N-es négyzetben, amelybe a Föld korongja pont belefér. Egyszer készül el, utána csak olvassuk.
   DOM nélkül is működik (tesztelhető). A sárkány a köpenyben marad (Q0–Q1 sugár), mert az őt kirajzoló S-hullám a folyékony külső magban nem terjed. */
(function(W){
'use strict';
const Q0=.552,Q1=.985,PI2=Math.PI*2,
 // farokhegy és nyak szöge (0: fent, az óramutató járása szerint), a test legnagyobb félvastagsága és középsugara (Föld-sugárban)
 A0=.46,A1=PI2-.62,TH=.118,RR=.79,
 // a fej: a tarkó szöge és sugara, a fej emelkedése; pontjai századsugárban, x: az orr felé, y: felfelé
 HA=-.60,HQ=.775,HR=.27,
 SKULL=[-3,12.5, 3,15, 11,18, 19,17.5, 26,13, 32,9, 40,8.5, 45,11.5, 50,10, 54,5, 53,.5, 44,-1, 34,-2, 24,-3.5, 16,-6, 8,-12, -1,-13.5, -5,-1],
 JAW=[4,-9, 16,-6, 26,-9.5, 36,-13, 45,-17.5, 49,-16, 48,-19, 43,-21.5, 33,-19.5, 22,-18, 10,-17, 0,-14],
 MOUTH=[15,-6, 24,-3.5, 53,.5, 49,-16, 36,-13, 26,-9.5],
 HORN=[14,17, 5,20.5, -9,18.5, -26,9, -9,12.5, 4,13],
 FANG=[48,1,52,1,50.6,-6, 41,0,45,0,43,-4.6, 34,-1,38,-1,36,-5.6, 27,-2.5,31,-2,29,-6.4, 43.5,-15.5,47.5,-16,45.6,-9.6, 37,-12.5,41,-14,39.2,-8.6, 30,-10,34,-11.6,32.4,-7.4],
 FRILL=[4,15, -11,15.5, -8,10, -20,8, -12,3, -23,-2, -12,-4.5, -20,-11, -8,-10, -11,-17, 6,-13, 10,2],
 // lábak a mag peremén: a talp szöge, majd a láb rendszerében (századsugár, x: a fej felé, y: kifelé) csípő, térd, boka, lábfej: x, y, vastagság
 LEG=[[2.3,7,26,14, -10,16,8.2, 1,6.5,5, 12.5,2.8,4],[-1.36,6,25,12.5, -9,15.5,7.5, 1,6.5,4.8, 12,2.8,3.8]],
 // a farok nyílhegye (szög, sugár)
 TIP=[.30,.815,.47,.868,.44,.815,.47,.757];
const cl=v=>v<0?0:v>1?1:v,ss=(v,a,b)=>{v=cl((v-a)/(b-a));return v*v*(3-2*v)};
const mask=N=>{const M=new Uint8Array(N*N),C=N/2,cr=Math.cos(HR),sr=Math.sin(HR),ox=HQ*Math.sin(HA),oy=-HQ*Math.cos(HA),
  r0=Q0*Q0*C*C,r1=Q1*Q1*C*C,put=(x,y,v)=>{const a=x+.5-C,b=y+.5-C,q=a*a+b*b;if(q>=r0&&q<=r1)M[y*N+x]=v<1?1:v>255?255:v},
  // fejpont → képpont, szög és sugár → képpont
  hx=(x,y)=>C+(ox+(x*cr-y*sr)/100)*C,hy=(x,y)=>C+(oy-(x*sr+y*cr)/100)*C,px=(a,q)=>C+q*Math.sin(a)*C,py=(a,q)=>C-q*Math.cos(a)*C,
  // sokszög kitöltése; t: tónus, vagy a fejpont (x, y) tónusa
  poly=(p,fx,fy,t)=>{const n=p.length/2,X=[],Y=[];for(let i=0;i<n;i++){X.push(fx(p[i*2],p[i*2+1]));Y.push(fy(p[i*2],p[i*2+1]))}const y0=Math.max(0,Math.floor(Math.min(...Y))),y1=Math.min(N-1,Math.ceil(Math.max(...Y)));for(let y=y0;y<=y1;y++){const V=y+.5,c=[];for(let i=0,j=n-1;i<n;j=i++)if((Y[i]>V)!==(Y[j]>V))c.push(X[i]+(V-Y[i])*(X[j]-X[i])/(Y[j]-Y[i]));c.sort((a,b)=>a-b);
   for(let z=0;z+1<c.length;z+=2)for(let x=Math.max(0,Math.round(c[z])),e=Math.min(N,Math.round(c[z+1]));x<e;x++){if(typeof t==='number'){put(x,y,t);continue}const u=((x+.5-C)/C-ox)*100,v=(oy-(V-C)/C)*100;put(x,y,t(u*cr+v*sr,v*cr-u*sr))}}},
  // vastagodó vonal képpontokban
  limb=(a,b,r0,c,d,r1,t)=>{const k=N/300,dx=c-a,dy=d-b,q=Math.max(dx*dx+dy*dy,1e-6),R=Math.max(r0,r1)*k;for(let y=Math.max(0,Math.floor(Math.min(b,d)-R));y<=Math.min(N-1,Math.ceil(Math.max(b,d)+R));y++)for(let x=Math.max(0,Math.floor(Math.min(a,c)-R));x<=Math.min(N-1,Math.ceil(Math.max(a,c)+R));x++){const u=cl(((x+.5-a)*dx+(y+.5-b)*dy)/q),e=x+.5-a-dx*u,f=y+.5-b-dy*u,r=(r0+(r1-r0)*u)*k;if(e*e+f*f<=r*r)put(x,y,typeof t==='number'?t:t(x*300/N,y*300/N))}},
  seg=(p,r,t)=>{for(let i=0;i+3<p.length;i+=2)limb(hx(p[i],p[i+1]),hy(p[i],p[i+1]),r,hx(p[i+2],p[i+3]),hy(p[i+2],p[i+3]),r,t)};
 // ---- test: pikkelyek a háton, haslemezek belül, tüskesor kívül ----
 // a vastagság, a középsugár és a tüskék magassága szög szerint, előre kiszámolva
 const AN=1024,tb=new Float32Array(AN*3+3);for(let i=0;i<=AN;i++){const p=i/AN;tb[i*3]=TH*(.13+.87*Math.pow(cl(p/.5),.85))*(1-.10*ss(p,.8,1));tb[i*3+1]=RR+.018*Math.sin((A0+p*(A1-A0))*3+.6);tb[i*3+2]=p>.05?(.034+.044*cl(p*1.8))*(1-ss(p,.9,.97)):0}
 for(let y=0;y<N;y++){const b=y+.5-C;for(let x=0;x<N;x++){const a=x+.5-C,q2=a*a+b*b;if(q2<r0||q2>r1)continue;let s=Math.atan2(a,-b);if(s<A0)s+=PI2;if(s>A1)continue;
  const j=((s-A0)/(A1-A0)*AN|0)*3,q=Math.sqrt(q2)/C,th=tb[j],z=q-tb[j+1]-th,L=s*RR*150;
  if(z>0){const H=tb[j+2],k=L/16,f=k-Math.floor(k);if(z<H*(f<.28?f/.28:1-(f-.28)/.72))put(x,y,165+90*z/H);continue}
  const l=z/th+1;if(l<-1)continue;
  if(l<-.42){const k=L/9;put(x,y,(k-Math.floor(k)<.24?60:176)*(1-.45*cl((-l-.62)/.38)));continue}
  const v=l*th*150/7.4,r=Math.floor(v),k=L/9.5+(r&1)*.5,dx=k-Math.floor(k)-.38,dy=(v-r-.5)*.86;put(x,y,(108+72*Math.sqrt(1-l*l)+22*l)*(1-.52*ss(Math.sqrt(dx*dx+dy*dy),.30,.52)))}}
 poly(TIP,px,py,215);
 // ---- lábak: előbb a sötét körvonal, aztán az árnyékos és a világos oldal; a lábfej a mag peremére támaszkodik, három karommal ----
 const scale=(x,y)=>{const r=Math.floor(y/7),a=x/8+(r&1)*.5,b=a-Math.floor(a)-.4,c=y/7-r-.5;return 206-96*ss(Math.sqrt(b*b+c*c),.34,.56)};
 for(const g of LEG){const c=Math.cos(g[0]),n=Math.sin(g[0]),lx=(x,y)=>C+((Q0+y/100)*n+x/100*c)*C,ly=(x,y)=>C+(x/100*n-(Q0+y/100)*c)*C,leg=(o,f,e,t)=>{for(let i=1;i+5<g.length;i+=3)limb(lx(g[i],g[i+1]+e),ly(g[i],g[i+1]+e),g[i+2]*f+o,lx(g[i+3],g[i+4]+e*.5),ly(g[i+3],g[i+4]+e*.5),g[i+5]*f+o,t)};
  for(let o=2.6;o>=0;o-=2.6){leg(o,1,0,o?14:138);for(let j=0;j<3;j++){const x=g[10]+1-j*5;limb(lx(x,3),ly(x,3),2.4+o*.6,lx(x+4,.4),ly(x+4,.4),.9+o*.6,o?14:255)}}leg(0,.64,1.6,scale)}
 // ---- fej ----
 poly(FRILL,hx,hy,(x,y)=>(128-6*x)*(Math.abs(((Math.atan2(y-1,9-x)*4.2)%1+1)%1-.5)>.38?.5:1));poly(HORN,hx,hy,14);poly(MOUTH,hx,hy,(x,y)=>x<29?Math.max(16,175-(x-15)*12):16);
 poly(JAW,hx,hy,(x,y)=>118+5*(y+20));
 poly(SKULL,hx,hy,(x,y)=>146+3.1*y+((Math.floor(x/3.2)+Math.floor(y/3))&1?-16:0)*(x<30?1:0));
 for(let i=0;i<FANG.length;i+=6)poly(FANG.slice(i,i+6),hx,hy,255);
 poly(HORN,hx,hy,(x,y)=>235-((x+40)%6<1.7?90:0));seg([16,-6,9,-10,5,-4],1.5,48);
 // szem: sötét szemgödör, izzó írisz, függőleges pupilla, szemöldökcsont
 poly([11,8,16.5,14,24.5,13.5,29,8.5,20,3.6],hx,hy,10);poly([13.4,8.4,17.6,12.8,23.4,12.4,26.8,8.8,20,5],hx,hy,255);seg([20.2,12.4,19.8,5.6],1.4,8);seg([11,14,19,16,28,11.6],1.7,240);seg([48,7.6,49.5,6.6],1.8,12);
 return M};
// EX, EY: a szem helye a korong közepétől, Föld-sugárban
W.WYRM={mask,Q0,Q1,EX:HQ*Math.sin(HA)+(20*Math.cos(HR)-9*Math.sin(HR))/100,EY:-HQ*Math.cos(HA)-(20*Math.sin(HR)+9*Math.cos(HR))/100};if(typeof module!=='undefined')module.exports=W.WYRM;
})(typeof window!=='undefined'?window:globalThis);
