/* DrillBear™ – a kisfilm rajzlapja (v7.72): papír, ceruzavonal, satírozás, a rajzoló kéz és a lap elégése / életre kelése.
   A vásznak egyszer készülnek el képernyőméretre; a rajz a hegy pályájából (core/film/pencil.js) mintánként ugyanúgy áll össze, ezért csak az időtől függ. */
(function(W){
'use strict';
const F=W.FTL,G=W.FSTG,D=W.FDRAW,PI2=Math.PI*2;
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c};
// simított kétdimenziós zaj, 0–1
const n2=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,a=f*f*(3-2*f),b=g*g*(3-2*g),h=(p,q)=>F.h(p*17.13+q*71.77);return (h(i,j)*(1-a)+h(i+1,j)*a)*(1-b)+(h(i,j+1)*(1-a)+h(i+1,j+1)*a)*b},f2=(x,y)=>n2(x,y)*.5+n2(x*2.1+9,y*2.1)*.28+n2(x*4.3,y*4.3+5)*.22;
const PG={n2,f2,H:null,k:-1,o:new Float64Array(5),
 unit(){return Math.min(G.w,G.h*.6)/D.HAND.STAGE*(G.w>G.h?1.25:1)},
 key(){return Math.round(G.w)+'x'+Math.round(G.h)+'@'+G.dp},
 // papír: rostos, foltos lap, balról a könyv gerincének árnyéka
 paper(){const w=Math.min(1100,Math.round(G.w)),h=Math.round(w*G.h/G.w),c=mk(w,h),q=c.getContext('2d'),P=D.PAPER,lw=90,lh=Math.max(8,Math.round(lw*h/w)),l=mk(lw,lh),z=l.getContext('2d'),d=z.createImageData(lw,lh);
  for(let y=0,i=0;y<lh;y++)for(let x=0;x<lw;x++,i+=4){const v=.93+.12*f2(x*.09,y*.09),e=Math.min(x,lw-1-x)/lw,g=Math.min(y,lh-1-y)/lh,k=v*(.88+.12*F.sm(Math.min(1,Math.min(e,g)/.17)))*(1-.34*Math.exp(-x/3.2));d.data[i]=P[0]*k;d.data[i+1]=P[1]*k;d.data[i+2]=P[2]*k*(.98+.04*f2(x*.05+4,y*.05));d.data[i+3]=255}z.putImageData(d,0,0);q.imageSmoothingQuality='high';q.drawImage(l,0,0,w,h);
  // rostok: fekvő, elnyújtott szemcse
  q.globalCompositeOperation='overlay';q.globalAlpha=.09;for(let y=0;y<h;y+=192)for(let x=0;x<w;x+=768)q.drawImage(G.gn,x,y,768,192);q.globalAlpha=.05;for(let y=0;y<h;y+=192)for(let x=0;x<w;x+=192)q.drawImage(G.gn,x,y);return c},
 // rajzréteg képernyőméretben, a színpad léptékével
 layer(f){const c=mk(G.w*G.dp,G.h*G.dp),q=c.getContext('2d');q.setTransform(G.dp,0,0,G.dp,0,0);if(f)f(q);return c},
 // a ceruza szemcséje: a papír mélyedéseiben nincs grafit
 bite(q,a){q.save();q.setTransform(1,0,0,1,0,0);q.globalCompositeOperation='destination-out';q.globalAlpha=a;if(!PG.gr){const g=mk(192,192),z=g.getContext('2d'),d=z.createImageData(192,192);for(let i=0;i<d.data.length;i+=4)d.data[i+3]=Math.max(0,F.h(i*.37)*1.5-.5)*255;z.putImageData(d,0,0);PG.gr=g}q.fillStyle=q.createPattern(PG.gr,'repeat');q.fillRect(0,0,q.canvas.width,q.canvas.height);q.restore()},
 // satírozás: ferde, kissé hullámos vonalak a tónuskép (0–255 sötétség) szerint; put(q,vászon) a tónust a helyére rajzolja
 hatch(q,tone,put,u){const n=tone.length/(tone.w*4),t=mk(tone.w,n),z=t.getContext('2d'),L=Math.hypot(G.w,G.h)/2,gap=D.ROOM.GAP*u;for(const[an,th,pw]of D.ROOM.HATCH){const d=z.createImageData(tone.w,n);for(let i=0;i<tone.length;i+=4)d.data[i+3]=F.ss(tone[i]/255,th,th+.2)*255;z.putImageData(d,0,0);
   const c=PG.layer(e=>{e.translate(G.w/2,G.h/2);e.rotate(an*Math.PI/180);e.strokeStyle='rgb('+D.INK+')';e.lineWidth=gap*.42;for(let y=-L,i=0;y<L;y+=gap,i++){e.globalAlpha=pw*(.55+.45*F.h(i));e.beginPath();for(let x=-L;x<=L;x+=34*u)e.lineTo(x,y+F.fb(x*.006/u+i*.03)*5*u);e.stroke()}e.setTransform(G.dp,0,0,G.dp,0,0);e.globalAlpha=1;e.globalCompositeOperation='destination-in';put(e,t)});q.save();q.setTransform(1,0,0,1,0,0);q.globalAlpha=.62;q.drawImage(c,0,0);q.restore();c.width=1}PG.bite(q,.55)},
 // a már megrajzolt rész: a hegy alatt azonnal, a közelében kicsit később tűnik elő a kész rajz (sk vonal, hk satírozás)
 ink(I,P,t,u){const e=W.PENCIL.idx(P,t),l1=(.22*W.PENCIL.HZ)|0,l2=(.4*W.PENCIL.HZ)|0;if(e<I.i){I.q.setTransform(1,0,0,1,0,0);I.q.clearRect(0,0,I.c.width,I.c.height);I.i=-1}if(e===I.i)return;const q=I.q,p=G.dp;q.setTransform(1,0,0,1,0,0);
  for(let i=I.i+1;i<=e;i++){if(P.D[i]){const b=i&&P.D[i-1]?i-1:i;q.strokeStyle=I.ps;q.lineCap='round';q.lineWidth=Math.max(11*u,I.lw||0)*p;q.globalAlpha=1;q.beginPath();q.moveTo(P.X[b]*p,P.Y[b]*p);q.lineTo(P.X[i]*p+.01,P.Y[i]*p);q.stroke()}
   let j=i-l1;if(j>=0&&P.D[j]&&j%4===0){q.globalAlpha=.12;q.beginPath();q.arc(P.X[j]*p,P.Y[j]*p,(26+20*F.h(j))*u*p,0,PI2);q.fillStyle=I.ps;q.fill()}
   j=i-l2;if(I.ph&&j>=0&&P.D[j]&&j%6===0){q.globalAlpha=.1;q.beginPath();q.arc((P.X[j]+(F.h(j)-.5)*150*u)*p,(P.Y[j]+(F.h(j+3)-.5)*150*u)*p,(40+60*F.h(j+7))*u*p,0,PI2);q.fillStyle=I.ph;q.fill()}}
  q.globalAlpha=1;I.i=e},
 mkink(sk,hk){const c=mk(sk.width,sk.height),q=c.getContext('2d');return{c,q,i:-1,sk,hk,ps:q.createPattern(sk,'no-repeat'),ph:hk&&q.createPattern(hk,'no-repeat')}},
 // egy teljes képernyős réteg a színpadra; z nagyítás a közép körül
 put(c,a){if(a<=0)return;const x=G.x;x.globalAlpha=a>1?1:a;x.drawImage(c,0,0,G.w,G.h);x.globalAlpha=1},
 // a kéz: árnyék, mozdulatlan kar, és a hegy kitéréséhez legközelebbi ujjállás
 hand(P,t,u){const A=D.HAND,I=G.I,o=W.PENCIL.at(P,t,PG.o),s=u/A.K,N=A.N,a=I.hand,g=I.grip;if(!a||!g)return;const cx=F.cl(Math.round(((o[0]-o[3])/s/A.RNG+1)/2*(N-1)),0,N-1),cy=F.cl(Math.round(((o[1]-o[4])/s/A.RNG+1)/2*(N-1)),0,N-1),k=cy*N+cx,bw=A.BOX[2],bh=A.BOX[3];
  let H=PG.H;if(!H||H.width!==a.width){H=PG.H=mk(a.width,a.height);PG.k=-1}if(PG.k!==k){const q=PG.hq=PG.hq&&PG.hq.canvas===H?PG.hq:H.getContext('2d');if(PG.k<0)q.drawImage(a,0,0);q.clearRect(A.BOX[0]+2,A.BOX[1]+2,bw-4,bh-4);q.drawImage(g,cx*bw+2,cy*bh+2,bw-4,bh-4,A.BOX[0]+2,A.BOX[1]+2,bw-4,bh-4);PG.k=k}
  const x=G.x,z=o[2],m=s*(1+.025*z),w=a.width,h=a.height,X=o[3]-A.TIP[0]*m+5*u*z,Y=o[4]-A.TIP[1]*m-15*u*z;if(I.hsh){x.globalAlpha=.95-.25*z;const e=1+.03*z;x.drawImage(I.hsh,X-4*u*z,Y+26*u*z,w*m*e,h*m*e)}x.globalAlpha=1;x.drawImage(H,X,Y,w*m,h*m)},
 // terjedési térkép: a (cx,cy) pontból induló, rongyos szélű front; 0 az indulás, 1 az utolsó pont
 front(cx,cy,ns){const k=G.w>G.h?200/G.w:120/G.w,w=Math.max(8,Math.round(G.w*k)),h=Math.max(8,Math.round(G.h*k)),o=new Float32Array(w*h),R=Math.hypot(Math.max(cx,G.w-cx),Math.max(cy,G.h-cy))*k;let a=9,b=-9;for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){const v=o[i]=Math.hypot(x-cx*k,y-cy*k)/R*(1-ns)+f2(x*.075+3,y*.075)*ns+f2(x*.3,y*.3)*ns*.22;if(v<a)a=v;if(v>b)b=v}for(let i=0;i<o.length;i++)o[i]=(o[i]-a)/(b-a);
  const c=mk(w,h),q=c.getContext('2d'),d=q.createImageData(w,h),e=mk(w,h),r=e.getContext('2d');return{o,c,q,d,p:new Uint32Array(d.data.buffer),e,r,ed:r.createImageData(w,h)}},
 // a lap a front mögött eltűnik; burn: a szélén elszenesedik és parázslik, különben fény járja át. Előbb a lap réteget kell megrajzolni (L).
 eat(M,L,u,burn){const n=M.o.length,p=M.p,E=M.ed.data,sf=burn?.035:.2,f=u*(1+sf*2.2)-sf;for(let i=0;i<n;i++){const v=M.o[i],k=F.cl((f-v)/sf+.5,0,1);p[i]=(k*255)<<24;const j=i*4;if(burn){const dd=v-f,ch=dd<0?1:F.cl(1-dd/.1,0,1),g=F.cl(1-Math.abs(dd-.006)/.03,0,1);E[j]=26+229*g;E[j+1]=12+150*g*g;E[j+2]=6+50*g*g*g;E[j+3]=255*Math.max(ch*(2-ch)*.97*ch,g)}else{const g=F.cl(1-(v-f)/.26,0,1);E[j]=255;E[j+1]=200+44*g;E[j+2]=110+90*g;E[j+3]=235*g*g}}
  M.q.putImageData(M.d,0,0);M.r.putImageData(M.ed,0,0);const q=L.q;q.setTransform(1,0,0,1,0,0);q.imageSmoothingEnabled=true;q.globalAlpha=1;q.globalCompositeOperation=burn?'source-atop':'source-atop';q.drawImage(M.e,0,0,L.c.width,L.c.height);q.globalCompositeOperation='destination-out';q.drawImage(M.c,0,0,L.c.width,L.c.height);q.globalCompositeOperation='source-over'},
 // parázsszemek: a lap szélétől felszállnak, sodródnak és kihűlnek
 embers(t,a,u){const x=G.x;x.globalCompositeOperation='lighter';for(let i=0;i<70;i++){const b=F.h(i)*1.5,p=(t-b)/(1.1+1.5*F.h(i+2));if(p<=0||p>=1)continue;const X=G.w*F.h(i+5)+F.n1(t*.9+i*3)*46*u,Y=G.h*(.95*F.h(i+7)+.12)-(p*150-p*p*60)*u*(.5+F.h(i+9)),r=(1.2+2.6*F.h(i+11))*u*1.6*(1-p*.5),k=(1-p)*a*(.65+.35*Math.sin(t*17+i));if(k<=0)continue;x.globalAlpha=k*.5;x.drawImage(G.gl[1],X-r*5,Y-r*5,r*10,r*10);x.globalAlpha=k;x.fillStyle=p<.4?'#ffd98a':'#ff7a2a';x.fillRect(X-r/2,Y-r/2,r,r)}G.nor()}
};
G.fr.push(()=>{if(PG.H)PG.H.width=1;PG.H=PG.hq=PG.gr=null;PG.k=-1});
W.FPAGE=PG;
})(window);
