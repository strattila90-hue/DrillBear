/* Drill Up – v7.24 A2: a pálya felszíni oldalhatára – jelzés és pontos megállás (adatok: data/edge.js).
   • Csak a felszínen (S.depth < SURF_M): 150 m-től borostyán, 50 m-től vörös jelző a raktár-jelző alatt; a határon „fordulj vissza”.
     A jelző nem villog és nem lüktet (Nyugodt képnél sem).
   • A felszínen határoszlop és vörös-fehér sorompó x ±X_M-nél (a világban, csak ha a képen van).
   • Pontos megállás: a mozgáslépés (index.html step) vízszintes hossza kifelé legfeljebb a határig tart – a gép a vonalon áll meg,
     sérülés, büntetés és üzemanyag-veszteség nélkül; befelé (és függőlegesen) azonnal indulhat. A volcano.js visszarántása biztonsági háló marad.
   • A felszínről induló merülő ív (js/arc.js) nem indul, ha a sekély része a határon túlra érne – ilyenkor egyenesen merül.
   • Föld alatt nincs határ. Rajzolás allokáció nélkül: a feliratok csak változáskor épülnek újra. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('edge');
const D=W.EDGEDATA;
const L=(hu,en)=>{try{return W.I18N&&I18N.lang==='en'?en:hu}catch(e){return hu}};
const COL=['#f2eadb','#f0b030','#ff5a3a'],BRD=['rgba(255,255,255,.18)','rgba(240,176,48,.75)','rgba(255,90,58,.95)'],
 PW=150,PH=24,GAP=6,RED='#d8362a',WHITE='#f4efe6',DARK='rgba(20,14,10,.55)';
const EDG={hit:false,msgT:-1e9,lv:0,b:-1,lang:'',txt:'',on:false,mw:true,w:PW,r:{x:0,y:0,w:PW,h:PH},
 surf(){return typeof S!=='undefined'&&!!S&&Number.isFinite(+S.depth)&&S.depth<D.SURF_M},
 dist(){return D.X_M-Math.abs(+S.x)},
 lvl(d){return d<=D.RED_M?2:d<=D.WARN_M?1:0},
 /* index.html step(): a felszínen kifelé a vízszintes lépés legfeljebb a határig; dx = a lépés vízszintes iránya */
 cap(dist,dx){EDG.hit=false;if(!dx||!(dist>=0)||!EDG.surf())return dist;const x=+S.x;if(!Number.isFinite(x)||dx*x<0)return dist;
  const room=D.X_M-Math.abs(x);if(room<=dist){EDG.hit=true;return room>0?room:0}return dist},
 /* a lépés után, ha a határba ért: megállás a vonalon (sérülés és büntetés nélkül) */
 stop(){EDG.hit=false;if(typeof S==='undefined'||!S)return;if(S.st!=='idle'){S.st='idle';S.mode=''}EDG.say()},
 say(){const t=Date.now();if(t-EDG.msgT<D.MSG_S*1e3)return;EDG.msgT=t;if(typeof toast==='function')toast('{i:mountain} A pálya széle – tovább nem lehet menni a felszínen.')},
 /* js/arc.js: a felszínről induló merülő ív sekély része a határon belül marad-e (legs: [irány, hossz]) */
 arcOk(x,legs,cur){if(cur!=='L'&&cur!=='R')return true;let h=0;for(let i=0;i<legs.length;i++)if(legs[i][0]===cur)h+=+legs[i][1]||0;return Math.abs(x+(cur==='R'?h:-h))<=D.X_M},
 /* a felirat csak a STEP_M lépés, a fokozat vagy a nyelv változásakor épül újra */
 label(d,lv){const b=d<=0?0:Math.ceil(d/D.STEP_M)*D.STEP_M,lg=W.I18N?I18N.lang:'hu';if(b===EDG.b&&lv===EDG.lv&&lg===EDG.lang)return;EDG.b=b;EDG.lv=lv;EDG.lang=lg;
  EDG.txt=d<=0?L('Pálya széle – fordulj vissza','Map edge – turn back'):L('Pálya széle: ','Map edge: ')+b+' m';EDG.mw=true},
 /* HUD: a raktár-jelző alatt (ha az rejtve, a bal felső sarokban) */
 hud(V){EDG.on=false;if(!V||!V.x||!EDG.surf()||(W.CIN&&CIN.on))return;const d=EDG.dist(),lv=EDG.lvl(d);if(!lv)return;EDG.label(d,lv);const x=V.x;
  let X=GAP,Y=58;if(W.CG&&CG.on&&CG.r){X=CG.r.x;Y=CG.r.y+CG.r.h+GAP}const r=EDG.r;r.x=X;r.y=Y;EDG.on=true;
  x.save();x.font='bold 12px "JetBrains Mono",ui-monospace,monospace';if(EDG.mw){EDG.mw=false;let tw=0;try{tw=+x.measureText(EDG.txt).width||0}catch(e){tw=0}EDG.w=Math.max(PW,Math.ceil(tw)+16)}/* a felirat szélessége csak változáskor mérődik */
  const PWx=EDG.w;r.w=PWx;x.fillStyle='rgba(8,10,12,.66)';x.strokeStyle=BRD[lv];x.lineWidth=lv===2?1.6:1;x.beginPath();if(x.roundRect)x.roundRect(X,Y,PWx,PH,6);else x.rect(X,Y,PWx,PH);x.fill();x.stroke();
  x.textAlign='left';x.textBaseline='middle';x.fillStyle=COL[lv];x.fillText(EDG.txt,X+8,Y+PH/2+.5);x.restore()},
 /* a világban: határoszlop és sorompó a felszínen (world.back: a járatok után, a felszíni tárgyak és a gép előtt) */
 world(V){if(!V||!V.x||!V.SX||!(V.K>0)||!Number.isFinite(V.Ys))return;const x=V.x,K=V.K,Ys=V.Ys,ph=D.POST_H_M*K;if(Ys<-10||Ys-ph>V.h+10)return;
  for(let sd=-1;sd<=1;sd+=2){const X=V.SX(sd*D.X_M),bl=D.BAR_L_M*K;if(!Number.isFinite(X)||X<-bl-20||X>V.w+bl+20)continue;
   const pw=Math.max(2,D.POST_W_M*K),n=D.BANDS,bh=ph/n;x.fillStyle=DARK;x.fillRect(X-pw/2+1,Ys-ph+1,pw,ph);
   for(let i=0;i<n;i++){x.fillStyle=i%2?WHITE:RED;x.fillRect(X-pw/2,Ys-ph+i*bh,pw,bh+.5)}
   const by=Ys-D.BAR_Y_M*K,bt=Math.max(2,D.BAR_T_M*K),m=D.STRIPES,sw=bl/m,x0=sd>0?X-bl:X;
   for(let i=0;i<m;i++){x.fillStyle=i%2?WHITE:RED;x.fillRect(x0+i*sw,by-bt/2,sw+.5,bt)}}}
};
W.EDG=EDG;
if(W.on){on('hud',V=>{try{EDG.hud(V)}catch(e){if(W.DBG)DBG.err='edge: '+(e.message||e)}});on('world.back',V=>{try{EDG.world(V)}catch(e){if(W.DBG)DBG.err='edge: '+(e.message||e)}})}
})(typeof window!=='undefined'?window:globalThis);
