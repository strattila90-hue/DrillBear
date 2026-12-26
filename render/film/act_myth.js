/* DrillBear™ – a kisfilm 3. felvonása: legendák – a hétfejű sárkány és a világot hátán hordó óriáshal. */
(function(W){
'use strict';
const F=W.FTL,G=W.FSTG,D=W.FILM,A=W.FSC,P=W.PIX,L=D.PAL;
// ---- sárkányfej: a: néz felé, op: szájnyitás, s: méret, v: tónus, ey: szem fénye ----
const tri=(ax,ay,bx,by,cx,cy,v)=>{P.B();P.L(ax,ay);P.L(bx,by);P.L(cx,cy);P.F(v,0)};
const head=(x,y,s,a,op,v,ey,m)=>{const c=Math.cos(a),d=Math.sin(a),n=m,e=Math.cos(a+op*n),f=Math.sin(a+op*n),X=(p,q)=>x+(c*p-d*q*n)*s,Y=(p,q)=>y+(d*p+c*q*n)*s,U=(p,q)=>x+(e*p-f*q*n)*s,V=(p,q)=>y+(f*p+e*q*n)*s;
 P.limb(X(-3,-4),Y(-3,-4),1.5*s,X(-15,-13),Y(-15,-13),.4*s,v,0,0);P.limb(X(0,-5),Y(0,-5),1.4*s,X(-9,-17),Y(-9,-17),.4*s,v,0,0);P.limb(X(-4,2),Y(-4,2),1.3*s,X(-14,5),Y(-14,5),.3*s,v,0,0);
 P.limb(X(0,0),Y(0,0),6.4*s,X(11,-1),Y(11,-1),4.4*s,v,0,10);P.limb(X(11,-1),Y(11,-1),4.2*s,X(23,-.5),Y(23,-.5),2.6*s,v,0,10);P.dsc(X(22,-3),Y(22,-3),2*s,1.7*s,v,0);
 P.limb(U(0,4),V(0,4),4*s,U(11,5),V(11,5),2.6*s,v,0,0);P.limb(U(11,5),V(11,5),2.4*s,U(21,4.5),V(21,4.5),1.2*s,v,0,0);
 for(let k=0;k<4;k++){const p=9+k*4.2;tri(X(p,2),Y(p,2),X(p+2.6,2),Y(p+2.6,2),X(p+1.3,6-k*.4),Y(p+1.3,6-k*.4),v+200*ey);tri(U(p,3.2),V(p,3.2),U(p+2.4,3.2),V(p+2.4,3.2),U(p+1.2,.2),V(p+1.2,.2),v+180*ey)}
 if(ey>0){P.rad(X(5,-3),Y(5,-3),9*s,9*s,120*ey);P.dsc(X(5,-3),Y(5,-3),1.9*s,1.3*s,255*ey,1)}};
// a nyak íve: q 0–1 → pont; k: hányadik fej (0–6)
const N=[0,0];let TL=1;
const neck=(k,q,t,fr)=>{const u=P.u,w=Math.min(P.w*.5,132*u),b=(k-3)/3,ph=k*1.9,sw=Math.sin(t*1.5+ph)*.6+Math.sin(t*2.3+ph*2)*.4,ln=(108-Math.abs(k-3)*13+((k*5)%3)*7)*u*(1+.05*fr);
 N[0]=P.cx+b*w*(.16+.62*Math.pow(q,.8))+Math.sin(q*4.6+t*1.3+ph)*(7+4*q)*u*Math.sign(b||.6)+sw*9*u*q;N[1]=P.cy+P.h*.27-ln*TL*Math.sin(Math.min(1,q)*1.45)+Math.max(0,q-.72)*Math.abs(b)*60*u};
A.dragon=t=>{const u=P.u,w=P.w,h=P.h,cx=P.cx,by=P.cy+h*.27,fr=F.cl(F.hit(t,1.2,.28)*1.05+F.ss(t,1.68,1.82)*(1.02+.14*F.n1(t*17)),0,1.15),aw=F.ss(t,.05,1.1);P.pal(0,L.ink,1,L.fire,F.cl(fr,0,.92));P.pal(1,L.fire,0);
 TL=Math.min(1.24,.62+h/w*.32);P.gr(0,h,18+26*aw,34+40*aw,0);P.rad(cx,by-60*u,w*.8,h*.42,40*aw+150*fr);P.rad(cx,h*1.02,w*.8,h*.34,60*aw+70*fr);
 // hegyek, füst
 for(let q=0;q<2;q++)for(let x=0;x<w;x++){const y=by-(q?6:26)*u-Math.abs(F.n1(x/u*(.03+.02*q)+q*40+3))*(q?34:54)*u-F.fb(x/u*.12+q*9)*5*u;for(let j=Math.max(0,y|0);j<h;j++){const i=j*w+x;P.T[i]=(q?22:36)+fr*(q?22:40)*Math.max(0,1-(j-y)/(40*u))+(((x*3+j*2)&7)===0?8:0);P.M[i]=0}}
 // szárnyak
 for(let m=-1;m<=1;m+=2){const fl=Math.sin(t*2.6)*9*u+F.ss(t,1.1,1.5)*-16*u,W2=Math.min(w*.54,150*u);P.B();P.L(cx+m*10*u,by-8*u);P.L(cx+m*W2*.42,by-112*u*TL+fl);P.L(cx+m*W2*.52,by-122*u*TL+fl);P.L(cx+m*W2*1.02,by-62*u*TL+fl*1.5);for(let k=0;k<4;k++){const q=k/4;P.L(cx+m*W2*(.96-q*.72),by-(28-22*q)*u+fl*(1-q));P.L(cx+m*W2*(.82-q*.72),by-(52-26*q)*u+fl*(1-q))}P.F(26,0,12,fr>.2?20:9);
  for(let k=0;k<4;k++){const q=k/3.4;P.limb(cx+m*W2*.44,by-114*u*TL+fl,1.5*u,cx+m*W2*(.98-q*.74),by-(30-22*q)*u+fl*(1-q),.7*u,50+60*fr,0,0)}}
 // test
 P.B();P.L(cx-34*u,h);P.L(cx-30*u,by+4*u);P.L(cx-14*u,by-18*u);P.L(cx+14*u,by-18*u);P.L(cx+30*u,by+4*u);P.L(cx+34*u,h);P.F(20,0,10,8);
 // hét nyak, hátulról előre; a fejek sorban nyitják ki a szemüket
 for(let z=0;z<7;z++){const k=[0,6,1,5,2,4,3][z],m=k<3?-1:k>3?1:(Math.sin(t*.9)>0?1:1),v=[9,9,14,14,20,20,26][z];neck(k,0,t,fr);let px=N[0],py=N[1],pr=(11-Math.abs(k-3)*.8)*u;for(let j=1;j<=12;j++){const q=j/12;neck(k,q,t,fr);const r=(10.6-Math.abs(k-3)*.8-5.6*q)*u;P.limb(px,py,pr,N[0],N[1],r,v+8+fr*14,0,-m*(12+26*fr));if(j%2===0){const ox=-m*(r+1.4*u);P.limb(N[0]+ox*.6,N[1]-1*u,1.3*u,N[0]+ox*1.35,N[1]-4*u,.3*u,v+6,0,0)}px=N[0];py=N[1];pr=r}
  const on=F.ss(t,.1+((k*3)%7)*.15,.16+((k*3)%7)*.15),op=.2+.12*Math.sin(t*3+k)+.62*F.ss(t,1.55,1.75)+.3*F.hit(t,1.2,.2),a=(m>0?0:Math.PI)+m*(.3-.55*F.ss(t,1.5,1.75)*(1-Math.abs(k-3)/5)+.1*Math.sin(t*1.8+k));head(px,py-1*u,(k===3?1.12:.92)*u,a,op,v+4,on,m);
  // tűz
  const f=(F.ss(t,1.66+.03*k,1.84+.03*k)+(k===3?F.hit(t,1.2,.22):0));if(f>.02){const c=Math.cos(a+op*.4*m),d=Math.sin(a+op*.4*m);for(let j=1;j<8;j++){const q=j/7,R=(3+13*q)*u*f,jx=F.n1(t*19+j*3+k*7)*5*u*q;P.rad(px+c*(20+58*q)*u+jx*d,py+d*(20+58*q)*u+jx*c,R*1.5,R*1.5,170*f*(1.15-q*.6))}}}
 for(let k=0;k<60;k++){const p=((t*(.3+.5*F.h(k))+F.h(k+7))%1);P.pt(cx+(F.h(k*3)-.5)*w*1.1+F.n1(p*4+k)*10*u,h-p*h*.9,130+120*aw,1)}
 const ro=F.ss(t,1.68,1.8);G.pix(1.03+.05*F.ss(t,0,2.4)+.02*ro,F.n1(t*33)*7*ro*(G.calm?0:1),F.n1(t*29+7)*7*ro*(G.calm?0:1));G.fill('#ff7a20',G.calm?0:.24*F.hit(t,1.2,.1)*(t<2?1:0));G.fill('#070b0d',1-F.ss(t,0,.2))};
// ---- óriáshal ----
// gerinc: q 0 (fej) – 1 (farok), lift: a farok emelése
const spine=(q,t,lift)=>{const u=P.u,k=Math.min(1.35,P.w/P.u/180),b=Math.sin(t*1.1+q*4)*2.4*u*q;N[0]=P.cx+(-62+124*Math.sin(q*1.75)-Math.max(0,q-.62)*(70+34*lift))*u*k*.86+16*u;N[1]=P.cy+(70-66*Math.sin(q*2.5)*(1-q*.55)-Math.max(0,q-.55)*(150+190*lift)+Math.max(0,q-.8)*70*lift)*u+b};
A.fish=t=>{const U0=A.fit(300),u=P.u,w=P.w,h=P.h,cx=P.cx,cy=P.cy,wake=F.ss(t,.55,.75),lift=F.ss(t,1,1.75)*(1-F.in3(F.seg(t,1.92,2.22))*1.25),sl=F.hit(t,2.2,.3);P.pal(0,L.ink,1);P.pal(1,L.ink,1,L.sea,.62);P.pal(2,L.sea,1);P.pal(3,L.fire,0);
 P.gr(0,h,120,24,0);P.rad(cx,cy-46*u,w*.75,h*.34,110);for(let k=0;k<26;k++){const y=(k*29%97)/97*h;P.rad(cx+F.n1(k*3+t*.2)*w*.6,y,46*u,2.6*u,24)}
 // víz: hullámívek, mint a régi fametszeteken
 for(let r=0;r<5;r++){const y0=cy+(34+r*26)*u;for(let x=0;x<w;x++){const X=x/u+r*13+t*(6+r*2),y=y0-Math.abs(Math.sin(X*.09))*7*u+Math.sin(X*.02+t)*4*u;for(let j=Math.max(0,y|0);j<h;j++){const i=j*w+x,q=(j-y)/u;P.T[i]=(q<1.2?150:q%6<1.1&&q<20?92:58)-r*10-q*.12;P.M[i]=2}}}
 // a világ a hal hátán: kerek földdarab, hegyek, falu
 spine(.45,t,0);const wx=N[0]-15*u,wy=N[1]-17*u+wake*F.n1(t*24)*1.4*u+sl*8*u,WR=Math.min(50,w/u*.29)*u,tl=-.1+.05*wake*F.n1(t*11)+sl*.1;
 const world=()=>{for(let x=-WR;x<=WR;x+=1){const q=x/WR,b=Math.sqrt(1-q*q),y=wy+x*tl;for(let j=0;j<b*24*u;j++)P.pt(wx+x,y+j,(j<2*u?150:66-j/u*1.6)+(((x*2+j*3)&7)===0?14:0),0);const m=Math.max(0,1-Math.abs(q+.36)*3.4)*34+Math.max(0,1-Math.abs(q+.08)*5)*20;if(m>0)for(let j=0;j<m*u;j++)P.pt(wx+x,y-j,j>m*u*.72?236:104+(q<-.36?-34:16)*(1-j/(m*u)*.4)+(((x+j)&3)===0?-14:0),0)}
  for(let k=0;k<9;k++){const q=.12+k*.085,X=wx+q*WR,Y=wy+q*WR*tl,hh=(5+3*F.h(k+9))*u;if(k===4){P.bx(X-2*u,Y-13*u,X+2*u,Y,40,0);P.B();P.L(X-2.8*u,Y-13*u);P.L(X+2.8*u,Y-13*u);P.L(X,Y-22*u);P.F(26,0)}else{P.bx(X-3*u,Y-hh,X+3*u,Y,54,0);P.B();P.L(X-4*u,Y-hh);P.L(X+4*u,Y-hh);P.L(X,Y-hh-4*u);P.F(30,0);P.bx(X-1*u,Y-hh*.7,X+1*u,Y-hh*.3,250,3)}}
  for(let k=0;k<7;k++){const q=-.92+k*.11,X=wx+q*WR,Y=wy+q*WR*tl;P.B();P.L(X-2.6*u,Y);P.L(X+2.6*u,Y);P.L(X,Y-9*u);P.F(44,0)}};
 // farok hátul
 const body=(a,b)=>{for(let k=a;k<b;k++){const q=k/22,z=(k+1)/22;spine(q,t,lift);const x0=N[0],y0=N[1];spine(z,t,lift);const R=q=>(q<.12?21+34*q:q<.4?25+3*Math.sin((q-.12)*5):Math.max(4,28-(q-.4)*40))*u;P.limb(x0,y0,R(q),N[0],N[1],R(z),50,1,34)}};
 spine(1,t,lift);const fx=N[0],fy=N[1];spine(.93,t,lift);const da=Math.atan2(fy-N[1],fx-N[0]);for(let m=-1;m<=1;m+=2){P.B();P.L(fx-Math.cos(da)*8*u,fy-Math.sin(da)*8*u);for(let k=0;k<5;k++){const a=da+m*(.18+k*.2),r=(k%2?26:40)*u;P.L(fx+Math.cos(a)*r,fy+Math.sin(a)*r)}P.F(86,1,40,26)}
 body(9,22);world();body(0,9);
 // hátúszó, pikkelyek
 for(let i=0,y=0;y<h;y++)for(let x=0;x<w;x++,i++)if(P.M[i]===1){const r=y>>2,q=(x+((r&1)<<2))&7,z=y&3;if((z===3&&q>1&&q<6)||(z===2&&(q===1||q===6)))P.T[i]+=22}
 // fej: száj, szem, bajusz
 spine(0,t,lift);const hx=N[0]-6*u,hy=N[1]+2*u;P.dsc(hx-2*u,hy,25*u,21*u,44,1);P.rad(hx-4*u,hy-10*u,22*u,14*u,46);const op=2+9*wake+5*Math.max(0,sl);P.B();P.L(hx-26*u,hy+3*u);P.L(hx-10*u,hy+4.6*u);P.L(hx+8*u,hy+6.4*u);P.L(hx-9*u,hy+(6+op)*u);P.F(4,1);for(let k=0;k<9;k++)P.limb(hx+(-21+k*2.9)*u,hy+(3.9+k*.3)*u,.7*u,hx+(-20.6+k*2.9)*u,hy+(3.9+k*.3+(1+2*wake)*(1-Math.abs(k-4)*.12))*u,.35*u,215,1,0);
 P.dsc(hx-4*u,hy-9*u,5.4*u,5*u*(.16+.84*wake),30,1);if(wake>0){P.rad(hx-4*u,hy-9*u,22*u,20*u,150*wake);P.dsc(hx-4*u,hy-9*u,4.2*u,4*u*wake,245,3);P.dsc(hx-5*u,hy-9*u,1.3*u,3.4*u*wake,10,3)}
 for(let m=0;m<4;m++){let x=hx-(24-m*5)*u,y=hy+(m<2?0:7)*u;for(let k=0;k<12;k++){const q=k/12,a=(m<2?-2.5+.35*m:2.6-.3*m)+Math.sin(q*3.6+t*(1.7+wake*2.4)+m*1.7)*(.7+.3*wake)*(.3+q),X=x+Math.cos(a)*6.4*u,Y=y+Math.sin(a)*6.4*u;P.limb(x,y,(1.9-1.5*q)*u,X,Y,(1.8-1.5*q)*u,70,1,20);x=X;y=Y}}
 // náluk sokkal nagyobb árnyék a mélyben, két szemmel
 const sw=F.win(t,.9,1.5,2.15,2.35);if(sw>0){P.rad(cx+10*u,h*.97,w*.75,64*u,-46*sw);A.eyes(cx+16*u,Math.min(h*.5+(118-7*sw)*u,h-30*u),27*u,.85*sw)}
 // lecsapás: gyűrűző lökés
 if(t>2.18)for(let k=0;k<70;k++){const a=F.h(k)*6.28,p=(t-2.18)*(140+260*F.h(k+3))*u;P.pt(fx+Math.cos(a)*p,fy+Math.sin(a)*p*.7,250,0)}
 P.u=U0;const sh=(wake*2.2+sl*13)*(G.calm?0:1);G.pix(1.05+.1*F.ss(t,.2,1.1)-.06*F.ss(t,1.1,1.8),F.n1(t*31)*sh,F.n1(t*27+4)*sh+F.ss(t,.2,1.1)*(1-F.ss(t,1.1,1.8))*-14);G.fill('#fff3cf',G.calm?0:.9*F.hit(t,2.21,.11));G.fill('#120a08',1-F.ss(t,0,.18))};
})(window);
