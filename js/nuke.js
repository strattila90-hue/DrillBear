/* DrillBear v7.51 – nukleáris jellegű robbanás, ha a kopott fúrófejnél nem áll le a motor (js/coredown.js), és az üreg, amit hátrahagy.
   Fizika: core/physics/blast.js; rajz: render/nukefx.js. A jelenet a DMG.B.kind === 'nuke' (js/damage.js), a valós idő lassítva látszik.
   Az üreg adata a sírkő bejegyzésében marad meg: S.tb[i] = {…, x, w: mélység, r: sugár m, y: hatóerő kt}; a js/caves.js barlangként kezeli. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('nuke');
const K=W.WRECK,rnd=(a,b)=>a+Math.random()*(b-a),fin=Number.isFinite,NONE=[];
const U={cavM:0,growS:0,crackM:0,vent:0,mb:0},PU={minS:0,maxS:0},O={w:0,r:0,mb:0,vent:0,crack:0,k:1};
const TX={go:'{i:flame} A hajtómű elszabadult – A GÉP FELROBBAN!',cav:'{i:cave} A robbanás üreget hagyott a mélyben a régi gép helyén. Az új géppel megkeresheted.'};
let src=null,n=-1,L=NONE;
const NUK={TX,O,
 // a robbanás adatai a jelenlegi helyen; a DMG.explode második paramétere
 info(){const w=BLAST.yieldKt(S.u.f),d=S.depth;BLAST.under(U,w,K.ROCK_RHO,d);BLAST.pulse(PU,w);O.w=w;O.mb=U.mb;O.vent=U.vent;O.r=BLAST.room(w,K.ROCK_RHO,d);O.k=O.r||PHX.clamp(Math.min(U.cavM,d),K.CAV_R_MIN,K.CAV_R_MAX);O.crack=Math.min(U.crackM,O.k*K.CRACK_K);
  return{k:'core',w,mb:U.mb,r:O.r}},
 // lassított idő: a detonáció utáni t mp a jelenetben -> a valós idő, s
 real(t){return t<=0?0:BLAST.real(O.w,t/K.NK_FLASH_S)},
 light(t){return t<=0?0:BLAST.light(O.w,NUK.real(t))},
 // a tágulás aránya 0..1 (az üreg a villanás lassított idejénél hosszabban nő, ezért saját léptéke van)
 grow(t){const u=PHX.clamp(t/K.NK_GROW_S,0,1);return U.cavM>0?BLAST.cavity(U,u*U.growS)/U.cavM:0},
 boom(B,dt){const p=B.t,c=K.NK_PRE_S;B.t+=dt;S.st='idle';S.mode='';if(p===0){NUK.snd(0);if(W.ZM)ZM.t=1;if(W.NUKFX)NUKFX.prep()}
  if(p<c&&B.t>=c){S.en=0;NUK.snd(1);try{if(W.NAT&&NAT.hap)NAT.hap(NUK.HAP)}catch(e){}}
  const t=B.t-c;/* a lökés, majd a később beérkező földrengés */if(W.NET)NET.shake=Math.max(NET.shake||0,t<0?.1+.5*B.t/c:t<1?1:t<1.6?.25:t<4?.8*(1-(t-1.6)/3.2):0);
  if(W.NUKFX){NUKFX.step(t,dt);NUKFX.cam(t,dt)}if(B.t>=K.NK_END_S){if(W.LOOK)LOOK.reset();DMG.finish()}},
 HAP:[400,80,200,60,120],
 // az üregek listája a sírkövekből; csak a lista változásakor épül újra
 list(){const tb=typeof S!=='undefined'&&S.tb;if(!Array.isArray(tb))return NONE;if(tb===src&&tb.length===n)return L;src=tb;n=tb.length;L=[];
  for(let i=0;i<tb.length;i++){const b=tb[i];if(!b||!fin(b.x)||!fin(b.w)||!(b.r>=K.CAV_R_MIN))continue;const r=Math.min(b.r,K.CAV_R_MAX,b.w-1);if(r<K.CAV_R_MIN)continue;L.push({id:'nuk_'+(fin(b.t)?b.t:i),t:'nuk',x:b.x,d:b.w,rx:r,ry:r*K.CAV_FLAT})}return L},
 near(out,x0,x1,d0,d1){const q=NUK.list();for(let i=0;i<q.length;i++){const c=q[i];if(c.x+c.rx>=x0&&c.x-c.rx<=x1&&c.d+c.ry>=d0&&c.d-c.ry<=d1)out.push(c)}},
 depth(id){const c=NUK.list().find(q=>q.id===id);return c?Math.round(c.d):null},
 num(v){return v.toFixed(1).replace('.',W.I18N&&I18N.dc||',')},
 noise(t,d,f0,f1,v){const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=NB;s.loop=true;f.type='lowpass';f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+d);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.02);g.gain.exponentialRampToValueAtTime(.0008,t+d);s.connect(f);f.connect(g);g.connect(AC.destination);s.start(t);s.stop(t+d+.05)},
 tone(t,d,f0,f1,v,ty){const o=AC.createOscillator(),g=AC.createGain();o.type=ty||'sine';o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+d);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.015);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+d+.05)},
 snd(k){try{if(!W.CRK||!CRK.ok()||typeof NB==='undefined'||!NB)return;const t=AC.currentTime+.01,v=S.set.vol/100;
  if(!k){/* a hajtómű megszalad: emelkedő sivítás, majd egy pillanatnyi csend */const d=K.NK_PRE_S-K.NK_GAP_S,o=AC.createOscillator(),p=AC.createOscillator(),g=AC.createGain();o.type='sawtooth';p.type='triangle';for(const q of[o,p]){const m=q===p?2.02:1;q.frequency.setValueAtTime(90*m,t);q.frequency.exponentialRampToValueAtTime(1500*m,t+d);q.connect(g)}g.gain.setValueAtTime(.02*v,t);g.gain.exponentialRampToValueAtTime(.16*v,t+d*.95);g.gain.linearRampToValueAtTime(.0001,t+d);g.connect(AC.destination);o.start(t);p.start(t);o.stop(t+d+.02);p.stop(t+d+.02);return}
  NUK.noise(t,.35,9000,900,.9*v);NUK.tone(t,2.6,95,17,1*v);NUK.noise(t+.05,6.5,1300,45,.85*v);          // csattanás, mélyütés, dörej
  NUK.tone(t+1.6,3.2,38,22,.8*v);NUK.noise(t+1.6,3.4,260,50,.6*v);                                       // a földrengés hulláma később ér ide
  for(let i=0;i<14;i++)NUK.noise(t+K.NK_FALL_S+rnd(0,2.6),rnd(.1,.3),rnd(500,1400),120,rnd(.1,.28)*v);  // omló kövek
  NUK.tone(t+.3,4.5,3100,3000,.012*v)}catch(e){}}
};
W.NUK=NUK;
})(typeof window!=='undefined'?window:globalThis);
