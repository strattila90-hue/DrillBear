/* Drill Up – élethű utófeldolgozás (vignetta, filmszemcse, por a fényben) + cinematic mód (kezelőszervek nélküli, filmes kamera, felirat-beszámolók).
   Az élethű effektek a minőségváltót (Gov.q) követik: q0 = nincs, q1 = vignetta, q2 = + szemcse és por. A beállítás: S.set.rl (0 = ki). */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('cine');
const cl=(v,a,b)=>Math.min(b,Math.max(a,v)),R=(a,b)=>a+Math.random()*(b-a);
const MOTC=[],motc=a=>{const i=a>0?(a<1?Math.round(a*255):255):0;return MOTC[i]||(MOTC[i]='rgba(255,226,170,'+(i/255)+')')};
const CIN={on:false,k:0,cap:null,capT:0,hint:0,vg:null,vgW:0,vgH:0,vgS:0,gr:null,mote:[],bt:0,t0:0,
 q(){return W.Gov?Gov.q:2},
 rl(){return typeof S!=='undefined'&&S.set&&S.set.rl===0?0:1},
 enter(){if(CIN.on)return;CIN.on=true;CIN.t0=Date.now();CIN.hint=1;if(document.body&&document.body.classList)document.body.classList.add('cin');try{STO.close();SRF.close()}catch(e){}
  try{if(document.documentElement&&document.documentElement.requestFullscreen&&!document.fullscreenElement)document.documentElement.requestFullscreen().catch(()=>{})}catch(e){}},
 exit(){if(!CIN.on)return;CIN.on=false;CIN.lec=false;CIN.cap=null;if(document.body&&document.body.classList)document.body.classList.remove('cin');if(W.ZM){ZM.t=1;ZM.ox=ZM.oy=0;ZM.fc=0;ZM.dx=ZM.dy=0}
  try{if(document.fullscreenElement&&document.exitFullscreen&&!(W.FS&&FS.want()))document.exitFullscreen().catch(()=>{})}catch(e){}},
 dur(e){return e.dur||Math.min(22,9+e.s.length*.045)},
 caption(e){CIN.cap=e;CIN.capT=0;if(W.STO&&e.id)STO.cur=e},
 btn(){if(typeof document==='undefined'||!document.getElementById)return;const st=document.getElementById('stage');if(!st||document.getElementById('cinBtn'))return;
  const b=document.createElement('button');b.id='cinBtn';b.className='du-btn du-btn--secondary du-btn--round';b.setAttribute('aria-label','Cinematic mód');b.textContent='{i:film}';b.onpointerdown=e=>{e.preventDefault();e.stopPropagation();CIN.enter()};st.appendChild(b)},
 step(dt){CIN.bt+=dt;if(CIN.bt>.6){CIN.bt=0;CIN.btn()}
  CIN.k+=((CIN.on?1:0)-CIN.k)*Math.min(1,dt*2.5);
  if(CIN.on){const t=(Date.now()-CIN.t0)/1000;if(CIN.lec&&W.ZM&&CIN.cap&&CIN.cap.f){const f=CIN.cap.f,k=Math.min(1,dt*1.6);ZM.fc=0;ZM.t=f[2];ZM.ox+=((f[0])-(ZM.ox||0))*k;ZM.oy+=((f[1])-(ZM.oy||0))*k}
   else if(W.ZM){const rm=W.NAT&&NAT.reduced&&NAT.reduced();ZM.fc=1;ZM.t=rm?1.8:1.75+.2*Math.sin(t/13)+.05*Math.sin(t/4.3);ZM.ox=0;ZM.oy=0;ZM.dx=rm?0:Math.sin(t/7.7)*14;ZM.dy=rm?0:Math.cos(t/9.3)*7}/* a kamera a vezetőfülkére közelít, lassú, kézikamerás lebegéssel */
   if(CIN.cap){CIN.capT+=dt;if(CIN.capT>CIN.dur(CIN.cap)){CIN.cap=null;if(W.STO&&STO.cur&&STO.cur.id)STO.cur=null}}
   if(CIN.hint>0)CIN.hint=Math.max(0,CIN.hint-dt/5)}},
 vgC(w,h,s,k){k=k||.5;if(CIN.vg&&CIN.vgW===w&&CIN.vgH===h&&CIN.vgS===s&&CIN.vgK===k)return CIN.vg;const c=CIN.vg||(CIN.vg=document.createElement('canvas'));CIN.vgK=k;c.width=Math.max(2,Math.round(w*k));c.height=Math.max(2,Math.round(h*k));const g=c.getContext('2d'),r=g.createRadialGradient(c.width/2,c.height/2,Math.min(c.width,c.height)*.28,c.width/2,c.height/2,Math.hypot(c.width,c.height)*.55);r.addColorStop(0,'rgba(0,0,0,0)');r.addColorStop(1,`rgba(0,0,0,${s})`);g.fillStyle=r;g.fillRect(0,0,c.width,c.height);CIN.vgW=w;CIN.vgH=h;CIN.vgS=s;return c},
 grain(){if(CIN.gr)return CIN.gr;const c=document.createElement('canvas');c.width=c.height=96;const g=c.getContext('2d',{willReadFrequently:true})/* v7.23 F2: az RZ.ov visszaolvassa */,d=g.createImageData(96,96);for(let i=0;i<d.data.length;i+=4){const v=Math.random()*255|0;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}g.putImageData(d,0,0);return CIN.gr=c},
 post(x,w,h,ts,dt,day,ry){const q=CIN.q(),k=CIN.k,cin=CIN.on;
  if(CIN.rl()&&q>=1||cin){
   // v5.89: teljes minőségen a vignetta a vászon eszköz-felbontásán tárolódik, így 1:1 másolás (a fél felbontásúnak 4×-es, simított nagyítása ~3× drágább volt)
   let vk=.5;if(q>=2){try{const m=x.getTransform();vk=Math.min(3,Math.round(Math.hypot(m.a,m.b)*4)/4||1)}catch(e){}}
   x.save();x.globalAlpha=1;x.drawImage(CIN.vgC(w,h,cin?.62:.42,vk),0,0,w,h);x.restore();
   if(q>=2||cin){ // por a fényben
    const dark=cl((1-day)*.9+(ry>2?.7:0),0,1);
    if(dark>.05){if(CIN.mote.length<(q>=2?34:16)){CIN.mote.push({x:R(0,w),y:R(0,h),vx:R(-6,6),vy:R(-4,3),r:R(.6,1.7),p:R(0,6.3)})}
     /* v7.05: zero-GC – index-ciklus (nincs iterátor); a szín a 8 bites alfa szerinti, egyszer elkészülő táblából (MOTC; a vászon úgyis 8 bitre kerekít) */x.save();x.globalCompositeOperation='lighter';for(let mi=0;mi<CIN.mote.length;mi++){const m=CIN.mote[mi];m.x+=(m.vx+Math.sin(ts/1300+m.p)*4)*dt;m.y+=(m.vy+Math.cos(ts/1700+m.p)*3)*dt;if(m.x<-4)m.x=w+4;else if(m.x>w+4)m.x=-4;if(m.y<-4)m.y=h+4;else if(m.y>h+4)m.y=-4;
      const a=.16*dark*(.5+.5*Math.sin(ts/900+m.p));x.fillStyle=motc(a);x.beginPath();x.arc(m.x,m.y,m.r,0,7);x.fill()}x.restore()}}
   if(q>=2||cin&&q>=1){const g=CIN.grain(),ox=R(0,96)|0,oy=R(0,96)|0;x.save();x.globalAlpha=cin?.07:.045;
    // v5.89: overlay helyett előre kevert (áttetsző fehér/fekete) szemcse, egyetlen mintás kitöltéssel – ~40 drága overlay-rajz helyett
    const go=W.RZ&&RZ.ov?RZ.ov(g,'grainO'):null;if(go){const gp=RZ.dp(x,go,'grain');x.translate(-ox,-oy);x.fillStyle=gp;x.fillRect(0,0,w+96,h+96)}
    else{x.globalCompositeOperation='overlay';for(let yy=-oy;yy<h;yy+=96)for(let xx=-ox;xx<w;xx+=96)x.drawImage(g,xx,yy)}x.restore()}}
  if(cin||k>.02){ // filmes sávok
   const bh=(w<h?h*.075:Math.max(h*.07,(h-w/2.39)/2))*k;x.fillStyle='#000';x.fillRect(0,0,w,bh);x.fillRect(0,h-bh,w,bh);
   if(CIN.cap&&cin){const e=CIN.cap,t=CIN.capT,dur=CIN.dur(e),a=cl(Math.min(t/1.2,(dur-t)/1.2),0,1);
    x.save();x.globalAlpha=a;x.textAlign='left';const px=Math.max(14,w*.06),mw=w-px*2;x.font='12px "Zilla Slab",Georgia,serif';const words=e.s.split(' '),lines=[];let line='';
    for(const wd of words){const t2=line?line+' '+wd:wd;if(x.measureText(t2).width>mw&&line){lines.push(line);line=wd}else line=t2}if(line)lines.push(line);
    const bot=h-bh-16,y0=bot-(lines.length-1)*16;x.fillStyle='rgba(0,0,0,.35)';x.fillRect(0,y0-52,w,bot-y0+66);
    x.fillStyle='#d9b36a';x.font='bold 10px "Zilla Slab",Georgia,serif';x.fillText((e.k?e.k+' ':'{i:scroll} ')+(e.sub||(e.y+' · '+STO.fd(e.d))),px,y0-34);
    x.fillStyle='#fff';x.font='bold 17px "Zilla Slab",Georgia,serif';x.fillText(e.t,px,y0-12);x.fillStyle='rgba(255,255,255,.9)';x.font='12px "Zilla Slab",Georgia,serif';lines.forEach((l,k)=>x.fillText(l,px,y0+k*16));x.restore()}
   if(CIN.hint>0&&cin){x.save();x.globalAlpha=Math.min(1,CIN.hint*2)*.8;x.fillStyle='#fff';x.font='11px "Zilla Slab",Georgia,serif';x.textAlign='center';x.fillText('Koppints a kilépéshez',w/2,bh+18);x.restore()}}}
};
W.CIN=CIN;
if(W.on)on('frame',dt=>{try{CIN.step(Math.min(dt,.1))}catch(e){DBG.err='cine: '+(e.message||e)}});
if(typeof document!=='undefined'){let dn=null;
 document.addEventListener('pointerdown',e=>{dn=CIN.on?{x:e.clientX,y:e.clientY,t:Date.now()}:null},true);
 document.addEventListener('pointerup',e=>{if(!dn||!CIN.on)return;const d=dn;dn=null;if(Math.hypot(e.clientX-d.x,e.clientY-d.y)>12||Date.now()-d.t>700)return;e.stopPropagation();CIN.exit()},true);
 document.addEventListener('keydown',e=>{if(e.key==='Escape')CIN.exit()})}
})(typeof window!=='undefined'?window:globalThis);
