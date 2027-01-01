/* DrillBear v8.28 – a gépek síkjában álló építmények távlati részei (FRB): a LIFT betonlapja és két feljárója, a műhely és a csarnok teteje és oldalfala,
   az álló építmények, a daru és a gép vetett árnyéka; a rácsos daru képe (render/gantry.js kéri).
   Számok: data/frontbld.js, képlet: SBLC.plane (core/gfx/sitebld.js), képek: assets/scene/front_day.webp, front_light.webp (render/scene.js SCN tölti be).
   - Minden lap egyetlen drawImage egyetlen egyenes vonalú átalakítással; a hátulról látszó és a képen kívüli lapok kimaradnak.
   - Két lap sül a napszak, a borultság és a világítás lépcsőjével (0: építmények és árnyékok, 1: daru), képkockánként legfeljebb egy.
   - A homlokfalakat a bázis csempéibe a part() teszi (js/gfxsite.js, js/gfxbase.js), képkockánkénti költség nélkül.
   A SYARD.draw hívja, a bázis csempéi előtt. Amíg a képek nincsenek kész, FRB.on = false, és a régi rajz él. Kikapcsolás: localStorage du_front = 0. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('frontbld');
const D=W.FRBD,C=W.SBLC,Q=D.SPR,NP=D.P.length,o3=[0,1,0];
let off=false;try{off=!!(W.localStorage&&W.localStorage.getItem('du_front')==='0')}catch(e){}
const mk=()=>{const d=W.document;if(!d||!d.createElement)return null;const c=d.createElement('canvas');c.width=c.height=1;const g=c.getContext&&c.getContext('2d');return g?{c,g,key:-1}:null};
const T={en:!off,on:false,n:0,sh:0,L:[],F:[],G:[1,0,0],ct:null,tx:{},st:{bake:0,draw:0},
 ok(){return!!(T.en&&W.SCN&&SCN.ok('fd')&&SCN.ok('fl'))},
 init(){if(T.L.length)return true;for(let i=0;i<3;i++){const o=mk();if(!o){T.L.length=0;return false}T.L.push(o)}for(let i=0;i<NP;i++)T.F.push(C.fit(D.P[i],1,Q[D.P[i][0]][4],[0,0,0]));C.fit(D.G,0,0,T.G);return true},
 lit(V){return V.day<W.SITEBD.LIT&&V.lit!==false},
 key(V){return SYARD.key(V)*2+(T.lit(V)?1:0)},
 // egy lap: 0 a daru alatti rész (építmények, árnyékok), 1 a daru
 bake(i,key){const o=T.L[i],m=T.L[2],g=o.g,im=SCN.px('fd'),r=Q.cr,y=i?r[1]:T.y0(),h=i?r[3]:im.height-y,w=i?r[2]:im.width,X=i?r[0]:0,q=SYARD.tint(key>>1),lit=i&&key&1;o.c.width=w;o.c.height=h;o.y=y;g.drawImage(im,X,y,w,h,0,0,w,h);
  const sn=W.YWX?YWX.snow(Math.floor((key>>1)/YRDC.kn())):0;if(sn>0){const x=W.YARDDATA.WX;if(i)YWX.caps(o,x.CAP*1.2*sn,x.CAP_A);else for(let k=0;k<D.SNOW.length;k++){const r=Q[D.SNOW[k]];YWX.cover(g,r[0],r[1]-y,r[2],r[3],x.ROOF*sn)}}
  if(q!=='rgb(255,255,255)'||lit){m.c.width=w;m.c.height=h;m.g.drawImage(o.c,0,0);g.globalCompositeOperation='multiply';g.fillStyle=q;g.fillRect(0,0,w,h);if(lit){g.globalCompositeOperation='lighter';g.drawImage(SCN.px('fl'),0,0,w,h)}
   g.globalCompositeOperation='destination-in';g.drawImage(m.c,0,0);g.globalCompositeOperation='source-over';m.c.width=m.c.height=1}
  o.key=key;T.st.bake++},
 // a daru a kép tetején áll: alatta kezdődik a többi (a kisebb lap olcsóbb)
 y0(){let y=1e9;for(const k in Q)if(k!=='cr'&&k!=='sf'&&k!=='lf')y=Math.min(y,Q[k][1]);return y},
 may(o,k){return SCN.hot('fd',k&1?'fl':'')&&SYARD.take(o.key<0)},
 // v8.47: a két lap még a föld alatt, hazafelé (SYARD.pre)
 pre(V){if(T.begin(V)){T.on=false;T.crane(V)}},
 // a daru kész lapja, vagy null (akkor a régi daru rajzolódik)
 crane(V){if(!V||!T.ok()||!T.init())return null;const o=T.L[1],k=T.key(V);if(o.key!==k&&T.cb!==V.ts&&T.may(o,k)){T.cb=V.ts;T.bake(1,k)}return o.key<0?null:o.c},
 // a daru három darabban, egész képpontos forráshatárokkal (nincs köztük rés)
 pieces(x,c,X,Y,K){const q=Q.cr,p=D.PPM;for(let i=0;i<D.CR.length;i++){const r=D.CR[i],sx=Math.round((r[0]-q[5])*p),sy=Math.round((q[8]-r[3])*p),sw=Math.min(c.width-sx,Math.round((r[1]-r[0])*p)),sh=Math.min(c.height-sy,Math.round((r[3]-r[2])*p));x.drawImage(c,sx,sy,sw,sh,X+q[5]*K+sx*K/p,Y-q[8]*K+sy*K/p,sw*K/p,sh*K/p)}},
 // egy lap a világba: f a mélység-illesztés, xb a kép szeme, q a kép adata, p képpont/m, dx: a kép eltolása a világban
 put(x,V,q,f,p,dx){const K=V.K;C.plane(f,q[4],V.rx-dx,o3);if(!(o3[1]>.02))return;const a=o3[1]*K,c=-o3[2]*K,e=V.cx+(o3[0]+dx-V.rx)*K,z0=-q[8],z1=-q[7],l=e+q[5]*a+Math.min(c*z0,c*z1),r=e+q[6]*a+Math.max(c*z0,c*z1);if(!(l<V.w&&r>0))return;
  x.save();x.transform(a,0,c,K,e,V.Ys);x.drawImage(T.L[0].c,q[0],q[1]-T.L[0].y,q[2],q[3],q[5],z0,q[2]/p,q[3]/p);x.restore();T.n++},
 // a képkocka elején: készen van-e
 begin(V){T.on=false;T.n=0;if(!V||!(V.K>0)||!T.ok()||!T.init())return false;const o=T.L[0],k=T.key(V);if(o.key!==k&&T.may(o,k))T.bake(0,k);if(o.key<0)return false;
  T.sh=D.SH_A*Math.max(0,Math.min(1,(V.day-.3)/.7))*(1-.8*(W.HWX&&HWX.cast?HWX.cast():0));T.V=V;return T.on=true},
 // az álló építmények árnyéka a homokon (a közeli tárgyak előtt)
 still(x){if(!T.on||!(T.sh>.01))return;const a=x.globalAlpha;x.globalAlpha=a*T.sh;const q=W.YBK?YBK.in(T.V):T.V;T.put(x,q,Q.hs,T.G,D.SP,0);if(W.YBK)YBK.out(T.V);x.globalAlpha=a},
 // a síkok, majd a daru és a gép árnyéka
 draw(x){if(!T.on)return;const V=T.V,a=x.globalAlpha;const bk=!!(W.YBK&&YBK.on);for(let i=bk?D.BN:0;i<NP;i++)T.put(x,V,Q[D.P[i][0]],T.F[i],D.PPM,0);if(bk)T.face(x,V);
  if(T.sh>.01){x.globalAlpha=a*T.sh;const G=W.GANT;if(G&&G.ok&&G.here())T.put(x,V,Q.hc,T.G,D.SP,G.c[0]);T.mach(x,V);x.globalAlpha=a}T.st.draw++},
 // v8.60: a műhely és a csarnok teteje, oldalfala a hátsó sík nézetével (YBK.base)
 back(x,q){for(let i=0;i<D.BN;i++)T.put(x,q,Q[D.P[i][0]],T.F[i],D.PPM,0)},
 // a LIFT betonlapjának eleje a gép síkjában (a hátsó sík csempéin nincs rajta)
 face(x,V){const q=Q.lf,K=V.K,X=V.cx+(q[5]-V.rx)*K,w=(q[6]-q[5])*K;if(X>V.w||X+w<0)return;x.drawImage(T.L[0].c,q[0],q[1]-T.L[0].y,q[2],q[3],X,V.Ys-q[8]*K,w,(q[8]-q[7])*K);T.n++},
 // a gép árnyéka: a felszínen, vízszintes géppel; balra néző gépnél a kép az orra köré tükrözve
 mach(x,V){if(typeof S==='undefined'||!(S.depth<=.01)||W.HYD&&(HYD.seq||HYD.pose>.02))return;const s=W.HYD?HYD.side():1,m=Number.isFinite(V.mx)?V.mx:S.x;T.put(x,V,s<0?T.ml:Q.hm,T.G,D.SP,s<0?m+15:m)},
 // egy homlokfal a bázis sütött képébe (Pixi); true = a kép került be
 part(c,P,k,X,Y){if(!T.ok())return false;const q=Q[k];let t=T.tx[k];if(!t||T.tb!==SCN.I.fd||T.tp!==P){if(T.tb!==SCN.I.fd||T.tp!==P)T.tx={};T.tb=SCN.I.fd;T.tp=P;t=T.tx[k]=new P.Texture(P.Texture.from(SCN.I.fd).baseTexture,new P.Rectangle(q[0],q[1],q[2],q[3]))}
  const s=new P.Sprite(t);s.position.set(X(q[5]),Y(q[8]));s.width=q[6]-q[5];s.height=q[8]-q[7];c.addChild(s);return true},
 // a lánctalp alatti sötét folt: egyszer sül (a gép rajza hívja, index.html), képkockánként egy másolás
 contact(x){let c=T.ct;if(!c){const o=mk();if(!o)return false;c=o.c;c.width=256;c.height=32;const g=o.g,q=g.createRadialGradient(0,0,4,0,0,128);q.addColorStop(0,'rgba(0,0,0,'+D.CONT[2]+')');q.addColorStop(1,'rgba(0,0,0,0)');g.setTransform(1,0,0,.125,128,16);g.fillStyle=q;g.fillRect(-128,-128,256,256);T.ct=c}
  x.drawImage(c,-6-D.CONT[0]/2,2.15-D.CONT[1]/2,D.CONT[0],D.CONT[1]);return true}
};
T.ml=Q.hm;
W.FRB=T;
})(typeof window!=='undefined'?window:globalThis);
