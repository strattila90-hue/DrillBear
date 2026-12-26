/* DrillBear™ – a kisfilm 1. felvonása: műhely éjjel, a régi könyv életre kel (1–2. kép). */
(function(W){
'use strict';
const F=W.FTL,G=W.FSTG,D=W.FILM,C=D.CAM,A=W.FSC;
// a lávacsatorna útja a könyvben: a kráter szájától a magig
const LV=[307,104,308,140,309,175,307,205,312,225,322,250,332,280,345,310,352,340,390,404];
const lava=(u,k)=>{const n=LV.length/2-1,q=F.cl(u,0,1)*n,i=Math.min(n-1,q|0),f=q-i;return LV[i*2+k]+(LV[i*2+2+k]-LV[i*2+k])*f};
// a lámpa fénye: kattanás, hunyorgás, égés
const lit=t=>t<.6?0:t<.68?.9:t<.8?.12:t<.9?.8:t<.98?.25:F.cl(.7+(t-.98)*.6,0,1)*(1-.05*Math.max(0,F.n1(t*21)));
// pislogás: félig csukott (h) és csukott (c) szem, az arc saját bőréből; első használatkor készül el (helyek: data/film.js LID)
for(const n in D.LID){const r=D.LID[n].R;for(const k of'hc')D.AT[n+k]=[n+k,0,0,r[2],r[3],r[0],r[1]]}
const lid=(n,k)=>{const{R,E,S,c}=D.LID[n],a=D.AT[n],I=G.I[a[0]],sx=a[1]-a[5],sy=a[2]-a[6],v=document.createElement('canvas'),q=v.getContext('2d');v.width=R[2];v.height=R[3];q.drawImage(I,sx+R[0],sy+R[1],R[2],R[3],0,0,R[2],R[3]);q.translate(-R[0],-R[1]);
 for(const e of E){const l=e[1]+Math.round(e[3]*(k==='c'?.66:.4));q.drawImage(I,sx+S[0],sy+S[1],S[2],S[3],e[0],e[1],e[2],k==='c'?e[3]:l-e[1]);q.fillStyle='#78341a';for(let y=e[1];y<l;y++){const z=(y-e[1])/(l-e[1]),i=Math.round((1-z)*3);q.globalAlpha=.17*z;q.fillRect(e[0]+i,y,e[2]-2*i,1)}q.globalAlpha=1;q.fillStyle='#2b130b';for(let x=0;x<e[2];x++){const u=(x+.5)/e[2]*2-1;q.fillRect(e[0]+x,Math.round(l+c*(k==='c'?1:.5)*(.5-u*u)),1,2)}}return v};
// n alak b másodperckor pislog: a rajzolandó szemhéj neve, vagy üres
A.lids=(n,t,b)=>{const p=t-b;if(!(p>=0&&p<.16))return'';const k=p<.04||p>.115?'h':'c',id=n+k;if(!G.I[id])G.I[id]=lid(n,k);return id};
A.lit=lit;
// a mélyből jövő szívverés (kettős dobbanás 1,2 mp-enként): 0–1; a lámpa minden dobbanásra megremeg
const thump=t=>{const q=((t%1.2)+1.2)%1.2;return t<1.4?0:F.hit(q,.05,.14)+.7*F.hit(q,.32,.14)};A.thump=thump;
// a borító aranyozott jele: Gro'Mor szarvas feje (data/gromor.js HEAD), a lap dőléséhez igazítva
let EM=null;G.fr.push(()=>{EM=null});
const emblem=L=>{const x=G.x,H=W.GROMOR.HEAD,w=H[0].length,n=H.length;if(!EM){EM=document.createElement('canvas');EM.width=w+2;EM.height=n+2;const q=EM.getContext('2d');for(let y=0;y<n;y++)for(let c=0;c<w;c++){const v=+H[y][c];if(!v)continue;q.fillStyle='#2a120a';q.fillRect(c,y,3,3)}for(let y=0;y<n;y++)for(let c=0;c<w;c++){const v=+H[y][c];if(!v)continue;q.fillStyle=v>7?'#ffe08a':v>4?'#d9a441':v>2?'#a8742a':'#6d4418';q.fillRect(c+1,y+1,1,1)}}
 const D0=D.EMBLEM;x.save();x.translate(D0[0],D0[1]);x.transform(1,D0[3],D0[4],1,0,0);x.fillStyle='#5e2f1e';G.al(.92);x.beginPath();x.ellipse(0,0,23,24,0,0,7);x.fill();x.globalAlpha=1;x.scale(D0[2],D0[2]);const o=x.imageSmoothingEnabled;x.imageSmoothingEnabled=false;x.drawImage(EM,-(w+2)/2,-(n+2)/2);x.imageSmoothingEnabled=o;x.restore()};
A.emblem=emblem;
A.lamp=t=>{const x=G.x,L=lit(t),br=1+.0045*Math.sin(t*2.1);G.view(C.lamp,t,0,0);const px=(G.V[1]-398)*.035,py=(G.V[2]-60)*.02,hb=thump(t);
 G.im('ws',0,-372);G.sp('lamp',0,0);G.sp('br',px*.6,py*.4);G.sp('hl',px*.6,py*.4);
 x.fillStyle='#000';G.al(.34);x.beginPath();x.ellipse(290+px,488,118,13,0,0,7);x.fill();x.globalAlpha=1;
 x.save();x.translate(px,py+506);x.scale(1,br);x.translate(0,-506);G.sp('m1',0,0);emblem(L);const ey=A.lids('m1',t,2.75);if(ey)G.sp(ey,0,0);x.restore();
 // a könyvből derengő fény
 const g=F.ss(t,3.2,4.7);G.glow(1,330+px,250,150,120,.42*g);G.glow(0,296+px,190,60,60,.3*g*(.8+.2*F.n1(t*9)));
 x.save();G.scr();G.al(1-L);x.fillStyle='#04060c';x.globalAlpha=(1-L)*.94;x.fillRect(0,0,G.w,G.h);x.restore();
 G.fill('#04060c',.34*hb*L);G.glow(0,398,-146,70*L+1,46*L+1,.95*L*(1-.5*hb));G.glow(0,398,40,190,330,.13*L);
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
 // a mag izzásában egy pillanatra két szem nyílik: sötét, ferde szemgödör, benne izzó rés
 const wz=F.win(t,3.15,3.5,4.3,4.7);if(wz>0){for(let k=-1;k<=1;k+=2){x.save();x.translate(390+k*15,391);x.scale(k,1);x.rotate(-.34);x.fillStyle='#5a1204';G.al(.5*wz);x.beginPath();x.moveTo(-10,2);x.quadraticCurveTo(0,-9,12,-3);x.quadraticCurveTo(4,7,-10,2);x.fill();x.fillStyle='#1c0502';G.al(.92*wz);x.beginPath();x.moveTo(-7.5,1.4);x.quadraticCurveTo(0,-5.4,9,-2);x.quadraticCurveTo(3,4.6,-7.5,1.4);x.fill();x.fillStyle='#ff9a1e';x.beginPath();x.ellipse(1,-.6,2.5,2.7*wz,0,0,7);x.fill();x.fillStyle='#1c0502';x.fillRect(.6,-3*wz,.9,4.8*wz);x.restore()}x.globalAlpha=1}
 // a kéz: a kráterhez ér, majd végigköveti a csatornát
 const m=F.ss(t,.3,.95),out=F.in3(F.seg(t,3.3,4.1)),hx=F.lerp(505,fx+4,m)+out*150+F.n1(t*1.7)*2,hy=F.lerp(290,fy+5,m)+out*170+F.n1(t*1.9+9)*2;
 x.fillStyle='#000';G.al(.22*(1-out));x.beginPath();x.ellipse(hx+26,hy+26,30,14,.7,0,7);x.fill();x.globalAlpha=1;G.sp('h2',hx-503,hy-288);
 G.fill('#ffb040',F.in3(F.seg(t,3.9,4.75))*.96)};
})(window);
