/* Drill Up – ZUHANÓFÉK: űrkutatási és repülőgépes elvek bányagépre szabva. Csak megjelenítés + hang; a fékerőt a tunnels.js számolja.
   1. fokozat – rácsszárnyak (mint a visszatérő rakétafokozatok rácskormányai): azonnal kinyílnak, a szűk aknában a légellenállást
      növelik (a sebesség négyzetével arányos – nagy sebességnél fog igazán, mint az ereszkedő űrkapszula légfékje).
   2. fokozat – négy futómű-típusú kitámasztó: olajpneumatikus teleszkóp (krómozott dugattyú), ollós nyomatékkar, hidraulikus
      munkahenger; a végén szénkerámia fékbetét volfrámkarbid fogakkal (a kőzetfalba kapaszkodik). A betét a hőtől izzik.
   Blokkolásgátló (repülőgép anti-skid): nagy sebességnél a nyomás ~9 Hz-cel pulzál, a betét nem csúszik meg (az átlagos fékerő nem változik).
   Landoláskor a kinyitott teleszkópok elnyelik az ütközés egy részét (holdkomp-futómű elve). */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('brakearms');
const cl=(v,a,b)=>Math.max(a,Math.min(b,v)),TAU=Math.PI*2;
const ARM={e:0,pe:0,f:0,pf:0,pn:0,PC:new Float32Array(24)/* v7.24 D: a betétek érintkezési pontjai (képpont) és irányai: x, y, kifelé x/y, tengely x/y */,
 // a, a gép hossztengelye menti hely (méter, a faroktól az orr felé negatív), b: oldal
 AT:[-2.2,-5.6],
 PAD_OUT:.2,// a betét + a fogak kinyúlása a teleszkóp végén túl (bt + 0,08 m)
 // rácsszárnyak helye a tengely mentén (a farok felé, a test szélén)
 FIN:[-7.6,-9.4],
 /* v7.26 (tulajdonos, 2. kérdés): a négy teleszkóp helyett a két lemezkar fékez (js/blade.js rajzolja, tele = false); a rácsszárnyak és a
    fékfizika (js/tunnels.js NET) változatlan. A js/blade.js nélkül a régi teleszkópok rajzolódnak. */
 tele:true,
 upd(dt){const n=W.NET,t=n?cl(n.bk*1.15,0,1):0;ARM.heat(dt);ARM.pe=ARM.e;ARM.e+=(t-ARM.e)*Math.min(1,dt*9);
  // a rácsszárny gyorsabb (1. fokozat): a fizika is a NET.fin-t használja, ha van
  const ft=n&&typeof n.fin==='number'?n.fin:(t>.03?1:0);ARM.pf=ARM.f;ARM.f+=(ft-ARM.f)*Math.min(1,dt*16);
  if(ARM.pf<.5&&ARM.f>=.5){try{clank(.32)}catch(e){}}
  if(ARM.pe<.35&&ARM.e>=.35){try{clank(.5)}catch(e){}try{hiss(.18)}catch(e){}}},
 /* v7.32: a féklap izzása (0..1, csak látvány): a tárolt hő (NET.bkT) és a pillanatnyi súrlódási teljesítmény közül az erősebb – fékezéskor gyorsan
    felizzik, utána lassan hűl ki */
 hot:0,heat(dt){const n=W.NET,B=W.FXDATA&&W.FXDATA.BK;if(!n||!B||!(dt>0))return;const k=n.falling&&ARM.e>=B.E_MIN&&n.vz>B.V_MIN&&W.BFX?BFX.k(+n.bkP||0):0,t=cl(Math.max((+n.bkT||0)/1.5,k>0?B.GLOW0+(1-B.GLOW0)*k:0),0,1);
  ARM.hot+=(t-ARM.hot)*Math.min(1,dt*(t>ARM.hot?B.GLOW_UP:B.GLOW_DN));if(!(ARM.hot>1e-3))ARM.hot=0},
 // blokkolásgátló pulzus 0..1 (csak látvány; a fizika saját fázist használ)
 abs(){const n=W.NET;return n&&n.falling&&n.vz>4&&ARM.e>.5?.5+.5*Math.sin(n.asp||0):0},
 // egy szakasz két pont között, vastagság méterben
 seg(x,a,b,w,col){x.strokeStyle=col;x.lineWidth=w;x.beginPath();x.moveTo(a[0],a[1]);x.lineTo(b[0],b[1]);x.stroke()},
 pin(x,p,r){x.fillStyle='#1d1f22';x.beginPath();x.arc(p[0],p[1],r+.7,0,TAU);x.fill();x.fillStyle='#aeb3b9';x.beginPath();x.arc(p[0],p[1],r,0,TAU);x.fill();x.fillStyle='#d9a63a';x.beginPath();x.arc(p[0],p[1],r*.4,0,TAU);x.fill()},
 /* v7.05: zero-GC – a köztes pontok egy 64 elemű, újrahasznosított [x,y] gyűrűből jönnek (egy szakaszban legfeljebb ~20 él egyszerre),
    a segédfüggvények modulszintűek (nincs képkockánkénti closure), a ciklusok indexesek, a hőszínek egyszer elkészülő táblából. A rajz változatlan. */
 draw(V){if(W.DMG&&DMG.gone())return;if(ARM.tele!==false)ARM.pn=0;/* v7.26: lemezkarral a fékbetét-pontokat (szikra) a js/blade.js írja */const e=ARM.e,f=ARM.f;if((e<.03&&f<.03)||!V||!V.lw)return;const x=V.x,lw=V.lw,K=V.K||8,n=W.NET,hot=ARM.hot,ab=ARM.abs(),
   o0=lw(0,0),o1=lw(1,0),o0x=o0[0],o0y=o0[1],axl=Math.hypot(o1[0]-o0x,o1[1]-o0y)||1;AX[0]=(o1[0]-o0x)/axl;AX[1]=(o1[1]-o0y)/axl;
  x.save();x.lineCap='round';x.lineJoin='round';
  for(let si=0;si<2;si++){const sg=si?1:-1,q=lw(0,sg),ql=Math.hypot(q[0]-o0x,q[1]-o0y)||1;OUT[0]=(q[0]-o0x)/ql;OUT[1]=(q[1]-o0y)/ql;
   // ---- 1. fokozat: rácsszárnyak – a testre simulva pihennek, fékezéskor merőlegesre csapódnak ki ----
   if(f>.03&&!(W.JKT&&JKT.sealed()))for(let fi=0;fi<ARM.FIN.length;fi++){const a0=ARM.FIN[fi],bb=1.62,r=lw(a0,sg*bb),b2=lw(a0-.9,sg*bb),tip=lw(a0-.5*(1-f),sg*(bb+.5*f)),sd=lw(a0-.9-.5*(1-f),sg*(bb+.5*f));
    x.fillStyle='rgba(28,30,34,.9)';x.beginPath();x.moveTo(r[0],r[1]);x.lineTo(tip[0],tip[1]);x.lineTo(sd[0],sd[1]);x.lineTo(b2[0],b2[1]);x.closePath();x.fill();
    x.strokeStyle='#a9afb6';x.lineWidth=pxm(.06,K);x.stroke();
    x.save();x.clip();x.strokeStyle='rgba(196,204,212,.8)';x.lineWidth=pxm(.03,K);
    for(let i=1;i<7;i++){const a=LP(r,b2,i/7),b=LP(tip,sd,i/7);x.beginPath();x.moveTo(a[0],a[1]);x.lineTo(b[0],b[1]);x.stroke()}
    for(let i=1;i<4;i++){const a=LP(r,tip,i/4),b=LP(b2,sd,i/4);x.beginPath();x.moveTo(a[0],a[1]);x.lineTo(b[0],b[1]);x.stroke()}
    x.restore();ARM.pin(x,r,pxm(.06,K));ARM.pin(x,b2,pxm(.06,K))}
   // ---- 2. fokozat: futómű-típusú kitámasztók ----
   if(e>.03&&ARM.tele!==false)for(let ai=0;ai<ARM.AT.length;ai++){const a0=ARM.AT[ai],
          th=(8+17*e)*Math.PI/180,bb=1.5,/* v7.25.1: a betét fogai a furat falánál (BORE_R) állnak meg, azon túl nem nyúlnak */Lm=Math.min(1.0+.7*e-ab*.05*e,((W.GMDATA&&GMDATA.BORE_R>0?GMDATA.BORE_R:2.2)-bb-ARM.PAD_OUT)/Math.max(Math.sin(th),1e-3)),
          h=lw(a0,sg*bb),p=lw(a0-Lm*Math.cos(th),sg*(bb+Lm*Math.sin(th))),c=LP(h,p,.5),
          dx=p[0]-h[0],dy=p[1]-h[1],ln=Math.hypot(dx,dy)||1,nx=-dy/ln*sg,ny=dx/ln*sg,s0=lw(a0+.85,sg*1.45),mid=LP(h,p,.42),sm=LP(s0,mid,.55);
    // hidraulikus munkahenger a testtől a teleszkóp közepéig
    ARM.seg(x,s0,sm,pxm(.17,K),'#2b2e33');ARM.seg(x,sm,mid,pxm(.08,K),'#dfe3e8');ARM.pin(x,s0,pxm(.05,K));
    // olajpneumatikus teleszkóp: külső henger + tömítőperem + krómdugattyú
    ARM.seg(x,h,c,pxm(.3,K),'#40454c');ARM.seg(x,LP(h,c,.1),LP(c,h,.1),pxm(.08,K),'rgba(255,255,255,.18)');
    ARM.seg(x,LP(h,c,.9),c,pxm(.36,K),'#25282c');
    ARM.seg(x,c,p,pxm(.17,K),'#c9ced4');ARM.seg(x,c,p,pxm(.05,K),'#ffffff');
    // ollós nyomatékkar (a futóművek jellegzetes „V”-je) a test felőli oldalon
    const k1=LP(h,p,.28),k2=LP(h,p,.86),kn=LP(k1,k2,.5),ko=pxm(.2+.12*(1-e),K),knee=NP();knee[0]=kn[0]-nx*ko;knee[1]=kn[1]-ny*ko;
    ARM.seg(x,k1,knee,pxm(.07,K),'#61666d');ARM.seg(x,knee,k2,pxm(.07,K),'#61666d');ARM.pin(x,knee,pxm(.045,K));
    // szénkerámia fékbetét a fallal párhuzamosan, kifelé néző volfrámkarbid fogakkal
    const bw=.5,bt=.12;PB[0]=p[0];PB[1]=p[1];PB[2]=K;
    x.fillStyle='#4a4e55';QD(x,PT(-bw,-bt),PT(bw,-bt),PT(bw,0),PT(-bw,0));
    x.fillStyle=hot>.2?hotPad(hot):'#26262a';QD(x,PT(-bw*.94,0),PT(bw*.94,0),PT(bw*.94,bt),PT(-bw*.94,bt));
    x.fillStyle=hot>.4?'#ffe0a0':'#b8bcc2';for(let i=-3;i<=3;i++){const u=i*bw*.27;x.beginPath();const a=PT(u-.05,bt),b=PT(u,bt+.08),c2=PT(u+.05,bt);x.moveTo(a[0],a[1]);x.lineTo(b[0],b[1]);x.lineTo(c2[0],c2[1]);x.fill()}
    if(hot>.3){const g=PT(0,bt*.5);x.fillStyle=hotGlow(hot);x.beginPath();x.arc(g[0],g[1],pxm(.6,K),0,TAU);x.fill()}
    // blokkolásgátló: a betét felvillan a nyomáscsúcson
    {const pc=ARM.pn*6,g=PT(0,bt+.08),P=ARM.PC;if(pc<P.length){P[pc]=g[0];P[pc+1]=g[1];P[pc+2]=OUT[0];P[pc+3]=OUT[1];P[pc+4]=AX[0];P[pc+5]=AX[1];ARM.pn++}}// v7.24 D: a szikrák innen indulnak
    if(ab>.85&&n&&n.vz>8&&!(W.NAT&&NAT.reduced&&NAT.reduced())/* v7.25.2: „kevesebb mozgás” (telefon) mellett nincs felvillanás */){const g=PT(0,bt+.05);x.fillStyle='rgba(255,220,140,.6)';x.beginPath();x.arc(g[0],g[1],pxm(.14,K),0,TAU);x.fill()}
    ARM.pin(x,p,pxm(.06,K));ARM.pin(x,h,pxm(.08,K))}}
  x.restore()}};
// ---- zero-GC segédek (v7.05) ----
const RING=64,PR=[];for(let i=0;i<RING;i++)PR.push([0,0]);let PI=0;
const AX=[0,0],OUT=[0,0],PB=new Float64Array(3);// a gép tengelye, a kifelé mutató irány; a fékbetét alappontja és a méretarány
function NP(){PI=(PI+1)&(RING-1);return PR[PI]}
function pxm(m,K){return Math.max(1,m*K)}
function LP(p,q,t){const o=NP();o[0]=p[0]+(q[0]-p[0])*t;o[1]=p[1]+(q[1]-p[1])*t;return o}
function PT(u,v){const o=NP(),K=PB[2];o[0]=PB[0]+AX[0]*u*K+OUT[0]*v*K;o[1]=PB[1]+AX[1]*u*K+OUT[1]*v*K;return o}
function QD(x,a,b,c2,d){x.beginPath();x.moveTo(a[0],a[1]);x.lineTo(b[0],b[1]);x.lineTo(c2[0],c2[1]);x.lineTo(d[0],d[1]);x.closePath();x.fill()}
// a hőszínek: ugyanaz a képlet, egyszer elkészülő sztringekkel (a vászon az alfát 8 bitre kerekíti – i/255 ugyanazt adja)
const HPAD={},HGLO={};
function hotPad(h){const r=Math.round(120+135*h),g=Math.round(60+50*(1-h)),k=r*256+g;return HPAD[k]||(HPAD[k]='rgb('+r+','+g+',30)')}
function hotGlow(h){const g=Math.round(150-60*h),a=.28*h,ai=a>0?(a<1?Math.round(a*255):255):0,k=g*256+ai;return HGLO[k]||(HGLO[k]='rgba(255,'+g+',40,'+(ai/255)+')')}
W.ARM=ARM;
if(W.on){on('frame',dt=>{try{ARM.upd(dt)}catch(e){}});on('world.front',V=>{try{ARM.draw(V)}catch(e){if(W.DBG)DBG.err='kar: '+(e.message||e)}})}
})(typeof window!=='undefined'?window:globalThis);
