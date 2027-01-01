'use strict';
/* v8.61: a bázis építményei a gép vonala mögött (render/yardback.js YBK), a gép sínje szabad */
const fs=require('fs'),path=require('path'),R=path.join(__dirname,'..'),rd=f=>fs.readFileSync(path.join(R,f),'utf8');
module.exports=({group,t,eq,near,ok,boot})=>{
group('v8.61: szabad út a gépnek a telephelyen');
const W=boot().sb,D=W.YARDDATA,C=W.YRDC,K=W.YBK,Y=W.SYARD,F=W.FRB;
const ctx=()=>{const l=[];return new Proxy({l,globalAlpha:1},{get:(o,k)=>k in o?o[k]:(...a)=>{l.push([k,...a]);return{addColorStop(){}}}})};
const view=(rx,o)=>{const V=Object.assign({x:ctx(),K:10,w:400,h:800,cx:200,cy:400,Ys:330,rx,ry:7,day:1,ts:5,dt:.016,zo:1,lit:true,L:[],GL:[]},o);V.lamp=(...a)=>V.L.push(a);V.SX=m=>(m-rx)*V.K+V.cx;V.SY=m=>V.cy+(m-7)*V.K;return V};
const live=f=>{const G=W.GSURF,B=W.GBASE,a=Y.A,ok0=F.ok,w0=G.want,r0=B.r;try{Y.A=1;F.ok=()=>true;G.want=()=>true;B.r={};return f()}finally{Y.A=a;F.ok=ok0;G.want=w0;B.r=r0;K.on=false;K.f=1;K.z=0}};
t('hátsó sík: a talaj és a méret a távlat szerinti helyen, bárhol áll a kamera',()=>live(()=>{for(const rx of[-60,0,35,250]){const V=view(rx);ok(K.begin(V));const q=K.view(V),f=C.f(D.BACK.Y);near(q.Ys*K.f,V.Ys-C.z(D.BACK.Y)*10,1e-9);
 for(const m of[-46,14,56,238]){near(q.SX(m)*K.f,C.sx(m,rx,V.cx,10,f),1e-9);near(K.X(V,m),q.SX(m)*K.f,1e-9)}near(K.Y(V,10),(q.Ys-100)*K.f,1e-9);near(q.SY(0),q.Ys,1e-9);ok(q.w*K.f>=V.w-1e-9)}}));
t('a fények a képernyőre visszaszámolva; kikapcsolva a nézet változatlan, a vászon érintetlen',()=>{live(()=>{const V=view(0);K.begin(V);const q=K.in(V);q.lamp(100,50,20,.5);q.GL.push({x:100,y:50,r:20});K.out(V);near(V.L[0][0],100*K.f,1e-9);near(V.GL[0].r,20*K.f,1e-9);eq(V.x.l.map(r=>r[0]).join(),'save,scale,restore')});
 const V=view(0);eq(K.begin(V),false);ok(K.in(V)===V);K.out(V);eq(V.x.l.length,0);eq(K.wx(3,-44),-44);eq(K.wz(5),5)});
t('hibás nézet: a hátsó sík nem kapcsol be',()=>live(()=>{eq(K.begin(null),false);eq(K.begin(view(0,{K:0})),false);eq(K.begin(view(0,{K:NaN})),false)}));
t('a gép vonalánál közelebb nem áll udvari tárgy; a sorrend hátulról előre',()=>{for(const L of[D.PROPS,D.FAR_PROPS]){let p=1e9;for(const q of L){ok(q[2]>D.BACK.Y,q.join());ok(q[2]<=p);p=q[2]}}ok(D.PROPS.some(q=>q[3]),'DEPÓ tábla');const cr=W.YGATED.CRANE.Y;ok(D.BACK.Y>cr+3,'a daru hátsó sínje az épületek előtt')});
t('a régi konténerek, garat, daru nem sül, ha a hátsó sík él; a vonat vágánya a pihenőtől az eltűnésig ér',()=>{ok(rd('render/gfxyard.js').includes('if(W.YBK&&YBK.on)Bs.B.yd1.s.visible=Bs.B.yd2.s.visible=false'));const T=W.GSDATA.TRAIN,r=D.BACK.RAIL;ok(r[0]<=T.HOME0);ok(r[1]>=T.HOME0+T.RUN+(T.MAX+2)*T.WL)});
t('a táblák az épületükkel együtt tolódnak, a LIFT táblája nem',()=>live(()=>{const V=view(20);K.begin(V);const P=W.SIGNDATA.P;near(W.SIGN.X(V,'lift'),V.SX(P.lift[0]),1e-9);near(W.SIGN.X(V,'ws'),K.X(V,P.ws[0]),1e-9);ok(rd('js/surface.js').includes('SV.cx=V.cx;SV.rx=V.rx'))}));
t('a modul be van töltve és gyorsítótárazva',()=>{ok(rd('index.html').indexOf('render/yardgate.js')<rd('index.html').indexOf('render/yardback.js'));ok(rd('sw.js').includes("'render/yardback.js'"))});
};
