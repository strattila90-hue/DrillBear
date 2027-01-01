/* DrillBear™ – a könyv utolsó lapja (v7.42): a Föld szelete a felszíntől a középpontig, ceruzával és vízfestékkel.
   Annyi látszik belőle, amilyen mélyre a gép már lejutott; alatta üres papír. Csak rajzol, a játékállásból a mélységet kapja (m).
   A lap egyszer készül el egy háttérvászonra (nyitáskor, új rétegnél), a képkockák csak másolják. */
(function(W){
'use strict';
const D=W.BOOKD,F=W.FTL,h=F.h,INK=D.INK,TAU=Math.PI*2,N=D.WT.length;
// sugarak: felszín 1, középpont 0
const RK=(()=>{const s=D.WT.reduce((a,b)=>a+b,0),r=[1];let q=0;for(const w of D.WT){q+=w;r.push(Math.max(0,1-q/s))}r[N]=0;return r})();
const CORE=9;// innen a teljes kör látszik (külső és belső mag), fölötte szelet
const PAGE={RK,CORE,N,
 // mélység (m) → rajzolt sugár 0–1
 rad(d){d=+d;if(!(d>0))return 1;for(let i=0;i<N;i++)if(d<LY[i][2])return RK[i]+(RK[i+1]-RK[i])*(d-LY[i][1])/Math.max(LY[i][2]-LY[i][1],1e-6);return 0},
 // hány réteg van a lapon (1…11), a középpontban 12
 count(d){d=+d||0;let n=1;for(let i=1;i<N;i++)if(d>=LY[i][1])n=i+1;return d>=LY[N-1][2]-50?N+1:n},
 // a szelet helye egy X,Y,W,H dobozban
 geo(X,Y,w,H){const R=H*.88/(1+RK[CORE]),a=Math.min(.66,Math.asin(Math.min(1,w*.49/R)));return{R,a,cx:X+w/2,cy:Y+H-RK[CORE]*R-H*.012,k:R/340}},
 // melyik rétegre koppintottak (−1: semelyik)
 hit(g,x,y){const dx=x-g.cx,dy=g.cy-y,r=Math.hypot(dx,dy)/g.R,a=Math.atan2(dx,dy);if(r>1.16)return-1;if(r>RK[CORE]&&Math.abs(a)>g.a+.12)return-1;if(r>=1)return 0;for(let i=0;i<N;i++)if(r>=RK[i+1])return i;return N-1}
};
const wob=(x,s)=>F.n1(x*.11+s)*1.2+F.n1(x*.31+s*3)*.6;
const P=(g,r,a)=>[g.cx+Math.sin(a)*r*g.R,g.cy-Math.cos(a)*r*g.R];
// ---- ceruzavonal ----
const arc=(q,g,r,a0,a1,w,al,s)=>{const n=Math.max(8,Math.ceil(Math.abs(a1-a0)*r*g.R/6));for(let p=0;p<2;p++){q.globalAlpha=al*(p?.5:1);q.lineWidth=w*g.k*(p?.7:1);q.beginPath();for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n,R=r*g.R+(wob(i*6,s+p*13)+p*1.1)*g.k,x=g.cx+Math.sin(a)*R,y=g.cy-Math.cos(a)*R;i?q.lineTo(x,y):q.moveTo(x,y)}q.stroke()}q.globalAlpha=1};
const line=(q,g,x0,y0,x1,y1,w,al,s)=>{const L=Math.hypot(x1-x0,y1-y0),n=Math.max(2,Math.ceil(L/7));q.globalAlpha=al;q.lineWidth=w*g.k;q.beginPath();for(let i=0;i<=n;i++){const u=i/n,o=wob(i*7,s)*g.k*.7;q[i?'lineTo':'moveTo'](x0+(x1-x0)*u+o*(y1-y0)/L,y0+(y1-y0)*u-o*(x1-x0)/L)}q.stroke();q.globalAlpha=1};
// kézi rajz (BOOKD.DOO): papírszínű udvar, majd tinta
const trace=(q,L)=>{const m=L[0],n=(L.length-1)/2,X=i=>L[1+((i+n)%n)*2],Y=i=>L[2+((i+n)%n)*2];q.beginPath();if(m===2){for(let i=0;i<n;i++)q[i?'lineTo':'moveTo'](X(i),Y(i));return}
 if(m===0){q.moveTo(X(0),Y(0));for(let i=1;i<n-1;i++){const e=i===n-2;q.quadraticCurveTo(X(i),Y(i),e?X(i+1):(X(i)+X(i+1))/2,e?Y(i+1):(Y(i)+Y(i+1))/2)}if(n===2)q.lineTo(X(1),Y(1));return}
 q.moveTo((X(0)+X(1))/2,(Y(0)+Y(1))/2);for(let i=1;i<=n;i++)q.quadraticCurveTo(X(i),Y(i),(X(i)+X(i+1))/2,(Y(i)+Y(i+1))/2);q.closePath()};
const doo=(q,id,x,y,rot,s,al,halo)=>{const A=D.DOO[id];q.save();q.translate(x,y);q.rotate(rot);q.scale(s,s);q.lineCap=q.lineJoin='round';for(let p=halo===0?1:0;p<2;p++){q.strokeStyle=p?INK:D.PAPER[0];q.lineWidth=p?Math.max(1.5,.95/Math.abs(s)):9;q.globalAlpha=p?al:.42;for(const L of A){trace(q,L);q.stroke();if(p&&L[0]===3){q.fillStyle=INK;q.fill()}}}q.restore();q.globalAlpha=1};
PAGE.doo=doo;
// réteg alakja (szelet vagy teljes gyűrű), r1: belső szél; e: a festék szélének szabálytalansága
const shape=(q,g,i,r1,e)=>{const full=i>=CORE,a=full?Math.PI:g.a,r0=RK[i],n=full?90:44;q.beginPath();for(let k=0;k<=n;k++){const A=(full?Math.PI:0)-a+2*a*k/n+F.n1(k*.9+i*7)*.004*e,R=(r0*g.R+F.n1(k*.5+i*3)*1.5*e*g.k),x=g.cx+Math.sin(A)*R,y=g.cy-Math.cos(A)*R;k?q.lineTo(x,y):q.moveTo(x,y)}
 if(full&&r1<=.002){q.closePath();return}if(full)q.closePath();for(let k=n;k>=0;k--){const A=(full?Math.PI:0)-a+2*a*k/n+F.n1(k*.9+i*11)*.004*e,R=Math.max(0,r1*g.R+F.n1(k*.55+i*5)*(r1===RK[i+1]?1.5:4.5)*e*g.k),x=g.cx+Math.sin(A)*R,y=g.cy-Math.cos(A)*R;full&&k===n?q.moveTo(x,y):q.lineTo(x,y)}q.closePath()};
// ---- a rétegek jelei a földtani térképek jelkulcsa szerint ----
const tex=(q,g,i,r1)=>{const k=g.k,full=i>=CORE,am=full?Math.PI:g.a,st=[7,9,13,13,12,11,10,14,9,13,10][i]*k,r0=RK[i]*g.R;q.strokeStyle=q.fillStyle=INK;q.lineWidth=.9*k;q.lineCap='round';let row=0;
 for(let r=r0-st*.6;r>r1*g.R+1;r-=st,row++){const da=st*[1,1.05,2,1.15,.8,1.1,2,1.2,1,1.5,1.4][i]/Math.max(r,6),n=Math.floor(am/da);for(let c=-n;c<=n;c++){const z=c*7+row*31+i*101,a=(c+(row&1)*.5+(h(z)-.5)*(i===2?0:.35))*da,x=g.cx+Math.sin(a)*r,y=g.cy-Math.cos(a)*r;if(Math.abs(a)>am-.01)continue;if(h(z+5)<.16&&i!==2)continue;q.save();q.translate(x,y);q.rotate(a);q.globalAlpha=.24+.22*h(z+2);q.beginPath();const u=st*.28;
  if(i===0){q.moveTo(-u*.5,-u);q.quadraticCurveTo(u*.4,0,-u*.2,u)}else if(i===1){if(h(z+1)>.4){q.arc(0,0,.8*k,0,TAU);q.fill();q.restore();continue}q.moveTo(-u,0);q.lineTo(u,0)}
  else if(i===2){const w=st*1;q.moveTo(-w,-st*.5);q.lineTo(w,-st*.5);q.moveTo(-w*.98,-st*.5);q.lineTo(-w*.98,st*.45)}
  else if(i===3){q.moveTo(-u*.8,0);q.lineTo(u*.8,0);q.moveTo(0,-u*.8);q.lineTo(0,u*.8)}else if(i===4){q.moveTo(-u*.7,-u);q.lineTo(0,u*.7);q.lineTo(u*.7,-u)}
  else if(i===5){q.moveTo(0,-u);q.lineTo(u*.8,u*.6);q.lineTo(-u*.8,u*.6);q.closePath()}else if(i===6){q.moveTo(-st*.9,0);q.quadraticCurveTo(-st*.45,-u,0,0);q.quadraticCurveTo(st*.45,u,st*.9,0)}
  else if(i===7){q.moveTo(-u,-u*.7);q.lineTo(u,-u*.7);q.moveTo(-u*.6,u*.5);q.lineTo(u*.7,u*.5)}else if(i===8){q.moveTo(-u*.6,u);q.quadraticCurveTo(-u,-u*.2,0,-u*1.2);q.quadraticCurveTo(u*.9,0,u*.4,u)}
  else if(i===9){q.moveTo(-st*.6,0);q.quadraticCurveTo(0,-u*1.3,st*.6,0)}else{q.moveTo(0,-u*1.2);q.lineTo(0,u)}q.stroke();q.restore()}}q.globalAlpha=1};
// ---- a legendák jelei a rétegekben: [rajz, szög (a szelet félszögének aránya), hol a sávban, méret (sávmagasság)] ----
const PUT=[[['worm',.55,.5,.5],['worm',-.3,.55,.4]],[['ammo',-.62,.5,.8],['bone',.42,.5,.85],['ammo',.8,.52,.5]],[['dino',-.5,.5,1.02],['trilo',.55,.5,.72]],[['crys',-.62,.52,.86],['mush',.42,.5,.9],['mush',.66,.6,.6]],[['crack',-.55,.5,.98],['wave',.5,.5,.86],['crack',.82,.5,.7]],
 [['anvil',-.5,.5,.95],['gem',.5,.52,.72]],[['raft',-.52,.48,.98],['plesi',.52,.46,.98]],[['fishA',-.52,.5,1.02],['fishB',.54,.5,1.02]],[['flame',-.55,.5,.85],['gate',.5,.5,.86]]];
// ---- sárkány a külső magban: a belső mag köré tekeredik; kristály a középpontban ----
const dragon=(q,g)=>{const r=(RK[9]+RK[10])/2*g.R,k=g.k,w=(RK[9]-RK[10])*g.R;q.save();q.translate(g.cx,g.cy);q.lineCap=q.lineJoin='round';const n=46,a0=.5,a1=5.35,E=[[],[]];for(let i=0;i<=n;i++){const u=i/n,a=a0+(a1-a0)*u,R=r+Math.sin(u*15)*w*.1,t=w*(.05+.17*Math.sin(Math.min(1,u*1.25)*2.5));E[0].push([Math.sin(a)*(R+t),-Math.cos(a)*(R+t)]);E[1].push([Math.sin(a)*(R-t),-Math.cos(a)*(R-t)])}
 q.beginPath();E[0].forEach((p,i)=>i?q.lineTo(p[0],p[1]):q.moveTo(p[0],p[1]));E[1].reverse().forEach(p=>q.lineTo(p[0],p[1]));q.closePath();q.fillStyle=D.PAPER[0];q.globalAlpha=.5;q.fill();q.globalAlpha=.92;q.strokeStyle=INK;q.lineWidth=1.3*k;q.stroke();
 q.lineWidth=1*k;for(let i=3;i<n-1;i+=1){const p=E[0][i],m=E[1][n-i],o=E[0][i+1];q.globalAlpha=.6;q.beginPath();q.moveTo(p[0],p[1]);q.lineTo(p[0]*.62+m[0]*.38,p[1]*.62+m[1]*.38);q.stroke();q.globalAlpha=.9;q.beginPath();q.moveTo(p[0],p[1]);q.lineTo((p[0]+o[0])/2*1.055,(p[1]+o[1])/2*1.055);q.lineTo(o[0],o[1]);q.stroke()}
 // Gro'Mor feje a test végén, felülnézetben, orrával a kanyar irányában – a tulajdonos mintaképe szerint: hosszú, hátraívelő szarvak, kristálylapok, szem nélkül
 const a=a1+.02,X=Math.sin(a)*r,Y=-Math.cos(a)*r;q.translate(X,Y);q.rotate(a-Math.PI/2);q.scale(w/46,w/46);q.lineWidth=1.7;
 // szarvak: oldalanként kettő, a tövüktől a hegyükig vékonyodnak
 for(let s=-1;s<2;s+=2)for(const c of HORN){q.beginPath();q.moveTo(c[0]*s,c[1]);q.quadraticCurveTo(c[2]*s,c[3],c[4]*s,c[5]);q.quadraticCurveTo(c[2]*s*.8,c[3]-1,(c[0]-4)*s,c[1]-5);q.closePath();q.fillStyle=D.PAPER[0];q.globalAlpha=.96;q.fill();q.fillStyle='#c98a3a';q.globalAlpha=.4;q.fill();q.globalAlpha=.92;q.stroke();q.lineWidth=.9;q.globalAlpha=.55;for(let i=1;i<5;i++){const u=i/5.5,v=1-u,hx=v*v*c[0]+2*u*v*c[2]*.92+u*u*c[4],hy=v*v*c[1]+2*u*v*c[3]+u*u*c[5];q.beginPath();q.moveTo((hx-2.2*v)*s,hy-1.6);q.lineTo((hx+2.2*v)*s,hy+1.6);q.stroke()}q.lineWidth=1.7}
 q.beginPath();for(let s=1;s>-2;s-=2)for(let i=0;i<GH.length;i+=2){const j=s>0?i:GH.length-2-i;q[s>0&&!i?'moveTo':'lineTo'](GH[j]*s,GH[j+1])}q.closePath();q.fillStyle=D.PAPER[0];q.globalAlpha=.97;q.fill();q.fillStyle='#b8742c';q.globalAlpha=.42;q.fill();q.globalAlpha=.95;q.stroke();
 q.lineWidth=1;q.globalAlpha=.7;for(let i=0;i<5;i++){const y=-10+i*8.5,b=11-i*1.9;q.beginPath();q.moveTo(-b,y);q.lineTo(0,y+6);q.lineTo(b,y);q.moveTo(0,y+6);q.lineTo(0,y+8.5);q.stroke()}q.restore();q.globalAlpha=1};
// szarv: tő x, y, ív, hegy
const HORN=[[10,2,38,-12,27,-62],[7,-4,20,-22,11,-52]];
// a fej jobb fele fentről lefelé
const GH=[0,-15,8,-13,12,-5,12,5,9,14,7,26,4.5,36,0,39];
const eye=(q,g)=>{const r=RK[10]*g.R*.62,k=g.k,hex=(R,f)=>{q.beginPath();for(let i=0;i<6;i++){const a=i/6*TAU+f;q[i?'lineTo':'moveTo'](Math.cos(a)*R,Math.sin(a)*R)}q.closePath()};q.save();q.translate(g.cx,g.cy);q.strokeStyle=INK;q.lineJoin='round';q.lineWidth=1.4*k;
 // a mag közepe: csiszolt vaskristály, körülötte sugarak (Gro'Morhoz hasonlóan szem nélkül)
 q.globalAlpha=.9;hex(r*.86,.52);q.fillStyle='#fff3cf';q.fill();q.stroke();hex(r*.5,0);q.fillStyle='#e08a24';q.fill();q.stroke();hex(r*.2,.52);q.fillStyle='#ffe08a';q.fill();q.stroke();
 q.lineWidth=.9*k;q.globalAlpha=.7;q.beginPath();for(let i=0;i<6;i++){const a=i/6*TAU,b=a+.52;for(const[R0,A0,R1,A1]of[[.86,b,.5,a],[.86,b,.5,a+TAU/6],[.5,a,.2,b],[.5,a,.2,a-.52]]){q.moveTo(Math.cos(A0)*R0*r,Math.sin(A0)*R0*r);q.lineTo(Math.cos(A1)*R1*r,Math.sin(A1)*R1*r)}}q.stroke();
 q.lineWidth=1*k;for(let i=0;i<24;i++){const a=i/24*TAU,s=r*(1.06+.1*(i&1));q.globalAlpha=.6;q.beginPath();q.moveTo(Math.cos(a)*s,Math.sin(a)*s);q.lineTo(Math.cos(a)*s*1.2,Math.sin(a)*s*1.2);q.stroke()}q.restore();q.globalAlpha=1};
// ---- felszín: a világfa, a műhely, a torony; vázlatosan ----
const top=(q,g)=>{const k=g.k,put=(a,f)=>{const p=P(g,1,a);q.save();q.translate(p[0],p[1]);q.rotate(a);q.scale(k,k);q.strokeStyle=INK;q.lineWidth=1.3;q.lineCap=q.lineJoin='round';q.globalAlpha=.86;f();q.restore()};
 put(-g.a*.62,()=>{q.beginPath();q.moveTo(-5,1);q.quadraticCurveTo(-1,-14,-4,-24);q.moveTo(6,1);q.quadraticCurveTo(2,-12,5,-24);q.stroke();for(let p=0;p<2;p++){q.globalAlpha=p?.86:.34;q.fillStyle='#8fa35c';for(const[x,y,r]of[[-14,-28,10],[13,-28,11],[0,-38,13],[-9,-36,8],[10,-38,8]]){q.beginPath();for(let i=0;i<=16;i++){const a=i/16*TAU,R=r+Math.sin(i*2.6+x)*1.4;q[i?'lineTo':'moveTo'](x+Math.cos(a)*R,y+Math.sin(a)*R*.85)}if(p){if(x*x<120){}q.globalAlpha=.55;q.stroke()}else q.fill()}}q.globalAlpha=.8;for(let i=0;i<9;i++){q.beginPath();q.arc(-18+i*4.6,-26-12*h(i*3),1.6,3.4,6);q.stroke()}});
 put(g.a*.6,()=>{q.beginPath();q.rect(-16,-15,32,15);q.moveTo(-20,-14);q.lineTo(0,-28);q.lineTo(20,-14);q.moveTo(8,-23);q.lineTo(8,-33);q.lineTo(13,-33);q.lineTo(13,-19);q.rect(-10,-10,8,10);q.rect(4,-10,7,6);q.stroke();q.beginPath();q.moveTo(11,-36);q.quadraticCurveTo(6,-42,12,-46);q.quadraticCurveTo(18,-50,13,-56);q.globalAlpha=.45;q.stroke()});
 put(0,()=>{q.beginPath();q.moveTo(-13,0);q.lineTo(-4,-46);q.lineTo(4,-46);q.lineTo(13,0);for(let i=0;i<4;i++){const y=-i*11.5,w0=13-i*2.3,w1=13-(i+1)*2.3;q.moveTo(-w0,y);q.lineTo(w1,y-11.5);q.moveTo(w0,y);q.lineTo(-w1,y-11.5);q.moveTo(-w1,y-11.5);q.lineTo(w1,y-11.5)}q.stroke()});
 for(let i=0;i<34;i++){const a=(h(i*5)*2-1)*g.a*.97;if(Math.abs(a)<.05)continue;put(a,()=>{q.globalAlpha=.6;q.beginPath();q.moveTo(-1.5,0);q.lineTo(-2.4,-4-3*h(i));q.moveTo(.5,0);q.lineTo(.8,-5-3*h(i+3));q.moveTo(2,0);q.lineTo(3.4,-4);q.stroke()})}};
// ---- a gép kicsiben, a járat végén ----
PAGE.rig=(q,x,y,s)=>{q.save();q.translate(x,y);q.scale(s,s);q.strokeStyle=INK;q.lineWidth=1.6;q.lineJoin='round';q.fillStyle=D.PAPER[0];q.beginPath();q.moveTo(-8,-10);q.lineTo(-8,-31);q.quadraticCurveTo(-8,-37,0,-37);q.quadraticCurveTo(8,-37,8,-31);q.lineTo(8,-10);q.closePath();q.fill();q.stroke();q.fillStyle='#c98a3a';q.beginPath();q.moveTo(-9,-10);q.lineTo(9,-10);q.lineTo(0,9);q.closePath();q.fill();q.stroke();q.beginPath();q.moveTo(-6,-4);q.lineTo(7,-7);q.moveTo(-3.6,1);q.lineTo(4.6,-2);q.stroke();q.beginPath();q.arc(0,-25,3.6,0,TAU);q.fillStyle='#ffd777';q.fill();q.stroke();q.restore()};
// ---- a rajz a megadott mélységig (m); LY színeivel, vízfestékként ----
PAGE.draw=(q,g,max)=>{const rm=PAGE.rad(max),k=g.k;q.save();q.lineJoin='round';q.strokeStyle=INK;
 // a még üres rész: csak a cél halvány keresztje és egy szaggatott vonal
 if(rm>0){q.setLineDash([3*k,9*k]);q.globalAlpha=.26;q.lineWidth=1.1*k;q.beginPath();q.moveTo(g.cx,g.cy-rm*g.R+16*k);q.lineTo(g.cx,g.cy-9*k);q.stroke();q.setLineDash([]);q.globalAlpha=.42;q.beginPath();q.moveTo(g.cx-6*k,g.cy);q.lineTo(g.cx+6*k,g.cy);q.moveTo(g.cx,g.cy-6*k);q.lineTo(g.cx,g.cy+6*k);q.stroke();q.globalAlpha=1}
 for(let i=0;i<N;i++){if(rm>=RK[i]&&i>0)break;const r1=Math.max(RK[i+1],Math.min(rm,RK[i]-.004));q.save();
  // vízfesték: két réteg, sötétebb szél, foltok
  q.fillStyle=LY[i][4];q.globalAlpha=.4;shape(q,g,i,r1,1.6);q.fill('evenodd');q.globalAlpha=.22;shape(q,g,i,r1,-1.8);q.fill('evenodd');q.globalAlpha=.4;q.strokeStyle=LY[i][4];q.lineWidth=2.4*k;q.stroke();shape(q,g,i,r1,0);q.clip('evenodd');
  for(let b=0;b<9;b++){const a=(h(b*3+i*17)*2-1)*(i>=CORE?Math.PI:g.a),r=RK[i]-(RK[i]-r1)*h(b*5+i),p=P(g,r,a),s=(18+30*h(b+i))*k,G=q.createRadialGradient(p[0],p[1],0,p[0],p[1],s);G.addColorStop(0,b%3?'rgba(255,250,230,.36)':'rgba(40,20,8,.15)');G.addColorStop(1,b%3?'rgba(255,250,230,0)':'rgba(40,20,8,0)');q.globalAlpha=1;q.fillStyle=G;q.fillRect(p[0]-s,p[1]-s,s*2,s*2)}
  tex(q,g,i,r1);const bh=(RK[i]-RK[i+1])*g.R;if(i<CORE){for(const d of PUT[i]){const r=RK[i]-(RK[i]-RK[i+1])*d[2],s=bh*d[3]/100*(i===0?1.5:1),p=P(g,r,d[1]*g.a);doo(q,d[0],p[0],p[1],d[1]*g.a,s,.92)}}else if(i===CORE)dragon(q,g);else eye(q,g);q.restore();
  q.strokeStyle=INK;arc(q,g,RK[i],i>=CORE?0:-g.a,i>=CORE?TAU:g.a,i?1.25:2,.85,i*17)}
 // a szelet két éle a felszíntől az elért mélységig (a magnál megáll)
 q.strokeStyle=INK;const re=Math.max(rm,RK[CORE]);for(const s of[-1,1]){const a=P(g,1,s*g.a),b=P(g,re,s*g.a);if(re<.999)line(q,g,a[0],a[1],b[0],b[1],1.6,.85,s*9)}
 // járat
 if(rm<1){const w=3.4*k,y1=g.cy-rm*g.R;q.fillStyle='#f7eed6';q.globalAlpha=.8;q.fillRect(g.cx-w,g.cy-g.R,w*2,y1-(g.cy-g.R));q.globalAlpha=1;for(const s of[-1,1])line(q,g,g.cx+s*w,g.cy-g.R,g.cx+s*w,y1,1.2,.9,s*31)}
 top(q,g);q.restore()};
// ---- papír: krémszín, foltok, rostok, sötétebb szélek ----
PAGE.paper=(q,x,y,w,H,sd)=>{q.save();const G=q.createLinearGradient(x,y,x+w,y+H);G.addColorStop(0,D.PAPER[0]);G.addColorStop(.6,D.PAPER[1]);G.addColorStop(1,D.PAPER[2]);q.fillStyle=G;q.fillRect(x,y,w,H);q.beginPath();q.rect(x,y,w,H);q.clip();
 for(let i=0;i<14;i++){const r=(30+90*h(i+sd))*w/390,X=x+h(i*3+sd)*w,Y=y+h(i*7+sd)*H,R=q.createRadialGradient(X,Y,r*.2,X,Y,r);R.addColorStop(0,i%3?'rgba(255,248,224,.22)':'rgba(150,104,48,.12)');R.addColorStop(1,i%3?'rgba(255,248,224,0)':'rgba(150,104,48,0)');q.fillStyle=R;q.fillRect(X-r,Y-r,r*2,r*2)}
 q.strokeStyle='#8a6a3c';for(let i=0;i<w*H/900;i++){const X=x+h(i*1.7+sd)*w,Y=y+h(i*2.9+sd)*H,a=h(i+sd)*TAU;q.globalAlpha=.05+.09*h(i*5);q.lineWidth=.7;q.beginPath();q.moveTo(X,Y);q.lineTo(X+Math.cos(a)*5,Y+Math.sin(a)*3);q.stroke()}q.globalAlpha=1;
 const e=Math.min(w,H)*.13;for(const[x0,y0,x1,y1]of[[x,0,x+e,0],[x+w,0,x+w-e,0],[0,y,0,y+e],[0,y+H,0,y+H-e]]){const v=q.createLinearGradient(x0,y0,x1,y1);v.addColorStop(0,'rgba(84,48,16,.4)');v.addColorStop(1,'rgba(84,48,16,0)');q.fillStyle=v;q.fillRect(x,y,w,H)}q.restore()};
W.PAGE=PAGE;if(typeof module!=='undefined')module.exports=PAGE;
})(typeof window!=='undefined'?window:globalThis);
