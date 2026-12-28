/* DrillBear™ – a zárófilm díjátadója (v7.83): a sötét színpadon reflektor gyullad Maxon, aztán Linán, a harmadik kettejükre és a pikkelyre; teljes fényben tombol a közönség,
   végül közelről az oklevél – ugyanaz a lemez, amelyet a film után a játékos névre szólóan megkap (assets/cert). Számok: data/filmfin.js. */
(function(W){
'use strict';
const F=W.FTL,G=W.FSTG,D=W.FILM,N=D.FIN,C=N.CAM,A=W.FSC,h=F.h;
// a színpad: fölül a függöny csíkjai, lent a szőnyeg nyúlik tovább
const stage=()=>{const x=G.x,i=G.I.fs;if(!i)return;const w=i.width,H=i.height;x.imageSmoothingEnabled=true;x.drawImage(i,0,1,w,2,0,-700,w,702);x.drawImage(i,0,H-3,w,2,0,H-2,w,500);x.drawImage(i,0,0);x.drawImage(i,1,0,3,H,-140,0,142,H);x.drawImage(i,w-4,0,3,H,w-2,0,142,H)};
const beam=(s,g)=>{const x=G.x,y=N.FLOOR;x.beginPath();x.moveTo(s[1]-22-g*.4,-700);x.lineTo(s[1]+22+g*.4,-700);x.lineTo(s[2]+s[3]+g,y-20);x.lineTo(s[2]+s[3]+g,y);x.ellipse(s[2],y,s[3]+g,34,0,0,Math.PI);x.lineTo(s[2]-s[3]-g,y-20);x.closePath()};
const plate=t=>{const x=G.x,i=G.I.plate,w=G.w,H=G.h,u=t-N.CERT;if(!i)return;const e=F.out3(F.seg(u,0,1.5)),k=Math.min(w*.8/i.width,H*.8/i.height)*(1.16-.16*e),W0=i.width*k,H0=i.height*k,X=(w-W0)/2,V=(H-H0)/2;G.scr();x.fillStyle='#0a0504';x.fillRect(0,0,w,H);G.glow(1,w/2,H/2,w*.9,H*.7,.3);x.save();x.translate(w/2,H/2);x.rotate(.035*(1-e));x.translate(-w/2,-H/2);x.fillStyle='#000';G.al(.55);x.fillRect(X+10,V+14,W0,H0);x.globalAlpha=1;x.drawImage(i,X,V,W0,H0);x.globalCompositeOperation='multiply';x.fillStyle='#e2bd92';x.fillRect(X,V,W0,H0);
 // fénycsík fut végig a fémen, a közepén izzik a Föld magja
 x.beginPath();x.rect(X,V,W0,H0);x.clip();x.globalCompositeOperation='lighter';const L=X-W0*.5+W0*2*F.seg(u,.15,1.4);x.save();x.transform(1,0,-.24,1,.24*(V+H0/2),0);for(let j=0;j<3;j++){const b=W0*[.5,.26,.12][j];G.al([.26,.24,.14][j]);x.drawImage(G.gl[j<2?1:0],L-b,V-H0*.9,b*2,H0*2.8)}x.restore();x.globalAlpha=1;G.glow(1,w/2,V+H0*.415,W0*.34,W0*.34,.35+.12*Math.sin(t*5));G.glow(0,w/2,V+H0*.415,W0*.09,W0*.09,.8);x.restore();
 G.fill('#fff1cf',G.calm?.1*F.hit(u,0,.2):.45*F.hit(u,0,.12));G.fill('#000',F.ss(t,5.75,5.98))};
A.award=(t,d)=>{if(t>=N.CERT){plate(t);if(t>N.CERT+.2&&W.HALL)W.HALL.step();return}const x=G.x,fu=F.ss(t,N.FULL,N.FULL+.18);G.view(C.award,t,2.5*F.hit(t,N.FULL,.3),0);stage();
 // sötét színpad; a reflektorok csóvájában a teljes fényű kép
 if(fu<1){x.fillStyle='#050203';G.al(.93*(1-fu));x.fillRect(-300,-900,2100,2300);x.globalAlpha=1;for(let k=0;k<N.SPOT.length;k++){const s=N.SPOT[k],u=t-s[0];if(u<=0)continue;const a=(1-fu)*(u<.06?.5:u<.1?.2:1);for(let j=0;j<5;j++){x.save();beam(s,20-j*7);x.clip();G.al(a*[.12,.18,.28,.42,.7][j]);stage();x.restore()}/* puha szélű csóva: egyre szűkebb, egyre erősebb rétegek */x.save();beam(s,8);x.clip();x.globalCompositeOperation='lighter';G.al(.3*a);x.drawImage(G.gl[1],s[2]-s[3]*1.5,-250,s[3]*3,1150);x.restore();x.globalAlpha=1;G.glow(1,s[2],N.FLOOR,s[3]*1.35,60,.4*a);G.dust(12,s[2]-s[3],100,s[2]+s[3],690,t,2.4,.6*a,k*31)}}
 // Gro'Mor pikkelye Lina két kezében: a harmadik reflektornál éled fel
 {const c=N.CRY,u=F.ss(t,N.SPOT[2][0],N.SPOT[2][0]+.4),p=.8+.2*Math.sin(t*4.4);if(u>0){G.glow(3,c[0],c[1],64,78,.7*u*p);G.glow(1,c[0],c[1],130,130,.3*u*p);G.glow(4,c[0],c[1]-8,16,26,.5*u*p)}}
 // Max érmének és a pikkelynek a csillanása
 for(let k=0;k<N.SPOT.length;k++){const s=N.SPOT[k];A.star(N.MEDAL[k*2],N.MEDAL[k*2+1],16,F.win(t,s[0]+.22,s[0]+.32,s[0]+.38,s[0]+.56));if(fu>0)A.star(N.MEDAL[k*2],N.MEDAL[k*2+1],20,F.win(t,3.2+.17*k,3.3+.17*k,3.36+.17*k,3.55+.17*k))}
 // a közönség elöl: háttal, sötétben; a teljes fénynél felugrik
 const i=G.I.fg,jp=F.ss(t,N.FULL,N.FULL+.25);if(i)for(let k=0;k<13;k++){const a=N.AT['p'+(3+k)],s=1.95+.35*h(k),X=-110+k*122+30*h(k+4),V=752+46*(k&1)+150*(1-jp)*.5-Math.abs(Math.sin(t*(4.6+1.4*h(k+2))+k))*30*jp;x.drawImage(i,a[1],a[2],a[3],a[4],X,V,a[3]*s,a[4]*s);x.fillStyle='#070304';x.fillRect(X,V+a[4]*s-20,a[3]*s,400)}
 if(t>N.FULL)A.confetti((t-N.FULL)*1.3+.4);G.fill('#fff1cf',G.calm?0:.3*F.hit(t,N.FULL,.12));G.fill('#000',1-F.ss(t,0,.2))};
})(window);
