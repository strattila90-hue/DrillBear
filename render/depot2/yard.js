/* render/depot2/yard.js – Depó 2.0: a mozdulatlan háttér, a targoncák, az udvar sorrendje (D2Y). Közös tér: a képernyő Y = −(z + y·tan 15°), core/game/depotyard.js (DYRD). */
(function(W){
'use strict';
const D=W.DEPOT2,K=W.D2K,Y=W.DYRD;if(!D||!K||!Y)return;
const C=D.SCENE,Q=D.TRUCK,FY=Y.ground,o=new Float32Array(7),{cl}=K,MID=(Q.Y_FAR+Q.Y_NEAR)/2,YF=FY(Q.Y_FAR),YN=FY(Q.Y_NEAR),TEX=[[-.86,.38],[.8,.44]],PADS=[-7.7,21];
const SKY=[['#1f4c78','#5d8fb4','#b9cdcb','#dcd3b8'],['#1d3046','#51606f','#b97a4e','#d3925c'],['#070c1a','#101b33','#1c2a45','#2a3348']];
const mix=(a,b,u)=>{let s='#';for(let i=1;i<7;i+=2){const p=parseInt(a.slice(i,i+2),16),q=parseInt(b.slice(i,i+2),16);s+=Math.round(p+(q-p)*u).toString(16).padStart(2,'0')}return s};
// a hátsó réteg részletei, hátulról előre: ég; talaj, fák; gyártelep; támfal; tető; apróságok, vágány, a siló hátulja
const BACK=[
 n=>{const x=K.x,a=Math.min(1,n|0),u=n-a,g=x.createLinearGradient(0,-26,0,5);for(let i=0;i<4;i++)g.addColorStop(i/3,mix(SKY[a][i],SKY[a+1][i],u));x.fillStyle=g;x.fillRect(-90,-70,220,90);x.globalAlpha=.6;K.im('clouds',-32,-25,70,17);x.globalAlpha=.9;K.im('ridge',-36,-7.2,78,14.6);K.im('ridge',42,-7.2,78,14.6);K.im('ridge',-114,-7.2,78,14.6);x.globalAlpha=1;},
 ()=>{for(let q=-101;q<112;q+=32)K.im('ground',q,6.9,34,9.5);for(const t of[10,13,42,45])K.im('tree',t,.4,4,7.2);},
 ()=>{for(const q of[19,41]){K.shade(q+.2,6.95,7.2,1,.85);K.shade(q+14,6.95,8,1,.85);K.shade(q+6.4,6.2,9.6,1,.85);K.im('town',q,-8.15,21.6,16.2)}K.im('stuff',11.2,FY(6)-2.7,6.3,3.1);},
 ()=>{K.im('wall',-73.2,-2.4,33.8,12.75);K.im('wall',-48.6,-2.4,33.8,12.75);K.im('wall',-24,-2.4,33.8,12.75);K.im('side',9,-2.25,4,12.95);K.im('chim',-24.6,-11,4,9.4);},
 ()=>{for(let q=-73.2;q<0;q+=24.6)K.im('apron',q,-10,36.8,11.75);D2Y.feet();// v8.45: a tető burkolata és a támfal
 },
 ()=>{for(const[k,q,w,h]of[['trafo',-21.6,4.35,4.1],['cab',-16.6,1.95,2.65],['barl',-18.6,.8,1.25]]){K.shade(q-.2,-1.38,w+.5,.5,.7);K.im(k,q,-1.1-h,w,h)}
  K.im('post',9.7,-2.53,1.4,13.3);for(let q=-84;q<108;q+=12)K.im('track',q,10.4,12.02,1.45);K.lap('t'+W.D2L.cur.s,'siloR',C.SILO_X-3.5,-6.9,7,19.1)}];
const D2Y={
 // a napszak (0 nappal … 1 alkony … 2 éjszaka) a valós órából
 day(h){const d=Math.min(Math.abs(h-12.5),24-Math.abs(h-12.5));return d<5?0:d<7?(d-5)/2:d<9?1+(d-7)/2:2},
 // ---- hátsó réteg: ég, gyártelep, csarnok, vágány (egyszer sül) ----
 // v8.65: BACK_N részletben is kérhető (i), hogy a nagy képek ne egyetlen képkockában kerüljenek a videokártyára; i nélkül az egész réteg
 back(n,i){if(i>=0)BACK[i](n);else for(let q=0;q<BACK.length;q++)BACK[q](n)},
 BACK_N:6,
 // v8.54: a gépek talpa alatt sötét érintkezési árnyék és egy lágyabb, a mélység irányába húzódó
 feet(){const F=W.DEPOT3.FEET;for(let i=0;i<F.length;i+=3)K.shade(F[i]-F[i+2]*.35,F[i+1]-.42,F[i+2]*1.9,.62,.5);for(let i=0;i<F.length;i+=3)K.shade(F[i]-F[i+2]*.72,F[i+1]-.2,F[i+2]*1.5,.36,.95)},
 front(){K.lap('t'+W.D2L.cur.s,'silo',C.SILO_X-3.5,-6.9,7,19.1);K.lap('w'+W.D2L.cur.b,'belt',5.62,-8.14,11.4,8.9)},
 // éjjel: hűvös sötét a sütött rétegen, meleg fény az ablakoknál és a lámpáknál
 night(n,k,lit){const x=K.x,u=cl(n-1,0,1);if(u<=0)return;x.globalCompositeOperation='source-atop';x.fillStyle='rgba(6,10,30,'+(k*u).toFixed(3)+')';x.fillRect(-90,-70,220,120);x.globalCompositeOperation='source-over';if(!lit)return;
  for(const q of[19,41])for(let i=0;i<5;i++)K.glow(q+3+i*3.6,3.4-(i%2)*1.6,2.2,.3*u);for(let i=0;i<6;i++)K.glow(-22+i*5.6,2.2,3,.2*u);for(let i=0;i<4;i++)K.glow(-17.93+i*8.2,-6.5,3.4,.55*u)/* a támfal lámpái */},
 // egy targonca az o tömb szerint: egyenesben részekből, fordulás közben a 13 irányból készült képből
 truck(dt){const x=K.x,y=FY(o[1]);K.shade(o[0]-2,y-.42,4,.84,.55);const a=((o[2]%360)+360)%360,mir=a>90&&a<270,yaw=mir?180-a:a>180?a-360:a;x.save();x.translate(o[0],y);if(mir)x.scale(-1,1);
  if(o[6]){K.im('forks',1.3,-o[4]-1,1.8,1.25);W.D2O.basket(o[4]-.02,o[3]);K.im('fork',-1.9,-2.8,3.65,3.2);for(let i=0;i<2;i++){const r=TEX[i][1];x.save();x.translate(TEX[i][0],-r+.17);x.rotate(o[5]/r);K.im('wheel',-r,-r,2*r,2*r);x.restore()}}
  else if(K.I.ft)x.drawImage(K.I.ft,cl(Math.round((yaw+90)/15),0,12)*308,(o[3]|0)*212,307,211,-3.2,-3.35,6.4,4.4);x.restore();
  if(Math.random()<dt*2)K.emit(o[0]-Math.cos(o[2]*Math.PI/180)*1.12,y-2.15,0,-.7,1.2,.2,0)},
 // az udvar mélységi sorrendben: lemezsor és szénledobó, hátsó sáv, kokszrakás, első sáv, járda
 yard(dt){const L=W.DLV.L,t=L.tk,u=t+Y.HALF,p=FY(-15.6);W.D2N.draw(dt);W.D2O.chute();
  Y.truck(t,o);const f0=o[1]>MID;if(f0)D2Y.truck(dt);Y.truck(u,o);const f1=o[1]>MID;if(f1)D2Y.truck(dt);W.D2O.heap(dt);
  if(!f0){Y.truck(t,o);D2Y.truck(dt)}if(!f1){Y.truck(u,o);D2Y.truck(dt)}W.D2O.flow(L);
  for(let i=0;i<2;i++)if(K.on(PADS[i]+3,3.6)){K.shade(PADS[i]-.4,p-.75,6.6,1.1,.5);K.im('stuff',PADS[i],p-2.7,6.3,3.1)}W.D2M.cat()}
};
W.D2Y=D2Y;
})(typeof window!=='undefined'?window:globalThis);
