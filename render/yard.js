/* DrillBear v8.28 – a bázis homokos udvara (SYARD): távlatban futó homok, hátrafutó vágányok, udvari tárgyak, távoli gyársor.
   Számok: data/yard.js, képletek: core/gfx/yard.js (YRDC), képek: assets/scene/yard_*.webp (render/scene.js SCN tölti be).
   - Öt lap sül 2D vászonra (homokcsempe, vágánycsík, gyársor, tárgyak, elülső csík) a napszak és a borultság lépcsőjével; képkockánként legfeljebb egy.
     A homokcsempe soronként a távlat szerint keskenyedik, ezért a kamera mozgása pontosan egy nyírás: csempénként egyetlen drawImage.
   - v8.33: a teljes pályán ez a felszín él (SYARD.A); a domboldalon a homokcsempe szeletekben követi a terepet (YRDC.slope), új sütés nélkül. Amíg a képek nincsenek meg, a régi felszín rajzolódik.
   Sorrend: SYARD.frame (js/complex.js para, az ég előtt) -> a hegyek és az erdő (1 − A) erővel -> régi talajsáv, ha A < 1 -> SYARD.draw (index.html, a perem után).
   Képkockánként nincs foglalás. Kikapcsolás képkészítéshez, méréshez: localStorage du_yard = 0. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('yard');
const D=W.YARDDATA,C=W.YRDC,KS=['yg','yf','yp'],SL=4,NL=5,TM=new Float64Array(5);
let off=false;try{off=!!(W.localStorage&&W.localStorage.getItem('du_yard')==='0')}catch(e){}
const mk=()=>{const d=W.document;if(!d||!d.createElement)return null;const c=d.createElement('canvas');c.width=c.height=1;const g=c.getContext&&c.getContext('2d');return g?{c,g,key:-1,k:0}:null};
const px=(c,i)=>parseInt(c.slice(1+i*2,3+i*2),16);
const Y={on:!off,A:0,hill:false,L:[],kD:0,n:0,st:{bake:0,draw:0},
 // mindhárom kép megvan
 ok(){if(!Y.on||!D||!W.SCN)return false;for(let i=0;i<KS.length;i++)if(!SCN.ok(KS[i]))return false;return true},
 // a fűszegély ereje a Pixi-talajon: a bázis sütött csempéin nincs fű, ha az udvar él
 grass(baked){return baked?(Y.ok()?0:1):1-Y.A},
 init(){if(Y.L.length)return true;for(let i=0;i<NL;i++){const o=mk();if(!o){Y.L.length=0;return false}Y.L.push(o)}return true},
 // a szorzó szín egy lépcsőhöz
 tint(key,far){const N=far?D.NIGHT_FAR:D.NIGHT;const cq=D.CQ+1,b=key%C.kn(),u=Math.floor(b/cq)/D.DQ,v=(b%cq)/D.CQ;const wt=W.YWX?YWX.wet(Math.floor(key/C.kn())):0;let s='rgb(';for(let i=0;i<3;i++)s+=Math.round((px(N,i)+(255-px(N,i))*u)*(1+(px(D.CAST,i)/255-1)*v)*(1+(px(D.WX.WET,i)/255-1)*wt))+(i<2?',':')');return s},
 // az állapot kulcsa: napszak, borultság, eső és hó (a SITEB és az FRB is ezt használja)
 key(V){return C.key(V.day,W.HWX&&HWX.cast?HWX.cast():0)+C.kn()*(W.YWX?YWX.code():0)},
 // a kész rajz árnyalása: szorzás a rajzolt képpontokon belül
 shade(o,key,far){const g=o.g,w=o.c.width,h=o.c.height;g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;/* a szorzás az átlátszó részt is kitölti: utána a másolat vágja vissza */const t=Y.tint(key,far);if(t!=='rgb(255,255,255)'){const m=Y.L[NL]||(Y.L[NL]=mk());if(m){m.c.width=w;m.c.height=h;m.g.drawImage(o.c,0,0);g.globalCompositeOperation='multiply';g.fillStyle=t;g.fillRect(0,0,w,h);g.globalCompositeOperation='destination-in';g.drawImage(m.c,0,0);m.c.width=m.c.height=1}}
  g.globalCompositeOperation='source-over'},
 // egy talajlap (0: homokcsempe, 1: vágánycsík) sora soronként, a távlat szerint keskenyedve; a vágány közepe, a homok bal széle a rögzített pont
 bakeG(i,key,k){const o=Y.L[i],im=SCN.px('yg'),g=o.g,K=Y.K*k,wm=i?D.TM:D.TILE,sx=i?D.GW:0,sw=i?D.TW:D.GW,h=Math.ceil(D.ZT*K),w=Math.ceil((wm+(i?0:D.LAP))*K);
  o.c.width=w;o.c.height=h;g.imageSmoothingEnabled=true;
  for(let r=0;r<h;r++){const z=D.ZT-(r+.5)/K,f=C.fz(z),dw=wm*K*f,sy=Math.min(D.GH-1,Math.max(0,(1-z/D.ZT)*D.GH-.5)),x0=i?w/2-dw/2:0;
   g.drawImage(im,sx,sy,sw,1,x0,r,dw,1);if(!i)g.drawImage(im,0,sy,D.LAP/wm*sw,1,dw,r,D.LAP*K*f,1)}
  if(W.YWX)YWX.ground(o,i,Math.floor(key/C.kn()),K);if(!i)Y.deep(o,key,K);Y.shade(o,key);o.key=key;o.k=k;Y.st.bake++},
 // éjjel a homok hátrafelé sötétbe vész: a távoli sorok sötétítése, DEEP: a legtávolabbi sor ereje, ettől a magasságtól (m)
 deep(o,key,K){const u=1-Math.floor(key%C.kn()/(D.CQ+1))/D.DQ;if(!(u>0))return;const g=o.g,h=o.c.height,q=g.createLinearGradient(0,0,0,h-D.DEEP[1]*K);q.addColorStop(0,'rgba(6,7,12,'+(1-D.DEEP[0])*u+')');q.addColorStop(1,'rgba(6,7,12,0)');g.fillStyle=q;g.globalCompositeOperation='source-atop'/* v8.67: csak a homokra; a csempe üres sarkába festve kékes foltként a domb mögé lógott */;g.fillRect(0,0,o.c.width,h);g.globalCompositeOperation='source-over'},
 // az elülső csík (4): a gép alatt futó sín, előtte homok kövekkel, perem; a világgal együtt mozog
 bakeS(key,k){const o=Y.L[SL],im=SCN.px('yg'),K=Y.K*k,s=D.STRIP;o.c.width=Math.ceil(D.TILE*K);o.c.height=Math.ceil((s.Z1-s.Z0)*K);o.g.imageSmoothingEnabled=true;o.g.drawImage(im,0,D.GH,D.GW,s.H,0,0,o.c.width,o.c.height);if(W.YWX)YWX.ground(o,SL,Math.floor(key/C.kn()),K);Y.shade(o,key);o.key=key;o.k=k;Y.st.bake++},
 // a gyársor (2) és a tárgyak lapja (3): az eredeti felbontásban
 bakeP(i,key){const o=Y.L[i],im=SCN.px(KS[i-1]);o.c.width=im.width;o.c.height=im.height;o.g.drawImage(im,0,0);{const s=W.YWX?YWX.snow(Math.floor(key/C.kn())):0;if(s>0){YWX.caps(o,D.WX.CAP*s,D.WX.CAP_A);if(i===2){const n=D.FZ/(D.FM*o.c.height/o.c.width);YWX.cover(o.g,0,o.c.height*(1-n),o.c.width,o.c.height*n,D.WX.SAND[0]*s);YWX.cover(o.g,0,0,o.c.width,o.c.height*(1-n),D.WX.FAR*s*.5)}}}Y.shade(o,key,i===2);if(i===2)Y.av(im,key);o.key=key;o.k=1;Y.st.bake++},
 // a távoli síkság átlagszíne (a gyársor kép alsó sora) a lejtő mögötti kitöltéshez
 // v8.47: kicsi, a processzoron tartott vásznon újraszámolva: a kész lap visszaolvasása megállította a videokártyát
 fc:'',vc:null,av(im,key){try{const n=D.SLICE.CROP;if(!Y.vc){const c=W.document.createElement('canvas');c.width=64;c.height=2;Y.vc=c.getContext('2d',{willReadFrequently:true})}const v=Y.vc;v.globalCompositeOperation='source-over';v.drawImage(im,0,im.height-n-2,im.width,2,0,0,64,2);if(W.YWX)YWX.cover(v,0,0,64,2,D.WX.SAND[0]*YWX.snow(Math.floor(key/C.kn())));v.globalCompositeOperation='multiply';v.fillStyle=Y.tint(key,true);v.fillRect(0,0,64,2);const d=v.getImageData(0,0,64,2).data;let r=0,g=0,b=0,k=0;for(let i=0;i<d.length;i+=4){r+=d[i];g+=d[i+1];b+=d[i+2];k++}if(k)Y.fc='rgb('+Math.round(r/k)+','+Math.round(g/k)+','+Math.round(b/k)+')'}catch(e){Y.fc=''}},
 /* v8.47: képkockánként az egész felszínen (udvar, épületek, daru, kapu) legfeljebb EGY lap sül; ha a régi változata megvan, csak minden GAP-edik képkockában.
    Hazaérkezéskor eddig 4-5 sült egyszerre */
 lim:false,left:1,fn:0,take(miss){if(!Y.lim)return true;if(Y.left<=0||!miss&&Y.fn%D.GAP)return false;Y.left=0;return true},
 // képkockánként egyszer, az ég előtt: a láthatóság és legfeljebb egy sütés
 frame(V){if(W.SITEB)SITEB.on=false;if(W.FRB)FRB.on=false;Y.A=0;if(!V||!Y.ok()||!W.THEME||!THEME.hd||!THEME.hd()||!Y.init())return 0;const K=V.K,w=V.w;if(!(K>0)||!(w>0)||!Number.isFinite(V.Ys)||!Number.isFinite(V.rx)||!Number.isFinite(V.cx))return 0;
  const a=C.alpha(V.rx);if(!(a>0))return 0;
  return Y.fresh(V)?0:Y.A=a},
 // a lapok frissítése; igaz, ha valamelyik még hiányzik
 fresh(V){const K=V.K,Z=W.ZM,k=Math.min(D.K_MAX,((W.THEME&&THEME.dpw)||1)*(V.zo>0&&Number.isFinite(V.zo)?V.zo:1)*(Z&&Z.az>0?Z.az:1)),key=Y.key(V);Y.K=K;let miss=false,left=1;
  for(let i=0;i<NL;i++){const o=Y.L[i],g=i<2||i===SL,old=o.key!==key||(g&&Math.abs(o.k/k-1)>D.K_TOL);if(old&&left>0&&SCN.hot(g?'yg':KS[i-1])&&Y.take(o.key<0)){left--;if(i<2)Y.bakeG(i,key,k);else if(i===SL)Y.bakeS(key,k);else Y.bakeP(i,key)}if(o.key<0)miss=true}
  if(left>0&&W.YGATE)YGATE.frame(key);return miss},
 // v8.47: hazafelé, amíg a felszín nem látszik (a csörlő sötétje alatt is): a lapok előre elkészülnek a mostani napszakra
 pre(V){if(V.Ys>0||!(V.K>0)||typeof S==='undefined'||!(S.st==='H'||W.WIN&&WIN.on()||S.st==='U'&&S.depth<D.PRE_M)||!Y.ok()||!W.THEME||!THEME.hd||!THEME.hd()||!Y.init())return;Y.fresh(V);if(W.SITEB)SITEB.pre(V);if(W.FRB)FRB.pre(V);if(W.SBK)SBK.pre(V)},
 // az udvar: homok, gyársor, vágányok, tárgyak – hátulról előre
 // a terep magassága a kamera szintjéhez képest (m)
 e(m){return W.HILL?HILL.E(m)-HILL.e0:0},
 // a homok és az elülső csík a domboldalon, szeletenként
 slopeF(x,Ys,w,rx,cx,K){const d=D.TILE/D.SLICE.N,yf=Ys-D.SLICE.FILL*K;
  // lefelé nézve a homoksík hátulja és a gyársor közé a távoli síkság kerül, csak a talajvonal fölé
  if(Y.fc){x.fillStyle=Y.fc;for(let i=Math.floor((rx-cx/K)/d),z=Math.floor((rx+(w-cx)/K)/d);i<=z;i++){const m=i*d,yb=Ys-Math.max(Y.e(m),Y.e(m+d))*K;if(yb>yf)x.fillRect(cx+(m-rx)*K-1,yf,d*K+2,yb-yf)}}},
 slopeG(x,Ys,w,rx,cx,K){const T=Y.L[0],k=T.k,n=D.SLICE.N,d=D.TILE/n,h=T.c.height,fm=C.fz(D.ZT);
  for(let i=C.first(rx,cx,K),z=C.last(rx,cx,w,K);i<=z;i++){const a=i*D.TILE;for(let j=0;j<n;j++){const m0=a+j*d,m1=m0+d,xa=cx+(m0-rx)*K,xb=cx+(m1-rx)*K;if(Math.max(xa,xb,cx+(m1-rx)*K*fm)<-2||Math.min(xa,cx+(m0-rx)*K*fm)>w+2)continue;if(!C.slope(TM,a,m0,m1,Y.e(m0),Y.e(m1),rx,cx,Ys,K))continue;
   const s0=j*d*K*k*fm,s1=Math.min(T.c.width,(j*d+d+D.LAP)*K*k);x.save();x.transform(1,TM[0],TM[1],TM[2],TM[3],TM[4]);x.drawImage(T.c,s0,0,s1-s0,h,s0/k,-D.ZT*K,(s1-s0)/k,h/k);x.restore();Y.n++}}},
 slopeS(x,Ys,w,rx,cx,K){const o=Y.L[SL],n=D.SLICE.N*2,d=D.TILE/n,q=o.c.width/n,s=D.STRIP,th=(s.Z1-s.Z0)*K;for(let i=Math.floor((rx-cx/K)/d),z=Math.floor((rx+(w-cx)/K)/d);i<=z;i++){const m=i*d,j=((i%n)+n)%n,e0=Y.e(m),e1=Y.e(m+d);x.save();x.transform(1,(e0-e1)/d,0,1,cx+(m-rx)*K,Ys-e0*K);x.drawImage(o.c,j*q,0,q,o.c.height,0,-s.Z1*K,d*K+.6,th);x.restore();Y.n++}},
 // egy tárgysor eleme; p = [tárgy, hely, mélység]
 prop(x,p,Ys,w,rx,cx,K){const s=D.SPR[p[0]],f=C.f(p[2]),kf=K*f,X=C.sx(p[1],rx,cx,K,f)+s[4]*kf,ww=s[5]*kf;if(X>w||X+ww<0)return;x.drawImage(Y.L[3].c,s[0],s[1],s[2],s[3],X,Ys-C.z(p[2])*K-(s[6]-D.GND+(Y.hill?Y.e(p[1]):0))*kf,ww,s[6]*kf);Y.n++},
 // v8.35: villanyvezeték: oszlopok és a köztük belógó drót (oszlopközönként egy-egy kép); a talp a lejtőbe süllyed, a talaj fölötti része látszik
 line(x,Ys,w,rx,cx,K){const l=D.LINE,s=D.SPR.tower,q=l.S,f=C.f(l.Y),kf=K*f,z=C.z(l.Y)*K,c=Y.L[3].c,i0=Math.max(0,Math.floor((C.sx(0,rx,cx,K,f)*-1/kf-l.X0)/l.D)-1);
  for(let i=i0;i<l.N;i++){const m=l.X0+i*l.D,X=C.sx(m,rx,cx,K,f);if(X-8*kf>w)break;if(X+(l.D+8)*kf<0)continue;const e=Y.hill?Y.e(m):0,yb=Ys-z-e*kf,g=Y.hill?(Y.e(m+l.FOOT)-Y.e(m-l.FOOT))/(2*l.FOOT):0,dn=Math.abs(g)*l.FOOT*kf;
   if(i<l.N-1){const e1=Y.hill?Y.e(m+l.D):0;x.save();x.transform(1,(e-e1)/l.D,0,1,X,yb+dn);x.drawImage(c,q[0],q[1],q[2],q[3],-l.ARM*kf,-l.Z1*kf,(l.D+2*l.ARM)*kf,(l.Z1-l.Z0)*kf);x.restore();Y.n++}
   if(X+8*kf<0)continue;const lx=X+s[4]*kf,ww=s[5]*kf,ty=yb+dn-(s[6]-D.GND)*kf;if(dn>.5){x.save();x.beginPath();x.moveTo(lx,ty-2);x.lineTo(lx+ww,ty-2);x.lineTo(lx+ww,yb-g*7*kf+.3*kf);x.lineTo(lx,yb+g*7*kf+.3*kf);x.closePath();x.clip()}x.drawImage(c,s[0],s[1],s[2],s[3],lx,ty,ww,s[6]*kf);if(dn>.5)x.restore();Y.n++}},
 draw(x,Ys,w,h,rx,cx,K,V,hill){if(W.SITEB)SITEB.on=false;if(W.FRB)FRB.on=false;const a=Y.A;Y.n=0;if(W.YBK){YBK.on=false;YBK.done=false}if(!(a>0)||!(K>0)||!Number.isFinite(Ys)||!Number.isFinite(rx)||!hill&&(Ys<D.STRIP.Z0*K||Ys-D.ZT*2*K>h))return false;Y.hill=!!hill;const BK=W.YBK&&YBK.begin(V)?YBK:null;let bd=!BK;/* v8.61: az építmények síkja a gép mögött */
  const g0=x.globalAlpha,L=Y.L,T=L[0],kT=T.k;x.globalAlpha=g0*a;
  const cl=hill&&V&&V.hp&&V.hp.length>1&&W.HDFX&&HDFX.part;if(cl){x.save();HDFX.part(x,V.hp,0);x.clip()}/* v8.67: a dombtető mögötti homok, a távoli síkság és a gyársor a talaj szelvénye elé nem lóghat */
  if(hill)Y.slopeF(x,Ys,w,rx,cx,K);else for(let i=C.first(rx,cx,K),n=C.last(rx,cx,w,K);i<=n;i++){const m=i*D.TILE;x.save();x.transform(1,0,C.shear(m,rx),1,cx+(m-rx)*K,Ys);x.drawImage(T.c,0,-D.ZT*K,T.c.width/kT,T.c.height/kT);x.restore();Y.n++}
  // gyársor
  {const o=L[2],f=D.FF,tw=D.FM*K*f,th=tw*o.c.height/o.c.width,y=Ys-D.FB*K+D.FZ*K*f-th;let X=C.sx(0,rx,cx,K,D.FP)-tw/2;X-=Math.ceil(X/tw)*tw;for(;X<w&&Y.n<64;X+=tw,Y.n++)if(hill){const c=D.SLICE.CROP;x.drawImage(o.c,0,0,o.c.width,o.c.height-c,X,y,tw+.5,th*(1-c/o.c.height))}else x.drawImage(o.c,X,y,tw+.5,th)}
  // v8.67: a domb homokja a gyársor elé kerül, különben a kép alsó éle vízszintesen levágná a domb tetejét
  if(hill)Y.slopeG(x,Ys,w,rx,cx,K);
  // vágányok
  {const o=L[1],ww=o.c.width/o.k,fm=C.fz(D.ZT);for(let i=0;i<D.TRACKS.length;i++){const m=D.TRACKS[i],q=(m-rx)*K,x0=cx+q,x1=cx+q*fm;if(Math.max(x0,x1)<-ww||Math.min(x0,x1)>w+ww)continue;x.save();if(hill){const e=Y.e(m);if(!C.slope(TM,m,m,m+1,e,e,rx,cx,Ys,K)){x.restore();continue}x.transform(1,Y.e(m)-Y.e(m+1),TM[1],TM[2],TM[3],TM[4])}else x.transform(1,0,C.shear(m,rx),1,x0,Ys);x.drawImage(o.c,-ww/2,-D.ZT*K,ww,o.c.height/o.k);x.restore();Y.n++}}
  if(cl)x.restore();
  // az elülső csík: a tárgyak és az épületek alatt
  if(hill)Y.slopeS(x,Ys,w,rx,cx,K);else{const o=L[SL],tw=D.TILE*K,s=D.STRIP,th=(s.Z1-s.Z0)*K;let X=C.sx(0,rx,cx,K,1);X-=Math.ceil(X/tw)*tw;for(;X<w&&Y.n<64;X+=tw,Y.n++)x.drawImage(o.c,X,Ys-s.Z1*K,tw+.5,th)}
  Y.line(x,Ys,w,rx,cx,K);
  // tárgyak
  for(let i=0;i<D.FAR_PROPS.length;i++)Y.prop(x,D.FAR_PROPS[i],Ys,w,rx,cx,K);
  {const at=!hill||!(Math.abs(W.HILL?HILL.e0:0)>D.SLICE.E0),B=at&&W.SITEB&&SITEB.begin(V)?SITEB:null,F=at&&W.FRB&&FRB.begin(V)?FRB:null,G=W.YGATE&&YGATE.begin()?YGATE:null;let st=!F;/* a tetős épületek a mélységük szerint, a tárgyak között */for(let i=0;i<D.PROPS.length;i++){const p=D.PROPS[i];if(B)B.upto(x,p[2]);if(!st&&p[2]<W.FRBD.SH_Y){if(B)B.upto(x,W.FRBD.SH_Y);F.still(x);st=true}if(!bd&&p[2]<=D.BACK.Y){if(G)G.upto(x,D.BACK.Y,Ys,w,rx,cx,K);BK.base(V,hill);bd=true}if(G)G.upto(x,p[2],Ys,w,rx,cx,K);Y.prop(x,p,Ys,w,rx,cx,K);if(BK&&p[3])BK.sign(x,p,Ys,rx,cx,K)}if(B)B.upto(x,0);if(F&&!st)F.still(x);if(!bd){if(G)G.upto(x,D.BACK.Y,Ys,w,rx,cx,K);BK.base(V,hill)}if(G){G.upto(x,0,Ys,w,rx,cx,K);if(F){G.rail(x,1,Ys,w,rx,cx,K);G.rail(x,-1,Ys,w,rx,cx,K)}}if(F)F.draw(x)}
  x.globalAlpha=g0;Y.st.draw++;return true}
};
W.SYARD=Y;
if(W.on){W.on('frame',()=>{Y.lim=true;Y.left=1;Y.fn++});W.on('world.back',V=>{try{Y.pre(V)}catch(e){if(W.DBG)DBG.err='yard-pre: '+(e.message||e)}})}
})(typeof window!=='undefined'?window:globalThis);
