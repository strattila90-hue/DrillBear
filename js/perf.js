/* Drill Up – teljesítmény-figyelő: kapcsolható FPS-kijelző, és értesítés, ha a minőségváltó (Gov) lassúság miatt visszavett az effektekből.
   A visszavételt a meglévő Gov végzi (mérés alapján, automatikusan); ez a modul csak láthatóvá teszi és számolja (S.ss.pd). */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('perf');
// a DBG az index.html-ben globális const (nem window-tulajdonság), ezért typeof-fal érjük el
const dbg=()=>typeof DBG!=='undefined'?DBG:W.DBG;
const PF={ema:16.7,t:0,q:null,r:0,lastWarn:0,
 fps(){return PF.ema>0?Math.round(1000/PF.ema):0},
 // a valós képkockaidő a nyers DBG.raw-ból (index.html draw); a 'frame' esemény dt-je 50 ms-ra vágott, abból a kijelző 20 fps-en telítődne
 frame(dt){const D=dbg(),ms=D&&D.raw>0?D.raw:dt*1000;if(ms>0&&ms<1000)PF.ema+=(ms-PF.ema)*.1;
  const q=W.Gov?Gov.q:2,r=W.Gov?(Gov.rs|0)+(Gov.lr|0):0;/* v6.13: Auto módban a felbontás-lépcső (Gov.rs) és a 30 fps-tartalék (Gov.lr) is visszavétel */
  if(PF.q!==null&&(q<PF.q||r>PF.r)){const o=W.ST?ST.ss():null;if(o)o.pd=(o.pd||0)+1;const n=Date.now();
   if(n-PF.lastWarn>6e4&&typeof S!=='undefined'&&S.set&&S.set.fps!==0){PF.lastWarn=n;const en=!!(W.I18N&&I18N.lang==='en');try{toast(q<PF.q?'{i:gear} Lassúságot észleltem – automatikusan csökkentettem az effekteket (minőség: '+['alap','közepes','teljes'][q]+').':en?'{i:gear} Slow frames detected – resolution lowered automatically (Settings: force native resolution).':'{i:gear} Lassúságot észleltem – automatikusan csökkentettem a felbontást (Beállítások: natív felbontás kényszerítése).')}catch(e){}}}
  PF.q=q;PF.r=r;PF.t+=ms/1000;if(PF.t<.25)return;PF.t=0;PF.show()},
 // teljesítmény-sarok (#perfC): a világ-nézet bal alján, közvetlenül a lebegő gombsor fölött – a riasztások, a toast, a minitérkép,
 // a kazán és a mélységpanel felül vannak, így semmit nem takar és semmi nem takarja. Benne az fps-jelző (#fpsB) és a hibakereső-szöveg (#dbgP).
 // Más fülön (nincs #stage) a lap alján, a navigációs sáv fölött. Érintést nem fog (pointer-events: none).
 show(){const d=W.document;if(!d||!d.getElementById||!d.createElement||!d.body)return;
  const set=typeof S!=='undefined'&&S.set,fo=!!set&&set.fpsb===1,dg=!!set&&!!set.dbg;let c=d.getElementById('perfC');
  if(!fo&&!dg){if(c)c.style.display='none';return}
  if(!c){c=d.createElement('div');c.id='perfC';c.setAttribute('aria-hidden','true');const p=d.createElement('div');p.id='dbgP';const e=d.createElement('div');e.id='fpsB';c.appendChild(p);c.appendChild(e)}
  const st=d.getElementById('stage'),par=st&&st.isConnected!==false?st:d.body;if(c.parentNode!==par)par.appendChild(c);c.className=par===d.body?'fx':'';c.style.display='flex';
  const p=d.getElementById('dbgP'),e=d.getElementById('fpsB'),q=W.Gov?Gov.q:2;
  if(e){e.style.display=fo?'block':'none';if(fo)e.textContent=PF.fps()+' fps · Q'+q+(W.Gov&&Gov.mode==='a'?' (auto)':'')+(W.Gov&&Gov.dpr?' · '+(+Gov.dpr(W.devicePixelRatio||1).toFixed(2))+'×':'')}
  if(p){const D=dbg(),t=dg&&D&&par!==d.body?(D.txt||'')+(D.err?'\n! '+String(D.err).slice(0,60):''):dg&&D&&D.err?'! '+String(D.err).slice(0,60):'';p.style.display=t?'block':'none';if(p.textContent!==t)p.textContent=t}}};
W.PF=PF;
if(W.on)on('frame',dt=>{try{PF.frame(Math.min(dt,.5))}catch(e){const D=dbg();if(D)D.err='perf: '+(e.message||e)}});
})(typeof window!=='undefined'?window:globalThis);
