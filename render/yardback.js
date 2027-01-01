/* DrillBear v8.60 – a bázis építményeinek saját síkja (YBK): a műhely, a tároló, a trafó, a csarnok, a központ, az SG-3 és a vonat
   a gép vonala MÖGÖTT áll, hogy a gép sínje szabad legyen. Számok: data/yard.js BACK, távlat: core/gfx/yard.js (YRDC).
   Az eltolás egyetlen kicsinyítés: a hátsó sík rajzai ugyanazzal a kóddal, egy átszámolt nézettel (v) készülnek, a vászon f-szeres méretarányában,
   ezért a sütött csempék és a mozgó részek maguktól a helyükre kerülnek, új sütés és képkockánkénti foglalás nélkül.
   Használat: const q=YBK.in(V); … rajz a q nézettel … YBK.out(V). Kikapcsolva (YBK.on hamis) a nézet változatlan. Kikapcsolás képkészítéshez: localStorage du_back = 0. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('yardback');
const D=W.YARDDATA,B=D.BACK,C=W.YRDC;
let off=false;try{off=!!(W.localStorage&&W.localStorage.getItem('du_back')==='0')}catch(e){}
let R=null;// a valódi nézet, amelyre a fények visszaszámolódnak
const lamp=(x,y,r,a)=>{const f=YBK.f;R.lamp(x*f,y*f,r*f,a)},GL={push(o){const f=YBK.f;o.x*=f;o.y*=f;o.r*=f;return R.GL.push(o)}};
const v={x:null,w:0,h:0,cx:0,cy:0,Ys:0,rx:0,ry:0,ts:0,dt:0,day:1,hr:0,K:10,zo:1,lit:true,lamp,GL,dr:null,act:null,hh:0,
 SX:m=>v.cx+(m-v.rx)*v.K,SY:m=>v.cy+(m-v.ry)*v.K};
const YBK={en:!off,on:false,was:false,done:false,f:1,z:0,v,sg:null,
 // a képkocka elején (SYARD.draw): él-e a hátsó sík
 begin(V){YBK.done=false;const G=W.GSURF,F=W.FRB;YBK.on=!!(YBK.en&&V&&V.K>0&&W.SYARD&&SYARD.A>=1&&G&&G.want&&G.want()&&W.GBASE&&GBASE.r&&F&&F.ok());YBK.f=YBK.on?C.f(B.Y):1;YBK.z=YBK.on?C.z(B.Y):0;if(YBK.on!==YBK.was){YBK.was=YBK.on;if(W.SBK&&SBK.T.length)SBK.drop()/* a bázis csempéin más tárgyak vannak */}return YBK.on},
 // a hátsó sík nézete; a vászon átállítása nélkül
 view(V){if(!YBK.on)return V;const f=YBK.f,q=v;R=V;q.x=V.x;q.K=V.K;q.w=V.w/f;q.h=V.h/f;q.cx=V.cx/f;q.Ys=(V.Ys-YBK.z*V.K)/f;q.rx=V.rx;q.ry=V.ry;q.cy=q.Ys+V.ry*V.K;q.ts=V.ts;q.dt=V.dt;q.day=V.day;q.hr=V.hr;q.zo=V.zo;q.lit=V.lit;q.dr=V.dr;q.act=V.act;q.hh=V.hh;return q},
 in(V){if(!YBK.on)return V;V.x.save();V.x.scale(YBK.f,YBK.f);return YBK.view(V)},
 out(V){if(YBK.on)V.x.restore()},
 // a hátsó sík egy pontja a képernyőn: m hely, z magasság (m)
 X(V,m){return V.cx+(m-V.rx)*V.K*YBK.f},
 Y(V,z){return V.Ys-(YBK.z+z*YBK.f)*V.K},
 // ugyanez a gép síkjának méterében (füstpamacshoz)
 wx(rx,m){return rx+(m-rx)*YBK.f},
 wz(z){return YBK.z+z*YBK.f},
 // a vonat saját vágánya: a daru sínjének festett képe, a lejtőn a terepet követve
 rail(V,hill){const G=W.YGATE;if(!G||!G.rdy())return;const s=W.YGATED.SPR.rail,L=s[5],K=V.K,x=V.x,a=Math.max(0,Math.floor(((V.rx-V.cx/K)-B.RAIL[0])/L)),b=V.rx+(V.w-V.cx)/K;
  for(let i=a;;i++){const m=B.RAIL[0]+i*L;if(m>b||m>=B.RAIL[1])break;const e=hill?SYARD.e(m):0,d=hill?(e-SYARD.e(m+L))/L:0;x.save();x.transform(1,d,0,1,V.SX(m),V.Ys-e*K);x.drawImage(G.o.c,s[0],s[1],s[2],s[3],0,-(s[6]-s[7]-B.RAIL_DN)*K,L*K+.5,s[6]*K);x.restore();YBK.n++}},
 n:0,
 // a hátsó sík egésze, a tárgyak között, mélység szerint (SYARD.draw): tetők, vágány, a bázis csempéi, vonat
 base(V,hill){if(!YBK.on)return;YBK.done=true;YBK.n=0;const q=YBK.in(V);try{if(W.FRB&&FRB.on)FRB.back(q.x,q);YBK.rail(q,hill);GBASE.pre(q.x,q);GBASE.ground(q.x,q,!!hill)}finally{YBK.out(V)}},
 // a DEPÓ tábla a hátsó raktárépületen: a kapu festett táblájának üres mása, rajta a felirat; nyelv és napszak szerint egyszer sül
 sign(x,p,Ys,rx,cx,K){const G=W.YGATE;if(!YBK.on||!G||!G.rdy())return;const S=B.SIGN,lg=W.I18N?I18N.lang:'hu',ft=W.document.fonts&&W.document.fonts.status==='loaded'?1:0;let o=YBK.sg;if(!o){const c=W.document.createElement('canvas'),g=c.getContext('2d');if(!g)return;o=YBK.sg={c,g,key:-1,lg:'',ft:0}}
  if((o.key!==G.o.key||o.lg!==lg||o.ft!==ft)&&SCN.hot('gt')&&SYARD.take(o.key<0)){const s=S.SRC,g=o.g,w=o.c.width=s[2]*2,h=o.c.height=s[3]*2;g.drawImage(SCN.px('gt'),s[0],s[1],s[2],s[3],0,0,w,h);let t='Depó';try{if(W.I18N&&lg!=='hu')t=I18N.tr(t)}catch(e){}
   g.font='bold '+h*.72+'px "Zilla Slab",Georgia,serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle=W.YGATED.SIGN.C;g.fillText(t.toUpperCase(),w/2,h*.53,w*.9);SYARD.shade(o,G.o.key);o.key=G.o.key;o.lg=lg;o.ft=ft}
  if(o.key<0)return;const f=C.f(p[2]),k=K*f,w=S.W*k;x.drawImage(o.c,C.sx(p[1],rx,cx,K,f)-w/2+S.DX*k,Ys-C.z(p[2])*K-S.Z*k,w,w*S.SRC[3]/S.SRC[2])}
};
W.YBK=YBK;
})(typeof window!=='undefined'?window:globalThis);
