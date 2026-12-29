/* render/dials.js – a műszerfal kettős órája (DIAL, v8.13): közös tengely, bal félív = az első érték, jobb = a második; pergamen skálagyűrű,
   a két negyedben élő kép (render/dialpics.js), köztük sárgaréz léc. Számok: data/dials.js. A js/drillui.js CDK.gauges hívja (~30 kép/mp).
   A számlap és a két kép előre sül; képkockánként csak a mutató, a lámpa és az érték rajzolódik, foglalás nélkül. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('dials');
const D=W.DIALDATA,TAU=Math.PI*2,cl=(v,a,b)=>v<a?a:v>b?b:v,EN=()=>!!(W.I18N&&I18N.lang!=='hu');
const TL0=-Math.PI+.12,TL1=-Math.PI/2-.1,TR0=-.12,TR1=-Math.PI/2+.1;
// s = 0: bal félív, s = 1: jobb félív; mindkettő lentről felfelé nő
function g2an(s,v){return s?TR0+(TR1-TR0)*v:TL0+(TL1-TL0)*v}
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c};
function rr(x,a,b,w,h,r){x.beginPath();if(x.roundRect)x.roundRect(a,b,w,h,r);else x.rect(a,b,w,h)}
function lin(x,a,b,c,d,s){const g=x.createLinearGradient(a,b,c,d);for(let i=0;i<s.length;i++)g.addColorStop(i/(s.length-1),s[i]);return g}
const GG={px:0,py:0,R:0,ri:0,big:false};// újrahasznosított geometria (nincs képkockánkénti objektum)
function g2Geo(w,h){const big=h>D.BIG_H,py=h-D.BAND[big?1:0]-3;GG.px=w/2;GG.py=py;GG.big=big;GG.R=Math.max(14,Math.min(py-(big?9:7),w/2-(big?12:7)));GG.ri=GG.R-(big?15:7.5);return GG}
const PAL={};
function tok(n,f){try{const v=getComputedStyle(document.documentElement).getPropertyValue(n).trim();return v||f}catch(e){return f}}
function palRead(){PAL.b3=tok('--c-bronze-300','#C9A774');PAL.b5=tok('--c-bronze-500','#9C7A4D');PAL.b7=tok('--c-bronze-700','#5C4428');
 PAL.p1=tok('--c-parchment-100','#F7EFE2');PAL.p2=tok('--c-parchment-200','#EDE2CC');PAL.p4=tok('--c-parchment-400','#C8B898');
 PAL.ink=tok('--c-ink','#19110A');PAL.i9=tok('--c-iron-950','#0E0F11');PAL.cu3=tok('--c-copper-300','#ECC078');PAL.cu7=tok('--c-copper-700','#8A5319');
 PAL.ok=tok('--c-gauge-green','#8FD06A');PAL.am=tok('--c-gauge-amber','#F0B44A');PAL.rd=tok('--c-gauge-red','#E2553D');PAL.nd='#fff3d6';PAL.hot='#ff7a5e'}
const FNL='600 13px "IBM Plex Sans",sans-serif',FNV='700 19px "JetBrains Mono",ui-monospace,monospace',FNS='700 11.5px "JetBrains Mono",ui-monospace,monospace';
function rivet(x,a,b,r){const g=x.createRadialGradient(a-r*.35,b-r*.35,0,a,b,r);g.addColorStop(0,PAL.p1);g.addColorStop(.45,PAL.b3);g.addColorStop(1,PAL.b7);x.fillStyle=g;x.beginPath();x.arc(a,b,r,0,TAU);x.fill()}
// kopott bronz lap négy szegeccsel; a gáztartály kijelzője is erre ül (render/gastank.js)
function plate(x,w,h){if(!PAL.b3)palRead();x.fillStyle=lin(x,0,0,0,h,[PAL.b3,PAL.b5,PAL.b7]);rr(x,0,0,w,h,6);x.fill();if(W.DPLR){x.save();rr(x,0,0,w,h,6);x.clip();DPLR.soil(x,0,0,w,h,1);x.fillStyle=lin(x,0,0,0,h,['rgba(255,244,210,.22)','rgba(0,0,0,0)','rgba(20,10,2,.5)']);x.fillRect(0,0,w,h);x.restore()}
 x.strokeStyle=PAL.ink;x.lineWidth=1;rr(x,.5,.5,w-1,h-1,6);x.stroke();rivet(x,5,5,2);rivet(x,w-5,5,2);rivet(x,5,h-5,2);rivet(x,w-5,h-5,2)}
// számlap: lap, réz keret, pergamen gyűrű; közepén üres (sötét) hely a képeknek
function gFace2(w,h,dp){palRead();const c=mk(w*dp,h*dp),x=c.getContext('2d');if(!x)return c;x.scale(dp,dp);plate(x,w,h);const G=g2Geo(w,h),{px,py,R,big}=G,RW=R+3,rim=big?4.5:3;
 x.fillStyle=lin(x,px-RW,py-RW,px+RW,py,['#fff0c4','#c08a3e','#4a2f0e']);x.beginPath();x.arc(px,py,RW+rim,Math.PI,TAU);x.lineTo(px+RW+rim,py+3);x.lineTo(px-RW-rim,py+3);x.closePath();x.fill();
 x.fillStyle=PAL.ink;x.beginPath();x.arc(px,py,RW+1.5,Math.PI,TAU);x.closePath();x.fill();
 const g=x.createRadialGradient(px-R*.2,py-R*.6,0,px,py,R*1.1);g.addColorStop(0,PAL.p1);g.addColorStop(1,PAL.p4);x.fillStyle=g;x.beginPath();x.arc(px,py,RW,Math.PI,TAU);x.closePath();x.fill();
 x.fillStyle=PAL.i9;x.beginPath();x.arc(px,py,G.ri,Math.PI,TAU);x.closePath();x.fill();return c}
// a skála színe (rámpa vagy zöld–sárga–piros), az osztás és az értéksáv: a képek fölé kerül
const COL=[0,0,0];
function scale(x,w,h,ka,kb,ra,rb){const {px,py,R,ri,big}=g2Geo(w,h),RW=R+3,lw=big?5:3,rs=R-(big?3:1.2),N=40;x.lineCap='butt';
 for(let s=0;s<2;s++){const k=s?kb:ka,red=(s?rb:ra)||1,rm=k==='pres'?D.BLUE:k==='temp'?D.HEAT:null;
  for(let i=0;i<N;i++){const a0=g2an(s,i/N),a1=g2an(s,(i+1.15)/N),t=(i+.5)/N;let c=t>=red?PAL.rd:t>=red-.12?PAL.am:'#5fae4a';if(rm&&(k==='temp'||t<red)){DIALP.ramp(rm,t,COL);c='rgb('+Math.round(COL[0])+','+Math.round(COL[1])+','+Math.round(COL[2])+')'}
   x.strokeStyle=c;x.lineWidth=lw;x.beginPath();x.arc(px,py,rs-lw/2+1,Math.min(a0,a1),Math.max(a0,a1));x.stroke()}
  x.strokeStyle=PAL.ink;for(let i=0;i<=10;i++){const a=g2an(s,i/10),m=i%5===0,l=big?(m?12:7):(m?6:3.4);x.lineWidth=big?(m?2:1.1):(m?1.3:.7);x.beginPath();x.moveTo(px+Math.cos(a)*(R+1),py+Math.sin(a)*(R+1));x.lineTo(px+Math.cos(a)*(R+1-l),py+Math.sin(a)*(R+1-l));x.stroke()}}
 x.lineWidth=big?1.2:.8;x.beginPath();x.arc(px,py,ri,Math.PI,TAU);x.stroke();
 const dw=big?5:3;x.fillStyle=PAL.ink;x.fillRect(px-dw/2-1,py-RW,dw+2,RW);x.fillStyle=lin(x,px-dw/2,0,px+dw/2,0,['#fff0c4','#c08a3e','#5a3a14']);x.fillRect(px-dw/2,py-RW,dw,RW);
 x.fillStyle=PAL.i9;rr(x,5,py+4,w-10,h-py-8,3);x.fill();x.strokeStyle=PAL.b7;x.lineWidth=1;x.stroke();x.beginPath();x.moveTo(px+.5,py+6);x.lineTo(px+.5,h-6);x.stroke();
 if(big&&w>=D.LAB_W){x.font=FNL;x.fillStyle=PAL.b3;x.textAlign='left';x.textBaseline='middle';const y=py+4+(h-py-8)/2+.8,u=(px-5)*.45;for(let s=0;s<2;s++){const t=D.LAB[s?kb:ka];x.fillText(EN()?t[1]:t[0],s?px+11:14,y,u)}}}
// fedőréteg: üvegcsillanás és a mutató agya
function gGlass2(w,h,dp){const c=mk(w*dp,h*dp),x=c.getContext('2d');if(!x)return c;x.scale(dp,dp);const {px,py,R,big}=g2Geo(w,h),RW=R+3;
 x.save();x.beginPath();x.arc(px,py,RW,Math.PI,TAU);x.closePath();x.clip();x.fillStyle=lin(x,px-RW,py-RW,px,py-RW*.3,['rgba(255,255,255,.34)','rgba(255,255,255,.05)','rgba(255,255,255,0)']);x.beginPath();x.ellipse(px-RW*.38,py-RW*.78,RW*.8,RW*.24,-.42,0,TAU);x.fill();x.restore();
 const r=big?8:5,g=x.createRadialGradient(px-r*.3,py-r*.3,0,px,py,r);g.addColorStop(0,PAL.p1);g.addColorStop(.4,PAL.cu3);g.addColorStop(1,PAL.cu7);x.fillStyle=g;x.beginPath();x.arc(px,py,r,0,TAU);x.fill();x.strokeStyle=PAL.ink;x.lineWidth=.9;x.stroke();return c}
function needle2(x,G,a,len,col){const ca=Math.cos(a),sa=Math.sin(a),tl=G.big?14:7,b=G.big?3:1.9;
 // árnyék, sötét szegély, majd a mutató ellensúlyos farokkal
 for(let p=0;p<3;p++){const e=p===1?(G.big?1.5:1):0,o=p?0:1.6,B=b+e;x.fillStyle=p===0?'rgba(0,0,0,.45)':p===1?PAL.ink:col;x.beginPath();x.moveTo(G.px+o+ca*(len+e),G.py+o+sa*(len+e));
  x.lineTo(G.px+o-sa*B,G.py+o+ca*B);x.lineTo(G.px+o-ca*tl-sa*B,G.py+o-sa*tl+ca*B);x.lineTo(G.px+o-ca*tl+sa*B,G.py+o-sa*tl-ca*B);x.lineTo(G.px+o+sa*B,G.py+o-ca*B);x.closePath();x.fill()}}
const REC={};
function rec(id,w,h,dp){return REC[id]={w,h,dp,en:EN(),face:gFace2(w,h,dp),base:mk(w*dp,h*dp),glass:gGlass2(w,h,dp),pic:[null,null],pv:[-9,-9],ps:[-1,-1],rev:-1,rest:0,va:-9,vb:-9,ta:'',tb:'',sa:-1,sb:-1}}
// egy negyed képének sütése és az összeállítás; csak érdemi változáskor fut (D.STEP)
function bakePic(q,s,k,v,o,sg){const G=g2Geo(q.w,q.h),n=Math.max(8,Math.round(G.ri*q.dp));if(!q.pic[s]||q.pic[s].width!==n)q.pic[s]=mk(n,n);const x=q.pic[s].getContext('2d');if(x){x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,n,n);try{DIALP[k](x,n,v,o)}catch(e){if(W.DBG)DBG.err='óra képe: '+(e&&e.message||e)}}q.pv[s]=v;q.ps[s]=sg}
function compose(q,ka,kb,ra,rb){const x=q.base.getContext('2d');if(!x)return;x.setTransform(1,0,0,1,0,0);x.drawImage(q.face,0,0);x.setTransform(q.dp,0,0,q.dp,0,0);const {px,py,ri}=g2Geo(q.w,q.h);
 x.save();x.beginPath();x.arc(px,py,ri,Math.PI,TAU);x.closePath();x.clip();for(let s=0;s<2;s++)if(q.pic[s]){x.save();x.beginPath();x.rect(s?px:px-ri,py-ri,ri,ri);x.clip();x.drawImage(q.pic[s],s?px:px-ri,py-ri,ri,ri);x.restore()}
 const g=x.createRadialGradient(px,py,ri*.8,px,py,ri);g.addColorStop(0,'rgba(10,6,2,0)');g.addColorStop(1,'rgba(10,6,2,.6)');x.fillStyle=g;x.fillRect(px-ri,py-ri,ri*2,ri);x.restore();scale(x,q.w,q.h,ka,kb,ra,rb)}
// friss-e a két kép; kettőnél többet egyszerre nem süt, közben D.REST_S szünet
function pics(q,da,db,va,vb,oa,ob,dt,force){q.rest-=dt;const a=DIALP.sig(da.k,oa,dt),b=DIALP.sig(db.k,ob,dt),nw=q.rev!==DIALP.rev;if(q.rest>0&&!force)return false;
 const A=force||nw||a!==q.ps[0]||Math.abs(va-q.pv[0])>=D.STEP,B=force||nw||b!==q.ps[1]||Math.abs(vb-q.pv[1])>=D.STEP;if(!A&&!B)return false;q.rev=DIALP.rev;q.rest=D.REST_S;if(A)bakePic(q,0,da.k,va,oa,a);if(B){if(A&&!force){/* v8.23: egy képkockában egy kép; a másik a következőben */q.ps[1]=-1;q.rest=0}else bakePic(q,1,db.k,vb,ob,b)}compose(q,da.k,db.k,da.red,db.red);return true}
// a vászon mérete a saját (nagyítás nélküli) képpontjaiban; dp: vászonpont / képpont, a CSS-nagyítással együtt
const BX={w:0,h:0,W:0,H:0,dp:1};
function box(cv){const r=cv.getBoundingClientRect(),d=Math.min(3,Math.max(1,W.devicePixelRatio||1)),w=cv.offsetWidth||r.width;BX.W=Math.round(r.width*d);BX.H=Math.round(r.height*d);BX.dp=w>0?BX.W/w:d;BX.w=BX.W/BX.dp;BX.h=BX.H/BX.dp;return BX}
function gDraw2(cv,da,db,va,vb,oa,ob,force,dt){const b=box(cv);if(!(b.w>30&&b.h>30))return;if(cv.width!==b.W||cv.height!==b.H){cv.width=b.W;cv.height=b.H;force=true}
 let q=REC[da.k];if(!q||q.w!==b.w||q.h!==b.h||q.dp!==b.dp||q.en!==EN()){q=rec(da.k,b.w,b.h,b.dp);force=true}
 if(pics(q,da,db,va,vb,oa,ob,dt||.033,force))force=true;
 if(!force&&Math.abs(q.va-va)<.0008&&Math.abs(q.vb-vb)<.0008&&q.ta===oa.t&&q.tb===ob.t&&q.sa===oa.s&&q.sb===ob.s)return;q.va=va;q.vb=vb;q.ta=oa.t;q.tb=ob.t;q.sa=oa.s;q.sb=ob.s;
 const x=cv.getContext('2d');if(!x)return;x.setTransform(1,0,0,1,0,0);x.drawImage(q.base,0,0);x.setTransform(b.dp,0,0,b.dp,0,0);
 const G=g2Geo(b.w,b.h),big=G.big,ny=G.py+4+(b.h-G.py-8)/2+.8,hw=G.px-5,ly=big?12:9,lr=big?4:2.8;
 for(let s=0;s<2;s++){const o=s?ob:oa;needle2(x,G,g2an(s,cl(s?vb:va,0,1.02)),G.R-1,o.s>=2?PAL.rd:PAL.nd);
  const lc=o.s>=2?PAL.rd:o.s===1?PAL.am:PAL.ok,lx=s?b.w-ly:ly;x.fillStyle=PAL.ink;x.beginPath();x.arc(lx,ly,lr+1.4,0,TAU);x.fill();x.fillStyle=lc;x.shadowColor=lc;x.shadowBlur=5;x.beginPath();x.arc(lx,ly,lr,0,TAU);x.fill();x.shadowBlur=0;
  x.fillStyle=o.s>=2?PAL.hot:o.s===1?PAL.am:PAL.p2;x.textBaseline='middle';if(big&&b.w>=D.LAB_W){x.textAlign='right';x.font=FNV;x.fillText(o.m||o.t,s?b.w-14:G.px-10,ny,hw*.53)}else{x.textAlign='center';x.font=big?FNV:FNS;x.fillText(o.m||o.t,s?G.px+hw/2:5+hw/2,ny,hw-9)}}
 x.setTransform(1,0,0,1,0,0);x.drawImage(q.glass,0,0)}
W.DIAL={draw:gDraw2,an:g2an,geo:g2Geo,plate,box,rr,rec:REC};
})(typeof window!=='undefined'?window:globalThis);
