/* Drill Up – M.E.D.V.E. ipari komplexum (2. szakasz): Személyzeti épület és Energetikai központ.
   Személyzet (S.crew = {m,f,g}: 0/1): egyszeri felvételi díj, tartós hatás –
     Gépész: páncéljavítás −20%; Üzemanyag-mester: üzemanyagár −10%; Geológus: az SG-3 25%-kal gyorsabban fúr.
   Energetikai központ: a bázis energiarendszere – generátor be/ki, trafó-fejlesztés, minden világítás egyszerre. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('complex2');
const ST={x:143,w:15,h:8.6},EN={x:161,w:22,h:10.5};
const CREW={
 DEF:{m:{n:'Gépész',e:'{i:wrench}',c:5e5,fx:'páncéljavítás −20%'},f:{n:'Üzemanyag-mester',e:'{i:fuel}',c:4e5,fx:'üzemanyagár −10%'},g:{n:'Geológus',e:'{i:rock}',c:1.5e6,fx:'SG-3 fúrási tempó +25%'}},
 st(){const c=S.crew=(S.crew&&typeof S.crew==='object')?S.crew:{};for(const k in CREW.DEF)c[k]=c[k]?1:0;return c},
 has(k){try{return !!CREW.st()[k]}catch(e){return false}},
 mul(id){return id==='ws'&&CREW.has('m')?.8:id==='fu'&&CREW.has('f')?.9:1},
 core(){return CREW.has('g')?1.25:1},
 hire(k){const d=CREW.DEF[k];if(!d||CREW.has(k))return false;if(typeof base==='function'&&!base()){toast('Felvenni csak a bázison lehet.');return false}if(S.cash<d.c){toast('Nincs elég pénz ('+nf(d.c,0)+' Ft).');return false}
  S.cash-=d.c;CREW.st()[k]=1;try{msg(d.e+' Felvetted: '+d.n+' – '+d.fx+'.')}catch(e){}try{save()}catch(e){}return true}};
W.CREW=CREW;
// a kedvezmények a felszíni épületek kedvezményével szorzódnak
function hook(){if(W.SRF&&!SRF._crew){const od=SRF.disc;SRF.disc=id=>od(id)*CREW.mul(id);SRF._crew=1}}
hook();

// ---------- rajz (prémium: tégla, acél, sárgaréz, árnyalt üveg; napszakonként egyszer gyorsítótárazva) ----------
function stStatic(c,N){const L=W.CX.lib,{F,lg,hg,gshadow,ao,brick,glass,win,plaque,cornice,rail,rivets,pipeV,OL}=L,w=ST.w,h=ST.h;
 gshadow(c,-.4,w+.4);
 F(c,-.4,-.6,w+.8,.6,lg(c,-.6,0,['#9a9ea4','#5f636a','#3f4349']));F(c,-.4,-.6,w+.8,.05,'rgba(255,255,255,.45)');
 // téglahomlokzat, kőpárkányok, sarokpillérek
 brick(c,0,-h,w,h-.6,['#8a4a34','#5e2e20'],3);
 for(const px of[0,w-.45]){F(c,px,-h,.45,h-.6,lg(c,-h,-.6,['#6a6058','#4a423c']));for(let y=-h+.5;y<-.6;y+=.6)F(c,px,y,.45,.04,'rgba(0,0,0,.35)');F(c,px,-h,.06,h-.6,'rgba(255,255,255,.18)')}
 cornice(c,-.2,-4.45,w+.4,.4,['#a59c90','#6a625a']);
 // ---- földszint: öltöző (szekrénysor), bejárat előtetővel, étkező (asztalok)
 F(c,.6,-3.9,4.6,3.2,N?'#3a3026':'#1c2228');for(let i=0;i<6;i++){const lx=.75+i*.72;F(c,lx,-3.7,.62,2.7,lg(c,-3.7,-1,i%2?['#6a8a9a','#3f5a6a']:['#7a9aaa','#4a6a7a']));F(c,lx,-3.7,.62,.06,'rgba(255,255,255,.3)');for(let k=0;k<4;k++)F(c,lx+.12,-3.55+k*.08,.38,.03,'rgba(0,0,0,.45)');F(c,lx+.45,-2.6,.06,.22,'#d9b26a')}
 F(c,.6,-1,4.6,.3,'#5a4630');F(c,.6,-1,4.6,.05,'rgba(255,255,255,.2)'); // pad
 c.globalAlpha=N?.22:.4;glass(c,.6,-3.9,4.6,3.2,N);c.globalAlpha=1;F(c,.48,-4.02,4.84,.12,'#2a2e34');F(c,.48,-.82,4.84,.14,'#8d939b');for(const mx of[2.13,3.67])F(c,mx-.05,-3.9,.1,3.2,'#2a2e34');
 F(c,5.5,-4,2.8,3.4,'#1b1e23');glass(c,5.75,-3.75,1.1,3.05,N);glass(c,6.95,-3.75,1.1,3.05,N);F(c,6.86,-3.75,.09,3.05,'#2a2e34');F(c,6.55,-2.4,.06,.6,'#d9b26a');F(c,7.1,-2.4,.06,.6,'#d9b26a');
 c.fillStyle=lg(c,-4.25,-3.95,['#4a525c','#1e2329']);c.fillRect(5.1,-4.3,3.6,.32);F(c,5.1,-4.3,3.6,.05,'#c79a48');F(c,6.75,-3.98,.4,.08,N?'#fff1c4':'#9aa1aa');
 F(c,5.2,-.75,3.4,.15,'#8d939b');
 F(c,8.6,-3.9,5.8,3.2,lg(c,-3.9,-.7,N?['#5a3e22','#3a2814']:['#2a221c','#1c1612']));
 for(let i=0;i<3;i++){F(c,8.9+i*1.8,-3.55,.9,.6,N?'#c9a870':'#4a3e30');F(c,8.95+i*1.8,-3.5,.8,.5,N?'#e8d0a0':'#6a5a48')} // falikép / menütábla
 for(let i=0;i<3;i++){const tx=9+i*1.8;F(c,tx,-1.9,1.4,.15,lg(c,-1.9,-1.75,['#b08850','#6a4a2a']));F(c,tx,-1.9,1.4,.04,'rgba(255,255,255,.35)');F(c,tx+.1,-1.75,.12,1.05,'#3a2e24');F(c,tx+1.18,-1.75,.12,1.05,'#3a2e24');
  F(c,tx+.25,-2.05,.25,.15,'#e8e2d4');F(c,tx+.9,-2.08,.18,.18,'#c9562a')}
 F(c,9.2,-3.6,4.6,.5,'#1b1e23');c.fillStyle=lg(c,-3.55,-3.15,['#4a525c','#2b3036']);c.fillRect(9.25,-3.55,4.5,.4);c.fillStyle='rgba(0,0,0,.5)';c.font='bold .34px "Zilla Slab",Georgia,serif';c.textAlign='center';c.fillText('ÉTKEZŐ',11.53,-3.22);c.fillStyle=N?'#ffe2a8':'#e8c38a';c.fillText('ÉTKEZŐ',11.5,-3.25);
 c.globalAlpha=N?.2:.38;glass(c,8.6,-3.9,5.8,3.2,N);c.globalAlpha=1;F(c,8.48,-4.02,6.04,.12,'#2a2e34');F(c,8.48,-.82,6.04,.14,'#8d939b');for(const mx of[10.53,12.47])F(c,mx-.05,-3.9,.1,3.2,'#2a2e34');
 // ---- emelet: pihenő (kanapé, állólámpa) + irodák (asztalok, monitorok)
 F(c,.6,-7.6,6.6,2.9,lg(c,-7.6,-4.7,N?['#4a3826','#30241a']:['#22282f','#181c22']));F(c,1.2,-5.9,3.6,.8,'#8a3a2a');F(c,1.2,-5.9,3.6,.1,'rgba(255,255,255,.2)');F(c,1.2,-6.4,.35,1.3,'#7a3226');F(c,4.45,-6.2,.35,1.1,'#7a3226');
 F(c,5.42,-7.2,.08,2.3,'#2b3139');c.fillStyle=N?'#ffe6a8':'#c9a870';c.beginPath();c.moveTo(5.1,-7.1);c.lineTo(5.8,-7.1);c.lineTo(5.6,-7.5);c.lineTo(5.3,-7.5);c.fill();F(c,2,-7.3,1.6,1,N?'#5a7a4a':'#3a5a3a');F(c,2.08,-7.22,1.44,.84,N?'#8aa86a':'#4a6a4a');
 F(c,7.8,-7.6,6.6,2.9,lg(c,-7.6,-4.7,N?['#3a3428','#262218']:['#1b2430','#141a22']));
 for(let i=0;i<2;i++){F(c,8.3+i*3.1,-5.9,2.4,.15,'#6a737d');F(c,8.4+i*3.1,-5.75,.1,.9,'#3a3f46');F(c,10.5+i*3.1,-5.75,.1,.9,'#3a3f46');F(c,8.75+i*3.1,-6.95,1.2,.9,'#1b1e23');F(c,8.8+i*3.1,-6.9,1.1,.8,N?'#1f4a6a':'#0f1a26');F(c,9.3+i*3.1,-6.05,.1,.15,'#3a3f46');
  c.fillStyle='#0d0f12';c.beginPath();c.arc(10.4+i*3.1,-6.4,.2,0,7);c.fill();F(c,10.22+i*3.1,-6.22,.36,.5,'#0d0f12')}
 for(const[x0,x1]of[[.6,7.2],[7.8,14.4]]){c.globalAlpha=N?.2:.4;glass(c,x0,-7.6,x1-x0,2.9,N);c.globalAlpha=1;F(c,x0-.12,-7.72,x1-x0+.24,.12,'#2a2e34');for(let x=x0+1.65;x<x1-.1;x+=1.65)F(c,x-.05,-7.6,.1,2.9,'#2a2e34');F(c,x0,-6.55,x1-x0,.06,'#2a2e34');
  F(c,x0-.2,-4.7,x1-x0+.4,.15,'#a59c90');F(c,x0-.2,-4.7,x1-x0+.4,.04,'rgba(255,255,255,.5)')}
 // tábla
 plaque(c,2.4,-h+.12,10.2,.58,['#2f74c0','#163d70'],'SZEMÉLYZETI ÉPÜLET',.42,'#ffffff',N);
 // tető: attika, korlát, szellőzőház, kémény, víztartály
 cornice(c,-.25,-h-.35,w+.5,.4,['#a59c90','#5a524a']);rail(c,0,w,-h-.35,.75,'#c9ced3');
 F(c,12.25,-h-.6,1.1,.25,'#3a4048');c.strokeStyle='#5a626c';c.lineWidth=.06;c.beginPath();c.ellipse(12.8,-h-.7,.46,.18,0,0,7);c.stroke();
 brick(c,1.6,-h-1.9,.75,1.55,['#7a3e2a','#5a2a1c'],7);F(c,1.5,-h-2,.95,.14,'#4a4540');F(c,1.5,-h-2,.95,.04,'rgba(255,255,255,.3)');
 F(c,6.2,-h-1.55,.08,1.2,'#3a3f46');F(c,7.6,-h-1.55,.08,1.2,'#3a3f46');c.fillStyle=hg(c,5.9,8,['#4a5059','#9aa2ac','#3a4048']);c.fillRect(5.9,-h-2.25,2.1,.9);F(c,5.9,-h-2.25,2.1,.06,'rgba(255,255,255,.4)');rivets(c,6.1,7.9,-h-1.8,.45);
 pipeV(c,w-.2,-h,-.6,.18,['#8a929c','#4a5059','#2b3036'],2.2);
 ao(c,0,w,-.6,.8);ao(c,0,w,-4.45,.5);c.lineWidth=.1;c.strokeStyle=OL;c.strokeRect(0,-h,w,h-.6);
 // parkoló: aszfalt, két autó, P-tábla
 F(c,w+.4,-.15,6.4,.15,'#55595e');F(c,w+.4,-.15,6.4,.03,'rgba(255,255,255,.25)');F(c,w+3.25,-.15,.1,.15,'#e8e2d4');
 for(const[ox,col,dk]of[[w+.9,'#c9562a','#6a2410'],[w+3.6,'#2f6fb0','#14365e']]){c.fillStyle='rgba(0,0,0,.35)';c.beginPath();c.ellipse(ox+1.2,-.12,1.35,.12,0,0,7);c.fill();
  c.fillStyle=lg(c,-1.25,-.35,[col,dk]);c.beginPath();c.moveTo(ox,-.42);c.lineTo(ox,-.7);c.quadraticCurveTo(ox+.05,-.82,ox+.35,-.85);c.lineTo(ox+.55,-1.22);c.lineTo(ox+1.75,-1.22);c.lineTo(ox+2.05,-.85);c.quadraticCurveTo(ox+2.4,-.8,ox+2.42,-.6);c.lineTo(ox+2.42,-.42);c.closePath();c.fill();
  F(c,ox+.05,-.85,2.3,.05,'rgba(255,255,255,.35)');c.fillStyle=N?'#3a4450':lg(c,-1.15,-.88,['#d6ecfa','#5f88a8']);c.beginPath();c.moveTo(ox+.62,-.88);c.lineTo(ox+.75,-1.15);c.lineTo(ox+1.68,-1.15);c.lineTo(ox+1.92,-.88);c.fill();F(c,ox+1.17,-1.15,.06,.27,dk);
  F(c,ox+2.28,-.72,.14,.1,N?'#fff3c0':'#e8e2d4');F(c,ox,-.72,.1,.1,'#b02a20');
  for(const wx of[ox+.55,ox+1.85]){c.fillStyle='#121417';c.beginPath();c.arc(wx,-.25,.25,0,7);c.fill();c.fillStyle='#9aa1aa';c.beginPath();c.arc(wx,-.25,.12,0,7);c.fill()}}
 F(c,w+5.5,-2.6,.1,2.6,'#3a3f46');F(c,w+5.5,-2.6,.03,2.6,'rgba(255,255,255,.3)');plaque(c,w+5.12,-2.95,.86,.6,['#2f74c0','#163d70'],'P',.42,'#ffffff',0)}
function enStatic(c,N){const L=W.CX.lib,{F,R,lg,hg,hazard,rivets,bolt,gshadow,ao,brick,clad,glass,plaque,cornice,pipeH,pipeV,OL}=L,w=EN.w,h=EN.h;
 gshadow(c,-.4,w+.4);
 F(c,-.4,-.7,w+.8,.7,lg(c,-.7,0,['#9a9ea4','#5f636a','#3f4349']));F(c,-.4,-.7,w+.8,.05,'rgba(255,255,255,.45)');hazard(c,-.4,-.22,w+.8,.22);
 // ---- generátorház (bal): téglacsarnok, belátható gépterem
 brick(c,0,-h,10,h-.7,['#7a3a28','#4a2218'],11);
 for(const px of[0,9.35]){c.fillStyle=hg(c,px,px+.65,['#2b3036','#5a626c','#24282e']);c.fillRect(px,-h,.65,h-.7);rivets(c,px+.32,px+.32,-h+.5,1);for(let y=-h+1.2;y<-.8;y+=1.2)rivets(c,px+.15,px+.5,y,.35)}
 F(c,.6,-8.6,8.8,7.8,lg(c,-8.6,-.8,N?['#3a3024','#251c14']:['#24282e','#16191d']));
 for(let y=-8;y<-.8;y+=.5)F(c,.6,y,8.8,.03,'rgba(255,255,255,.04)');for(let x=1.4;x<9.4;x+=1)F(c,x,-8.25,.03,7.45,'rgba(255,255,255,.04)');
 F(c,.6,-1.1,8.8,.3,'#3a3f46');F(c,.6,-1.1,8.8,.04,'rgba(255,255,255,.25)');
 for(const gx of[1.2,5.2]){ // aggregát: alváz, motorblokk bordákkal, generátor, vezérlőszekrény, kipufogó-csonk
  F(c,gx-.1,-1.1,3.6,.3,'#2b2e33');F(c,gx,-3.4,3.4,2.3,lg(c,-3.4,-1.1,['#e07a3a','#c9562a','#7a2e14']));F(c,gx,-3.4,3.4,.08,'rgba(255,255,255,.4)');
  c.fillStyle='rgba(0,0,0,.28)';for(let i=0;i<6;i++){c.fillRect(gx+.3+i*.5,-3.1,.22,1.8);F(c,gx+.52+i*.5,-3.1,.05,1.8,'rgba(255,255,255,.15)');c.fillStyle='rgba(0,0,0,.28)'}
  c.fillStyle=hg(c,gx+2.4,gx+3.4,['#5a626c','#aab2bb','#3a4048']);c.fillRect(gx+2.5,-3.2,.9,1.9);
  F(c,gx+.4,-4.1,1.2,.7,lg(c,-4.1,-3.4,['#8a929c','#4a5059']));F(c,gx+.4,-4.1,1.2,.05,'rgba(255,255,255,.4)');F(c,gx+2,-3.9,1,.5,'#3a3f46');for(let k=0;k<3;k++)F(c,gx+2.12+k*.28,-3.78,.14,.1,['#35d06a','#ffb020','#e04030'][k]);
  c.lineWidth=.06;c.strokeStyle=OL;c.strokeRect(gx,-3.4,3.4,2.3)}
 pipeV(c,2.45,-8.25,-4.1,.42,['#9aa2ac','#5a626c','#2f353c'],1.6);pipeV(c,6.95,-8.25,-4.1,.42,['#9aa2ac','#5a626c','#2f353c'],1.6);
 F(c,.6,-8.6,8.8,.35,lg(c,-8.6,-8.25,['#ffd54a','#d8a400','#8a6a00']));rivets(c,.9,9.1,-8.42,.8,'#6a5200');
 if(N){c.fillStyle='rgba(255,180,90,.12)';c.fillRect(.6,-8.25,8.8,7.15)}
 c.lineWidth=.1;c.strokeStyle=OL;c.strokeRect(.6,-8.6,8.8,7.8);
 // tető, kipufogókémények (sávok, esővédő), szellőzőrács, tábla
 cornice(c,-.15,-h-.42,10.3,.45,['#6a727c','#3a4048']);F(c,-.15,-h-.42,10.3,.06,'#c79a48');
 for(const[ex,top]of[[2.45,-h-3.2],[6.95,-h-4.2]]){c.fillStyle=hg(c,ex-.45,ex+.45,['#3a4048','#9aa2ac','#5a626c','#262a30']);c.fillRect(ex-.45,top,.9,-h-.4-top);
  for(let y=top+.5;y<-h-.5;y+=.9){F(c,ex-.5,y,1,.12,'#2b3036');F(c,ex-.5,y,1,.04,'rgba(255,255,255,.3)')}F(c,ex-.55,top-.08,1.1,.16,'#1d2025');F(c,ex-.45,top+.08,.9,.2,'rgba(0,0,0,.35)');
  F(c,ex-.45,top+.45,.9,.18,'#c9562a');F(c,ex-.45,top+.7,.9,.18,'#e8e2d4')}
 plaque(c,.8,-h+.3,8.4,.7,['#d0643a','#8a2e14'],'ENERGETIKAI KÖZPONT',.4,'#ffffff',N,-.08);c.font='.2px "Zilla Slab",Georgia,serif';c.textAlign='center';c.fillStyle='#ffe0c8';c.fillText('ЭНЕРГОБЛОК',5,-h+.93);
 F(c,3.1,-9.45,3.8,.8,'#1d2025');for(let q=-9.4;q<-8.7;q+=.13){F(c,3.15,q,3.7,.08,'#6a727c');F(c,3.15,q+.08,3.7,.03,'rgba(0,0,0,.5)')}
 c.fillStyle='#111';c.beginPath();c.arc(9.6,-h+1.6,.3,0,7);c.fill();c.fillStyle='#c79a48';c.beginPath();c.arc(9.6,-h+1.6,.3,0,7);c.lineWidth=.06;c.strokeStyle='#c79a48';c.stroke();
 // gőzcsövek a trafóudvar felé, tolózárral
 pipeH(c,9.6,11.3,-6,.4,['#c9ced3','#8a929c','#4a5059'],.8);pipeH(c,9.6,11.3,-5.45,.3,['#e07a3a','#c9562a','#6a2410'],.8);
 F(c,10.35,-6.55,.08,.35,'#3a3f46');c.strokeStyle='#c9302a';c.lineWidth=.07;c.beginPath();c.ellipse(10.39,-6.6,.28,.08,0,0,7);c.stroke();
 // ---- trafóudvar (jobb): zúzottkő, betonalap, transzformátorok, portál, gyűjtősín, kerítés
 for(let i=0;i<60;i++)F(c,10.6+L.srnd(i)*11.2,-.78-L.srnd(i+40)*.08,.12,.08,i%2?'#7a7e84':'#5a5e64');
 for(const pxp of[10.95,21.55]){ // rácsos portáloszlop
  c.strokeStyle='#8a929c';c.lineWidth=.08;c.beginPath();c.moveTo(pxp-.18,-.7);c.lineTo(pxp-.18,-7.7);c.moveTo(pxp+.18,-.7);c.lineTo(pxp+.18,-7.7);for(let y=-.7;y>-7.7;y-=.6){c.moveTo(pxp-.18,y);c.lineTo(pxp+.18,y-.6)}c.stroke();
  F(c,pxp-.35,-.9,.7,.22,'#6a6e74')}
 c.strokeStyle='#6a727c';c.lineWidth=.14;c.beginPath();c.moveTo(10.8,-7.75);c.lineTo(21.7,-7.75);c.stroke();
 const bush=[];
 for(const[tx,sc]of[[11.5,1],[16.5,.85]]){c.save();c.translate(tx,-.7);c.scale(sc,sc);
  F(c,-.3,-.35,4.9,.35,lg(c,-.35,0,['#9a9ea4','#5f636a']));
  F(c,0,-4,4,3.65,lg(c,-4,-.35,['#6a8a76','#4f6a5a','#2e4236']));F(c,0,-4,.1,3.65,'rgba(255,255,255,.25)');F(c,3.7,-4,.3,3.65,'rgba(0,0,0,.25)');
  for(let i=0;i<7;i++){F(c,4.05+i*.18,-3.6,.12,3.2,lg(c,-3.6,-.4,['#5a7a66','#2e4236']));F(c,4.05+i*.18,-3.6,.03,3.2,'rgba(255,255,255,.2)')}F(c,4,-3.7,1.3,.1,'#3e5547');F(c,4,-.55,1.3,.1,'#3e5547');
  F(c,0,-4.2,4,.3,lg(c,-4.2,-3.9,['#7a9a86','#4f6a5a']));rivets(c,.2,3.8,-4.05,.4);rivets(c,.2,3.8,-.55,.4);
  c.fillStyle=hg(c,-.1,1.3,['#3e5547','#8aa896','#4f6a5a']);c.fillRect(.1,-5.05,1.4,.75);F(c,.55,-4.3,.2,.1,'#3e5547'); // olajtágulási tartály
  c.fillStyle='#f2b705';c.beginPath();c.moveTo(2,-3.3);c.lineTo(2.45,-2.5);c.lineTo(1.55,-2.5);c.closePath();c.fill();c.strokeStyle='#16181b';c.lineWidth=.06;c.beginPath();c.moveTo(2.05,-3.05);c.lineTo(1.92,-2.8);c.lineTo(2.08,-2.8);c.lineTo(1.95,-2.6);c.stroke();
  F(c,.5,-2,1.2,.5,'#e8e2d4');F(c,.55,-1.95,1.1,.08,'#5a5e64');F(c,.55,-1.8,.8,.05,'#5a5e64');
  for(let i=0;i<3;i++){const px=.8+i*1.2;F(c,px-.1,-6,.2,1.8,'#7a4a2a');for(let j=0;j<5;j++){c.fillStyle=hg(c,px-.3,px+.3,['#6a3418','#c9783a','#7a3a1a']);c.fillRect(px-.3,-5.85+j*.34,.6,.16);F(c,px-.3,-5.85+j*.34,.6,.04,'rgba(255,255,255,.35)')}
   F(c,px-.12,-6.12,.24,.14,'#9aa1aa');bush.push([tx+px*sc,-.7-6.1*sc])}
  c.restore()}
 c.strokeStyle='#c9ced3';c.lineWidth=.1;c.beginPath();c.moveTo(11.1,-7.4);c.lineTo(21.4,-7.4);for(const[bx,by]of bush){c.moveTo(bx,by);c.lineTo(bx,-7.4)}c.stroke();
 c.fillStyle='#e8e2d4';for(const[bx]of bush){for(let k=0;k<3;k++)F(c,bx-.1,-7.72+k*.1,.2,.06,'#d8d2c4')}
 // kerítés: dróthálós mező, oszlopok, szögesdrót, veszélytábla
 c.strokeStyle='rgba(170,180,190,.65)';c.lineWidth=.04;c.beginPath();for(let x=10.6;x<w;x+=.4){c.moveTo(x,-.7);c.lineTo(x+.4,-2.6);c.moveTo(x+.4,-.7);c.lineTo(x,-2.6)}c.stroke();
 for(let x=10.6;x<=w;x+=2.85){F(c,x-.06,-2.9,.12,2.2,'#5d6670');F(c,x-.06,-2.9,.04,2.2,'rgba(255,255,255,.3)')}F(c,10.6,-2.65,w-10.6,.06,'#7a828c');
 c.strokeStyle='#8a929c';c.lineWidth=.03;c.beginPath();for(let x=10.6;x<w;x+=.25){c.moveTo(x,-2.82);c.lineTo(x+.12,-2.92);c.lineTo(x+.25,-2.82)}c.stroke();
 F(c,14.9,-1.9,.8,.6,'#f2f2ee');F(c,14.95,-1.85,.7,.12,'#c9302a');c.fillStyle='#16181b';c.beginPath();c.moveTo(15.33,-1.68);c.lineTo(15.2,-1.5);c.lineTo(15.34,-1.5);c.lineTo(15.22,-1.36);c.lineTo(15.4,-1.56);c.lineTo(15.27,-1.56);c.fill();
 ao(c,0,10,-.7,.8)}
function stDyn(x,V,sx,Y0,K){const ts=V.ts,night=V.day<.55&&V.lit!==false,X=v=>sx+v*K,Y=v=>Y0+v*K;
 // szellőző a tetőn + mozgó alak az étkezőben
 const a=ts/150,fx=X(12.8),fy=Y(-ST.h-.7);x.strokeStyle='#1a1d21';x.lineWidth=1.2;x.beginPath();for(let b=0;b<3;b++){const q=a+b*2.09;x.moveTo(fx,fy);x.lineTo(fx+Math.cos(q)*K*.4,fy+Math.sin(q)*K*.15)}x.stroke();
 const px=X(9.4+((Math.sin(ts/2600)+1)/2)*4),st=Math.sin(ts/220)*K*.08;x.fillStyle='#14161a';x.beginPath();x.arc(px,Y(-2.62),K*.2,0,7);x.fill();x.fillStyle='#e8e2d4';x.fillRect(px-K*.2,Y(-2.42),K*.4,K*.6);x.fillStyle='#2a2e34';x.fillRect(px-K*.17+st,Y(-1.82),K*.13,K*.62);x.fillRect(px+K*.04-st,Y(-1.82),K*.13,K*.62);x.fillStyle='#d9d4c8';x.fillRect(px-K*.22,Y(-2.75),K*.44,K*.1);
 for(let i=0;i<2;i++)if(Math.floor(ts/700+i)%3){x.fillStyle='#35d06a';x.fillRect(X(9+i*3.1),Y(-6.75),2,2)}
 if(night){V.lamp(X(4),Y(-6.3),K*7,.7);V.lamp(X(11),Y(-6.3),K*6,.55);V.lamp(X(11),Y(-2.4),K*6,.65);V.lamp(X(3),Y(-2.4),K*4.5,.5);V.lamp(X(ST.w+3),Y(-2.8),K*5,.5);V.GL.push({x:X(6.95),y:Y(-3.9),r:K*1.6,c:'255,220,150',i:.35});V.GL.push({x:X(11.5),y:Y(-2.4),r:K*3.2,c:'255,190,110',i:.12})}}
const EX=[2.45,EN.h+3.2,6.95,EN.h+4.2];/* a kémények szája: x, z */
function enDyn(x,V,sx,Y0,K,P){P=P||EX;const ts=V.ts,night=V.day<.55&&V.lit!==false,X=v=>sx+v*K,Y=v=>Y0+v*K,gen=W.GEN&&GEN.running&&GEN.running();
 // kipufogófüst (erősebb, ha jár a generátor), gőzkifúvás, trafózúgás-villanás, figyelmeztető fény
 for(let j=0;j<4;j+=2)for(let k=0;k<4;k++){const ex=P[j],ey=-P[j+1];const ph=((ts/(gen?2200:3600))+k/4+ex)%1;x.fillStyle=`rgba(${gen?'70,70,78':'170,170,178'},${(.4*(1-ph)).toFixed(3)})`;x.beginPath();x.arc(X(ex)+ph*K*2,Y(ey)-ph*K*3.4,K*(.3+ph*1.1),0,7);x.fill()}
 if(Math.floor(ts/2400)%4===0){const ph=(ts%2400)/2400;x.fillStyle=`rgba(235,240,245,${(.5*(1-ph)).toFixed(3)})`;x.beginPath();x.arc(X(11.2),Y(-6)-ph*K*2,K*(.4+ph),0,7);x.fill()}
 if(gen&&Math.random()<.08){x.strokeStyle='rgba(160,200,255,.9)';x.lineWidth=1;x.beginPath();x.moveTo(X(12.3),Y(-6.8));x.lineTo(X(12.5),Y(-7.3));x.stroke()}
 x.fillStyle=gen?((W.BLK?BLK(ts,400):Math.floor(ts/400)%2)?'#35d06a':'#1a5a2a'):'#7a1a14';x.beginPath();x.arc(X(9.6),Y(-EN.h+1.6),K*.2,0,7);x.fill();
 if(night){V.lamp(X(5),Y(-5),K*7,.7);V.lamp(X(16),Y(-4),K*6,.35);V.GL.push({x:X(5),y:Y(-2.5),r:K*4,c:'255,150,70',i:gen?.3:.12})}}
// ---------- világ ----------
const hits=[];
function world(V){if(typeof S==='undefined'||!W.CX||!CX.lib||typeof document==='undefined'||!document.createElement)return;const x=V.x,Ys=V.Ys,K=V.K||10,L=CX.lib;hits.length=0;if(!(Ys>-300&&Ys<V.h+200))return;
 const s=V.SX(ST.x),e=V.SX(EN.x),N=V.day<.55&&V.lit!==false;
 if(W.SITEB&&SITEB.on){/* v8.25: tetős épületek (render/sitebld.js) */let q=SITEB.hit('st');if(q)hits.push(q);q=SITEB.hit('en');if(q)hits.push(q);return}
 if(W.HSLAB){HSLAB.bld(x,V,ST.x,ST.x+ST.w,ST.h,9,4);HSLAB.bld(x,V,EN.x,EN.x+EN.w,EN.h,12,5)}/* v6.08: mélység (Dioráma) */
 if(s<V.w+40&&s+(ST.w+8)*K>-40){L.blit(x,V,L.sprite('st',ST.w+7,ST.h+2.4,1,stStatic,N),ST.x);stDyn(x,V,s,Ys,K);hits.push({id:'st',x:s,y:Ys-ST.h*K,w:ST.w*K,h:ST.h*K})}
 if(e<V.w+40&&e+EN.w*K>-40){L.blit(x,V,L.sprite('en',EN.w,EN.h+4.4,1,enStatic,N),EN.x);enDyn(x,V,e,Ys,K);hits.push({id:'en',x:e,y:Ys-EN.h*K,w:EN.w*K,h:EN.h*K})}}
function card(id){if(typeof document==='undefined'||!document.getElementById)return;let c=document.getElementById('cxCard');if(!c){c=document.createElement('div');c.id='cxCard';document.body.appendChild(c)}
 const X='<button class="du-btn du-btn--secondary du-btn--icon du-btn--compact srx" aria-label="Bezár" onclick="document.getElementById(\'cxCard\').style.display=\'none\'">{i:close}</button>';let h='';
 if(id==='st'){h=`<div class="srh"><b>{i:helmet} Személyzeti épület</b>${X}</div><div class="mu">Öltözők, pihenő, étkező és irodák. Itt veszed fel a szakembereket – egyszeri díj, tartós előny.</div>`;
  for(const k in CREW.DEF){const d=CREW.DEF[k],has=CREW.has(k);h+=`<div class="cxr"><span><b>${d.e} ${d.n}</b><small>${d.fx}</small></span>${has?'<em class="ok">{i:check} felvéve</em>':`<button class="du-btn du-btn--primary b${d.c<=S.cash?' ntf':''}" ${S.cash>=d.c?'':'disabled'} onclick="CREW.hire('${k}')&&CX2.card('st')">Felvétel · ${nf(d.c,0)} Ft</button>`}</div>`}}
 else{const g=W.GN&&GN[S.u.g],gon=!!S.gon,tl=W.SRF?SRF.lv('tr'):1;h=`<div class="srh"><b>{i:bolt} Energetikai központ</b>${X}</div><div class="mu">Generátorház, transzformátorok, tartalék energia: a bázis áramellátása és világítása.</div>
  <div class="cxr"><span><b>{i:plug} Generátor</b><small>${g?g[0]+' · '+g[1]+' kW':'–'} · tank ${W.GN?Math.round(S.gf/Math.max(1,g[4])*100):0}%</small></span><button class="du-btn du-btn--primary b" onclick="PW.toggleGen();CX2.card('en')">${gon?'Leállítás':'Indítás'}</button></div>
  <div class="cxr"><span><b>{i:pylon} Trafóállomás</b><small>${tl}. szint ${'{i:starF}'.repeat(tl)}</small></span>${W.FREEZE&&FREEZE.SURF?'<em class="ok">'+FREEZE.TXT.TAG+'</em>':tl<3?`<button class="du-btn du-btn--primary b${SRF.todo('tr')?' ntf':''}" onclick="SRF.up('tr');CX2.card('en')">Fejlesztés · ${nf(SRF.cost('tr'),0)} Ft</button>`:'<em class="ok">max</em>'}</div>${W.SFL&&SFL.on?'':`
  <div class="cxr"><span><b>{i:bulb} Bázisvilágítás</b><small>minden lámpa és épület</small></span><button class="du-btn du-btn--primary b" onclick="SRF.all();CX2.card('en')">Be / ki</button></div>`}`}
 c.innerHTML=h;c.style.display='block';try{beep(560,.05,.05,'triangle')}catch(e){}}
const CX2={card,ST,EN,dyn:{st:stDyn,en:enDyn}};W.CX2=CX2;
if(W.on)on('world.back',V=>{hook();try{world(V)}catch(e){if(W.DBG)DBG.err='complex2: '+(e.message||e)}});
if(typeof document!=='undefined'&&document.addEventListener){let dn=null;document.addEventListener('pointerdown',e=>{dn=e.target&&e.target.id==='cv'?{x:e.clientX,y:e.clientY,t:Date.now()}:null},true);
 document.addEventListener('pointerup',e=>{if(!dn||!e.target||e.target.id!=='cv')return;const d=dn;dn=null;if(Math.hypot(e.clientX-d.x,e.clientY-d.y)>9||Date.now()-d.t>600)return;if(W.ZM&&(ZM.t>1||ZM.z>1.02))return;if(W.LOOK&&LOOK.busy())return;
  const r=e.target.getBoundingClientRect(),px0=(window.DESK?DESK.pt(e.clientX-r.left):e.clientX-r.left),py0=(window.DESK?DESK.pt(e.clientY-r.top):e.clientY-r.top),[px,py]=W.LOOK?LOOK.map(px0,py0):[px0,py0];if(W.SITEB&&SITEB.front(px,py))return;for(const H of hits)if(px>=H.x&&px<=H.x+H.w&&py>=H.y&&py<=H.y+H.h){card(H.id);break}},true)}
})(typeof window!=='undefined'?window:globalThis);
