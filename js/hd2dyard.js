/* DrillUp v7.31 – a depó talaja és az épületek kapcsolatai (adat: data/depotground.js).
   ground:   bekötőút az öntöde elől a vágányokon át ki a telekről, rámpa a gép placcához, gyalogjárók (műhely – iroda – öntöde,
             műhely – placc), aknafedlapok, vízelvezető árok, keréknyomok a vágány melletti földsávon.
   tracks:   a két vágány (fő- és mellékvágány) zúzottkő-ágya, talpfái, sínjei a teljes kép hosszán, és a váltópár.
   crossing: az útátjáró pallói a vágányokon (a sínek fölött), gallery: fedett szalaghíd a törőműtől az öntödéig.
   Mind a mozdulatlan (gyorsítótárazott / Pixi-módban sütött) rétegbe kerül. px: Pixi-mód (a telken kívüli részt ott csempék adják). */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('hd2dyard');
const hs=i=>{const v=Math.sin(i*91.7+17.3)*43758.5453;return v-Math.floor(v)};
const DASH=[0,0],NODASH=[];// előre foglalt szaggatás-minták
const G={
 ground(c,t,K,px){const D=W.GROUNDDATA;if(!D||!K)return;const J=K.PJ,R=D.ROAD,RC=D.ROAD_C,x1=px?t.PW:R[2],y0=R[1],y1=R[1]+R[3];
  // vízelvezető árok a betonudvar alján, rácsokkal
  const gx=D.GUTTER_X1;K.quad(c,'#3e3c38',2,D.GUTTER_Y-.18,0,gx,D.GUTTER_Y-.18,0,gx,D.GUTTER_Y+.18,0,2,D.GUTTER_Y+.18,0);
  c.strokeStyle='rgba(160,156,148,.55)';c.lineWidth=1;c.beginPath();for(let x=3;x<gx-1;x+=2.2){K.mv(c,x,D.GUTTER_Y-.18,.01);K.ln(c,x+.9,D.GUTTER_Y-.18,.01);K.mv(c,x,D.GUTTER_Y+.18,.01);K.ln(c,x+.9,D.GUTTER_Y+.18,.01)}c.stroke();
  // út: aszfalt, padka, foltok, keréknyom, felezővonal; rámpa a placcról
  const A=D.RAMP;K.quad(c,RC[0],A[0],A[1],0,A[0]+A[2],A[1],0,A[0]+A[2],y0,0,A[0],y0,0);
  K.quad(c,'#7a7466',R[0]-.3,y0-.25,0,x1,y0-.25,0,x1,y1+.25,0,R[0]-.3,y1+.25,0);K.quad(c,RC[0],R[0],y0,0,x1,y0,0,x1,y1,0,R[0],y1,0);
  for(let i=0;i<26;i++){const x=R[0]+hs(i)*(x1-R[0]-1.2),y=y0+.1+hs(i+40)*(R[3]-.5);K.quad(c,i%2?RC[2]:RC[1],x,y,0,x+.9,y,0,x+.9,y+.35,0,x,y+.35,0)}
  c.strokeStyle=RC[1];c.lineWidth=Math.max(1,J.s*.22);c.beginPath();for(let k=0;k<2;k++){const y=y0+R[3]*(k?.72:.28);K.mv(c,R[0],y,0);K.ln(c,x1,y,0)}c.stroke();
  c.strokeStyle=D.LANE;c.lineWidth=Math.max(1,J.s*.1);DASH[0]=J.s*1.2;DASH[1]=J.s*1.4;c.setLineDash(DASH);c.beginPath();K.mv(c,R[0]+.5,y0+R[3]*.5,.01);K.ln(c,x1,y0+R[3]*.5,.01);c.stroke();c.setLineDash(NODASH);
  // gyalogjárók: kőlap, fugák
  const WK=D.WALKS,WC=D.WALK_C;for(let i=0;i<WK.length;i++){const w=WK[i],h=w[4]*.5,ax=w[1]===w[3];/* ax: y irányú */
   const xa=ax?w[0]-h:w[0],xb=ax?w[0]+h:w[2],ya=ax?w[1]:w[1]-h,yb=ax?w[3]:w[1]+h;K.quad(c,WC[0],xa,ya,.01,xb,ya,.01,xb,yb,.01,xa,yb,.01);
   c.strokeStyle=WC[1];c.lineWidth=1;c.beginPath();if(ax){for(let y=ya+.8;y<yb;y+=.8){K.mv(c,xa,y,.02);K.ln(c,xb,y,.02)}K.mv(c,w[0],ya,.02);K.ln(c,w[0],yb,.02)}else{for(let x=xa+.8;x<xb;x+=.8){K.mv(c,x,ya,.02);K.ln(c,x,yb,.02)}K.mv(c,xa,w[1],.02);K.ln(c,xb,w[1],.02)}c.stroke()}
  // aknafedlapok
  const MH=D.MANHOLES;for(let i=0;i<MH.length;i++){const m=MH[i];K.quad(c,'#2e2c2a',m[0]-.45,m[1]-.45,.01,m[0]+.45,m[1]-.45,.01,m[0]+.45,m[1]+.45,.01,m[0]-.45,m[1]+.45,.01);K.quad(c,'#55524c',m[0]-.32,m[1]-.32,.02,m[0]+.32,m[1]-.32,.02,m[0]+.32,m[1]+.32,.02,m[0]-.32,m[1]+.32,.02)}
  // keréknyomok a vágány melletti földsávon
  const RU=D.RUTS;c.strokeStyle='rgba(60,46,30,.45)';c.lineWidth=Math.max(1,J.s*.18);c.beginPath();for(let k=0;k<RU.length;k++){K.mv(c,RU[k],0,0);K.ln(c,RU[k],t.PH,0)}c.stroke()},
 // a két vágány (a fővágány x-e t.RAIL_X); y-ban D.RAIL_Y között (Pixi-módban csak a sütött sávban: ya, yb)
 tracks(c,t,K,ya,yb,px){const D=W.GROUNDDATA;if(!D||!K)return;const J=K.PJ,w=t.RAIL_W,X0=t.RAIL_X,X1=D.RAIL_X2,XO=D.XOVER;
  if(!px)for(let k=0;k<2;k++){const x=k?X1:X0;K.quad(c,t.BALLAST,x-w/2-.5,ya,0,x+w/2+.5,ya,0,x+w/2+.5,yb,0,x-w/2-.5,yb,0)}
  // a váltópár ágya és talpfái (átlós)
  K.quad(c,t.BALLAST,X0,XO[0],0,X0+w/2+.5,XO[0],0,X1,XO[1],0,X1-w/2-.5,XO[1],0);
  c.strokeStyle=t.TIE;c.lineWidth=Math.max(1,J.s*.35);c.beginPath();for(let k=0;k<2;k++){const x=k?X1:X0;for(let q=ya;q<yb;q+=D.TIE_M){K.mv(c,x-w/2,q,.05);K.ln(c,x+w/2,q,.05)}}
  for(let q=XO[0]+.5;q<XO[1]-.5;q+=D.TIE_M){const u=(q-XO[0])/(XO[1]-XO[0]),x=X0+(X1-X0)*u;K.mv(c,x-w/2,q,.05);K.ln(c,x+w/2,q,.05)}c.stroke();
  c.strokeStyle=t.RAIL;c.lineWidth=Math.max(1,J.s*.14);c.beginPath();for(let k=0;k<2;k++){const x=k?X1:X0;K.mv(c,x-w*.32,ya,.15);K.ln(c,x-w*.32,yb,.15);K.mv(c,x+w*.32,ya,.15);K.ln(c,x+w*.32,yb,.15)}
  for(let k=-1;k<2;k+=2){K.mv(c,X0+k*w*.32,XO[0],.15);K.ln(c,X1+k*w*.32,XO[1],.15)}c.stroke();
  // váltóállító bak és jelzőtárcsa
  K.box(c,X0+w/2+.6,XO[0]-.3,0,.5,.6,.5,['#3a3c40','#26282c','#55585e']);K.box(c,X1-w/2-1.1,XO[1]-.3,0,.5,.6,.5,['#3a3c40','#26282c','#55585e'])},
 // útátjáró: pallók a két vágányon, a sínek fölött; figyelmeztető táblák (András-kereszt)
 crossing(c,t,K){const D=W.GROUNDDATA;if(!D||!K)return;const J=K.PJ,R=D.ROAD,w=t.RAIL_W,y0=R[1],y1=R[1]+R[3];
  for(let k=0;k<2;k++){const x=k?D.RAIL_X2:t.RAIL_X;K.quad(c,D.XING,x-w/2-.4,y0,.16,x+w/2+.4,y0,.16,x+w/2+.4,y1,.16,x-w/2-.4,y1,.16);
   c.strokeStyle='rgba(0,0,0,.35)';c.lineWidth=1;c.beginPath();for(let y=y0+.4;y<y1;y+=.4){K.mv(c,x-w/2-.4,y,.17);K.ln(c,x+w/2+.4,y,.17)}c.stroke();
   c.strokeStyle=t.RAIL;c.lineWidth=Math.max(1,J.s*.14);c.beginPath();K.mv(c,x-w*.32,y0,.18);K.ln(c,x-w*.32,y1,.18);K.mv(c,x+w*.32,y0,.18);K.ln(c,x+w*.32,y1,.18);c.stroke()}
  for(let k=0;k<2;k++){const x=k?D.RAIL_X2+w/2+1:t.RAIL_X-w/2-1,y=k?y1+.4:y0-.4;c.strokeStyle='#d8d8d8';c.lineWidth=Math.max(1,J.s*.12);c.beginPath();K.mv(c,x,y,0);K.ln(c,x,y,2.4);c.stroke();
   c.strokeStyle='#d02a1a';c.lineWidth=Math.max(1,J.s*.16);c.beginPath();K.mv(c,x,y-.5,2.6);K.ln(c,x,y+.5,1.9);K.mv(c,x,y+.5,2.6);K.ln(c,x,y-.5,1.9);c.stroke()}},
 // fedett szalaghíd a főszalag szélétől az öntödéig: ferde felfutás, majd bakokon a fal felé; lb: a szalag szintje (egy szalagnál alacsony átkötés hozza az ércet)
 gallery(c,t,K,lb){const D=W.GROUNDDATA;if(!D||!K)return;const g=D.GALLERY,x=g[0],h=g[6]*.5,r=g[7],C=D.GAL_C,st=D.GAL_STEP,y0=g[1],z0=g[2],y1=g[3],z1=g[4],y2=g[5],b=t.BELT;
  if(!(lb>=3)){const ya=b[1]+b[4]+.1;K.box(c,x-.5,ya,.7,1,y0-ya,.35,C);K.box(c,x-.12,(ya+y0)*.5,0,.24,.24,.7,C)}
  K.box(c,x-h,y0-.1,0,2*h,.5,z0,C);for(let y=y1;y<y2-1;y+=st)K.box(c,x-.12,y,0,.24,.24,z1,C);
  // ferde szakasz: teteje és a +x oldala
  K.quad(c,C[2],x-h,y0,z0+r,x+h,y0,z0+r,x+h,y1,z1+r,x-h,y1,z1+r);K.quad(c,C[1],x+h,y0,z0,x+h,y1,z1,x+h,y1,z1+r,x+h,y0,z0+r);
  K.box(c,x-h,y1,z1,2*h,y2-y1,r,C);
  c.strokeStyle='rgba(20,20,24,.35)';c.lineWidth=1;c.beginPath();for(let y=y0+.6;y<y2;y+=.6){const z=y<y1?z0+(z1-z0)*(y-y0)/Math.max(y1-y0,1e-6):z1;K.mv(c,x+h,y,z+.1);K.ln(c,x+h,y,z+r-.1)}c.stroke()}
};
W.HYARD=G;
})(typeof window!=='undefined'?window:globalThis);
