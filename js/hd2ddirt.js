/* Drill Up – v6.05 Dioráma depó: kosz, kopás, élet. A telep ne legyen „steril makett”: olajfoltok, repedések, keréknyomok,
   tócsák, sár a halom és a vágány körül, gaz a repedésekben és a kerítés tövében; korom a falak tövén, rozsdacsíkok az
   ablakok és a konténerek alatt, foltozott, mohás tető; hordók, gumik, raklapok, ócskavas-kupac, pad, zászló.
   Élet: madarak köröznek, targonca viszi az öntecseket az öntödétől a raklapokhoz, kutya szaladgál, füstöl az iroda kéménye, lobog a zászló.
   A mozdulatlan részek a gyorsítótárazott rétegbe kerülnek (egyszer rajzolódnak); a mozgók képkockánként, foglalás nélkül.
   A vetítést és a rajzeszközöket a js/hd2ddepot.js adja (K: PJ, box, quad, mv, ln, cylV, puff). Csak hd2d módban fut. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('hd2ddirt');
const hs=i=>{const v=Math.sin(i*127.1+311.7)*43758.5453;return v-Math.floor(v)};
// izometrikus ellipszis a talajon (r méter)
function oval(c,K,x,y,r,k){K.PJ.p(x,y,0);const rx=Math.max(1,r*K.PJ.s*1.414),ry=Math.max(1,rx*.5*(k||1));c.beginPath();c.ellipse(K.PJ.X,K.PJ.Y,rx,ry,0,0,6.2832);c.fill()}
function dot(c,K,x,y,z,w,h){K.PJ.p(x,y,z);c.fillRect(K.PJ.X,K.PJ.Y,Math.max(1,w),Math.max(1,h))}
// a targonca egy doboza a saját tengelyén: l0..l1 előre (az orr felé), fél szélesség hw; h: az orr iránya (0 +x, 1 +y, 2 −x, 3 −y)
function fbox(c,K,x,y,h,l0,l1,hw,z,dz,C){const a=h<2?l0:-l1,d=l1-l0;if(h&1)K.box(c,x-hw,y+a,z,2*hw,d,dz,C);else K.box(c,x+a,y-hw,z,d,2*hw,dz,C)}
const FORK_Y=['#e0a020','#a87614','#f4c040'],FORK_K=['#33363c','#202226','#4a4e56'];
function forkPart(c,K,t,D,k,x,y,h,ld){const s=K.PJ.s;
 if(k===0){fbox(c,K,x,y,h,-.85,-.35,.5,.25,.85,FORK_K)}// ellensúly
 else if(k===1){c.fillStyle='#14151a';for(let i=0;i<2;i++){const l=(i?.3:-.5)*(h<2?1:-1);if(h&1)dot(c,K,x+.5,y+l,.25,s*.5,s*.5);else dot(c,K,x+l,y+.5,.25,s*.5,s*.5)}fbox(c,K,x,y,h,-.35,.5,.5,.25,.6,FORK_Y)}// váz és kerekek
 else if(k===2){fbox(c,K,x,y,h,-.3,-.05,.3,.85,.55,FORK_K);fbox(c,K,x,y,h,-.6,.45,.46,1.85,.1,FORK_Y);if(ld>=0){c.strokeStyle=FORK_K[2];c.lineWidth=Math.max(1,s*.1);c.beginPath();for(let i=0;i<2;i++){const l=(i?.42:-.55)*(h<2?1:-1),w=.42,X=h&1?x+w:x+l,Y=h&1?y+l:y+w;K.mv(c,X,Y,.85);K.ln(c,X,Y,1.85)}c.stroke()}}// ülés, védőtető
 else if(k===3)fbox(c,K,x,y,h,.52,.64,.4,.15,1.75,FORK_K);// emelőoszlop
 else{fbox(c,K,x,y,h,.64,1.7,.32,ld?.3:.12,.08,FORK_K);if(ld){fbox(c,K,x,y,h,.72,1.72,.5,.38,.16,t.WOOD);fbox(c,K,x,y,h,.82,1.62,.4,.54,.4,D.FORK_LOAD)}}}// villa és raklap az öntecsekkel
const HX={err:'',
 // ---- talaj: foltok, sár, repedések, nyomok, tócsák, kavics, gaz ----
 ground(c,t,K){const s=K.PJ.s;
  // olajfoltok a betonon (a gép placca és a szalag körül sűrűbben)
  c.fillStyle=t.OIL;for(let i=0;i<t.STAINS;i++){const a=hs(i*3.3+1),b=hs(i*7.1+2),x=i%3?2.5+a*41:8+a*14,y=i%3?10.5+b*31:30+b*10;c.globalAlpha=.35+hs(i*9.7)*.5;oval(c,K,x,y,.25+hs(i*5.9)*.9,.8+hs(i)*.5)}
  c.globalAlpha=1;
  // sár: a halom, a szalag feje, a vágány és a placc széle körül
  for(let i=0;i<34;i++){const a=hs(i*4.3+7),b=hs(i*6.1+3);let x,y;if(i<12){x=t.PILE[0]-3+a*6;y=t.PILE[1]-3+b*6.5}else if(i<22){x=43.5+a*2.5;y=4+b*40}else{x=3+a*19;y=29+b*13}
   c.fillStyle=t.MUD[i%3];c.globalAlpha=.55+hs(i*8.8)*.35;oval(c,K,x,y,.35+hs(i*2.9)*1.1,.6+hs(i*1.7)*.6)}c.globalAlpha=1;
  // keréknyomok
  c.strokeStyle='rgba(40,32,24,.32)';c.lineWidth=Math.max(1,s*.28);c.setLineDash([s*.9,s*.35]);c.beginPath();for(const r of t.TRACKS){K.mv(c,r[0],r[1],0);K.ln(c,r[2],r[3],0)}c.stroke();c.setLineDash([]);
  // repedések a betonban (cikcakk, elágazva)
  c.strokeStyle='rgba(24,20,16,.55)';c.lineWidth=1;c.beginPath();for(let i=0;i<t.CRACKS;i++){let x=3+hs(i*2.7+5)*40,y=11+hs(i*3.9+8)*30;K.mv(c,x,y,.01);const n=3+(hs(i*1.3)*4|0);
   for(let j=0;j<n;j++){x+=(hs(i*11+j)-.3)*1.6;y+=(hs(i*13+j*3)-.5)*1.4;K.ln(c,x,y,.01)}}c.stroke();
  // tócsák: sötét víz, az ég tükre a szélén
  for(const p of t.PUDDLES){c.fillStyle=t.MUD[2];c.globalAlpha=.35;oval(c,K,p[0],p[1],p[2]*1.1,.85);c.fillStyle=t.PUDDLE[0];c.globalAlpha=.6;oval(c,K,p[0],p[1],p[2],.8);
   c.fillStyle=t.PUDDLE[1];c.globalAlpha=.55;K.PJ.p(p[0]-p[2]*.3,p[1]-p[2]*.2,0);c.fillRect(K.PJ.X-s*p[2]*.6,K.PJ.Y-1,s*p[2]*.9,Math.max(1,s*.12));c.globalAlpha=1}
  // kavics a földúton és a vágány mentén
  for(let i=0;i<t.GRAVEL;i++){const x=44+hs(i*5.3)*(t.PW-46),y=hs(i*7.9)*t.PH;c.fillStyle=i%3?'#8a8070':'#5e564a';dot(c,K,x,y,0,s*.22,s*.15)}
  // gaz: a kerítés tövében, a beton szélein, a repedésekben
  for(let i=0;i<t.WEEDS;i++){const a=hs(i*2.1+9),b=hs(i*4.7+4),m=i%5;let x,y;if(m===0){x=.6+a*.8;y=1+b*(t.PH-2)}else if(m===1){x=1+a*(t.PW-12);y=.6+b*.8}else if(m===2){x=2+a*.9;y=10+b*32}else if(m===3){x=2+a*42;y=41.2+b*.9}else{x=3+a*40;y=11+b*30}
   K.PJ.p(x,y,0);const h=Math.max(2,s*(.4+hs(i*6.6)*.7)),w=Math.max(1,s*.14);c.fillStyle=t.WEED[i%3];c.fillRect(K.PJ.X,K.PJ.Y-h,w,h);c.fillRect(K.PJ.X-w*1.6,K.PJ.Y-h*.7,w,h*.7);c.fillRect(K.PJ.X+w*1.6,K.PJ.Y-h*.6,w,h*.6)}},
 // ---- épületek kopása: korom a falak tövén, rozsdacsíkok, foltozott és mohás tető ----
 wall(c,t,K,x,y,dx,dy,h){const q=K.quad;c.globalAlpha=.9;
  q(c,t.SOOT,x,y+dy,0,x+dx,y+dy,0,x+dx,y+dy,.9,x,y+dy,.5);q(c,t.SOOT,x+dx,y,0,x+dx,y+dy,0,x+dx,y+dy,.7,x+dx,y,1);
  for(let i=0;i<t.STREAKS;i++){const u=hs(i*3.1+x)*dx,l=1+hs(i*5.3+y)*h*.6,w=.12+hs(i*7.7)*.2;q(c,i%3?t.RUST:t.SOOT,x+u,y+dy,h,x+u+w,y+dy,h,x+u+w*.6,y+dy,h-l,x+u,y+dy,h-l*.9)}
  for(let i=0;i<5;i++){const v=hs(i*4.4+dx)*dy,l=1+hs(i*6.2)*h*.5;q(c,t.RUST,x+dx,y+v,h,x+dx,y+v+.18,h,x+dx,y+v+.12,h-l,x+dx,y+v,h-l)}c.globalAlpha=1},
 // a tető elülső síkja: (u: 0..1 hossz, v: 0..1 a gerinctől az ereszig) -> pontok, foltok és moha
 roof(c,t,K,x,y,z,dx,dy,r){const ym=y+dy/2,o=.5;
  for(let i=0;i<7;i++){const u=hs(i*2.3+x),v=.15+hs(i*3.7+y)*.6,w=.08+hs(i*5.1)*.12,h=.12+hs(i*6.3)*.2;const X0=x-o+u*(dx+2*o),X1=X0+w*dx,Y0=ym+v*(dy/2+o),Y1=Y0+h*(dy/2+o),Z0=z+r-v*r,Z1=z+r-(v+h)*r;
   K.quad(c,t.ROOFP[i%3],X0,Y0,Z0,X1,Y0,Z0,X1,Y1,Z1,X0,Y1,Z1)}
  c.fillStyle=t.MOSS;for(let i=0;i<40;i++){const u=hs(i*1.9+dx),v=Math.pow(hs(i*2.9+dy),.5);K.PJ.p(x-o+u*(dx+2*o),ym+v*(dy/2+o),z+r-v*r);c.fillRect(K.PJ.X,K.PJ.Y,Math.max(1,K.PJ.s*(.3+hs(i)*.5)),Math.max(1,K.PJ.s*.25))}},
 // konténer: rozsdacsíkok a bal oldalon, kifakult folt, horpadás
 cont(c,t,K,X,Y,Z,L,Wd,H,i){c.globalAlpha=.85;for(let k=0;k<3;k++){const u=hs(i*7+k*3.3)*L,l=.4+hs(i*5+k)*H*.7;K.quad(c,t.RUST,X+u,Y+Wd,Z+H,X+u+.16,Y+Wd,Z+H,X+u+.1,Y+Wd,Z+H-l,X+u,Y+Wd,Z+H-l)}
  c.globalAlpha=.18;const u=hs(i*3.9)*L*.6;K.quad(c,'#ffffff',X+u,Y+Wd,Z+.3,X+u+L*.3,Y+Wd,Z+.3,X+u+L*.3,Y+Wd,Z+H*.7,X+u,Y+Wd,Z+H*.7);
  c.globalAlpha=.4;K.quad(c,'#000000',X+L*.7,Y+Wd,Z+H*.3,X+L*.8,Y+Wd,Z+H*.35,X+L*.78,Y+Wd,Z+H*.55,X+L*.68,Y+Wd,Z+H*.5);c.globalAlpha=1},
 // ---- kellékek ----
 props(c,t,K){const s=K.PJ.s;
  for(const b of t.BARRELS){const C=t.DRUM[b[2]];K.cylV(c,b[0],b[1],0,.38,1.1,C);c.strokeStyle='rgba(0,0,0,.35)';c.lineWidth=1;K.PJ.p(b[0],b[1],.4);c.beginPath();c.moveTo(K.PJ.X-s*.54,K.PJ.Y);c.lineTo(K.PJ.X+s*.54,K.PJ.Y);c.stroke();c.fillStyle=t.RUST;dot(c,K,b[0]+.1,b[1]+.3,.9,s*.25,s*.5)}
  for(const r of t.TIRES)for(let k=0;k<3;k++){K.cylV(c,r[0],r[1],k*.32,.55,.3,['#1e1e20','#141416','#2c2c30']);c.fillStyle='#0a0a0b';K.PJ.p(r[0],r[1],k*.32+.3);c.beginPath();c.ellipse(K.PJ.X,K.PJ.Y,s*.35,s*.18,0,0,6.2832);c.fill()}
  // raklapok, rajtuk az öntöde öntecsei (p[3] sor)
  for(const p of t.PALLETS){K.box(c,p[0],p[1],p[2]||0,1.2,1,.18,t.WOOD);if(W.LIFEDATA)for(let k=0;k<(p[3]|0);k++)for(let i=0;i<2;i++)K.box(c,p[0]+.1,p[1]+.08+i*.45,.18+k*.3,1,.38,.28,W.LIFEDATA.FORK_LOAD)}
  // ócskavas: rozsdás kupac, kilógó rudak és egy kerék
  {const x=t.SCRAP[0],y=t.SCRAP[1];c.fillStyle='#5a3a22';oval(c,K,x,y,1.4,1);for(let i=0;i<26;i++){const a=hs(i*2.2)*6.28,r=hs(i*3.3)*1.2;c.fillStyle=i%3?'#7a4a2a':i%2?'#4a4e56':'#9a5a30';dot(c,K,x+Math.cos(a)*r,y+Math.sin(a)*r,(1.2-r)*.7,s*.4,s*.3)}
   c.strokeStyle='#6a6e76';c.lineWidth=Math.max(1,s*.1);c.beginPath();K.mv(c,x-.4,y,.6);K.ln(c,x+.6,y-.8,1.8);K.mv(c,x+.2,y+.3,.5);K.ln(c,x-.9,y+.7,1.3);c.stroke()}
  // pad
  {const b=t.BENCH;K.box(c,b[0],b[1],.45,1.8,.5,.12,t.WOOD);K.box(c,b[0],b[1]+.45,.45,1.8,.08,.6,t.WOOD);K.box(c,b[0]+.1,b[1]+.1,0,.12,.3,.45,t.IRON);K.box(c,b[0]+1.6,b[1]+.1,0,.12,.3,.45,t.IRON);}
  // zászlórúd (a zászló maga mozog)
  {const f=t.FLAG;c.strokeStyle='#c8ccd2';c.lineWidth=Math.max(1,s*.12);c.beginPath();K.mv(c,f[0],f[1],0);K.ln(c,f[0],f[1],f[2]);c.stroke();c.fillStyle='#e0b030';dot(c,K,f[0]-.1,f[1],f[2]+.15,s*.3,s*.3)}},
 // ---- mozgó élet ----
 dyn(c,t,K,tt){const s=K.PJ.s,q=Math.max(1,s*.28);
  // zászló: három csík, hullámzó szél
  {const f=t.FLAG;for(let k=0;k<3;k++)for(let j=0;j<6;j++){const u=j/6,wv=Math.sin(tt*5-j*.9)*.25*u;K.PJ.p(f[0]+u*2.2,f[1]-u*.6,f[2]-.2-k*.42+wv);c.fillStyle=t.FLAGC[k];c.fillRect(K.PJ.X,K.PJ.Y,Math.max(1,s*.42),Math.max(1,s*.44))}}
  // targonca: az öntecseket viszi az öntöde halmától a raklapokhoz (LIFE.fork); a részek hátulról előre, az orr iránya szerint
  {const L=W.LIFE,D=W.LIFEDATA;if(L&&D){L.fork(tt);for(let k=0;k<5;k++)forkPart(c,K,t,D,L.fh<2?k:4-k,L.fx,L.fy,L.fh,L.fl)}
  // kutya: ide-oda szalad, arra néz, amerre megy, csóválja a farkát
  if(D){const G=D.DOG,ph=(tt*D.DOG_SP)%1,u=(Math.sin(ph*6.2832)+1)/2,x=G[0]+(G[2]-G[0])*u,y=G[1]+(G[3]-G[1])*u,f=Math.cos(ph*6.2832)*(G[2]-G[0]-G[3]+G[1])>=0?1:-1;K.PJ.p(x,y,0);const X=K.PJ.X,Y=K.PJ.Y,st=Math.sin(tt*14)>0?1:0;
   c.fillStyle='rgba(0,0,0,.3)';c.fillRect(X-q*1.4,Y-q*.2,q*2.8,q*.4);c.fillStyle='#8a5a2a';c.fillRect(X-q*1.2,Y-q*1.8,q*2.4,q*.9);c.fillRect(X+q*1.35*f-q*.45,Y-q*2.5,q*.9,q*.9);
   c.fillStyle='#5a3a1a';c.fillRect(X-q*1.1,Y-q*.9,q*.4,q*(.9-st*.3));c.fillRect(X+q*.7,Y-q*.9,q*.4,q*(.9-(1-st)*.3));c.fillRect(X-q*1.35*f-q*.25,Y-q*(2+Math.sin(tt*16)*.4),q*.5,q*.35)}}
  // az iroda kéménye füstöl
  {const o=t.OF,ph=(tt*.18)%1;for(let k=0;k<4;k++)K.puff(c,t,o[0]+6.45,o[1]+2.45,o[4]+2.6+3.4,ph,k,4);c.globalAlpha=1}
  // madarak: köröznek a telep fölött, csapkodó szárny
  c.fillStyle='#1c1a18';for(let i=0;i<t.BIRDS;i++){const a=tt*.12+i*2.1,r=t.BIRD_R*(.7+i*.15),x=t.FOCUS[0]+Math.cos(a)*r,y=t.FOCUS[1]+Math.sin(a)*r*.7;K.PJ.p(x,y,t.BIRD_Z+i*1.3);const X=K.PJ.X,Y=K.PJ.Y,fl=Math.sin(tt*9+i*2)>0?-1:1,w=Math.max(1,s*.25);
   c.fillRect(X-w,Y,w*2,w);c.fillRect(X-w*3,Y+fl*w,w*2,w);c.fillRect(X+w,Y+fl*w,w*2,w)}}
};
W.HDIRT=HX;
})(typeof window!=='undefined'?window:globalThis);
