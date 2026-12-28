/* render/depot2/yard.js – Depó 2.0: a mozdulatlan háttér, a targoncák és az emberek (D2Y). Közös tér: a képernyő Y = −(z + y·tan 15°), core/game/depotyard.js (DYRD). */
(function(W){
'use strict';
const D=W.DEPOT2,K=W.D2K,Y=W.DYRD;if(!D||!K||!Y)return;
const C=D.SCENE,Q=D.TRUCK,FY=Y.ground,o=new Float32Array(7),{cl}=K,MID=(Q.Y_FAR+Q.Y_NEAR)/2,YF=FY(Q.Y_FAR),YN=FY(Q.Y_NEAR),FEED=.7,TEX=[[-.86,.38],[.8,.44]],PADS=[-7.7,21];
const SKY=[['#1f4c78','#5d8fb4','#b9cdcb','#dcd3b8'],['#1d3046','#51606f','#b97a4e','#d3925c'],['#070c1a','#101b33','#1c2a45','#2a3348']];
const mix=(a,b,u)=>{let s='#';for(let i=1;i<7;i+=2){const p=parseInt(a.slice(i,i+2),16),q=parseInt(b.slice(i,i+2),16);s+=Math.round(p+(q-p)*u).toString(16).padStart(2,'0')}return s};
const D2Y={
 // a napszak (0 nappal … 1 alkony … 2 éjszaka) a valós órából
 day(h){const d=Math.min(Math.abs(h-12.5),24-Math.abs(h-12.5));return d<5?0:d<7?(d-5)/2:d<9?1+(d-7)/2:2},
 // ---- hátsó réteg: ég, gyártelep, csarnok, vágány (egyszer sül) ----
 back(n){const x=K.x,a=Math.min(1,n|0),u=n-a,g=x.createLinearGradient(0,-26,0,5);for(let i=0;i<4;i++)g.addColorStop(i/3,mix(SKY[a][i],SKY[a+1][i],u));x.fillStyle=g;x.fillRect(-90,-70,220,90);x.globalAlpha=.6;K.im('clouds',-32,-25,70,17);x.globalAlpha=.9;K.im('ridge',-36,-7.2,78,14.6);K.im('ridge',42,-7.2,78,14.6);K.im('ridge',-114,-7.2,78,14.6);x.globalAlpha=1;
  for(let q=-101;q<112;q+=32)K.im('ground',q,6.9,34,9.5);for(const t of[10,13,42,45])K.im('tree',t,.4,4,7.2);
  for(const q of[19,41]){K.shade(q+.2,6.95,7.2,1,.85);K.shade(q+14,6.95,8,1,.85);K.shade(q+6.4,6.2,9.6,1,.85);K.im('town',q,-8.15,21.6,16.2)}K.im('stuff',11.2,FY(6)-2.7,6.3,3.1);
  K.im('wall',-73.2,-2.4,33.8,12.75);K.im('wall',-48.6,-2.4,33.8,12.75);K.im('wall',-24,-2.4,33.8,12.75);K.im('chim',-24.6,-11,4,9.4);
  for(const[k,q,w,h]of[['trafo',-21.6,4.35,4.1],['cab',-16.6,1.95,2.65],['barl',-18.6,.8,1.25]]){K.shade(q-.2,-1.38,w+.5,.5,.7);K.im(k,q,-1.1-h,w,h)}
  K.im('post',9.7,-2.53,1.4,13.3);for(let q=-84;q<108;q+=12)K.im('track',q,10.4,12.02,1.45);K.im('siloR',C.SILO_X-3.5,-6.9,7,19.1)},
 front(){K.im('silo',C.SILO_X-3.5,-6.9,7,19.1);K.im('belt',5.8,-7.3,11.4,8.9)},
 // éjjel: hűvös sötét a sütött rétegen, meleg fény az ablakoknál és a lámpáknál
 night(n,k,lit){const x=K.x,u=cl(n-1,0,1);if(u<=0)return;x.globalCompositeOperation='source-atop';x.fillStyle='rgba(6,10,30,'+(k*u).toFixed(3)+')';x.fillRect(-90,-70,220,120);x.globalCompositeOperation='source-over';if(!lit)return;
  for(const q of[19,41])for(let i=0;i<5;i++)K.glow(q+3+i*3.6,3.4-(i%2)*1.6,2.2,.3*u);for(let i=0;i<6;i++)K.glow(-22+i*5.6,2.2,3,.2*u)},
 // ---- emberek: nyolclépéses járás; brown: a gép kezelői (barna sisak) ----
 walk(a,y,dir,ph,brown){const x=K.x,i=K.I[brown?'walkb':'walk'],f=((ph|0)%8+8)%8;if(!i)return;K.shade(a-.5,y-.12,1,.24,.5);x.save();x.translate(a,y);x.scale(-dir,1);x.drawImage(i,f*128,0,128,256,-.875,-3.28,1.75,3.5);x.restore()},
 stand(a,y,h,ph,brown){const x=K.x;if(brown){x.save();x.translate(a,y);x.scale(1,1+.006*Math.sin(ph));D2Y.walk(0,0,1,0,1);x.restore();return}const w=h*42/108;K.shade(a-.5,y-.12,1,.24,.5);x.save();x.translate(a,y);x.rotate(Math.sin(ph*.5)*.012);x.scale(1,1+.008*Math.sin(ph));K.im('worker',-w/2,-h,w,h);x.restore()},
 pace(sp,ph,a,b,y){const q=(K.T*sp+ph)%2,u=q<1?q:2-q;D2Y.walk(a+(b-a)*u,y,q<1?1:-1,K.T*8,0)},
 ingot(a,y,h){const x=K.x;K.im('ing',a-.65,y-1.2,1.3,1.05);if(h>0){x.globalAlpha=.75*h;K.im('ingH',a-.65,y-1.2,1.3,1.05);x.globalAlpha=1;K.glow(a,y-.75,1.1,.4*h)}},
 // egy targonca az o tömb szerint: egyenesben részekből, fordulás közben a 13 irányból készült képből
 truck(dt){const x=K.x,y=FY(o[1]);K.shade(o[0]-2,y-.42,4,.84,.55);const a=((o[2]%360)+360)%360,mir=a>90&&a<270,yaw=mir?180-a:a>180?a-360:a;x.save();x.translate(o[0],y);if(mir)x.scale(-1,1);
  if(o[6]){K.im('forks',1.3,-o[4]-1,1.8,1.25);if(o[3])K.im('ing',1.7,-o[4]-.92,1.3,1.05);K.im('fork',-1.9,-2.8,3.65,3.2);for(let i=0;i<2;i++){const r=TEX[i][1];x.save();x.translate(TEX[i][0],-r+.17);x.rotate(o[5]/r);K.im('wheel',-r,-r,2*r,2*r);x.restore()}}
  else if(K.I.ft)x.drawImage(K.I.ft,cl(Math.round((yaw+90)/15),0,12)*308,(o[3]|0)*212,307,211,-3.2,-3.35,6.4,4.4);x.restore();
  if(Math.random()<dt*2)K.emit(o[0]-Math.cos(o[2]*Math.PI/180)*1.12,y-2.15,0,-.7,1.2,.2,0)},
 // az udvar mélységi sorrendben: hátsó sáv, első sáv, járda
 yard(dt){const H=Y.HALF,t=K.T%Y.LOOP,u=t+H,h=K.T%H;D2Y.pace(.085,.3,-6,11.5,FY(-2.35));
  for(let i=0;i<3;i++)K.im('roll',Q.X_L-8.1-i*6,YF-.65,6,.9);{const d=(Q.T_WAIT*.5-h+H)%H;for(let i=2;i>=0;i--){const e=d+i*H;D2Y.ingot(Q.X_L-2.35-FEED*e,YF,cl(e/16,0,1))}}
  Y.truck(t,o);const f0=o[1]>MID;if(f0)D2Y.truck(dt);Y.truck(u,o);const f1=o[1]>MID;if(f1)D2Y.truck(dt);
  for(let i=0;i<3;i++)K.im('roll',Q.X_R+1.75+i*6,YN-.65,6,.9);{const d=(h-Q.T_WAIT*.5+H)%H;for(let i=0;i<2;i++)D2Y.ingot(Q.X_R+2.35+FEED*(d+i*H),YN,0)}
  if(!f0){Y.truck(t,o);D2Y.truck(dt)}if(!f1){Y.truck(u,o);D2Y.truck(dt)}
  const p=FY(-15.6);for(let i=0;i<2;i++){K.shade(PADS[i]-.4,p-.75,6.6,1.1,.5);K.im('stuff',PADS[i],p-2.7,6.3,3.1)}D2Y.pace(.13,.7,2,13,FY(-11.6))}
};
W.D2Y=D2Y;
})(typeof window!=='undefined'?window:globalThis);
