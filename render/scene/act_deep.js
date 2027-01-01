/* DrillBear™ – átvezetők 4–8 (v7.85): magmazseb, a jel, a találkozás, az ajándék, súlytalanság a középpontban. */
(function(W){
'use strict';
const G=W.FSTG,F=W.FTL,D=W.SCENES,E=W.EPS,A=E.A,h=F.h,PI2=Math.PI*2;
// ---- 4. a gép a csuklójánál meghajolva kerüli ki a magmazsebet ----
const part=(a,y0,y1,X,Y)=>{const s=W.FILM.AT.d7,i=G.I[s[0]],x=G.x;if(!i)return;x.save();x.translate(X,Y);x.rotate(a);x.drawImage(i,s[1],s[2]+y0,s[3],y1-y0,-75,y0-D.JOINT,s[3],y1-y0);x.restore()};
// a járat széle: a két alaki vonal (a, b irány) köré rajzolt, szabálytalan fal
const tun=(jx,jy,ux,uy,vx,vy,r)=>{const x=G.x;x.beginPath();for(let s=-1;s<2;s+=2)for(let i=0;i<=46;i++){const k=s<0?i:46-i,q=k<30,d=q?1100*(1-k/30):156*(k-30)/16,X=q?jx+ux*d:jx+vx*d,Y=q?jy+uy*d:jy+vy*d,px=q?-uy:vy,py=q?ux:-vx,w=(r+9*F.n1(k*1.7+s*20)+5*F.n1(k*4.1+s*9))*s*(k>42?Math.sqrt(Math.max(0,1-Math.pow((k-42)/4.2,2))):1);x.lineTo(X+px*w,Y+py*w)}x.closePath()};
A.bend=t=>{const x=G.x,b=F.ss(t,1.2,3)*.62,sh=G.calm?0:3*F.win(t,.8,1.4,4,5),i=G.I.mg;E.cam('bend',t,sh);E.bg('mg');
 // a magma örvénylése a zsebben és az izzó erek lüktetése
 if(i){x.save();x.beginPath();x.ellipse(668,890,212,318,0,0,PI2);x.clip();for(let y=560;y<1220;y+=6){const e=Math.min(1,Math.min(y-560,1220-y)/90);x.drawImage(i,430,y,402,6,430+(Math.sin(y*.05+t*2.1)+Math.sin(y*.021-t*1.3))*4*e,y,402,6)}x.restore()}
 G.glow(1,665,900,380,440,.42+.1*Math.sin(t*1.7));G.glow(0,652,800,150,150,.42+.12*Math.sin(t*2.3+1));for(let k=0;k<EM.length;k++)G.glow(1,EM[k][0],EM[k][1],90,90,.3+.2*Math.sin(t*1.9+k*1.4));
 // a járat: ugyanaz a kőzet, sötétben
 const jx=232,jy=628,ux=Math.sin(.2),uy=-Math.cos(.2),vx=-Math.sin(b-.12),vy=Math.cos(b-.12);tun(jx,jy,ux,uy,vx,vy,96);x.fillStyle='#1a0805';x.fill();x.save();tun(jx,jy,ux,uy,vx,vy,86);x.clip();if(i)x.drawImage(i,0,0,520,1248,-60,-160,560,1340);x.fillStyle='rgba(9,4,4,.76)';x.fillRect(-900,-900,2800,2800);x.restore();
 for(let k=0;k<16;k++)G.puff(2,jx+ux*(130+k*34)+34*(h(k)-.5),jy+uy*(130+k*34),44+30*h(k+2),((t*.4+h(k))%1),.45);
 part(.2,0,D.JOINT,jx,jy);part(b-.12,D.JOINT,529,jx,jy);
 const hx=jx+vx*216,hy=jy+vy*216;G.glow(1,jx,jy,54,54,.5);G.spark(20,hx,hy,t,200,280,2,3,2,5);G.glow(0,hx,hy,80,80,.75);G.glow(1,jx+120,jy+40,130,260,.4);
 G.dust(46,60,100,760,1000,t+3,3,.8,8,'#ffb45a');G.fill('#ff2a10',.07);G.fill('#000',1-F.ss(t,0,.4))};
const EM=[[318,316],[222,592],[126,452],[232,300],[560,300],[640,380],[180,820],[60,760]];// az erek csomópontjai a festményen
// ---- 4/b. a kohó: az ablak előtt a kar izzó ötvözetet terít a páncélra, a lemez kihűl, a vészlámpák zöldre váltanak ----
const GRN=()=>{let c=GRN.c;if(c)return c;c=GRN.c=document.createElement('canvas');c.width=c.height=64;const q=c.getContext('2d'),g=q.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(150,255,170,.95)');g.addColorStop(.35,'rgba(70,220,110,.45)');g.addColorStop(1,'rgba(40,180,80,0)');q.fillStyle=g;q.fillRect(0,0,64,64);return c};
const HOT=['#3a1f16','#6b2e1c','#b2481c','#f08a2c','#ffd27a','#fff2c8'];// a kihűlő ötvözet színei
const forge=t=>{const x=G.x,i=G.I.mg,o=x.imageSmoothingEnabled;x.fillStyle='#200a05';x.fillRect(240,80,350,350);x.imageSmoothingEnabled=true;if(i)for(let y=0;y<350;y+=5)x.drawImage(i,470,690+y,330,5,240+Math.sin(y*.045+t*1.5)*4,80+y,350,6);x.imageSmoothingEnabled=o;
 G.glow(1,470,190,240,220,.45+.1*Math.sin(t*1.8));const e=F.ss(t,.4,5.4),tip=270+290*e;
 // a páncéllemez íve az ablak alján: a kar mögött frissen izzik, aztán sötétre hűl
 for(let k=0;k<44;k++){const X=246+k*8,Y=352-26*Math.sin((k+.5)/44*Math.PI),d=(tip-X)/290;x.fillStyle='#120a08';x.fillRect(X,Y+16,8.5,120);if(d<0){x.fillStyle='#2a1711';x.fillRect(X,Y+12,8.5,8);continue}const v=Math.max(0,1-d*1.5),q=v*5,n=q|0;x.fillStyle=HOT[n];x.fillRect(X,Y,8.5,22);G.al(q-n);x.fillStyle=HOT[Math.min(5,n+1)];x.fillRect(X,Y,8.5,22);x.globalAlpha=1;x.fillStyle='rgba(255,214,150,.35)';x.fillRect(X,Y,8.5,2)}
 const ty=352-26*Math.sin(Math.min(1,(tip-246)/352)*Math.PI);for(let k=0;k<3;k++)E.sp('ar',tip-30+k*150,ty-190-k*62,.62,0,-.42);x.fillStyle='#17100e';x.beginPath();x.moveTo(tip-16,ty-140);x.lineTo(tip+18,ty-140);x.lineTo(tip+7,ty-14);x.lineTo(tip-7,ty-14);x.fill();x.fillStyle='#b8683a';x.fillRect(tip-13,ty-120,27,4);
 if(e<1){G.glow(0,tip,ty,70,70,.85);G.glow(1,tip,ty,150,130,.5);G.spark(18,tip,ty,t,170,260,-2.9,-.2,2,7)}};
const O4={win:forge,tone:'#d08a5c',ta:.34,key:[1,.95],red:0,m:'max',l:'l0',scr:(a,b,w,H,t)=>E.depth(a,b,w,H,t,'1200 km',t>4?'#7cf09a':'#ff7a4a')};
A.forge=t=>{const r=1-F.ss(t,3.8,4.3);O4.red=r*(G.calm?.6:.55+.35*Math.sin(t*5));O4.sh=1.2*(1-F.ss(t,4.5,6));E.cabin(t,O4);const g=1-r;if(g>0){const x=G.x,c=GRN();E.cam('cab',t,0);x.globalCompositeOperation='lighter';for(let k=0;k<6;k++){const q=D.CAB.LAMP[k],z=k>3?95:44;G.al(g*(k>3?.62:.9));x.drawImage(c,q[0]-z,q[1]-z,z*2,z*2)}G.al(g*.3);x.drawImage(c,86,560,660,420);/* a pult zöld derengése: fekvő képen is látszik a váltás */G.nor()}G.fill('#000',1-F.ss(t,0,.3))};
// ---- 5. a jel: szonárkép a festett műszerben, rajta mozgó kristályfal, végül Gro'Mor feje ----
// a fej a szonár zöldjében; egyszer készül
const seen=()=>{if(seen.c)return seen.c;const i=G.I.gk;if(!i)return null;const c=document.createElement('canvas');c.width=c.height=420;const q=c.getContext('2d');q.drawImage(i,0,0,420,420);q.globalCompositeOperation='color';q.fillStyle='#2fe08c';q.fillRect(0,0,420,420);q.globalCompositeOperation='destination-in';q.drawImage(i,0,0,420,420);return seen.c=c};G.fr.push(()=>{seen.c=null});
const SO=[413.5,339,166];
A.scope=t=>{const x=G.x,[X,Y,R]=SO,sw=(t*1.1)%PI2;E.cam('scope',t);E.bg('sn');x.save();x.beginPath();x.arc(X,Y,R,0,PI2);x.clip();x.fillStyle='#04100d';x.fillRect(X-R,Y-R,2*R,2*R);
 // Gro'Mor oldala lassan elhúzódik és lélegzik
 const gv=G.I.gv,o0=x.imageSmoothingEnabled,c=seen();x.imageSmoothingEnabled=true;if(gv){const w=520+8*Math.sin(t*.9);x.drawImage(gv,470+t*9,470+t*7,w,w,X-R,Y-R,2*R,2*R);x.globalCompositeOperation='color';x.fillStyle='#1fbf7c';x.fillRect(X-R,Y-R,2*R,2*R);x.globalCompositeOperation='multiply';x.fillStyle='#5fc79a';x.fillRect(X-R,Y-R,2*R,2*R);G.nor()}
 // letapogatás: a sugár előtt sötétebb, mögötte felizzik
 for(let k=0;k<40;k++){x.fillStyle=`rgba(2,12,10,${.62*k/40})`;x.beginPath();x.moveTo(X,Y);x.arc(X,Y,R+2,sw-(k+1)*PI2/40-.01,sw-k*PI2/40);x.fill()}G.add();for(let k=0;k<16;k++){x.fillStyle=`rgba(70,255,160,${.2*(1-k/16)})`;x.beginPath();x.moveTo(X,Y);x.arc(X,Y,R+2,sw-(k+1)*.045,sw-k*.045);x.fill()}G.nor();
 x.strokeStyle='rgba(130,255,190,.3)';x.lineWidth=1.2;for(let r=R/4;r<R;r+=R/4){x.beginPath();x.arc(X,Y,r,0,PI2);x.stroke()}x.beginPath();x.moveTo(X-R,Y);x.lineTo(X+R,Y);x.moveTo(X,Y-R);x.lineTo(X,Y+R);x.stroke();
 // a falból kiválik a szarvas fej körvonala (szeme nincs)
 const o=F.ss(t,8.6,10.8);if(o>0){x.fillStyle='rgba(2,14,10,'+(.72*o)+')';x.fillRect(X-R,Y-R,2*R,2*R);if(c){const w=2*R*(1.02-.06*o),q=4*Math.sin(t*.8);G.al(o);x.drawImage(c,X-w*.52,Y-w*.47+q,w,w);G.add();G.al(o*(.25+.2*Math.sin(t*3)));x.drawImage(c,X-w*.52,Y-w*.47+q,w,w);G.nor();x.globalAlpha=1}}x.imageSmoothingEnabled=o0;
 for(let y=Y-R;y<Y+R;y+=3){x.fillStyle='rgba(0,0,0,.2)';x.fillRect(X-R,y,2*R,1)}
 const g=x.createRadialGradient(X,Y,R*.6,X,Y,R);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.7)');x.fillStyle=g;x.fillRect(X-R,Y-R,2*R,2*R);x.restore();const n=G.I.sn;if(n)x.drawImage(n,230,155,370,370,230,155,370,370);
 G.glow(5,X,Y,250,250,.24*(1-.6*o));G.glow(1,X,Y,240,240,.25*o);for(const l of[[76,472],[754,472]])G.glow(1,l[0],l[1],46,46,.5+.3*Math.sin(t*4));G.fill('#000',1-F.ss(t,0,.5))};
// ---- 6. a találkozás: a peremen álló géptől a magot ölelő testen át Gro'Mor fejéig; a tulajdonos festménye két rétegben (tools/gromor_kristaly.py) ----
const GX=1237,NX=1560,NY=900;// a fej rétegének helye a háttéren; a nyak töve, eköré mozdul
// dx, dy: a háttér eltolása a jelenetben; li: a lapok felizzása a szívverésre
const wyrm=(t,li)=>{const x=G.x,i=G.I.gv,k=G.I.gk,o=x.imageSmoothingEnabled;if(!i||!k)return;x.imageSmoothingEnabled=true;const w=i.width,H=i.height;
 // a kép fölött és alatt a saját tükörképe folytatódik, sötétedve
 for(const s of[-1,1]){x.save();x.translate(0,s<0?0:2*H);x.scale(1,-1);x.drawImage(i,0,s<0?0:H-300,w,300,0,s<0?0:H-300,w,300);x.restore()}x.fillStyle='rgba(8,2,1,.6)';x.fillRect(0,-300,w,300);x.fillRect(0,H,w,300);
 x.drawImage(i,0,0);const r=.008*Math.sin(t*.62),y=5*Math.sin(t*.8);x.save();x.translate(NX,NY);x.rotate(r);x.translate(GX-NX+3*Math.sin(t*.5),y-NY);x.drawImage(k,0,0);if(li>0){G.add();G.al(.34*li);x.drawImage(k,0,0);G.nor();x.globalAlpha=1}x.restore();
 if(li>0){G.add();G.al(.16*li);x.drawImage(i,0,0);G.nor();x.globalAlpha=1}x.imageSmoothingEnabled=o};
const pulse=t=>{const p=(t%3.2)/3.2;return p<.12?p/.12:Math.pow(1-(p-.12)/.88,2.2)};
A.meet=t=>{const li=pulse(t);E.cam('meet',t);wyrm(t,li);G.glow(1,1010,760,520,420,.16+.16*li);G.glow(0,500,1168,120,46,.3+.05*Math.sin(t*9));G.dust(70,60,200,2400,1200,t+3,4,.7,17,'#ffb45a');G.fill('#000',1-F.ss(t,0,.6))};
// ---- 7. az ajándék: a gyűjtőkar befogja a kristályt, a háttérben Gro'Mor kristálylapos teste vonul ----
// az omlás: a játék kőzetképéből egyszer kivágott, árnyalt tömbök hullanak a járat tetejéről (8,3 mp-től); fog: időpontok, gyorsulás kép-egységben
const ST=()=>{let L=ST.c;if(L)return L;const im=G.I[W.FILM.ROCK[5]];if(!im)return[];L=ST.c=[];for(let k=0;k<6;k++){const c=document.createElement('canvas');c.width=c.height=128;const q=c.getContext('2d'),n=9;q.beginPath();for(let j=0;j<n;j++){const a=j/n*PI2+.4*h(k*9+j),R=40+22*h(k*13+j*3);q.lineTo(64+Math.cos(a)*R,64+Math.sin(a)*R*.86)}q.closePath();q.clip();q.drawImage(im,h(k)*(im.width-200),h(k+4)*(im.height-200),200,200,0,0,128,128);
 const v=q.createLinearGradient(20,10,96,122);v.addColorStop(0,'rgba(255,190,120,.3)');v.addColorStop(.4,'rgba(30,12,8,.35)');v.addColorStop(1,'rgba(4,2,2,.93)');q.fillStyle=v;q.fillRect(0,0,128,128);L.push(c)}return L};
G.fr.push(()=>{ST.c=null;GRN.c=null});
const FALL0=8.3,FALLG=620;
const fall=(t,a,b,z0,z1,Y0)=>{const L=ST(),x=G.x;if(!L.length||t<FALL0)return;const o=x.imageSmoothingEnabled;x.imageSmoothingEnabled=true;for(let k=a;k<b;k++){const u=t-FALL0-3.6*h(k*1.7+2);if(u<0)continue;const Y=Y0-140+40*u+FALLG*.5*u*u,z=z0+(z1-z0)*h(k*3+1),X=60+700*h(k*5+7)+30*u*(h(k)-.5);if(Y>1100)continue;x.save();x.translate(X,Y);x.rotate(h(k+9)*6+u*(h(k+3)-.5)*5);x.drawImage(L[k%L.length],-64*z,-64*z,128*z,128*z);x.restore();if(u<.5)G.puff(2,X,Y0+20,60*z+30,u/.5,.4)}x.imageSmoothingEnabled=o};
A.gift=t=>{const x=G.x,e=F.out3(F.seg(t,.6,3)),X=F.lerp(-470,0,e),sm=x.imageSmoothingEnabled,qk=G.calm?0:7*F.win(t,8.2,8.7,11.6,13);E.cam('gift',t,qk);x.fillStyle='#070303';x.fillRect(-900,-900,2700,2700);x.save();x.translate(-880-t*9,-330+4*Math.sin(t*.7));wyrm(t,.6*pulse(t));x.restore();x.imageSmoothingEnabled=sm;
 for(let k=0;k<14;k++){const p=(t*.05+k/14)%1;x.globalAlpha=.34*Math.sin(p*Math.PI);x.drawImage(G.pf[k%3?2:1],-200+1100*p-100,560+130*h(k+4),260,130)}x.globalAlpha=1;G.fill('#0a0303',.42);E.cam('gift',t,qk);G.glow(1,430,760,520,200,.45);
 // lebegő szilánkok
 for(let k=0;k<12;k++){const z=.12+.24*h(k),Y=120+620*h(k+3)+10*Math.sin(t+k),Q=200+440*h(k+5)+8*Math.cos(t*.8+k);if(Y>300&&Y<590)continue;G.glow(k&1?1:3,Q,Y,110*z,110*z,.6);E.sp('cr',Q-46*z,Y-104*z,z,0,h(k)*6+t*.2)}
fall(t,0,64,.16,.62,0);
 // a kristály vízszintesen lebeg, a két pofa a végét fogja meg
 const cl=t>3,rk=cl?1.2*Math.sin((t-3)*40)*Math.exp(-(t-3)*7):0,cy=440+5*Math.sin(t*1.2)*(1-e);G.glow(1,478,cy,150,100,.5);E.sp('cr',478-46*.86,cy-104*.86,.86,0,1.571+.04*Math.sin(t*.9)*(1-e));
 for(let k=0;k<5;k++)E.sp('ar',X+232-268*1.15*(k+1),440-37+rk,1.15);if(cl)E.sp('cc',X+216,440-60*1.15+rk,1.15);else E.sp('ca',X+216,440-78*1.15,1.15);
 if(cl)G.spark(14,404,440,t-3,.5,160,-2,2,2,3);G.glow(1,420,430,150,110,.22+.1*Math.sin(t*5));fall(t,70,78,.9,1.4,-60);G.dust(44,60,40,840,800,t+2,3,.8,6,'#ffc070');G.fill('#000',1-F.ss(t,0,.5))};
// ---- 8. a középpont: arany fény, minden lebeg ----
const gold=t=>{const x=G.x,i=G.I.gc,o=x.imageSmoothingEnabled;x.fillStyle='#ffce6a';x.fillRect(240,80,350,350);x.imageSmoothingEnabled=true;if(i)x.drawImage(i,190,170,520,520,225,65,380,380);x.imageSmoothingEnabled=o;G.glow(0,415,255,210,210,.8);G.glow(1,415,255,260,260,.5);for(let k=0;k<9;k++){const a=h(k)*PI2+t*.1,r=60+90*h(k+3),z=.07+.1*h(k+6);E.sp('cr',415+Math.cos(a)*r-46*z,255+Math.sin(a)*r-104*z,z,0,a*2+t*.3)}};
const O8={win:gold,tone:'#e0b070',ta:.3,key:[0,.85],red:0,m:'max',l:'l1',fl:1,scr:(a,b,w,H,t)=>E.depth(a,b,w,H,t,'6371 km','#ffd98a')};
A.zero=t=>{E.cabin(t,O8);E.cam('cab',t);const x=G.x;E.sp('wn',362,424+9*Math.sin(t*.9),1,0,-.5+t*.14);E.sp('bo',350,640+8*Math.sin(t*.7+2),1,0,.25*Math.sin(t*.5)-.2);for(let k=0;k<16;k++){const X=180+470*h(k)+9*Math.sin(t*.6+k),Y=360+500*h(k+2)+9*Math.cos(t*.5+k*2),z=3+3*h(k+4);x.fillStyle='#1c0e08';x.fillRect(X-1,Y-1,z+2,z+2);x.fillStyle=k%3?'#dcb256':'#b9b6aa';x.fillRect(X,Y,z,z);x.fillStyle='#fff0c0';x.fillRect(X,Y,z*.4,z*.4)}G.dust(60,60,250,750,800,t+5,2.6,.8,12,'#ffe6ac');G.fill('#ffe2a8',1-F.ss(t,0,.8))};
})(window);
