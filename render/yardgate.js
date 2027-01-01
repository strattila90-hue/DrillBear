/* DrillBear v8.43 – a telep eleje a homokos udvarban (YGATE): kapu, kerítés, növényzet, teherautó; a daru két sínje és két kerete a térben; az akna szája.
   Számok: data/yardgate.js, távlat: core/gfx/yard.js (YRDC), kép: assets/scene/yard_gate.webp. Egyetlen lap sül a napszak, borultság, eső és hó lépcsőjével (SYARD.key);
   tárgyanként egy másolás, vektoros rajz nincs. Kikapcsolás képkészítéshez: localStorage du_gate = 0. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('yardgate');
const D=W.YGATED,C=W.YRDC,Q=D.SPR,LS=D.LIST,NL=LS.length,CR=D.CRANE,H=W.YARDDATA.H,DD=W.YARDDATA.D;
let off=false;try{off=!!(W.localStorage&&W.localStorage.getItem('du_gate')==='0')}catch(e){}
const fr=y=>DD/(DD+y),zr=y=>H*y/(DD+y);
const T={en:!off,o:null,i:0,n:0,V:null,st:{bake:0},
 ok(){return!!(T.en&&W.SCN&&SCN.ok('gt'))},
 rdy(){return!!(T.o&&T.o.key>=0&&T.ok())},
 // SYARD.frame hívja, ha ebben a képkockában más még nem sült; true = most sült
 frame(key){if(!T.ok())return false;let o=T.o;if(!o){const d=W.document,c=d&&d.createElement?d.createElement('canvas'):null,g=c&&c.getContext&&c.getContext('2d');if(!g)return false;o=T.o={c,g,key:-1,k:1}}
  if(o.key===key||!SCN.hot('gt')||!SYARD.take(o.key<0))return false;const im=SCN.px('gt'),g=o.g,w=im.width,h=im.height;o.c.width=w;o.c.height=h;g.drawImage(im,0,0);const q=Q.gate,s=D.SIGN,p=q[2]/q[5];
  g.font='bold '+(s.H*p*1.35)+'px "Zilla Slab",Georgia,serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle=s.C;g.fillText(s.T,q[0]+(s.X-q[4])*p,q[1]+(q[6]-q[7]-s.Z)*p,s.W*p);
  const sn=W.YWX?YWX.snow(Math.floor(key/C.kn())):0;if(sn>0)YWX.caps(o,W.YARDDATA.WX.CAP*sn,W.YARDDATA.WX.CAP_A);SYARD.shade(o,key);o.key=key;T.st.bake++;return true},
 // egy tárgy a talajra állítva: m hely, y mélység, len: a kerítés levágott hossza
 spr(x,k,m,y,len,Ys,w,rx,cx,K,e){const s=Q[k],f=fr(y),kf=K*f,X=cx+(m-rx)*kf+s[4]*kf,q=len>0&&len<s[5]?len/s[5]:1,ww=s[5]*kf*q;if(X>w||X+ww<0)return;x.drawImage(T.o.c,s[0],s[1],s[2]*q,s[3],X,Ys-zr(y)*K-(s[6]-s[7]+e)*kf,ww,s[6]*kf);T.n++},
 begin(){T.i=0;T.n=0;return T.rdy()},
 // a tárgyak a megadott mélységig (SYARD.draw, a többi tárgy között)
 upto(x,y,Ys,w,rx,cx,K){for(;T.i<NL&&LS[T.i][2]>y;T.i++){const p=LS[T.i];T.spr(x,p[0],p[1],p[2],p[3]||0,Ys,w,rx,cx,K,SYARD.hill?SYARD.e(p[1]):0)}},
 // darusín: s = 1 a gép mögött, −1 előtte
 rail(x,s,Ys,w,rx,cx,K){if(!T.rdy())return;const y=s*CR.Y,L=Q.rail[5],f=fr(y)*K,a=Math.max(CR.X0,rx-cx/f-1),b=Math.min(CR.X1,rx+(w-cx)/f+1);for(let i=Math.floor((a-CR.X0)/L);CR.X0+i*L<b;i++){const m=CR.X0+i*L;if(i>=0)T.spr(x,'rail',m,y,Math.min(L,CR.X1-m),Ys,w,rx,cx,K,0)}},
 // a daru egyik kerete; a két keretet fent két rövid kereszttartó köti össze
 crane(V,m,s){if(!T.rdy()||!W.FRB)return false;const n=FRB.crane(V);if(!n)return false;const K=V.K,y=s*CR.Y,k=K*fr(y),X=V.cx+(m-V.rx)*k,Y=V.Ys-zr(y)*K,x=V.x;
  if(s<0){const f0=fr(CR.Y)*K,X0=V.cx+(m-V.rx)*f0,Y0=V.Ys-zr(CR.Y)*K,p=W.FRBD.PPM,q=W.FRBD.SPR.cr;for(let i=-1;i<=1;i+=2){const xa=X0+i*CR.L*f0,xb=X+i*CR.L*k,ya=Y0-CR.Z1*f0,yb=Y-CR.Z1*k;if(Math.abs(xb-xa)<.5)continue;x.save();x.transform((xb-xa)/4,(yb-ya)/4,0,1,xa,ya);x.drawImage(n,Math.round((-2-q[5])*p),Math.round((q[8]-CR.Z1)*p),4*p,Math.round((CR.Z1-CR.Z0)*p),0,0,4,(CR.Z1-CR.Z0)*k);x.restore()}}
  FRB.pieces(x,n,X,Y,k);if(s<0){const on=W.BLK?BLK(V.ts,700):Math.floor(V.ts/700)%2;x.fillStyle=on?'#ff3b2f':'#6a1410';for(let i=-1;i<=1;i+=2){x.beginPath();x.arc(X+i*(CR.L-.5)*k,Y-CR.LAMP*k,.2*K,0,6.2832);x.fill()}}return true},
 // a bázis generátora (js/power.js): festett kép; w: a szint szerinti hossza (m); a kép nagyításával tér vissza, vagy 0-val (akkor a régi rajz él)
 gen(V,w){if(!T.rdy()||!(W.SYARD.A>=1)||SYARD.hill)return 0;const g=D.GEN,k=Math.max(g.K[0],Math.min(g.K[1],w/g.W)),s=Q.gen,K=V.K*k;V.x.drawImage(T.o.c,s[0],s[1],s[2],s[3],V.SX(g.X)+s[4]*K,V.Ys-(s[6]-s[7])*K,s[5]*K,s[6]*K);return k},
 // az akna szájának állapota: hány méter mély a járat (0: nincs mit rajzolni)
 open(d){const M=D.MOUTH;return d>.05?Math.min(1,M.MIN+(1-M.MIN)*d/M.GROW):0},
 can(X){return T.rdy()&&W.SYARD.A>=1&&!SYARD.hill&&!(W.PAD&&Math.abs(X-PAD.X)<W.LIFTDATA.DECK_W+W.LIFTDATA.RAMP)},
 // front = false: a gép mögötti perem és a kút fala; true: az elülső földhányás a gép előtt
 mouth(x,X,Ys,K,d,front){const o=T.open(d);if(!(o>0))return;const s=front?Q.mf:Q.mb,g=x.globalAlpha,k=K*(.7+.3*o);x.globalAlpha=g*Math.min(1,o*1.6);x.drawImage(T.o.c,s[0],s[1],s[2],s[3],X+s[4]*k,Ys-(s[6]-s[7])*k,s[5]*k,s[6]*k);x.globalAlpha=g},
 // minden felszínre nyíló függőleges járat szája
 mouths(V,front){if(!(V.Ys>-3*V.K&&V.Ys<V.h+3*V.K)||typeof S==='undefined')return;for(let i=0;i<S.tn.length;i++){const t=S.tn[i];if(t[0]!==t[2]||t[1]===t[3]||Math.min(t[1],t[3])>.5||!T.can(t[0]))continue;const X=V.SX(t[0]);if(X>-6*V.K&&X<V.w+6*V.K)T.mouth(V.x,X,V.Ys,V.K,Math.max(t[1],t[3]),front)}}
};
W.YGATE=T;
if(W.on)on('world.back',V=>{try{if(!T.rdy()||!(W.SYARD.A>=1)||SYARD.hill||!(V.Ys>-3*V.K&&V.Ys<V.h+3*V.K))return;const B=W.YBK?YBK.in(V):V;for(let i=0;i<D.FRONT.length;i++){const q=D.FRONT[i];T.spr(V.x,'ft',q[0],0,q[1],B.Ys,B.w,B.rx,B.cx,B.K,0)}if(W.YBK)YBK.out(V)}catch(e){if(W.DBG)DBG.err='ygate: '+(e.message||e)}});
if(W.on)on('world.front',V=>{try{if(T.rdy())T.mouths(V,true)}catch(e){if(W.DBG)DBG.err='ygate: '+(e.message||e)}});
})(typeof window!=='undefined'?window:globalThis);
