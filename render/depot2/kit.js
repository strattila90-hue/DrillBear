/* render/depot2/kit.js – a Depó 2.0 rajzeszközei (D2K): képek betöltése, előre sütött fény, füst, kövek, részecsketár, apró segédek.
   A rajzoló vászon mindig a D2K.x; méterben rajzolunk (a jelenet állítja a nagyítást). Képkockánként nincs foglalás. */
(function(W){
'use strict';
const D=W.DEPOT2,SH=W.DEPOT3&&W.DEPOT3.SHEET;if(!D||!SH)return;
const OR={},LEND_PX=2e4,LEND_MS=500,tnow=()=>W.performance&&W.performance.now?W.performance.now():Date.now();
const FL=['#ff6a14','#ffae34','#ffe79a'],I={},WT={},TAU=Math.PI*2,PN=260,P=new Float32Array(PN*7),HS=new Float32Array(1024);for(let i=0;i<1024;i++)HS[i]=((Math.sin(i*127.1)*43758.5)%1+1)%1;
let pi=0;const cl=(v,a,b)=>v>a?(v<b?v:b):a,sm=u=>{u=cl(u,0,1);return u*u*(3-2*u)};
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const spot=f=>{const c=mk(128,128),g=c.getContext('2d'),q=g.createRadialGradient(64,64,0,64,64,64);for(const s of f)q.addColorStop(s[0],s[1]);g.fillStyle=q;g.fillRect(0,0,128,128);return c};
const strip=(h,s)=>{const c=mk(4,h),g=c.getContext('2d'),q=g.createLinearGradient(0,0,0,h);s.forEach((v,i)=>q.addColorStop(i/(s.length-1),v));g.fillStyle=q;g.fillRect(0,0,4,h);return c};
const K={I,x:null,T:0/* a jelenet órája, s */,L:-99,R:99/* a látható rész széle, m */,ready:false,left:-1,err:'',CH:[],calm:false,TAU,cl,sm,mk,strip,P,
 hs(i){return HS[(i|0)&1023]},
 // egy kép; k: a neve, u: a helye. A K.left a még hiányzó alapképek száma
 get(k,u,x){const L=D.IMG;let n=0;const i=new W.Image(),end=ok=>{if(ok){I[k]=i;if(K.on1)K.lend1(k)}else K.err='kép: '+k;if(!x)--K.left};i.onload=()=>{if(i.decode)i.decode().then(()=>end(true),()=>end(true));else end(true)};/* v8.23: a kicsomagolás a háttérben, nem az első rajznál */i.onerror=()=>{if(++n<L.TRY)setTimeout(()=>{i.src=u},L.TRY_MS*n);else end(false)};i.src=u},
 // egy fokozat lapja (t0..t4: siló, w0..w4: szalag, gyűrű, garat, emelő) csak akkor töltődik be, amikor kell
 want(k){if(WT[k]||typeof W.Image!=='function')return;WT[k]=1;K.get(k,D.IMG.DIR+k+'.webp',1)},
 // egy rész a lapról: k a lap, n a rész neve (data/depot3.js SHEET)
 lap(k,n,a,b,w,h){const i=I[k],q=SH[n];if(i)K.x.drawImage(i,q[0],q[1],q[2],q[3],a,b,w,h)},
 // a képek betöltése a Depó első megnyitásakor; hiányzó kép nem akasztja meg a jelenetet
 load(){if(K.left>=0||typeof W.Image!=='function')return K.ready;const L=D.IMG;K.left=L.N.length+4;const go=K.get;for(const n of L.N)go(n,L.DIR+n+'.webp');go('life',L.DIR+'life.webp');for(const n in L.GFX)go(n,L.GFX[n]);return false},
 /* egyszer: a közös lap kis képei külön vászonra, fényfoltok, kövek négy színben, a siló töltete, olvadt acél. v8.23: lépésekben, mert egyben a felszínen
    álló gépnél egyetlen hosszú képkocka volt; prep(): ami még hátravan, azonnal */
 prep(ms){const t=tnow();while(K.part())if(ms>0&&tnow()-t>=ms)return false;return true},
 /* v8.47: a nagyobb képek kicsomagolva (ImageBitmap), a háttérszálon: enélkül az első rajz egyetlen képkockában bontaná ki mindet. lend(): kölcsön, hot(): kész-e
    (LEND_MS után nélkülük is), back(): vissza a tömörített képre, a memória felszabadul */
 lt:0,pn:0,on1:false,ln:0,lend(){if(K.on1)return;K.on1=true;K.lt=Date.now();K.ln++;for(const k in I)K.lend1(k)},
 lend1(k){const i=I[k],n=K.ln;if(!W.IMGB||!IMGB.ok()||!i||OR[k]||i.getContext||!i.src||!(i.width*i.height>=LEND_PX))return;K.pn++;const end=()=>{if(n===K.ln)K.pn--};IMGB.get(i).then(b=>{if(n!==K.ln||I[k]!==i){b.close();end();return}OR[k]=i;I[k]=b;end()},end)},
 hot(){return!(K.pn>0)||Date.now()-K.lt>LEND_MS||Date.now()<K.lt},
 back(){if(!K.on1)return;K.on1=false;K.ln++;K.pn=0;for(const k in OR){const b=I[k];I[k]=OR[k];delete OR[k];if(b&&b.close)b.close()}},
 // egy lépés; hamis, ha már kész. A közös lapból lépésenként SHEET_N kép
 part(){const E=W.DYDATA.SHEET;if(I.life){let n=0;for(const k in E){if(I[k]&&I[k].sh)continue;if(n++>=SHEET_N)return true;const q=E[k],c=mk(q[2],q[3]);c.getContext('2d').drawImage(I.life,q[0],q[1],q[2],q[3],0,0,q[2],q[3]);c.sh=1;I[k]=c}I.life=null;return true}
  if(st>=PREP.length)return false;PREP[st++]();return true},
 im(k,a,b,w,h){const i=I[k];if(i)K.x.drawImage(i,a,b,w,h)},
 // a data/depotyard.js PIC képei a talppontjuk (a, b) szerint; m: tükrözve
 pic(k,a,b,m){const i=I[k],q=W.DYDATA.PIC[k];if(!i||a+4.4<K.L||a-4.4>K.R)return;const x=K.x;if(m){x.save();x.translate(a,b);x.scale(-1,1);x.drawImage(i,q[0],q[1],q[2],q[3]);x.restore()}else x.drawImage(i,a+q[0],b+q[1],q[2],q[3])},
 // ugyanez a vászon már beállított helyére
 pic2(k){const i=I[k],q=W.DYDATA.PIC[k];if(i)K.x.drawImage(i,q[0],q[1],q[2],q[3])},
 pic2At(k,a,b){const i=I[k],q=W.DYDATA.PIC[k];if(i)K.x.drawImage(i,a+q[0],b+q[1],q[2],q[3])},
 // látszik-e az a hely körüli r méter
 on(a,r){return a+r>K.L&&a-r<K.R},
 coke(a,b,r){if(K.CK)K.x.drawImage(K.CK,a-r*1.5,b-r*1.5,r*3,r*3)},
 // láng: három egymásba rajzolt nyelv; a közepe, b alja, w szélesség, h magasság, p fázis
 flame(a,b,w,h,p){const x=K.x;for(let i=0;i<3;i++){const c=w*(1-i*.24),q=p*2.1+i*2;x.fillStyle=FL[i];x.beginPath();x.moveTo(a-c/2,b);for(let j=0;j<=10;j++)x.lineTo(a-c/2+j*c/10,b-h*(1-i*.24)*Math.sin(j/10*Math.PI)*(.72+(K.calm?.06:.28)*Math.sin(q*3+j*1.7)));x.fill()}},
 rect(a,b,w,h,c){K.x.fillStyle=c;K.x.fillRect(a,b,w,h)},
 line(a,b,c,e,l,q){const x=K.x;x.strokeStyle=q;x.lineWidth=l;x.beginPath();x.moveTo(a,b);x.lineTo(c,e);x.stroke()},
 glow(a,b,r,k,c){const x=K.x;if(!(k>.01)||a+r<K.L||a-r>K.R)return;x.globalCompositeOperation='lighter';x.globalAlpha=k<1?k:1;x.drawImage(c||K.GL,a-r,b-r,2*r,2*r);x.globalAlpha=1;x.globalCompositeOperation='source-over'},
 shade(a,b,w,h,k){const x=K.x;x.globalAlpha=k;x.drawImage(K.SH,a,b,w,h);x.globalAlpha=1},
 ck(i,a,b,r){const c=K.CH[((i%8)+8)%8];if(c)K.x.drawImage(c,a-r*1.5,b-r*1.5,r*3,r*3)},
 // ---- részecskék: előre foglalt tár; k = 1 szikra (ballisztikus), 0 füst, 2 homokszínű bányapor (v8.45) ----
 emit(a,b,vx,vy,l,s,k){if(k&&K.calm)return;const o=pi*7;P[o]=a;P[o+1]=b;P[o+2]=vx;P[o+3]=vy;P[o+4]=P[o+5]=l;P[o+6]=s+k*10;pi=(pi+1)%PN},
 parts(dt,k){const x=K.x;for(let i=0;i<PN;i++){const o=i*7;if(P[o+4]<=0)continue;const v=P[o+6],s=v>=10&&v<20;if((s?1:0)!==k)continue;P[o+4]-=dt;const u=cl(P[o+4]/P[o+5],0,1);if(s)P[o+3]+=9.81*dt;else{P[o+2]*=1-.5*dt;P[o+3]*=1-.35*dt}P[o]+=P[o+2]*dt;P[o+1]+=P[o+3]*dt;
  if(s){x.globalAlpha=u;K.line(P[o],P[o+1],P[o]-P[o+2]*.035,P[o+1]-P[o+3]*.035,.055,u>.6?'#fff3c0':'#ffa030')}else{const r=(v<20?v:v-20)*(1.9-u*1.1);x.globalAlpha=v<20?u*.8:4*u*(1-u)*.7;x.drawImage(v<20?K.SM:K.DU,P[o]-r,P[o+1]-r,2*r,2*r)}}x.globalAlpha=1}
};
// a Depó közös képei lépésenként
const SHEET_N=6,PREP=[
 ()=>{K.GL=spot([[0,'rgba(255,190,90,1)'],[.25,'rgba(255,120,30,.5)'],[1,'rgba(255,70,0,0)']]);K.SM=spot([[0,'rgba(225,215,205,.55)'],[.5,'rgba(190,180,172,.26)'],[1,'rgba(170,160,150,0)']]);K.DU=spot([[0,'rgba(196,160,112,.5)'],[.5,'rgba(176,140,96,.24)'],[1,'rgba(160,126,86,0)']]);K.SH=spot([[0,'rgba(0,0,0,.8)'],[.6,'rgba(0,0,0,.35)'],[1,'rgba(0,0,0,0)']]);},
 ()=>{K.BL=spot([[0,'rgba(235,248,255,1)'],[.14,'rgba(150,205,255,.75)'],[1,'rgba(40,90,255,0)']]);K.RD=spot([[0,'rgba(255,120,90,1)'],[.2,'rgba(255,50,28,.6)'],[1,'rgba(255,20,10,0)']]);K.GR=spot([[0,'rgba(190,255,205,1)'],[.2,'rgba(60,255,110,.6)'],[1,'rgba(20,220,80,0)']]);},
 ()=>{{const c=K.BEAM=mk(128,64),g=c.getContext('2d');for(let i=0;i<128;i++){const r=3+i*.22,q=g.createLinearGradient(0,32-r,0,32+r),a=(.62*(1-i/128)**1.4).toFixed(3);q.addColorStop(0,'rgba(255,226,160,0)');q.addColorStop(.5,'rgba(255,232,176,'+a+')');q.addColorStop(1,'rgba(255,226,160,0)');g.fillStyle=q;g.fillRect(i,32-r,1,2*r)}}},
 ()=>{K.CK=mk(48,48);{const g=K.CK.getContext('2d');if(I.rock2)g.drawImage(I.rock2,2,7,44,34);g.globalCompositeOperation='source-atop';g.fillStyle='rgba(14,14,18,.86)';g.fillRect(0,0,48,48)}},
 ()=>{K.STEEL=strip(128,['#fff2b4','#ffb238','#f0620f','#a82c08','#8a2206']);K.FIRE=strip(64,['#7a1c04','#ff7a18','#ffd36a']);K.DARK=strip(64,['#0d0a08','#1d140d']);},
 ()=>{const C=['#c08f5c','#e0a058','#a08a78','#f0bc70'];K.CH.length=0;for(let i=0;i<8;i++){const c=mk(48,48),g=c.getContext('2d'),put=()=>{if(I.rock2){g.save();g.translate(24,24);g.rotate(i*.9);g.drawImage(I.rock2,-22,-17,44,34);g.restore()}};put();g.globalCompositeOperation='multiply';g.fillStyle=C[i%4];g.fillRect(0,0,48,48);g.globalCompositeOperation='destination-in';put();K.CH.push(c)}},
 ()=>{{const c=mk(180,760),g=c.getContext('2d'),x=K.x;g.fillStyle='#2a1d12';g.fillRect(0,0,180,760);K.x=g;for(let i=0;i<900;i++)K.ck(i*5+(i%3),K.hs(i)*180,K.hs(i*7+300)*760,7+K.hs(i+7)*6);K.x=x;const q=g.createLinearGradient(0,0,180,0);q.addColorStop(0,'rgba(0,0,0,.6)');q.addColorStop(.33,'rgba(0,0,0,0)');q.addColorStop(.66,'rgba(0,0,0,0)');q.addColorStop(1,'rgba(0,0,0,.6)');g.fillStyle=q;g.fillRect(0,0,180,760);K.ORE=c}}];let st=0;
W.D2K=K;
// a betöltés után képkockánként egy lépés; ha a Depó közben megnyílik, a jelenet a maradékot egyszerre kéri (prep)
if(W.on)W.on('frame',()=>{if(K.left!==0||K.ready)return;try{if(!K.part())K.ready=true}catch(e){K.err=e.message||String(e);K.ready=true}});
})(typeof window!=='undefined'?window:globalThis);
