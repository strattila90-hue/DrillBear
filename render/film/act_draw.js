/* DrillBear™ – a kisfilm rajzolt eleje és vége (v7.72).
   draw: egy kéz megrajzolja a könyvet olvasó embert és a lámpát; a lámpa felkattan, a fényétől a rajz életre kel.
   last: a sárkány szeme ceruzarajzzá halványul, a kéz befejezi, mire a megrajzolt szem ránéz; a kéz visszarándul, a lap a szemtől kezdve elég. */
(function(W){
'use strict';
const F=W.FTL,G=W.FSTG,D=W.FDRAW,C=W.FILM.CAM,A=W.FSC,PG=W.FPAGE,h=F.h,PI2=Math.PI*2;
let O=null,L=null;const free=v=>{if(v)for(const k in v){const c=v[k]&&v[k].c||v[k];if(c&&c.getContext)c.width=1}};
G.fr.push(()=>{free(O);free(L);O=L=gen=null});
const lay=()=>{const c=PG.layer();return{c,q:c.getContext('2d')}};
// a lap réteg újrarajzolása (a front ebből vág ki)
const page=(Y,f)=>{const q=Y.q;q.setTransform(1,0,0,1,0,0);q.globalCompositeOperation='source-over';q.globalAlpha=1;q.setTransform(G.dp,0,0,G.dp,0,0);const x=G.x;G.x=q;f();G.x=x};
// ---- nyitórajz ----
const openInit=()=>{const u=PG.unit(),R=D.ROOM.AT;G.view(C.lamp,0,0,0);const V=[G.V[0],G.V[1],G.V[2]],X=x=>G.w/2+(x-V[1])*V[0],Y=y=>G.h/2+(y-V[2])*V[0],put=(q,c)=>q.drawImage(c,X(R[0]),Y(R[1]),R[2]*V[0],R[3]*V[0]);
 const S=[];for(const s of D.STROKES){const p=[];let n=0;for(let i=0;i<s.length;i+=2){const a=X(s[i]),b=Y(s[i+1]);p.push(a,b);if(a>6&&a<G.w-6&&b>6&&b<G.h-6)n++}if(n*2>=s.length*.8)S.push(p)}
 const sk=PG.layer(q=>{q.imageSmoothingQuality='high';put(q,G.I.skl);PG.bite(q,.3)}),T=document.createElement('canvas'),i=G.I.skt;T.width=i.width;T.height=i.height;const z=T.getContext('2d',{willReadFrequently:true});z.drawImage(i,0,0);const tone=z.getImageData(0,0,T.width,T.height).data;tone.w=T.width;const hk=PG.layer(q=>PG.hatch(q,tone,put,u));
 const E=D.OPEN,fl=W.FSTG.calm?0:1,P=W.PENCIL.plan(S,{a:E.a,b:E.b,in:E.in,out:E.out,from:[G.w*1.05,G.h*1.02],to:[G.w*1.15,G.h*1.1],u,mx:D.HAND.RNG*u/D.HAND.K*.95});
 const I=PG.mkink(sk,hk);I.lw=9*V[0];return{key:PG.key(),u,P,I,pp:PG.paper(),sk,hk,Y:lay(),M:PG.front(X(D.OPEN.LAMP[0]),Y(D.OPEN.LAMP[1]),.13),lx:X(D.OPEN.LAMP[0]),ly:Y(D.OPEN.LAMP[1]),fl}};
A.draw=(t,d)=>{if(!O||O.key!==PG.key()){free(O);O=openInit()}const E=D.OPEN,x=G.x,u=O.u,k=F.seg(t,E.light,E.full);
 // a lámpa kétszer hunyorog, aztán ég (A.lit), közben a fénye szétterjed a lapon
 if(t>=E.light)A.lamp(t<E.light+.4?.6+(t-E.light):1+(t-E.light-.4)/Math.max(d-E.light-.4,1e-3)*.2);
 if(k>=1)return;
 PG.ink(O.I,O.P,Math.min(t,E.b+.4),u);const all=F.ss(t,E.b-.35,E.light),draw=()=>{PG.put(O.pp,1);PG.put(O.I.c,1);PG.put(O.sk,all);PG.put(O.hk,all*.9);const L=t<E.light?0:A.lit(.6+(t-E.light));if(L>0){G.fill('#1a0e04',.42*(1-k));G.glow(0,O.lx,O.ly,430*u,430*u,L);G.glow(1,O.lx,O.ly+90*u,620*u,760*u,.55*L)}};
 G.scr();if(k>0){page(O.Y,draw);PG.eat(O.M,O.Y,F.sm(k)*.5+k*.5,false);G.scr();PG.put(O.Y.c,1)}else{const z=1.045-.045*F.ss(t,0,E.light);x.translate(G.w/2,G.h/2);x.scale(z,z);x.translate(-G.w/2,-G.h/2);draw()}
 if(t>E.in&&t<E.out)PG.hand(O.P,t,u);G.scr();G.fill('#000',1-F.ss(t,0,E.fade))};
// ---- zárórajz ----
const lid=(e,x,s,op)=>{const X=(x-e.cx)/e.a,q=1-X*X;return e.cy+s*((q>0?Math.pow(q,.8):0)*op*(s<0?.98:.86)+(1-op)*.03)*e.B};
const lastGen=function*(){const u=PG.unit(),e=A.eyeAt(),X=[],arc=(a,b)=>{const p=[];for(let i=0;i<=14;i++){const w=a+(b-a)*i/14;p.push(e.cx+Math.cos(w)*e.R,e.cy+Math.sin(w)*e.R)}return p},ld=s=>{const p=[];for(let i=0;i<=22;i++){const x=e.cx+(i/11-1)*e.a*.985*(s<0?1:-1);p.push(x,lid(e,x,s,1))}return p},sl=[];
 for(let i=0;i<=16;i++){const w=i/16*PI2-1.57;sl.push(e.cx+Math.cos(w)*e.u*4.2*Math.pow(Math.abs(Math.cos(w)),.3),e.cy+Math.sin(w)*e.R*.93)}
 const m=e.u,y=e.my,mach=[e.cx-6*m,y-34*m,e.cx-6*m,y-8*m,e.cx,y+7*m,e.cx+6*m,y-8*m,e.cx+6*m,y-34*m],rope=[e.cx,Math.max(4,y-90*m),e.cx,y-34*m];X.push(ld(-1),ld(1),arc(2.5,3.75),arc(.62,-.62),sl,rope,mach);
 const line=(q,p,w,a)=>{q.lineWidth=w;q.globalAlpha=a;q.beginPath();for(let i=0;i<p.length;i+=2)q.lineTo(p[i]+F.n1(p[i]*.05+i)*u*.8,p[i+1]+F.n1(p[i+1]*.05+i+9)*u*.8);q.stroke()};
 // pikkelyek a szemhéj íve mentén, a gép és a kötél
 const sk=PG.layer(q=>{q.strokeStyle='rgb('+D.INK+')';q.lineCap=q.lineJoin='round';const s=9*m,H=6.5*m;for(const sd of[-1,1])for(let r=0;r<40;r++){let any=false;const w=s*(1+r*.035),far=r*H;for(let k=-60;k<=60;k++){const x=e.cx+(k+(r&1)*.5)*w;if(x<-w||x>G.w+w)continue;const y0=lid(e,x,sd,1)+sd*(far+3*m);if(y0<-H||y0>G.h+H)continue;any=true;q.lineWidth=(1.5-.5*Math.min(1,r/18))*u;q.globalAlpha=.8-.35*Math.min(1,r/20);q.beginPath();q.moveTo(x-w/2,lid(e,x-w/2,sd,1)+sd*(far+3*m));q.quadraticCurveTo(x,y0+sd*H*1.5,x+w/2,lid(e,x+w/2,sd,1)+sd*(far+3*m));q.stroke();if(h(k*3+r*7)>.55){q.lineWidth=u;q.globalAlpha*=.6;q.beginPath();q.moveTo(x-w*.2,y0+sd*H*.4);q.lineTo(x+w*.1,y0+sd*H*.75);q.stroke()}}if(!any&&r>4)break}
  q.globalCompositeOperation='destination-out';q.globalAlpha=1;q.fillRect(e.cx-10*m,0,20*m,Math.max(0,y+2*m));q.globalCompositeOperation='source-over';line(q,mach.concat(mach[0],mach[1]),2.4*u,.95);line(q,[e.cx-6*m,y-8*m,e.cx+6*m,y-8*m],2*u,.9);line(q,[e.cx-3*m,y-26*m,e.cx+3*m,y-26*m,e.cx+3*m,y-20*m,e.cx-3*m,y-20*m,e.cx-3*m,y-26*m],1.6*u,.9);line(q,[e.cx,0,e.cx,y-34*m],2*u,.9);for(let i=0;i<4;i++)line(q,[e.cx-(4-i)*m,y-(5-i*3)*m,e.cx+(4-i)*m,y-(7-i*3)*m],1.2*u,.8);PG.bite(q,.4)});
 yield;
 // sötét szélek satírozása: a szemtől távolodva erősödik
 const w=90,n=Math.max(8,Math.round(w*G.h/G.w)),tone=new Uint8ClampedArray(w*n*4);tone.w=w;for(let y=0,i=0;y<n;y++)for(let x=0;x<w;x++,i+=4){const dx=(x/w*G.w-e.cx)/(e.a*1.5),dy=(y/n*G.h-e.cy)/(e.B*3.1);tone[i]=255*F.cl(.28+.5*Math.hypot(dx,dy)+.16*(PG.f2(x*.12,y*.12)-.5),0,.9)}
 const hk=PG.layer(q=>{PG.hatch(q,tone,(z,c)=>z.drawImage(c,0,0,G.w,G.h),u);q.globalCompositeOperation='destination-out';q.beginPath();for(let i=0;i<=30;i++){const x=e.cx+(i/15-1)*e.a;q.lineTo(x,lid(e,x,-1,1))}for(let i=30;i>=0;i--){const x=e.cx+(i/15-1)*e.a;q.lineTo(x,lid(e,x,1,1))}q.fill()});
 yield;
 const E=D.END,P=W.PENCIL.plan(X,{a:E.a,b:E.b,in:E.in,out:E.out,from:[G.w*1.05,G.h*1.02],to:[e.cx+70*u,e.cy+60*u],u,mx:D.HAND.RNG*u/D.HAND.K*.95});
 // a kéz a rajz után a szem mellett vár, aztán hirtelen visszarándul
 for(let i=0;i<P.n;i++){const t=P.t0+i/W.PENCIL.HZ;if(t<=E.b)continue;const v=F.ss(t,E.b,E.blink),j=F.in3(F.seg(t,E.jerk,E.out)),x0=mach[mach.length-2],y0=mach[mach.length-1],hx=x0+(e.cx+e.R*.9-x0)*v,hy=y0+(e.cy+e.R*.75-y0)*v;P.BX[i]=P.X[i]=hx+j*G.w*1.1;P.BY[i]=P.Y[i]=hy+j*G.h*.5-F.win(t,E.jerk-.1,E.jerk,E.jerk,E.jerk+.2)*18*u;P.Z[i]=Math.min(1,v*2)}
 const pp=PG.paper();yield;
 return{key:PG.key(),u,e,P,sk,hk,I:PG.mkink(sk,hk),pp,Y:lay(),M:PG.front(e.cx,e.cy,.26),N:PG.front(e.cx,e.cy,.42)}};
// a zárórajz az előző jelenetek vágásain, darabokban készül el (n: hány jelenet van még hátra), így a film végén nincs akadás
let gen=null,gk='';const more=()=>{const v=gen.next();if(v.done){L=v.value;gen=null}return v.done};
A.prep=(n,id)=>{if(id!=='last')return;if(O&&n<W.FILM.ID.length-3){free(O);O=null}if(n>0&&n<5&&!L){if(!gen||gk!==PG.key()){A.eye(.2,5);gen=lastGen();gk=PG.key()}more()}};
// a megrajzolt szem: élő vonalak (pislog, odanéz); p(i): az i-edik vonal készültsége
const eyeSk=(t)=>{const E=D.END,e=L.e,x=G.x,u=L.u,T=L.P.T,op=1-.97*F.win(t,E.blink,E.blink+.05,E.blink+.08,E.blink+.17),lk=F.ss(t,E.look,E.look+.09),bk=lk*(1-F.ss(t,E.back,E.back+.07)),ox=bk*15*e.u,oy=bk*7*e.u,pw=(4.2+.8*Math.sin(t*5)*(t>E.b?1:0)-1.6*lk+3.2*F.ss(t,E.jerk,E.burn))*e.u,p=i=>F.seg(t,T[i*2],T[i*2+1]),ink='rgb('+D.INK+')';x.lineCap=x.lineJoin='round';x.strokeStyle=x.fillStyle=ink;
 const lids=(s,k,dy)=>{x.beginPath();for(let i=0;i<=26*k;i++){const X=e.cx+(i/13-1)*e.a*.985*(s<0?1:-1);x.lineTo(X,lid(e,X,s,op)+dy+F.n1(i*.7+s*5)*u*.7)}x.stroke()};
 x.save();x.beginPath();for(let i=0;i<=26;i++){const X=e.cx+(i/13-1)*e.a;x.lineTo(X,lid(e,X,-1,op))}for(let i=26;i>=0;i--){const X=e.cx+(i/13-1)*e.a;x.lineTo(X,lid(e,X,1,op))}x.clip();
 const cx=e.cx+ox,cy=e.cy+oy,rs=Math.max(p(2),p(3)*.99),fin=F.ss(t,T[6],T[9]);
 // a szivárványhártya sugarai
 x.lineWidth=1.3*u;for(let i=0;i<64;i++){const w=i/64*PI2,a=e.R*(.34+.2*h(i)),b=e.R*(.78+.18*h(i+4));x.globalAlpha=(.2+.5*fin)*(.5+.5*h(i+8));x.beginPath();x.moveTo(cx+Math.cos(w)*a,cy+Math.sin(w)*a);x.lineTo(cx+Math.cos(w+.03)*b,cy+Math.sin(w+.03)*b);x.stroke()}
 x.lineWidth=2.6*u;x.globalAlpha=.3;x.beginPath();x.arc(cx,cy,e.R,0,PI2);x.stroke();x.globalAlpha=.92;x.beginPath();x.arc(cx,cy,e.R,2.5,2.5+1.25*p(2));x.stroke();x.beginPath();x.arc(cx,cy,e.R,.62,.62-1.24*p(3),true);x.stroke();
 const pp=p(4);x.globalAlpha=.25+.67*F.ss(pp,.3,1);x.beginPath();for(let i=0;i<=24;i++){const w=i/24*PI2,c=Math.cos(w);x.lineTo(cx+Math.sign(c)*Math.pow(Math.abs(c),.75)*pw,cy+Math.sin(w)*e.R*.93)}x.fill();
 // árnyék a felső szemhéj alatt, csillanás
 x.lineWidth=1.1*u;for(let i=0;i<46;i++){const X=e.cx+(i/22.5-1)*e.a*.95,Y=lid(e,X,-1,op);x.globalAlpha=.2+.35*fin;x.beginPath();x.moveTo(X,Y);x.lineTo(X-5*u,Y+(9+8*h(i))*u);x.stroke()}
 x.globalAlpha=fin;x.fillStyle='#fbf1d8';x.beginPath();x.ellipse(cx-e.R*.32,cy-e.R*.34,e.R*.09,e.R*.12,.3,0,PI2);x.fill();x.restore();
 if(op<.9)for(const s of[-1,1])for(let j=1;j<7;j++){const o=op+(1-op)*j/7;x.lineWidth=1.5*u;x.globalAlpha=.6-.05*j;x.beginPath();for(let i=0;i<=26;i++){const X=e.cx+(i/13-1)*e.a*.985;x.lineTo(X,lid(e,X,s,o)+F.n1(i*.8+j*7)*u)}x.stroke()}
 x.strokeStyle=ink;x.lineWidth=3.4*u;x.globalAlpha=.3;lids(-1,1,0);lids(1,1,0);x.globalAlpha=.95;lids(-1,p(0),0);lids(1,p(1),0);x.lineWidth=1.8*u;x.globalAlpha=.55*p(0);lids(-1,1,-7*u);x.globalAlpha=1};
// a kitépett utolsó lap: bal széle rongyos, mögötte a könyv sötét gerince
const torn=u=>{const x=G.x,w=Math.min(G.w*.085,64*u);x.fillStyle='#1c110a';x.beginPath();x.moveTo(-9,-9);for(let i=0;i<=60;i++)x.lineTo(w*(.45+.4*F.fb(i*.35+3)+.28*h(i+7)),i/60*(G.h+18)-9);x.lineTo(-9,G.h+9);x.fill();x.strokeStyle='rgba(255,246,220,.55)';x.lineWidth=1.6*u;x.stroke()};
A.last=(t,d)=>{if(!L||L.key!==PG.key()){free(L);L=null;if(!gen||gk!==PG.key()){A.eye(.2,5);gen=lastGen();gk=PG.key()}while(!more());}const E=D.END,x=G.x,u=L.u,rm=G.calm?0:1,b=F.seg(t,E.burn,E.open),dr=F.ss(t,E.drain[0],E.drain[1]),cl=F.ss(t,E.shut[0],E.shut[1]);
 if(b>0||dr<1)A.eye(4.8+t,d,b>0?cl:0);else G.scr();
 if(b>0){const r=F.hit(t,E.burn,.5);G.fill('#ff5a18',.28*r)}
 if(b<1){PG.ink(L.I,L.P,Math.min(t,E.b+.4),u);const all=F.ss(t,E.b-.4,E.blink),draw=()=>{PG.put(L.pp,1);torn(u);PG.put(L.sk,.26);PG.put(L.hk,.22);PG.put(L.I.c,1);PG.put(L.sk,all);PG.put(L.hk,all*.85);eyeSk(t);if(t>E.look)G.glow(2,L.e.cx,L.e.cy,L.e.R*2.2,L.e.R*2,.75*F.ss(t,E.look,E.burn+.2))};
  G.scr();if(b>0||dr<1){page(L.Y,draw);
   if(b>0)PG.eat(L.M,L.Y,b*b*.55+b*.45,true);else{const q=L.Y.q,o=L.N.o,p=L.N.p,f=dr*1.35;for(let i=0;i<o.length;i++)p[i]=(F.cl((f-(1-o[i]))/.3,0,1)*255)<<24;L.N.q.putImageData(L.N.d,0,0);q.setTransform(1,0,0,1,0,0);q.globalCompositeOperation='destination-in';q.drawImage(L.N.c,0,0,L.Y.c.width,L.Y.c.height);q.globalCompositeOperation='source-over'}
   G.scr();const s=b>0?rm*(1-b)*5*u:0;x.translate(F.n1(t*33)*s,F.n1(t*37+9)*s);PG.put(L.Y.c,1)}
  else{const s=rm*F.ss(t,E.look,E.burn)*3.2*u;x.translate(F.n1(t*31)*s,F.n1(t*35+5)*s);draw()}
  if(t>E.in&&t<E.out)PG.hand(L.P,t,u)}
 G.scr();if(t>E.burn)PG.embers(t-E.burn,1-F.ss(t,d-.7,d-.1),u);G.fill('#000',F.ss(t,d-.6,d-.05))};
})(window);
