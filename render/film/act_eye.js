/* DrillBear™ – a kisfilm 7. felvonása: valami kinyitja a szemét odalent. */
(function(W){
'use strict';
const F=W.FTL,G=W.FSTG,D=W.FILM,C=D.CAM,A=W.FSC,P=W.PIX,L=D.PAL,h=F.h;
const EYE=[0x040305,0x1a0a08,0x471307,0x8e2a08,0xd45a0e,0xffa125,0xffdf74,0xfffbe2],ROC=[0x040305,0x0d0b10,0x1b1720,0x2e2831,0x4a4148,0x76685f,0xb09a7c,0xf2dfb4];
// a szivárványhártya rajzolata méretenként egyszer számolódik ki
let IR=null,iw=0,ih=0;const iris=(R,cx,cy,u)=>{const w=P.w,H=P.h;if(IR&&iw===w&&ih===H)return IR;iw=w;ih=H;IR=new Float32Array(w*H);for(let y=0,i=0;y<H;y++)for(let x=0;x<w;x++,i++){const ex=(x-cx)/u,ey=(y-cy)/u,e=Math.sqrt(ex*ex+ey*ey)*u/R;if(e<1){const an=Math.atan2(ey,ex),fb=F.n1(an*15+3)*.6+F.n1(an*37+e*3)*.4;IR[i]=66*fb-90*Math.pow(e,5)+F.n1(e*13+fb*2)*16}else{const s=F.n1(ex*.09+Math.sin(ey*.2)*2+7);IR[i]=54-52*(e-1)+(Math.abs(s)<.09?34:0)}}return IR};
// a szem helye és mérete a képernyőn a jelenet végén (a zárórajzhoz); cl: 0–1 a szemhéj lecsukódik (zárójelenet)
const ZEND=1.03*1.10;A.eyeAt=()=>{const u=P.u,w=P.w,H=P.h,k=G.w/w*ZEND;return{u:u*k,cx:G.w/2,cy:G.h/2+H*.07*k,a:Math.min(w*.72,150*u)*k,B:Math.min(62*u,H*.27)*k,R:Math.min(56*u,H*.25)*k,my:G.h/2+(H*.14-H/2)*k}};
A.eye=(t,d,cl)=>{const u=P.u,w=P.w,H=P.h,cx=P.cx,cy=P.cy+H*.07,op=F.out3(F.seg(t,1.8,2.7))*(1-.92*F.win(t,3.42,3.5,3.52,3.66))*(1-(cl||0)),a=Math.min(w*.72,150*u),B=Math.min(62*u,H*.27),R=Math.min(56*u,H*.25),hb=F.hit((t-2.4+6)%.6,0,.1),pw=F.lerp(17,4.2,F.ss(t,2.6,3.2))+1.6*hb,lx=cx+Math.sin(t*1.1)*16*u*(1-F.ss(t,1.5,2)),dr=F.ss(t,0,1.2),mx=cx,my=F.lerp(-26,H*.14,dr),T=P.T,M=P.M,HH=P.HH,I=iris(R,cx,cy,u);
 P.pal(0,ROC,0);P.pal(1,EYE,0);P.all(4,0);
 const lit=F.ss(t,.5,1.1),k1=1/(74*u*74*u),k2=1/(80*u*80*u),dim=lit*(1-.55*op);// pikkelyes bőr, a lámpa fényköre pásztázza
 for(let x=0;x<w;x++){const X=(x-cx)/a,q0=1-X*X,c=q0>0?Math.pow(q0,.8):0,up=(-c*op*.98-(1-op)*.03)*B+cy,lo=(c*op*.86+(1-op)*.03)*B+cy,ex=(x-cx)/u,dx=(x-lx)*(x-lx)*k1,ax=Math.abs(ex);
  for(let y=0,i=x;y<H;y++,i+=w){if(q0>0&&y>up&&y<lo){const ey=(y-cy)/u,e=Math.sqrt(ex*ex+ey*ey)*u/R;let v=I[i];if(e<1){const ew=ey*u/(R*.93),iw2=1-ew*ew,sl=iw2>.02?ax/(pw*Math.sqrt(iw2)):ax/(pw*.14);if(sl<1&&iw2>0)v=2;else{v=150+v+70*Math.max(0,1-(sl-1)*.7)*(1-e*.4);v*=.55+.45*op}}
   const g=(y-up)/u;if(g<11)v*=.28+.065*g;const g2=(lo-y)/u;if(g2<5)v*=.5+.1*g2;T[i]=v;M[i]=1;continue}
  // bőr: pikkelysorok a szemhéj íve mentén, szemhéjredők
  const dy=y-cy+10*u,l0=1-dx-dy*dy*k2,li=l0>0?l0*dim:0,rr=(y<cy?up-y:y-lo)/u,rz=rr/6.5,row=Math.floor(rz),k=ex/(9+row*.35)+(row&1)*.5,kf=Math.floor(k),fx=k-kf,fy=rz-row,ar=(1-(fx*2-1)*(fx*2-1))*.92;let v=fy<ar?26+22*(1-fy)+(HH[(kf*7+row*13)&1023]-.5)*14:8;if(rr<4)v+=16-rr*3;v=v*(.25*lit+.12*op)+li*(46+v*1.75)+op*(rr<26?1-rr/26:0)*34*(fy<ar?1:.3);
   // a pikkelyek közti repedések a szívveréssel izzanak
   if(fy>=ar&&(HH[(kf*5+row*29)&1023]>.68)){v+=(26+70*op+60*hb)*lit*Math.max(0,1-rr/60);T[i]=v;M[i]=1}else{T[i]=v;M[i]=op>.4&&rr<16*op?1:0}}}
 // fénycsillanás és a gép tükörképe a szemben
 if(op>.2){P.dsc(cx-19*u,cy-19*u*op,5.4*u,6.4*u*op,250,1);P.dsc(cx-10*u,cy-10*u*op,1.9*u,2*u*op,225,1);if(pw>8){P.bx(cx-1.6*u,cy-30*u*op,cx+1.6*u,cy-22*u*op,70,1);P.B();P.L(cx-1.8*u,cy-22*u*op);P.L(cx+1.8*u,cy-22*u*op);P.L(cx,cy-16*u*op);P.F(150,1);P.rad(cx,cy-15*u*op,7*u,7*u,70)}}
 // szemfény a sötétben
 P.rad(cx,cy,w*.9,H*.4,40*op);
 // barlangmennyezet és a parányi gép
 for(let x=0;x<w;x++){const y=(16+F.fb(x/u*.05+2)*9+Math.max(0,F.n1(x/u*.21))*15)*u*(1-.3*F.ss(t,1.8,3));for(let j=0;j<y;j++){const i=j*w+x;T[i]=j>y-1.5*u?64:18;M[i]=0}}
  // lámpasugár
 const bl=(1-.5*op)*lit;for(let y=Math.max(0,my|0);y<H;y++){const k=(y-my)/(cy-my),hw=(3+34*k)*u,c=mx+(lx-mx)*k;if(k>1.7)break;for(let x=Math.max(0,(c-hw)|0);x<Math.min(w,c+hw);x++){const q=1-Math.pow((x-c)/hw,2);T[y*w+x]+=34*q*bl*Math.max(0,1-k*.55)}}P.rad(mx,my-2*u,15*u,15*u,150*lit);
 for(let k=0;k<40;k++){const y=(h(k)*H+t*(16+30*h(k+3))*u)%H,x=h(k+7)*w;P.pt(x,y,60+110*h(k+1)*lit,0)}
 const z=1+.10*F.ss(t,2.4,4.4)+.012*hb,sh=(F.win(t,1.2,1.7,2.6,3.2)*3.4+F.hit(t,1.8,.3)*5)*(G.calm?0:1);const ox=F.n1(t*31)*sh,oy=F.n1(t*27+3)*sh,q=1.03*z*G.w/w,x=G.x;G.pix(1.03*z,ox,oy);
 // a gép: a játék saját képe (41 egység magas, 529 képpont), orral lefelé, a szem fényében
 x.save();G.scr();x.translate(G.w/2+ox,G.h/2+oy+(my+7*u-H/2)*q);x.scale(41*u*q/529,41*u*q/529);x.translate(-398,-480);G.sp('d7',0,0);x.restore();G.fill('#000',1-F.ss(t,0,.35))};
G.fr.push(()=>{IR=null});
})(window);
