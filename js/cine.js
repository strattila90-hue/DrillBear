/* Drill Up – cinematic mód (kezelőszervek nélküli, filmes kamera, felirat-beszámolók, filmes sávok).
   v7.25.2: az élethű utófeldolgozás (vignetta, filmszemcse, por a fényben) és a kapcsolója (S.set.rl) megszűnt – tulajdonos 6. döntése;
   a régi mentésben maradt S.set.rl mezőt a játék figyelmen kívül hagyja. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('cine');
const cl=(v,a,b)=>Math.min(b,Math.max(a,v));
const CIN={on:false,k:0,cap:null,capT:0,hint:0,bt:0,t0:0,
 q(){return W.Gov?Gov.q:2},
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
 post(x,w,h,ts,dt,day,ry){const k=CIN.k,cin=CIN.on;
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
