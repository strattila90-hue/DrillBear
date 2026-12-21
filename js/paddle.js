/* Drill Up – v7.24 C: oldalmaró lapát (adatok: data/paddle.js, geometria: core/physics/paddle.js). Straszi 2026-12-20-i döntése, docs/TERV_v724.md C.
   • Kanyarban (js/arc.js íve, a rácsos és a régi ív is; a felszíni merülő ív nem) a gép HÚRHELYZETBEN halad: az orr és a farok is a fúrt pályán,
     a test a kettő között egyenes – a farok nem leng ki a tömör kőzetbe. A test közepe így a kanyar belső oldala felé nyomul: ott a belső
     oldali kar marófeje kimarja a kőzetet, a külső oldali kar hidraulikája a falnak támaszkodva tolja a gépet.
   • A kimart sáv a kanyar elején egyszer számolódik (PDLG.need + cover, negyedívenként legfeljebb MAX_SEG tengely-irányú szakasz), és
     szakaszonként akkor kerül az S.tn végére, amikor az orr odaér – új mentésformátum nélkül; a rajz, az öregedés és a többi a meglévő úton kezeli.
   • Nyitás: ha az ív előtt nekifutás van, OPEN_S-mal az ív előtt kezd nyílni; zárás CLOSE_S alatt, miután a farok kiért az ívből (ív + L).
     A túloldali nyomás PRESS_S alatt fut fel a szint névleges nyomására. Zuhanáskor a fék az elsőbb: a lapát azonnal visszahúzódik.
   • Keményebb kőzetben, mint a lapát határa, a kanyar lassabb (legfeljebb MIN_K-szoros), de nem áll meg.
   • Hang: nyitáskor sziszegés, rögzüléskor koppanás, marás közben a kőzet keménységével erősödő sivítás; szikra a marófejnél (js/brakefx.js
     készlete). Nyugodt képnél nincs villódzás, a szikrák CALM_K része, halkabb hang.
   • Szintek (S.pdl, régi mentésben 0): a Műhely -> Modulok kártyán. Képkockánként és lépésenként nincs foglalás. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('pdl');
const D=W.PDLDATA,G=W.PDLG,TAU=Math.PI*2,PMAX=160,BMAX=16,RMAX=3000;
const L=(hu,en)=>{try{return W.I18N&&I18N.lang==='en'?en:hu}catch(e){return hu}};
const cl=(v,a,b)=>v<a?a:v>b?b:v;
const VX={L:-1,R:1,U:0,D:0},VY={L:0,R:0,U:-1,D:1};
const PDL={on:false,P:new Float64Array(PMAX*2),Lc:new Float64Array(PMAX),n:0,s:0,s0:0,s1:0,sOut:0,B:new Float64Array(BMAX*5),nb:0,bi:0,turn:0,
 pl:null,o:0,p:0,kv:1,hx:1,hy:0,grind:0,gT:0,spA:0,lockS:false,told:false,last:{segs:0,need:0},
 R:new Float64Array(RMAX*4),O:new Float64Array(6),T2:new Float64Array(2),Q:new Float64Array(2*(2*(D.EDGE_N+1)+1)),
 pz:{ang:0,fc:1},
 lv(){try{return cl((S.pdl|0),0,D.LV.length-1)}catch(e){return 0}},
 lim(){return D.LV[PDL.lv()][2]},
 /* az ív kezdőpontja: az orr most, visszaszámolva a terv már megtett részével */
 begin(pl){PDL.end(true);if(!pl||!pl.legs||!pl.legs.length)return false;let x=+S.x,y=+S.depth;
  for(let j=0;j<=pl.i&&j<pl.legs.length;j++){const l=pl.legs[j],dn=j<pl.i?+l[1]:Math.max(0,+l[1]-Math.max(0,+pl.rem||0));x-=VX[l[0]]*dn;y-=VY[l[0]]*dn}
  if(!(y>D.MIN_D_M)||(W.NET&&NET.falling))return false;
  // a terv lábai (+ a teljes U második negyedíve): kanyaronként egyszer
  let legs=pl.legs;if(pl.next&&W.ARC&&ARC.legs){legs=legs.concat(ARC.legs(pl.tgt,pl.next,pl.R||ARC.R,ARC.N))}
  const n=G.build(PDL.P,PDL.Lc,x,y,legs,D.EXT_M);if(n<3)return false;PDL.n=n;PDL.pl=pl;
  const a1=pl.a1|0;let sa=D.EXT_M;for(let j=0;j<a1;j++)sa+=+pl.legs[j][1];PDL.s0=sa;PDL.s1=PDL.Lc[n-1]-D.EXT_M;PDL.sOut=PDL.s1+D.L_M;
  PDL.turn=VX[pl.cur]*VY[pl.tgt]-VY[pl.cur]*VX[pl.tgt];
  // a kimarandó sáv: a meglévő járat a pálya (a nekifutás már fúrt része is benne van)
  const k=G.need(PDL.P,PDL.Lc,n,D.EXT_M,PDL.sOut,D,null,0,PDL.R,RMAX,PDL.T2,PDL.O,PDL.Q);G.sortR(PDL.P,PDL.Lc,n,PDL.R,k,PDL.T2);
  const quarters=pl.next?2:1;let m=G.cover(PDL.R,k,D.HW_M,PDL.B,D.MAX_SEG*quarters);if(m<0)m=G.cover(PDL.R,k,D.HW_M,PDL.B,BMAX);PDL.nb=Math.max(0,m);PDL.bi=0;
  PDL.last.need=k;PDL.last.segs=PDL.nb;PDL.on=true;PDL.lockS=false;G.locate(PDL.P,PDL.Lc,n,+S.x,+S.depth,PDL.T2);PDL.s=PDL.T2[0];
  if(!PDL.told&&!(S.pdm)){PDL.told=true;try{S.pdm=1;msg(L('{i:arc} Oldalmaró lapát: kanyarban a gép húrhelyzetben halad, a belső oldali marófej kimarja a kőzetet, a túloldali hidraulika a kanyar felé tolja – a farok a kifúrt pályán marad.','{i:arc} Side-grinder paddle: in a turn the machine runs in chord pose, the inner grinder head mills the rock and the outer hydraulics push it into the turn – the tail stays in the drilled path.'),true)}catch(e){}}
  return true},
 end(silent){PDL.on=false;PDL.pl=null;PDL.kv=1;PDL.grind=0},
 /* a 'step' eseményben (fix lépés): követés, a sáv beírása, sebességtényező */
 step(dt){const A=W.ARC;if(W.NET&&NET.falling){if(PDL.on)PDL.end();return}
  const pl=A&&A.pl;if(pl&&pl!==PDL.pl){const cont=PDL.on&&PDL.pl&&PDL.pl.next&&pl.cur===PDL.pl.tgt&&pl.tgt===PDL.pl.next;if(cont)PDL.pl=pl;else PDL.begin(pl)}
  if(!PDL.on)return;G.locate(PDL.P,PDL.Lc,PDL.n,+S.x,+S.depth,PDL.T2);if(PDL.T2[1]>D.OFF_M){PDL.end();return}
  const s=PDL.T2[0];PDL.s=s;if(s>=PDL.sOut-1e-6&&!(A&&A.pl)){PDL.end();return}
  // húrhelyzet
  G.pose(PDL.P,PDL.Lc,PDL.n,s,D.L_M,PDL.O,PDL.T2);PDL.hx=PDL.O[4];PDL.hy=PDL.O[5];
  // a kimart sáv: szakaszonként, amikor az orr odaér
  let g=0;while(PDL.bi<PDL.nb&&PDL.B[PDL.bi*5+4]<=s+1e-6){const o=PDL.bi*5,B=PDL.B;PDL.push(B[o],B[o+1],B[o+2],B[o+3]);PDL.bi++;g=1}
  // marás: az első szakasz aktiválásától a farok kiéréséig, ha van sáv
  const gr=PDL.nb>0&&s>=PDL.B[4]-.5&&s<=PDL.sOut;PDL.grind=gr?1:0;
  let sig=0;try{const Ln=layer(S.depth),i=LY.indexOf(Ln);sig=+HR[i]||0}catch(e){sig=0}
  PDL.sig=sig;PDL.kv=gr?G.k(PDL.lim(),sig,D.MIN_K):1;if(g)PDL.gT=0},
 /* a kimart sáv egy szakasza az S.tn végére (a fúrás a következő lépésben új szakaszt kezd – a régi fúrási út változatlan) */
 push(x1,y1,x2,y2){if(!Array.isArray(S.tn))return;const r=v=>Math.round(v*100)/100,tn=S.tn,n=tn.length,h=tn[n-1],e=[r(x1),r(y1),r(x2),r(y2),Date.now(),1];
  /* a 6. elem (1) jelzi a kimart sávot (régi mentés / régi verzió: figyelmen kívül marad). A fúrt fej-szakasz ELÉ kerül, ha az a gépnél végződik:
     így a fúrás tovább nyújtja a fejet (nincs szakadás), a járatrajz vágása (js/tntrim.js) a fejen marad, a rajz folytonossága átlép a sávon (index.html TNNX). */
  if(h&&h[5]!==1&&Math.abs(h[2]-S.x)<1e-6&&Math.abs(h[3]-S.depth)<1e-6)tn.splice(n-1,0,e);else tn.push(e);if(tn.length>3000)tn.shift()},
 /* a kirajzolás tájolása (index.html: a gép szöge és arca) – a húr iránya; null, ha nincs húrhelyzet */
 pose(){if(!PDL.on)return null;const hx=PDL.hx,hy=PDL.hy,z=PDL.pz;if(Math.abs(hx*hy)<.02)return null;/* tengelyirányban, mint az ARC.hd: a szokásos tájolás marad (nincs fc-váltás, nincs fölösleges fordulás) */if(hx>=0){z.ang=Math.atan2(hy,hx);z.fc=1}else{z.ang=Math.atan2(-hy,-hx);z.fc=-1}return z},
 /* képkockánként: nyitás, nyomás, hang, szikra */
 frame(dt){if(!(dt>0))return;const A=W.ARC,fall=!!(W.NET&&NET.falling);let want=PDL.on;
  // nyitás az ív előtt: a nekifutás hátralévő ideje ≤ OPEN_S
  if(!want&&A&&A.pl&&!fall){want=true}
  const o0=PDL.o,p0=PDL.p;if(fall)PDL.o=Math.max(0,PDL.o-dt/.12);else PDL.o=want?Math.min(1,PDL.o+dt/D.OPEN_S):Math.max(0,PDL.o-dt/D.CLOSE_S);
  PDL.p=want&&PDL.o>=1?Math.min(1,PDL.p+dt/D.PRESS_S):Math.max(0,PDL.p-dt/D.CLOSE_S);
  const calm=!!(W.CALM&&CALM.on()),vk=calm?.5:1;
  if(o0<.02&&PDL.o>=.02){try{hiss(.18*vk)}catch(e){}}
  if(p0<1&&PDL.p>=1&&!PDL.lockS){PDL.lockS=true;try{clank(.42*vk)}catch(e){}}
  if(PDL.grind&&PDL.o>.5&&S.st!=='idle'){PDL.gT-=dt;const hard=cl((PDL.sig||0)/Math.max(1,PDL.lim()),0,2);
   if(PDL.gT<=0){PDL.gT=D.GRIND_S;try{scr(D.GRIND_S*1.1,2400+1400*Math.min(1,hard),900+500*Math.min(1,hard),(.08+.14*Math.min(1.5,hard))*vk,0)}catch(e){}}
   PDL.spA+=dt*D.SPARK_HZ*(calm?D.CALM_K:1)*(.4+.6*Math.min(1,hard))}else PDL.spA=0},
 /* world.front: a két kar (a fékkarok csuklóinál), a marófej és a toló henger; szikra a marófejnél */
 draw(V){const o=PDL.o;if(o<.02||!V||!V.lw||!V.x)return;const x=V.x,lw=V.lw,K=V.K||8,a0=(W.ARM&&ARM.AT?ARM.AT[1]:-5.6),
   z0=lw(a0,0),zx=z0[0],zy=z0[1],z1=lw(a0+1,0),ux=z1[0]-zx,uy=z1[1]-zy,ul=Math.hypot(ux,uy)||1,z2=lw(a0,1),bx=z2[0]-zx,by=z2[1]-zy,bl=Math.hypot(bx,by)||1;
  // a belső oldal: ahol (irány × oldal) előjele a kanyar irányával egyezik
  const cr=(ux/ul)*(by/bl)-(uy/ul)*(bx/bl),inner=(cr>0)===(PDL.turn>0)?1:-1,t=(V.ts||0)/1000,calm=!!(W.CALM&&CALM.on());
  x.save();x.lineCap='round';x.lineJoin='round';
  for(let sd=-1;sd<=1;sd+=2){const isIn=sd===inner,ext=isIn?1.15*o:(.7+.5*PDL.p)*o,b0=1.55,h=lw(a0,sd*b0),hX=h[0],hY=h[1],e=lw(a0-1.2*o,sd*(b0+ext)),eX=e[0],eY=e[1],
    m=lw(a0+.9,sd*1.45),mX=m[0],mY=m[1];
   // hidraulikus henger a testtől a kar közepéig, a kar maga
   x.strokeStyle='#2b2e33';x.lineWidth=Math.max(1,.17*K);x.beginPath();x.moveTo(mX,mY);x.lineTo((hX+eX)/2,(hY+eY)/2);x.stroke();
   x.strokeStyle='#dfe3e8';x.lineWidth=Math.max(1,.07*K);x.beginPath();x.moveTo((mX+hX+eX)/3+(mX-(hX+eX)/2)*0,(mY+hY+eY)/3);x.lineTo((hX+eX)/2,(hY+eY)/2);x.stroke();
   x.strokeStyle='#40454c';x.lineWidth=Math.max(1,.28*K);x.beginPath();x.moveTo(hX,hY);x.lineTo(eX,eY);x.stroke();
   if(isIn){// marófej: forgó tárcsa fogakkal, marás közben izzó él
    const r=.48*K,rot=calm?0:t*(PDL.grind?22:4);x.fillStyle='#3a3d42';x.beginPath();x.arc(eX,eY,r,0,TAU);x.fill();
    x.fillStyle=PDL.grind?'#ffb347':'#b8bcc2';for(let i=0;i<8;i++){const a=rot+i*TAU/8,c=Math.cos(a),s2=Math.sin(a);x.beginPath();x.arc(eX+c*r,eY+s2*r,Math.max(1,.09*K),0,TAU);x.fill()}
    x.fillStyle='#d9a63a';x.beginPath();x.arc(eX,eY,Math.max(1,.12*K),0,TAU);x.fill();
    if(PDL.grind){x.fillStyle='rgba(255,170,60,.28)';x.beginPath();x.arc(eX,eY,r*1.35,0,TAU);x.fill();
     // kőpor
     x.fillStyle='rgba(150,120,90,.22)';for(let i=0;i<3;i++){const a=i*2.1+(calm?0:t*1.7);x.beginPath();x.arc(eX+Math.cos(a)*r*1.2,eY+Math.sin(a)*r*1.2,r*(.5+.15*i),0,TAU);x.fill()}
     // szikra a BFX készletébe (világ-méter)
     while(PDL.spA>=1&&W.BFX&&V.K>0){PDL.spA-=1;const wx=V.rx+(eX-V.cx)/V.K,wy=V.ry+(eY-V.cy)/V.K,dx=(bx/bl)*sd,dy=(by/bl)*sd,sp=2+Math.random()*4,tx=-uy/ul,ty=ux/ul,q=(Math.random()*2-1)*3;
      BFX.add(wx,wy,dx*sp+(ux/ul)*q,dy*sp+(uy/ul)*q-1.5,.2+Math.random()*.35)}}}
   else{// támasztó talp a falon
    x.fillStyle='#4a4e55';x.beginPath();x.arc(eX,eY,Math.max(1.5,.32*K),0,TAU);x.fill();x.fillStyle=PDL.p>.9?'#9fd0ff':'#b8bcc2';x.beginPath();x.arc(eX,eY,Math.max(1,.16*K),0,TAU);x.fill()}
   x.fillStyle='#1d1f22';x.beginPath();x.arc(hX,hY,Math.max(1,.1*K),0,TAU);x.fill()}
  x.restore();if(PDL.spA>4)PDL.spA=4},
 /* Műhely -> Modulok kártya */
 html(){const i=PDL.lv(),Lv=D.LV,c=Lv[i],nx=Lv[i+1],b=typeof base==='function'&&base(),f=G.force(c[3],D.PISTON_D_M)/1e3;
  return`<div class="card"><b>{i:arc} ${L('Oldalmaró lapát','Side-grinder paddle')}</b> <span class="mu">${i}/${Lv.length-1}</span><br>${L(c[0],c[1])} – ${L('kőzethatár','rock limit')} <b>${c[2]} MPa</b> · ${L('nyomás','pressure')} ${c[3]} MPa (${Math.round(f)} kN)<br><span class="mu">${L('Kanyarban a belső oldalon kimarja a kőzetet, a túloldalon a falnak támaszkodva tol: a gép húrhelyzetben halad, a farok nem leng ki. Keményebb kőzetben lassabban kanyarodik.','In a turn it mills the rock on the inner side and pushes off the wall on the outer side: the machine runs in chord pose, the tail does not swing out. In harder rock it turns more slowly.')}</span>${nx?`<br>${L('Következő','Next')}: ${L(nx[0],nx[1])} <span class="mu">(${nx[2]} MPa)</span><br><button class="du-btn du-btn--primary b" style="width:100%" ${b&&S.cash>=nx[4]?'':'disabled'} onclick="PDL.buy()">${L('Fejlesztés','Upgrade')} – ${ft(nx[4])}</button>`:`<br><i>${L('Maximális szint','Maximum level')}</i>`}</div>`},
 buy(){const i=PDL.lv(),nx=D.LV[i+1];if(!nx)return;if(typeof base==='function'&&!base())return toast(L('Fejleszteni csak a bázison lehet.','Upgrades only at base.'));if(S.cash<nx[4])return toast(L('Nincs elég pénzed.','Not enough money.'));
  S.cash-=nx[4];S.pdl=i+1;try{msg(L('{i:arc} Oldalmaró lapát: ','{i:arc} Side-grinder paddle: ')+L(nx[0],nx[1])+' – '+nx[2]+' MPa')}catch(e){}if(typeof view==='function')view()}
};
W.PDL=PDL;
if(W.on){on('step',dt=>{try{PDL.step(dt)}catch(e){PDL.end();if(W.DBG)DBG.err='pdl: '+(e.message||e)}});on('frame',dt=>{try{PDL.frame(dt)}catch(e){if(W.DBG)DBG.err='pdl: '+(e.message||e)}});
 on('world.front',V=>{try{PDL.draw(V)}catch(e){if(W.DBG)DBG.err='pdl: '+(e.message||e)}})}
if(W.BP)BP.extras.push(()=>PDL.html());
})(typeof window!=='undefined'?window:globalThis);
