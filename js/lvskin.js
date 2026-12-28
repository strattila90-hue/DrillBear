/* Drill Up – szint-bőr: a fejlesztési szint (1–10) anyaga látszik a gép alkatrészein.
   1 rozsdatemető (rozsda, lyukak) · 2 foltozott (ráhegesztett foltok) · 3 szegecselt kazánacél · 4 alap acél · 5 titán ·
   6 volfrámkarbid hatszög-lapok · 7 gyémánt fazetták · 8 nanogyémánt · 9 türkiz pajzsfény · 10 olvadt idegen acél (izzó erek).
   LVS.skin(x,rects,L,ts,o): a téglalapokra (a hívó koordinátáiban, o.u = 1 méter mérete) vágva rajzol. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('lvskin');
const H=i=>{const s=Math.sin(i*127.1+311.7)*43758.5453;return s-Math.floor(s)};
const NAMES=['rozsdatemető','foltozott','szegecselt kazánacél','acél','titán','volfrámkarbid','gyémánt','nanogyémánt','szuperkemény anyag','olvadt idegen acél'];
// mintázat-csempék (egyszer rajzolva; a minta a vászon transzformációjával méreteződik)
const PT={};
function tile(k){if(PT[k]!==undefined)return PT[k];const d=W.document;if(!d||!d.createElement){PT[k]=null;return null}
 const c=d.createElement('canvas'),n=64;c.width=c.height=n;const g=c.getContext('2d');if(!g){PT[k]=null;return null}
 if(k==='rust'){for(let i=0;i<70;i++){const r=1.5+H(i)*7;g.fillStyle=`rgba(${110+H(i+1)*60|0},${45+H(i+2)*30|0},${15+H(i+3)*15|0},${(.18+H(i+4)*.35).toFixed(2)})`;g.beginPath();g.ellipse(H(i+5)*n,H(i+6)*n,r,r*(.5+H(i+7)*.6),H(i+8)*3,0,7);g.fill()}}
 else if(k==='hex'){const r=n/4,h=r*Math.sqrt(3)/2;g.lineWidth=2;
  const hx=(cx,cy)=>{g.beginPath();for(let i=0;i<6;i++){const a=i*Math.PI/3;g.lineTo(cx+r*Math.cos(a),cy+r*Math.sin(a))}g.closePath()};
  for(let row=-1;row<4;row++)for(let col=-1;col<3;col++){const cx=col*r*3+(row&1?r*1.5:0),cy=row*h;hx(cx,cy);g.fillStyle=(row+col)&1?'rgba(255,255,255,.06)':'rgba(0,0,0,.1)';g.fill();g.strokeStyle='rgba(10,10,14,.55)';g.stroke()}}
 else if(k==='facet'){g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=1.2;const s=n/2;for(let i=0;i<2;i++)for(let j=0;j<2;j++){const X=i*s,Y=j*s;
   g.fillStyle='rgba(255,255,255,.12)';g.beginPath();g.moveTo(X,Y);g.lineTo(X+s,Y);g.lineTo(X+s/2,Y+s/2);g.fill();g.fillStyle='rgba(120,200,230,.12)';g.beginPath();g.moveTo(X,Y+s);g.lineTo(X+s,Y+s);g.lineTo(X+s/2,Y+s/2);g.fill();
   g.beginPath();g.moveTo(X,Y);g.lineTo(X+s,Y+s);g.moveTo(X+s,Y);g.lineTo(X,Y+s);g.rect(X,Y,s,s);g.stroke()}}
 else if(k==='weave'){const s=n/4;for(let i=0;i<4;i++)for(let j=0;j<4;j++){const v=(i+j)&1;g.fillStyle=v?'rgba(25,27,32,.55)':'rgba(70,74,84,.45)';g.fillRect(i*s,j*s,s,s);
   g.strokeStyle=v?'rgba(255,255,255,.12)':'rgba(0,0,0,.4)';g.lineWidth=1;g.beginPath();for(let k2=1;k2<4;k2++){if(v){g.moveTo(i*s+k2*s/4,j*s);g.lineTo(i*s+k2*s/4,j*s+s)}else{g.moveTo(i*s,j*s+k2*s/4);g.lineTo(i*s+s,j*s+k2*s/4)}}g.stroke()}}
 let p=null;try{p=g.createPattern(c,'repeat')}catch(e){}PT[k]=p?{c,p}:null;return PT[k]}
// minta a cél-kontextushoz (kontextusonként külön pattern-objektum)
const PC=new WeakMap();
function pat(x,k,size){const t=tile(k);if(!t)return null;let m=PC.get(x);if(!m){m={};PC.set(x,m)}let p=m[k];if(!p){try{p=x.createPattern(t.c,'repeat')}catch(e){p=null}m[k]=p}
 if(!p||!p.setTransform||typeof DOMMatrix==='undefined')return null;try{p.setTransform(new DOMMatrix().scaleSelf(size/64,size/64))}catch(e){return null}return p}
const LVS={NAMES,
 name(L){return NAMES[Math.max(0,Math.min(9,L|0))]},
 // a szint jellemző színe (szint-tábla, ikonok)
 col(L){return['#9a4a22','#8a7560','#8d7a6c','#b8c0c8','#6c9ad2','#4a4e58','#bdeff5','#2f8496','#28d6f0','#ff7a1a'][Math.max(0,Math.min(9,L|0))]},
 // v6.14: időben változó minta (csillanás, vándorló futtatás, lüktető erek) – a gép mozgó rétegébe kerül
 anim(L){L=L|0;return L===6||L===8||L===9},
 skin(x,R,L,ts,o){o=o||{};L=Math.max(0,Math.min(9,L|0));if(L===3||!R||!R.length)return;const q=W.Gov?Gov.q:2,u=o.u||1,sd=o.seed||1,A=o.a==null?1:o.a;
  const rr=o.rr||0,clip=()=>{x.beginPath();for(const r of R){if(rr&&x.roundRect)x.roundRect(r[0],r[1],r[2],r[3],Math.min(rr,r[2]/2,r[3]/2));else x.rect(r[0],r[1],r[2],r[3])}};
  x.save();clip();x.clip();const ga=x.globalAlpha;x.globalAlpha=ga*A;
  const all=(f)=>{for(let i=0;i<R.length;i++)f(R[i],i)};
  if(L<=1){// rozsda: foltos réteg + csorgás
   const p=q>=1?pat(x,'rust',.9*u):null;if(p){x.fillStyle=p;x.globalAlpha=ga*A*(L?.55:1);clip();x.fill();x.globalAlpha=ga*A}else{x.fillStyle=L?'rgba(120,64,30,.18)':'rgba(130,62,24,.32)';clip();x.fill()}
   x.fillStyle='rgba(110,52,20,.45)';all((r,i)=>{const n=Math.max(1,Math.round(r[2]/u*(L?.6:1.2)));for(let k=0;k<n;k++){const px=r[0]+H(sd+i*7+k*1.3)*r[2],w=(.02+H(k+i)*.03)*u,len=(.15+H(k*3+i)*.5)*Math.min(r[3],u);x.fillRect(px,r[1]+H(k+9)*r[3]*.4,w,len)}});
   if(L===0){// átrozsdált lyukak: sötét, csipkés szélű nyílás, világos rozsdaperem
    all((r,i)=>{const n=r[2]*r[3]>.6*u*u?2:(r[2]*r[3]>.15*u*u?1:0);for(let k=0;k<n;k++){const cx=r[0]+(.15+.7*H(sd+i*3.1+k*5.7))*r[2],cy=r[1]+(.2+.6*H(sd+i*2.3+k*4.1))*r[3],rr=Math.min(r[2],r[3],u)*(.08+.07*H(i+k*2));
     x.beginPath();for(let a=0;a<12;a++){const ang=a/12*6.283,rad=rr*(.6+.5*H(a*1.7+k+i));x.lineTo(cx+Math.cos(ang)*rad,cy+Math.sin(ang)*rad*.8)}x.closePath();
     x.fillStyle='#120a06';x.fill();x.strokeStyle='rgba(176,92,40,.9)';x.lineWidth=.025*u;x.stroke();x.strokeStyle='rgba(60,26,10,.8)';x.lineWidth=.012*u;x.stroke()}})}
   else{// ráhegesztett foltok
    all((r,i)=>{if(r[2]<.5*u||r[3]<.18*u)return;const w=Math.min(r[2]*.4,(.35+.3*H(sd+i))*u),h=Math.min(r[3]*.6,(.2+.2*H(i+3))*u),px=r[0]+(.1+.6*H(sd+i*2.7))*(r[2]-w),py=r[1]+(.15+.5*H(i*1.9))*(r[3]-h);
     x.save();x.translate(px+w/2,py+h/2);x.rotate((H(i+5)-.5)*.12);x.fillStyle='rgba(98,92,84,.9)';x.fillRect(-w/2,-h/2,w,h);x.fillStyle='rgba(255,255,255,.12)';x.fillRect(-w/2,-h/2,w,h*.18);
     x.strokeStyle='rgba(40,34,30,.9)';x.lineWidth=.035*u;x.setLineDash([.03*u,.02*u]);x.strokeRect(-w/2,-h/2,w,h);x.setLineDash([]);x.restore()})}}
  else if(L===2){// kazánacél: sötét, meleg tónus + nagy, réz, domború szegecssor a szélek mentén
   x.fillStyle='rgba(93,83,75,.3)';clip();x.fill();
   const pts=[];all(r=>{const s=.32*u,ins=.09*u;for(let a=r[0]+ins;a<r[0]+r[2]-ins+.001;a+=s){pts.push(a,r[1]+ins);if(r[3]>.3*u)pts.push(a,r[1]+r[3]-ins)}});
   x.fillStyle='rgba(70,46,14,.8)';x.beginPath();for(let i=0;i<pts.length;i+=2){x.moveTo(pts[i]+.05*u,pts[i+1]);x.arc(pts[i],pts[i+1],.05*u,0,7)}x.fill();
   x.fillStyle='#d08a4c';x.beginPath();for(let i=0;i<pts.length;i+=2){x.moveTo(pts[i]+.034*u,pts[i+1]-.01*u);x.arc(pts[i]-.006*u,pts[i+1]-.01*u,.034*u,0,7)}x.fill();
   if(q>=1){x.fillStyle='rgba(255,250,220,.8)';x.beginPath();for(let i=0;i<pts.length;i+=2){x.moveTo(pts[i]-.004*u,pts[i+1]-.022*u);x.arc(pts[i]-.016*u,pts[i+1]-.022*u,.012*u,0,7)}x.fill()}}
  else if(L===4){// titán: hideg, eloxált kék-lila futtatás + finom csiszolás
   all(r=>{const g=x.createLinearGradient(r[0],r[1],r[0]+r[2],r[1]+r[3]);g.addColorStop(0,'rgba(120,160,220,.18)');g.addColorStop(.5,'rgba(170,140,220,.12)');g.addColorStop(1,'rgba(110,190,210,.18)');x.fillStyle=g;x.fillRect(r[0],r[1],r[2],r[3])});
   if(q>=1){x.strokeStyle='rgba(255,255,255,.1)';x.lineWidth=.01*u;x.beginPath();all((r,i)=>{for(let y=r[1]+.04*u;y<r[1]+r[3];y+=.07*u){const o2=H(y*13+i)*r[2]*.3;x.moveTo(r[0]+o2,y);x.lineTo(r[0]+r[2]-o2*.5,y)}});x.stroke()}}
  else if(L===5){// volfrámkarbid hatszög-lapok
   const p=pat(x,'hex',.42*u);if(p){x.fillStyle=p;clip();x.fill()}else{x.fillStyle='rgba(0,0,0,.18)';clip();x.fill()}}
  else if(L===6){// gyémánt fazetták + szikrázó csillanás
   const p=pat(x,'facet',.5*u);if(p){x.fillStyle=p;clip();x.fill()}else{x.fillStyle='rgba(200,240,250,.15)';clip();x.fill()}
   if(q>=1){x.fillStyle='#ffffff';all((r,i)=>{for(let k=0;k<3;k++){const t=(ts/900+H(i*5+k*3))%1,s=Math.sin(t*Math.PI);if(s<.3)continue;const cx=r[0]+H(sd+i+k*7.7)*r[2],cy=r[1]+H(i*3+k*2.9)*r[3],z=.07*u*s;
     x.globalAlpha=ga*A*s;x.beginPath();x.moveTo(cx-z,cy);x.lineTo(cx,cy-z*.2);x.lineTo(cx+z,cy);x.lineTo(cx,cy+z*.2);x.moveTo(cx,cy-z);x.lineTo(cx+z*.2,cy);x.lineTo(cx,cy+z);x.lineTo(cx-z*.2,cy);x.fill()}});x.globalAlpha=ga*A}}
  else if(L===7){// nano szénszövet
   const p=pat(x,'weave',.36*u);if(p){x.fillStyle=p;clip();x.fill()}else{x.fillStyle='rgba(20,22,28,.4)';clip();x.fill()}}
  else if(L===8){// szuperkemény anyag: lassan vándorló türkiz pajzsfény
   all((r,i)=>{const sh=((ts/4000)+i*.2)%1,g=x.createLinearGradient(r[0]-r[2]*sh,r[1],r[0]+r[2]*(2-sh),r[1]+r[3]);
    g.addColorStop(0,'rgba(12,40,56,.32)');g.addColorStop(.25,'rgba(40,214,240,.34)');g.addColorStop(.5,'rgba(12,40,56,.3)');g.addColorStop(.75,'rgba(40,214,240,.26)');g.addColorStop(1,'rgba(12,40,56,.32)');x.fillStyle=g;x.fillRect(r[0],r[1],r[2],r[3])})}
  else if(L===9){// olvadt idegen acél: sötét kéreg, lüktető izzó erek
   x.fillStyle='rgba(30,8,4,.42)';clip();x.fill();const pu=.65+.35*Math.sin(ts/380);
   x.lineCap='round';x.lineJoin='round';
   const veins=()=>{x.beginPath();all((r,i)=>{const n=Math.max(2,Math.round(r[2]/u*2.2+r[3]/u*.8));for(let k=0;k<n;k++){let px=r[0]+H(sd+i*4.3+k*2.1)*r[2],py=r[1]+H(i*1.7+k*3.3)*r[3];x.moveTo(px,py);
     for(let s=0;s<5;s++){px+=(H(i+k*5+s)-.35)*.35*u;py+=(H(k+s*3+i*2)-.5)*.3*u;x.lineTo(px,py)}}})};
   veins();x.strokeStyle=`rgba(255,${80+60*pu|0},20,${(.45*pu).toFixed(3)})`;x.lineWidth=.13*u;x.stroke();
   x.strokeStyle=`rgba(255,${190+50*pu|0},90,${(.9*pu).toFixed(3)})`;x.lineWidth=.045*u;x.stroke();
   if(q>=1){x.fillStyle=`rgba(255,220,140,${(.8*pu).toFixed(3)})`;all((r,i)=>{for(let k=0;k<2;k++){const cx=r[0]+H(sd+k*9+i)*r[2],cy=r[1]+H(i*2+k*4)*r[3];x.beginPath();x.arc(cx,cy,.035*u*pu,0,7);x.fill()}})}}
  x.globalAlpha=ga;x.restore()}};
W.LVS=LVS;
})(typeof window!=='undefined'?window:globalThis);
