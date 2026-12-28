/* DrillBear™ – a zárófilm utolsó jelenete (v8.00): Max a hangárban, a gép mellett ülve becsukja és leteszi a könyvet; a kamera kinyílik a sáros gépre,
   a lánctalpnak támasztott pikkelyre, aztán lassan lenéz a földre. A hangár képe: render/film/hall.js; számok: data/filmhall.js. */
(function(W){
'use strict';
const F=W.FTL,G=W.FSTG,D=W.FILM,N=D.FIN,A=W.FSC,H=W.HALLD,M=H.MAN;
const shade=(X,Y,r)=>{const x=G.x;x.fillStyle='rgba(4,2,1,.5)';x.beginPath();x.ellipse(X,Y,r,r*.16,0,0,7);x.fill()};
const wedge=(X,Y,s)=>{const x=G.x;x.beginPath();x.moveTo(X,Y+1);x.lineTo(X+17,Y+1);x.lineTo(X+(s>0?15:0),Y-9);x.closePath();x.fillStyle='#4a2f1b';x.fill();x.strokeStyle='#180d08';x.lineWidth=1.1;x.stroke()};
const scale=(t,p)=>{const x=G.x,q=H.SCALE,a=N.AT.sc,v=q.H*H.U,w=v*a[3]/a[4],u=.9+.1*Math.sin(t*1.6)+.8*p;x.save();x.translate(q.X+15,q.Y-v*.5);x.rotate(q.A*1.2);x.fillStyle='rgba(4,2,1,.45)';x.fillRect(-w*.45,-v*.42,w*.9,v*.84);x.restore();shade(q.X+6,q.Y,34);
 x.save();x.translate(q.X,q.Y);x.rotate(q.A);x.scale(v/a[4],v/a[4]);G.sp('sc',-a[3]/2,-a[4]);x.restore();wedge(q.X-19,q.Y,1);wedge(q.X+7,q.Y,-1);
 G.glow(3,q.X+4,q.Y-v*.5,90,90,.45*u);x.save();x.translate(q.X,q.Y+14);x.scale(1,.24);G.glow(3,0,0,130,130,.5*u);x.restore()};
const man=t=>{const x=G.x,L=H.ACT;let i=0;while(i+1<L.length&&t>=L[i+1][0])i++;const n=L[i][1],br=1+.0035*Math.sin(t*2.1);shade(H.SH[0],H.SH[1],H.SH[2]);
 // a letett könyv a végső képen is a hordón marad
 x.save();x.translate(M.X,H.FLOOR-M.H*M.K);x.scale(M.K,M.K);if(n==='si'){x.save();x.beginPath();x.rect(H.BOOKW[0],0,H.BOOKW[1],M.H);x.clip();G.sp(H.REST,0,0);x.restore()}
 x.translate(0,M.H);x.scale(1,br);x.translate(0,-M.H);if(n.charCodeAt(0)===111)G.sp('xb',0,0);G.sp(n,0,0);x.restore()};
A.read=(t,d)=>{const x=G.x,w=G.w,v=G.h,L=W.HALL.get(),B=H.B,q=H.NEAR;let p=0;for(let k=0;k<4;k++)p=Math.max(p,F.hit(t,H.BEAT[k],k&1?.42:.2)*(k&1?1:.7));
 G.view(H.CAM,t,.35*F.hit(t,H.PUT,.18),0);const s=G.V[0],cy=G.V[2],vh=v/s;x.imageSmoothingEnabled=true;x.drawImage(L.far,B[0],B[1],B[2]-B[0],B[3]-B[1]);
 // közelről a finom kép; kinyíláskor észrevétlenül átadja a helyét
 const nr=1-F.ss(vh,700,900);if(nr>0){G.al(nr);x.drawImage(L.near,q[0],q[1],q[2],q[3]);x.globalAlpha=1}
 for(const l of H.LAMP){G.glow(0,l[0],l[1]+2,34,16,.95);G.glow(1,l[0],l[1]+20,110,90,.35)}G.glow(1,-39,388,50,56,.2);G.glow(1,-310,440,60,46,.3);
 scale(t,p);
 const b=D.AT.br,k=H.BARREL[2]*H.U/b[4];shade(H.BARREL[0]+20,H.BARREL[1],24);x.save();x.translate(H.BARREL[0],H.BARREL[1]);x.scale(k,k);G.sp('br',-b[5],-b[6]-b[4]);x.restore();man(t);
 // a letett könyv alól felszálló por
 for(let i=0;i<7;i++)G.puff(1,H.BARREL[0]-2+7*i,H.BARREL[1]-H.BARREL[2]*H.U+4,4+3*F.h(i),F.seg(t,H.PUT+.03*i,H.PUT+.5+.05*i),.45);
 G.dust(90,-460,60,1050,640,t,1.5,.55,3);G.dust(30,-90,400,240,600,t,.7,.5,31);
 const m=F.ss(vh,520,900)*(1-F.ss(cy,270,430));if(m>0){const f=L.fg,z=v/720,e=(cy-200)*1.7*z;G.scr();G.al(m);x.drawImage(f,-120*z,v-300*z-e,900*z,520*z);x.save();x.translate(w+150*z,v-250*z-e);x.scale(-1,1);x.drawImage(f,0,0,900*z,520*z);x.restore();x.globalAlpha=1}
 G.scr();G.fill('#000',Math.max(1-F.ss(t,0,.5),F.ss(t,H.FADE[0],H.FADE[1])))};
})(window);
