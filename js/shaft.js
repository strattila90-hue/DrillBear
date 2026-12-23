/* Drill Up – a járat (akna) vezeti a gépet esés közben.
   • Falvezetés: az akna 4,4 m széles, a gép ~3,7 m: a falak a gépet az akna tengelyére terelik (az x lassan a tengelyhez simul).
   • Imbolygás és súrlódás: a falhoz csapódva a gép kissé megbillen (csillapodó lengés), szikrázik és csikorog; a sebességgel nő.
   • Dugattyú-hatás: a szűk aknában a gép alatti levegő nem tud kitérni, ezért a fékező légellenállás többszörös (tunnels.js: PIS).
   Egyszerűsített modell, de a viselkedés iránya valós: szűk aknában lassabban zuhan, és a fal tartja. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('shaft');
const SH={sw:0,sv:0,t:0,cl:0,
 /* a gépet vezető függőleges akna tengelye (x), ha van: a legközelebbi, legalább MIN_M hosszú. v7.45: a kanyarok lépcsős ívének rövid darabjai nem
    számítanak – a gép egyenesen esik az akna aljáig, és ott egyenesen fúr tovább (korábban a régi kanyart követve oldalra csúszott) */
 MIN_M:4.4,ax:null,ad:0,near(g){if(g[0]===g[2]&&Math.abs(g[3]-g[1])>=SH.MIN_M&&NET.hit(g,S.x,S.depth,0)){const d=Math.abs(g[0]-S.x);if(d<SH.ad){SH.ad=d;SH.ax=g[0]}}return false},
 axis(){if(!W.NET||typeof S==='undefined')return null;SH.ax=null;SH.ad=1e9;NET.each(S.x,S.depth,SH.near);return SH.ax},
 step(dt){if(!W.NET||typeof S==='undefined')return;
  const f=NET.falling,sp=f?Math.min(1,NET.vz/30):0;
  if(f){const ax=SH.axis();if(ax!==null)S.x+=(ax-S.x)*Math.min(1,dt*5);
   // lengés: csillapodó rugó + a falak lökései a sebességgel arányosan
   SH.t-=dt;if(SH.t<=0&&sp>.12){SH.t=.25+Math.random()*.5*(1.2-sp);SH.sv+=(Math.random()<.5?-1:1)*(.05+.12*sp);SH.hit(sp)}}
  SH.sv+=(-SH.sw*60-SH.sv*7)*dt;SH.sw+=SH.sv*dt;SH.sw=Math.max(-.07,Math.min(.07,SH.sw));
  if(!f&&Math.abs(SH.sw)<.001&&Math.abs(SH.sv)<.01){SH.sw=0;SH.sv=0}
  NET.sw=SH.sw;NET.sv=SH.sv},
 // egy falérintés: szikra az érintett oldalon, csikorgás
 hit(sp){try{if(typeof pr!=='undefined'&&Array.isArray(pr)&&sp>.15){const side=SH.sv>0?1:-1;for(let i=0;i<3+(sp*5|0);i++)PP.s(pr,'sp',S.x+side*1.7,S.depth-1+Math.random()*3,-side*(1+Math.random()*3),(Math.random()-.5)*4,.3+Math.random()*.4)}
   if(W.clank&&Date.now()-SH.cl>350&&sp>.3){SH.cl=Date.now();clank(.15+.25*sp)}}catch(e){}}};
W.SH=SH;
if(W.on)on('frame',dt=>{try{SH.step(Math.min(dt,.1))}catch(e){DBG.err='shaft: '+(e.message||e)}});
})(typeof window!=='undefined'?window:globalThis);
