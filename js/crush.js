/* DrillBear v7.50 – összeroppanás a föld alatt. A szabály a core/physics/crush.js, a behorpadás fizikája a core/physics/implode.js (IMPL.solve, lam),
   a rajz a render/crushfx.js. S.dnt = a héj maradandó horpadása (0..WRECK.DENT_MAX; javítás után a felszínen eltűnik), a teherbírást csökkenti.
   Valós időben fut (a js/coredown.js mintájára); menüben áll. Távollét alatt a gép CR_HOLD terhelésnél megáll és megvár. Sandboxban nincs. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('crush');
const K=W.WRECK,L=(hu,en)=>W.I18N&&I18N.lang!=='hu'?en:hu,rnd=(a,b)=>a+Math.random()*(b-a);
const TX={why:'A kőzet nyomása összeroppantotta a meggyengült gépet.',go:'{i:press} A héj enged – A GÉP ÖSSZEROPPAN!',ok:'{i:check} A nyomás a teherbírás alá csökkent, a gép megmenekült. A horpadás megmaradt: javíttasd meg a műhelyben.',hold:'{i:warn} A gép megállt: a szerkezet nem bír el nagyobb mélységet.'};
const O={dent:0,left:-1,lv:0};
const CRH={TX,O,el:null,soft:true,sol:{},tab:new Float32Array(K.IMP_N),_c:0,_a:0,
 dent(){return typeof S==='undefined'?0:CRUSH.dentOf(S.dnt)},
 left(){return O.left>0?O.left:0},
 lv(){return O.lv},
 menu(){return !!(W.PAU&&PAU.held)||!!(document.getElementById&&document.getElementById('mm'))/* v7.52: szünetben is áll */},
 hit(dmg){if(S.sbx)return;S.dnt=CRUSH.hit(S.dnt,dmg)},
 // távollét: egy nagy lépés után, ha a terhelés a tartáspont fölött van, a gép megáll
 away(){if(S.sbx||!(S.depth>0)||S.st==='idle'||S.st==='H'||S.st==='U')return;CRH.soft=true;if(SHD.load()>=K.CR_HOLD){S.st='idle';S.mode='';msg(TX.hold)}},
 reset(){O.left=-1;O.lv=0;if(CRH.el){CRH.el.remove();CRH.el=null}},
 frame(dt){if(W.DMG&&DMG.busy()){if(CRH.el)CRH.reset();return}
  if(!(S.depth>0)||S.sbx){if(S.dnt&&(S.sbx||S.hp>=99.9))S.dnt=0;CRH.soft=false;if(O.lv||CRH.el)CRH.reset();return}
  if(CRH.menu()){if(CRH.el)CRH.el.style.display='none';return}
  const q=SHD.sq,esc=S.st==='U'||S.st==='H',was=O.lv;if(CRH.soft&&(q<K.CR_HOLD||S.st==='D'&&q<1))CRH.soft=false;
  O.dent=CRH.dent();const d0=O.dent,l=CRUSH.step(O,q,Math.min(dt,.25),esc,CRH.soft);
  if(O.dent>d0){S.dnt=O.dent;S.hp=Math.max(.5,S.hp*(1-(O.dent-d0)*K.DENT_HP))}
  if(l===4)return CRH.crush(q);
  if(was===3&&l<3)msg(TX.ok);
  if(l)CRH.moan(dt,q);
  if(l===3)CRH.show(O.left,esc,q);else if(CRH.el)CRH.reset()},
 // recsegés: a terheléssel sűrűbb és erősebb; riasztáskor a gép meg-megrándul
 moan(dt,q){CRH._c-=dt;if(CRH._c>0)return;const u=PHX.clamp((q-K.CR_WARN)/(1-K.CR_WARN),0,1);CRH._c=rnd(.7,1.3)*(3.2-2.6*u);
  if(q>=K.CR_ALARM&&W.NET)NET.shake=Math.max(NET.shake||0,.12+.2*u);
  try{if(W.CRK&&CRK.ok()){const v=S.set.vol/100*(.8+1.4*u),t=AC.currentTime+.01;CRK.groan(t,v,rnd(38,60),rnd(.8,1.6));CRK.creak(t+rnd(0,.25),v*.8,rnd(80,190),rnd(.3,.8));if(O.lv===3&&typeof beep==='function')beep(1400,.1,.14)}if(W.NAT&&NAT.hap&&u>.6)NAT.hap(CRH.HAP)}catch(e){}},
 HAP:[40],
 crush(q){const c=SHD.env2();const o=IMPL.solve(CRH.sol,CRH.tab,Math.max(c.P,K.P0_PA*2),K.ROCK_RHO);CRH.reset();if(W.CRFX)CRFX.prep(o);
  DMG.explode(TX.why,{k:'crush',q,P:c.P/UNIT.GPA,cap:c.cap/UNIT.GPA,hp:S.hp,dnt:CRH.dent(),tR:c.tR});S.dnt=0},
 // ---- a jelenet (DMG.B.kind === 'crush'); a valós, ezredmásodperces folyamat lassítva látszik
 boom(B,dt){const p=B.t;B.t+=dt;S.st='idle';S.mode='';const c0=K.CR_PRE_S,c1=c0+K.CR_SHOW_S;
  if(p===0){DSND.alarm(c0);CRH.snd(0);if(W.NUKFX)NUKFX.prepSp()}DOOM.pod(B,dt,DOOMDATA.CRUSH_K);DOOM.veil(-1);if(p<c0&&B.t>=c0){CRH.snd(1);S.en=0}
  if(W.NET)NET.shake=Math.max(NET.shake||0,B.t<c0?.35:B.t<c1?1:0);
  if(W.CRFX)CRFX.step(B.t,dt);if(B.t>=K.CR_END_S)DMG.finish()},
 // lassított fizikai idő (s) a jelenet idejéből
 real(t){const o=CRH.sol;if(!o.ok)return 0;const u=PHX.clamp((t-K.CR_PRE_S)/K.CR_SHOW_S,0,1);return u*(o.closeS+K.CR_SPAN_M/o.frontMps)},
 snd(k){try{if(!CRK.ok())return;const t=AC.currentTime+.01,v=S.set.vol/100;
  if(!k){for(let i=0;i<4;i++)CRK.groan(t+i*.13,v*2,rnd(30,55),1);CRK.squeal(t+.1,v,620,.6);return}
  // gyűrődő lemezek: rövid, elhangolt fémütések sora, alatta tompa morajlás és kőomlás-zaj
  for(let i=0;i<18;i++){const a=t+K.CR_SHOW_S*Math.pow(i/18,1.3)+rnd(0,.05),o=AC.createOscillator(),g=AC.createGain(),f=rnd(160,900);o.type=i%2?'square':'triangle';o.frequency.setValueAtTime(f,a);o.frequency.exponentialRampToValueAtTime(f*.55,a+.22);g.gain.setValueAtTime(.13*v,a);g.gain.exponentialRampToValueAtTime(.0006,a+rnd(.1,.3));o.connect(g);g.connect(AC.destination);o.start(a);o.stop(a+.32)}
  for(let i=0;i<4;i++)CRK.creak(t+i*.28,v*2,rnd(70,150),.5);
  const o=AC.createOscillator(),g=AC.createGain();o.frequency.setValueAtTime(64,t);o.frequency.exponentialRampToValueAtTime(21,t+1.8);g.gain.setValueAtTime(.9*v,t);g.gain.exponentialRampToValueAtTime(.001,t+2.2);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+2.3);
  if(NB){const s=AC.createBufferSource(),f=AC.createBiquadFilter(),h=AC.createGain();s.buffer=NB;s.loop=true;f.type='lowpass';f.frequency.setValueAtTime(1500,t);f.frequency.exponentialRampToValueAtTime(110,t+3.4);h.gain.setValueAtTime(.55*v,t);h.gain.exponentialRampToValueAtTime(.001,t+3.6);s.connect(f);f.connect(h);h.connect(AC.destination);s.start(t);s.stop(t+3.7)}}catch(e){}},
 show(n,esc,q){let p=CRH.el;if(!document.getElementById)return;if(!p){if(!document.createElement)return;p=CRH.el=document.createElement('div');p.id='crhP';p.className='cdnBox';p.setAttribute('role','alertdialog');
   p.innerHTML=`<div class="cdH">${L('A HÉJ ENGED','THE HULL IS GIVING WAY')}</div><b class="cdN" id="crhN"></b><p id="crhT"></p><button type="button" class="du-btn du-btn--primary">{i:home} ${L('MENEKÜLÉS FELFELÉ','ESCAPE UPWARDS')}</button>`;
   const b=p.querySelector&&p.querySelector('button');if(b)b.addEventListener('click',e=>{e.stopPropagation();if(typeof go==='function')go('H')});document.body.appendChild(p)}
  if(p.style.display)p.style.display='';const k=Math.ceil(n),z=esc?1:0,pc=Math.floor(q*100+1e-6),sg=k*4000+pc*2+z;if(p._k===sg)return;p._k=sg;const e=document.getElementById('crhN'),t=document.getElementById('crhT');if(e)e.textContent=String(k);
  if(t)t.textContent=z?L('Szerkezeti terhelés: '+pc+'%. Menekülés közben a számláló áll.','Structural load: '+pc+'%. The countdown is paused while you escape.'):L('Szerkezeti terhelés: '+pc+'%. Indulj felfelé, különben a gép összeroppan!','Structural load: '+pc+'%. Head up or the machine will be crushed!')}
};
W.CRH=CRH;
if(W.on){on('frame',dt=>{try{if(typeof S!=='undefined'&&S.u)CRH.frame(dt||0)}catch(e){if(W.DBG)DBG.err='crush: '+(e.message||e)}});on('step',()=>{if(typeof SIM_CU!=='undefined'&&SIM_CU)CRH.away()})}
})(typeof window!=='undefined'?window:globalThis);
