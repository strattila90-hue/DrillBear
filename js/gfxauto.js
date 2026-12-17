/* Drill Up – automatikus motorválasztás a teljes képkockaidő alapján (v7.04, a zuhanáskori akadás gyökéroka).
   A Pixi „composite” módja képkockánként visszamásolja a WebGL-képet a Canvas2D-pufferbe. A beillesztés hívása valódi GPU-n
   gyors, a várakozás a képkocka végén jelentkezik, ezért a GW.slow() (csak a drawImage ideje) nem látja. Itt a világ-képkockák
   valós költségét mérjük: ha a Pixi-ablakok átlaga tartósan a célperiódus fölött van, egy rövid összevető mérés következik
   ugyanabban a helyzetben Canvas2D-vel (GFX.state='probe': a Pixi életben marad, de minden Pixi-ág kimarad). Ha a Canvas2D legalább
   FT_GAIN-nyit gyorsabb, végleges tartalék (GFX.fail, az ok a Diagnosztikában); különben vissza a Pixire, és FT_COOL-ig nincs újabb.
   v7.05 (tulajdonosi mérés: zuhanás 16 fps, a váltás mégsem történt meg) – a gyökérok és a javítás:
   • a küszöb a MOB.period()-ot követte; az Auto mód 30 fps-es tartaléka (MOB.half) ezt 33,3 ms-ra emelte, így a küszöb 40 ms lett,
     és a tartós 34 ms-os átlag soha nem indított összevetést. Most a cél mindig 60 fps (FT_FPS); csak a KÉZI 30 fps-beállítás emeli;
   • a 30 fps-es módban a rajzolóciklus minden második rAF-et kihagy (MOB.due), ezért a két világ-képkocka közti idő legalább 33 ms
     akkor is, ha a képkocka 5 ms alatt elkészül. A minta ezért a világ-képkockát rajzoló rAF-től a KÖVETKEZŐ rAF-ig tart
     (GA.raf a draw() elejéről): ez a képkocka valódi költsége (a következő vsync-re kerekítve), korláttól függetlenül;
   • az ablakok és az összevetés helyzet szerint külön: zuhanás (NET.falling) / egyéb. Az összevető Canvas2D-mérés csak ugyanabban
     a helyzetben számít, ahol a Pixi lassú volt; ha a helyzet FT_PMAX képkockán belül nem jön vissza, a mérés megszakad (nem számít próbának);
   • FT_N 120 -> 60, hogy egy zuhanáson belül is döntés szülessen.
   Képkockánként nincs foglalás: csak számok (a döntés szövege egyszer, a váltáskor készül). */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('gfxauto');
const D=W.GWDATA;
const GA={ph:0,// 0: figyel (Pixi) · 1: összevető mérés (Canvas2D) · 2: kész (ebben az indításban nem mér többet)
 last:0,n:0,sum:0,warm:D.FT_WARM,/* az indulás utáni képkockák (textúra-feltöltés, sütés) nem számítanak */hold:0,cool:0,tries:0,pm:0,cm:0,res:'',
 ws:0,/* az aktuális ablak helyzete (0 egyéb, 1 zuhanás) */psit:0,/* az összevetés helyzete */pw:0,/* az összevetés eddigi hossza */lm:0,/* az utolsó lezárt ablak átlaga */ab:0,/* megszakított összevetések */
 rafOn:false,pend:0,pts:0,px:false,sit:0,
 now(){const p=W.performance;return p&&p.now?p.now():Date.now()},
 // célperiódus (ms): 60 fps; csak a kézi 30 fps-beállítás emeli (az Auto mód 30 fps-es tartaléka NEM – épp azt kell kimérni)
 period(){let f=null;try{f=S.set.fps}catch(e){f=null}return f===30?1000/30:1000/D.FT_FPS},
 reset(){GA.n=0;GA.sum=0},
 // egy világ-képkocka: ms = a képkocka költsége, px = a Pixi rajzolta-e a világot, sit = helyzet (1 zuhanás, 0 egyéb)
 sample(ms,px,sit){const G=W.GFX;if(!G||GA.ph===2)return;
  if(!(ms>0)||ms>D.FT_GAP_MS){return}
  const d=W.document;if(d&&d.hidden)return;
  const q=ms<D.FT_CLAMP_MS?ms:D.FT_CLAMP_MS,s=sit===1?1:0;
  if(GA.ph===0){if(G.state!=='run'||!px){GA.reset();GA.hold=0;GA.warm=D.FT_WARM;return}
   if(GA.cool>0){GA.cool--;return}if(GA.warm>0){GA.warm--;return}
   if(s!==GA.ws){GA.ws=s;GA.reset();GA.hold=0}
   GA.sum+=q;GA.n++;if(GA.n<D.FT_N)return;const m=GA.sum/GA.n;GA.lm=m;GA.reset();
   if(m>GA.period()*D.FT_TRIG){GA.hold++;if(GA.hold>=D.FT_HOLD){GA.pm=m;GA.hold=0;GA.ph=1;GA.psit=s;GA.pw=0;GA.warm=D.FT_PWARM;G.state='probe'}}else GA.hold=0;return}
  // összevető mérés: csak Canvas2D-képkocka számít, ugyanabban a helyzetben; ha a Pixi közben kiesett (környezetvesztés), megszakad
  if(G.state!=='probe'){GA.ph=0;GA.reset();GA.warm=D.FT_WARM;return}
  if(px)return;GA.pw++;if(GA.pw>D.FT_PMAX){GA.abort();return}
  if(s!==GA.psit)return;if(GA.warm>0){GA.warm--;return}
  GA.sum+=q;GA.n++;if(GA.n<D.FT_N)return;GA.cm=GA.sum/GA.n;GA.reset();GA.decide()},
 // a helyzet nem jött vissza időben: vissza a Pixire, próbának nem számít
 abort(){const G=W.GFX;GA.ab++;GA.reset();GA.ph=0;GA.cool=D.FT_COOL;GA.warm=D.FT_WARM;if(G&&G.state==='probe')G.state='run'},
 decide(){const G=W.GFX;GA.tries++;
  if(GA.cm<=GA.pm*D.FT_GAIN){GA.ph=2;GA.res='slow: '+L('képkocka','frame')+' Pixi '+GA.pm.toFixed(1)+' ms / Canvas2D '+GA.cm.toFixed(1)+' ms'+(GA.psit?L(' (zuhanás)',' (falling)'):'');G.state='run';G.fail(GA.res);return}
  G.state='run';GA.ph=GA.tries>=D.FT_TRIES?2:0;GA.cool=D.FT_COOL;GA.warm=D.FT_WARM},
 // a draw() elejéről, MINDEN rAF-nél (a kihagyottaknál is): ha az előző rAF világ-képkockát rajzolt, annak költsége = a két rAF közti idő
 raf(ts){GA.rafOn=true;if(W.GPUB&&GPUB.on){GA.pend=0;GA.pts=ts;return}/* v7.09: a (d) GPU-bontás alatt nincs motorváltás */if(GA.pend){GA.pend=0;GA.sample(ts-GA.pts,GA.px,GA.sit)}GA.pts=ts},
 // a 'world.front' eseményből: ebben a rAF-ben világ-képkocka készült
 front(){const N=W.NET;GA.px=!!(W.GW&&GW.on);GA.sit=N&&N.falling?1:0;if(GA.rafOn){GA.pend=1;return}GA.tick()},
 // tartalék (ha a draw() nem hívja a GA.raf-ot): a két világ-képkocka közti idő
 tick(){const t=GA.now(),ms=GA.last?t-GA.last:0;GA.last=t;GA.sample(ms,GA.px,GA.sit)}
};
const L=(hu,en)=>{try{return W.I18N&&I18N.lang==='en'?en:hu}catch(e){return hu}};
W.GA=GA;
if(W.on)W.on('world.front',()=>{try{GA.front()}catch(e){if(W.DBG)DBG.err='gfxauto: '+(e.message||e)}});
})(typeof window!=='undefined'?window:globalThis);
