/* DrillBear™ – a zárófilm: menekülés a mag elől (chase) és emelkedés a rétegeken át (climb). A gép orral fölfelé fúr: a kőzet a képen lefelé vonul el
   mellette, és a mélyebb rétegek után jönnek a sekélyebbek. Számok: data/filmfin.js. */
(function(W){
'use strict';
const F=W.FTL,G=W.FSTG,D=W.FILM,N=D.FIN,C=N.CAM,A=W.FSC,h=F.h,PI2=Math.PI*2,Y=W.FPH;
const beat=(t,T)=>{let m=0;for(let i=0;i<T.length;i++)m=Math.max(m,F.hit(t,T[i],.3)*(i&1?.6:1));return m};
const HB=[1.2,1.48,2.4,2.68,3.3,3.58,4.2,4.48];
// szabálytalan, forgó kő: sötét körvonal, árnyékos test, világos lap (a képen fölül, a járat fordított rendszerében alul)
const rock=(X,V,r,e,a)=>{const x=G.x;for(let j=0;j<3;j++){const q=j===0?r*1.22:j===1?r:r*.62,o=j===2?r*.24:0;x.fillStyle=j===0?'#0c0706':j===1?(h(e+4)>.5?'#33221a':'#4a3326'):(h(e+4)>.5?'#5b4030':'#7c5a42');x.beginPath();for(let k=0;k<7;k++){const n=k*.8976+a,m=q*(.74+.36*h(e+k*3));x.lineTo(X+Math.cos(n)*m*1.12,V+o+Math.sin(n)*m*.86)}x.closePath();x.fill()}};
// fordított járat: a gép orral fölfelé, alatta (a képen lent) a láva; v: a láva magassága 0–1
const shaft=(t,ty,z,sc,v,bh)=>{const x=G.x,w=G.w,H=G.h,k=G.dp,cx=w/2,hw=70*z,sh=G.calm?0:3.2*z,ox=F.n1(t*31)*sh,oy=F.n1(t*37+9)*sh,wl=(q,s)=>cx+s*(hw+F.fb((q+sc)/z*.05+s*20)*9*z);
 x.setTransform(-k,0,0,-k,(w+ox)*k,(H+oy)*k);G.strata(ty,z,sc,0,1);if(bh){bh(t,z);x.setTransform(-k,0,0,-k,(w+ox)*k,(H+oy)*k)}
 x.fillStyle='#0d0907';x.beginPath();x.moveTo(wl(-20,-1),-20);for(let q=-20;q<ty-96*z;q+=7*z)x.lineTo(wl(q,-1),q);x.lineTo(cx,ty+3*z);for(let q=ty-96*z;q>-20;q-=7*z)x.lineTo(wl(q,1),q);x.closePath();x.fill();
 // láva a járatban, a gép nyomában
 if(v>0){const Q=v*(ty-430*z);x.save();x.clip();x.fillStyle='#c8380c';x.beginPath();x.moveTo(-30,-30);for(let X=cx-hw*1.4;X<=cx+hw*1.4;X+=6*z)x.lineTo(X,Q+F.fb(X/z*.05+t*2.3)*26*z);x.lineTo(w+30,-30);x.fill();x.fillStyle='#ffb040';for(let q=0;q<26;q++){const p=(t*(.6+.5*h(q))+h(q+3))%1,s=(3+9*h(q+5))*z;G.al((1-p)*.9);x.fillRect(cx+(h(q+1)-.5)*hw*2,Q-20*z+p*150*z*h(q+2),s,s*.7)}x.restore();x.globalAlpha=1;G.glow(2,cx,Q,230*z,190*z,.8);G.glow(1,cx,Q,120*z,110*z,.7)}
 x.strokeStyle='#ff7a2a';x.lineWidth=2.4*z;G.al(.5);x.beginPath();x.moveTo(wl(ty-150*z,-1),ty-150*z);x.lineTo(wl(ty-96*z,-1),ty-96*z);x.lineTo(cx,ty+3*z);x.lineTo(wl(ty-96*z,1),ty-96*z);x.lineTo(wl(ty-150*z,1),ty-150*z);x.stroke();x.globalAlpha=1;
 const s=.86*z;x.save();x.translate(cx+F.n1(t*43)*1.4*z,ty);x.scale(s,s);x.translate(-398,-480);G.rig(0,0,t);G.glow(1,398,462,96,112,.7);G.glow(0,398,480,44,40,1);G.glow(1,331,392,30,30,.8);G.glow(1,465,392,30,30,.8);G.glow(0,398,264,26,26,.6);G.spark(60,398,476,t+3,420,-260,-2.9,-.24,2.6,31);x.restore();
 for(let q=0;q<14;q++){const p=(t*1.6+q/14)%1;G.puff(q&1,cx+(h(q)-.5)*80*z,ty-470*z-p*300*z,(18+20*h(q+2))*z,p,.35)}
 // lehulló kövek (a fordított képen fölfelé gyorsulnak)
 for(let q=0;q<46;q++){const T=.5+.4*h(q),u=t+h(q+2),cc=Math.floor(u/T),p=u-cc*T,e=q*3+cc*7,r=(3+9*h(e+3)+(q%6?0:13))*z;if(p<.12)continue;rock(cx+(q%6?(h(e)-.5)*90:h(e)>.5?66:-66)*z+(h(e+1)-.5)*620*z*p,ty-20*z-160*z*p-900*z*p*p,r,e,p*(4*h(e+5)-2))}};
// a kőzet mögött, a gép alatt: Gro'Mor nem üldözi őket – a mag köré tekeredett teste lassan a mélybe húzódik, amíg a járat beomlik
const behind=(t,z)=>{const u=t-1.8,x=G.x,w=G.w,H=G.h,i=G.I.gc,hb=beat(t,HB),ex=F.win(u,.1,.6,1.9,2.8);G.scr();x.globalCompositeOperation='multiply';x.fillStyle='#4a241c';G.al(.86);x.fillRect(0,0,w,H);G.nor();if(ex<=0||!i)return;
 const s=Math.max(w,H)/900*(1.5-.2*u),X=w/2-450*s+14*Math.sin(t*.7),V=H*.62-430*s+H*.13*u;x.globalCompositeOperation='lighter';G.al(ex*(.4+.12*hb));x.drawImage(i,X,V,i.width*s,i.height*s);G.nor()};
// a mag sötétjében újra dobban valami; a két szem még utánuk néz, aztán békésen lecsukódik; a gép orral fölfelé menekül a beomló járat és a láva elől
const K=W.GROMOR;
const EY=t=>F.win(t,.05,.4,.95,1.6);
A.chase=(t,d)=>{const x=G.x,w=G.w,H=G.h,z=Math.min(w,H)/390,hb=beat(t,HB);
 if(t<1.8){const q=F.in3(F.seg(t,.35,1.75)),X=F.lerp(500,700,q),V=F.lerp(280,-420,q);G.view(D.CAM.coil,1.2+t*.5,3*F.hit(t,1.2,.5),0);x.save();x.translate(450,440);x.rotate(.16*F.ss(t,.2,1.8));x.translate(-450,-440);G.im('gc',0,0);G.gromorHead(408,580-4*hb,.58,.02,0,EY(t),0,t);x.restore();
  G.glow(1,450,440,420,420,.2*hb);x.fillStyle='#040305';G.al(.88-.5*Math.min(1,hb));x.fillRect(-900,-900,2700,2700);x.globalAlpha=1;
  const e=EY(t);if(e>0){x.save();x.translate(450,440);x.rotate(.16*F.ss(t,.2,1.8));x.translate(-450,-440);for(let i=0;i<4;i+=2){const X=408+(K.EYES[i]-K.HINGE[0])*.58,Y=580-4*hb+(K.EYES[i+1]-K.HINGE[1])*.58;G.glow(1,X,Y,46,32,.42*e);G.glow(0,X,Y,14,9,.4*e)}x.restore()}// mindkét szem egyformán, a szem helyén izzik
  x.strokeStyle='#ffd9a0';x.lineWidth=1.4;for(let k=0;k<9;k++){G.al(.6*F.ss(t,.35,.7)*(1-k/9));x.beginPath();x.moveTo(X-k*5*q,V+k*14*q);x.lineTo(X-k*5*q-5*q,V+k*14*q+14*q);x.stroke()}x.globalAlpha=1;G.glow(0,X,V,20,20,.95);G.glow(1,X,V,66,66,.3);x.fillStyle='#fff6da';x.fillRect(X-1.5,V-1.5,3,3);G.dust(34,40,60,860,860,t+6,2,.5,23,'#ffb45a');G.fill('#000',Math.max(1-F.ss(t,0,.4),F.ss(t,1.72,1.8)));return}
 const u=t-1.8,ty=H*(H>w?.6:.72)+F.n1(t*3)*4;shaft(t,ty,z,(u*620+u*u*150-5200)*z,.28+.5*F.ss(u,.1,1.5)-.34*F.ss(u,1.9,2.8),behind);
 G.scr();x.globalCompositeOperation='lighter';G.al(.35+.25*hb);x.drawImage(G.gl[2],-w*.35,H*.62,w*1.7,H*.9);G.nor();G.fill('#fff1cf',G.calm?0:.2*F.hit(u,0,.08));G.fill('#000',F.ss(t,4.3,4.75))};
// emelkedés: a rétegek fordított sorrendben maradnak el, a mélység izzása lent marad, fentről hűvös fény szűrődik
A.climb=(t,d)=>{const x=G.x,w=G.w,H=G.h,z=Math.min(w,H)/390,ty=H*(H>w?.62:.74)+F.n1(t*3)*4,up=F.ss(t,1.8,3.6),n=D.ROCK.length*560*z;shaft(t,ty,z,F.lerp(60*z,n*.98,F.seg(t,0,3.6)*.55+.45*F.sm(F.seg(t,0,3.6))),0);G.scr();
 x.globalCompositeOperation='lighter';G.al(.6*(1-up));x.drawImage(G.gl[2],-w*.35,H*.5,w*1.7,H*1.1);G.al(.5*up);x.drawImage(G.gl[3],-w*.4,-H*.5,w*1.8,H*.9);x.fillStyle='#ffd9a0';for(let q=0;q<26;q++){const V=(h(q)*H*1.6+t*(1700+1400*h(q+3))*z)%(H*1.6)-H*.3,X=h(q+5)*w;if(Math.abs(X-w/2)<70*z)continue;G.al(.15);x.fillRect(X,V,1.6*z,(70+120*h(q+7))*z)}G.nor();
 G.fill('#fff1cf',Math.max(G.calm?0:.24*F.hit(t,0,.08),0));G.fill('#000',F.ss(t,3.35,3.58))};
})(window);
