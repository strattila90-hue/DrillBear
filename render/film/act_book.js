/* DrillBear™ – a kisfilm 1. felvonása: műhely éjjel, a régi könyv életre kel (1–2. kép). */
(function(W){
'use strict';
const F=W.FTL,G=W.FSTG,D=W.FILM,C=D.CAM,A=W.FSC;
// a lávacsatorna útja a könyvben: a kráter szájától a magig
const LV=[307,104,308,140,309,175,307,205,312,225,322,250,332,280,345,310,352,340,390,404];
const lava=(u,k)=>{const n=LV.length/2-1,q=F.cl(u,0,1)*n,i=Math.min(n-1,q|0),f=q-i;return LV[i*2+k]+(LV[i*2+2+k]-LV[i*2+k])*f};
// a lámpa fénye: kattanás, hunyorgás, égés
const lit=t=>t<.6?0:t<.68?.9:t<.8?.12:t<.9?.8:t<.98?.25:F.cl(.7+(t-.98)*.6,0,1)*(1-.05*Math.max(0,F.n1(t*21)));
A.face=(n,x,y,t,b)=>{const p=(t-b);if(p<0||p>.15)return;const q=G.x;q.fillStyle='#d68d63';q.fillRect(x[0],x[1],x[2],x[3]);q.fillRect(y[0],y[1],y[2],y[3]);q.fillStyle='#1d120d';q.fillRect(x[0],x[1]+x[3]-1.6,x[2],1.8);q.fillRect(y[0],y[1]+y[3]-1.6,y[2],1.8)};
A.lit=lit;
A.lamp=t=>{const x=G.x,L=lit(t),br=1+.0045*Math.sin(t*2.1);G.view(C.lamp,t,0,0);const px=(G.V[1]-398)*.035,py=(G.V[2]-60)*.02;
 G.im('ws',0,-372);G.sp('lamp',0,0);G.sp('br',px*.6,py*.4);G.sp('hl',px*.6,py*.4);
 x.fillStyle='#000';G.al(.34);x.beginPath();x.ellipse(290+px,488,118,13,0,0,7);x.fill();x.globalAlpha=1;
 x.save();x.translate(px,py+506);x.scale(1,br);x.translate(0,-506);G.sp('m1',0,0);A.face(0,[276,173.5,7,9.5],[302,175.5,7,9],t,2.75);x.restore();
 // a könyvből derengő fény
 const g=F.ss(t,3.2,4.7);G.glow(1,330+px,250,150,120,.42*g);G.glow(0,296+px,190,60,60,.3*g*(.8+.2*F.n1(t*9)));
 x.save();G.scr();G.al(1-L);x.fillStyle='#04060c';x.globalAlpha=(1-L)*.94;x.fillRect(0,0,G.w,G.h);x.restore();
 G.glow(0,398,-146,70*L+1,46*L+1,.95*L);G.glow(0,398,40,190,330,.13*L);
 G.dust(56,250,-90,560,440,t,2.1,.62*L,3)};
A.book=t=>{const x=G.x;const rum=F.ss(t,1,1.4)*(1-F.ss(t,3.2,4));G.view(C.book,t,2.2*rum,0);G.im('bk',0,0);
 const u=F.ss(t,1.05,3.35),fy=lava(u,1),fx=lava(u,0),a=D.AT.lava,i=G.I.fa,lit=F.ss(t,.85,1.2);
 // láva: a kráterből lefelé izzik fel
 if(i&&lit>0){const cut=F.cl(fy-a[6]+6,4,a[4]);x.globalAlpha=lit;x.drawImage(i,a[1],a[2],a[3],cut,a[5],a[6],a[3],cut);for(let k=0;k<6;k++){const y=cut+k*5;if(y+5>a[4])break;x.globalAlpha=lit*(1-(k+1)/7);x.drawImage(i,a[1],a[2]+y,a[3],5,a[5],a[6]+y,a[3],5)}
  x.globalAlpha=1}
 const pl=.8+.2*Math.sin(t*9);G.glow(2,307,96,60,46,lit*.7*pl);G.glow(1,fx,fy,54,54,lit*.75);const core=F.ss(t,2.9,3.6);G.glow(2,390,398,170,130,core*.6*pl);G.glow(1,390,398,110,90,core*.8*pl);
 // kitörés: szikra és füst
 for(let k=0;k<9;k++){const p=((t-.9)*.55+k/9)%1;if(t>.9+k*.12)G.puff(2,307+F.n1(k*5+t*.4)*10+p*34*(k%2?1:.4),88-p*78,12+k%3*5,p,.75*lit)}
 if(t>.9)G.spark(16,307,90,t-.9,120,150,-2.5,-.6,1.6,5);
 // a kéz: a kráterhez ér, majd végigköveti a csatornát
 const m=F.ss(t,.3,.95),out=F.in3(F.seg(t,3.3,4.1)),hx=F.lerp(505,fx+4,m)+out*150+F.n1(t*1.7)*2,hy=F.lerp(290,fy+5,m)+out*170+F.n1(t*1.9+9)*2;
 x.fillStyle='#000';G.al(.22*(1-out));x.beginPath();x.ellipse(hx+26,hy+26,30,14,.7,0,7);x.fill();x.globalAlpha=1;G.sp('h2',hx-503,hy-288);
 G.fill('#ffb040',F.in3(F.seg(t,3.9,4.75))*.96)};
})(window);
