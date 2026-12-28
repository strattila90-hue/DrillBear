/* core/game/depotyard.js – Depó 2.0: a rakodóudvar tere és forgalma (DYRD): vetítés, vonat, kocsitöltés, targoncák. Tiszta, determinisztikus,
   Node alatt is fut; futás közben nem foglal (az eredmény a hívó tömbjébe kerül). SI. Számok: data/depot2.js VIEW, TRAIN, TRUCK. */
(function(W){
'use strict';
const V=W.DEPOT2.VIEW,T=W.DEPOT2.TRAIN,Q=W.DEPOT2.TRUCK,K=Math.tan(V.PITCH),fin=Number.isFinite,cl=(v,a,b)=>v>a?(v<b?v:b):a,sm=u=>{u=cl(u,0,1);return u*u*(3-2*u)};
const HALF=Q.T_WAIT+Q.T_BACK+Q.T_TURN+Q.T_RUN,R=(Q.Y_FAR-Q.Y_NEAR)/2,MID=(Q.Y_FAR+Q.Y_NEAR)/2;
const DYRD={K,HALF,LOOP:2*HALF,
 // képernyő-magasság (m, lefelé nő) az y mélységben, z-vel a sín teteje fölött; talaj: a járófelület ugyanott
 Y(y,z){return V.RAIL_Y-(fin(z)?z:0)-(fin(y)?y:0)*K},
 ground(y){return DYRD.Y(y,V.GROUND_Z)},
 // ---- vonat ----
 // a kerék elfordulása s méter út után (csúszás nélkül)
 roll(s,r){return fin(s)&&r>0?s/r:0},
 // a mozdony bal vége és az i. kocsi bal vége, ha az első kocsi a siló alatt (x0) áll, és a szerelvény d métert gurult
 loco(x0,d){return x0+T.WAGON_L/2+(T.PITCH-T.WAGON_L)+d},
 wagon(x0,d,i){return x0-T.WAGON_L/2-i*T.PITCH+d},
 // a szerelvény helye t mp-cel az indulás után, T1 mp-es körben: kigördül, elmegy, begördül; 0 a rakodóhely. NaN: nem látszik
 away(t,T1){if(!fin(t)||!(T1>0)||t<=0||t>=T1)return 0;const g=Math.min(T.T_LEG,T1/2);if(t<g){const u=t/g;return T.OUT*u*u}if(t>=T1-g){const u=(T1-t)/g;return-T.IN*u*u}return NaN},
 // töltés: s = {k kocsi, x út, v sebesség, g kiömlő 0..1, f a k. kocsi töltöttsége}. A vonat csak zárt kiömlőnél mozdul. Igaz, ha minden kocsi tele
 fillMake(){return{k:0,x:0,v:0,g:0,f:0}},
 fill(s,dt,n,go){if(!(dt>0)||!fin(dt))return s.k>=n;let c=Math.min(400,Math.ceil(dt/.05));const d=Math.min(.05,dt/c);n=n>0?n:0;
  for(;c>0;c--){const to=Math.min(s.k,Math.max(0,n-1))*T.PITCH,l=to-s.x;
   if(l>1e-6){if(s.g>0){s.g=Math.max(0,s.g-d/T.T_GATE);continue}
    s.v=Math.min(T.V,s.v+T.A*d,Math.sqrt(2*T.A*l)+1e-3);s.x+=Math.min(l,s.v*d);if(to-s.x<=1e-6){s.x=to;s.v=0}continue}
   s.v=0;if(s.k>=n){s.g=Math.max(0,s.g-d/T.T_GATE);if(s.g<=0)return true;continue}
   if(!go){s.g=Math.max(0,s.g-d/T.T_GATE);continue}
   if(s.g<1){s.g=Math.min(1,s.g+d/T.T_GATE);continue}
   s.f+=d/T.T_FILL;if(s.f>=1){s.f=0;s.k++}}
  return s.k>=n&&s.g<=0},
 // ---- targonca t mp-nél a körben. o = [x, y, irányszög fok (0 jobbra, 180 balra), rakott 0/1, villa magassága, gurult út, egyenesben 0/1]
 truck(t,o){t=fin(t)?((t%DYRD.LOOP)+DYRD.LOOP)%DYRD.LOOP:0;const h=t>=HALF?1:0;if(h)t-=HALF;   // h=0: a bal oldali felvételtől, h=1: a jobb oldali lerakástól
  const sg=h?-1:1,xs=h?Q.X_R:Q.X_L,x1=xs+sg*Q.BACK,y0=h?Q.Y_NEAR:Q.Y_FAR,a0=h?0:180;o[6]=1;o[5]=0;
  if(t<Q.T_WAIT){const u=t/Q.T_WAIT;o[0]=xs;o[1]=y0;o[2]=a0;o[3]=(u<.5)===(h===1)?1:0;o[4]=h?Q.FORK_HI-(Q.FORK_HI-Q.FORK_SET)*sm(u*2):Q.FORK_SET+(Q.FORK_HI-Q.FORK_SET)*sm(u*2-1);return o}
  t-=Q.T_WAIT;o[3]=h?0:1;
  if(t<Q.T_BACK){const u=sm(t/Q.T_BACK),f=h?Q.FORK_SET:Q.FORK_HI;o[0]=xs+(x1-xs)*u;o[1]=y0;o[2]=a0;o[4]=f+(Q.FORK_LO-f)*u;o[5]=-Q.BACK*u;return o}
  t-=Q.T_BACK;
  if(t<Q.T_TURN){const u=sm(t/Q.T_TURN),q=u*Math.PI;o[0]=x1-sg*R*Math.sin(q);o[1]=MID+(h?-1:1)*R*Math.cos(q);o[2]=a0+180*u;o[4]=Q.FORK_LO;o[5]=-Q.BACK+R*q;o[6]=0;return o}
  t-=Q.T_TURN;const w=t/Q.T_RUN,u=sm(w),x2=h?Q.X_L:Q.X_R,up=h?Q.FORK_SET:Q.FORK_HI;
  o[0]=x1+(x2-x1)*u;o[1]=h?Q.Y_FAR:Q.Y_NEAR;o[2]=h?180:0;o[4]=Q.FORK_LO+(up-Q.FORK_LO)*sm((w-.72)/.2);o[5]=Math.abs(o[0]-x1);return o}
};
W.DYRD=Object.freeze(DYRD);
})(typeof window!=='undefined'?window:globalThis);
