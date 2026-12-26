/* DrillBear™ – a kisfilm: találkozás Gro'Mor-ral a sötétben (v7.82). Sosem látszik egészben: a mag körül a szívverés fénye villantja fel (coil),
   a láva fölött csak a sziluettje magasodik (rise), közelről a gép lámpája tapogatja, amíg a lehelete el nem oltja (maw). A szeme csak az eye jelenetben nyílik ki. */
(function(W){
'use strict';
const F=W.FTL,G=W.FSTG,D=W.FILM,C=D.CAM,A=W.FSC,R=W.GROMOR,h=F.h,PI2=Math.PI*2;
// a barlang képe; a láva és fölötte a forró levegő soronként hullámzik
const cave=(t,k)=>{const x=G.x,i=G.I.gb;G.im('gb',0,0);if(i)for(let y=694;y<890;y+=7)x.drawImage(i,0,y,782,7,Math.sin(y*.11+t*3.1)*k+Math.sin(y*.047-t*1.7)*k,y,782,7);
 G.glow(1,390,800,420,120,.12+.05*Math.sin(t*2.3));G.glow(1,512,990,26,26,.5+.2*F.n1(t*17));for(let j=0;j<6;j++){const p=(t*.42+j/6)%1;G.puff(2,264+26*Math.sin(j*2+t)*p-46*p,966-120*p,15+20*p,p,.55)}};
// szívverés 1,2 mp-enként, a zene dobbanásaival (audio/filmnotes.js)
const beat=t=>F.hit((t+6)%1.2,0,.3)+.6*F.hit((t+5.72)%1.2,0,.26);
// a mag körül: fekete csend; minden dobbanásra egy pillanatra előtűnik, mi fekszik körülötte; a parányi szikra a gép, a végén az is kialszik
A.coil=(t,d)=>{const x=G.x,hb=beat(t)*(1-F.ss(t,3.9,4)),q=F.ss(t,.2,4.6),so=1-F.ss(t,4.25,4.32);G.view(C.coil,t,2*F.hit(t,3.05,.5),0);G.im('gc',0,0);G.gromorHead(408,580-3*hb,.58,.02*Math.sin(t*1.1),0,0,0,t);
 G.glow(1,450,440,400,400,.16*hb);x.fillStyle='#040305';G.al(.95-.7*Math.min(1,hb));x.fillRect(-900,-900,2700,2700);x.globalAlpha=1;G.glow(1,450,440,330,330,.05+.05*hb);
 const X=F.lerp(700,500,q),Y=F.lerp(20,280,q);x.strokeStyle='#ffd9a0';x.lineWidth=1.2;for(let k=0;k<8;k++){G.al(.45*so*(1-k/8));x.beginPath();x.moveTo(X+k*7,Y-k*9.4);x.lineTo(X+k*7+7,Y-k*9.4-9.4);x.stroke()}x.globalAlpha=1;G.glow(0,X,Y,17,17,.9*so);G.glow(1,X,Y,60,60,.22*so);x.fillStyle='#fff6da';G.al(so);x.fillRect(X-1.3,Y-1.3,2.6,2.6);x.globalAlpha=1;
 G.dust(34,40,60,860,860,t+6,2,.45,23,'#ffb45a');G.fill('#000',Math.max(1-F.ss(t,0,.5),F.ss(t,4.3,4.5)))};
// a láva fölött: a köd mögött lassan felmagasodik valami; a dobbanások háttérfénye rajzolja ki, aztán a gép lámpái kialszanak
A.rise=(t,d)=>{const x=G.x,wd=F.ss(G.w/G.h,.72,1.45),sc=1.02-.4*wd,by=y=>R.LAKE+(y-R.LAKE)*sc,up=F.ss(t,.9,4.5),y0=R.LAKE,hb=t>2.8?beat(t):.35*beat(t),fl=F.hit(t,5.4,.75),bk=.07+.2*Math.min(1,hb)*up+.5*F.hit(t,4.65,.3)+.95*fl,lamp=(1-F.ss(t,5.95,6.05))*(1-.55*F.win(t,3,3.04,3.1,3.2)-.6*F.win(t,4.2,4.24,4.32,4.44)-.7*F.win(t,5.4,5.45,5.55,5.7));
 G.view(C.rise,t,.8*up+6*F.hit(t,5.4,.6),0);cave(t,1);G.scr();x.globalCompositeOperation='multiply';x.fillStyle='#3b2a2a';G.al(.94);x.fillRect(0,0,G.w,G.h);G.nor();G.view(C.rise,t,.8*up+6*F.hit(t,5.4,.6),0);
 G.glow(1,400,by(330),430,430*sc,bk);G.glow(1,370,by(260),260,260*sc,.5*bk);
 const s=G.gromorDark();if(s&&up>0){x.save();x.beginPath();x.rect(-200,-600,1200,600+y0);x.clip();x.translate(430,y0);x.scale(sc,sc);x.translate(-440+5*Math.sin(t*.8),-y0+700*(1-up)+3*Math.sin(t*2.1));x.drawImage(s,0,0);x.restore()}
 // ködfal a nyak előtt: csak a szarvak és a fej körvonala dereng elő, a teste a homályban marad
 if(up>0)for(let k=0;k<54;k++){const v=(k%9)/8,p=(t*.022*(k&1?1:-1)+h(k)+9)%1,W0=(300+160*h(k+2))*sc,Y=F.lerp(y0+20,by(410),v);x.globalAlpha=F.cl(up*(.5-.2*v)*Math.sin(p*Math.PI),0,1);x.drawImage(G.pf[k%4?2:1],-120+1040*p-W0/2,Y-W0*.3,W0,W0*.6)}x.globalAlpha=1;
 // köd a tó fölött
 G.glow(1,470,y0,330,46,(.3+.3*bk)*up);for(let k=0;k<26;k++){const p=(t*.06+k/26+h(k)*.07)%1;x.globalAlpha=F.cl(.42*Math.sin(p*Math.PI),0,1);x.drawImage(G.pf[k%3?2:1],-160+1100*p-100,y0-78+60*h(k+4),200,96)}x.globalAlpha=1;
 G.glow(0,512,990,70,56,.75*lamp);G.glow(1,560,900,190,130,.34*lamp);
 G.dust(30,140,300,700,1000,t+3,2.6,.5,17,'#ffae4a');G.fill('#000',Math.max(1-F.ss(t,0,.6),F.ss(t,6,6.6)))};
// a gép sötét alakja: a játék gépének képéből egyszer készül
let DK=null;const dark=()=>{if(DK||typeof document==='undefined')return DK;const a=D.AT.d7,i=G.I[a[0]],c=document.createElement('canvas');c.width=a[3];c.height=a[4];const q=c.getContext('2d');if(!i||!q)return null;q.drawImage(i,a[1],a[2],a[3],a[4],0,0,a[3],a[4]);q.globalCompositeOperation='source-atop';q.fillStyle='rgba(8,6,7,.55)';q.fillRect(0,0,a[3],a[4]);return DK=c};
G.fr.push(()=>{if(DK)DK.width=DK.height=0;DK=null});
// közelről: hol jár a fény a fejen (idő, x, y a fej képpontjaiban); aztán a zene négy ütésére négy részlet
const WAY=[0,125,105, .5,205,190, .95,300,250, 1.35,262,372],HIT=[1.8,425,125, 2.4,110,290, 3,286,385, 3.6,386,290];
A.maw=(t,d)=>{const x=G.x,w=G.w,H=G.h,k=(w>H?Math.max(w*.72,H*1.5):Math.max(w*1.25,H*.62))/570,z=Math.min(w,H)/390,ro=.02*Math.sin(t*1.2),br=F.win(t,.2,1.1,1.3,1.7),lamp=F.ss(t,.05,.35)*(1-F.ss(t,1.36,1.46)),r=G.calm?0:5*F.hit(t,1.4,.9)*z,cx=w/2+F.n1(t*31)*r,cy=H*.62+F.n1(t*37+9)*r;
 let i=0;while(i+3<WAY.length-3&&t>=WAY[i+3])i+=3;const u=F.ss(t,WAY[i],WAY[i+3]);let lx=WAY[i+1]+(WAY[i+4]-WAY[i+1])*u,ly=WAY[i+2]+(WAY[i+5]-WAY[i+2])*u,a=lamp*(.93+.07*F.n1(t*23)),rad=165*k*.8,hit=false;
 for(let j=0;j<HIT.length;j+=3)if(t>=HIT[j]&&t<HIT[j]+.6){lx=HIT[j+1];ly=HIT[j+2];a=F.hit(t,HIT[j],.42)*(G.calm?.55:1);rad=(185+j*7)*k*.8;hit=true}
 if(t>=4)a=0;const X=cx+(lx-285)*k,Y=cy+(ly-260)*k;G.scr();x.fillStyle='#070608';x.fillRect(0,0,w,H);
 if(a>.01){x.imageSmoothingEnabled=true;G.gromorHead(cx,cy+92*k,k*(1+.012*br),ro,0,0,0,t);G.scr();G.glow(hit?1:0,X,Y,rad*1.25,rad*1.25,(hit?.34:.3)*a);G.hole(X,Y,rad,1);G.fill('#070608',1-a)}
 // a lehelet: gőz az orrlyukból a lámpa felé, ez oltja el
 if(t>1&&t<3.4){G.scr();for(let j=0;j<40;j++){const p=F.seg(t,1.04+.7*h(j),1.9+1.4*h(j+3)),q=j&1?1:-1;G.puff(0,cx+(q*42+q*150*p*h(j+5))*k,cy+(105-(70+330*h(j+8))*p)*k,(16+66*p)*z,p,.26)}}
 // a gép fölül, orrával a sötét felé: az ő lámpája adja a fényt
 const m=dark();if(m){const s=Math.min(H*.24/529,w*.22/150),v=Math.max(lamp,hit&&t<4?.8*a:0);G.scr();if(v>.01){x.save();x.translate(w/2+F.n1(t*29)*r*.5,-30*s);G.al(v);x.drawImage(m,-80*s,0,150*s,529*s);x.restore();x.globalAlpha=1}G.glow(0,w/2,488*s,30*z,22*z,.85*lamp);G.glow(1,w/2,500*s,90*z,90*z,.25*lamp)}
 G.fill('#000',Math.max(1-F.ss(t,0,.12),F.ss(t,4,4.2)))};
})(window);
