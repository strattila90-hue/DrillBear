/* DrillBear v7.51 – nukleáris jellegű robbanás, ha a kopott fúrófejnél nem áll le a motor (js/coredown.js).
   Fizika: core/physics/blast.js; rajz: render/nukefx.js. A jelenet a DMG.B.kind === 'nuke' (js/damage.js), a valós idő lassítva látszik.
   v8.20: a következő játékban nem marad utána üreg (tulajdonosi döntés). */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('nuke');
const K=W.WRECK,rnd=(a,b)=>a+Math.random()*(b-a);
const U={cavM:0,growS:0,crackM:0,vent:0,mb:0},PU={minS:0,maxS:0},O={w:0,r:0,mb:0,vent:0,crack:0,k:1};
const TX={go:'{i:flame} A hajtómű elszabadult – A GÉP FELROBBAN!'};
const NUK={TX,O,
 // a robbanás adatai a jelenlegi helyen; a DMG.explode második paramétere
 info(){const w=BLAST.yieldKt(S.u.f),d=S.depth;BLAST.under(U,w,K.ROCK_RHO,d);BLAST.pulse(PU,w);O.w=w;O.mb=U.mb;O.vent=U.vent;O.r=BLAST.room(w,K.ROCK_RHO,d);O.k=O.r||PHX.clamp(Math.min(U.cavM,d),K.CAV_R_MIN,K.CAV_R_MAX);O.crack=Math.min(U.crackM,O.k*K.CRACK_K);
  return{k:'core',w,mb:U.mb,r:O.r}},
 // lassított idő: a detonáció utáni t mp a jelenetben -> a valós idő, s
 real(t){return t<=0?0:BLAST.real(O.w,t/K.NK_FLASH_S)},
 light(t){return t<=0?0:BLAST.light(O.w,NUK.real(t))},
 // a tágulás aránya 0..1 (az üreg a villanás lassított idejénél hosszabban nő, ezért saját léptéke van)
 grow(t){const u=PHX.clamp(t/K.NK_GROW_S,0,1);return U.cavM>0?BLAST.cavity(U,u*U.growS)/U.cavM:0},
 boom(B,dt){DOOM.tick(B,dt);/* a közös jelenet: js/doom.js */
  const t=B.t-K.NK_PRE_S;if(W.NUKFX)NUKFX.cam(t,dt);if(B.t>=K.NK_END_S){if(W.LOOK)LOOK.reset();DMG.finish()}},
 HAP:[400,80,200,60,120],
 num(v){return v.toFixed(1).replace('.',W.I18N&&I18N.dc||',')},
 noise(t,d,f0,f1,v){const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=NB;s.loop=true;f.type='lowpass';f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+d);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.02);g.gain.exponentialRampToValueAtTime(.0008,t+d);s.connect(f);f.connect(g);g.connect(AC.destination);s.start(t);s.stop(t+d+.05)},
 tone(t,d,f0,f1,v,ty){const o=AC.createOscillator(),g=AC.createGain();o.type=ty||'sine';o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+d);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.015);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+d+.05)}
};
W.NUK=NUK;
})(typeof window!=='undefined'?window:globalThis);
