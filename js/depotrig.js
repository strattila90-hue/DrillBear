/* DrillUp – a fúrógép a depóban ugyanaz, mint fúrás közben: a kép a térbeli modellből (JTN.iso) sül, a páncél, a fej és a lánctalp aktuális szintjével és festésével.
   Csak akkor sül újra, ha ezek változtak; képkockánként egy számot és két szöveget hasonlít össze. Ha a modell nem rajzolható (nincs WebGL), a régi rajz marad.
   DRIG.place(): a Pixi-depó gépe (js/gfxdepot.js); DRIG.ico(): a „Gép” gomb képe (js/depotui.js). Adat: data/depotrig.js. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('depotrig');
const D=W.DRIGDATA;if(!D)return;
const R={on:false,cv:null,tx:null,app:null,key:-1,pc:'',ps:'',t:-1e9,n:0,url:'',ask:false,err:'',wt:0,tp:0,it:0,
 // a kinézet kulcsa: szintek, a betöltött képek változata, kosz
 k(){const L=W.LVT,G=W.GMACH,m=W.HMUD&&Number.isFinite(W.HMUD.v)?Math.min(3,Math.max(0,W.HMUD.v*4|0)):0;return((L?L.level(1):0)&15)|(((L?L.level(0):0)&15)<<4)|(((L?L.level(2):0)&15)<<8)|(((G?G.ver:0)&255)<<12)|(m<<20)|((W.MSK?MSK.n&63:0)<<22)/* v8.03: a szint anyagképének megérkezésekor is új kép */|(W.PBD&&PBD.src()?1<<28:0)/* v8.71: a festett gép alkatrészlapjának megérkezésekor is */},
 // naprakész-e a kép; ha nem, újrasüti. true = van használható kép
 sync(){const J=W.JTN;if(!J||!J.iso||typeof document==='undefined')return R.on;const k=R.k(),p=W.PNT?PNT.st():null,c=p?p.c:'',s=p?p.s:'';if(R.on&&k===R.key&&c===R.pc&&s===R.ps)return true;
  const now=Date.now();if(now-R.t<D.RETRY_MS&&R.t<=now&&!R.on||!J.isoOk())return R.on;R.t=now;
  try{if(!R.cv){R.cv=document.createElement('canvas');R.cv.width=D.W;R.cv.height=D.H}
   if(!J.iso(R.cv,D.K,D.E,W.mach||mach,W.OUTL||OUTL))return R.on;R.key=k;R.pc=c;R.ps=s;R.url='';R.n++;R.on=true;if(R.tx)R.tx.baseTexture.update();
   if(R.ask){R.ask=false;setTimeout(()=>{try{DEP.refresh()}catch(e){}},0)}}
  catch(e){R.err=e.message||String(e)}return R.on},
 // v7.57: a kép előre elkészül (a HAZA sötét pillanatában, vagy álló gépnél, érintés nélkül), hogy a Depó megnyitása ne akadjon
 fresh(){const p=W.PNT?PNT.st():null;return R.on&&R.k()===R.key&&(p?p.c:'')===R.pc&&(p?p.s:'')===R.ps},
 // v8.07: a Depó 2.0 a saját oldalképét készíti elő, az izometrikus kép ilyenkor nem kell
 warm(){if(W.DLF&&DLF.on()&&W.D2S){D2S.warm();return}try{if(!R.fresh()||!R.url)R.ico();R.ask=false}catch(e){R.err=e.message||String(e)}},
 tick(now){if(now-R.wt<D.WARM_MS&&now>=R.wt)return;R.wt=now;if(typeof S!=='undefined'&&S&&S.st!=='idle')R.it=now;if(now-R.it<D.CALM_MS&&now>=R.it)return;/* v8.47: érkezés után is vár, hogy ne a hazatérés képkockáira essen */if(R.on&&R.url&&R.fresh()||now-R.tp<D.CALM_MS||typeof S==='undefined'||!S||S.st!=='idle'||W.LIFT&&LIFT.seq)return;R.warm()},
 // a Pixi-depó gépe: sp a sprite, m = HDEP.MACH, mo = a dokkhelytől mért eltolás (+x); false = a régi kép marad
 place(P,sp,m,mo,s,ox,oy){if(!R.sync())return false;if(!R.tx){const b=new P.BaseTexture(R.cv);if(P.MIPMAP_MODES)b.mipmap=P.MIPMAP_MODES.ON;R.tx=new P.Texture(b)}
  if(sp.texture!==R.tx){sp.texture=R.tx;sp.anchor.set(D.E[0]/D.W,(D.E[1]+D.GROUND*D.K)/D.H)}
  const x=m[0]+mo+D.DX-D.A0*D.M,y=m[1]+D.DY,k=s*D.M/D.K;sp.position.set(ox+(x-y)*s,oy+(x+y)*s*.5);sp.scale.set(k,k);return true},
 // a „Gép” gomb képe; amíg nincs, üres szöveg (a hívó a régi ikont adja), és a kép elkészültekor a fül frissül
 ico(){if(!R.sync()){R.ask=true;return''}if(!R.url){const c=document.createElement('canvas'),w=c.width=D.ICO[0],h=c.height=D.ICO[1],g=c.getContext('2d');if(!g||!c.toDataURL)return'';const k=Math.min(w/D.W,h/D.H);g.imageSmoothingQuality='high';g.drawImage(R.cv,(w-D.W*k)/2,(h-D.H*k)/2,D.W*k,D.H*k);R.url=c.toDataURL('image/png')}
  return'<img class="pxi rig" src="'+R.url+'" alt="" aria-hidden="true">'}
};
W.DRIG=R;
if(W.on)W.on('frame',()=>R.tick(Date.now()));
if(W.addEventListener)W.addEventListener('pointerdown',()=>{R.tp=Date.now()},{passive:true,capture:true});
})(typeof window!=='undefined'?window:globalThis);
