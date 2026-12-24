/* render/crushfx.js – az összeroppanás rajza a gép saját, méteres rendszerében (V.bm). A gép festett képe (SHFX.pic) függőleges szeletekre bontva:
   minden szelet magassága az IMPL.lam szerinti r/r0, a behorpadás a csuklótól terjed. A járat fala együtt mozog a héjjal; repedések, por, kőszilánk.
   A részecskék előre lefoglalt tömbökben vannak, képkockánként nincs foglalás. */
(function(W){
'use strict';
const K=W.WRECK,TAU=Math.PI*2,N=56,X0=-14,X1=1,OX=-5.1,NP=70,ST=7,BORE=2.15,cl=(v,a,b)=>v<a?a:v>b?b:v;
const h01=(i,j)=>{const v=Math.sin(i*91.7+j*47.3+3.1)*43758.5453;return v-Math.floor(v)};
const P=new Float32Array(NP*ST);// x, y, vx, vy, kor, élettartam, méret
const RQ=44,RX=16.5,RY=5.2,GAP=.25;// a kőzet lenyomata: képpont/m, félméretei a csukló körül, m; a járat faláig hagyott rés
let rock=null,live=0,col='#3a2c20',lamA=new Float32Array(N+1);
// a gép körüli kőzet képe a gép tengelyrendszerében; egyszer, az első képkockán készül, amikor a gép már nincs kirajzolva
function grab(x){try{const c=document.createElement('canvas');c.width=RX*2*RQ;c.height=RY*2*RQ;const g=c.getContext('2d'),q=x.getTransform().inverse();g.setTransform(RQ,0,0,RQ,RX*RQ,RY*RQ);g.transform(1,0,0,1,-CX,0);g.transform(q.a,q.b,q.c,q.d,q.e,q.f);g.drawImage(x.canvas,0,0);rock=c}catch(e){rock=false}}
const CX=(X0+X1)/2;
const CRFX={
 prep(){try{SHFX.open()}catch(e){}live=0;rock=null;try{col=layer(S.depth)[4]||col}catch(e){}},
 step(t,dt){const c0=K.CR_PRE_S,c1=c0+K.CR_SHOW_S;
  if(t>=c0&&t<c1+.3){for(let n=0;n<2;n++){const i=(live++%NP)*ST,x=OX+(Math.random()*2-1)*Math.min(8.5,2+9*(t-c0)/K.CR_SHOW_S),s=Math.random()<.5?-1:1;P[i]=cl(x,X0,X1);P[i+1]=s*BORE;P[i+2]=(Math.random()-.5)*2;P[i+3]=-s*(1+Math.random()*3);P[i+4]=0;P[i+5]=1.2+Math.random()*2.6;P[i+6]=n?.5+Math.random()*.9:.08+Math.random()*.22}}
  for(let i=0;i<P.length;i+=ST){if(P[i+5]<=0)continue;P[i+4]+=dt;P[i]+=P[i+2]*dt;P[i+1]+=P[i+3]*dt;const k=Math.exp(-dt*1.6);P[i+2]*=k;P[i+3]*=k;if(P[i+4]>P[i+5])P[i+5]=0}
  if(t>=K.CR_END_S)P.fill(0)},
 draw(V){const B=W.DMG&&DMG.B;if(!B||B.kind!=='crush'||B.t<K.CR_PRE_S||!V.bm)return;const x=V.x,m=V.bm,o=CRH.sol,t=B.t,tr=CRH.real(t),u=cl((t-K.CR_PRE_S)/K.CR_SHOW_S,0,1),pic=W.SHFX&&SHFX.pic();
  for(let i=0;i<=N;i++)lamA[i]=IMPL.lam(o,CRH.tab,tr,X0+(X1-X0)*i/N-OX);
  x.save();x.transform(m.a,m.b,m.c,m.d,m.e,m.f);x.lineJoin='round';if(rock===null)grab(x);
  // repedések a kőzetben: a behorpadás frontjával nőnek
  x.strokeStyle='rgba(8,5,3,.85)';for(let i=0;i<18;i++){const a=X0+1+h01(i,1)*(X1-X0-2),s=i%2?1:-1,g=cl(u*2.2-Math.abs(a-OX)/9,0,1);if(g<=0)continue;const l=(1.2+h01(i,2)*3.4)*g,k=(h01(i,3)-.5)*1.6;x.lineWidth=.05+.07*g*h01(i,4);x.beginPath();x.moveTo(a,s*BORE*.9);x.lineTo(a+k*.4,s*(BORE+l*.4));x.lineTo(a+k*.1,s*(BORE+l*.7));x.lineTo(a+k,s*(BORE+l));x.stroke()}
  // a gép: szeletenként összenyomva, gyűrődve
  const sw=(X1-X0)/N;for(let i=0;i<N;i++){const l=(lamA[i]+lamA[i+1])/2,c=1-l,xa=X0+i*sw,dx=(OX-xa)*c*.1,dy=(h01(i>>1,5)-.5)*c*1.1,hh=2*l*(1+(h01(i,6)-.5)*c*.35);
   if(pic){const w=pic.width/N;x.drawImage(pic,i*w,0,w,pic.height,xa+dx-.02,dy-hh,sw+.04,hh*2)}else{const r=SHFX.rad(xa+sw/2)*hh/2;if(r>0){x.fillStyle=i%2?'#7a4a2c':'#8d5a36';x.fillRect(xa+dx-.02,dy-r,sw+.04,2*r)}}
   if(c>.04&&xa>-13.7&&xa<.6){const r=SHFX.rad(xa+sw/2)*hh/2;x.fillStyle='#000';x.globalAlpha=Math.min(.75,c*(.25+.75*h01(i,7)));x.fillRect(xa+dx-.02,dy-r,sw+.04,2*r);x.globalAlpha=Math.min(.5,c*.7)*(i%3===0?1:0);x.fillStyle='#f3cfa6';x.fillRect(xa+dx,dy-r,.05,2*r);x.globalAlpha=1}}
  // a bent rekedt, összenyomott levegő felforrósodik: tompa vörös izzás a gyűrődésekben
  const gl=cl((u-.35)*3,0,1)*cl(1-(t-K.CR_PRE_S-K.CR_SHOW_S)/1.6,0,1);if(gl>0){x.globalCompositeOperation='lighter';x.fillStyle='#ff5a1e';for(let i=0;i<9;i++){const a=-12.4+i*1.45,l=IMPL.lam(o,CRH.tab,tr,a-OX);x.globalAlpha=gl*(1-l)*(.25+.3*h01(i,8));x.beginPath();x.ellipse(a,(h01(i,9)-.5)*.8*l,.7,.1+.22*l,h01(i,10)-.5,0,TAU);x.fill()}x.globalAlpha=1;x.globalCompositeOperation='source-over'}
  // a járat fala a héjra zárul: a kinti kőzet képe csúszik befelé, a peremén törött, sötét él
  for(let i=-3;i<N+3;i++){const a=X0+i*sw,j=cl(i,0,N-1),e0=i<0?(i+3)/3:i>=N?(N+3-i)/4:1,l=(lamA[j]+lamA[j+1])/2,c=(1-l)*cl(e0,.12,1);if(c<.02)continue;
   for(let s=-1;s<=1;s+=2){const ed=Math.max(.12,BORE-c*(BORE-Math.max(SHFX.rad(a+sw/2),.5)*l*.92)-(h01(i>>1,s+20)-.3)*.22*c),h=BORE-ed;if(h<=.02)continue;
    if(rock)x.drawImage(rock,(a-CX+RX)*RQ,(RY+(s>0?BORE+GAP:-BORE-GAP-h))*RQ,sw*RQ,h*RQ,a-.015,s>0?ed:-BORE,sw+.03,h);else{x.fillStyle=col;x.fillRect(a-.015,s>0?ed:-BORE,sw+.03,h)}
    x.fillStyle='#0d0704';x.globalAlpha=.28;x.fillRect(a-.015,s>0?ed:-ed-.32,sw+.03,.32);x.globalAlpha=.85;x.fillRect(a-.015,s>0?ed-.03:-ed-.06,sw+.03,.09);x.globalAlpha=1}}
  x.globalAlpha=1;
  // por és kőszilánkok
  for(let i=0;i<P.length;i+=ST){if(P[i+5]<=0)continue;const g=P[i+4]/P[i+5],r=P[i+6];if(r<.4){x.globalAlpha=1-g*g;x.fillStyle='#1c130c';x.fillRect(P[i]-r,P[i+1]-r*.7,r*2,r*1.4)}else{x.globalAlpha=.34*(1-g);x.fillStyle='#8a7358';x.beginPath();x.arc(P[i],P[i+1],r*(1+g*1.6),0,TAU);x.fill()}}
  x.restore()}
};
W.CRFX=CRFX;
if(W.on)on('world.front',V=>CRFX.draw(V));
})(typeof window!=='undefined'?window:globalThis);
