/* render/hangar.js – a „Mi történt?” ablak háttere (v7.80): izometrikus szerelőcsarnok, benne tíz gép hat készültségi fokban, a játék pontos gépével.
   Egyetlen állókép (assets/scene/hangar.webp, a tulajdonos rajza a játék modelljéből készült képre; helyek és adatok: data/hangar.js).
   Csak nyitáskor töltődik be, záráskor felszabadul; mozogni csak néhány hegesztőszikra mozog rajta (ui/screens/blackbox.css). */
(function(W){
'use strict';
const D=W.HNGDATA;let im=null,seq=0;
const load=f=>{if(im)return f();const i=new Image();i.onload=()=>{im=i;f()};i.onerror=()=>{};i.src=D.SRC};
const HNG={
 // a látható rész: a (w × h)-s ablakot kitöltő kivágás a lényeges rész (FOCUS) körül; o: [forrás x, y, szélesség, magasság]
 fit(w,h,o){const[X,Y]=D.FOCUS,ok=w>0&&h>0&&Number.isFinite(w/h);let sw=D.W,sh=D.H;if(ok){if(w/h>D.W/D.H)sh=D.W*h/w;else sw=D.H*w/h}
  o[0]=Math.max(0,Math.min(D.W-sw,X-sw/2));o[1]=Math.max(0,Math.min(D.H-sh,Y-sh/2));o[2]=sw;o[3]=sh;return o},
 // h: a csarnok magassága a képen; alatta (a jelentés mögött) csak sötét padló
 paint(c,w,h){const x=c.getContext('2d');if(!x)return false;x.fillStyle=D.DARK;x.fillRect(0,0,c.width,c.height);HNG.sp=[];if(!im)return false;const o=HNG.fit(w,h,[0,0,0,0]);x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';x.drawImage(im,o[0],o[1],o[2],o[3],0,0,w,h);
  const k=w/o[2];for(let i=0;i<D.WELD.length;i+=2)HNG.sp.push((D.WELD[i]-o[0])*k,(D.WELD[i+1]-o[1])*k);
  if(c.height>h){const g=x.createLinearGradient(0,h*(1-D.FADE),0,h);g.addColorStop(0,'rgba(11,6,3,0)');g.addColorStop(1,D.DARK);x.fillStyle=g;x.fillRect(0,h*(1-D.FADE),w,h*D.FADE+1)}return true},
 // a háttér az ablak alá kerül; a kép betöltéséig sötét csarnok
 open(m){if(!m||!m.insertBefore||typeof Image==='undefined')return;const id=++seq,c=document.createElement('canvas');c.className='hngC';c.setAttribute&&c.setAttribute('aria-hidden','true');m.insertBefore(c,m.firstChild);
  const go=()=>{if(id!==seq||!c.isConnected)return;const k=Math.min(D.DPR,W.devicePixelRatio||1),w=m.clientWidth,h=m.clientHeight;if(!(w>0&&h>0))return;c.width=Math.round(w*k);c.height=Math.round(h*k);const b=m.querySelector&&m.querySelector('.upBox'),T=b?b.offsetTop:h;HNG.lim=T;HNG.paint(c,c.width,Math.round((w>D.WIDE?h:Math.min(h,Math.max(T*D.OVER,h*D.MIN)))*k));HNG.sparks(m,k)};
  try{go();load(()=>{try{go()}catch(e){if(W.DBG)DBG.err='hangar: '+(e.message||e)}})}catch(e){if(W.DBG)DBG.err='hangar: '+(e.message||e)}},
 sparks(m,k){for(const e of m.querySelectorAll('.hngS'))e.remove();if(W.DOOM&&DOOM.low())return;const s=HNG.sp||[];for(let i=0;i<s.length;i+=2){if(s[i]<0||s[i]/k>m.clientWidth||s[i+1]<0)continue;const e=document.createElement('i');e.className='hngS';e.style.cssText=`left:${s[i]/k}px;top:${s[i+1]/k}px;animation-delay:${-i*.37}s`;m.insertBefore(e,m.children[1]||null)}},
 close(m){seq++;im=null;if(!m||!m.querySelectorAll)return;for(const e of m.querySelectorAll('.hngC,.hngS')){if(e.width)e.width=e.height=0;e.remove()}}
};
W.HNG=HNG;
})(typeof window!=='undefined'?window:globalThis);
