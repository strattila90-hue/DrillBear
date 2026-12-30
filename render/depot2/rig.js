/* render/depot2/rig.js – Depó 2.0: a fúrógép oldalképe (D2G). Nem tárolt kép: a játék aktuális modelljéből sül (JTN.iso felvétele), a páncél, a fej,
   a lánctalp szintjével és festésével, leengedett futóművel, tükrözve (orral balra). Csak akkor sül újra, ha ezek változtak (kulcs: DRIG.k()).
   Ha a modell nem rajzolható (nincs WebGL), a tartalék kép látszik (assets/depot2/mach.webp). Helyek: data/depot2.js RIG. */
(function(W){
'use strict';
const D=W.DEPOT2,K=W.D2K;if(!D||!K)return;
const R=D.RIG,B=R.BOX,BW=B[2]-B[0],BH=B[3]-B[1],SP=(R.SPLIT-B[1])/BH,{sm}=K;
const X=a=>R.REAR-a,Y=b=>b-B[3];// a gép rendszeréből a jelenetbe
let key='',t0=-1e9,tk=-1e9,job=null,jk='',wk='';
const G={up:null,lo:null,bin:null,n:0,err:'',rest:0,br:0,
 k(){const p=W.PNT&&PNT.st?PNT.st():null;return(W.DRIG&&DRIG.k?DRIG.k():0)+'|'+(p?p.c+p.s:'')},
 // igaz, ha a kép naprakész; különben (legfeljebb mp-enként egyszer) újrasüti
 sync(now){const J=W.JTN,n=Date.now();if(!now&&key&&n-tk<R.CHECK_MS&&n>=tk)return!!G.up;tk=n;const k=G.k();if(k===key)return true;if(n-t0<R.RETRY_MS&&n>=t0)return!!G.up;t0=n;if(!J||!J.iso||!J.isoOk||!J.isoOk())return!!G.up;
  try{if(G.bake(J)){key=k;G.n++}}catch(e){G.err=e.message||String(e)}return!!G.up},
 /* v8.23: előre, a felszínen állva: a kulcs változásakor a felvétel, a többi lépés képkockánként egy (tick); ha közben a Depó megnyílik, a sync egyben megsüti */
 warm(){const J=W.JTN;if(job)return;const k=G.k();if(k!==wk){wk=k;return}/* csak ha a kinézet már egy ellenőrzés óta nem változott (a szint képe közben töltődhet) */if(k===key&&G.up||!J||!J.iso||!J.isoOk||!J.isoOk())return;const n=Date.now();if(n-t0<R.RETRY_MS&&n>=t0)return;t0=n;jk=k;try{job=G.shot(J)}catch(e){job=null;G.err=e.message||String(e)}},
 tick(){if(!job||typeof S==='undefined'||S.st!=='idle')return;if(G.k()!==jk){job=null;return}try{if(G.step(job))return;key=jk;G.n++}catch(e){G.err=e.message||String(e)}job=null},
 // egyben: a felvétel és minden lépése
 bake(J){job=null;const q=G.shot(J);if(!q)return false;while(G.step(q));return true},
 // a felvétel a játék modelljéről
 shot(J){const T=W.TBM,m=W.mach||mach,q=W.JTDATA.SRC,t=K.mk(Math.ceil((q[2]-q[0])*R.K)+8,Math.ceil((q[3]-q[1])*R.K)+8),ms=T&&T.mast;
  if(ms)T.mast=function(x,o){const u=T.cu;T.cu=u*.7;try{ms.call(T,x,o)}finally{T.cu=u}};// rövidebbre tolt árboc: a teteje is a képen van
  try{if(!J.iso(t,R.K,[t.width/2,t.height/2],m,W.OUTL||OUTL,true))return false}finally{if(ms)T.mast=ms}return{J,n:J.caps,i:-1}},
 // v8.43: a másolás külön képkocka; hamis, ha közben új felvétel készült (forduló gép)
 copy(q){const J=q.J;if(J.caps!==q.n)return false;const s=J.S.s,w=Math.round(BW*s),h=Math.round(BH*s),c=K.mk(w,h),x=c.getContext('2d',{willReadFrequently:true})/* a képpontjait többször olvassuk: egyetlen visszaolvasás a videokártyáról */;x.translate(w,0);x.scale(-1,1);x.drawImage(J.cv,B[0]*s+J.S.ox,B[1]*s+J.S.oy,w,h,0,0,w,h);
  const M=R.SMOKE;for(let i=0;i<6;i+=3)x.clearRect((M[i]-B[0])*s,0,(M[i+1]-M[i])*s,(M[i+2]-B[1])*s);x.setTransform(1,0,0,1,0,0);q.c=c;q.x=x;q.w=w;q.h=h;q.s=s;return true},
 // a felvétel következő lépése; hamis, ha ez volt az utolsó
 step(q){const i=q.i++;if(i<0){if(G.copy(q))return true;throw new Error('a felvétel közben megváltozott')}const{c,x,w,h,s}=q;
  // a festett talajárnyék és az izzó udvar alja lefelé elhalványul (a jelenetnek saját árnyéka van)
  if(i===0){const y0=Math.max(0,Math.round((R.SHADE[0]-B[1])*s)),H=h-y0;if(H>0&&x.getImageData){const g=x.getImageData(0,y0,w,H),d=g.data,f=(R.SHADE[1]-R.SHADE[0])*s;for(let y=0;y<H;y++){const u=Math.max(0,1-y/f);for(let i=y*w*4+3,e=i+w*4;i<e;i+=4)if(d[i]<235)d[i]*=u}x.putImageData(g,0,y0)}return true}
  // a géptől különálló foltok (a felvételre került füst) eltűnnek: a Depóban saját füst száll
  if(i===1){if(W.BPM&&BPM.alone&&W.BPMDATA&&x.getImageData){const g=x.getImageData(0,0,w,h),c0=BPMDATA.CORE;if(BPM.alone(g.data,w,h,Math.round((B[2]-c0[0])*s),Math.round((c0[1]-B[1])*s)))x.putImageData(g,0,0)}return true}
  // a tükrözött felirat helyett olvasható
  if(i===2){const o=R.O2,a=(B[2]-o[0])*s,b=(o[1]-B[1])*s;x.fillStyle='#2f8a54';x.fillRect(a-o[2]/2*s,b-o[3]/2*s,o[2]*s,o[3]*s);x.fillStyle='#eafff0';x.textAlign='center';x.textBaseline='middle';x.font='700 '+(.17*s).toFixed(1)+'px "IBM Plex Sans",sans-serif';x.fillText('O₂',a,b);return true}
  if(i===3){G.tint();return true}
  G.cut(c);return false},
 // a kép két része: a rugózó test és a futómű
 cut(c){const h=Math.round(c.height*SP),f=(y,n)=>{const q=K.mk(c.width,Math.max(1,n)),g=q.getContext('2d');g.drawImage(c,0,-y);return q};G.up=f(0,Math.min(c.height,h+2));G.lo=f(h,c.height-h)},
 // a tartály a páncélszint színével
 tint(){const i=K.I.cont;if(!i)return;const c=K.mk(i.width,i.height),g=c.getContext('2d'),L=W.LVCOL&&LVCOL.MAT[S.u.h]||null;g.drawImage(i,0,0);if(L){g.globalCompositeOperation='multiply';g.globalAlpha=R.TINT;g.fillStyle='#'+L.mul.toString(16).padStart(6,'0');g.fillRect(0,0,c.width,c.height);g.globalAlpha=1;g.globalCompositeOperation='destination-in';g.drawImage(i,0,0)}G.bin=c},
 // dx: a betolatás hátralévő útja; busy: ürítés közben nem süllyed tovább. Visszaadja a rugózás eltolását (m)
 draw(dt,dx,open){const x=K.x,T=K.T;G.sync();
  G.rest=K.cl(G.rest+dt/4*(Math.abs(dx)<.01?1:-1),0,1);const breath=Math.sin(T*1.25),am=K.calm?.4:1,br=G.br=(.035*breath*(1-.35*G.rest)+.09*sm(G.rest)+(Math.abs(dx)>.01?.03*Math.sin(T*11):0))*am;
  K.shade(-14.4+dx,-.35,13.6,.85,.8);x.save();x.translate(dx,0);
  if(G.up){const a=X(B[2]);x.drawImage(G.lo,a,Y(R.SPLIT),BW,B[3]-R.SPLIT);x.drawImage(G.up,a,Y(B[1])+br,BW,G.up.height/(G.up.height+G.lo.height-2)*BH)}
  else if(K.I.mach){x.save();x.scale(-1,1);K.im('mach',0,-7.95+br*.5,14.79,7.95);x.restore()}
  if(W.D2C)W.D2C.plates(br);
  // a hátsó rekesz ajtaja felgördül: mögötte az üres rekesz
  if(open>0){const b=R.BAY,a=X(b[0]),y=Y(b[1])+br,h=b[3]*Math.min(1,open);x.save();x.beginPath();x.rect(a-.12,y-.1+b[3]-h,b[2],h);x.clip();K.im('bay',a-.12,y-.1,b[2],b[3]);x.restore()}
  const p=R.PUFF;if(Math.random()<dt*(breath>.2?9:2.2))K.emit(X(p[0])+dx,Y(p[1])+br,.25+Math.random()*.3,-1.1-Math.random()*.5,2.6,.42,0);if(Math.random()<dt*2.5)K.emit(X(p[2])+dx,Y(p[3])+br,.2,-.8,1.6,.22,0);if(breath>.93&&Math.random()<dt*24)K.emit(-1.2+dx,-1.6,(Math.random()-.3)*1.8,-.15,1.5,.34,0);
  x.restore();K.glow(X(R.EYE[0])+dx,Y(R.EYE[1])+br,.75+.12*breath,.32+.2*breath);return br}
};
W.D2G=G;if(W.on)W.on('frame',()=>G.tick());
})(typeof window!=='undefined'?window:globalThis);
