/* js/doom.js – a gép pusztulásának jelenete: égés, gyűrődés, szúrólángok, mentődrón, villanás, tűzgolyó, omlás, roncs (v8.20).
   Tűz, üreg, repülő darabok: render/boomfx.js. A következő játékban sem lyuk, sem roncs nem marad (tulajdonosi döntés).
   A DMG.B (js/damage.js) kind '' (zuhanás, hő) és 'nuke' (js/nuke.js) jelenetét vezeti; 'crush'-nál csak a drónt adja.
   Számok data/doom.js, képletek core/game/doom.js, rajz render/wreckfx.js, doomfx.js, escapepod.js, hang audio/doom.js. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('doom');
const D=W.DOOMDATA,C=W.DOOMC;
const M=new Float64Array(6);let has=0,near=0;// a gép legutóbbi helyzete: a, b, c, d (1/m), x, mélység (m)
const low=()=>!!(W.NAT&&NAT.reduced&&NAT.reduced());
const DOOM={M,low,
 // képkockánként a gép rajzának mátrixa -> világ; a sütött gép eltűnése után is ez marad
 pose(V){const m=V.bm,k=V.K;if(!m||!(k>0)||DOOM.det()>=0)return;M[0]=m.a/k;M[1]=m.b/k;M[2]=m.c/k;M[3]=m.d/k;M[4]=V.rx+(m.e-V.cx)/k;M[5]=V.ry+(m.f-V.cy)/k;has=1},
 set(w,x,d){const c=Math.cos(w.a)*w.s,s=Math.sin(w.a)*w.s;M[0]=c;M[1]=s;M[2]=-s*w.g;M[3]=c*w.g;M[4]=x;M[5]=d;has=1},
 // a jelenleg futó, általunk rajzolt jelenet; a villanás óta eltelt idő (negatív: még előtte)
 on(){const B=W.DMG&&DMG.B;return !!B&&B.kind!=='crush'},
 det(){return DOOM.on()?DMG.B.t-D.PRE_S:-1e9},
 // a gép helyzete a robbanás pillanatában: a szög, g tükrözés ±1, s nagyítás
 mark(){if(!has||Math.hypot(M[4]-S.x,M[5]-S.depth)>30){const a=typeof ang==='number'&&Number.isFinite(ang)?ang:Math.PI/2;DOOM.set({a,g:1,s:1},S.x,S.depth)}
  return{a:Math.atan2(M[1],M[0]),g:M[0]*M[3]-M[1]*M[2]<0?-1:1,s:PHX.clamp(Math.hypot(M[0],M[1]),.3,3)}},
 // az üregben a roncs a fenékre dőlve, az üreghez zsugorodva fekszik
 lay(w,r){return{a:w.a>1.6||w.a<-1.6?Math.PI-.3:.3,g:w.a>1.6||w.a<-1.6?-1:1,s:Math.min(w.s,1.75*r/(D.X1-D.X0))}},
 // a két közös lépés: a robbanás előtt és után
 tick(B,dt){const p=B.t,t0=D.PRE_S,s0=t0+D.SOUND_S;B.t+=dt;S.st='idle';S.mode='';
  if(p===0){DSND.alarm(t0);if(W.ZM)ZM.t=1;WRFX.prep();DFXR.prep(B);B.podS=0}
  DOOM.pod(B,dt,1);const t=B.t-t0;
  if(p<t0&&B.t>=t0){S.en=0;DSND.mute();DFXR.blast(B)}
  if(p<s0&&B.t>=s0){DSND.boom(B.kind==='nuke'?1:.8);DFXR.shock(B);try{if(W.NAT&&NAT.hap)NAT.hap(NUK.HAP)}catch(e){}}
  if(W.NET){const q=t-D.SOUND_S;NET.shake=t<0?Math.max(NET.shake||0,.08+.3*B.t/t0):q<0?0:Math.max(NET.shake||0,q<.9?1:q<5?.55*(1-(q-.9)/4.1):0)}
  DFXR.step(B,t,dt);DOOM.veil(t);if(!low())DOOM.cam(t,dt)},
 // az égő gépnél a kamera távolodik, függőleges aknában feljebb is néz, hogy a menekülő drón látszódjon; a villanás takarásában közel ugrik a robbanáshoz (sekélyen: render/nukefx.js cam)
 cam(t,dt){const l=W.LOOK;if(!l||!l.ok())return;l.last=Date.now();if(t>0){if(!near&&t>=D.RISE_S&&!(DMG.B.kind==='nuke'&&NUK.O.vent>0)){near=1;l.z=1;l.py=0}return}near=0;const k=1-Math.exp(-dt*2.2),h=l.C()[1]*2;l.z+=(Math.max(l.minZ(),D.CAM_Z)-l.z)*k;l.py+=((M[1]>Math.abs(M[0])?h*D.CAM_UP:0)-l.py)*k},
 // a villanás a műszerfalat is elönti; a jelenet alatt a világ fölötti gombok rejtve (ui/screens/blackbox.css)
 el:null,_v:-1,veil(t){const b=document.body;if(!b||!b.classList||!b.classList.add)return;if(!DOOM.el){b.classList.add('doom');const e=DOOM.el=document.createElement('div');e.id='doomV';b.appendChild(e);/* a világ képén a villanást a vászon rajzolja (sziluettel): ott lyuk van a fátylon */const c=document.getElementById&&document.getElementById('cv'),r=c&&c.getBoundingClientRect?c.getBoundingClientRect():null;if(r&&r.width>0&&e.style.setProperty){const y=r.bottom-(+W.HUDB||0);e.style.setProperty('--doom-cut',`polygon(evenodd,0 0,100vw 0,100vw 100vh,0 100vh,0 0,${r.left}px ${r.top}px,${r.right}px ${r.top}px,${r.right}px ${y}px,${r.left}px ${y}px,${r.left}px ${r.top}px)`)}}const v=Math.round(C.flash(t,low())*100)/100;if(v!==DOOM._v&&DOOM.el.style){DOOM._v=v;DOOM.el.style.opacity=String(v)}},
 unveil(){DOOM._v=-1;const b=document.body;if(b&&b.classList&&b.classList.remove)b.classList.remove('doom');if(DOOM.el){if(DOOM.el.remove)DOOM.el.remove();DOOM.el=null}},
 // a menekülés órája; k: gyorsítás
 pod(B,dt,k){const p=B.podT||0;B.podT=p+dt*k;if(p<D.POD.GO&&B.podT>=D.POD.GO)DSND.pod(2.4)},
 boom(B,dt){DOOM.tick(B,dt);if(B.t>=D.END_S)DMG.finish()},
 // a jelenet vége: a jelentés ablaka magától megnyílik (a Fúrás nézetben, ha más ablak nem áll útban)
 wait:-1,
 done(){DSND.unmute();if(W.BMFX)BMFX.free();if(W.LOOK)LOOK.reset();DOOM.unveil();DOOM.wait=D.OPEN_S;has=0},
 frame(dt){if(DOOM.wait<0)return;DOOM.wait-=dt;if(DOOM.wait>0)return;DOOM.wait=-1;const r=W.BB&&BB.get();if(r&&!r.seen&&(typeof tab==='undefined'||tab===0)&&!(document.getElementById&&document.getElementById('mm'))&&!(W.CUT&&CUT.on))BB.open()}
};
W.DOOM=DOOM;
if(W.on){on('frame',dt=>{try{DOOM.frame(Math.min(dt||0,.1))}catch(e){if(W.DBG)DBG.err='doom: '+(e.message||e)}});on('world.front',V=>DOOM.pose(V))}
})(typeof window!=='undefined'?window:globalThis);
