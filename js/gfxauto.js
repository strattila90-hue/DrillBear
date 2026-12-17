/* Drill Up – automatikus motorválasztás a teljes képkockaidő alapján (v7.04, a zuhanáskori akadás gyökéroka).
   A Pixi „composite” módja képkockánként visszamásolja a WebGL-képet a Canvas2D-pufferbe. A beillesztés hívása valódi GPU-n
   gyors, a várakozás a képkocka végén jelentkezik, ezért a GW.slow() (csak a drawImage ideje) nem látja. Itt a világ-képkockák
   közti valós időt mérjük: ha a Pixi-ablakok átlaga tartósan a célperiódus fölött van, egy rövid összevető mérés következik
   ugyanazon a helyen Canvas2D-vel (GFX.state='probe': a Pixi életben marad, de minden Pixi-ág kimarad). Ha a Canvas2D legalább
   FT_GAIN-nyit gyorsabb, végleges tartalék (GFX.fail, az ok a Diagnosztikában); különben vissza a Pixire, és FT_COOL-ig nincs újabb.
   Képkockánként nincs foglalás: csak számok (a döntés szövege egyszer, a váltáskor készül). */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('gfxauto');
const D=W.GWDATA;
const GA={ph:0,// 0: figyel (Pixi) · 1: összevető mérés (Canvas2D) · 2: kész (ebben az indításban nem mér többet)
 last:0,n:0,sum:0,warm:D.FT_WARM,/* az indulás utáni képkockák (textúra-feltöltés, sütés) nem számítanak */hold:0,cool:0,tries:0,pm:0,cm:0,res:'',
 now(){const p=W.performance;return p&&p.now?p.now():Date.now()},
 period(){const M=W.MOB;let p=0;try{p=M&&M.period?+M.period():0}catch(e){p=0}return p>0?p:1000/60},
 reset(){GA.n=0;GA.sum=0},
 // egy világ-képkocka: ms = az előző világ-képkocka óta eltelt idő, px = ebben a képkockában a Pixi rajzolta-e a világot
 sample(ms,px){const G=W.GFX;if(!G||GA.ph===2)return;
  if(!(ms>0)||ms>D.FT_GAP_MS){return}
  const d=W.document;if(d&&d.hidden)return;
  const q=ms<D.FT_CLAMP_MS?ms:D.FT_CLAMP_MS;
  if(GA.ph===0){if(G.state!=='run'||!px){GA.reset();GA.hold=0;GA.warm=D.FT_WARM;return}
   if(GA.cool>0){GA.cool--;return}if(GA.warm>0){GA.warm--;return}
   GA.sum+=q;GA.n++;if(GA.n<D.FT_N)return;const m=GA.sum/GA.n;GA.reset();
   if(m>GA.period()*D.FT_TRIG){GA.hold++;if(GA.hold>=D.FT_HOLD){GA.pm=m;GA.hold=0;GA.ph=1;GA.warm=D.FT_PWARM;G.state='probe'}}else GA.hold=0;return}
  // összevető mérés: csak Canvas2D-képkocka számít; ha a Pixi közben kiesett (környezetvesztés), megszakad
  if(G.state!=='probe'){GA.ph=0;GA.reset();GA.warm=D.FT_WARM;return}
  if(px)return;if(GA.warm>0){GA.warm--;return}
  GA.sum+=q;GA.n++;if(GA.n<D.FT_N)return;GA.cm=GA.sum/GA.n;GA.reset();GA.decide()},
 decide(){const G=W.GFX;GA.tries++;
  if(GA.cm<=GA.pm*D.FT_GAIN){GA.ph=2;GA.res='slow: '+L('képkocka','frame')+' Pixi '+GA.pm.toFixed(1)+' ms / Canvas2D '+GA.cm.toFixed(1)+' ms';G.state='run';G.fail(GA.res);return}
  G.state='run';GA.ph=GA.tries>=D.FT_TRIES?2:0;GA.cool=D.FT_COOL;GA.warm=D.FT_WARM},
 // a 'world.front' eseményből: a két világ-képkocka közti idő (a menü/depó szünete a FT_GAP_MS-en túl nem minta)
 tick(){const t=GA.now(),ms=GA.last?t-GA.last:0;GA.last=t;GA.sample(ms,!!(W.GW&&GW.on))}
};
const L=(hu,en)=>{try{return W.I18N&&I18N.lang==='en'?en:hu}catch(e){return hu}};
W.GA=GA;
if(W.on)W.on('world.front',()=>{try{GA.tick()}catch(e){if(W.DBG)DBG.err='gfxauto: '+(e.message||e)}});
})(typeof window!=='undefined'?window:globalThis);
