/* DrillUp Core Quest – csörlős felhúzás (WIN).
   A föld alól a gép nem fúr / nem fordul felfelé, és nem járja végig a bejárt utat: v8.12: kizárólag a [home] (HAZA) gombra
   a mentődaru leengedi a drótkötelet, a horog a gép farkát fogja meg, és a gépet ott, ahol van, függőlegesen, orral lefelé lógva
   felhúzza a terep felszínére (dombon is). Fent a daru a hidraulikus felállítóval vízszintesre forgatja és lefekteti; a [home] innen a felszínen vezet haza.
   • v7.57: rövid átmenet bármilyen mélyről (data/hoist.js, core/game/hoist.js): a kötél megrántja és emeli a gépet, a kép elsötétül, és a gép
     már a felszínen fekszik le, miközben kivilágosodik (együtt kb. 2,5 s). Sekélyről a felhúzás végig látszik.
   • A csörlőt a bázis hajtja: nem fogy üzemanyag.
   • A rakomány a gépen marad (a Depóban eladható). A bejárt alagutak megmaradnak.
   • Rajz: két szálas acélkötél a farok fölött egyenesen felfelé (a daru gerendájáig, vagy a kép tetejéig), horog, csigatest. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('winch');
const D=W.HOISTDATA,C=W.HOISTC,O={up:0,a:0,p:0,end:false};
const WIN={seq:null,dk:0,
 on(){if(WIN.seq&&typeof S!=='undefined'&&!(S.win&&S.st==='H'))WIN.seq=null;if(WIN.post&&typeof S!=='undefined'&&S.st!=='H')WIN.post=0;return !!WIN.seq||!!WIN.post},
 // indítás: true = átvette az irányítást
 start(){try{if(typeof S==='undefined'||!(S.depth>0)||WIN.seq)return !!WIN.seq;if(W.NET&&NET.falling)return false;
  const g=W.TER?TER.ground(S.x):0;
  // völgyben a gép már a terep felszínén (vagy fölötte) van: nincs mit húzni, csak a viszonyítási szint igazodik
  if(S.depth<=g+.01){S.depth=0;try{if(W.HILL){HILL.e0=HILL.E(S.x);S.e0=+HILL.e0.toFixed(3);HILL._fz=false}}catch(e){}WIN.trail();S.st='idle';S.mode='';return true}
  const dist=Math.max(0,S.depth-g),dur=C.dur(dist)*1000;WIN.dk=0;
  WIN.seq={t0:Date.now(),dur,x0:S.x,d0:S.depth,g,p:0};S.win=1;WIN.post=0;
  try{if(W.ARC)ARC.pl=null}catch(e){}
  // a gép a horgon orral lefelé lóg: a "D" irány képe (függőleges, a fej lent)
  S.tr=[['U',S.depth]];S.st='H';S.mode='';if(W.HYD)HYD.pose=1;
  try{aInit()}catch(e){}WIN.snd(dur/1000);
  return true}catch(e){WIN.seq=null;return false}},
 snd(d){try{if(typeof hiss==='function')hiss(.35);if(typeof clank==='function')clank(.55);if(W.MX&&MX.hum)MX.hum(70,120,Math.min(9,d),.1,9,.2)}catch(e){}},
 // a step() elején hívja: igaz = a csörlő mozgatja a gépet
 step(dt){let q=WIN.seq;
  // új játék / mentés betöltése a csörlőzés közben: a régi sorozat eldobása (ne írja felül az új állapotot)
  if(q&&!(S.win&&S.st==='H')){WIN.seq=null;q=null}
  // mentésből visszatöltve (a csörlőzés közben bezárt játék): onnan folytatja, ahol a gép van
  if(!q&&S.win){if(S.st==='H'&&S.depth>0){S.win=0;WIN.start();q=WIN.seq}else if(S.depth<=0){S.win=0;if(S.st==='H'){S.tr=[];S.st='idle';S.mode=''}}}
  // lefektetés (a hidraulikus felállító visszafelé): a végén a gép ott áll a felszínen, a hazaút a felszínen vezet
  if(!q&&WIN.post&&S.st!=='H')WIN.post=0;
  if(!q&&WIN.post){const hq=W.HYD&&HYD.seq;if(hq&&(Date.now()-hq.t0)/hq.dur<1)return false;if(hq)HYD.finish();WIN.done();return true}
  if(!q)return false;C.rise((Date.now()-q.t0)/1000,q.d0-q.g,O);q.p=O.p;
  S.mode='';S.depth=q.d0-O.up;S.x=q.x0;if(S.tr[0])S.tr[0][1]=Math.max(0,S.depth);
  if(O.end){WIN.seq=null;S.win=0;if(W.FAR&&FAR.home())q.x0=0;S.x=q.x0;S.depth=0;WIN.dk=O.a;
   // a viszonyítási szint a terephez igazodik (mint amikor a járat kiér a felszínre)
   try{if(W.HILL){HILL.e0=HILL.E(S.x);S.e0=+HILL.e0.toFixed(3);HILL._fz=false}}catch(e){}
   WIN.jump(O.a);WIN.trail();try{if(typeof clank==='function')clank(.6);if(typeof hiss==='function')hiss(.3)}catch(e){}
   if(W.HYD&&HYD.enabled()){HYD.pose=1;HYD.start(-1,D.T_LAY*1000);WIN.post=1}else{if(W.HYD)HYD.pose=0;WIN.done()}}
  return true},
 post:0,
 // a teljes sötétben a kamera is a felszínre ugrik (sekélyről követi a gépet)
 jump(a){if(!(a>0))return;try{rx=S.x;ry=S.depth;pSX=S.x;pSY=S.depth}catch(e){}if(W.DRIG&&DRIG.warm)DRIG.warm()/* a Depó képe most készül el, ha kell */},
 // a kép sötétsége: emeléskor a menetből, a felszínen fogyó számlálóból (sosem ragad be)
 dark(){return WIN.seq?(WIN.seq.d0-WIN.seq.g>D.SHORT_M?O.a:0):C.light(WIN.dk)},
 shade(V){if(WIN.dk>0&&!(W.PAU&&PAU.held))WIN.dk=Math.max(0,WIN.dk-(V.dt>0?V.dt:0)/D.T_IN);const a=WIN.dark();if(!(a>.003))return;const x=V.x,c=x.canvas;x.save();if(x.setTransform)x.setTransform(1,0,0,1,0,0);x.globalAlpha=a;x.fillStyle='#050608';x.fillRect(0,0,c&&c.width||V.w,c&&c.height||V.h);x.restore()},
 // a felszíni hazaút (a lefektetés előtt beállítva, így megszakítás / újratöltés után is megvan)
 trail(){const X=W.PAD?PAD.X:0,d=S.x-X;S.tr=Math.abs(d)>.5?[[d>0?'R':'L',Math.abs(d)]]:[]},
 done(){WIN.post=0;WIN.trail();const d=S.x-(W.PAD?PAD.X:0);S.st='idle';S.mode='';
  try{msg(S.tr.length?'{i:hook} A gép a felszínen – a {i:home} innen a felszínen vezet haza ('+Math.round(Math.abs(d))+' m).':'{i:sun} Hazaértél a bázisra!')}catch(e){}},
 // rajz: kötél a farok fölött függőlegesen fel (a daru gerendájáig, ha látszik), horog a farkon
 draw(V){const q=WIN.seq;if(!q||!V.lw)return;const x=V.x,K=V.K||10,t=V.lw(-13.5,0),top=-20;
  x.save();x.lineCap='round';
  x.strokeStyle='#15171a';x.lineWidth=Math.max(1.2,K*.12);x.beginPath();x.moveTo(t[0]-K*.15,top);x.lineTo(t[0]-K*.15,t[1]-K*1.3);x.moveTo(t[0]+K*.15,top);x.lineTo(t[0]+K*.15,t[1]-K*1.3);x.stroke();
  x.strokeStyle='rgba(220,226,232,.55)';x.lineWidth=Math.max(.6,K*.04);x.setLineDash([K*.25,K*.2]);x.lineDashOffset=(V.ts||0)/18;x.beginPath();x.moveTo(t[0]-K*.15,top);x.lineTo(t[0]-K*.15,t[1]-K*1.3);x.stroke();x.setLineDash([]);
  // csigatest + horog a farkon
  x.fillStyle='#e0a800';x.fillRect(t[0]-K*.45,t[1]-K*1.6,K*.9,K*.55);x.fillStyle='#1a1a1a';x.fillRect(t[0]-K*.45,t[1]-K*1.25,K*.9,K*.12);
  x.strokeStyle='#2b2d31';x.lineWidth=Math.max(1,K*.14);x.beginPath();x.arc(t[0],t[1]-K*.75,K*.32,-Math.PI*.1,Math.PI*1.1);x.stroke();
  x.restore()}
};
W.WIN=WIN;
if(W.on)on('hud',V=>{try{WIN.shade(V)}catch(e){WIN.dk=0}});
if(W.on)on('world.front',V=>{try{WIN.draw(V)}catch(e){if(W.DBG)DBG.err='winch: '+(e.message||e)}});
})(typeof window!=='undefined'?window:globalThis);
