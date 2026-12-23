/* DrillBear™ – a könyv további metszetei (v7.41): világfa, eltemetett óriás, a hegy kovácsa. A többi jelenet a kisfilmből való (render/film/).
   Körbeforgó, szöveg nélküli képek; csak az időből számolódnak. */
(function(W){
'use strict';
const F=W.FTL,G=W.FSTG,L=W.FILM.PAL,A=W.FSC,P=W.PIX,HH=P.HH,TAU=Math.PI*2;
const hh=i=>HH[i&1023];
// ---- világfa: a koronája az égben, a gyökere a mélyben ----
const lim=(x,y,a,l,r,n,sd,t,up)=>{const u=P.u,b=a+Math.sin(t*TAU/6+sd)*.012*(4-n)*(up?1:0),X=x+Math.cos(b)*l,Y=y+Math.sin(b)*l,r1=r*.68;P.limb(x,y,r,X,Y,r1,up?24:46,0,-26);if(n<=0){if(up)P.dsc(X,Y,(9+6*hh(sd))*u,(6+4*hh(sd+1))*u,40+34*hh(sd+2),0);else{const g=.5+.5*Math.sin(t*TAU/3-sd);P.rad(X,Y,7*u,7*u,60+90*g);P.pt(X,Y,255,1)}return}
 lim(X,Y,b-.34-.3*hh(sd+5),l*(.68+.14*hh(sd+7)),r1,n-1,sd*2+1,t,up);lim(X,Y,b+.34+.3*hh(sd+6),l*(.68+.14*hh(sd+8)),r1,n-1,sd*2+2,t,up);if(hh(sd+9)>.55)lim(X,Y,b+(hh(sd+4)-.5)*.3,l*.62,r1*.8,n-1,sd*2+3,t,up)};
A.tree=t=>{const U0=A.fit(190),u=P.u,w=P.w,h=P.h,cx=P.cx,g=h*.5;P.pal(0,L.ink,1);P.pal(1,L.fire,0);P.gr(0,g,120,214,0);P.rad(cx,g-10*u,w*.6,h*.42,60);P.gr(g,h,44,8,0);
 for(let k=0;k<26;k++){const x=hh(k*3)*w,y=hh(k*5+1)*g*.8;P.pt(x,y,250,0)}
 for(let x=0;x<w;x++){const y=g+F.fb(x/u*.03+4)*4*u;for(let j=y|0;j<h;j++){const i=j*w+x,q=(j-y)/u;P.T[i]=Math.max(8,60-q*.55+(HH[(x*3+j*131)&1023]-.5)*16)+(q<1.4?50:0)+(((q+F.n1(x/u*.04+Math.floor(q/16)*7)*4)%16+16)%16<1?-14:0);P.M[i]=0}}
 P.rad(cx,h*.86,w*.5,h*.34,34+10*Math.sin(t*TAU/3));
 for(const[a,l,sd]of[[1.57,24,3],[1.02,25,11],[2.12,25,19],[.52,30,27],[2.62,30,35]])lim(cx,g+1*u,a,l*u,3.4*u,3,sd,t,false);
 P.limb(cx-5*u,g+4*u,7*u,cx-1*u,g-26*u,4.6*u,26,0,-30);P.limb(cx+5*u,g+4*u,6*u,cx+1*u,g-26*u,4.2*u,22,0,-26);
 for(const[a,l,sd]of[[-1.57,22,2],[-.95,24,9],[-2.2,24,16],[-.42,24,23],[-2.72,24,31]])lim(cx,g-24*u,a,l*u,3.6*u,3,sd,t,true);
 const mx=cx+42*u,my=g+2*u;A.halo(mx+7*u,my-12*u,20*u,110+14*F.n1(t*9));A.man(mx,my,1*u,3,Math.sin(t*2),10,-1);A.lamp0(mx+7*u,my-12*u);
 for(let k=0;k<20;k++){const q=(t/6+hh(k))%1,x=cx+(hh(k+3)-.5)*w*.7,y=h-(h-g)*q;P.pt(x+Math.sin(q*9+k)*4*u,y,130+110*Math.sin(q*3.14),1)}
 P.u=U0;G.pix(1.02,0,0)};
// ---- eltemetett óriás csontváza, egy lámpás fényében ----
A.bones=t=>{const U0=A.fit(170),u=P.u,w=P.w,h=P.h,cx=P.cx,cy=P.cy,lx=cx+Math.sin(t*TAU/7)*Math.min(w*.36,74*u),ly=cy+30*u;P.pal(0,L.ink,1);P.pal(1,L.fire,0);
 for(let y=0,i=0;y<h;y++){const q=y/u,b=26+8*Math.sin(q*.13);for(let x=0;x<w;x++,i++){const z=((q+F.n1(x/u*.03+Math.floor(q/19)*5)*7)%19+19)%19;P.T[i]=b+(z<1.3?-16:z<3?10:0)+(HH[(x*7+y*131)&1023]-.5)*12;P.M[i]=0}}
 P.rad(lx,ly-8*u,86*u,78*u,104);P.rad(lx,ly-8*u,34*u,32*u,60);
 // a csontok világossága a lámpától függ
 const li=(x,y)=>{const dx=(x-lx)/u,dy=(y-ly)/u;return 64+176*Math.max(0,1-(dx*dx+dy*dy)/8200)},bn=(x0,y0,r0,x1,y1,r1)=>{P.limb(x0,y0,r0+1.2*u,x1,y1,r1+1.2*u,14,0,0);P.limb(x0,y0,r0,x1,y1,r1,li((x0+x1)/2,(y0+y1)/2),0,40)};
 const sx=k=>cx+(k-11)*8.2*u,sy=k=>cy-22*u+Math.sin(k*.3+.4)*13*u;
 for(let k=4;k<15;k++){const x=sx(k),y=sy(k),l=(20+26*Math.sin((k-3)/12*3.14))*u;bn(x,y,1.5*u,x+7*u,y+l*.55,1.5*u);bn(x+7*u,y+l*.55,1.5*u,x+1*u,y+l,1*u)}
 for(let k=0;k<22;k++){bn(sx(k),sy(k),(3.4-k*.09)*u,sx(k+1),sy(k+1),(3.4-k*.09)*u);bn(sx(k),sy(k),1.1*u,sx(k)-2*u,sy(k)-(7-k*.16)*u,.7*u)}
 // koponya szarvakkal
 const X=sx(0)-6*u,Y=sy(0)+1*u,v=li(X-10*u,Y);bn(X,Y-6*u,2.2*u,X+16*u,Y-24*u,.8*u);bn(X+3*u,Y-3*u,2*u,X+23*u,Y-13*u,.7*u);for(let p=0;p<2;p++){const e=p?0:1.3*u,c=p?v:14;P.B();P.L(X+6*u+e,Y-9*u-e);P.L(X-10*u,Y-11*u-e);P.L(X-34*u-e,Y-1*u-e);P.L(X-36*u-e,Y+6*u+e);P.L(X-12*u,Y+7*u+e);P.L(X+6*u+e,Y+6*u+e);P.F(c,0,p?c*.72:c);P.B();P.L(X+4*u+e,Y+8*u-e);P.L(X-12*u,Y+11*u-e);P.L(X-32*u-e,Y+12*u-e);P.L(X-30*u-e,Y+17*u+e);P.L(X-8*u,Y+18*u+e);P.L(X+6*u+e,Y+13*u+e);P.F(p?c*.85:c,0,p?c*.6:c)}
 P.dsc(X-6*u,Y-3*u,4*u,3.2*u,10,0);P.dsc(X-29*u,Y+1*u,1.6*u,1.1*u,12,0);const gl=F.win(t,4.6,5.1,5.3,6);P.rad(X-6*u,Y-3*u,9*u,8*u,200*gl);P.dsc(X-6*u,Y-3*u,1.6*u*gl,1.6*u*gl,250,1);
 for(let k=0;k<7;k++){const x=X-(14+k*2.9)*u;P.B();P.L(x,Y+6*u);P.L(x+2.2*u,Y+6*u);P.L(x+1*u,Y+(10.5+(k&1))*u);P.F(v,0);P.B();P.L(x+1.4*u,Y+13*u);P.L(x+3.4*u,Y+13*u);P.L(x+2.4*u,Y+9*u);P.F(v*.85,0)}
 // kutató a lámpással
 const gy=cy+44*u,dr=Math.cos(t*TAU/7)>=0?1:-1;for(let x=0;x<w;x++){const y=gy+F.fb(x/u*.04)*3*u;for(let j=y|0;j<h;j++){const i=j*w+x;P.T[i]=P.T[i]*.5+(j-y<1.5*u?46:4)}}A.halo(lx+6*u*dr,gy-13*u,17*u,120+14*F.n1(t*9));A.man(lx,gy+1*u,1.15*u,1,t*6,6,dr);A.lamp0(lx+6.4*u*dr,gy-13*u);
 for(let k=0;k<18;k++){const x=lx+(hh(k)-.5)*100*u,y=ly-((t*.12+hh(k+5))%1)*80*u+30*u;P.pt(x+Math.sin(t+k)*3*u,y,170,0)}
 P.u=U0;G.pix(1.02,0,0)};
// ---- a hegy kovácsa: minden kalapácsütésre felizzik a vulkán ----
A.smith=t=>{const U0=A.fit(172),u=P.u,w=P.w,h=P.h,cx=P.cx,B=2.4,q=(t%B)/B,sw=q<.52?F.sm(q/.52):q<.62?1-F.in3((q-.52)/.1):0,ht=F.hit((q-.62)*B,0,.28),g=h*.88,z=.86*u,V=10;P.pal(0,L.ink,1);P.pal(1,L.fire,0);P.all(16,0);
 const X=v=>cx+v*z,Y=v=>g+v*z,l=(a,b,r,c,d,s)=>P.limb(X(a),Y(b),r*z,X(c),Y(d),s*z,V,0,-40);
 // a hegy belseje: üreg és kürtő
 for(let y=0,i=0;y<h;y++){const Y=y/h,c=Y<.2?(17+14*Math.pow(Y/.2,3))*u:Math.min(w*.47,(31+Math.pow((Y-.2)/.8,.62)*118)*u),f=F.fb(y/u*.07)*5*u;for(let x=0;x<w;x++,i++){const d=Math.abs(x-cx+f)-c;P.T[i]=d>0?Math.max(8,30-d/u*.5+(HH[(x*5+y*131)&1023]-.5)*14)+(d<2*u?34+60*ht:0):58+70*Y;P.M[i]=d>0?0:1}}
 P.rad(cx,g,w*.55,h*.62,54+90*ht);P.rad(cx,0,46*u,h*.5,60+80*ht);for(let k=0;k<9;k++){const p=(t/B+k/9)%1,y=h*.42*(1-p);P.dsc(cx+F.n1(k*3+t*.4)*9*u,y,(6+7*p)*u,(4+5*p)*u,84+30*p+60*ht*(1-p),1)}
 // kohó
 const kx=cx-Math.min(w*.38,84*u),fl=F.n1(t*7);P.dsc(kx,g,24*u,26*u,24,0);P.dsc(kx,g,15*u,17*u,190+40*fl,1);P.rad(kx,g-8*u,48*u,40*u,70+20*fl);for(let y=Math.max(0,g|0);y<h;y++)P.row(y,0,w,20+(y-g<1.5*u?30+60*ht:0),0);
 // az óriás: lábak, test, fej, szakáll; bal kéz a fogóval
 l(-28,-44,10,-38,-1,6);l(-16,-44,10,-8,-1,6);l(-22,-44,14,-16,-76,17);l(-6,-94,9,-5,-99,8.4);l(-2,-89,5.4,1,-80,3);P.dsc(X(0),Y(-98),1.4*z,1.2*z,235,1);l(-30,-76,7,-6,-60,5.4);l(-6,-60,5.4,18,-36,3.8);P.limb(X(18),Y(-36),1.3*z,X(33),Y(-28),1.2*z,44,0,0);
 // jobb kar a kalapáccsal: sw 0 az ütés, 1 a felemelt
 const a=F.lerp(.98,-1.2,sw),r=F.lerp(43,45,sw),hx=-8+Math.cos(a)*r,hy=-76+Math.sin(a)*r,b=F.lerp(.36,-2,sw),ex=(-8+hx)/2-Math.sin(a)*7,ey=(-76+hy)/2+Math.cos(a)*7,mx=hx+Math.cos(b)*22,my=hy+Math.sin(b)*22,c=Math.cos(b+1.571)*10,d=Math.sin(b+1.571)*10;l(-8,-76,8,ex,ey,6);l(ex,ey,6,hx,hy,4.2);P.limb(X(hx-Math.cos(b)*7),Y(hy-Math.sin(b)*7),1.7*z,X(mx),Y(my),1.7*z,34,0,0);P.limb(X(mx-c),Y(my-d),6.4*z,X(mx+c),Y(my+d),6.4*z,15,0,-52);
 // üllő, izzó vas, szikrák
 const ax=X(36),ay=Y(-24);P.bx(X(16),ay,X(52),ay+7*z,12,0);P.bx(X(26),ay+7*z,X(44),ay+15*z,10,0);P.bx(X(20),ay+15*z,X(50),g+1*u,12,0);P.row(ay|0,X(16),X(52),90+120*ht,1);P.limb(X(29),ay-2*z,1.7*z,X(46),ay-2*z,1.7*z,214+40*ht,1,0);P.rad(ax,ay-3*u,30*u,26*u,50+130*ht);
 const s=(q-.62)*B;if(s>0)for(let k=0;k<48;k++){const n=-.15-2.85*hh(k*3),v=(46+90*hh(k*5))*u,x=ax+Math.cos(n)*v*s,y=ay-3*u+Math.sin(n)*v*s+92*u*s*s,e=1-s/(.35+.55*hh(k+9));if(e<=0||y>g)continue;P.limb(x,y,.55*u,x-Math.cos(n)*v*.03,y-(Math.sin(n)*v+184*u*s)*.03,.4*u,150+105*e,1,0)}
 P.u=U0;G.pix(1.02,0,G.calm?0:ht*2.4)};
})(window);
