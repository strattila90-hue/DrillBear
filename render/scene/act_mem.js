/* DrillBear™ – átvezetők 1–3 (v7.85): indulás a fülkéből, a kerti gödör emléke, a hangár emléke. */
(function(W){
'use strict';
const G=W.FSTG,F=W.FTL,E=W.EPS,A=E.A,h=F.h,PI2=Math.PI*2;
// ---- 1. indulás: hajnal az ablakban, aztán bezárul a páncél ----
const dawn=t=>{const x=G.x,a=E.at('da'),i=G.I.kt,n=G.I.sn;if(i)x.drawImage(i,a[1],a[2],a[3],a[4],244,86+t*1.2,342,342);G.glow(0,429,300+t*1.2,80,80,.9);G.glow(1,429,300+t*1.2,190,150,.6);
 const c=F.ss(t,7,8.6)*166;if(c>0&&n)for(let k=0;k<2;k++){const y=k?421-c:92+c-166;for(let q=0;q<2;q++){x.save();x.translate(415,y);x.scale(q?-1:1,1);x.drawImage(n,94,k?688:682,146,142,-1,0,172,166);x.restore()}x.fillStyle='#1a0e08';x.fillRect(244,k?y-4:y+162,342,8);x.fillStyle='#b8683a';x.fillRect(244,k?y-2:y+164,342,3)}};
const O1={win:dawn,tone:'#c49a78',ta:.4,key:[1,.9],red:0,m:'max',l:'l0',scr:(a,b,w,H,t)=>E.depth(a,b,w,H,t,'0 m','#ffb648')};
A.go=t=>{const c=F.ss(t,7,8.6);O1.key[1]=.95*(1-c);O1.ta=.4+.3*c;O1.sh=2.4*F.ss(t,8.8,10);E.cabin(t,O1);G.fill('#000',1-F.ss(t,0,.6))};
// ---- 2. a homokozó a napos kertben; aztán a képzelet: fénylő barlang és tutaj ----
// gyerek: pislog, és csak akkor mozog a szája, amikor beszél. A po, n1, n2 rajzán a száj nyitva van, a d0, d1 képén csukva; az s folt mindig a másik állapot.
const kid=(n,X,Y,z,fl,t,sd,who,ro)=>{const x=G.x,a=E.at(n),op=n!=='d0'&&n!=='d1',q=(t+sd*1.37)/3.3,k=Math.floor(q),f=(q-k)*3.3-1.9*h(k+sd*13),m=E.say===who&&h(Math.floor(t*8.5)+sd)>.42;x.save();x.translate(X+a[3]*z/2,Y+a[4]*z);if(ro)x.rotate(ro);x.translate(-a[3]*z/2,-a[4]*z);E.sp(n,0,0,z,fl);if(f>0&&f<.13)E.pt(n+'b',n,0,0,z,fl);if(op!==m)E.pt(n+'s',n,0,0,z,fl);x.restore()};
A.pit=t=>{const x=G.x;E.cam('pit',t);E.bg('pg');
 // a lombon átsütő nap
 G.glow(0,8,100,260,260,.5+.12*F.n1(t*1.3));G.glow(1,60,150,520,420,.28+.08*F.n1(t*.9+4));
 // Max ás: lenyomja a lapátot, megemeli, oldalra szórja a homokot
 const c=(t%2.8)/2.8,up=c>.36&&c<.74,ro=c<.36?.05*Math.sin(c/.36*Math.PI):up?-.05*F.ss(c,.36,.46)+.09*F.ss(c,.64,.74):.04*(1-F.ss(c,.74,.86)),dn=c<.36?3*Math.sin(c/.36*Math.PI):0;
 E.sh(376,960,80,.5);E.sh(570,966,58,.5);kid(up?'d1':'d0',314,721+dn,1,0,t,3,1,ro);
 if(c>.66&&c<.98)for(let k=0;k<26;k++){const u=(c-.66)/.32,q=k*1.7,v=.6+h(q+2);x.fillStyle=['#e8bd72','#fbe6ac','#c98f48'][k%3];G.al(1-u*u);x.fillRect(472+u*(18+66*h(q)),853-50*Math.sin(u*2.4)*v+112*u*u,3+2*h(k),3+2*h(k))}x.globalAlpha=1;
 const lk=E.say===2||(t%7)>4.6;kid(lk?'n1':'n0',515,706+Math.sin(t*1.5)*.8,1,0,t,5,2,.008*Math.sin(t*1.1));
 G.dust(34,0,300,832,760,t+4,2.2,.55,9,'#ffeeb0');G.glow(0,8,100,900,700,.1);G.fill('#fff6da',1-F.ss(t,0,.8))};
A.cave=t=>{const x=G.x;E.cam('cave',t);E.bg('cv');E.wave('cv',664,1248,6,2.6,t);
 // világító gombák, kristályok lüktetése, fény a vízen
 for(let k=0;k<GL.length;k++){const g=GL[k];G.glow(g[3],g[0],g[1],g[2],g[2],.3+.16*Math.sin(t*1.2+k*1.7))}
 for(let k=0;k<44;k++){const v=(h(k)+t*.045)%1,Y=690+v*v*540,L=(8+40*h(k+1))*(.3+v),X=416+(h(k+2)-.5)*900*(.25+v);x.fillStyle=k%3?'#8ff4f0':'#ffffff';G.al(.5*Math.sin(v*Math.PI)*(.5+.5*Math.sin(t*3+k)));x.fillRect(X-L/2,Y,L,2)}x.globalAlpha=1;
 // tutaj: ring, a vízvonalát a folyó fedi
 const bo=Math.sin(t*1.5)*4,ro=.022*Math.sin(t*1.2);for(let k=0;k<4;k++){x.fillStyle='rgba(2,20,30,.2)';x.beginPath();x.ellipse(416,1012,206-k*12,34-k*6,0,0,PI2);x.fill()}
 x.save();x.translate(416,960+bo);x.rotate(ro);E.sp('ra',-180,-56);E.sh(-62,-8,50,.5);E.sh(74,-2,54,.5);kid('n1',-128,-262,1,1,t,5,2,-ro*.6);kid('po',18,-272,1,0,t,3,1,.03*Math.sin(t*1.5)-ro*.6);x.restore();
 const i=G.I.cv;if(i)for(let y=1008;y<1036;y+=4){G.al(Math.min(.3+(y-1008)*.03,(1038-y)*.06));x.drawImage(i,200,y,440,4,200+3*Math.sin(y*.3+t*3),y,440,4)}x.globalAlpha=1;
 for(let k=0;k<20;k++){const u=(t*.6+h(k))%1;G.al(.8*(1-u));x.fillStyle='#d8fff8';x.fillRect(226+380*h(k+3)-u*26,1012+14*h(k+5)-9*Math.sin(u*3.14),4,2)}x.globalAlpha=1;
 G.glow(3,416,930,330,210,.2);G.dust(46,0,200,832,900,t+3,2.6,.9,5,'#a8f8f0');G.fill('#fff2c0',1-F.ss(t,0,.8))};
const GL=[[96,380,150,5],[165,500,90,5],[26,490,80,5],[768,300,90,5],[790,430,80,5],[740,690,130,5],[60,800,110,5],[145,150,100,3],[690,70,90,3],[430,480,240,3]];// fénylő gombák és kristályok a festményen: x, y, sugár, fényfajta
// ---- 3. a hangár: Max és Lina a kész gépnél, elöl a névtelen alak ----
A.hang=t=>{const x=G.x,wd=E.wide(),X=F.lerp(424,40,wd);E.cam('hang',t);x.fillStyle='#050404';x.fillRect(-900,-900,2600,2300);G.im('p5c',0,0);E.sp('lst',584,369,.64);E.face('lst','lst',584,369,.64,0,t,4,9);E.tint('#7a6450',.8);E.cam('hang',t);
 G.glow(1,640,330,190,220,.34);G.glow(1,610,437,24,24,.35+.15*Math.sin(t*5));for(let k=0;k<4;k++)G.spark(5,250+k*7,90,t+k*.3,80,320,.3,2.8,2,k*9+3);G.glow(0,262,90,60,60,.5+.4*F.n1(t*21));
 E.sp('fig',X,F.lerp(322,262,wd)+Math.sin(t*1.1)*1.5,F.lerp(.66,.8,wd));G.dust(24,300,60,720,480,t+3,1.8,.5,4);G.fill('#000',1-F.ss(t,0,.6))};
})(window);
