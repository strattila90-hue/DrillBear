/* DrillUp – „Dioráma” (HD-2D) felszín, v6.00 (2. szakasz). Csak Dioráma témában (js/theme.js) fut.
   • HSKY.para(V): parallax háttér a látványterv szerint – távoli kék hegylánc, havas csúcsú hegyek fényes és árnyékos oldallal,
     fenyves erdősáv. Csempék (1200 px széles), napszak szerint 8 fokozatban, gyorsítótárazva; képkockánként csak drawImage.
   • HSKY.orb(...): hold (sarló, derengéssel) és nap (meleg korong, halo).
   • HSKY.pine(...): fenyő a közeli fák helyett. HSKY.brick(x, X, Y): téglaminta a műhely falára (a falhoz rögzítve).
   A klasszikus téma rajzát nem érinti; paraméterek: data/theme.js (THEMEDATA.HSKY). */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('hd2dsky');
const D=W.THEMEDATA,C=D.HSKY,TW=C.TW;
const hx=c=>[parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16)];
const mixH=(a,b,t)=>{const A=hx(a),B=hx(b);return'rgb('+A.map((v,i)=>Math.round(v+(B[i]-v)*t)).join(',')+')'};
/* színek [éjjel, nappal] között 9 napszak-fokozatban, előre kikeverve (a képkockában nincs szöveg-összerakás) */
const CC={};for(const k in C)if(Array.isArray(C[k])&&C[k].length===2&&/^#/.test(C[k][0])){const a=[];for(let b=0;b<=8;b++)a.push(mixH(C[k][0],C[k][1],b/8));CC[k]=a}
const col=(k,t)=>CC[k][Math.round(cl(+t||0,0,1)*8)];
const fr=s=>{const v=Math.sin(s*12.9898+78.233)*43758.5453;return v-Math.floor(v)};
const cl=(v,a,b)=>v<a?a:v>b?b:v;
const HSKY={
 tiles:{},spr:{},bp:null,bpx:null,bm:null,
 flush(){HSKY.tiles={};HSKY.bp=null;HSKY.bpx=null},
 mk(w,h){const t=document.createElement('canvas');t.width=Math.max(1,Math.round(w*C.DP));t.height=Math.max(1,Math.round(h*C.DP));const c=t.getContext('2d');c.scale(C.DP,C.DP);t.tw=w;t.th=h;return[t,c]},
 /* hegylánc: csúcsok fényes (bal) és árnyékos (jobb) oldallal, hósapkával */
 range(c,h,seed,n,hMin,hMax,lit,shd,snowL,snowS,snowK){
  for(let k=-1;k<=n;k++){const i=((k%n)+n)%n,s=seed+i*7.31,px=(k+.5+(fr(s)-.5)*.6)*TW/n,ph=h*(hMin+(hMax-hMin)*fr(s+1)),bw=TW/n*(.75+fr(s+2)*.5),py=h-ph;
   const L=px-bw,R=px+bw,rx=px+(fr(s+3)-.5)*bw*.18,j=(a,b)=>(fr(s+a*.37+b)-.5)*ph*.08;
   // árnyékos teljes test
   c.fillStyle=shd;c.beginPath();c.moveTo(L,h);for(let q=1;q<6;q++)c.lineTo(L+(px-L)*q/6,h-(ph*q/6)+j(q,4));c.lineTo(px,py);for(let q=5;q>0;q--)c.lineTo(R-(R-px)*q/6,h-(ph*q/6)+j(q,5));c.lineTo(R,h);c.closePath();c.fill();
   // fényes bal oldal a gerincig
   c.fillStyle=lit;c.beginPath();c.moveTo(L,h);for(let q=1;q<6;q++)c.lineTo(L+(px-L)*q/6,h-(ph*q/6)+j(q,4));c.lineTo(px,py);c.lineTo(rx,py+ph*.35);c.lineTo(rx-bw*.08,py+ph*.7);c.lineTo(px-bw*.05,h);c.closePath();c.fill();
   if(snowK<=0)continue;
   // hósapka: a csúcs alatti rész, cakkos alsó éllel
   const sy=py+ph*snowK,sl=px-(px-L)*snowK,sr=px+(R-px)*snowK;
   c.fillStyle=snowS;c.beginPath();c.moveTo(px,py);c.lineTo(sr,sy);for(let q=1;q<7;q++){const xx=sr-(sr-sl)*q/7;c.lineTo(xx,sy+(q%2?ph*.07:-ph*.02)*(.6+fr(s+q)))}c.lineTo(sl,sy);c.closePath();c.fill();
   c.fillStyle=snowL;c.beginPath();c.moveTo(px,py);c.lineTo(rx,py+ph*snowK*.9);for(let q=1;q<5;q++){const xx=rx-(rx-sl)*q/5;c.lineTo(xx,sy+(q%2?ph*.06:-ph*.015)*(.6+fr(s+q+9)))}c.lineTo(sl,sy);c.closePath();c.fill()}},
 /* fenyő lépcsőzetes ágszintekkel; a fényes oldal balra */
 pineAt(c,x0,yb,th,dk,lt,tr){const tw=Math.max(1,th*.07);c.fillStyle=tr;c.fillRect(x0-tw/2,yb-th*.18,tw,th*.18);const n=4;
  /* v6.11: fogazott (tűleveles) ágszél, árnyékos alsó sáv és néhány fényes ágvég – a képkockában is allokáció nélkül */
  const T=C.TEETH,td=th*C.TOOTH;
  for(let i=0;i<n;i++){const y1=yb-th*.12-th*.88*i/n,y0=y1-th*.88/n*1.45,ww=th*.34*(1-i/(n+.6));c.fillStyle=dk;c.beginPath();c.moveTo(x0-ww,y1);c.lineTo(x0,y0);c.lineTo(x0+ww,y1);
    for(let k=1;k<T*2;k++)c.lineTo(x0+ww-ww*2*k/(T*2),y1+(k%2?td:0));c.closePath();c.fill();
   if(th>C.DETAIL_PX){c.fillStyle=C.UNDER;c.beginPath();c.moveTo(x0-ww*.86,y1-td*.6);c.lineTo(x0,y1-(y1-y0)*.3);c.lineTo(x0+ww*.86,y1-td*.6);c.lineTo(x0+ww,y1);c.lineTo(x0-ww,y1);c.closePath();c.fill()}
   c.fillStyle=lt;c.beginPath();c.moveTo(x0-ww,y1);c.lineTo(x0,y0);c.lineTo(x0-ww*.15,y1);c.closePath();c.fill();
   if(th>C.DETAIL_PX){for(let k=0;k<3;k++){const u=.25+k*.22;c.fillRect(x0-ww*u-td*.3,y1-(y1-y0)*(1-u)*.9,td*.9,td*.5)}}}},
 /* napszak-fokozatonként egy csempe rétegenként; csak az aktuális fokozat marad meg (a többi felszabadul) */
 tile(l,day){const bi=Math.round(cl(+day||0,0,1)*8),db=bi/8;let r=HSKY.tiles[l];if(!r)r=HSKY.tiles[l]={b:-1,t:null};if(r.b===bi&&r.t)return r.t;let t;
  const hh=C.H[l];let c;[t,c]=HSKY.mk(TW,hh);
  if(l==='far')HSKY.range(c,hh,11,7,.45,.9,col('farL',db),col('far',db),col('farSnow',db),col('far',db),.22);
  else if(l==='mt')HSKY.range(c,hh,37,5,.5,.98,col('mtL',db),col('mt',db),col('snowL',db),col('snowS',db),.3);
  else{ // fenyves domb: sötét talajsáv, előtte-mögötte fenyők
   const g=col('hill',db);c.fillStyle=g;c.beginPath();c.moveTo(0,hh);for(let x=0;x<=TW;x+=24)c.lineTo(x,hh*.62+Math.sin(x*.011)*hh*.06+Math.sin(x*.037)*hh*.03);c.lineTo(TW,hh);c.closePath();c.fill();
   const dk=col('pine',db),lt=col('pineL',db),tr=col('trunk',db);for(let i=0;i<C.PINES;i++){const s=i*3.7+.5,x0=fr(s)*TW,th=hh*(.42+fr(s+1)*.5);for(const o of[-TW,0,TW]){const xx=x0+o;if(xx<-th||xx>TW+th)continue;HSKY.pineAt(c,xx,hh*.66+Math.sin(xx*.011)*hh*.06+4,th,dk,lt,tr)}}}
  r.b=bi;r.t=t;return t},
 para(V){const x=V.x,w=V.w,Ys=V.Ys,K=V.K||10,day=V.day==null?1:V.day;if(Ys<40)return;
  for(let i=0;i<C.L.length;i++){const l=C.L[i],t=HSKY.tile(l,day),f=C.PF[i];let off=-((V.rx*K*f)%t.tw);if(off>0)off-=t.tw;const y=Ys-t.th+C.DY[i];for(let ox=off;ox<w;ox+=t.tw)x.drawImage(t,ox,y,t.tw,t.th)}},
 // derengés-folt (egyszer készül színenként)
 glow(rgb){let s=HSKY.spr[rgb];if(s)return s;s=document.createElement('canvas');s.width=s.height=64;const c=s.getContext('2d'),g=c.createRadialGradient(32,32,0,32,32,32);
  g.addColorStop(0,'rgba('+rgb+',.55)');g.addColorStop(.4,'rgba('+rgb+',.18)');g.addColorStop(1,'rgba('+rgb+',0)');c.fillStyle=g;c.fillRect(0,0,64,64);HSKY.spr[rgb]=s;return s},
 /* k: 0 = nap, 1 = hold */
 orb(x,k,px,py,r){if(k){const g=HSKY.glow(C.MOON_GLOW);x.drawImage(g,px-r*5,py-r*5,r*10,r*10);x.fillStyle=C.MOON;x.beginPath();x.arc(px,py,r,0,6.2832);x.arc(px+r*.45,py-r*.2,r*.86,6.2832,0,true);x.fill('evenodd')}
  else{const g=HSKY.glow(C.SUN_GLOW);x.drawImage(g,px-r*6,py-r*6,r*12,r*12);x.fillStyle=C.SUN;x.beginPath();x.arc(px,py,r,0,6.2832);x.fill()}},
 pine(x,px,yb,hh,day){HSKY.pineAt(x,px,yb,hh*1.1,col('pine',day),col('pineL',day),col('trunk',day))},
 /* téglaminta a falhoz rögzítve (a minta a fal bal felső sarkától indul) */
 brick(x,X,Y){if(!HSKY.bp||HSKY.bpx!==x){const t=document.createElement('canvas'),bw=C.BRICK[0],bh=C.BRICK[1];t.width=bw*2;t.height=bh*2;const c=t.getContext('2d');
   c.fillStyle=C.MORTAR;c.fillRect(0,0,bw*2,bh*2);for(let r=0;r<2;r++)for(let i=-1;i<3;i++){const ox=i*bw+(r?bw/2:0),s=r*5+i;c.fillStyle=C.BRICKS[Math.floor(fr(s+1)*C.BRICKS.length)];c.fillRect(ox+1,r*bh+1,bw-2,bh-2);c.fillStyle='rgba(255,220,180,.18)';c.fillRect(ox+1,r*bh+1,bw-2,1)}
   HSKY.bp=x.createPattern(t,'repeat');HSKY.bpx=x;try{HSKY.bm=typeof DOMMatrix!=='undefined'?new DOMMatrix():null}catch(e){HSKY.bm=null}}
  const p=HSKY.bp,m=HSKY.bm;if(p&&m&&p.setTransform){m.a=1;m.b=0;m.c=0;m.d=1;m.e=X;m.f=Y;try{p.setTransform(m)}catch(e){}}return p}
};
W.HSKY=HSKY;
})(typeof window!=='undefined'?window:globalThis);
