/* tools/boom/vazlat.js – a docs/TERV_robbanas2.md próbája: a futó játék lapjába töltve lecseréli a robbanás rajzát. A képet a window.__fb adja
   (8 × 5 kocka, 256 képpont). Csak vázlat a terv képéhez, a játék nem tölti be. */
(()=>{const im=new Image();im.src=window.__fb;const D=DOOMDATA,C=DOOMC,h=C.h01,ss=C.ss,cl=(v,a,b)=>v<a?a:v>b?b:v,TAU=Math.PI*2;let pit=null,F=[],mach0=null;
const rad=(a,i)=>8.2+1.1*Math.sin(a*3+1)+.8*Math.sin(a*5+2.3)+.9*(h(i%90,7)-.5)+.5*Math.sin(a*11);
const path=(x,k)=>{x.beginPath();for(let i=0;i<=90;i++){const a=i/90*TAU,r=k*rad(a,i);i?x.lineTo(Math.cos(a)*r,Math.sin(a)*r*.92):x.moveTo(Math.cos(a)*r,Math.sin(a)*r*.92)}x.closePath()};
const crack=(x,i,f)=>{let a=(i+h(i,1))/34*TAU,r=7.2;const l=(1.5+5.2*h(i,2))*f;x.beginPath();x.moveTo(Math.cos(a)*r,Math.sin(a)*r);for(let j=0;j<5;j++){r+=l/5;a+=(h(i,j+5)-.5)*.2;x.lineTo(Math.cos(a)*r,Math.sin(a)*r)}};
const mk=()=>{const p=34,R=15,c=document.createElement('canvas'),e=document.createElement('canvas');c.width=c.height=e.width=e.height=2*R*p;const x=c.getContext('2d'),y=e.getContext('2d');for(const q of[x,y]){q.translate(R*p,R*p);q.scale(p,p);q.lineJoin=q.lineCap='round'}
 for(let i=0;i<34;i++){crack(x,i,1);x.lineWidth=.12+.16*h(i,3);x.strokeStyle='#0a0604';x.stroke()}
 path(x,1.06);x.fillStyle='rgba(12,7,4,.55)';x.fill();path(x,1);const g=x.createRadialGradient(0,0,2,0,0,9.6);g.addColorStop(0,'#040303');g.addColorStop(.72,'#0b0705');g.addColorStop(.9,'#1c100a');g.addColorStop(1,'#33201a');x.fillStyle=g;x.fill();
 for(let i=0;i<70;i++){const a=h(i,61)*TAU,r=rad(a,Math.round(a/TAU*90))*(.96+.1*h(i,62)),z=.25+.75*h(i,63);x.save();x.translate(Math.cos(a)*r,Math.sin(a)*r*.92);x.rotate(h(i,64)*6);x.beginPath();for(let j=0;j<7;j++){const q=j/7*TAU,m=z*(.6+.5*h(i*7+j,65));j?x.lineTo(Math.cos(q)*m,Math.sin(q)*m*.8):x.moveTo(Math.cos(q)*m,Math.sin(q)*m*.8)}x.closePath();x.fillStyle=i%3?'#2c2018':'#43301f';x.fill();x.strokeStyle='#0c0806';x.lineWidth=.07;x.stroke();x.restore()}
 for(const[w,s]of[[1.7,'rgba(150,26,4,.25)'],[.9,'rgba(226,72,10,.38)'],[.38,'rgba(255,150,44,.6)'],[.12,'rgba(255,226,150,.8)']]){path(y,.985);y.lineWidth=w;y.strokeStyle=s;y.stroke()}
 for(let i=0;i<34;i+=2){crack(y,i,.7);y.lineWidth=.3;y.strokeStyle='rgba(200,50,5,.35)';y.stroke();y.lineWidth=.1;y.strokeStyle='rgba(255,150,50,.8)';y.stroke()}
 pit={c,e,R}};
const fr=(x,f,X,Y,r,a,rot,sy)=>{f=cl(f,0,39);const i=Math.floor(f),u=f-i;x.save();x.translate(X,Y);if(rot)x.rotate(rot);if(sy)x.scale(1,sy);for(let q=0;q<2;q++){const j=Math.min(39,i+q),w=q?u:1;if(w<.02)continue;x.globalAlpha=a*w;x.drawImage(im,j%8*256,(j>>3)*256,256,256,-r,-r,2*r,2*r)}x.restore()};
const FR=t=>t<.3?1+t/.3*3:t<2.5?4+(t-.3)/2.2*9:13+(t-2.5)*3;
// szétrepülő géprészek: a festett gép darabjai
const parts=()=>{F=[];let pic=null;try{SHFX.open();pic=SHFX.pic()}catch(e){}mach0=pic;if(!pic)return;const p=40;for(let i=0;i<20;i++){const w=1+1.5*h(i,71),q=.8+1.1*h(i,72),c=document.createElement('canvas');c.width=c.height=3*p;const x=c.getContext('2d');x.translate(1.5*p,1.5*p);x.scale(p,p);x.beginPath();for(let j=0;j<8;j++){const a=j/8*TAU,m=.62+.45*h(i*8+j,73);j?x.lineTo(Math.cos(a)*w*.6*m,Math.sin(a)*q*.6*m):x.moveTo(Math.cos(a)*w*.6*m,Math.sin(a)*q*.6*m)}x.closePath();x.save();x.clip();const sx=.08+.8*h(i,74),k=pic.width/(D.X1-D.X0);x.drawImage(pic,sx*pic.width,pic.height*(.2+.35*h(i,75)),2.6*k,1.9*k,-1.3,-.95,2.6,1.9);x.fillStyle='rgba(10,5,2,.35)';x.fillRect(-2,-2,4,4);x.restore();x.lineWidth=.09;x.strokeStyle='#120a06';x.stroke();x.lineWidth=.05;x.strokeStyle='rgba(255,140,50,.9)';x.stroke();
  const a=i/20*TAU+h(i,76),v=11+17*h(i,77);F.push({c,x:Math.cos(a)*1.2,y:(h(i,79)-.5)*9,vx:Math.cos(a)*v,vy:Math.sin(a)*v-5,r:a,w:(h(i,78)-.5)*16,s:.9+.7*h(i,80)})}};
const step=dt=>{for(const f of F){f.vy+=14*dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.r+=f.w*dt;const R=Math.hypot(f.x,f.y/.92)||1;if(R>7.4){const nx=f.x/R,ny=f.y/R,vn=f.vx*nx+f.vy*ny;f.x=nx*7.4;f.y=ny*7.4*.92;if(vn>0){f.vx=(f.vx-1.35*vn*nx)*.6;f.vy=(f.vy-1.35*vn*ny)*.6;f.w*=.5}}}};
let last=-1,O={x:0,y:0};
DFXR.hud=function(V){const B=DMG.B;if(!B||B.kind==='crush')return;const t=B.t-D.PRE_S;if(t<0)return;const f=t<.05?t/.05:Math.exp(-(t-.05)/.13);if(f<.01)return;const x=V.x;x.save();x.globalAlpha=Math.min(1,f);x.fillStyle='#fffdf4';x.fillRect(0,0,V.w,V.h);x.restore()};
DOOM.veil=()=>{document.body.classList.add('doom')};if(window.NUKFX){NUKFX.hud=()=>{};const o=NUKFX.draw;NUKFX.draw=()=>{}}
const od=DFXR.draw;
const robb=(V,B,t)=>{const x=V.x,k=V.K,m=DOOM.M;if(!pit)mk();if(last<0||t<last){parts();last=0;O.x=m[4]-m[0]*6;O.y=m[5]-m[1]*6}step(Math.min(.05,t-last));last=t;const X=V.SX(O.x),Y=V.SY(O.y),g=ss(t/.32),q=pit.R*k*(.25+.75*g),ht=Math.exp(-t/2.2);
 x.save();x.globalAlpha=Math.min(1,t*12);x.drawImage(pit.c,X-q,Y-q,2*q,2*q);
 x.globalCompositeOperation='lighter';NUKFX.glow(x,3,X,Y,k*20*g,k*19*g,.75*ht);NUKFX.glow(x,2,X,Y,k*14*g,k*13*g,.5*ht);x.globalAlpha=Math.min(1,1.25*Math.exp(-t/3.4));x.drawImage(pit.e,X-q,Y-q,2*q,2*q);
 // lökéshullám a kőzetben
 for(let i=0;i<2;i++){const r=(t-i*.12)*46;if(r<=0||r>60)continue;const a=(1-r/60)*(i?.35:.9);x.globalCompositeOperation='source-over';x.globalAlpha=a*.45;x.strokeStyle='#0a0502';x.lineWidth=k*1.6;x.beginPath();x.arc(X,Y,Math.max(1,(r-1.4)*k),0,TAU);x.stroke();x.globalCompositeOperation='lighter';x.globalAlpha=a*.8;x.strokeStyle='#ffe3b0';x.lineWidth=k*.35;x.beginPath();x.arc(X,Y,r*k,0,TAU);x.stroke()}
 x.globalCompositeOperation='source-over';
 // a roncs a füst mögött
 if(t>.9){const b=WRFX._w||WRFX.wreck();if(b){x.save();x.globalAlpha=ss((t-.9)/.5);x.translate(X-1.5*k,Y+4.2*k);x.rotate(.22);x.scale(k*.92,k*.92);x.drawImage(b,D.X0+6.5,-D.HALF-.7,D.X1-D.X0,2*D.HALF+1.4);x.translate(6.5,0);WRFX.ember(x,t,.9);x.restore()}}
 const sm=1-ss((t-2.3)/2.2)*.86;const pc=()=>{for(const f of F){const z=1.5*f.s*k;x.save();x.translate(X+f.x*k,Y+f.y*k);x.rotate(f.r);x.globalAlpha=1;x.drawImage(f.c,-z,-z,2*z,2*z);x.restore()}};
 if(t>1.6)pc();
 // láng a járatban felfelé, majd a fő tűzgolyó két, eltérően forgatott példányban
 x.save();x.beginPath();x.rect(X-2.4*k,Y-60*k,4.8*k,56*k);x.clip();for(let i=0;i<4;i++){const u=t-.08-i*.13;if(u>0)fr(x,FR(u*.95),X,Y-(8+i*7.5)*k-u*5*k,k*(6.4-i*.5),.95,i*2.1,1.5)}x.restore();
 // az üregen kívülre csak az első pillanatban csap ki
 const out=1-ss((t-.45)/.9);for(let q=0;q<2;q++){if(q?out<.02:0)continue;x.save();if(!q){x.translate(X,Y);x.scale(k*g,k*g);path(x,1.0);x.scale(1/(k*g||1),1/(k*g||1));x.translate(-X,-Y);x.clip()}const al=(q?out*.75:1)*sm;fr(x,FR(t),X,Y-Math.max(0,t-2.3)*1.6*k,k*(15.5+t*.35),al,.5);fr(x,FR(t*.92-.05),X+1.2*k,Y+1.5*k-Math.max(0,t-2.3)*2.4*k,k*(12+t*.4),.9*al,3.4);x.restore()}
 // beomló kövek
 if(t>2.4){const I=WRFX.rocks(B.d);if(I.length)for(let i=0;i<30;i++){const u=(h(i,91)-.5)*1.75,t0=2.5+3.2*h(i,92),q=t-t0;if(q<0)continue;const top=-8*Math.sqrt(Math.max(.05,1-u*u*.95)),bot=7.4*Math.sqrt(Math.max(.05,1-u*u*.8))-1.4*h(i,94)-(1-Math.abs(u))*1.6*h(i,95),y=Math.min(bot,top+4.9*q*q),z=(.7+1.1*h(i,93))*k;x.save();x.translate(X+u*8*k,Y+y*k);x.rotate(h(i,96)*6+(y<bot?q*2:0));x.globalAlpha=1;x.drawImage(I[i%I.length],-z,-z,2*z,2*z);x.restore()}}
 if(t<=1.6)pc();
 x.restore();if(V.lamp)V.lamp(X,Y,k*(30*ht+10),Math.max(.6,ht))};
DFXR.draw=function(V){const B=DMG.B;if(!B||!V.SX)return;const t=B.t-D.PRE_S;if(B.kind==='crush'||t<=0){last=-1;return od.call(DFXR,V)}robb(V,B,t);x=0};
on('world.front',V=>{const B=DMG.B;if(B&&B.kind!=='crush'&&B.t>D.PRE_S)try{robb2(V,B)}catch(e){DBG.err='próba '+e.message}});
let robb2=(V,B)=>robb(V,B,B.t-D.PRE_S);DFXR.draw=function(V){const B=DMG.B;if(!B||!V.SX)return;if(B.kind==='crush'||B.t<=D.PRE_S){last=-1;return od.call(DFXR,V)}};
})();
