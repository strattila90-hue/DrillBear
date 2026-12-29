/* render/depot2/man.js – a Depó emberei (D2P), v8.14: a festett munkás részeiből (assets/depot2/man.webp) összerakott, mozgatható figura.
   A kéz helyét kell megadni, a váll és a könyök szöge abból adódik (két szakaszos kar). Méretek: data/depotyard.js MAN, TOOL. Képkockánként nem foglal.
   Helyek a talptól mérve, méterben: x előre (dir irányába), y fölfelé. */
(function(W){
'use strict';
const K=W.D2K,Q=W.DYDATA;if(!K||!Q)return;
const M=Q.MAN,TL=Q.TOOL,U=M.PPM,PI=Math.PI,cl=K.cl,len=p=>Math.hypot(p[5]-p[3],p[6]-p[4]),ang=p=>Math.atan2(p[6]-p[4],p[5]-p[3]);
const LA=len(M.arm),LF=len(M.fore),AA=ang(M.arm),AF=ang(M.fore),LT=len(M.thigh),HIP=-98,SH=[-22.8,-153,22,-154],NK=[2,-167];
// lábtartás
const LEG={STAND:0,WALK:1,SIT:2,KNEEL:3};
const T={};for(const k in TL)T[k]=k;
let I=null,row=0;const h={x:0,y:0};// a közelebbi kéz helye rajzolás után (jelenet-koordináta, m)
function part(p,x,y,a){const c=K.x;c.translate(x,y);if(a)c.rotate(a);c.drawImage(I,p[0],row*M.H,p[1],p[2],-p[3],-p[4],p[1],p[2]);if(a)c.rotate(-a);c.translate(-x,-y)}
// kar a (sx, sy) válltól a (tx, ty) célig; tool: szerszám a kézben, ta: a szöge
function arm(sx,sy,tx,ty,tool,ta){let dx=tx-sx,dy=ty-sy,d=Math.hypot(dx,dy);const mx=LA+LF-.6;if(d>mx){dx*=mx/d;dy*=mx/d;d=mx}if(d<14){dx=0;dy=14;d=14}
 const b=Math.atan2(dy,dx),a=b+Math.acos(cl((LA*LA+d*d-LF*LF)/(2*LA*d),-1,1)),ex=sx+Math.cos(a)*LA,ey=sy+Math.sin(a)*LA,f=Math.atan2(sy+dy-ey,sx+dx-ex);
 part(M.arm,sx,sy,a-AA);if(tool&&K.I.tools){const t=TL[tool],c=K.x,s=U/t[5];c.save();c.translate(sx+dx,sy+dy);c.rotate(ta);c.scale(s,s);c.drawImage(K.I.tools,0,t[0],t[1],t[2],-t[3],-t[4],t[1],t[2]);c.restore()}part(M.fore,ex,ey,f-AF);h.x=sx+dx;h.y=sy+dy}
function leg(x,y,t,k){const a=t+PI/2;part(M.thigh,x,y,t);part(M.shin,x+Math.cos(a)*LT,y+Math.sin(a)*LT,t+k)}
W.D2P={LEG,T,hand:h,
 // x, y: a talp helye; dir 1 jobbra, -1 balra néz; skin 0 szerelő, 1 kezelő (barna sisak), 2 kohász, 3 kék ruhás; mode lábtartás; ph járás fázisa; lean előredőlés (rad)
 // ax, ay a közelebbi, bx, by a távolabbi kéz célja (m; NaN: lelóg); nod fejbiccentés; mask hegesztőpajzs; tool, ta szerszám és szöge
 man(x,y,dir,skin,mode,ph,lean,ax,ay,bx,by,nod,mask,tool,ta){const c=K.x;I=K.I.man;if(!I)return;row=skin;const k=1/U;if(mode!==2)K.shade(x-.5,y-.12,1,.24,.5);c.save();c.translate(x,y);c.scale(dir*k,k);
  let hy=0,s=0,s2=0;if(mode===1){s=Math.sin(ph);s2=-s;hy=(1-Math.cos(.42*s))*88}else if(mode===2)hy=34;else if(mode===3)hy=38;
  const br=Math.sin(K.T*1.7+x)*.6,by0=HIP+hy,cs=Math.cos(lean),sn=Math.sin(lean);
  // a váll és a nyak a derék körül dől
  const v1=SH[0]*cs-(SH[1]-HIP)*sn,w1=by0+SH[0]*sn+(SH[1]-HIP)*cs+br,v2=SH[2]*cs-(SH[3]-HIP)*sn,w2=by0+SH[2]*sn+(SH[3]-HIP)*cs+br;
  if(bx===bx)arm(v2,w2,bx*U,-by*U,'',0);else arm(v2,w2,v2+(mode===1?s*15:3),w2+59,'',0);
  if(mode===0)part(M.legs,0,HIP,0);
  else if(mode===1){const co=Math.cos(ph);leg(4,by0+4,.42*s2,.8*Math.max(0,-co));leg(-4,by0+4,.42*s,.8*Math.max(0,co))}
  else if(mode===2){leg(5,by0+6,-1.02,1.02);leg(-4,by0+7,-1.1,1.14)}
  else{leg(5,by0+4,-1.1,1.1);leg(-3,by0+4,-.1,1.62)}
  part(M.torso,0,by0+br*.5,lean);part(mask?M.mask:M.head,NK[0]*cs-(NK[1]-HIP)*sn,by0+NK[0]*sn+(NK[1]-HIP)*cs+br,lean*.45+(nod||0));
  if(ax===ax)arm(v1,w1,ax*U,-ay*U,tool,ta||0);else arm(v1,w1,v1+(mode===1?-s*15:-3),w1+59,tool,ta||0);
  c.restore();h.x=x+dir*h.x*k;h.y=y+h.y*k},
 // gyakori tartások
 walk(x,y,dir,skin,ph){W.D2P.man(x,y,dir,skin,1,ph,.05,NaN,0,NaN,0,0,0,'',0)},
 idle(x,y,dir,skin){W.D2P.man(x,y,dir,skin,0,0,0,NaN,0,NaN,0,.05*Math.sin(K.T*.6+x*3),0,'',0)}
};
})(typeof window!=='undefined'?window:globalThis);
