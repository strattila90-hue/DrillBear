/* render/depot2/coke.js – a kohó tüzelője (D2O), v8.14: rakás -> rakodó -> tölcsér -> kosár -> targonca -> szénledobó. A targoncák órája a DLIN tk-ja (DLV.L). Nem foglal. */
(function(W){
'use strict';
const K=W.D2K,D=W.DYDATA,Y=W.DYRD,M=W.D2P;if(!K||!D||!Y||!M)return;
const O=D.POST,Q=W.DEPOT2.TRUCK,YF=Y.ground(Q.Y_FAR),YN=Y.ground(Q.Y_NEAR),SH=2.6/* egy lapátolás ideje, s */,{cl,sm,hs}=K;
// lapátoló ember: hátul merít, elöl önt; t 0..1; d a szórás iránya; (gx, gy) a merítés, (tx, ty) az öntés helye
function shovel(X,y,s,t,d,gx,gy,tx,ty){const dig=t<.42,f=dig?-d:d,u=dig?sm(Math.sin(t/.42*Math.PI)):sm((t-.42)/.26)*sm((1-t)/.2),hx=dig?.3+.22*u:.3+.3*u,hy=dig?.75-.18*u:.8+(cl(y-ty,.4,2)-.8)*.62*u,a=dig?.55+.2*u:.3-.75*u;
 M.man(X,y,f,s,0,0,dig?.18+.2*u:.1,hx-.12,hy+.12,hx+.24,hy-.02,.08,0,'shovel',a);
 if(t>.42&&t<.6){const x=X+d*(hx+.95*Math.cos(a)),q=y-hy+.95*Math.sin(a);K.coke(x,q-.06,.12);K.coke(x-d*.12,q-.04,.1)}
 else if(t>.6&&t<.78){const v=(t-.6)/.18,x0=X+d*1.35,y0=y-hy-.45;for(let i=0;i<3;i++)K.coke(x0+(tx-x0)*v+hs(i)*.16,y0+(ty-y0)*v-.5*Math.sin(v*Math.PI)+hs(i+5)*.14,.09)}}
W.D2O={shovel,SH,
 // rakás és tölcsér a jobb szélen; a rakodó addig dolgozik, amíg a targoncák járnak
 heap(dt){if(!K.on(O.HEAP+1,4))return;const L=W.DLV.L,run=L.coke<=D.COKE.MAX-1||L.tk%Y.HALF>0;K.pic('heap',O.HEAP,YN+.02);K.shade(O.FUNNEL-1,YN+.1,2,.5,.6);K.pic('funnel',O.FUNNEL,YN+.3);
  const X=O.LOADER,y=YN+.42;if(run)shovel(X,y,3,K.T%SH/SH,-1,X+.9,y-.3,O.FUNNEL+.35,YN+.3-2.25);else M.man(X,y,-1,3,0,0,.02,.3,1.05,NaN,0,.05*Math.sin(K.T*.6),0,'shovel',1.35)},
 // szénledobó a sín előtt: innen csúszik a koksz a kohóhoz
 chute(){if(K.on(O.CHUTE,2)){K.shade(O.CHUTE-1.3,YF-.05,2.6,.6,.6);K.pic('chute',O.CHUTE,YF+.38)}},
 // kosár a villán (a targonca saját rendszerében, mozgásiránnyal előre): full rakott; pour 0..1 öntés, fill 0..1 töltés közben
 basket(z,full){K.pic2At(full?'bask1':'bask0',2.35,-z)},
 // zúduló koksz: ledobónál a kosárból, tölcsérnél a kosárba
 flow(L){const t=L.tk%Y.HALF,h=Q.T_WAIT/2;if(!(t>0)||t>h)return;const u=t/h;if(K.on(O.CHUTE,2))for(let i=0;i<14;i++){const v=(hs(i)+K.T*2.4)%1;if(hs(i+30)<u*1.6&&hs(i+30)>u*1.6-1)K.coke(O.CHUTE-.45+hs(i+9)*.9,YF-1+v*.75,.1)}
  if(K.on(O.FUNNEL,2))for(let i=0;i<14;i++){const v=(hs(i+3)+K.T*2.4)%1;K.coke(O.FUNNEL-.2+hs(i+9)*.4,YN-1.1+v*.55,.1)}}
};
})(typeof window!=='undefined'?window:globalThis);
