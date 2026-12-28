/* DrillBear™ – a zárófilm hangárja (v8.00): téglafal, térképek, tervek, oklevél, szerszámok, sár, kisebb munkagépek és a játék sáros gépe.
   Előre, részletekben készül el (HALL.step), a jelenet (render/film/act_read.js) csak kirakja: egy nagy kép az egész csarnokról és egy finom a közeli részről.
   Egység: a gép képének képpontja (74,4 / m), az origó a gép képének bal felső sarka. Számok: data/filmhall.js. */
(function(W){
'use strict';
const F=W.FTL,G=W.FSTG,D=W.FILM,N=D.FIN,H=W.HALLD,h=F.h,PI2=Math.PI*2,U=H.U,fy=H.WALL,FY=H.TRACK,B0=H.B,K='#0b0706';
// vászon a kért területhez, a csarnok egységeiben
const lay=(z,k)=>{const c=document.createElement('canvas');c.width=Math.round(z[2]*k);c.height=Math.round(z[3]*k);const q=c.getContext('2d');q.scale(k,k);q.translate(-z[0],-z[1]);return q},free=c=>{c.width=c.height=0};
// a filmlapok egy darabja adott helyre és méretben
const pic=(q,n,x,y,w,v)=>{const a=D.AT[n]||N.AT[n],i=G.I[a[0]];if(i)q.drawImage(i,a[1],a[2],a[3],a[4],x,y,w,v)};
// ---- egyszerű testek ----
const T=q=>{const o={q,box(x,y,w,H,c,e){q.fillStyle=K;q.fillRect(x-1.2,y-1.2,w+2.4,H+2.4);q.fillStyle=c;q.fillRect(x,y,w,H);q.fillStyle='rgba(255,215,160,.2)';q.fillRect(x,y,w,e||1.6);q.fillStyle='rgba(0,0,0,.3)';q.fillRect(x,y+H*.72,w,H*.28)},
 poly(L,c,s,w){q.beginPath();for(let i=0;i<L.length;i+=2)q.lineTo(L[i],L[i+1]);q.closePath();if(c){q.fillStyle=c;q.fill()}if(s!==0){q.strokeStyle=s||K;q.lineWidth=w||1.4;q.stroke()}},
 ln(L,c,w){q.strokeStyle=c;q.lineWidth=w;q.lineCap='round';q.lineJoin='round';q.beginPath();for(let i=0;i<L.length;i+=2)q.lineTo(L[i],L[i+1]);q.stroke()},
 disc(x,y,r,c,s){q.beginPath();q.arc(x,y,r,0,7);q.fillStyle=c;q.fill();if(s!==0){q.strokeStyle=s||K;q.lineWidth=1.4;q.stroke()}},
 gear(x,y,r,n,c){q.beginPath();for(let i=0;i<n*4;i++){const a=i/(n*4)*PI2,R=(i&2)?r:r*.8;q.lineTo(x+Math.cos(a)*R,y+Math.sin(a)*R)}q.closePath();q.fillStyle=c;q.fill();q.strokeStyle=K;q.lineWidth=1.4;q.stroke();o.disc(x,y,r*.34,'#120c0a')},
 crate(x,y,w,H){o.box(x,y,w,H,'#6b4626');q.strokeStyle='#2a170b';q.lineWidth=1.2;for(let k=1;k<5;k++){q.beginPath();q.moveTo(x+w*k/5,y);q.lineTo(x+w*k/5,y+H);q.stroke()}o.poly([x,y,x+w,y,x+w,y+5,x,y+5],'#8a5d34');o.poly([x,y+H-5,x+w,y+H-5,x+w,y+H,x,y+H],'#7b522d');o.poly([x+1,y+H-6,x+w-7,y+5,x+w-1,y+5,x+7,y+H-6],'#835831')},
 wrench(x,y,L,a,c){q.save();q.translate(x,y);q.rotate(a);for(let p=0;p<2;p++){const e=p?0:1.3;q.fillStyle=p?c:K;q.fillRect(-1.8-e,-L/2,3.6+2*e,L);for(const s of[-1,1]){q.beginPath();q.arc(0,s*L/2,5+e,0,7);q.fill()}}q.fillStyle='#17100d';for(const s of[-1,1])q.fillRect(-1.9,s*L/2+(s>0?0:-6),3.8,6);q.restore()},
 hammer(x,y,L,a){q.save();q.translate(x,y);q.rotate(a);o.box(-1.6,-L/2,3.2,L,'#8a5a30');o.box(-8,-L/2-4,16,7,'#80868b');q.restore()}};return o};
// ---- kisebb munkagépek sötét, térbeli tömege: fényes felső él, árnyékos test ----
const rim=(q,f,x,y,s,fl)=>{for(let p=0;p<3;p++){q.save();q.translate(x+(p===0?2.4*s:0),y-(p===1?1.6:0));q.scale(fl?-s:s,s);q.fillStyle=q.strokeStyle=['#050303','#e09a58','#46301f'][p];f(q,p);q.restore()}};
const exc=(q,p)=>{const P=L=>{q.beginPath();for(let i=0;i<L.length;i+=2)q.lineTo(L[i],L[i+1]);q.closePath();q.fill()};q.beginPath();q.roundRect(0,-22,104,22,11);q.fill();P([14,-28,92,-28,92,-22,14,-22]);P([4,-60,40,-64,96,-60,100,-30,2,-30]);P([54,-64,58,-104,88,-104,96,-62]);P([92,-52,138,-128,150,-126,146,-112,106,-42]);P([138,-128,150,-128,198,-66,190,-60]);P([184,-70,206,-66,214,-42,196,-28,180,-38,190,-52]);if(p===2){q.fillStyle='#3a4a50';P([62,-98,84,-98,90,-68,60,-68]);q.fillStyle='#3a2519';P([8,-56,48,-58,48,-34,8,-34]);q.fillStyle='#0c0807';for(let k=0;k<6;k++){q.beginPath();q.arc(13+k*15.6,-11,6,0,7);q.fill()}q.strokeStyle='#a06a3a';q.lineWidth=2.6;q.beginPath();q.moveTo(108,-62);q.lineTo(134,-104);q.stroke()}};
const loader=(q,p)=>{const P=L=>{q.beginPath();for(let i=0;i<L.length;i+=2)q.lineTo(L[i],L[i+1]);q.closePath();q.fill()};for(const x of[28,98]){q.beginPath();q.arc(x,-22,22,0,7);q.fill()}P([4,-62,56,-64,60,-30,2,-30]);P([54,-94,90,-94,96,-30,52,-30]);P([84,-52,140,-34,150,-14,142,-8,128,-28,84,-40]);P([134,-40,166,-8,166,0,136,0,142,-14]);if(p===2){q.fillStyle='#34454b';P([60,-88,84,-88,88,-62,60,-62]);for(const x of[28,98]){q.fillStyle='#0c0807';q.beginPath();q.arc(x,-22,19,0,7);q.fill();q.fillStyle='#4a2e1c';q.beginPath();q.arc(x,-22,9,0,7);q.fill()}}};
const rigm=(q,p)=>{const P=L=>{q.beginPath();for(let i=0;i<L.length;i+=2)q.lineTo(L[i],L[i+1]);q.closePath();q.fill()};q.beginPath();q.roundRect(0,-18,86,18,9);q.fill();P([4,-50,60,-50,60,-18,4,-18]);P([62,-190,76,-190,76,-10,62,-10]);P([56,-196,82,-196,82,-186,56,-186]);P([40,-50,62,-120,66,-116,48,-50]);P([66,-10,72,-10,69,8]);if(p===2){q.strokeStyle='#5a3a24';q.lineWidth=1.6;for(let k=0;k<11;k++){q.beginPath();q.moveTo(63,-20-k*15);q.lineTo(75,-35-k*15);q.stroke()}q.fillStyle='#0c0807';for(let k=0;k<5;k++){q.beginPath();q.arc(11+k*16,-9,5,0,7);q.fill()}}};
const poster=(q,o,x,y,w,H,a,f)=>{q.save();q.translate(x+w/2,y+H/2);q.rotate(a);q.fillStyle='rgba(0,0,0,.5)';q.fillRect(-w/2+2.4,-H/2+3,w,H);q.save();q.beginPath();q.rect(-w/2,-H/2,w,H);q.clip();q.translate(-w/2,-H/2);f(w,H);q.restore();q.fillStyle='rgba(60,34,14,.16)';q.fillRect(-w/2,-H/2,w,H);q.fillStyle='rgba(255,240,210,.14)';q.beginPath();q.moveTo(-w/2,-H/2);q.lineTo(w*.1,-H/2);q.lineTo(-w/2,H*.3);q.fill();for(const s of[-1,1])o.disc(s*(w/2-3),-H/2+3,1.5,'#d8b060');q.restore()};
const world=(q,w,H)=>{q.fillStyle='#c9b184';q.fillRect(0,0,w,H);q.fillStyle='#7f9a94';q.fillRect(4,4,w-8,H-8);q.strokeStyle='rgba(40,30,20,.35)';q.lineWidth=.5;for(let k=1;k<8;k++){q.beginPath();q.moveTo(4+k*(w-8)/8,4);q.lineTo(4+k*(w-8)/8,H-4);q.stroke()}for(let k=1;k<5;k++){q.beginPath();q.moveTo(4,4+k*(H-8)/5);q.lineTo(w-4,4+k*(H-8)/5);q.stroke()}
 const P=L=>{q.beginPath();for(let i=0;i<L.length;i+=2)q.lineTo(L[i]*w,L[i+1]*H);q.closePath();q.fillStyle='#b98d4e';q.fill();q.strokeStyle='#5a3b1c';q.lineWidth=.8;q.stroke()};P([.06,.24,.16,.14,.3,.16,.34,.28,.27,.36,.23,.46,.18,.44,.12,.36]);P([.24,.5,.32,.52,.37,.62,.31,.78,.28,.9,.26,.74]);P([.46,.24,.5,.14,.58,.16,.56,.3,.48,.34]);P([.46,.4,.56,.38,.61,.5,.57,.66,.53,.78,.5,.62,.44,.5]);P([.57,.16,.74,.1,.92,.18,.88,.34,.8,.42,.76,.54,.7,.44,.62,.42,.57,.3]);P([.8,.66,.9,.64,.92,.76,.82,.8]);P([.37,.1,.43,.08,.42,.2,.38,.2]);
 q.strokeStyle='#b3261a';q.lineWidth=1.3;q.setLineDash([3,2]);q.beginPath();q.moveTo(w*.53,H*.27);q.quadraticCurveTo(w*.72,H*.62,w*.92,H*.86);q.stroke();q.setLineDash([]);q.fillStyle='#b3261a';for(const[a,b]of[[.53,.27],[.92,.86]]){q.beginPath();q.arc(a*w,b*H,2.4,0,7);q.fill()}};
const earth=(q,w,H)=>{q.fillStyle='#d8c598';q.fillRect(0,0,w,H);const c=[w/2,H*.46],r=w*.4;for(const[a,k]of[[1,'#5d4028'],[.94,'#a8522a'],[.72,'#c96a2a'],[.54,'#e09a34'],[.3,'#f6d873']]){q.beginPath();q.arc(c[0],c[1],r*a,0,7);q.fillStyle=k;q.fill()}q.strokeStyle='#2a170b';q.lineWidth=1.2;q.beginPath();q.arc(c[0],c[1],r,0,7);q.stroke();q.strokeStyle='#fff3cf';q.lineWidth=1.4;q.beginPath();q.moveTo(c[0],c[1]-r);q.lineTo(c[0],c[1]+r);q.stroke();q.fillStyle='#5a4326';for(let k=0;k<4;k++)q.fillRect(w*.14,H*(.86+.03*k),w*(k%2?.5:.72),1.2);q.fillRect(w*.2,H*.05,w*.6,2)};
const mud=(q,x,y,r,e)=>{for(let j=0;j<2;j++){q.fillStyle=j?'#4b321f':'#1c100a';q.beginPath();for(let k=0;k<11;k++){const a=k/11*PI2,R=r*(.6+.55*h(e+k));q.lineTo(x+Math.cos(a)*R*(j?.94:1.05),y+Math.sin(a)*R*.3-(j?r*.05:0))}q.closePath();q.fill()}q.fillStyle='rgba(190,130,80,.3)';q.beginPath();q.ellipse(x-r*.2,y-r*.11,r*.38,r*.06,0,0,7);q.fill()};
// egy réteg megfestése részletekben (a képkockák közé osztva); z: a kért terület [x, y, szélesség, magasság], RS: képpont / egység
function*bake(z,RS){const q=lay(z,RS),o=T(q),c=q.canvas,L=B0[0],Y0=-B0[1],W0=B0[2]-L,H0=B0[3]+Y0,R=B0[2],B=B0[3];q.fillStyle='#120b08';q.fillRect(L,-Y0,W0,H0);
 // téglafal: piszkos, foltos; alul olajzöld lábazat
 const bw=.27*U,bh=.085*U;for(let r=0;fy-r*bh>-Y0;r++)for(let k=0;L+(k-1)*bw<R;k++){const v=.55+.5*h(r*31+k*7),n=1+.45*F.fb(k*.11+r*.05)+.25*F.fb(k*.4+r*.31),g=r*bh<82;q.fillStyle=g?`rgb(${34*v*n|0},${43*v*n|0},${36*v*n|0})`:`rgb(${84*v*n|0},${43*v*n|0},${28*v*n|0})`;q.fillRect(L+k*bw+(r&1?-bw/2:0),fy-(r+1)*bh,bw-1.1,bh-.9)}
 yield;q.fillStyle='#a8762c';q.fillRect(L,fy-86,W0,2.4);
 for(let k=0;k<80;k++){const x=L+W0*h(k+300),y=fy-420*h(k+310),w=3+10*h(k+320),H=30+120*h(k+330);const g=q.createLinearGradient(0,y,0,y+H);g.addColorStop(0,'rgba(8,4,3,.42)');g.addColorStop(1,'rgba(8,4,3,0)');q.fillStyle=g;q.fillRect(x,y,w,H)}
 // ablaksor, oszlopok, darupálya
 for(let x=-840;x<R;x+=330){o.box(x-3,-170,176,116,'#0b0909');for(let a=0;a<6;a++)for(let b=0;b<4;b++){const v=h(x+a*3+b*17);q.fillStyle=v>.93?'#0c0e10':`rgba(${118+40*v},${100+30*v},${66},${.38+.3*v})`;q.fillRect(x+a*28.6,-167+b*28,26,25)}}
 const col=(x,w)=>{o.box(x-w/2,-Y0,w,Y0+fy,'#332a26');q.fillStyle='#55463c';q.fillRect(x-w/2,-Y0,w*.2,Y0+fy);q.fillStyle='#16100e';q.fillRect(x-w*.1,-Y0,w*.24,Y0+fy);q.fillStyle='#7d6350';for(let y=-Y0+8;y<fy;y+=17){q.fillRect(x-w*.4,y,2,2);q.fillRect(x+w*.33,y,2,2)}for(let k=0;k<7;k++){q.fillStyle=k&1?'#14100d':'#b8862a';q.fillRect(x-w/2,fy-78+k*8,w,8)}};
 for(let x=-855;x<R;x+=330)col(x,20);o.box(L,-232,W0,20,'#3d322c',3);q.fillStyle='#7d6350';for(let x=L;x<R;x+=14)q.fillRect(x,-224,2,2);
 // csövek a falon
 for(const[y,c1,w]of[[22,'#7a4528',6],[34,'#4b4f50',4]]){o.ln([L,y,R,y],K,w+2.6);o.ln([L,y,R,y],c1,w);o.ln([L,y-w*.25,R,y-w*.25],'rgba(255,210,160,.25)',1);for(let x=L+30;x<R;x+=94)o.box(x,y-w*.75,5,w*1.5,'#5a4a3e')}
 // ---- posztereк, térképek, oklevél ----
 poster(q,o,-452,216,176,104,-.012,(w,H)=>world(q,w,H));const bp=(n,x,y,w,a)=>poster(q,o,x,y,w,w*1695/2400,a,(w2,H)=>pic(q,'bp'+n,0,0,w2,H));bp(1,-252,206,126,.014);bp(2,-440,120,108,.02);bp(3,-262,112,112,-.02);bp(4,-136,120,96,.018);
 poster(q,o,-108,220,60,84,.02,(w,H)=>earth(q,w,H));
 // oklevél rézkeretben, saját kis fénnyel
 const ox=-62,oy=356,ow=46,oh=ow*1648/1168;o.box(ox-5,oy-5,ow+10,oh+10,'#8a5426',2.6);o.box(ox-1.6,oy-1.6,ow+3.2,oh+3.2,'#2a160b');pic(q,'ct',ox,oy,ow,oh);for(const a of[-3,ow+3])for(const b of[-3,oh+3])o.disc(ox+a,oy+b,1.4,'#e0b060',0);
 for(let k=0;k<9;k++){const x=-330+h(k+70)*260,y=326+h(k+80)*40;poster(q,o,x,y,13+9*h(k+90),16+8*h(k+95),(h(k+99)-.5)*.24,(w,H)=>{q.fillStyle=['#d9c9a0','#c7b58a','#e3d7b4'][k%3];q.fillRect(0,0,w,H);q.fillStyle='#5a4326';for(let j=0;j<4;j++)q.fillRect(2,3+j*3.4,w-4-5*h(k+j),.9)})}
 yield;
 // ---- munkagépek a háttérben: két mélységben ----
 q.save();q.globalAlpha=.75;rim(q,rigm,-560,fy-2,1.5);rim(q,loader,-890,fy-2,1.2);q.restore();rim(q,exc,-712,fy+10,1.28);rim(q,loader,1040,fy+6,1.25,0);rim(q,rigm,990,fy-1,1.7);
 yield;
 // ---- szerszámfal és munkapad ----
 const PX=-400,PW=170,PY=372;o.box(PX,PY,PW,74,'#4a3422');q.fillStyle='#24170e';for(let a=0;a<20;a++)for(let b=0;b<8;b++)q.fillRect(PX+5+a*8.3,PY+6+b*8.6,1.3,1.3);
 for(let k=0;k<6;k++)o.wrench(PX+13+k*11,PY+34+k*.8,42-k*4,.03*(k-2),['#9aa0a4','#868c90','#a9aeb0'][k%3]);o.hammer(PX+86,PY+36,42,.05);o.hammer(PX+104,PY+38,34,-.06);for(let k=0;k<5;k++){const x=PX+118+k*8;o.box(x-1.8,PY+12,3.6,13,['#b8432c','#d79a2a','#3f7f8a','#b8432c','#5b7f3a'][k]);o.box(x-.7,PY+25,1.4,15+k,'#a9aeb0')}o.poly([PX+118,PY+52,PX+160,PY+48,PX+160,PY+60,PX+118,PY+56],'#a9aeb0');o.box(PX+154,PY+46,11,17,'#8a5a30');
 const BX=-412,BW=196,BY=fy-66;for(const x of[BX+6,BX+BW-14])o.box(x,BY+8,9,66,'#5b3b20');o.box(BX+20,BY+44,BW-42,5,'#5b3b20');for(let k=0;k<6;k++)o.box(BX+24+k*24,BY+24+8*h(k),20,20-8*h(k),['#8a3a22','#4d5b5e','#6b4626','#a8762c','#3f4a3a','#8a3a22'][k]);for(let k=0;k<3;k++){o.box(BX+128,BY+10+k*11,46,10,'#7a3422');q.fillStyle='#d8b060';q.fillRect(BX+146,BY+14+k*11,10,1.8)}o.box(BX,BY,BW,9,'#7b522d',2);
 // a padon: satu, láda, olajozók, fogaskerék, tekercsek, sisak, lámpa
 o.box(BX+10,BY-8,30,8,'#46525a');o.box(BX+14,BY-20,10,13,'#5b6a73');o.box(BX+30,BY-20,9,13,'#5b6a73');o.ln([BX+39,BY-14,BX+52,BY-14],'#a9aeb0',2.4);o.box(BX+58,BY-17,36,17,'#a83a24');o.ln([BX+66,BY-17,BX+70,BY-24,BX+82,BY-24,BX+86,BY-17],'#1a0d08',2);o.box(BX+100,BY-15,8,15,'#a8762c');o.poly([BX+101,BY-15,BX+104,BY-24,BX+107,BY-15],'#a8762c');o.gear(BX+122,BY-10,10,10,'#8b7a66');for(let k=0;k<4;k++)o.ln([BX+136,BY-3-k*3.4,BX+162,BY-4-k*3.2],['#d9c9a0','#4a78b4','#c7b58a','#3a68a4'][k],3);
 pic(q,'hl',BX+166,BY-20,27,20);o.ln([BX+112,BY-1,BX+112,BY-34,BX+98,BY-44],'#2c2320',2.6);o.poly([BX+88,BY-40,BX+97,BY-50,BX+106,BY-44,BX+100,BY-36],'#2f6a58');
 // ládák, abroncsok, fúrófej, gázpalackok
 o.crate(-198,fy-34,52,46);o.crate(-190,fy-74,40,40);o.box(-184,fy-88,24,14,'#4d5b5e');for(let k=0;k<3;k++){q.fillStyle=K;q.beginPath();q.ellipse(-520,fy+18-k*13,38,12,0,0,7);q.fill();q.fillStyle='#211b19';q.beginPath();q.ellipse(-520,fy+15.6-k*13,37,11,0,0,7);q.fill();q.fillStyle='#090605';q.beginPath();q.ellipse(-520,fy+14.6-k*13,18,5,0,0,7);q.fill()}
 for(const[x,c1]of[[-446,'#3f6f86'],[-431,'#a83a24']]){o.box(x,fy-86,13,92,c1);o.disc(x+6.5,fy-86,6.5,c1);o.box(x+4,fy-97,5,7,'#a8762c')}o.ln([-466,fy-40,-420,fy-40],'#8a8f92',2);
 const near=()=>{o.box(-122,fy-60,56,56,'#8f2f1e',2);for(let k=0;k<4;k++){q.strokeStyle='#2a0d07';q.lineWidth=1;q.strokeRect(-119,fy-56+k*12.6,50,11.4);q.fillStyle='#d8b060';q.fillRect(-104,fy-51.500+k*12.6,20,1.8)}for(const x of[-113,-75]){o.disc(x,fy+3,5,'#17110f');o.disc(x,fy+3,1.8,'#8b7a66',0)}o.box(-124,fy-63,60,3.4,'#5b6063');o.wrench(-106,fy-66,20,1.5,'#a9aeb0');o.box(-90,fy-73,7,10,'#a8762c');o.poly([-89,fy-73,-87,fy-80,-84,fy-73],'#a8762c');o.gear(-73,fy-69,6,9,'#8b7a66')};near();
 o.box(-138,fy-150,64,4,'#5b3b20');for(let k=0;k<4;k++)o.ln([-131+k*17,fy-147,-131+k*17,fy-141],'#c9a25a',1.8);
 const coat=(x,y,c1,c2,c3)=>{for(const m of[-1,1])o.poly([x+m*5,y+3,x+m*12,y+8,x+m*17,y+36,x+m*11,y+38,x+m*8,y+18],c2);o.poly([x-6,y+1,x+6,y+1,x+12,y+8,x+10,y+20,x+12,y+44,x-12,y+44,x-10,y+20,x-12,y+8],c1);o.poly([x-6,y+1,x,y+10,x-3,y+13,x-9,y+5],c3);o.poly([x+6,y+1,x,y+10,x+3,y+13,x+9,y+5],c3);o.ln([x,y+11,x,y+43],K,1);for(let k=0;k<3;k++)o.disc(x+2.6,y+17+k*8,.9,'#d8b060',0);for(const m of[-1,1])o.box(x+m*6.4-3,y+29,6,7,c2,.8)};coat(-124,fy-143,'#6b6440','#544e31','#857c50');coat(-90,fy-143,'#465a70','#36475a','#5a7088');
 pic(q,'hl',-124,fy-172,29,22);
 o.box(-14,fy-64,11,34,'#a8261a');o.disc(-8.5,fy-64,5.4,'#a8261a');o.box(-11,fy-73,5,6,'#1a1210');o.ln([-6,fy-70,1,fy-62,-1,fy-44],'#17100d',2);q.fillStyle='#e6d8c2';q.fillRect(-12,fy-53,7,9);
 o.ln([-34,fy-92,-29,fy-6],'#8a5a30',3);o.poly([-35,fy-9,-22,fy-10,-19,fy+6,-39,fy+7],'#b08a48');for(let k=0;k<5;k++)o.ln([-34+k*3,fy-7,-36+k*4,fy+6],'#5e451f',.8);
 poster(q,o,-3,fy-150,34,46,-.03,(w,H)=>{q.fillStyle='#c98f2c';q.fillRect(0,0,w,H);q.fillStyle='#1c120b';q.fillRect(3,3,w-6,H*.6);q.save();q.translate(w/2,H*.33);q.scale(.024,.024);pic(q,'mx',-532,-276,1064,553);q.restore();for(let k=0;k<3;k++)q.fillRect(5,H*(.7+.09*k),w-10-k*5,2)});
 // láncok, horgok
 for(const[x,y]of[[-330,70],[-96,40],[1100,60]]){for(let k=0;k*7<y+212;k++){q.strokeStyle=k&1?'#7c7068':'#574c46';q.lineWidth=1.7;q.beginPath();q.ellipse(x,-212+k*7,k&1?1.4:2.6,4,0,0,7);q.stroke()}o.ln([x,y,x,y+9,x+8,y+15,x+5,y+24,x-5,y+24,x-7,y+17],'#c08a3a',3.4)}
 yield;
 // ---- padló: beton, sár, por ----
 const g=q.createLinearGradient(0,fy,0,B);g.addColorStop(0,'#43352b');g.addColorStop(.25,'#54443a');g.addColorStop(1,'#33281f');
 const f=lay(z,RS),fo=T(f);f.beginPath();f.rect(L,fy-4,W0,B-fy+4);f.clip();f.fillStyle=g;f.fillRect(L,fy-4,W0,B-fy+4);const vx=190,vy=fy-330,VB=B;
 for(let p=0;p<2;p++){f.strokeStyle=p?'rgba(255,210,160,.1)':'rgba(8,5,4,.7)';f.lineWidth=p?1:2.4;f.beginPath();for(let a=-14;a<15;a++){const X=vx+a*150;f.moveTo(X+p*2,fy);f.lineTo(vx+(X-vx)*(VB-vy)/330+p*2,VB)}for(let d=1;d<9;d++){const y=vy+330/(1-d*.092);f.moveTo(L,y+p*2);f.lineTo(R,y+p*2)}f.stroke()}
 for(let i=0;i<15000;i++){const y=fy+(B-fy)*Math.pow(h(i),1.3),p=(y-vy)/330,s=(.6+1.7*h(i+3))*p*.6;f.fillStyle=h(i+7)>.5?'rgba(225,180,130,.1)':'rgba(16,8,4,.22)';f.fillRect(L+h(i+11)*W0,y,s*2.6,s*.8)}
 for(let i=0;i<26;i++){const y=fy+20+h(i+40)*560,x=L+h(i+50)*W0,r=(34+90*h(i+60))*(y-vy)/500,gg=f.createRadialGradient(0,0,0,0,0,r);gg.addColorStop(0,i%3?'rgba(150,104,64,.3)':'rgba(5,3,2,.45)');gg.addColorStop(1,'rgba(90,60,40,0)');f.save();f.translate(x,y);f.scale(1,.26);f.fillStyle=gg;f.fillRect(-r,-r,2*r,2*r);f.restore()}
 yield;
 // lánctalp sárnyoma balról a gépig, lábnyomok, tócsa
 for(let s=0;s<2;s++)for(let k=0;k<150;k++){const u=k/150,x=-880+u*1060,y=fy+62+s*44-u*20+5*Math.sin(u*7),e=k*3+s*400;if(h(e)>.8)continue;const w=3.4+1.6*h(e+1),H=5+3*h(e+2);for(let p=0;p<2;p++){f.fillStyle=p?`rgba(${104+30*h(e+4)|0},${68+18*h(e+4)|0},40,${.35+.35*h(e+5)})`:'rgba(20,11,7,.6)';f.beginPath();f.moveTo(x-w+p*.6,y-H);f.lineTo(x+w*.4,y-H-p*.8);f.lineTo(x+w*1.5,y+H*(.6+.4*h(e+6)));f.lineTo(x+w*.1,y+H);f.closePath();f.fill()}}
 for(let k=0;k<74;k++){const x=k<42?120+900*h(k+500):-860+960*h(k+500),y=fy+(k<42?10+26*h(k+510):52+80*h(k+510));mud(f,x,y,3+9*h(k+520)*h(k+530)+2,k*13)}for(let k=0;k<12;k++)mud(f,150+h(k+600)*900,fy+8+20*h(k+610),14+16*h(k+620),k*17+5);
 for(let k=0;k<12;k++){const x=-420+k*28,y=fy+92+(k&1?7:0)-k*1.6;f.fillStyle='rgba(18,10,6,.7)';f.beginPath();f.ellipse(x,y,6,2.4,-.1,0,7);f.fill();f.beginPath();f.ellipse(x+8,y-.6,2.6,1.7,0,0,7);f.fill()}
 {const P=(k,c1)=>{f.fillStyle=c1;f.beginPath();for(let n=0;n<28;n++){const a=n/28*PI2,R=k*(1+.28*F.n1(Math.cos(a)*1.7+4)+.16*F.n1(Math.sin(a)*3+9));f.lineTo(390+Math.cos(a)*92*R,fy+122+Math.sin(a)*13*R)}f.closePath();f.fill()};P(1.12,'rgba(70,46,30,.6)');P(1,'#17110e');f.save();P(.98,'#1a1411');f.clip();f.fillStyle='rgba(240,170,90,.2)';for(let k=0;k<7;k++)f.fillRect(330+k*13,fy+110+k*3,50-4*k,1.6);f.fillStyle='rgba(110,220,215,.2)';for(let k=0;k<4;k++)f.fillRect(300+k*6,fy+116+k*4,26,1.4);f.restore()}
 yield;
 // elszórt szerszámok, csavarok, kábel
 const lie=(x,y,fn)=>{f.save();f.translate(x,y);f.scale(1,.5);f.fillStyle='rgba(0,0,0,.4)';f.beginPath();f.ellipse(2,5,26,7,0,0,7);f.fill();fn();f.restore()};lie(-150,fy+92,()=>fo.wrench(0,0,42,1.3,'#9aa0a4'));lie(60,fy+112,()=>fo.wrench(0,0,30,1.9,'#868c90'));lie(-250,fy+70,()=>fo.hammer(0,0,38,1.1));lie(250,fy+76,()=>fo.wrench(0,0,34,.9,'#a9aeb0'));lie(-60,fy+150,()=>fo.gear(0,0,20,12,'#7d6c5a'));lie(520,fy+92,()=>fo.gear(0,0,30,14,'#6b5b4c'));lie(610,fy+160,()=>fo.hammer(0,0,54,2.1));
 for(let k=0;k<60;k++){const x=-420+1100*h(k+700),y=fy+46+170*h(k+710);f.fillStyle='#0c0705';f.fillRect(x-.4,y+.6,3.8,2.2);f.fillStyle=k%3?'#8f8578':'#b8843a';f.fillRect(x,y,3,1.9)}
 for(let p=0;p<3;p++){f.strokeStyle=['#070404','#2b2320','rgba(255,200,150,.22)'][p];f.lineWidth=[6,4,1][p];f.beginPath();for(let k=0;k<150;k++){const a=k/150*PI2*3.4,r=30-k*.05;f.lineTo(-300+Math.cos(a)*r*1.1,fy+122+Math.sin(a)*r*.3-k*.045-(p===2?1.4:0))}f.bezierCurveTo(-250,fy+150,-160,fy+60,-60,fy+40);f.stroke()}
 q.drawImage(f.canvas,z[0],z[1],z[2],z[3]);free(f.canvas);q.fillStyle='rgba(0,0,0,.5)';q.fillRect(L,fy-5,W0,8);
 for(const[x,w,H]of[[-560,80,34],[-447,14,8],[-432,14,8],[-406,10,10],[-231,10,10],[-200,56,14]]){q.fillStyle='rgba(4,2,1,.45)';q.beginPath();q.ellipse(x+w/2+3,fy+H-1,w*.62,6,0,0,7);q.fill()}
 // a padlóra lelógó részek újrarajzolva
 for(let k=0;k<3;k++){q.fillStyle=K;q.beginPath();q.ellipse(-520,fy+18-k*13,38,12,0,0,7);q.fill();q.fillStyle='#241d1b';q.beginPath();q.ellipse(-520,fy+15.6-k*13,37,11,0,0,7);q.fill();q.fillStyle='#3a2f2a';q.beginPath();q.ellipse(-520,fy+14.6-k*13,20,6,0,0,7);q.fill();q.fillStyle='#090605';q.beginPath();q.ellipse(-520,fy+15.4-k*13,18,5,0,0,7);q.fill()}
 for(const[x,c1]of[[-446,'#3f6f86'],[-431,'#a83a24']])o.box(x,fy-8,13,14,c1,0);for(const x of[BX+6,BX+BW-14])o.box(x,fy-8,9,16,'#5b3b20',0);o.crate(-198,fy-34,52,46);q.fillStyle='rgba(4,2,1,.45)';q.beginPath();q.ellipse(-93,fy+7,36,5,0,0,7);q.fill();near();o.poly([-35,fy-9,-22,fy-10,-19,fy+6,-39,fy+7],'#b08a48');rim(q,exc,-712,fy+12,1.28);rim(q,loader,1040,fy+8,1.25,0);
 yield;
 // a gép: árnyék, test, rászáradt sár és por
 for(let k=0;k<6;k++){q.fillStyle='rgba(4,2,1,.2)';q.beginPath();q.ellipse(560,FY-2,470-k*22,30-k*3,0,0,7);q.fill()}
 const m=lay(z,RS);pic(m,'mx',0,0,1064,553);{const a=N.AT.mh0;pic(m,'mh0',a[5],a[6],a[3],a[4])}m.globalCompositeOperation='source-atop';for(let k=0;k<1500;k++){const y=553-Math.pow(h(k+800),3.2)*250,x=1064*h(k+810),r=.7+2.6*h(k+820)*h(k+830);m.fillStyle=h(k+840)>.45?'rgba(92,60,36,.75)':'rgba(140,98,62,.5)';m.beginPath();m.ellipse(x,y,r*(.8+h(k+850)),r,h(k+860)*3,0,7);m.fill()}for(let k=0;k<90;k++){const x=1064*h(k+900),y=300+200*h(k+910),H=14+46*h(k+920),gg=m.createLinearGradient(0,y,0,y+H);gg.addColorStop(0,'rgba(120,82,50,.55)');gg.addColorStop(1,'rgba(120,82,50,0)');m.fillStyle=gg;m.fillRect(x,y,2+4*h(k+930),H)}{const gg=m.createLinearGradient(0,380,0,553);gg.addColorStop(0,'rgba(120,84,54,0)');gg.addColorStop(1,'rgba(104,70,43,.3)');m.fillStyle=gg;m.fillRect(0,380,1064,173)}
 q.drawImage(m.canvas,z[0],z[1],z[2],z[3]);free(m.canvas);for(let k=0;k<30;k++)mud(q,165+h(k+940)*760,FY+2+6*h(k+950),5+9*h(k+960),k*19+3);
 // ---- fény: meleg lámpák, a sarkok sötétek ----
 yield;q.globalCompositeOperation='multiply';let l=q.createRadialGradient(20,460,30,60,400,980);for(const a of H.LIGHT)l.addColorStop(a[0],a[1]);q.fillStyle=l;q.fillRect(L,-Y0,W0,H0);q.globalCompositeOperation='source-over';
 for(const[X,V]of H.LAMP){q.fillStyle='#0c0807';q.fillRect(X-1,-Y0,2,Y0+V-14);o.poly([X-22,V,X-7,V-14,X+7,V-14,X+22,V],'#234a3e','#0c0807',1.5);q.globalCompositeOperation='lighter';l=q.createLinearGradient(0,V,0,560);l.addColorStop(0,'rgba(255,190,110,.24)');l.addColorStop(1,'rgba(255,170,90,0)');q.fillStyle=l;q.beginPath();q.moveTo(X-20,V);q.lineTo(X+20,V);q.lineTo(X+170,590);q.lineTo(X-170,590);q.fill();q.globalCompositeOperation='source-over'}
 return c}
// előtér: életlen, sötét tömegek a kép szélén
const fore=()=>{const c=document.createElement('canvas');c.width=900;c.height=520;const q=c.getContext('2d'),o=T(q);q.filter='blur(4px)';o.gear(190,330,150,18,'#0b0605');q.strokeStyle='#6a4022';q.lineWidth=5;q.beginPath();q.arc(190,330,118,3.6,5.6);q.stroke();q.fillStyle='#080403';q.fillRect(330,300,16,240);q.beginPath();q.arc(338,286,26,0,7);q.fill();q.fillRect(20,400,390,140);return c};
let gen=null;
const HALL=W.HALL={far:null,near:null,fg:null,
 // a következő adag festés; igaz, ha minden kész
 step(){if(HALL.fg)return true;if(!gen)gen=work();return!!gen.next().done&&!(gen=null)},
 get(){while(!HALL.step());return HALL},
 free(){for(const k of['far','near','fg'])if(HALL[k]){free(HALL[k]);HALL[k]=null}gen=null}};
function*work(){const k=F.cl(G.h*G.dp/H.SHARP[0],H.SHARP[1],H.SHARP[2]);HALL.far=yield*bake([B0[0],B0[1],B0[2]-B0[0],B0[3]-B0[1]],k);yield;HALL.near=yield*bake(H.NEAR,H.SHARP[3]);yield;HALL.fg=fore()}
G.fr.push(HALL.free);
})(window);
