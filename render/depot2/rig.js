/* render/depot2/rig.js – Depó 2.0: a fúrógép oldalképe (D2G). Nem tárolt kép: a játék aktuális modelljéből sül (JTN.iso felvétele), a páncél, a fej,
   a lánctalp szintjével és festésével, leengedett futóművel, tükrözve (orral balra). Csak akkor sül újra, ha ezek változtak (kulcs: DRIG.k()).
   Ha a modell nem rajzolható (nincs WebGL), a tartalék kép látszik (assets/depot2/mach.webp). Helyek: data/depot2.js RIG. */
(function(W){
'use strict';
const D=W.DEPOT2,K=W.D2K,SH=W.DEPOT3&&W.DEPOT3.SHEET;if(!D||!K||!SH)return;
const R=D.RIG,B=R.BOX,BW=B[2]-B[0],BH=B[3]-B[1],{sm}=K;
const X=a=>R.REAR-a,Y=b=>b-B[3];// a gép rendszeréből a jelenetbe
let key='',t0=-1e9,tk=-1e9,job=null,jk='',wk='';
const G={up:null,lo:null,ub:null,lb:null,bin:null,side:null,top:null,po:null,pc:null,n:0,err:'',rest:0,br:0,
 k(){const p=W.PNT&&PNT.st?PNT.st():null;return(W.DRIG&&DRIG.k?DRIG.k():0)+'|'+(p?p.c+p.s:'')},
 // igaz, ha a kép naprakész; különben (legfeljebb mp-enként egyszer) újrasüti
 sync(now){const J=W.JTN,n=Date.now();if(!now&&key&&n-tk<R.CHECK_MS&&n>=tk)return!!G.up;tk=n;const k=G.k();if(k===key)return true;if(n-t0<R.RETRY_MS&&n>=t0)return!!G.up;t0=n;if(!J||!J.iso||!J.isoOk||!J.isoOk())return!!G.up;
  try{if(G.bake(J)){key=k;G.n++}}catch(e){G.err=e.message||String(e)}return!!G.up},
 /* v8.23: előre, a felszínen állva: a kulcs változásakor a felvétel, a többi lépés képkockánként egy (tick); ha közben a Depó megnyílik, a sync egyben megsüti */
 warm(){const J=W.JTN;if(job)return;const k=G.k();if(k!==wk){wk=k;return}/* csak ha a kinézet már egy ellenőrzés óta nem változott (a szint képe közben töltődhet) */if(k===key&&G.up||!J||!J.iso||!J.isoOk||!J.isoOk())return;const n=Date.now();if(n-t0<R.RETRY_MS&&n>=t0)return;t0=n;jk=k;try{job=G.shot(J)}catch(e){job=null;G.err=e.message||String(e)}},
 tick(){if(!job||typeof S==='undefined'||S.st!=='idle'&&!(typeof tab!=='undefined'&&tab==3))return;if(G.k()!==jk){job=null;return}try{if(G.step(job))return;key=jk;G.n++;/* v8.53: a Műhely képe is előre elkészül, hogy a lapja ne üresen nyíljon */if(W.BPM&&typeof tab!=='undefined'&&tab!=3)BPM.sync()}catch(e){G.err=e.message||String(e)}job=null},
 // v8.47: nyitott Depónál is lépésenként; addig az előző (vagy a tartalék) kép látszik
 next(){const n=Date.now();if(job||G.up&&n-tk<R.CHECK_MS&&n>=tk)return;tk=n;const k=G.k();if(k===key&&G.up)return;wk=k;G.warm()},
 // egyben: a felvétel és minden lépése
 bake(J){job=null;const q=G.shot(J);if(!q)return false;while(G.step(q));return true},
 // a felvétel a játék modelljéről: a futómű és a test külön réteg, ferde nézetben (render/depot2/rigob.js), tükrözve
 shot(J){const T=W.TBM,O=W.D2O3,m=W.mach||mach,s=R.K,w=Math.round(BW*s),h=Math.round(BH*s),ms=T&&T.mast;if(!O)return null;let q;
  if(ms)T.mast=function(x,o){const u=T.cu;T.cu=u*.7;try{ms.call(T,x,o)}finally{T.cu=u}};// rövidebbre tolt árboc: a teteje is a képen van
  const P=W.PBD;if(P)P.mir=true;/* v8.71: a kész képet a flip tükrözi, a névtábla így olvasható marad */try{q=O.shot(J,s,w,h,[-B[0]*s,-B[1]*s],m,W.OUTL||OUTL)}finally{if(ms)T.mast=ms;if(P)P.mir=false}return q?{q,w,h,s,i:-4}:false},
 // tükrözve (orral balra), olvasható vászonra
 flip(q,i){const c=K.mk(q.w,q.h),x=c.getContext('2d',{willReadFrequently:true})/* a képpontjait többször olvassuk */;x.translate(q.w,0);x.scale(-1,1);x.drawImage(i,0,0);x.setTransform(1,0,0,1,0,0);i.width=1;return x},
 // a felvétel következő lépése (v8.45: mindegyik külön képkocka); hamis, ha ez volt az utolsó
 step(q){const i=q.i++;if(i<-1){const r=W.D2O3.pass(q.q,i+4);if(r===2)q.i=i;/* v8.53: a menetből még van hátra */if(r)return true;throw new Error('a felvétel közben megváltozott')}
  /* v8.47: két kép, két képkockában */if(i<0&&!q.lx){q.lx=G.flip(q,q.q.lo);q.i=-1;return true}
  if(i<0){q.lo=q.lx.canvas;q.x=G.flip(q,q.q.up);q.c=q.x.canvas;q.q=null;return true}const{c,x,w,h,s,lx}=q;
  // a festett talajárnyék és az izzó udvar alja lefelé elhalványul (a jelenetnek saját árnyéka van)
  if(i===0){const y0=Math.max(0,Math.round((R.SHADE[0]-B[1])*s)),H=h-y0;if(H>0&&lx.getImageData){const g=lx.getImageData(0,y0,w,H),d=g.data,f=(R.SHADE[1]-R.SHADE[0])*s;for(let y=0;y<H;y++){const u=Math.max(0,1-y/f);for(let i=y*w*4+3,e=i+w*4;i<e;i+=4)if(d[i]<235)d[i]*=u}lx.putImageData(g,0,y0)}return true}
  // a géptől különálló foltok (a felvételre került füst) eltűnnek: a Depóban saját füst száll
  if(i===1){if(W.BPM&&BPM.alone&&W.BPMDATA&&x.getImageData){const g=x.getImageData(0,0,w,h),c0=BPMDATA.CORE;if(BPM.alone(g.data,w,h,Math.round((B[2]-c0[0])*s),Math.round((c0[1]-B[1])*s)))x.putImageData(g,0,0)}return true}
  // a tükrözött felirat helyett olvasható
  if(i===2){if(W.PBD&&PBD.src())return true;/* v8.71: a festett gép felirata magától olvasható (PBD.mir) */const o=R.O2,a=(B[2]-o[0])*s,b=(o[1]-B[1])*s;x.fillStyle='#2f8a54';x.fillRect(a-o[2]/2*s,b-o[3]/2*s,o[2]*s,o[3]*s);x.fillStyle='#eafff0';x.textAlign='center';x.textBaseline='middle';x.font='700 '+(.17*s).toFixed(1)+'px "IBM Plex Sans",sans-serif';x.fillText('O₂',a,b);return true}
  if(i===3){G.tint();/* v8.45: sár a futóművön, fröccsenés a test alján (tools/depot2/dirt_pack.py) */const d=K.I.mud,M=R.MUD;if(d)for(let k=0;k<2;k++){const g=k?x:lx,o=k*3;g.save();g.globalCompositeOperation='source-atop';g.globalAlpha=M[o+2];g.drawImage(d,0,(M[o]-B[1])*s,w,(M[o+1]-M[o])*s);g.restore()}return true}
  if(i===4){q.a=G.trim(x,w,h);return true}
  q.b=G.trim(lx,w,h);G.up=q.a.c;G.lo=q.b.c;G.ub=q.a.b;G.lb=q.b.b;return false},
 // csak a kép nem üres része marad: képkockánként kevesebb képpontot kell másolni; b: helye és mérete a BOX törtrészében
 trim(x,w,h){if(!x.getImageData)return{c:x.canvas,b:[0,0,1,1]};const d=x.getImageData(0,0,w,h).data;let x0=w,x1=0,y0=h,y1=0;for(let j=0;j<h;j++)for(let i=0,o=j*w*4+3;i<w;i++,o+=4)if(d[o]>3){if(i<x0)x0=i;if(i>x1)x1=i;if(j<y0)y0=j;y1=j}
  if(x1<x0)return{c:x.canvas,b:[0,0,1,1]};const a=x1-x0+1,b=y1-y0+1,c=K.mk(a,b);c.getContext('2d').drawImage(x.canvas,-x0,-y0);return{c,b:[x0/w,y0/h,a/w,b/h]}},
 // a tartály a páncélszint színével
 tint(){const i=K.I.cont,w=K.I.swap;if(i)G.bin=G.ton(i,0,0,i.width,i.height);if(w){G.side=G.ton(w,...SH.contS);G.top=G.ton(w,...SH.contT);G.po=G.ton(w,...SH.portO,W.DEPOT3.PORT.TONE);G.pc=G.ton(w,...SH.portC,W.DEPOT3.PORT.TONE)}},
 // v8.54: a gép hátsó ajtaja: a keret és a belső mindig a helyén, a redőny felfelé nyílik (q: 0 zárt, 1 nyitott)
 port(q,br){const x=K.x,P=W.DEPOT3.PORT,b=P.BOX,D=W.DEPOT3.OB.D;if(!G.po){G.tint();if(!G.po)return}if(q>0)x.drawImage(G.po,b[0],b[1]+br,b[2]-b[0],b[3]);if(q>=1)return;x.save();if(q>0){const y=P.Y+br-P.H*q,X=P.X;x.beginPath();x.moveTo(b[0],b[1]+br);x.lineTo(b[2],b[1]+br);x.lineTo(b[2],y+(b[2]-X)*D[1]/D[0]);x.lineTo(X,y);x.lineTo(b[0],y);x.closePath();x.clip()}x.drawImage(G.pc,b[0],b[1]+br,b[2]-b[0],b[3]);x.restore()},
 ton(i,sx,sy,w,h,f){const c=K.mk(w,h),g=c.getContext('2d'),L=W.LVCOL&&LVCOL.MAT[S.u.h]||null;g.drawImage(i,sx,sy,w,h,0,0,w,h);if(f){g.globalCompositeOperation='multiply';g.fillStyle=f;g.fillRect(0,0,w,h)}if(L||f){g.globalCompositeOperation='multiply';g.globalAlpha=L?R.TINT:0;if(L){g.fillStyle='#'+L.mul.toString(16).padStart(6,'0');g.fillRect(0,0,w,h)}g.globalAlpha=1;g.globalCompositeOperation='destination-in';g.drawImage(i,sx,sy,w,h,0,0,w,h)}return c},
 // dx: a betolatás hátralévő útja; busy: ürítés közben nem süllyed tovább. Visszaadja a rugózás eltolását (m)
 draw(dt,dx,open){const x=K.x,T=K.T;G.next();
  G.rest=K.cl(G.rest+dt/4*(Math.abs(dx)<.01?1:-1),0,1);const breath=Math.sin(T*1.25),am=K.calm?.4:1,br=G.br=(.035*breath*(1-.35*G.rest)+.09*sm(G.rest)+(Math.abs(dx)>.01?.03*Math.sin(T*11):0))*am;
  K.shade(-13.2+dx,-7.6,17,7.4,.3);/* a falra vetett árnyék */K.shade(-14+dx,-1.55,15.4,2.1,.75);K.shade(-14.4+dx,-.35,13.6,.85,.8);x.save();x.translate(dx,0);
  if(G.up){const a=X(B[2]),y=Y(B[1]),l=G.lb,u=G.ub;x.drawImage(G.lo,a+l[0]*BW,y+l[1]*BH,l[2]*BW,l[3]*BH);x.drawImage(G.up,a+u[0]*BW,y+br+u[1]*BH,u[2]*BW,u[3]*BH)}
  else if(K.I.mach){if(!G.bin)G.tint();K.im('mach',X(B[2]),Y(B[1])+br*.5,BW,BH)}
  G.port(open>0?open:0,br);if(W.D2C)W.D2C.plates(br);
  // a hátsó rekesz ajtaja felgördül: mögötte az üres rekesz
  if(open>0){const b=R.BAY,a=X(b[0]),y=Y(b[1])+br,h=b[3]*Math.min(1,open);x.save();x.beginPath();x.rect(a-.12,y-.1+b[3]-h,b[2],h);x.clip();K.im('bay',a-.12,y-.1,b[2],b[3]);x.restore()}
  const p=R.PUFF,ox=R.OB.C[2]*R.OB.C[0],oy=-R.OB.C[2]*R.OB.C[1];/* a kémények a gép középsíkjában állnak */if(Math.random()<dt*(breath>.2?9:2.2))K.emit(X(p[0])+ox+dx,Y(p[1])+oy+br,.25+Math.random()*.3,-1.1-Math.random()*.5,2.6,.42,0);if(Math.random()<dt*2.5)K.emit(X(p[2])+ox+dx,Y(p[3])+oy+br,.2,-.8,1.6,.22,0);if(breath>.93&&Math.random()<dt*24)K.emit(-1.2+dx,-1.6,(Math.random()-.3)*1.8,-.15,1.5,.34,0);
  // bányapor: betolatáskor a láncok verik fel, állva a szél hordja a padlón
  if(Math.abs(dx)>.01){if(Math.random()<dt*16)K.emit(-12.6+Math.random()*12+dx,-.5,(Math.random()-.5)*1.2,-.35,2.2,.75,2)}else if(Math.random()<dt*.8)K.emit(-15+Math.random()*20,-1-Math.random()*1.1,1.3,-.05,4.5,1.2,2);
  x.restore();K.glow(X(R.EYE[0])+dx,Y(R.EYE[1])+br,.75+.12*breath,.32+.2*breath);return br}
};
W.D2G=G;if(W.on)W.on('frame',()=>G.tick());
})(typeof window!=='undefined'?window:globalThis);
