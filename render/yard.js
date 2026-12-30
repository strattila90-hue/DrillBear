/* DrillBear v8.25 – a bázis homokos udvara (SYARD): távlatban futó homok, hátrafutó vágányok, udvari tárgyak, távoli gyársor.
   Számok: data/yard.js, képletek: core/gfx/yard.js (YRDC), képek: assets/scene/yard_*.webp (render/scene.js SCN tölti be).
   - Négy lap sül 2D vászonra (homokcsempe, vágánycsík, gyársor, tárgyak) a napszak és a borultság lépcsőjével; képkockánként legfeljebb egy.
     A homokcsempe soronként a távlat szerint keskenyedik, ezért a kamera mozgása pontosan egy nyírás: csempénként egyetlen drawImage.
   - A bázistól távolodva áttűnik a régi rétbe és erdőbe (SYARD.A); amíg a képek nincsenek meg, vagy domb van a képen, a régi felszín rajzolódik.
   Sorrend: SYARD.frame (js/complex.js para, az ég előtt) -> a hegyek és az erdő (1 − A) erővel -> régi talajsáv, ha A < 1 -> SYARD.draw (index.html, a perem után).
   Képkockánként nincs foglalás. Kikapcsolás képkészítéshez, méréshez: localStorage du_yard = 0. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('yard');
const D=W.YARDDATA,C=W.YRDC,KS=['yg','yf','yp'],NL=4;
let off=false;try{off=!!(W.localStorage&&W.localStorage.getItem('du_yard')==='0')}catch(e){}
const mk=()=>{const d=W.document;if(!d||!d.createElement)return null;const c=d.createElement('canvas');c.width=c.height=1;const g=c.getContext&&c.getContext('2d');return g?{c,g,key:-1,k:0}:null};
const px=(c,i)=>parseInt(c.slice(1+i*2,3+i*2),16);
const Y={on:!off,A:0,L:[],kD:0,n:0,st:{bake:0,draw:0},
 // mindhárom kép megvan
 ok(){if(!Y.on||!D||!W.SCN)return false;for(let i=0;i<KS.length;i++)if(!SCN.ok(KS[i]))return false;return true},
 // a fűszegély ereje a Pixi-talajon: a bázis sütött csempéin nincs fű, ha az udvar él
 grass(baked){return baked?(Y.ok()?0:1):1-Y.A},
 init(){if(Y.L.length)return true;for(let i=0;i<NL;i++){const o=mk();if(!o){Y.L.length=0;return false}Y.L.push(o)}return true},
 // a szorzó szín egy lépcsőhöz
 tint(key){const cq=D.CQ+1,u=Math.floor(key/cq)/D.DQ,v=(key%cq)/D.CQ;let s='rgb(';for(let i=0;i<3;i++)s+=Math.round((px(D.NIGHT,i)+(255-px(D.NIGHT,i))*u)*(1+(px(D.CAST,i)/255-1)*v))+(i<2?',':')');return s},
 // a kész rajz árnyalása: szorzás a rajzolt képpontokon belül
 shade(o,key){const g=o.g,w=o.c.width,h=o.c.height;g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;/* a szorzás az átlátszó részt is kitölti: utána a másolat vágja vissza */const t=Y.tint(key);if(t!=='rgb(255,255,255)'){const m=Y.L[NL]||(Y.L[NL]=mk());if(m){m.c.width=w;m.c.height=h;m.g.drawImage(o.c,0,0);g.globalCompositeOperation='multiply';g.fillStyle=t;g.fillRect(0,0,w,h);g.globalCompositeOperation='destination-in';g.drawImage(m.c,0,0);m.c.width=m.c.height=1}}
  g.globalCompositeOperation='source-over'},
 // egy talajlap (0: homokcsempe, 1: vágánycsík) sora soronként, a távlat szerint keskenyedve; a vágány közepe, a homok bal széle a rögzített pont
 bakeG(i,key,k){const o=Y.L[i],im=SCN.I.yg,g=o.g,K=Y.K*k,E=i?0:D.EDGE.D,wm=i?D.TM:D.TILE,sx=i?D.GW:0,sw=i?D.TW:D.GW,h=Math.ceil((D.ZT+E)*K),w=Math.ceil((wm+(i?0:D.LAP))*K*C.fz(-E));
  o.c.width=w;o.c.height=h;g.imageSmoothingEnabled=true;
  for(let r=0;r<h;r++){const z=D.ZT-(r+.5)/K,f=C.fz(z),dw=wm*K*f,q=(z>=0?z:-z)/D.ZT,sy=Math.min(D.GH-1,Math.max(0,(1-q)*D.GH-.5)),x0=i?w/2-dw/2:0;
   g.drawImage(im,sx,sy,sw,1,x0,r,dw,1);if(!i)g.drawImage(im,0,sy,D.LAP/wm*sw,1,dw,r,D.LAP*K*f,1)}
  if(!i)Y.rim(g,w,h,K);Y.shade(o,key);o.key=key;o.k=k;Y.st.bake++},
 // a homokperem: világos él, lefelé sötétedő oldal, csipkés alja
 rim(g,w,h,K){const e=D.EDGE,y0=D.ZT*K,q=g.createLinearGradient(0,y0,0,h);q.addColorStop(0,'rgba(40,20,8,.12)');q.addColorStop(1,'rgba(20,10,4,'+e.DARK+')');g.fillStyle=q;g.fillRect(0,y0,w,h-y0);
  g.fillStyle='rgba(255,236,196,.35)';g.fillRect(0,y0-e.LIP*K,w,Math.max(1,e.LIP*K));
  g.globalCompositeOperation='destination-out';g.fillStyle='#000';g.beginPath();g.moveTo(0,h+1);const n=Math.ceil((D.TILE+D.LAP)/e.CELL)+1;for(let i=0;i<=n;i++){const m=i*e.CELL,d=C.edge(m);g.lineTo(m*K*C.fz(-d),y0+d*K)}g.lineTo(w+K,h+1);g.closePath();g.fill();g.globalCompositeOperation='source-over'},
 // a gyársor (2) és a tárgyak lapja (3): az eredeti felbontásban
 bakeP(i,key){const o=Y.L[i],im=SCN.I[KS[i-1]];o.c.width=im.width;o.c.height=im.height;o.g.drawImage(im,0,0);Y.shade(o,key);o.key=key;o.k=1;Y.st.bake++},
 // képkockánként egyszer, az ég előtt: a láthatóság és legfeljebb egy sütés
 frame(V){if(W.SITEB)SITEB.on=false;if(W.FRB)FRB.on=false;Y.A=0;if(!V||!Y.ok()||!W.THEME||!THEME.hd||!THEME.hd()||!Y.init())return 0;const K=V.K,w=V.w;if(!(K>0)||!(w>0)||!Number.isFinite(V.Ys)||!Number.isFinite(V.rx)||!Number.isFinite(V.cx))return 0;
  const half=Math.max(V.cx,w-V.cx)/K,a=C.alpha(V.rx,half);if(!(a>0)||(W.HILL&&HILL.vis&&HILL.vis(V.rx-half,V.rx+half)))return 0;
  const Z=W.ZM,k=Math.min(D.K_MAX,((W.THEME&&THEME.dpw)||1)*(V.zo>0&&Number.isFinite(V.zo)?V.zo:1)*(Z&&Z.az>0?Z.az:1)),key=C.key(V.day,W.HWX&&HWX.cast?HWX.cast():0);Y.K=K;let miss=false,left=1;
  for(let i=0;i<NL;i++){const o=Y.L[i],old=o.key!==key||(i<2&&Math.abs(o.k/k-1)>D.K_TOL);if(old&&left>0){left--;if(i<2)Y.bakeG(i,key,k);else Y.bakeP(i,key)}if(o.key<0)miss=true}
  if(miss)return 0;return Y.A=a},
 // az udvar: homok, gyársor, vágányok, tárgyak – hátulról előre
 draw(x,Ys,w,h,rx,cx,K,V){if(W.SITEB)SITEB.on=false;if(W.FRB)FRB.on=false;const a=Y.A;Y.n=0;if(!(a>0)||!(K>0)||!Number.isFinite(Ys)||!Number.isFinite(rx)||Ys<-D.EDGE.D*K||Ys-D.ZT*2*K>h)return false;
  const g0=x.globalAlpha,L=Y.L,T=L[0],kT=T.k;x.globalAlpha=g0*a;
  for(let i=C.first(rx,cx,K),n=C.last(rx,cx,w,K);i<=n;i++){const m=i*D.TILE;x.save();x.transform(1,0,C.shear(m,rx),1,cx+(m-rx)*K,Ys);x.drawImage(T.c,0,-D.ZT*K,T.c.width/kT,T.c.height/kT);x.restore();Y.n++}
  // gyársor
  {const o=L[2],f=D.FF,tw=D.FM*K*f,th=tw*o.c.height/o.c.width,y=Ys-D.FB*K+D.FZ*K*f-th;let X=C.sx(0,rx,cx,K,f)-tw/2;X-=Math.ceil(X/tw)*tw;for(;X<w&&Y.n<64;X+=tw,Y.n++)x.drawImage(o.c,X,y,tw+.5,th)}
  // vágányok
  {const o=L[1],ww=o.c.width/o.k,fm=C.fz(D.ZT);for(let i=0;i<D.TRACKS.length;i++){const m=D.TRACKS[i],q=(m-rx)*K,x0=cx+q,x1=cx+q*fm;if(Math.max(x0,x1)<-ww||Math.min(x0,x1)>w+ww)continue;x.save();x.transform(1,0,C.shear(m,rx),1,x0,Ys);x.drawImage(o.c,-ww/2,-D.ZT*K,ww,o.c.height/o.k);x.restore();Y.n++}}
  // tárgyak
  {const o=L[3],B=W.SITEB&&SITEB.begin(V)?SITEB:null,F=W.FRB&&FRB.begin(V)?FRB:null;let st=!F;/* a tetős épületek a mélységük szerint, a tárgyak között */for(let i=0;i<D.PROPS.length;i++){const p=D.PROPS[i];if(B)B.upto(x,p[2]);if(!st&&p[2]<W.FRBD.SH_Y){if(B)B.upto(x,W.FRBD.SH_Y);F.still(x);st=true}const s=D.SPR[p[0]],f=C.f(p[2]),kf=K*f,X=C.sx(p[1],rx,cx,K,f)+s[4]*kf,ww=s[5]*kf;if(X>w||X+ww<0)continue;x.drawImage(o.c,s[0],s[1],s[2],s[3],X,Ys-C.z(p[2])*K-(s[6]-D.GND)*kf,ww,s[6]*kf);Y.n++}if(B)B.upto(x,0);if(F){if(!st)F.still(x);F.draw(x)}}
  x.globalAlpha=g0;Y.st.draw++;return true}
};
W.SYARD=Y;
})(typeof window!=='undefined'?window:globalThis);
