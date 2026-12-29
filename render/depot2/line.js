/* render/depot2/line.js – a lemezsor az előtérben (D2N), v8.14: az aljáratból érkező izzó öntecs a kalapács, a hűtőkapu és az emelő alatt lemezzé válik, és a rakodóra kerül.
   Csak olvas a DLIN állapotából (core/game/depotline.js; DLV.L). A tuskó térfogata állandó: amennyivel laposabb, annyival nagyobb a két másik irányban. Nem foglal. */
(function(W){
'use strict';
const K=W.D2K,D=W.DYDATA,N=W.DLIN,Y=W.DYRD,M=W.D2P;if(!K||!D||!N||!M)return;
const L=D.LINE,O=D.POST,A=L.X,YF=Y.ground(W.DEPOT2.TRUCK.Y_FAR),TOP=YF-.5/* a görgők teteje */,WM=D.MAN&&M.LEG.WALK,H0=.52,L0=.92,o=new Float32Array(2),{cl,sm}=K;
const ROLL=[[-6.6,1.2],[-10.3,1.0],[-14.7,2.2]];
function roll(a,w){const i=K.I.roll;if(!i||!K.on(a+w/2,w))return;K.x.drawImage(i,0,0,i.width*w/6,i.height,a,YF-.65,w,.9)}
// tuskó vagy lemez: a a közepe, b az alja, n ütés után, g izzás 0..1
function piece(a,b,n,g){const x=K.x,f=N.flat(n),h=H0*f,l=L0/Math.sqrt(f),d=.24/Math.sqrt(f),i=K.I.plf,j=K.I.bil;if(!K.on(a,2))return;
 if(g<.98&&i)x.drawImage(i,5,5,143,44,a-l/2,b-h-d+.06,l,h+d);if(g>.01&&j){x.globalAlpha=Math.min(1,g*1.25);x.drawImage(j,5,5,98,62,a-l/2,b-h-d+.06,l,h+d);x.globalAlpha=1;K.glow(a,b-h*.6,1+.5*l,.55*g)}}
const D2N={YF,TOP,
 // az egész sor (a hátsó sáv síkjában), a két emberével
 draw(dt){if(K.L>-1.4)return;const S=W.DLV.L,h=S.h,x=K.x,T=K.T;
  for(let i=0;i<3;i++)roll(ROLL[i][0],ROLL[i][1]);K.shade(-6,YF-.2,4.4,.7,.6);K.pic('pit',-3.75,YF+.42);
  // az aljáratból felbukkanó öntecs
  const w=L.BEAT-4;if(S.u&&h>w){const u=sm((h-w)/3.6),a=-1.9+(A[0]+1.9)*u;x.save();x.beginPath();x.rect(-6,YF-3,3.98,4);x.clip();piece(a,TOP,0,1);x.restore();K.glow(-2.1,TOP-.2,1.2,.5)}
  if(S.p0)piece(N.x(0,h),TOP,0,N.glow(N.heat(0,h)));
  // kalapács: a kos, az állvány, majd a tuskó az üllőn
  const r=S.p1?N.ram(h):1,n=N.blows(h),f=N.flat(S.p1?n:3)*H0,ry=TOP+.03-f*(1-r)-r*(L.H_RAM+.3);K.shade(A[1]-2,YF+.2,4,.6,.7);K.pic('ram',A[1],ry-.26);K.pic('hammer',A[1],YF+.42);
  if(S.p1){piece(N.x(1,h),TOP+.05*(h<L.T_WORK?1:0),h<L.T_WORK?n:3,N.glow(N.heat(1,h)));if(h<L.T_WORK){const q=h%L.T_BLOW-L.T_FALL;if(q>=0&&q<.35)K.glow(A[1],TOP-.3,2.3,(1-q/.35)*(K.calm?.4:.9))}}
  if((S.ev&N.EV.HIT)&&!K.calm)for(let i=0;i<14;i++)K.emit(A[1]+(Math.random()-.5)*.8,TOP-.25,(Math.random()-.5)*9,-1.2-Math.random()*2.2,.6,.1,1);
  // hűtőkapu
  const on=S.p1&&h>6.6||S.p2&&h<4.7;K.shade(A[2]-1.4,YF+.05,2.8,.6,.6);if(S.p2)piece(N.x(2,h>L.T_WORK?h:0),TOP,3,N.glow(N.heat(2,h)));
  K.pic('spray',A[2],YF+.35);if(on){x.strokeStyle='rgba(188,224,244,.75)';x.lineWidth=.035;x.beginPath();for(let i=0;i<6;i++){const a=A[2]-.75+i*.3;for(let j=0;j<4;j++){const v=(T*3+j*.25+i*.13)%1;x.moveTo(a,YF-1.75+v*1.15);x.lineTo(a+.01,YF-1.58+v*1.15)}}x.stroke();if(Math.random()<dt*(S.p2&&h<3?13:6))K.emit(A[2]+(Math.random()-.5)*1.5,YF-.7,(Math.random()-.5)*.7,-1.5,2.4,.7,0)}
  // kalapácsmester a karnál: minden ütésnél húz egyet
  {const u=S.p1&&h<L.T_WORK?h%L.T_BLOW:9,k=u<.5?Math.sin(u/.5*Math.PI):0,X=O.HAMMER,y=YF+.62;M.man(X,y,-1,2,0,0,.04+.06*k,.52-.1*k,1.05-.22*k,NaN,0,.04,0,'',0)}
  // öntő: a horgas rúddal a görgőkre tolja az öntecset, aztán visszalép
  {const t=h-L.T_WORK,p=S.p0&&t>0&&t<L.T_MOVE,b=p?N.x(0,h):A[0],to=p?cl(b+2.35,-3.6,O.PUSH):O.PUSH,X=D2N.px+=cl(to-D2N.px,-1.9*dt,1.5*dt),mv=Math.abs(to-X)>.02,y=YF+.7;M.man(X,y,-1,2,mv?WM:0,-X*4.5,p?.16:.04,.5,.98,.78,.9,.05,0,'pole',p?.1:-.9)}},
 px:O.PUSH,hy:.15,
 // az emelő a rakodó szélén: kötél, horog, a felfelé tartó lemez, a kezelője
 hoist(dt){if(!K.on(O.HOOK_X,3))return;const S=W.DLV.L,h=S.h,on=S.p2,top=.3,low=TOP-.75,C2=W.D2C;let hy=.1,crank=false;
  if(on){if(h>4.5&&h<L.HOOK-.2){hy=.1+(low-.1)*sm((h-4.5)/(L.HOOK-4.8));crank=true}else if(h>=L.HOOK-.2&&h<L.LIFT)hy=low;else if(h>=L.LIFT&&h<L.TOP){N.lift(h,o);hy=low+(top-.75-low)*o[0];crank=true}else if(h>=L.TOP)hy=top-.75}
  D2N.hy+=(hy-D2N.hy)*Math.min(1,dt*9);hy=D2N.hy;K.pic('hoist',O.HOIST[0],O.HOIST[1]);K.line(O.HOOK_X,O.HOOK_Y,O.HOOK_X,hy-.3,.045,'#c9ced2');
  if(on&&h>=L.HOOK-.4){N.lift(h,o);const g=N.glow(N.heat(2,h)),b=h<L.TOP?hy+.75:0,u=o[1],e=C2?C2.top(S.stack):0,sw=h>L.LIFT&&h<L.TOP?.05*Math.sin((h-L.LIFT)*2.6)*Math.exp(-(h-L.LIFT)*.5):0,a=O.HOOK_X+sw+(D.CREW.STACK-O.HOOK_X)*u,y=h<L.TOP?b:top+(e+.03-top)*u-.25*Math.sin(u*Math.PI);
   if(h<L.TOP){K.line(O.HOOK_X,hy+.05,a-.5,y-.28,.025,'#c9ced2');K.line(O.HOOK_X,hy+.05,a+.5,y-.28,.025,'#c9ced2')}piece(a,y,3,g);
   // a kezelő kézzel húzza a rakatra
   if(h>=L.TOP&&h<L.SET+.2){K.pic('hook',O.HOOK_X,hy);const X=O.HOISTER+.35;M.man(X,1.3,-1,0,0,0,.16,X-(a+.3),1.3-y+.2,X-(a+.1),1.3-y+.12,.1,0,'',0);return}}
  K.pic('hook',O.HOOK_X,hy);const w=crank?K.T*6:0,X=O.HOISTER+.02;M.man(X,1.3,-1,0,0,0,.06,.62+Math.cos(w)*.12,1.12+Math.sin(w)*.12,NaN,0,h>L.LIFT&&h<L.TOP&&on?-.12:.03,0,'',0)}
};
W.D2N=D2N;
})(typeof window!=='undefined'?window:globalThis);
