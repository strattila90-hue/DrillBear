/* render/depot2/small.js – apró életképek nagyítóhoz (D2M), v8.14: galambok a siló korlátján, alvó macska, száradó munkaruha, a kohász és a darukezelő. Nem foglal. */
(function(W){
'use strict';
const K=W.D2K,D=W.DYDATA,U=W.D2P;if(!K||!D||!U)return;
const O=D.POST,B=D.BIRDS,F=D.FURN,SX=W.DEPOT2.SCENE.SILO_X,PX=[-2.7,-2.2,1.35,2.2,2.7],TAP=[-5.1,8.05],BX=-2.55/* a kohász kokszkosara */,{sm,cl,hs}=K;
let wx=O.SMELT[0];
W.D2M={
 // felszállás után elrepülnek, majd egyenként visszatérnek
 birds(){if(!K.on(SX,5))return;const t=W.DLV.bird;for(let i=0;i<B.N;i++){const x0=SX+PX[i],d=i<2?-1:1,s=t-i*.13,bk=B.T_BACK+i*1.3;if(s<0||t>bk+3){const u=(K.T*.6+hs(i)*9)%5,h=u<.4?Math.sin(u/.4*Math.PI)*.05:0;K.pic('bird0',x0,B.Y+h,i%2===0);continue}
   const r=t>bk?bk+3-t:s;if(r>7)continue;const g=t>bk?-d:d,x=x0+d*B.V*r*(.5+r*.14),y=B.Y-1.5*r-.4*r*r+.12*Math.sin(K.T*13+i);K.pic((K.T*7+i*.4)%1<.5?'bird1':'bird2',x,y,g<0)}},
 cat(){const c=O.CAT;if(!K.on(c[0],1))return;const x=K.x,s=1+.025*Math.sin(K.T*1.6);K.shade(c[0]-.4,c[1]-.1,.85,.2,.5);x.save();x.translate(c[0],c[1]);x.scale(1,s);K.pic2('cat');x.restore()},
 wash(){const a=O.WASH[0],b=O.WASH[1];if(!K.on(a+2,3))return;const x=K.x;x.save();x.translate(a,b);x.transform(1,0,K.calm?0:.018*Math.sin(K.T*1.1),1,0,0);x.scale(.72,.72);K.line(-.1,.03,3.75,.03,.05,'#c9b48c');K.pic2('wash');x.restore()},
 // kohász: kokszot lapátol a tűzre; az olvasztás végén hosszú rúddal mintát vesz, megnézi, és int a csapoláshoz
 smelter(dt){const y=O.SMELT[1];if(!K.on(-3,4))return;const q=W.DLV.L.q,s=F.SAMPLE,in_=q>=s[0]&&q<s[1],to=O.SMELT[0]+(q>=s[1]&&q<F.TAP0+14?.7:0),mv=Math.abs(to-wx)>.03;K.pic('bask1',BX+.35,y+.1);if(mv){const d=to>wx?1:-1;wx+=cl(to-wx,-1.3*dt,1.3*dt);U.walk(wx,y+.1,d,2,wx*4.5*d);return}
  if(in_){const u=q-s[0]-1,dip=sm(u/1.2)*sm((4.4-u)/.9),lk=u>4.4;U.man(wx,y+.1,-1,2,0,0,.08+.1*dip,.52+.12*dip,1.12,.86+.12*dip,1.16,lk?-.12:.06,0,'rod',lk?-.62:-.02-.12*(1-dip));if(u>1){const a=lk?-.62:-.02-.12*(1-dip),r=2.02,hx=U.hand.x-r*Math.cos(a),hy=U.hand.y+r*Math.sin(a);K.glow(hx,hy,.55,.95)}return}
  if(q>=s[1]&&q<F.TAP0+14){const u=q-s[1],w=u<2.2;U.man(wx,y+.1,q<F.TAP0+8?-1:1,2,0,0,0,w?.34:.12,w?1.62+.1*Math.sin(K.T*8):.85,NaN,0,-.05,0,'',0);return}
  W.D2O.shovel(wx,y+.1,2,K.T%3.2/3.2,-1,BX,y-.4,TAP[0]+.3,TAP[1])},
 // darukezelő: a kapcsolószekrény karjaival viszi az üstöt
 crane(){const p=O.CRANE;if(!K.on(p[0],1))return;const c=W.DLIN.cast(W.DLV.L.q),m=c>8?.1*Math.sin(K.T*2.4):0;U.man(p[0],p[1],-1,3,0,0,.03,.42+m,1.12,.46-m,1.0,c>0?-.1:.04*Math.sin(K.T*.5),0,'',0)}
};
})(typeof window!=='undefined'?window:globalThis);
