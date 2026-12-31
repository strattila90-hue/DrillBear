/* DrillBear v8.28 – a bázis tetős épületei az udvaron (SITEB): irányítóközpont, alkatrészraktár, személyzeti épület, energetikai központ, konténerrakodó, parkoló.
   Számok: data/sitebld.js, képletek: core/gfx/sitebld.js (SBLC), képek: assets/scene/site_day.webp, site_light.webp (render/scene.js SCN tölti be).
   - Épületenként egy lap sül 2D vászonra a napszak, a borultság, a világítás és a nyelv lépcsőjével (képkockánként legfeljebb egy): nappali rajz, árnyalat, éjjel a saját fény, feliratok.
   - Képkockánként rétegenként egy másolás: árnyék, oldalfal (nyújtva), tető (nyírva), tetőtárgyak (mélység szerint elcsúszva), homlokzat, végül a régi mozgó részek
     (js/complex.js CX.dyn, js/complex2.js CX2.dyn) ugyanabban a helyben és méretben.
   - A SYARD.draw hívja a tárgyak mélysége szerint (upto). Amíg egy látható épület lapja nincs kész, vagy az udvar nem él, SITEB.on = false, és a régi rajz marad.
   Képkockánként nincs foglalás. Kikapcsolás képkészítéshez, méréshez: localStorage du_site = 0. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('sitebld');
const D=W.SITEBD,C=W.SBLC,N=D.B.length,NT=D.THINGS.length,sh=[0,0];
let off=false;try{off=!!(W.localStorage&&W.localStorage.getItem('du_site')==='0')}catch(e){}
const mk=()=>{const d=W.document;if(!d||!d.createElement)return null;const c=d.createElement('canvas');c.width=c.height=1;const g=c.getContext&&c.getContext('2d');return g?{c,g,key:-1}:null};
const T={en:!off,on:false,i:0,j:0,n:0,L:[],P:{},H:[],V:null,ga:1,lk:'',ln:0,st:{bake:0,draw:0},
 ok(){return!!(T.en&&W.SCN&&SCN.ok('sd')&&SCN.ok('sl'))},
 init(){if(T.L.length)return true;for(let i=0;i<=N+NT;i++){const o=mk();if(!o){T.L.length=0;return false}T.L.push(o)}
  for(const k in D.PTS)T.P[k]=new Float64Array(4);for(let i=0;i<N;i++)T.H.push({id:D.B[i].id,x:0,y:0,w:0,h:0,on:false});return true},
 lit(V){return V.day<D.LIT&&V.lit!==false},
 key(V){const k=W.I18N?I18N.lang:'hu';if(k!==T.lk){T.lk=k;T.ln++}return(SYARD.key(V)*2+(T.lit(V)?1:0))*16+(T.ln&15)},
 // egy lap: a nappali kép kivágása, szorzó árnyalat, éjjel a saját fény, végül a feliratok; ax, az: a méter-rendszer kezdőpontja a lapon (képpont)
 bake(o,key,r,id,ax,az,lit){const g=o.g,t=T.L[N+NT],w=r[2],h=r[3],im=SCN.px('sd');o.c.width=w;o.c.height=h;g.drawImage(im,r[0],r[1],w,h,0,0,w,h);const q=SYARD.tint(key>>5),wx=W.YARDDATA.WX,sn=W.YWX?YWX.snow(Math.floor((key>>5)/YRDC.kn())):0;if(sn>0){const R=D.SPR[id]&&D.SPR[id].R;if(R)YWX.cover(g,R[0],R[1],R[2],R[3],wx.ROOF*sn);YWX.caps(o,wx.CAP*1.4*sn,wx.CAP_A)}
  if(q!=='rgb(255,255,255)'||lit){t.c.width=w;t.c.height=h;t.g.drawImage(o.c,0,0);g.globalCompositeOperation='multiply';g.fillStyle=q;g.fillRect(0,0,w,h);
   if(lit){g.globalCompositeOperation='lighter';g.drawImage(SCN.px('sl'),r[0]/2,r[1]/2,w/2,h/2,0,0,w,h)}
   g.globalCompositeOperation='destination-in';g.drawImage(t.c,0,0);g.globalCompositeOperation='source-over';t.c.width=t.c.height=1}
  const X=D.TXT[id];if(X){const dk=1-(1-(key>>5)%YRDC.kn()/(YARDDATA.DQ*(YARDDATA.CQ+1)))*.45;g.textAlign='center';g.textBaseline='middle';for(let i=0;i<X.length;i++){const s=X[i],x=ax+s[1]*D.PPM,y=az-s[2]*D.PPM;g.font=(s[7]?'bold ':'')+s[3]*D.PPM+D.FONT;
   g.fillStyle='rgba(0,0,0,.45)';g.fillText(s[0],x+1.2,y+1.6,s[4]*D.PPM);g.fillStyle=lit?s[6]:s[5];g.globalAlpha=lit?1:Math.min(1,dk);g.fillText(s[0],x,y,s[4]*D.PPM);g.globalAlpha=1}g.textBaseline='alphabetic';g.textAlign='start'}
  o.key=key;T.st.bake++},
 // a képkocka elején (SYARD.draw): kész-e minden látható lap; legfeljebb egy sütés
 may(o,lit){return SCN.hot('sd',lit?'sl':'')&&SYARD.take(o.key<0)},
 // v8.47: még a föld alatt, hazafelé: minden lap a mostani napszakra (SYARD.pre)
 all:false,pre(V){T.all=true;try{T.begin(V)}finally{T.all=false;T.on=false}},
 begin(V){T.on=false;T.i=T.j=T.n=0;T.V=null;if(!V||!T.ok()||!W.SYARD||!(V.K>0)||!T.init())return false;const key=T.key(V),lit=T.lit(V);let left=1,miss=false;
  for(let i=0;i<N;i++){const b=D.B[i],o=T.L[i];if(!T.vis(V,C.x0(b)-5,b.W*b.K+10,b.Y)&&o.key<0)continue;if(o.key!==key&&left>0&&T.may(o,lit)){left--;const s=D.SPR[b.id],f=s.F;T.bake(o,key,s.AT,b.id,f[0]+b.OL*D.PPM,f[1]+(b.H+b.FT)*D.PPM,lit)}if(o.key<0)miss=true}
  for(let i=0;i<NT;i++){const q=D.THINGS[i],s=D.SMALL[q[0]],o=T.L[N+i];if(!T.vis(V,q[1]+s[4],s[5],q[2])&&o.key<0)continue;if(o.key!==key&&left>0&&T.may(o,lit)){left--;T.bake(o,key,s,q[0],-s[4]*D.PPM,s[6]*D.PPM,lit)}if(o.key<0)miss=true}
  if(miss)return false;T.V=V;T.on=true;return true},
 vis(V,m,w,y){if(T.all)return true;const f=YRDC.f(y)*V.K,X=V.cx+(m-V.rx)*f;return X<V.w+40&&X+w*f>-40},
 // minden, ami y méternél hátrébb vagy ugyanott áll, és még nincs kirajzolva
 upto(x,y){if(!T.on)return;T.ga=x.globalAlpha;while(T.i<N&&D.B[T.i].Y>=y)T.bld(x,T.i++);if(T.i<N)return;while(T.j<NT&&D.THINGS[T.j][2]>=y)T.thing(x,T.j++)},
 // a rakodó és a parkoló: egyetlen kép, a talaj a kép aljától 0,2 m-re
 thing(x,j){const V=T.V,q=D.THINGS[j],s=D.SMALL[q[0]];if(!T.vis(V,q[1]+s[4],s[5],q[2]))return;const f=YRDC.f(q[2])*V.K,X=V.cx+(q[1]-V.rx)*f;
  x.drawImage(T.L[N+j].c,X+s[4]*f,V.Ys-YRDC.z(q[2])*V.K-s[6]*f,s[5]*f,(s[6]+.2)*f);T.n++},
 bld(x,i){const V=T.V,b=D.B[i],o=T.L[i],hit=T.H[i],f=YRDC.f(b.Y)*V.K,K=f*b.K,X=V.cx+(C.x0(b)-V.rx)*f,Y=V.Ys-YRDC.z(b.Y)*V.K,c=(V.rx-b.X)/b.K;hit.on=false;
  if(!Number.isFinite(X)||!Number.isFinite(Y)||X-8*K>V.w||X+(b.W+8)*K<0)return;const s=D.SPR[b.id],p=1/D.PPM,m=o.c;
  T.shade(x,b,c,X,Y,K);
  // oldalfal: vízszintesen nyújtva
  const e=C.side(b,c);if(e){const r=e>0?s.L:s.Q,w=r[2]*p*Math.abs(e)*K,h=r[3]*p*K;x.drawImage(m,r[0],r[1],r[2],r[3],e>0?X-w+.5:X+b.W*K-.5,Y+.1*K-h,w,h)}
  // tető: nyírva
  C.roof(b,c,sh);{const r=s.R,h=r[3]*p;x.save();x.transform(K,0,-sh[1]*K,K,X+sh[0]*K,Y);x.drawImage(m,r[0],r[1],r[2],r[3],-1,-(b.H-.12)-h,r[2]*p,h);x.restore()}
  // a tetőn álló tárgyak
  for(let k=0;k<s.T.length;k++){const r=s.T[k],q=C.shift(b,r[6],c);x.drawImage(m,r[0],r[1],r[2],r[3],X+(r[4]+q)*K,Y-(r[5]+r[3]*p)*K,r[2]*p*K,r[3]*p*K)}
  if(i===0){const q=s.B;x.drawImage(m,q[0],q[1],q[2],q[3],X+D.BRIDGE*K,Y-(q[3]*p-.2)*K,q[2]*p*K,q[3]*p*K)}
  {const r=s.F;x.drawImage(m,r[0],r[1],r[2],r[3],X-b.OL*K,Y-(b.H+b.FT)*K,r[2]*p*K,r[3]*p*K)}
  // a mozgó részek
  const a=T.P[b.id],t=D.PTS[b.id];if(a)for(let k=0;k<2;k++){a[k*2]=t[k*3]+C.shift(b,t[k*3+1],c);a[k*2+1]=C.z(b,t[k*3+1],t[k*3+2])}
  const F=W.CX&&CX.dyn&&CX.dyn[b.id]||W.CX2&&CX2.dyn&&CX2.dyn[b.id];if(F&&b.id!=='st'){/* v8.28: a személyzeti épület homlokzata festett, mozgó rész nélkül */x.save();F(x,V,X,Y,K,a);x.restore()}
  hit.x=X;hit.y=Y-b.H*K;hit.w=b.W*K;hit.h=b.H*K;hit.on=true;T.n++},
 // vetett árnyék a homokon: a nap jobbról, elölről süt (az udvar tárgyaival egyformán); borult időben és éjjel halványul
 shade(x,b,c,X,Y,K){const q=D.SHADOW,V=T.V,a=q.A*Math.max(0,Math.min(1,(V.day-.3)/.7))*(1-.8*(W.HWX&&HWX.cast?HWX.cast():0));x.fillStyle=q.C;
  if(a>.01){const h=b.H,y0=q.SY*h;x.globalAlpha*=a;x.beginPath();T.pt(x,b,c,X,Y,K,0,0,1);T.pt(x,b,c,X,Y,K,q.SX*h,y0,0);T.pt(x,b,c,X,Y,K,q.SX*h,y0+b.DP,0);T.pt(x,b,c,X,Y,K,0,b.DP,0);x.closePath();x.fill();x.globalAlpha=T.ga}
  x.globalAlpha=T.ga*.28;x.fillRect(X-b.OL*K,Y+b.OB*K-1,(b.W+b.OL+.6)*K,.22*K);x.globalAlpha=T.ga},
 pt(x,b,c,X,Y,K,m,y,mv){const s=C.s(b,y),px=X+(m*s+(b.W/2)*(1-s)+c*(1-s))*K,py=Y-C.z(b,y,0)*K;mv?x.moveTo(px,py):x.lineTo(px,py)},
 // egy épület kattintható területe; null, ha most nincs a képen
 hit(id){if(T.on)for(let i=0;i<T.H.length;i++)if(T.H[i].id===id)return T.H[i].on?T.H[i]:null;return null},
 // az épület előtt álló, koppintható létesítmény van-e a ponton (akkor azé a koppintás)
 front(px,py){if(!T.on)return false;const a=W.SRF&&SRF.H;if(a)for(let i=0;i<a.length;i++){const r=a[i];if(px>=r.x&&px<=r.x+r.w&&py>=r.y&&py<=r.y+r.h)return true}
  const r=W.RIG&&RIG.hit;return!!(r&&px>=r.x&&px<=r.x+r.w&&py>=r.y&&py<=r.y+r.h)}
};
W.SITEB=T;
})(typeof window!=='undefined'?window:globalThis);
