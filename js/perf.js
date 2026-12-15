/* Drill Up – teljesítmény-figyelő: kapcsolható FPS-kijelző, és értesítés, ha a minőségváltó (Gov) lassúság miatt visszavett az effektekből.
   A visszavételt a meglévő Gov végzi (mérés alapján, automatikusan); ez a modul csak láthatóvá teszi és számolja (S.ss.pd). */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('perf');
const PF={ema:16.7,t:0,q:null,r:0,lastWarn:0,
 fps(){return PF.ema>0?Math.round(1000/PF.ema):0},
 frame(dt){const ms=dt*1000;if(ms>0&&ms<400)PF.ema+=(ms-PF.ema)*.1;
  const q=W.Gov?Gov.q:2,r=W.Gov?(Gov.rs|0)+(Gov.lr|0):0;/* v6.13: Auto módban a felbontás-lépcső (Gov.rs) és a 30 fps-tartalék (Gov.lr) is visszavétel */
  if(PF.q!==null&&(q<PF.q||r>PF.r)){const o=W.ST?ST.ss():null;if(o)o.pd=(o.pd||0)+1;const n=Date.now();
   if(n-PF.lastWarn>6e4&&typeof S!=='undefined'&&S.set&&S.set.fps!==0){PF.lastWarn=n;const en=!!(W.I18N&&I18N.lang==='en');try{toast(q<PF.q?'⚙ Lassúságot észleltem – automatikusan csökkentettem az effekteket (minőség: '+['alap','közepes','teljes'][q]+').':en?'⚙ Slow frames detected – resolution lowered automatically (Settings: force native resolution).':'⚙ Lassúságot észleltem – automatikusan csökkentettem a felbontást (Beállítások: natív felbontás kényszerítése).')}catch(e){}}}
  PF.q=q;PF.r=r;PF.t+=dt;if(PF.t<.5)return;PF.t=0;PF.show()},
 show(){const d=W.document;if(!d||!d.getElementById||!d.createElement||!d.body)return;
  const on=typeof S!=='undefined'&&S.set&&S.set.fpsb===1;let e=d.getElementById('fpsB');
  if(!on){if(e)e.style.display='none';return}
  if(!e){e=d.createElement('div');e.id='fpsB';d.body.appendChild(e)}
  e.style.display='block';const q=W.Gov?Gov.q:2;e.textContent=PF.fps()+' fps · Q'+q+(W.Gov&&Gov.mode==='a'?' (auto)':'')+(W.Gov&&Gov.dpr?' · '+(+Gov.dpr(W.devicePixelRatio||1).toFixed(2))+'×':'')}};
W.PF=PF;
if(W.on)on('frame',dt=>{try{PF.frame(Math.min(dt,.5))}catch(e){DBG.err='perf: '+(e.message||e)}});
})(typeof window!=='undefined'?window:globalThis);
