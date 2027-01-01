/* Drill Up – szegecselt, tengeralattjáró-szerű oldalajtó a kabinablakok helyén, és a kiszálló legénység.
   • HATCH.hull: az ablakok helyén szegecselt lemez, rajta ovális, ablak nélküli ajtó zárkerékkel (a BG.crew helyett; a gép pufferébe rajzol,
     ezért a festés, a kosz és a fordulás térbeli képe is érvényes rá). A két szegecselt lemez (az ablakok és az orr régi kijelzője helyén) a
     mach_body.png része, így a szint színét is megkapja; HATCH.sheet('plate' | 'nose') adja a forrásukat.
   • HATCH.world ('world.front'): a felszínen IDLE_S állás után nyílik az ajtó, két ember létrán leszáll, és a gép körül időzik
     (nézik, vakarják a fejüket, dohányoznak, integetnek). Ha a játékos indítana, a gép megvárja őket (v7.30: futva vissza, létrán fel, ajtó be; legfeljebb CALL_MAX_S); a HAZA és a megálló azonnal megy, vészhelyzetben gyors a visszaszállás.
   Csak rajz és hang: a szimulációt és a mentést nem érinti. Képkockánként nincs foglalás. HATCHDATA.ON = false: a v7.27 rajza. */
(function(W){
'use strict';
const D=W.HATCHDATA,TAU=Math.PI*2;if(!D)return;const C=D.C,PX=96,cl=(v,a,b)=>v<a?a:v>b?b:v,ss=u=>{u=cl(u,0,1);return u*u*(3-2*u)};
W.MODS=W.MODS||[];W.MODS.push('hatch');
/* állapotok: 0 bent, 1 kilép, 2 létrán le, 3 kint, 4 vissza a létrához, 5 létrán fel */
const NP=10;/* testtartás: 0–3 karok (felső, alsó × 2), 4–7 lábak, 8 fejbillentés, 9 sisak */
const man=i=>({i,s:0,t:0,a:D.X,b:D.Y+D.RY,k:0,at:0,f:1/* arc: +1 az orr felé */,v:1/* 0 oldalról, 1 háttal, 2 szemből */,v1:1,tw:0,ph:i*1.7,p:new Float64Array(NP),q:new Float64Array(NP),al:1,cig:0,drag:0,sm:0});
const H=W.HATCH={off:0,wr:0/* a go() már burkolva */,idle:0,call:0/* 1: a játékos visszahívta, a gép vár */,pend:''/* a várakozó irányparancs */,seen:-1e9/* az utolsó rajzolt képkocka (performance.now) */,open:0/* 0 csukva … 1 nyitva */,ph:0/* 0 zárva, 1 kint a legénység, 2 visszaszállás */,t:0,back:0,al:1,M:[man(0),man(1)],mx:new Float64Array(6),wx:0,wy:0,P:new Float32Array(D.PUFF*4),pn:0,
 on(){return!!(D.ON&&!H.off)},
 /* állhat-e kint a legénység ebben a képkockában */
 calm(V){if(typeof S==='undefined'||S.st!=='idle'||!(S.depth<=D.DEPTH_M)||S.win||S.sfp||W.WBAY&&WBAY.at/* v8.67: a darun lóg */)return false;const m=V.bm;if(!m||!(Math.abs(m.b)<Math.abs(m.a)*D.TILT))return false;
  if(!W.TBM||!(TBM.L>=D.LIFT)||(W.JTN&&JTN.act))return false;const n=W.NET;if(n&&n.falling)return false;
  return!((W.DMG&&DMG.gone&&DMG.gone())||(W.CUT&&CUT.on)||(W.CIN&&CIN.on)||(W.AF&&AF.st)||(W.HYD&&HYD.on&&HYD.on())||(W.SFP&&SFP.on&&SFP.on())||(W.WIN&&WIN.on&&WIN.on()))},
 now(){try{return W.performance&&performance.now?performance.now():Date.now()}catch(e){return 0}},
 /* kint van-e (vagy éppen kiszáll) a legénység, és látja-e a játékos */
 out(){return H.on()&&H.ph!==0&&!(H.ph===2&&!H.call)/* gyors visszaszállás közben (a gép már megy) nincs várakozás */&&H.now()-H.seen<D.LIVE_S*1e3},
 /* v7.30: irányparancs, amíg kint vannak: true = a parancsot a HATCH kezeli (a gép vár). Az 'idle' és a HAZA ('H') azonnal megy. */
 want(s){if(s==='idle'||s==='H'||!s){H.pend='';return false}if(!H.out()){H.pend='';return false}
  const fresh=!H.pend;H.pend=s;if(!H.call){H.call=1;if(H.ph===1){H.ph=2;H.back=0;for(let i=0;i<2;i++){const m=H.M[i];m.cig=0;if(m.s===3)m.s=4;else if(m.s===2)m.s=5;else if(m.s===1)m.s=0}}}
  if(fresh&&W.HORN)HORN.blow();if(fresh)try{if(typeof toast==='function')toast('{i:home} A legénység visszaszáll…')}catch(e){}return true},
 fire(d){try{if(typeof go==='function')go(d)}catch(e){if(W.DBG)DBG.err='hatch: '+(e.message||e)}},
 reset(){for(let i=0;i<2;i++){const m=H.M[i];m.s=0;m.t=0;m.k=0;m.at=0;m.cig=0;m.drag=0;m.a=D.X;m.b=D.Y+D.RY;m.v=m.v1=1;m.tw=0;m.al=1}H.ph=0;H.t=0;H.back=0;H.al=1;H.idle=0;H.call=0},
 snd(o){try{if(o){if(typeof hiss==='function')hiss(.3)}if(typeof clank==='function')clank(.3)}catch(e){}},
 /* egy lépés; ok: a gép nyugodtan áll a felszínen */
 step(dt,ok){if(!(dt>0))return;if(dt>.1)dt=.1;
  if(H.call&&!ok)H.call=0;/* vészhelyzet (zuhanás, csörlő, a gép mégis elindult): a gyors visszaszállás */
  if(H.ph===0&&H.pend&&H.open<=0){const d=H.pend;H.pend='';H.fire(d)}/* bent vannak, az ajtó csukva: indul a gép */
  if(H.ph===0){H.idle=ok?H.idle+dt:0;if(ok&&H.idle>=D.IDLE_S){H.ph=1;H.t=0;H.snd(1)}}
  if(H.ph===1&&(!ok||H.call)){H.ph=2;H.back=0;for(let i=0;i<2;i++){const m=H.M[i];m.cig=0;if(m.s===3)m.s=4;else if(m.s===2)m.s=5;else if(m.s===1)m.s=0}}
  if(H.ph===1){H.open=Math.min(1,H.open+dt/D.OPEN_S);H.t+=dt}
  if(H.ph===2){H.back+=dt;const lim=H.call?D.CALL_MAX_S:D.BACK_S;if(H.back>lim-D.FADE_S)H.al=cl((lim-H.back)/D.FADE_S,0,1);if((H.M[0].s===0&&H.M[1].s===0)||H.back>=lim)H.reset()}
  if(H.ph===0&&H.open>0){H.open=Math.max(0,H.open-dt/D.SHUT_S);if(H.open===0)H.snd(0)}
  for(let i=0;i<2;i++)H.move(H.M[i],dt)},
 move(m,dt){const g=D.GROUND[m.i],sill=H.sill();m.t+=dt;
  if(H.ph===1&&m.s===0&&H.open>=1&&H.t>=D.OPEN_S+m.i*D.GAP_S){m.s=1;m.t=0;m.a=D.X;m.b=sill;H.view(m,1)}
  if(m.s===1){m.b=sill;if(m.t>=D.STEP_S){m.s=2;m.t=0}}
  else if(m.s===2){m.b+=D.CLIMB*dt;m.ph+=dt*D.CLIMB*5.2;if(m.b>=g){m.b=g;m.s=3;m.t=0;m.k=0;m.at=0}}
  else if(m.s===3){const L=D.ACT[m.i],A=L[m.k],n=A[0];m.at+=dt;let done=false;
   if(n==='walk'){const d=A[2]-m.a,st=D.WALK*dt;m.f=d<0?-1:1;H.view(m,0);if(Math.abs(d)<=st){m.a=A[2];done=true}else m.a+=m.f*st;m.ph+=dt*D.WALK*4.6}
   else{done=m.at>=A[1];if(n==='look'||(n==='scratch'&&m.i===1))H.view(m,1);else if(n==='wave')H.view(m,2);else{H.view(m,0);m.f=m.a>-6?-1:1}}
   m.cig=n==='smoke'?1:0;m.act=n;if(done){m.k++;m.at=0;if(m.k>=L.length)m.k=D.LOOP}}
  else if(m.s===4){const d=D.X-m.a,st=(H.call?D.CALL_RUN:D.RUN)*dt;m.f=d<0?-1:1;H.view(m,0);m.ph+=dt*(H.call?11:16);if(Math.abs(d)<=st){m.a=D.X;m.s=5}else m.a+=m.f*st}
  else if(m.s===5){H.view(m,1);m.b-=(H.call?D.CALL_CLIMB:D.CLIMB_IN)*dt;m.ph+=dt*(H.call?12:22);if(m.b<=sill){m.b=sill;m.s=0}}
  if(m.v!==m.v1){m.tw+=dt/D.TURN_S;if(m.tw>=.5)m.v=m.v1}else if(m.tw>0){m.tw+=dt/D.TURN_S;if(m.tw>=1)m.tw=0}
  if(m.s)H.pose(m,dt)},
 view(m,v){if(m.v1!==v){m.v1=v;if(m.tw<=0||m.tw>=.5)m.tw=1e-3}},
 sill(){const L=W.TBM&&TBM.L>0?TBM.L:0;return D.Y+D.RY*.93-L},
 /* cél-testtartás a teendőből (szög: 0 lefelé, + előre / kifelé, π felfelé) */
 pose(m,dt){const q=m.q,t=m.at,w=m.ph,i=m.i;for(let j=0;j<NP;j++)q[j]=0;q[0]=-.08;q[1]=.1;q[2]=.1;q[3]=.28;q[4]=-.07;q[5]=-.07;q[6]=.07;q[7]=.05;m.drag=0;let k=D.POSE_K;
  if(m.s===2||m.s===5||m.s===1){const c=Math.sin(w);q[0]=2.5+.35*c;q[1]=3.3+.1*c;q[2]=2.5-.35*c;q[3]=3.3-.1*c;q[4]=.34+.3*c;q[5]=-.2;q[6]=.34-.3*c;q[7]=-.2;k=24}
  else if(m.s===4||m.act==='walk'){const c=Math.sin(w),r=m.s===4?1.5:1,s=Math.cos(w);q[4]=-.5*c*r;q[5]=q[4]-(.15+.55*Math.max(0,-s))*r;q[6]=.5*c*r;q[7]=q[6]-(.15+.55*Math.max(0,s))*r;q[0]=.45*c*r;q[1]=q[0]+.35*r;q[2]=-.45*c*r;q[3]=q[2]+.35*r;k=26}
  else if(m.act==='look'){q[0]=.7;q[1]=-.75;q[2]=.7;q[3]=-.75;q[4]=q[5]=q[6]=q[7]=.1;q[8]=.16*Math.sin(t*1.5+i)}
  else if(m.act==='eye'){q[2]=.75;q[3]=-.6;q[0]=.62;q[1]=-.7;q[8]=-.24+.1*Math.sin(t*1.3)}
  else if(m.act==='scratch'){q[2]=2.75;q[3]=4.05+.26*Math.sin(t*15)*(Math.sin(t*2.1)>-.5?1:.1);q[0]=.7;q[1]=-.75;q[8]=m.v===0?-.2:.14;q[9]=1;if(m.v!==0)q[4]=q[5]=q[6]=q[7]=.09;if(t>.35)k=30}
  else if(m.act==='point'){q[2]=2.05+.07*Math.sin(t*6);q[3]=2.05+.07*Math.sin(t*6);q[8]=-.26}
  else if(m.act==='wave'){q[2]=2.5;q[3]=2.95+.5*Math.sin(t*9);q[4]=q[5]=q[6]=q[7]=.1;q[0]=.12;q[1]=.05;q[8]=.07*Math.sin(t*4.5);if(t>.35)k=30}
  else if(m.act==='smoke'){const u=t%D.SMOKE_T/D.SMOKE_T,g=ss(u/.12)*(1-ss((u-.4)/.13));q[2]=.3+.62*g;q[3]=1.15+2.1*g;q[0]=-.2;q[1]=.5;m.drag=u>.14&&u<.38?1:0;q[8]=u>.45&&u<.75?-.22:-.04;
   if(u>.5&&u<.74){m.sm+=dt;if(m.sm>.13){m.sm=0;H.puff(m)}}else m.sm=1}
  if(m.act!=='walk'&&m.s===3)q[8]+=.03*Math.sin(w+H.t*1.9);const e=Math.min(1,dt*k),p=m.p;for(let j=0;j<NP;j++)p[j]+=(q[j]-p[j])*e},
 puff(m){const i=H.pn++%D.PUFF*4,h=D.H[m.i],P=H.P;P[i]=m.a+m.f*.13*h;P[i+1]=m.b-.9*h;P[i+2]=D.PUFF_S;P[i+3]=m.f},
 // ---- rajz ----
 hull(x,o){if(!sprites())return;const p=H.open;if(o&&o.hyd!==undefined&&W.GMACH&&GMACH.on&&W.PBD&&PBD.on()){if(p>0)H.leaf(x,p);return}/* v8.71: a csukott ajtó a festett test része */x.save();x.translate(D.X,D.Y);const w=D.RX+D.RIM+.1,h=D.RY+D.RIM+.1;x.drawImage(sp.rim,-w,-h,2*w,2*h);
  const sw=ss((p-D.WHEEL_T)/(1-D.WHEEL_T)),a=sw*D.SWING,c=Math.cos(a),n=Math.sin(a);
  if(sw>0){x.drawImage(sp.inn,-D.RX,-D.RY,2*D.RX,2*D.RY)}
  const k=Math.abs(c)<.05?(c<0?-.05:.05):c;x.translate(-D.RX,0);/* a szárny éle: a vastagsága a nyílással látszik */if(n>.05){x.save();x.translate(.1*n,0);x.scale(k,1+.05*n);x.drawImage(sp.edge,0,-D.RY,2*D.RX,2*D.RY);x.restore()}
  x.scale(k,1+.05*n);x.drawImage(c<0?sp.back:sp.door,0,-D.RY,2*D.RX,2*D.RY);if(c>0){x.translate(D.RX,0);x.rotate(ss(p/D.WHEEL_T)*TAU*1.25);const r=D.WHEEL_R+.05;x.drawImage(sp.wheel,-r,-r,2*r,2*r)}x.restore()},
 /* a festett ajtó nyitva: sötét nyílás, a szárny a test képéből kivágva fordul ki, előbb a zárkerék forog */
 leaf(x,p){const sw=ss((p-D.WHEEL_T)/(1-D.WHEEL_T)),d=PBD.door(D.X-D.RX,D.Y-D.RY,2*D.RX,2*D.RY,oval0);x.save();x.translate(D.X,D.Y);if(sw>0&&d){const a=sw*D.SWING,c=Math.cos(a),n=Math.sin(a),k=Math.abs(c)<.05?(c<0?-.05:.05):c;x.drawImage(sp.inn,-D.RX,-D.RY,2*D.RX,2*D.RY);x.translate(-D.RX,0);
   if(n>.05){x.save();x.translate(.1*n,0);x.scale(k,1+.05*n);x.drawImage(sp.edge,0,-D.RY,2*D.RX,2*D.RY);x.restore()}x.scale(k,1+.05*n);x.drawImage(c<0?sp.back:d,0,-D.RY,2*D.RX,2*D.RY);if(c>0)x.translate(D.RX,0)}
  if(!(sw>0&&Math.cos(sw*D.SWING)<=0)){x.rotate(ss(p/D.WHEEL_T)*TAU*1.25);PBD.wheel(x)}x.restore()},
 world(V){if(!H.on())return;if(!H.wr)H.wrap();H.seen=H.now();const m=V.bm,mx=H.mx,K=V.K||1;H.step(V.dt,H.calm(V));if(H.ph===0)return;
  if(m){mx[0]=m.a;mx[1]=m.b;mx[2]=m.c;mx[3]=m.d;mx[4]=m.e;mx[5]=m.f;H.wx=V.rx+(m.e-V.cx)/K;H.wy=V.ry+(m.f-V.cy)/K}/* fordulás közben (nincs gépi rendszer) az utolsó hely, a világhoz rögzítve */
  else{mx[4]=V.cx+(H.wx-V.rx)*K;mx[5]=V.cy+(H.wy-V.ry)*K}
  const x=V.x;x.save();x.transform(mx[0],mx[1],mx[2],mx[3],mx[4],mx[5]);x.globalAlpha=H.al;x.lineCap='round';x.lineJoin='round';H.ladder(x);
  const a=H.M[0],b=H.M[1];if(a.s)H.man(x,a,mx[0]<0?-1:1);if(b.s)H.man(x,b,mx[0]<0?-1:1);H.smoke(x,V.dt);x.restore()},
 ladder(x){const u=ss((H.open-.5)/.5);if(!(u>0)||H.ph===0)return;const y0=H.sill()-.02,y1=y0+(D.GROUND[0]-y0)*u,w=D.LADDER/2;for(let k=0;k<2;k++){x.strokeStyle=k?C.hi:C.line;x.lineWidth=k?.05:.12;x.beginPath();for(let y=y0+.14;y<y1;y+=D.RUNG){x.moveTo(D.X-w,y);x.lineTo(D.X+w,y)}x.moveTo(D.X-w,y0);x.lineTo(D.X-w,y1);x.moveTo(D.X+w,y0);x.lineTo(D.X+w,y1);x.stroke()}},
 /* végtag két tagból: váll/csípő (X, Y), szögek, hosszak; pass 0 körvonal, 1 szín */
 limb(x,X,Y,sg,a0,a1,l0,l1,w,c0,c1,k){const x1=X+sg*Math.sin(a0)*l0,y1=Y+Math.cos(a0)*l0,x2=x1+sg*Math.sin(a1)*l1,y2=y1+Math.cos(a1)*l1;H.hx=x2;H.hy=y2;
  if(!k){x.strokeStyle=C.line;x.lineWidth=w+.05;x.beginPath();x.moveTo(X,Y);x.lineTo(x1,y1);x.lineTo(x2,y2);x.stroke();return}
  x.lineWidth=w;x.strokeStyle=c0;x.beginPath();x.moveTo(X,Y);x.lineTo(x1,y1);x.lineTo(x2,y2);x.stroke();x.fillStyle=c1;x.beginPath();x.arc(x2,y2,w*.56,0,TAU);x.fill()},
 hx:0,hy:0,
 /* egy alak; mir: a gép tükrözése (a játékos felé néző alak ettől még a saját jobbjával integet) */
 man(x,m,mir){const p=m.p,i=m.i,h=D.H[i],v=m.v,side=v===0,sq=m.tw>0?.35+.65*Math.abs(1-2*m.tw):1,su=C.suit[i],sd=C.suitD[i],in_=m.s===1?ss(m.t/D.STEP_S):1;x.save();
  if(m.s===1){oval(x);x.clip()}/* a nyíláson belül lép ki */
  x.translate(m.a,m.b+(1-in_)*.12);const g=h*(.88+.12*in_);x.scale((side?m.f:mir)*g*sq,g);const run=m.s===4||(m.s===3&&m.act==='walk'),bob=run?-.014*Math.abs(Math.cos(m.ph)):0,br=.004*Math.sin(H.t*2.4+i),hs=side?.012:.052,sh=side?.012:.105,S0=side?1:-1;
  // láb a talajon: a csípő a hosszabbik lábhoz igazodik
  const l=.235,r0=l*(Math.cos(p[4])+Math.cos(p[5])),r1=l*(Math.cos(p[6])+Math.cos(p[7])),hy=-Math.max(r0,r1)-.022+bob,sy=hy-.315+br,cy=sy-.125;
  for(let k=0;k<2;k++){if(v!==1||m.s===2||m.s===5)H.limb(x,-sh,sy+.03,S0,p[0],p[1],.165,.16,.072,sd,C.glove,k);H.limb(x,-hs,hy,S0,p[4],p[5],l,l,.088,sd,C.boot,k);if(k)boot(x,H.hx,H.hy,side);H.limb(x,hs,hy,1,p[6],p[7],l,l,.088,su,C.boot,k);if(k)boot(x,H.hx,H.hy,side)}
  // törzs, fényvisszaverő mellény
  const w=side?.085:.125;x.fillStyle=C.line;x.beginPath();x.moveTo(-w-.025,sy-.02);x.quadraticCurveTo(0,sy-.055,w+.025,sy-.02);x.lineTo(w*.86+.025,hy+.045);x.lineTo(-w*.86-.025,hy+.045);x.closePath();x.fill();
  x.fillStyle=su;x.beginPath();x.moveTo(-w,sy);x.quadraticCurveTo(0,sy-.03,w,sy);x.lineTo(w*.86,hy+.02);x.lineTo(-w*.86,hy+.02);x.closePath();x.fill();x.fillStyle='rgba(0,0,0,.2)';x.fillRect(-w*.9,sy+.02,w*.5,hy-sy-.01);
  x.fillStyle=C.vest;x.fillRect(-w*.94,sy+.15,w*1.88,.03);x.fillRect(-w*.9,sy+.215,w*1.8,.026);if(side)x.fillRect(-.02,sy,.034,.16);else if(v===1){x.fillRect(-w*.62,sy-.005,.03,.16);x.fillRect(w*.62-.03,sy-.005,.03,.16)}else{x.fillRect(-w*.6,sy-.005,.03,.16);x.fillRect(w*.6-.03,sy-.005,.03,.16);x.fillStyle=sd;x.fillRect(-.006,sy,.012,.3)}
  // fej, sisak
  x.save();x.translate(side?.012:0,cy+.06);x.rotate(p[8]);x.translate(0,-.06);x.fillStyle=C.line;x.beginPath();x.arc(0,0,.094,0,TAU);x.fill();x.fillStyle=C.skin;x.beginPath();x.arc(0,.004,.072,0,TAU);x.fill();
  if(side){x.beginPath();x.moveTo(.062,-.012);x.lineTo(.098,.018);x.lineTo(.06,.03);x.fill();x.fillStyle=C.line;x.fillRect(.038,-.008,.016,.022);if(i){x.fillStyle='#5b3a26';x.fillRect(.035,.03,.045,.016)}else{x.fillStyle='#8a5a3c';x.fillRect(.045,.036,.028,.009)}x.fillStyle='#5b3a26';x.fillRect(-.07,-.01,.04,.045)}
  else if(v===2){x.fillStyle=C.line;x.fillRect(-.036,-.006,.018,.022);x.fillRect(.018,-.006,.018,.022);if(i){x.fillStyle='#5b3a26';x.fillRect(-.036,.026,.072,.017)}else{x.strokeStyle='#7a4630';x.lineWidth=.011;x.beginPath();x.arc(0,.018,.03,.35,Math.PI-.35);x.stroke()}}
  else{x.fillStyle='#5b3a26';x.beginPath();x.arc(0,.004,.072,-.2,Math.PI+.2);x.fill()}
  x.translate(0,-.022-p[9]*.012);x.rotate(p[9]*(side?.34:-.2));x.fillStyle=C.line;x.beginPath();x.arc(0,-.004,.108,Math.PI,0);x.lineTo(side?.158:.128,.012);x.lineTo(side?-.112:-.128,.012);x.closePath();x.fill();x.fillStyle=C.hat[i];x.beginPath();x.arc(0,-.006,.086,Math.PI,0);x.fill();x.fillStyle=C.hatD[i];x.fillRect(side?-.09:-.105,-.012,side?.225:.21,.016);x.fillStyle='rgba(255,255,255,.55)';x.fillRect(-.045,-.075,.05,.018);
  if(v!==1){x.fillStyle=C.line;x.beginPath();x.arc(side?.084:0,-.046,.028,0,TAU);x.fill();x.fillStyle='#fff3b8';x.beginPath();x.arc(side?.088:0,-.046,.018,0,TAU);x.fill()}x.restore();
  // közelebbi kar (vakarásnál, cigarettánál a fej előtt)
  if(v===1&&m.s===3)for(let k=0;k<2;k++)H.limb(x,-sh,sy+.03,-1,p[0],p[1],.165,.16,.072,su,C.glove,k);
  for(let k=0;k<2;k++)H.limb(x,sh,sy+.03,1,p[2],p[3],.165,.16,.072,su,m.act==='scratch'||m.act==='wave'||m.cig?C.skin:C.glove,k);
  if(m.cig&&side){const a=H.hx,b=H.hy;x.strokeStyle=C.line;x.lineWidth=.036;x.beginPath();x.moveTo(a+.01,b-.02);x.lineTo(a+.085,b-.034);x.stroke();x.strokeStyle='#fff';x.lineWidth=.02;x.beginPath();x.moveTo(a+.01,b-.02);x.lineTo(a+.07,b-.031);x.stroke();x.fillStyle=m.drag?'#ffb03a':'#ff5a1a';x.beginPath();x.arc(a+.084,b-.034,m.drag?.024:.016,0,TAU);x.fill()}
  x.restore()},
 smoke(x,dt){const P=H.P,ga=x.globalAlpha;for(let i=0;i<P.length;i+=4){let l=P[i+2];if(!(l>0))continue;l-=dt>0?Math.min(.1,dt):0;P[i+2]=l;const u=1-l/D.PUFF_S;P[i]+=P[i+3]*(1-u)*.011;P[i+1]-=.0085;if(l<=0)continue;x.globalAlpha=ga*.5*(1-u)*Math.min(1,u*8);x.fillStyle='#e9e6e0';x.beginPath();x.arc(P[i],P[i+1],.05+.17*u,0,TAU);x.fill()}x.globalAlpha=ga}
};
const boot=(x,a,b,side)=>{x.fillStyle=C.line;x.beginPath();x.moveTo(a-.05,b-.03);x.lineTo(a+.035,b-.03);x.lineTo(a+(side?.09:.05),b+.024);x.lineTo(a-.05,b+.024);x.closePath();x.fill()};
/* az ajtónyílás a gép rendszerében (a kilépő alak kivágása) */
const oval0=x=>{const n=48;x.beginPath();for(let j=0;j<n;j++){const a=j/n*TAU,c=Math.cos(a),s=Math.sin(a);x.lineTo(D.X+Math.sign(c)*Math.pow(Math.abs(c),2/D.N)*D.RX,D.Y+Math.sign(s)*Math.pow(Math.abs(s),2/D.N)*D.RY)}x.closePath()};
function oval(x){const L=W.TBM&&TBM.L>0?TBM.L:0,n=36;x.beginPath();for(let j=0;j<n;j++){const a=j/n*TAU,c=Math.cos(a),s=Math.sin(a),X=D.X+Math.sign(c)*Math.pow(Math.abs(c),2/D.N)*D.RX,Y=D.Y-L+Math.sign(s)*Math.pow(Math.abs(s),2/D.N)*D.RY;if(j)x.lineTo(X,Y);else x.moveTo(X,Y)}x.closePath()}
/* ---- előre megrajzolt lapok (egyszer) ---- */
let sp=null;
const rnd=(()=>{let s=11;return()=>{s=(s*16807)%2147483647;return s/2147483647}})();
const mk=(w,h,f)=>{const c=document.createElement('canvas');c.width=Math.ceil(w*PX);c.height=Math.ceil(h*PX);const x=c.getContext('2d');if(!x||!x.setTransform)return null;x.setTransform(PX,0,0,PX,0,0);x.lineJoin='round';f(x,w,h);return c};
const ov=(x,cx,cy,rx,ry)=>{x.beginPath();for(let j=0;j<=64;j++){const a=j/64*TAU,c=Math.cos(a),s=Math.sin(a),X=cx+Math.sign(c)*Math.pow(Math.abs(c),2/D.N)*rx,Y=cy+Math.sign(s)*Math.pow(Math.abs(s),2/D.N)*ry;if(j)x.lineTo(X,Y);else x.moveTo(X,Y)}x.closePath()};
const rivet=(x,a,b,r)=>{x.fillStyle=C.line;x.beginPath();x.arc(a,b,r*1.4,0,TAU);x.fill();x.fillStyle=C.rivD;x.beginPath();x.arc(a,b,r,0,TAU);x.fill();x.fillStyle=C.riv;x.beginPath();x.arc(a-r*.15,b-r*.2,r*.72,0,TAU);x.fill();x.fillStyle='#fff2c8';x.beginPath();x.arc(a-r*.3,b-r*.4,r*.25,0,TAU);x.fill()};
const ring=(x,cx,cy,rx,ry,n,r)=>{for(let j=0;j<n;j++){const a=(j+.5)/n*TAU,c=Math.cos(a),s=Math.sin(a);rivet(x,cx+Math.sign(c)*Math.pow(Math.abs(c),2/D.N)*rx,cy+Math.sign(s)*Math.pow(Math.abs(s),2/D.N)*ry,r)}};
const steel=(x,y0,y1)=>{const g=x.createLinearGradient(0,y0,0,y1);g.addColorStop(0,C.st0);g.addColorStop(.3,C.st1);g.addColorStop(1,C.st2);return g};
const worn=(x,w,h,n)=>{for(let i=0;i<n;i++){x.fillStyle=rnd()<.6?'rgba(0,0,0,.14)':'rgba(255,255,255,.1)';x.fillRect(rnd()*w,rnd()*h,.02+rnd()*.12,.012)}};
/* szegecselt lemez, seam: függőleges illesztések helye */
const plate=(x,w,h,seam)=>{const g=steel(x,-h*.2,h*1.25);x.fillStyle=g;x.fillRect(0,0,w,h);worn(x,w,h,w*h*60);x.strokeStyle=C.line;x.lineWidth=.05;x.strokeRect(.025,.025,w-.05,h-.05);x.fillStyle='rgba(255,255,255,.22)';x.fillRect(.05,.05,w-.1,.025);
 for(const s of seam){x.fillStyle=C.line;x.fillRect(s-.02,.05,.04,h-.1);x.fillStyle='rgba(255,255,255,.16)';x.fillRect(s+.02,.05,.018,h-.1);for(let y=.15;y<h-.08;y+=.2){rivet(x,s-.09,y,.024);rivet(x,s+.1,y,.024)}}
 for(let a=.12;a<w-.05;a+=.2){rivet(x,a,.12,.024);rivet(x,a,h-.12,.024)}for(let y=.32;y<h-.2;y+=.2){rivet(x,.1,y,.024);rivet(x,w-.1,y,.024)}};
function sprites(){if(sp)return true;if(typeof document==='undefined'||!document.createElement)return false;const q=D.PLATE,n=D.NOSE,w=2*D.RX,h=2*D.RY,e=D.RIM,E=e+.1;
 const o={plate:mk(q[2],q[3],(x,a,b)=>plate(x,a,b,[2.45])),nose:mk(n[2],n[3],(x,a,b)=>plate(x,a,b,[])),
  rim:mk(w+2*E,h+2*E,(x,a,b)=>{const cx=a/2,cy=b/2;ov(x,cx,cy,D.RX+e+.03,D.RY+e+.03);x.fillStyle=C.line;x.fill();ov(x,cx,cy,D.RX+e,D.RY+e);x.fillStyle=steel(x,0,b);x.fill();ov(x,cx-.012,cy-.016,D.RX+e*.82,D.RY+e*.82);x.strokeStyle='rgba(255,255,255,.3)';x.lineWidth=.022;x.stroke();ring(x,cx,cy,D.RX+e*.52,D.RY+e*.52,26,.03);ov(x,cx,cy,D.RX+.02,D.RY+.02);x.fillStyle=C.line;x.fill();
   for(let s=-1;s<=1;s+=2){const y=cy+s*D.RY*.5;x.fillStyle=C.line;x.fillRect(cx-D.RX-e-.05,y-.13,.3,.26);x.fillStyle=C.st1;x.fillRect(cx-D.RX-e-.02,y-.1,.24,.2);x.fillStyle=C.hi;x.fillRect(cx-D.RX-e-.02,y-.1,.24,.04);rivet(x,cx-D.RX-e+.05,y+.01,.028)}}),
  inn:mk(w,h,(x,a,b)=>{ov(x,a/2,b/2,D.RX,D.RY);x.clip();const g=x.createRadialGradient(a*.5,b*.26,.05,a*.5,b*.4,b*.62);g.addColorStop(0,'#d99a4c');g.addColorStop(.3,C.in0);g.addColorStop(1,C.in1);x.fillStyle=g;x.fillRect(0,0,a,b);x.fillStyle='rgba(0,0,0,.45)';x.fillRect(0,0,.16,b);x.fillStyle='#1a130d';x.fillRect(a*.66,b*.3,.2,b*.5);x.fillStyle='#8a5a2c';x.fillRect(a*.7,b*.36,.06,.06);x.fillStyle='#2a2018';x.fillRect(0,b*.86,a,b*.14);x.fillStyle='#ffe0a0';x.beginPath();x.arc(a*.5,b*.17,.06,0,TAU);x.fill()}),
  edge:mk(w,h,(x,a,b)=>{ov(x,a/2,b/2,D.RX,D.RY);x.fillStyle=C.line;x.fill()}),
  door:mk(w,h,(x,a,b)=>{const cx=a/2,cy=b/2;ov(x,cx,cy,D.RX,D.RY);x.fillStyle=C.line;x.fill();ov(x,cx,cy,D.RX-.03,D.RY-.03);x.fillStyle=steel(x,-b*.1,b*1.1);x.fill();x.save();x.clip();worn(x,a,b,90);x.restore();
   ov(x,cx,cy,D.RX-.16,D.RY-.18);x.fillStyle=C.line;x.fill();const g=x.createRadialGradient(cx-.14,cy-.3,.05,cx,cy,D.RY);g.addColorStop(0,'#a9b0b8');g.addColorStop(.4,'#6b727a');g.addColorStop(1,'#33383f');ov(x,cx,cy,D.RX-.18,D.RY-.2);x.fillStyle=g;x.fill();ring(x,cx,cy,D.RX-.095,D.RY-.105,20,.03);
   for(let s=-1;s<=1;s+=2){x.fillStyle=C.line;x.fillRect(cx-.3,cy+s*.34-.045,.6,.09);x.fillStyle=C.st0;x.fillRect(cx-.27,cy+s*.34-.02,.54,.04)}}),
  back:mk(w,h,(x,a,b)=>{const cx=a/2,cy=b/2;ov(x,cx,cy,D.RX,D.RY);x.fillStyle=C.line;x.fill();ov(x,cx,cy,D.RX-.03,D.RY-.03);x.fillStyle='#4a3f36';x.fill();ov(x,cx,cy,D.RX-.12,D.RY-.12);x.strokeStyle='#191512';x.lineWidth=.05;x.stroke();for(let s=-1;s<=1;s+=2){x.fillStyle='#1d1814';x.fillRect(cx-.36,cy+s*.35-.05,.72,.1)}}),
  wheel:mk(2*D.WHEEL_R+.1,2*D.WHEEL_R+.1,(x,a)=>{const c=a/2,r=D.WHEEL_R;for(let k=0;k<2;k++){x.strokeStyle=k?C.wheel:C.line;x.lineWidth=k?.055:.11;x.beginPath();x.arc(c,c,r-.02,0,TAU);for(let j=0;j<4;j++){const g=j/4*TAU+.4;x.moveTo(c,c);x.lineTo(c+Math.cos(g)*(r-.02),c+Math.sin(g)*(r-.02))}x.stroke()}x.strokeStyle=C.wheelL;x.lineWidth=.018;x.beginPath();x.arc(c-.006,c-.008,r-.02,Math.PI*.95,Math.PI*1.7);x.stroke();rivet(x,c,c,.045)})};
 for(const k in o)if(!o[k])return false;sp=o;return true}
H.spr=sprites;H.sheet=k=>sprites()?sp[k]:null;
/* bekötés: a legénység rajza helyett az ajtó; a palack az ajtó mellé kerül */
if(D.ON){if(W.BG&&BG.crew){const old=BG.crew;BG.crew=function(x,o){if(H.on())H.hull(x,o);else if(!(o&&o.hyd!==undefined&&W.GMACH&&GMACH.on&&W.PBD&&PBD.on()))old(x,o)}}
 if(W.O2&&O2.A0!==undefined){O2.A0=D.O2[0];O2.A1=D.O2[1];O2.B=D.O2[2];O2.R=D.O2[3]}}
/* v7.30: amíg kint a legénység, az indítás csak visszahívja őket; a gép utánuk magától indul (HAZA és megálló azonnal) */
/* a go() az index.html fő szkriptjében születik, e fájl után: a burkolás az első rajzolt képkockánál történik (egyszer) */
H.wrap=()=>{if(H.wr||typeof W.go!=='function')return;const g0=W.go;W.go=function(s){if(H.want(s))return;return g0.apply(this,arguments)};H.wr=1};
if(W.on)on('world.front',V=>{try{H.world(V)}catch(e){H.reset();H.off=1;if(W.DBG)DBG.err='hatch: '+(e.message||e)}});
})(typeof window!=='undefined'?window:globalThis);
