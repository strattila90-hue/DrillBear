/* Drill Up – fúrás közbeni mozgás a világban (DFX). Csak rajzol és rázkódást ad; a játékállapothoz nem nyúl.
   • Törmelék: a fej két oldalán leváló kőzetszemcsék a fal és a géptest közti résben hátrafelé áramlanak, majd lemaradnak
     (a gép halad, a forgács a járatban marad). Mennyiségük a haladási sebességgel nő.
   • Por: a fej oldalán kigomolygó, rétegszínű porfelhő (előre elkészített sprite, rétegváltáskor épül újra).
   • Rázkódás: kőzetelakadásnál (SSL.last.a) ütemes rángás – a fej megakad, majd elszabadul –, kemény kőzetben finom remegés.
     Az index.html a gép rezgéséhez adja hozzá (DFX.vib(), képpontban).
   Teljesítmény: előre lefoglalt Float32Array-ek, képkockánként nincs objektum- vagy tömb-létrehozás a részecskékre. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('drillfx');
const cl=(v,a,b)=>v<a?a:v>b?b:v;
const N_GR=128,GS=6;                /* v6.15 F: nagyobb pool – a forgács a fordulattal és a keménységgel nő */                 // szemcsék száma, mezők: a, b, va (m/s), élet (s), méret (px), árnyalat 0..2
const N_PF=6,PS=5;                  // porfelhők: a, b, kor (s), élettartam (s), oldal
const BORE_R=2.2,BODY_R=1.65;       // a furat és a pajzs sugara (m) – a szemcsék a kettő közti résben folynak
const HEAD_A=-1.4,TAIL_A=-15;       // a fej oldalának és a gép farának helye a gép tengelyén (m; a csúcs ≈ 0,6 – mint a grind.js-ben)
const FLOW_MPS=1.9,FLOW_DRAG=.35;    // a szemcsék kezdeti hátrafelé áramlása (m/s) és lassulása (1/s)
const SPAWN0=6,SPAWN1=42;           // szemcse/s álló közeli és teljes sebességű fúrásnál
const GR_LIFE=3.4;                  // szemcse élettartama (s)
const GR_PX0=2.2,GR_PX1=4.8;        // szemcse mérete (px)
const PF_LIFE=1.5,PF_EVERY=.32;     // porfelhő élettartama és indítási köze (s)
const PF_R0=.6,PF_R1=2.6;           // porfelhő sugara születéskor / a végén (m)
const DUST_RGB=[236,224,204],DUST_W=.55; // a por a rétegszín és a világos kőpor keveréke (a sötét járatban is látsszon)
const VIB_SLIP=2.4,VIB_HARD=.45;    // rázkódás (px): elakadáskor a rántás csúcsa, kemény kőzetben a remegés
const SLIP_DECAY=7,SLIP_T0=.32,SLIP_T1=.85; // a rántás lecsengése (1/s) és két rántás közti idő (s), az elakadás mértékével rövidül
const G=new Float32Array(N_GR*GS),P=new Float32Array(N_PF*PS);
const DFX={G,GS,ck:0,gn:0,pn:0,acc:0,pacc:0,env:0,st:0,t:0,col:'',C:['#000','#000','#000'],spr:null,sprC:'',
 on(){try{return typeof S!=='undefined'&&S.mode==='drill'&&S.st!=='idle'&&!(W.NET&&NET.falling)&&!(W.HYD&&HYD.on&&HYD.on())}catch(e){return false}},
 rt(){return cl((typeof rate!=='undefined'?rate:0)/14,0,1)},
 hard(){try{return W.FACE?FACE.hard():0}catch(e){return 0}},
 slip(){try{return W.SSL&&SSL.last?cl(SSL.last.a||0,0,1):0}catch(e){return 0}},
 // rázkódás képpontban (index.html: a gép rezgéséhez adódik)
 vib(){if(!DFX.on())return 0;const a=DFX.slip();return VIB_SLIP*a*DFX.env+VIB_HARD*DFX.hard()*DFX.rt()},
 frame(dt){dt=cl(dt||0,0,.1);DFX.t+=dt;DFX.env*=Math.exp(-SLIP_DECAY*dt);
  // szemcsék mozgatása (a gép tengelyéhez rögzítve: hátrafelé áramlanak, lassulnak)
  for(let i=0;i<N_GR;i++){const o=i*GS;if(G[o+3]<=0)continue;G[o+3]-=dt;G[o+2]*=Math.exp(-FLOW_DRAG*dt);G[o]-=G[o+2]*dt;if(G[o]<TAIL_A)G[o+3]=0}
  for(let i=0;i<N_PF;i++){const o=i*PS;if(P[o+3]<=0)continue;P[o+2]+=dt;if(P[o+2]>=P[o+3])P[o+3]=0}
  if(!DFX.on()){DFX.st=0;return}
  const a=DFX.slip();if(a>.05){DFX.st-=dt;if(DFX.st<=0){DFX.env=1;DFX.st=SLIP_T1-(SLIP_T1-SLIP_T0)*a}}
  const q=W.Gov?Gov.q:2,rt=DFX.rt();if(q<=0)return;
  /* v6.15 F: a leváló forgács a vágóélek kerületi sebességével (ω·R) és a kőzet keménységével arányos (SPIN.chips) */
  const ck=W.SPIN&&SPIN.om>0?SPIN.chips(DFX.hard()):rt;DFX.ck=ck;DFX.acc+=dt*(SPAWN0+(SPAWN1-SPAWN0)*ck)*(q>=2?1:.5);
  while(DFX.acc>=1){DFX.acc-=1;const o=(DFX.gn++%N_GR)*GS,s=(DFX.gn&1)?1:-1,u=(Math.sin(DFX.gn*12.9898)*43758.5453)%1,r=Math.abs(u);
   G[o]=HEAD_A-r*.6;G[o+1]=s*(BODY_R+(BORE_R-BODY_R)*(.2+.7*r));G[o+2]=FLOW_MPS*(.6+.8*r)*(.4+.6*Math.min(1,ck));G[o+3]=GR_LIFE*(.6+.4*r);G[o+4]=(GR_PX0+r*(GR_PX1-GR_PX0))*(1+.35*cl(DFX.hard(),0,1));G[o+5]=(DFX.gn%3)}
  DFX.pacc+=dt;if(DFX.pacc>=PF_EVERY){DFX.pacc=0;const o=(DFX.pn++%N_PF)*PS;P[o]=HEAD_A+.8;P[o+1]=(DFX.pn&1)?1:-1;P[o+2]=0;P[o+3]=PF_LIFE*(.7+.5*rt)}},
 // rétegszín -> 3 árnyalat és a por-sprite (csak rétegváltáskor)
 colors(hc){if(hc===DFX.col)return;DFX.col=hc;try{DFX.C[0]=mix(hc,'#fff4dc',.6);DFX.C[1]=mix(hc,'#000000',.55);DFX.C[2]=mix(hc,'#1c120b',.8)}catch(e){DFX.C[0]=DFX.C[1]=DFX.C[2]='#6b5a44'}
  try{if(typeof document==='undefined'||!document.createElement)return;const c=DFX.spr||document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');if(!g)return;g.clearRect(0,0,64,64);
   const p=hc&&hc.length===7?[1,3,5].map(k=>Math.round(parseInt(hc.substr(k,2),16)*(1-DUST_W)+DUST_RGB[k>>1]*DUST_W)).join(','):'210,195,170',r=g.createRadialGradient(32,32,0,32,32,32);
   DFX.dC='rgb('+p+')'/* a Pixi-részecskék porszíne (js/gfxfx.js) */;r.addColorStop(0,'rgba('+p+',.9)');r.addColorStop(.55,'rgba('+p+',.45)');r.addColorStop(1,'rgba('+p+',0)');g.fillStyle=r;g.fillRect(0,0,64,64);DFX.spr=c}catch(e){}},
 world(V){if(!V||!V.lw||!V.x)return;const live=DFX.on();let any=live;if(!any)for(let i=0;i<N_GR;i++)if(G[i*GS+3]>0){any=true;break}if(!any)return;
  const x=V.x,K=V.K||10,so=W.GRD&&isFinite(GRD.st)?GRD.st:0/* a tolóhenger lökete: a fej ennyivel előrébb van */,q0=V.lw(so,0),qa=V.lw(so+1,0),qb=V.lw(so,1),ox=q0[0],oy=q0[1],ax=qa[0]-ox,ay=qa[1]-oy,bx=qb[0]-ox,by=qb[1]-oy;
  let hc='#8a7356';try{hc=layer(S.depth)[4]}catch(e){}DFX.colors(hc);
  /* PixiJS 6. lépés: ha a részecskeréteg fut, a por és a szemcsék az atlaszból (js/gfxfx.js), itt csak a helyük kerül a poolba */const PX=!!(W.GFXP&&GFXP.want());
  // por (a szemcsék mögött)
  if(DFX.spr){for(let i=0;i<N_PF;i++){const o=i*PS;if(P[o+3]<=0)continue;const k=P[o+2]/P[o+3],r=(PF_R0+(PF_R1-PF_R0)*k)*K,a=P[o]-k*1.6,b=P[o+1]*(BORE_R*.7+k*.6);
   const al=(1-k)*(live?.9:.5);if(PX){GFXP.puff(ox+a*ax+b*bx,oy+a*ay+b*by,r,al,k);continue}x.globalAlpha=al;x.drawImage(DFX.spr,ox+a*ax+b*bx-r,oy+a*ay+b*by-r,r*2,r*2)}x.globalAlpha=1}
  // szemcsék
  for(let i=0;i<N_GR;i++){const o=i*GS,l=G[o+3];if(l<=0)continue;const a=G[o],b=G[o+1],s=G[o+4];if(PX){GFXP.grain(ox+a*ax+b*bx,oy+a*ay+b*by,s,G[o+5],cl(l/.5,0,1),i);continue}x.globalAlpha=cl(l/.5,0,1);x.fillStyle=DFX.C[G[o+5]|0];
   x.fillRect(ox+a*ax+b*bx-s*.5,oy+a*ay+b*by-s*.5,s,s)}
  x.globalAlpha=1},
 reset(){G.fill(0);P.fill(0);DFX.env=0;DFX.acc=DFX.pacc=0}};
DFX.G=G;DFX.P=P;
W.DFX=DFX;
if(W.on){on('frame',dt=>{try{DFX.frame(dt)}catch(e){}});on('world.front',V=>{try{DFX.world(V)}catch(e){if(W.DBG)DBG.err='drillfx: '+(e.message||e)}})}
})(typeof window!=='undefined'?window:globalThis);
