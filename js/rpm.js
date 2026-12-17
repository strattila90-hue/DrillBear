// Fúrófej fordulatszám (RPM) – sebesség ~ fordulat, túlpörgetés kopást okoz
// v5.85: automata – fúrás közben a fordulat a játékos eddigi beállítása (S.rpu, alapból 60), de sosem lépi át a kőzet biztonságos határát:
//   kemény kőzetben magától lejjebb veszi (nincs túlpörgetés, nincs kopás-többlet), puhában visszaáll. Nincs kézi csúszka a Fúrás képernyőn; a gazdaság nem változik.
//   S.set.rpa === 0 esetén a régi kézi beállítás marad (RPM.set).
window.RPM=(()=>{
 const MIN=20,MAX=120,DEF=60,cl=(v,a,b)=>Math.min(b,Math.max(a,v));
 const ens=()=>{if(typeof S==='undefined')return DEF;if(typeof S.rp!=='number'||!isFinite(S.rp))S.rp=DEF;S.rp=Math.round(cl(S.rp,MIN,MAX));return S.rp};
 const k=()=>ens()/DEF;
 // a kőzet keménysége (HEAT≈r) csökkenti a biztonságos fordulatot
 const lim=()=>{const r=typeof HEAT==='number'?cl(HEAT,0,1.2):.5;return cl(120-45*r,66,120)};
 const ov=()=>cl((ens()-lim())/20,0,1);
 const spf=()=>Math.pow(k(),.85);
 const fuel=()=>Math.pow(k(),1.1);
 const wm=()=>Math.pow(k(),1.4)*(1+ov()*14);
 let warned=0;
 // automata cél: a határ alatt 12 rpm-mel (a csúszka sárga sávja alatt), páros lépésben
 const auto=()=>{try{return !(S.set&&S.set.rpa===0)}catch(e){return true}};
 const sp=()=>{if(typeof S.rpu!=='number'||!isFinite(S.rpu))S.rpu=ens();return Math.round(cl(S.rpu,MIN,MAX))};
 const tgt=()=>{const t=Math.floor((lim()-12)/2)*2;return Math.round(Math.min(sp(),cl(t,MIN,MAX)))};
 const step=()=>{if(typeof S==='undefined'||!auto())return;if(S.mode!=='drill'||S.st==='idle')return;const t=tgt();if(ens()!==t)S.rp=t};
 const set=v=>{S.rp=Math.round(cl(+v||DEF,MIN,MAX));S.rpu=S.rp;ens();upd()};
 const ui=()=>`<div class="rpm" id="rpmBox" style="display:flex;align-items:center;gap:8px;margin:0 0 7px;font-size:var(--text-xs)"><span id="rpmLb">${window.ICN?ICN('gear'):'{i:gear}'} Fordulat</span><input id="rpmIn" aria-labelledby="rpmLb" type="range" min="${MIN}" max="${MAX}" step="2" value="${ens()}" style="flex:1;min-width:0;height:22px;--p:${((ens()-MIN)/(MAX-MIN)*100).toFixed(1)}%" oninput="RPM.set(this.value)" onpointerdown="event.stopPropagation()"><b id="rpmV" style="min-width:64px;text-align:right">${ens()} rpm</b></div>`;
 const upd=()=>{if(typeof document==='undefined'||typeof document.getElementById!=='function')return;const i=document.getElementById('rpmIn'),v=document.getElementById('rpmV');if(!i||!v)return;const r=ens(),L=lim(),o=ov();if(+i.value!==r)i.value=r;const pp=((r-MIN)/(MAX-MIN)*100).toFixed(1)+'%';if(i._p!==pp){i._p=pp;i.style.setProperty('--p',pp)}const lp=((L-MIN)/(MAX-MIN)*100).toFixed(1)+'%';if(i._l!==lp){i._l=lp;i.style.setProperty('--lim',lp)}
  const ac=o>0?'#e33':(r>L-12?'#e90':'#4a9');if(i._a!==ac){i._a=ac;i.style.accentColor=ac}
  const tx=r+' rpm'+(o>0?' {i:warn}':'');if(v._t!==tx){v._t=tx;v.textContent=tx}const cc=o>0?'#ff5a4a':'';if(v._c!==cc){v._c=cc;v.style.color=cc}};
 // integráció: sebesség, üzemanyag, kopás
 const hook=()=>{if(window.BIT&&!BIT._rp){BIT._rp=1;const s=BIT.spd,w=BIT.wear;BIT.spd=()=>s.call(BIT)*spf();BIT.wear=(d,L)=>{const o=ov();if(o>0&&Date.now()-warned>6000){warned=Date.now();if(typeof msg==='function')msg('{i:warn} Túl nagy fordulat ebben a kőzetben – a fúrófej gyorsan kopik! Csökkentsd a fordulatot.');try{if(typeof alarm3==='function')alarm3()}catch(e){}}return w.call(BIT,d*wm(),L)}}
  if(window.ENG&&!ENG._rp){ENG._rp=1;const f=ENG.work;ENG.work=function(c,o){const r=f.apply(ENG,arguments);if(r&&o&&!o.trav)r.fuel=(r.fuel||1)*fuel();return r}}};
 hook();
 if(typeof on==='function')on('frame',()=>{hook();step();upd()});
 return{MIN,MAX,DEF,ens,k,lim,ov,spf,fuel,wm,set,ui,upd,auto,tgt,step};
})();
