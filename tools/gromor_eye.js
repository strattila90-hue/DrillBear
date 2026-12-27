/* Gro'Mor szeme a játékbeli találkozáshoz (v7.86): a zárófilm rajzából (render/film/act_fin.js wake) öt fokozat a nyitottól a csukottig, egymás alatt.
   Használat: python3 -m http.server 8000 &  NODE_PATH=$(npm root -g) node tools/gromor_eye.js  ->  assets/scene/gmeye.webp */
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
(async()=>{const b=await chromium.launch(),p=await b.newPage();await p.addInitScript(()=>{localStorage.setItem('du_intro','1');localStorage.setItem('du_ep','0')});await p.goto('http://localhost:8000/');await p.waitForTimeout(1200);
 const u=await p.evaluate(async()=>{const W=720,H=360,N=5,G=FSTG,X=PIX;await G.load();const o=document.createElement('canvas');o.width=W;o.height=H*N;const q=o.getContext('2d'),c=document.createElement('canvas');
  // a gép, a por és a géphez tartozó fényfolt nem kell a képre
  G.sp=()=>{};X.pt=()=>{};const rad=X.rad;X.rad=(x,y,rx,ry,a)=>{if(rx>X.w*.5)rad(x,y,rx,ry,a)};G.res=H;
  // a szemhéj állása (0 nyitva … 1 csukva) → a jelenet ideje; F.ss inverze felezéssel
  const at=v=>{if(v<=0)return 2.6;if(v>=1)return 5.2;let a=2.7,b=4.25;for(let i=0;i<30;i++){const m=(a+b)/2;if(FTL.ss(m,2.7,4.25)<v)a=m;else b=m}return a};
  // a film sötétjében a szemhéj fekete; itt meleg, sötétbarna pikkelysorok kerülnek rá, a rés felől a parázs fényében
  const CY=191,A=306,sh=X=>Math.pow(Math.max(0,1-X*X),1.12);
  const lid=v=>{const l=document.createElement('canvas');l.width=W;l.height=H;const z=l.getContext('2d'),op=1-v;z.fillStyle='rgb(15,7,5)';z.fillRect(0,0,W,H);for(const sd of[-1,1]){const B=(sd<0?104:94)*op,R=11,far=Math.ceil((172-B)/R);
    for(let r=far;r>=0;r--){const y0=B+r*R,n=27,k=Math.exp(-r/7),y=X=>CY+sd*(y0*sh(X)+(r+1)*1.1);for(let j=-n;j<=n;j++){const X=(j+(r&1)*.5)/n;if(Math.abs(X)>.985)continue;const w=A/n*.5,x=W/2+X*A,yy=y(X),f=k*(.35+.65*sh(X)),hh=R*1.12*(.12+.88*sh(X)),g=z.createLinearGradient(0,yy,0,yy+sd*hh);
     g.addColorStop(0,`rgb(${40+126*f|0},${20+66*f|0},${12+20*f|0})`);g.addColorStop(.5,`rgb(${26+62*f|0},${13+30*f|0},${9+9*f|0})`);g.addColorStop(1,'rgb(17,8,6)');z.fillStyle=g;z.beginPath();z.moveTo(x-w,y(X-w/A));z.bezierCurveTo(x-w*.9,yy+sd*hh*1.3,x+w*.9,yy+sd*hh*1.3,x+w,y(X+w/A));z.closePath();z.fill()}}}
   if(v>.98){z.lineCap='round';for(const[lw,c]of[[7,'rgba(8,3,2,.9)'],[1.6,'rgba(255,158,58,.75)']]){z.lineWidth=lw;z.strokeStyle=c;z.beginPath();z.moveTo(W/2-A*.94,CY);z.quadraticCurveTo(W/2,CY+5,W/2+A*.94,CY);z.stroke()}}
   else{z.globalCompositeOperation='destination-out';z.beginPath();for(let i=0;i<=80;i++){const X=i/40-1;z.lineTo(W/2+X*A,CY-104*op*sh(X))}for(let i=80;i>=0;i--){const X=i/40-1;z.lineTo(W/2+X*A,CY+94*op*sh(X))}z.fill()}return l};
  for(let i=0;i<N;i++){G.begin(c,0,W,H);FSC.wake(at(i/(N-1)),5);q.drawImage(X.cv,0,0,X.cv.width,X.cv.height,0,i*H,W,H);if(i){q.globalCompositeOperation='lighten';q.drawImage(lid(i/(N-1)),0,i*H);q.globalCompositeOperation='source-over'}}
  const I=q.getImageData(0,0,W,H*N),d=I.data;for(let y=0,k=0;y<H*N;y++)for(let x=0;x<W;x++,k+=4){const r=Math.hypot((x-W/2)/(W/2),((y%H)-H*.53)/(H*.47)),a=Math.min(1,Math.max(0,(1-r)/.34));d[k+3]=255*a*a*(3-2*a)}q.putImageData(I,0,0);return o.toDataURL('image/webp',.62)});
 const f=path.join(__dirname,'../assets/scene/gmeye.webp'),B=Buffer.from(u.split(',')[1],'base64');fs.writeFileSync(f,B);console.log(B.length);await b.close()})();
