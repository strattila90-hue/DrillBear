/* Drill Up – a jármű világítása: a lámpák a karosszérián ülnek (nem a fúrófejen).
   Elöl kinyíló és a futóműkereten ülő fényszórók, fúrás közben a két résfény a fúrófej mögött; hátul piros-fehér tolatólámpa hátrafelé,
   a hasán és a tetején oldalsó munkalámpák, amelyek a járat falát/padlóját/mennyezetét világítják meg. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('vlight');
const P0={rear:[-13,-.6],sideTop:[-7.4,-1.64],sideBot:[-6.05,1.6]};/* a lámpák helye a régi rajzon */
const VL={
 // a világítás kizárólag a generátorról működik: bekapcsolt generátor = fény (fokozatosan gyullad), nincs generátor = sötét lámpák
 _g:1,gl(dt){const t=W.GEN?(GEN.running()?1:0):1;VL._g+=(t-VL._g)*Math.min(1,(dt||.016)*(t?3:6));if(Math.abs(t-VL._g)<.004)VL._g=t;return VL._g},
 // lámpa-helyek a gép méteres koordinátáiban (x: előre +, y: lefelé +)
 P:{front:[-1.71,-2.26],frontLow:[-1.72,2.37],rear:[-13,-.6],sideTop:[-7.4,-1.64],sideBot:[-6.05,1.6]},
 /* v8.02: a két első fényszóró helye a futómű állásából (data/undercarriage.js LAMP): a felszínen a kinyíló karon és a sárvédő orrán, fúrás közben
    a két résfény a fúrófej mögött, amely a löketével együtt mozog. Hívja: index.html mach(), a fő gépnél. */
 u:1,upd(o){const G=W.UCG;if(!G)return;const L=W.TBM&&Number.isFinite(TBM.L)?TBM.L:0,d=o.dep||0,st=Number.isFinite(o.stroke)?o.stroke:0,P=VL.P;VL.u=G.lamp(L);G.lens(P.front,0,L,d);G.lens(P.frontLow,1,L,d);if(VL.u<.5){P.front[0]+=st;P.frontLow[0]+=st}VL.pb=!!(W.GMACH&&GMACH.on&&W.PBD&&PBD.on());if(VL.pb)PBD.lamps(P,VL.u);else for(let i=0;i<2;i++){P.rear[i]=P0.rear[i];P.sideTop[i]=P0.sideTop[i];P.sideBot[i]=P0.sideBot[i]}},pb:false,
 // a rajz: lámpatest (render/machlamp.js) + fény a karosszérián (a mach() végén)
 /* v6.14: három rétegű gép – MLAY.cur 1: csak a fénykör (a statikus testre, összeadva), 2: a lencse + a fénykör a mozgó részekre (csak a meglévő képpontokra) */
 mach(x,o){const on=!!o.lit,P=VL.P,ML=W.MLAY?MLAY.cur:0,B=W.MLAMP;x.save();
  if(VL.pb){/* v8.71: a hátsó, a felső és az alsó lámpa a festett testen van, a két fényszóró festett kép */if(VL.u>=.5){PBD.lamp(x,P.front,on,true);PBD.lamp(x,P.frontLow,on,false)}else if(B){B.front(x,0,P.front,on,VL.u);B.front(x,1,P.frontLow,on,VL.u)}}else if(B&&ML!==1){B.front(x,0,P.front,on,VL.u);B.front(x,1,P.frontLow,on,VL.u);B.rear(x,P.rear);B.bar(x,P.sideTop,on);B.bar(x,P.sideBot,on)}
  if(on){if(ML!==1){VL.halo(x,P.front,.6,0,ML);VL.halo(x,P.frontLow,.5,0,ML)}/* az első lámpák mozognak: nem a statikus rétegbe valók */VL.halo(x,P.rear,.6,1,ML);VL.halo(x,P.sideTop,.45,0,ML);VL.halo(x,P.sideBot,.45,0,ML)}
  x.restore()},
 halo(x,p,r,red,ML){x.globalCompositeOperation=ML===2||W.JTN&&JTN.baking?'source-atop':'lighter';const g=x.createRadialGradient(p[0],p[1],0,p[0],p[1],r);g.addColorStop(0,red?'rgba(255,60,40,.4)':'rgba(255,240,190,.3)');g.addColorStop(1,'rgba(255,220,150,0)');x.fillStyle=g;x.beginPath();x.arc(p[0],p[1],r,0,7);x.fill();x.globalCompositeOperation='source-over'},
 // a megvilágítás: kúpok + izzás (a gép képernyőn lévő pontjaival)
 light(c){if(W_gone())return;const{lw,lamp,CN,GL,fc,cA,sA,dr,eL,ts}=c,P=VL.P,fl=(window.DMG&&S.hp<30)?(.55+.45*Math.abs(Math.sin(ts/170))):1,e=eL*fl;
  const hx=fc*cA,hy=fc*sA,px=hy,py=-hx;                        // haladási irány és a rá merőleges ("fent" a gép felől)
  const at=p=>lw(p[0],p[1]);
  // elöl: két fényszóró előre (egy magasabb, egy alacsonyabb), a fúrófej fölött/mögött
  let[a,b]=at(P.front);CN.push({x:a,y:b,dx:hx,dy:hy,len:(dr?60:210)*e,s:.46});lamp(a,b,dr?70:85,.6*e);GL.push({x:a,y:b,r:55,c:'255,225,150',i:.12*e});
  [a,b]=at(P.frontLow);CN.push({x:a,y:b,dx:hx,dy:hy,len:(dr?40:140)*e,s:.5});lamp(a,b,60,.4*e);
  // hátul: tolatólámpa hátrafelé
  [a,b]=at(P.rear);const hid=!!(window.JKT&&JKT.sealed());/* v8.20: zárt páncélnál a tolatólámpa takarásban van, csak a résablakok szórt fénye marad */if(!hid){CN.push({x:a,y:b,dx:-hx,dy:-hy,len:(dr?45:120)*e,s:.55});GL.push({x:a,y:b,r:45,c:'255,70,50',i:.12*e})}lamp(a,b,70,.5*e);
  // oldalra: munkalámpák a tetőről és a hasról – a járat falát/padlóját/mennyezetét világítják (a haladásra merőlegesen)
  [a,b]=at(P.sideTop);CN.push({x:a,y:b,dx:px,dy:py,len:38*e,s:.6});lamp(a,b,50,.4*e);
  [a,b]=at(P.sideBot);CN.push({x:a,y:b,dx:-px,dy:-py,len:34*e,s:.6});lamp(a,b,64,.6*e);/* v8.02: a két apró haslámpa fénye is ebben */
  // a test fedélzeti fénye (az ablakok és a fülke) – ez volt a régi "motortér" lámpa
  [a,b]=lw(-6.9,-.75);lamp(a,b,50,.3*e)}
};
function W_gone(){return !!(W.DMG&&DMG.gone())}// a megsemmisült gép nem világít
W.VL=VL;
})(typeof window!=='undefined'?window:globalThis);
