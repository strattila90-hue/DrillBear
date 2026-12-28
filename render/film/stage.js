/* DrillBear™ – a kisfilm színpada (v7.42): képek betöltése, kamera, rétegek, fények, por, füst, sávok.
   Csak rajzol; minden érték a film idejéből számolódik. Rajzolás közben nem hoz létre objektumot. */
(function(W){
'use strict';
const F=W.FTL,D=W.FILM,PI2=Math.PI*2;
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const GC=['255,232,186','255,164,64','255,84,24','150,206,255','255,255,255','104,255,138'];
const G={x:null,w:1,h:1,dp:1,t:0,calm:false,res:172,rs:1/* a képpontos jelenet finomítása */,cap:2,bar:null,lk:null,vd:null,I:{},gl:null,pf:null,vg:null,gn:null,V:new Float64Array(3),ok:false,_p:null,_q:null,_qp:null,
 // ---- képek ----
 load(){if(G._p)return G._p;G.art();for(const n of D.ROCK.concat(D.FIN?D.FIN.CORE.TEX:[])){const i=new Image();i.onload=()=>{if(G._p)G.I[n]=i};i.src='assets/gfx/'+n+'.png'}G._p=Promise.all(D.IMG.map(n=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>{G.I[n]=i;ok()};i.onerror=()=>no(new Error(n));i.src=D.DIR+n+D.EXT}))).then(()=>{W.FSC.warm();G.ok=true;return true},()=>{G.free();return false});return G._p},
 // a zárófilm saját képei: csak a teljes zárófilm előtt töltődnek be
 more(P){if(!P.IMG||P===D)return Promise.resolve(true);if(G._q&&G._qp===P)return G._q;G._qp=P;const L=P.IMG.map(n=>[n,P.DIR+n+D.EXT]);if(P.PLATE)L.push(['plate',P.PLATE]);const O=P.OPT?P.OPT():[];const q=G._q=Promise.all(O.map(a=>new Promise(ok=>{const i=new Image();i.onload=()=>{if(G._q===q)G.I[a[0]]=i;ok()};i.onerror=()=>ok();i.src=a[1]})).concat(L.map(a=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>{if(G._q===q)G.I[a[0]]=i;ok()};i.onerror=()=>no(new Error(a[0]));i.src=a[1]})))).then(()=>true,()=>{G._q=null;return false});return q},
 free(){G.I={};G.ok=false;G._p=G._q=null;G.gl=G.pf=G.vg=G.vd=G.gn=G.x=null;if(W.PIX)W.PIX.free();for(const f of G.fr)f()},fr:[],
 // egyszer legyártott segédrajzok: fényfoltok, füstpamacsok, szemcse
 art(){G.gl=GC.map(c=>{const v=mk(128,128),q=v.getContext('2d'),g=q.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,`rgba(${c},1)`);g.addColorStop(.25,`rgba(${c},.55)`);g.addColorStop(.6,`rgba(${c},.14)`);g.addColorStop(1,`rgba(${c},0)`);q.fillStyle=g;q.fillRect(0,0,128,128);return v});
  // füst: 0 világos gőz, 1 barna por, 2 sötét füst
  G.pf=[[222,214,200],[142,112,80],[58,50,48]].map((c,k)=>{const v=mk(28,28),q=v.getContext('2d');for(let y=0;y<28;y++)for(let x=0;x<28;x++){const a=Math.atan2(y-14,x-14),r=Math.hypot(x-13.5,y-13.5),R=10.5+2.4*F.n1(a*2.2+k*9+20);if(r>R)continue;const l=.8+.22*((14-y)+(14-x)*.5)/14+.1*(F.h(x*7+y*31+k)-.5),e=r>R-1.4?.55:1;q.fillStyle=`rgba(${c.map(z=>Math.min(255,z*l)|0)},${.8*e})`;q.fillRect(x,y,1,1)}return v});
  const n=mk(192,192),q=n.getContext('2d'),d=q.createImageData(192,192);let s=11;for(let i=0;i<d.data.length;i+=4){s=(s*16807)%2147483647;const v=s%256;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}q.putImageData(d,0,0);G.gn=n},
 // ---- képkocka ----
 // W0,H0: rögzített méret (háttérvászonhoz), dp 1; különben a képernyőn látszó méret
 begin(cv,t,W0,H0){const dp=W0?1:Math.min(G.cap,W.devicePixelRatio||1),w=W0||cv.clientWidth||W.innerWidth,h=H0||cv.clientHeight||W.innerHeight,a=Math.round(w*dp),b=Math.round(h*dp);if(cv.width!==a||cv.height!==b){cv.width=a;cv.height=b;G.vg=null}
  G.x=G.x&&G.x.canvas===cv?G.x:cv.getContext('2d');G.w=w;G.h=h;G.dp=dp;G.t=t;G.scr();G.x.globalAlpha=1;G.x.globalCompositeOperation='source-over';G.x.fillStyle='#000';G.x.fillRect(0,0,w,h);if(W.PIX)W.PIX.size(w,h,W0?G.res:Math.round(G.res*G.rs))},
 // utómunka a jelenet után: sötétedő szélek, filmszemcse, sávok
 end(){G.look(G.lk);G.vign(.5);G.grain(.1);G.bars()},
 scr(){G.x.setTransform(G.dp,0,0,G.dp,0,0)},
 // kamera; sh: rázkódás (forrás-képpont), ro: dőlés
 view(C,t,sh,ro){if(G.calm){sh=0;ro=0}const V=F.view(G.w,G.h,C.P,C.L,t,C.B,(sh||0)*1.3+Math.abs(ro||0)*420,G.V),k=G.dp*V[0],sx=sh?F.n1(G.t*31)*sh:0,sy=sh?F.n1(G.t*37+50)*sh:0;
  if(ro){const c=Math.cos(ro)*k,s=Math.sin(ro)*k,X=V[1]-sx,Y=V[2]-sy;G.x.setTransform(c,s,-s,c,G.w/2*G.dp-c*X+s*Y,G.h/2*G.dp-s*X-c*Y)}
  else G.x.setTransform(k,0,0,k,G.w/2*G.dp-(V[1]-sx)*k,G.h/2*G.dp-(V[2]-sy)*k)},
 // ---- rétegek ----
 im(n,x,y){const i=G.I[n];if(i)G.x.drawImage(i,x||0,y||0)},
 sp(n,dx,dy){const a=D.AT[n]||D.FIN.AT[n],i=G.I[a[0]];if(i)G.x.drawImage(i,a[1],a[2],a[3],a[4],a[5]+(dx||0),a[6]+(dy||0),a[3],a[4])},
 // elforgatva-nyújtva a (px,py) pont körül
 rt(n,px,py,r,sx,sy,dx,dy){const x=G.x;x.save();x.translate(px+(dx||0),py+(dy||0));if(r)x.rotate(r);x.scale(sx||1,sy||sx||1);x.translate(-px,-py);G.sp(n,0,0);x.restore()},
 // ---- fény ----
 al(a){G.x.globalAlpha=a<0?0:a>1?1:a},
 add(){G.x.globalCompositeOperation='lighter'},nor(){G.x.globalCompositeOperation='source-over';G.x.globalAlpha=1},mul(){G.x.globalCompositeOperation='multiply'},
 glow(k,x,y,rx,ry,a){if(a<=0)return;const g=G.x;g.globalCompositeOperation='lighter';G.al(a);g.drawImage(G.gl[k],x-rx,y-(ry||rx),rx*2,(ry||rx)*2);G.nor()},
 fill(c,a){if(a<=0)return;const x=G.x;x.save();G.scr();G.al(a);x.fillStyle=c;x.fillRect(0,0,G.w,G.h);x.restore()},
 // lebegő por: n szem az adott téglalapban
 dust(n,x0,y0,x1,y1,t,s,a,seed,c){const x=G.x;x.fillStyle=c||'#ffe9b8';for(let i=0;i<n;i++){const q=i*7.31+(seed||0),u=F.h(q),v=(F.h(q+1)+t*(.012+.03*F.h(q+2)))%1,z=s*(.6+F.h(q+3)*.9);G.al(a*(.25+.75*F.h(q+4))*Math.sin(v*Math.PI)*(.6+.4*Math.sin(t*2+q)));x.fillRect(x0+(x1-x0)*u+Math.sin(t*.7+q)*s*5,y1+(y0-y1)*v,z,z)}x.globalAlpha=1},
 // füstpamacs, p: élettartam 0–1
 puff(k,x,y,r,p,a){if(p<=0||p>=1)return;const s=r*(.5+p*.9),g=G.x,o=g.imageSmoothingEnabled;g.imageSmoothingEnabled=false;G.al(a*(1-p)*Math.min(1,p*6));g.drawImage(G.pf[k],x-s,y-s,s*2,s*2);g.imageSmoothingEnabled=o;g.globalAlpha=1},
 // szikrák egy pontból; p: élettartam mp, g: nehézség
 spark(n,x,y,t,v,g,a0,a1,s,seed){const q=G.x;q.globalCompositeOperation='lighter';for(let i=0;i<n;i++){const z=i*3.17+seed,L=.25+.45*F.h(z),u=t+F.h(z+1)*L;if(u<0)continue;const c=Math.floor(u/L),p=u-c*L,b=z+c*13.7,an=a0+(a1-a0)*F.h(b+2),w=v*(.4+.9*F.h(b+3)),vx=Math.cos(an)*w,vy=Math.sin(an)*w,X=x+vx*p,Y=y+vy*p+g*p*p,k=1-p/L;q.globalAlpha=k;q.strokeStyle=k>.6?'#fff3c4':k>.3?'#ffb648':'#ff6a1c';q.lineWidth=s*(.5+k);q.beginPath();q.moveTo(X,Y);q.lineTo(X-vx*.03,Y-(vy+2*g*p)*.03);q.stroke()}G.nor()},
 // ---- utómunka ----
 pix(z,ox,oy){const p=W.PIX,x=G.x;p.show();G.scr();x.imageSmoothingEnabled=false;z=z||1;const w=G.w*z,h=G.h*z;x.drawImage(p.cv,(G.w-w)/2+(ox||0),(G.h-h)/2+(oy||0),w,h);x.imageSmoothingEnabled=true},
 // sötétség képe lyukkal: középen átlátszó, a sugár 46/64-énél már teljesen fekete
 hd(){if(!G.vd){const v=mk(128,128),q=v.getContext('2d'),g=q.createRadialGradient(64,64,6,64,64,46);g.addColorStop(0,'rgba(7,6,8,0)');g.addColorStop(.42,'rgba(7,6,8,.2)');g.addColorStop(.75,'rgba(7,6,8,.68)');g.addColorStop(1,'rgba(7,6,8,1)');q.fillStyle=g;q.fillRect(0,0,128,128);G.vd=v}},
 // lámpafény a sötétben: a képernyő (cx,cy) pontja körüli R sugarú körön kívül minden fekete
 hole(cx,cy,R,a){const x=G.x,q=R*64/46,l=cx-q,t=cy-q,r=cx+q,b=cy+q;G.hd();G.scr();G.al(a);x.drawImage(G.vd,l,t,q*2,q*2);x.fillStyle='rgb(7,6,8)';if(t>-2)x.fillRect(0,0,G.w,t+2);if(b<G.h+2)x.fillRect(0,b-2,G.w,G.h-b+2);const y0=Math.max(0,t),h=Math.min(G.h,b)-y0;if(h>0){if(l>-2)x.fillRect(0,y0,l+2,h);if(r<G.w+2)x.fillRect(r-2,y0,G.w-r+2,h)}x.globalAlpha=1},
 // egységes tónus és egyetlen fényforrás (data/filmlook.js)
 look(L){if(!L)return;const x=G.x,m=Math.max(G.w,G.h),S=L[4]*m*2.9;G.scr();if(L[0]>0){x.globalCompositeOperation='color';G.al(L[0]);x.fillStyle=D.TINT[L[5]];x.fillRect(0,0,G.w,G.h);x.globalCompositeOperation='source-over'}
  G.hd();G.al(L[1]);x.drawImage(G.vd,G.w*L[2]-S/2,G.h*L[3]-S/2,S,S);x.globalAlpha=1},
 vign(a){const x=G.x;if(!G.vg){const v=mk(96,96),q=v.getContext('2d'),g=q.createRadialGradient(48,48,20,48,48,66);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.6,'rgba(0,0,0,.35)');g.addColorStop(1,'rgba(0,0,0,.95)');q.fillStyle=g;q.fillRect(0,0,96,96);G.vg=v}G.scr();G.al(a);x.drawImage(G.vg,0,0,G.w,G.h);x.globalAlpha=1},
 grain(a){const x=G.x,s=384,k=Math.floor(G.t*18),ox=-F.h(k)*192,oy=-F.h(k+.5)*192;G.scr();x.globalCompositeOperation='overlay';G.al(a);for(let X=ox;X<G.w;X+=s)for(let Y=oy;Y<G.h;Y+=s)x.drawImage(G.gn,X,Y,s,s);G.nor()},
 bars(){const B=G.bar||D.BAR,t=G.t,n=B.length;let i=0;while(i+3<n&&t>=B[i+3])i+=3;const j=Math.min(i+3,n-3),u=F.ss(t,B[i],B[j]),k=F.ss(G.w/G.h,.72,1.45),a=B[i+1]+(B[i+2]-B[i+1])*k,b=B[j+1]+(B[j+2]-B[j+1])*k,h=G.h*(a+(b-a)*u);if(h<=.5)return;G.scr();G.x.fillStyle='#000';G.x.fillRect(0,0,G.w,h);G.x.fillRect(0,G.h-h,G.w,h)}
};
W.FSTG=G;W.FSC=W.FSC||{};
})(window);
