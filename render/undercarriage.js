/* render/undercarriage.js – v8.02: a behúzható futómű rajza (UCR): akna toló ajtóval, teleszkópos oszlopok ollós karral, oldalkeret, lengőkarok,
   rugóstagok, láncfeszítő, sárvédő. Számok: data/undercarriage.js, mozgás: core/physics/undercarriage.js. Csak olvas; az alkatrészek képe egyszer
   sül kis vásznakra, képkockánként csak képmásolás van, foglalás nélkül. Behúzott futóműnél (fúrás) csak az ajtók kerete rajzolódik.
   Használja: a sütött gép (render/machbake.js), a Pixi-másolós út (js/gfxmach.js) és a tartalék C2D gép (index.html mach). */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('undercarriage');
const D=W.UCDATA,C=W.UCG,TAU=Math.PI*2,P=.06;if(!D||!C)return;
const K={ln:'#0c0d10',dk:'#17191d',st:'#4b5058',stL:'#8d949d',stD:'#2a2d33',cop:'#a8623a',copL:'#e2a276',copD:'#5c311c',br:'#d8b060',cr:'#e9edf1',crD:'#7c858e'};
const O=new Float64Array(9),SP={ok:false,bay:[],door:[],beam:[],rail:[],fen:[],brk:null};
const mk=(w,h,f)=>{const c=document.createElement('canvas');c.width=Math.ceil((w+2*P)*D.PPM);c.height=Math.ceil((h+2*P)*D.PPM);const x=c.getContext('2d');if(!x||!x.setTransform)return null;x.setTransform(D.PPM,0,0,D.PPM,P*D.PPM,P*D.PPM);x.lineJoin='round';x.lineCap='round';f(x,w,h);c.mw=w;c.mh=h;return c};
const box=(x,a,b,w,h,r,f,lw)=>{x.beginPath();if(x.roundRect)x.roundRect(a,b,w,h,r);else x.rect(a,b,w,h);x.fillStyle=f;x.fill();if(lw!==0){x.strokeStyle=K.ln;x.lineWidth=lw||.04;x.stroke()}};
const gv=(x,h,q)=>{const g=x.createLinearGradient(0,0,0,h);for(let i=0;i<q.length;i++)g.addColorStop(i/(q.length-1),q[i]);return g};
const gh=(x,w,q)=>{const g=x.createLinearGradient(0,0,w,0);for(let i=0;i<q.length;i++)g.addColorStop(i/(q.length-1),q[i]);return g};
const dot=(x,a,b,r,f)=>{x.fillStyle=f;x.beginPath();x.arc(a,b,r,0,TAU);x.fill()};
const pin=(x,a,b,r)=>{dot(x,a,b,r+.03,K.ln);dot(x,a,b,r,K.stL);dot(x,a,b,r*.5,K.br)};
const rv=(x,a,b)=>{dot(x,a,b,.032,K.ln);dot(x,a-.006,b-.008,.019,K.br)};
function bake(){if(SP.ok||typeof document==='undefined')return SP.ok;const H=D.BELLY-D.BAY_Y;
 for(let u=0;u<D.U.length;u++){const q=D.U[u],bw=q.bay[1]-q.bay[0];
  // az akna belseje: sötét fülke bordákkal, vezetősínnel, tömlővel
  SP.bay[u]=mk(bw,H,(x,w,h)=>{x.fillStyle=gv(x,h,['#050608','#0d0f12','#17191d']);x.fillRect(0,0,w,h);for(let a=.32;a<w-.1;a+=.62){x.fillStyle='#1f2227';x.fillRect(a,0,.1,h);x.fillStyle='#2c3037';x.fillRect(a,0,.025,h)}
   x.fillStyle='#2f333a';x.fillRect(0,.1,w,.05);x.strokeStyle='#3b2317';x.lineWidth=.06;x.beginPath();x.moveTo(.1,.3);for(let a=.1;a<w-.5;a+=.62)x.quadraticCurveTo(a+.31,.4,a+.62,.3);x.stroke();const g=x.createLinearGradient(0,0,0,.24);g.addColorStop(0,'rgba(0,0,0,.85)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,w,.24)});
  // a toló ajtó: bordás páncéllemez két fogantyúval; az alsó éle réz kopóléc
  SP.door[u]=mk(bw,H,(x,w,h)=>{box(x,0,0,w,h,.03,gv(x,h,['#33373e','#4d525a','#3c4047','#26292e']),.035);const n=Math.max(2,Math.round(w/1.2)),s=w/n;for(let i=0;i<n;i++){box(x,i*s+.09,.09,s-.18,h-.28,.05,gv(x,h,['#3f444c','#575d66','#343840']),.022);x.fillStyle='rgba(255,255,255,.16)';x.fillRect(i*s+.12,.105,s-.24,.018);rv(x,i*s+.15,.15);rv(x,(i+1)*s-.15,.15);rv(x,i*s+.15,h-.25);rv(x,(i+1)*s-.15,h-.25)}
   x.fillStyle=gv(x,h,[K.copL,K.copL,K.cop,K.copD]);x.fillRect(.02,h-.12,w-.04,.09);x.fillStyle=K.copL;x.fillRect(.02,h-.12,w-.04,.018);for(let i=n>3?1:0;i<n;i+=2)box(x,(i+.5)*s-.13,h-.33,.26,.05,.02,K.stL,.02)});
  // az oldalkeret (a tengelyhez képest): gerenda, rugótornyok, karcsapok, feszítő, felső támgörgő; origó: xr, a tengely
  const x0=q.xr,L=q.xf-q.xr;SP.beam[u]=mk(L+.3,1,(x,w)=>{x.translate(.15,.6);const y0=D.BEAM[0],y1=D.BEAM[1];
   box(x,.1,y0,L-.55,y1-y0,.05,gv(x,0,['#5a6069','#5a6069']),.045);x.fillStyle=K.stL;x.fillRect(.14,y0+.02,L-.63,.025);x.fillStyle=K.stD;x.fillRect(.14,y1-.05,L-.63,.035);
   for(const a of q.w){const e=a-x0;box(x,e+D.ARM[0]-.09,y0+.05,.18,D.ARM[1]-y0+.05,.05,K.st,.03);box(x,e+D.SPR_T[0]-.1,y0-.03,.2,.13,.04,K.st,.03)}
   for(const a of q.leg)box(x,a-x0-.2,y0-.06,.4,y1-y0+.12,.05,gv(x,0,[K.st,K.st]),.04);
   // láncfeszítő: henger a kereten, villa a vezetőkerék tengelyén
   box(x,L-.95,-.085,.42,.17,.04,gv(x,.1,[K.copL,K.cop]),.03);box(x,L-.55,-.05,.32,.1,.02,K.cr,.025);box(x,L-.3,-.1,.3,.2,.06,K.st,.035);
   // felső támgörgő a láncszalag alatt
   const m=L*.5;box(x,m-.05,-.4,.1,.15,.02,K.st,.025);dot(x,m,-.4,.115,K.ln);dot(x,m,-.4,.09,K.stL);dot(x,m,-.4,.04,K.br)});SP.beam[u].ox=.15;SP.beam[u].oy=.6;
  /* v8.41: külső oldalkeret a kerekek előtt: csapágyházak a hajtó- és a vezetőkerék tengelyén, köztük a tartó, amelyen a karok és a rugók ülnek */
  SP.rail[u]=mk(L+.5,1,(x,w)=>{x.translate(.25,.6);x.beginPath();x.moveTo(-.02,.15);x.lineTo(-.16,.02);x.lineTo(-.1,-.14);x.lineTo(.22,-.3);x.lineTo(L-.22,-.3);x.lineTo(L+.1,-.14);x.lineTo(L+.16,.02);x.lineTo(L+.02,.15);x.lineTo(L-.16,.08);x.lineTo(L-.34,-.12);x.lineTo(.34,-.12);x.lineTo(.16,.08);x.closePath();
   const g=x.createLinearGradient(0,-.3,0,.15);g.addColorStop(0,'#59606a');g.addColorStop(.5,'#3c4149');g.addColorStop(1,'#25282d');x.fillStyle=g;x.fill();x.strokeStyle=K.ln;x.lineWidth=.04;x.stroke();x.fillStyle='rgba(255,255,255,.22)';x.fillRect(.24,-.285,L-.48,.02);
   for(let a=.42;a<L-.35;a+=.33)rv(x,a,-.17);for(const a of q.w){const e=a-x0;box(x,e+D.ARM[0]-.09,-.24,.18,.2,.05,K.st,.03);box(x,e+D.SPR_T[0]-.1,-.33,.2,.12,.04,K.st,.03)}
   for(const e of[0,L]){dot(x,e,0,.16,K.ln);dot(x,e,0,.13,K.stD);dot(x,e,0,.095,K.cop);dot(x,e,0,.05,K.br);for(let i=0;i<6;i++)dot(x,e+.112*Math.cos(i*1.047),.112*Math.sin(i*1.047),.014,K.br)}
   // láncfeszítő: a henger a keretben, a dugattyú a vezetőkerék csapágyházát tolja
   box(x,L-.86,-.06,.34,.12,.03,gv(x,.06,[K.copL,K.cop]),.025);box(x,L-.53,-.035,.36,.07,.02,K.cr,.02)});SP.rail[u].ox=.25;SP.rail[u].oy=.6;
  // sárvédő a felső láncszakasz fölött, az elsőn a lámpakonzollal
  const a0=q.xr-.5,a1=u?D.LAMP.LOW[0]-.2:q.xf+.42;SP.fen[u]=mk(a1-a0,.4,(x,w)=>{x.beginPath();x.moveTo(0,.32);x.lineTo(.3,.05);x.lineTo(w-(u?.02:.3),.05);x.lineTo(w,u?.05:.32);x.lineTo(w,u?.17:.36);if(!u){x.lineTo(w-.33,.16)}x.lineTo(.33,.16);x.lineTo(.02,.38);x.closePath();x.fillStyle=gv(x,.38,['#6b727c','#434851','#2a2d33']);x.fill();x.strokeStyle=K.ln;x.lineWidth=.04;x.stroke();x.fillStyle='rgba(255,255,255,.28)';x.fillRect(.34,.065,w-.7,.02);for(let a=.5;a<w-.4;a+=.5)rv(x,a,.115)});SP.fen[u].x0=a0}
 // oszlop: réz köpeny, acél első fokozat, króm második (vízszintes árnyalás, magasságban nyújtható)
 const W3=D.LEG_W,cy=(w,q)=>mk(w,.5,(x,ww,h)=>{x.fillStyle=K.ln;x.fillRect(-.035,-P,ww+.07,h+2*P);x.fillStyle=gh(x,ww,q);x.fillRect(0,-P,ww,h+2*P)});
 SP.st=[cy(W3[0],[K.copD,K.copL,K.cop,K.copD]),cy(W3[1],['#30343a','#a6adb6','#5b616a','#25282d']),cy(W3[2],['#7c858e','#ffffff','#c7ced5','#5c646c'])];
 SP.col=mk(.46,.12,(x,w,h)=>box(x,0,0,w,h,.03,gv(x,h,['#f0cf86',K.br,'#7d5a22']),.03));
 SP.foot=mk(.5,.3,(x,w,h)=>{box(x,.02,.1,w-.04,h-.1,.05,gv(x,h,[K.stL,K.st,K.stD]),.04);pin(x,w/2,.13,.085)});
 SP.link=mk(D.SCI+.2,.2,(x,w,h)=>{box(x,0,.02,w,h-.04,.08,gv(x,h,[K.stL,K.st,K.stD]),.035);x.fillStyle=K.ln;x.globalAlpha=.55;x.beginPath();if(x.roundRect)x.roundRect(.24,.07,w-.48,.06,.03);else x.rect(.24,.07,w-.48,.06);x.fill();x.globalAlpha=1;pin(x,.1,h/2,.05);pin(x,w-.1,h/2,.05)});
 SP.arm=mk(.7,.22,(x,w,h)=>{x.beginPath();x.moveTo(.1,.02);x.lineTo(w-.1,.05);x.arc(w-.1,h/2,.06,-1.57,1.57);x.lineTo(.1,h-.02);x.arc(.1,h/2,.09,1.57,-1.57);x.closePath();x.fillStyle=gv(x,h,['#aab1ba','#666d77','#33373e']);x.fill();x.strokeStyle=K.ln;x.lineWidth=.035;x.stroke();pin(x,.1,h/2,.055);pin(x,w-.1,h/2,.055)});
 // rugóstag: lengéscsillapító rúd és menetek; hossz mentén (x) nyújtva
 SP.spr=mk(.5,.24,(x,w,h)=>{box(x,0,h/2-.035,w,.07,.02,K.cr,.025);box(x,0,h/2-.055,w*.42,.11,.02,K.st,.025);x.lineWidth=.062;x.strokeStyle=K.ln;const N=6,z=()=>{x.beginPath();for(let i=0;i<N;i++){const a=.04+i*(w-.1)/N;x.moveTo(a,h-.02);x.lineTo(a+.05,.02)}x.stroke()};z();x.lineWidth=.036;x.strokeStyle='#e09a3c';z();x.lineWidth=.012;x.strokeStyle='#ffdf9a';z();for(const a of[0,w])box(x,a-.02,.03,.04,h-.06,.01,K.stL,.02)});
 // az alsó fényszóró konzolja a keret orrán
 SP.brk=mk(.62,.3,(x,w,h)=>{x.beginPath();x.moveTo(0,h);x.lineTo(.12,h);x.lineTo(w-.06,.14);x.lineTo(w,.14);x.lineTo(w,.02);x.lineTo(w-.16,.02);x.closePath();x.fillStyle=gv(x,h,[K.stL,K.st,K.stD]);x.fill();x.strokeStyle=K.ln;x.lineWidth=.035;x.stroke();rv(x,w-.08,.08)});
 SP.ok=!!(SP.st[0]&&SP.spr&&SP.bay[0]);return SP.ok}
/* kép a helyén: (a, b) a rajz bal felső sarka méterben, w/h a rajzolt méret */
function put(x,s,a,b,w,h){const k=w/s.mw,q=h/s.mh;x.drawImage(s,a-P*k,b-P*q,w+2*P*k,h+2*P*q)}
/* kép két csap között: in a csapok behúzása a kép két végétől */
function span(x,s,ax,ay,bx,by,inn){const dx=bx-ax,dy=by-ay,l=Math.sqrt(dx*dx+dy*dy);if(!(l>1e-4))return;const c=dx/l,q=dy/l,k=l/(s.mw-2*inn),w=s.mw*k;x.save();x.transform(c,q,-q,c,ax,ay);put(x,s,-inn*k,-s.mh/2,w,s.mh);x.restore()}
const UCR={dep:0,out:false/* a hátsó lánctalp a talajon maradt */,d0:1/* a hátsó akna ajtaja felállás után */,s0:1/* v8.72: az alsó tolólap és pajzs csak a bezárt hátsó ajtó után feszül ki */,shoe(){return W.JTN&&JTN.baking?1:UCR.s0},st:{full:0,shut:0},SP,
 ok:bake,
 /* x a gép méteres rendszerében áll; L a test emelése, belt(x, rise): a láncszalag és a kerekek rajza (a gép rendszerében, rise méterrel feljebb);
    m a gép mátrixa a térbeli részhez (render/ucdepth.js), nélküle a futómű sík */
 draw(x,L,dep,belt,m){if(!bake())return false;const dr=C.door(L,dep),ax=C.axle(L,dep),H=D.BELLY-D.BAY_Y,B=W.SUSPB,al=B?B.alpha():0,px=al?B.piv():0,py=al?B.pivY():0,sm=x.imageSmoothingEnabled;L=C.L(L);x.save();x.imageSmoothingEnabled=true;
  if(al){x.translate(px,py);x.rotate(al);x.translate(-px,-py)}x.translate(0,-L);
  /* v8.67: önálló felálláskor a hátsó lánctalp a testen kívül van (out): az aknája nyitva, üres; utána az ajtaja magától zár (d0) */const out=UCR.out,dr0=out?0/* az ajtót a render/erector.js rajzolja a lánctalp elé */:W.HYD&&!(W.JTN&&JTN.baking)?Math.min(dr,UCR.d0):dr,op=1-Math.min(dr,dr0),u0=out?1:0;
  for(let u=0;u<D.U.length;u++){const b=D.U[u].bay,w=b[1]-b[0],du=u?dr:dr0;if(1-du>D.OPEN_A)put(x,SP.bay[u],b[0],D.BAY_Y,w,H);if(du>D.OPEN_A)UCR.door(x,u,b[0],w,H,du);UCR.rim(x,b[0],w,H)}
  if(op<=D.OPEN_A){x.restore();x.imageSmoothingEnabled=sm;UCR.st.shut++;return true}UCR.st.full++;
  x.beginPath();for(let u=u0;u<D.U.length;u++){const b=D.U[u].bay;x.rect(b[0]+.02,D.BAY_Y,b[1]-b[0]-.04,H-(u?dr:dr0)*H)}if(dr===0)x.rect(-16,D.BELLY-.01,20,9);x.clip();
  const Z3=W.UCD&&m&&UCD.on()&&UCD.prep()?D.D3:null,rise=C.rise(dep),cy=D.CY-rise,one=out?1:-1;
  C.leg(O,L,dep);const y0=O[0],y1=O[1],y2=O[2];
  if(Z3){/* v8.41: hátulról előre: belső lánctalp, túlsó oszlopok, kereszttartók, közelebbi oszlopok */UCR.gnd(x,L,al,px,py,1);UCD.far(x,m,cy,one);UCR.gnd(x,L,al,px,py,-1);C.off(O,Z3.LEG[1]);const fx=O[0],fy=O[1];
   for(let u=u0;u<D.U.length;u++){UCD.girder(x,u,ax,Z3.LEG[1]);UCR.legs(x,D.U[u].leg,fx,y0+fy,y1+fy,y2+fy,.62,false)}
   for(let u=u0;u<D.U.length;u++)for(let i=0;i<D.U[u].leg.length;i++)UCD.bridge(x,D.U[u].leg[i],ax);
   C.off(O,Z3.LEG[0]);const nx=O[0],ny=O[1];for(let u=u0;u<D.U.length;u++){UCR.legs(x,D.U[u].leg,nx,y0+ny,y1+ny,y2+ny,1,true);UCD.girder(x,u,ax,Z3.LEG[0])}}
  else for(let u=u0;u<D.U.length;u++)UCR.legs(x,D.U[u].leg,0,y0,y1,y2,1,true);
  // innen a talajon álló rész: a test bólintása és emelése nélkül
  UCR.gnd(x,L,al,px,py,1);UCR.track(x,cy,rise,belt,Z3,one,B);
  x.restore();x.imageSmoothingEnabled=sm;return true},
 // a közelebbi lánctalp: belseje, láncszalag, oldalkeret, karok, rugók; one: csak ez az egy (-1: mindkettő)
 track(x,cy,rise,belt,Z3,one,B){for(let u=0;u<D.U.length;u++){if(one>=0&&one!==u)continue;if(Z3)UCD.near(x,u,cy);else{const s=SP.beam[u];put(x,s,D.U[u].xr-s.ox,cy-s.oy,s.mw,s.mh)}}
  if(belt){if(W.MBK)MBK.uo=one;try{belt(x,rise)}finally{if(W.MBK)MBK.uo=-1}}
  let k=0;for(let u=0;u<D.U.length;u++){const q=D.U[u];if(one>=0&&one!==u){k+=q.w.length;continue}if(Z3){const s=SP.rail[u];put(x,s,q.xr-s.ox,cy-s.oy,s.mw,s.mh)}for(let i=0;i<q.w.length;i++,k++){let z=B?B.z(k):0;if(!Number.isFinite(z))z=0;C.strut(O,u,i,z);span(x,SP.arm,O[0],cy+O[1],O[2],cy+O[3],.1);span(x,SP.spr,O[4],cy+O[5],O[6],cy+O[7],0)}if(!Z3){const f=SP.fen[u];put(x,f,f.x0,cy-.83,f.mw,f.mh)}else if(u)put(x,SP.brk,D.LAMP.LOW[0]-.62,cy+D.LAMP.LOW[1]-.05,SP.brk.mw,SP.brk.mh)}},
 /* v8.67: a talajon maradó hátsó lánctalp, a két vázát összekötő tartókkal (render/erector.js); m: a saját mátrixa (a gép métereiből képpontba); mid: ami a két láncsor között látszik (a hengerek). Hamis, ha a láncszalag nem rajzolható */
 bogie(x,m,mid){if(!bake()||!W.MBK||!W.GMACH||!GMACH.uc)return false;const Z3=W.UCD&&UCD.on()&&UCD.prep()?D.D3:null,ax=D.CY;MBK.um=m;x.save();x.setTransform(m.a,m.b,m.c,m.d,m.e,m.f);x.imageSmoothingEnabled=true;
  if(Z3){UCD.far(x,m,D.CY,0);UCD.girder(x,0,ax,Z3.LEG[1]);for(let i=0;i<D.U[0].leg.length;i++)UCD.bridge(x,D.U[0].leg[i],ax)}
  if(mid){x.restore();x.save();mid(x);x.setTransform(m.a,m.b,m.c,m.d,m.e,m.f);x.imageSmoothingEnabled=true}if(Z3)UCD.girder(x,0,ax,Z3.LEG[0]);
  UCR.track(x,D.CY,0,MBK.belt,Z3,0,null);x.restore();return true},
 // átlépés a test és a talaj rendszere között (k 1: a talajéra, -1: vissza)
 gnd(x,L,al,px,py,k){if(k>0)x.translate(0,L);if(al){x.translate(px,py);x.rotate(-k*al);x.translate(-px,-py)}if(k<0)x.translate(0,-L)},
 /* egy lánctalp teleszkópos oszlopai (g a helyük) dx eltolással; y0, y1, y2 a köpeny, az első fokozat és a talp alja; d a fényük; sci: ollós karral */
 legs(x,g,dx,y0,y1,y2,d,sci){const W3=D.LEG_W,gw=W.GLW?GLW.A[3]:0,T=D.BAY_Y-.1;if(sci&&y2-y0>.05){C.knee(O,y0,y2);const kx=O[0],ky=O[1];span(x,SP.link,g[0]+dx,y0,g[0]+dx+kx,ky,.1);span(x,SP.link,g[0]+dx,y2,g[0]+dx+kx,ky,.1)}
  for(let i=0;i<g.length;i++){const a=g[i]+dx;if(y2>y1+.01){put(x,SP.st[2],a-W3[2]/2,y1-.05,W3[2],y2-y1+.05);put(x,SP.col,a-.17,y1-.05,.34,.09)}if(y1>y0+.01)put(x,SP.st[1],a-W3[1]/2,y0-.05,W3[1],y1-y0);if(y0>T){put(x,SP.st[0],a-W3[0]/2,T,W3[0],y0-T);put(x,SP.col,a-.23,y0-.06,.46,.12)}
   put(x,SP.foot,a-.25,y2-.13,.5,.3);if(d<1){x.globalAlpha=1-d;x.fillStyle='#0b0e14';x.fillRect(a-W3[0]/2,T,W3[0],y2-T);x.globalAlpha=1}
   if(gw>0){x.save();x.globalCompositeOperation='lighter';x.globalAlpha*=gw;x.fillStyle=GLW.css(3);x.fillRect(a-W3[1]/2,y0,W3[1],y2-y0);x.restore()}}},
 // az ajtó: zárva a nyílást fedi, nyitáskor felfelé, a fal mögé csúszik (a képe alsó része marad kint)
 door(x,u,a,w,H,dr){const s=SP.door[u],kp=D.PPM,sy=(P+(1-dr)*H)*kp;x.drawImage(s,P*kp,sy,w*kp,dr*H*kp,a,D.BAY_Y,w,dr*H)},
 // a nyílás kerete: sötét él, fölötte szegecselt szemöldök
 rim(x,a,w,H){x.lineWidth=.045;x.strokeStyle=K.ln;x.strokeRect(a,D.BAY_Y,w,H);x.fillStyle=K.stD;x.fillRect(a-.05,D.BAY_Y-.1,w+.1,.09);x.fillStyle=K.stL;x.fillRect(a-.05,D.BAY_Y-.1,w+.1,.018);x.fillStyle=K.st;x.fillRect(a-.055,D.BAY_Y-.02,.05,H+.02);x.fillRect(a+w+.005,D.BAY_Y-.02,.05,H+.02)}
};
W.UCR=UCR;
if(W.on)W.on('frame',dt=>{const q=!!W.HYD&&HYD.bog()>0;UCR.d0=q?W.ERC.door(1-HYD.bog()):Math.min(1,UCR.d0+(dt>0?dt:0)/D.DOOR_T);UCR.s0=q||UCR.d0<1?Math.max(0,UCR.s0-(dt>0?dt:0)/D.SHOE_T[1]):Math.min(1,UCR.s0+(dt>0?dt:0)/D.SHOE_T[0])});
})(typeof window!=='undefined'?window:globalThis);
