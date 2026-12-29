/* render/nukefx.js – a nukleáris jellegű robbanás rajza a világban (V.SX, V.SY): túltöltődő fúrófej, majd sekélyen gombafelhő.
   A tűzgolyó, az üreg és a szúrólángok minden robbanásnál közösek: render/boomfx.js. Időzítés: js/nuke.js. Itt vannak a lágy fényfoltok is (glow).
   A fényeket előre elkészített képek adják: képkockánként nincs foglalás. */
(function(W){
'use strict';
const K=W.WRECK,TAU=Math.PI*2,cl=(v,a,b)=>v<a?a:v>b?b:v,ss=u=>{u=cl(u,0,1);return u*u*(3-2*u)};
const h01=(i,j)=>{const v=Math.sin(i*91.7+j*47.3+3.1)*43758.5453;return v-Math.floor(v)};
let sp=null,up=0;// up: ennyivel emelkedik a kamera, hogy a felszín fölötti felhő is látszódjon, a rajz egységeiben
// lágy fényfoltok: fehér, sárga, narancs, vörös, füst
function sprites(){sp=[];if(!W.document||!document.createElement)return;for(const c of['255,255,255','255,226,140','255,132,34','196,30,8','112,86,66']){const q=document.createElement('canvas');q.width=q.height=128;const g=q.getContext('2d');if(!g)return;const r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,`rgba(${c},1)`);r.addColorStop(.35,`rgba(${c},.72)`);r.addColorStop(.7,`rgba(${c},.2)`);r.addColorStop(1,`rgba(${c},0)`);g.fillStyle=r;g.fillRect(0,0,128,128);sp.push(q)}}
function glow(x,i,px,py,rx,ry,a){if(!sp[i]||a<=.004)return;x.globalAlpha=a>1?1:a;x.drawImage(sp[i],px-rx,py-ry,rx*2,ry*2)}
const FX={glow,prepSp(){if(!sp)sprites()},
 // sekély robbanásnál a kamera a lökés után felemelkedik a felszínig és kissé távolodik
 cam(t,dt){const L=W.LOOK;if(!L||!(up>0)||!L.ok())return;const k=1-Math.exp(-dt*1.9),on=t>.5;if(!on)return;L.last=Date.now();const z=Math.max(L.minZ(),K.NK_ZOOM);L.z+=(z-L.z)*k;L.py+=(up-L.py)*k},
 draw(V){const B=W.DMG&&DMG.B;if(!B||B.kind!=='nuke'||!V.SX||!sp)return;const x=V.x,k=V.K,t=B.t-K.NK_PRE_S,X=V.SX(B.x),Y=V.SY(B.d);
  if(t<=0){const vh=W.LOOK?LOOK.C()[1]*2:V.h;up=NUK.O.vent>0&&B.d<K.NK_CAM_M?Math.max(0,vh*.8-V.Ys):0}
  x.save();x.lineJoin='round';x.lineCap='round';if(t<=0)FX.pre(x,X,Y,k,B.t/K.NK_PRE_S,V.ts||0);else if(NUK.O.vent>0)FX.cloud(x,V.SX(BMFX.O.x),V.Ys,k,t,V);x.restore()},
 // a fej belülről izzik fel: fényszálak a réseken, remegő kékesfehér mag
 pre(x,X,Y,k,u,ts){x.globalCompositeOperation='lighter';const f=.85+.15*Math.sin(ts/23),a=u*u;glow(x,2,X,Y,k*(3+9*a),k*(3+9*a),.55*u*f);glow(x,1,X,Y,k*(1.5+4*a),k*(1.5+4*a),.8*u*f);glow(x,0,X,Y,k*(.6+2.4*a),k*(.6+2.4*a),u*f);
  x.fillStyle='#fff3cf';for(let i=0;i<14;i++){const an=h01(i,50)*TAU+ts*.00025*(i%2?1:-1),l=k*(2+13*a*h01(i,51)),w=.03+.05*h01(i,52);x.globalAlpha=.55*u*(.5+.5*Math.sin(ts/40+i*2));x.beginPath();x.moveTo(X,Y);x.lineTo(X+Math.cos(an-w)*l,Y+Math.sin(an-w)*l);x.lineTo(X+Math.cos(an+w)*l,Y+Math.sin(an+w)*l);x.closePath();x.fill()}},
 // sekély robbanás: a gáz kitör, a felszín fölé gombafelhő emelkedik
 cloud(x,X,Y0,k,t,V){const o=NUK.O,q=t-.25;if(q<=0||Y0<-40*k)return;const s=.55+.6*o.vent;BMFX.cloud(x,X,Y0,k*s*24*(1-Math.exp(-q*.75)),k*s*(2.4+8.5*ss(q/3.4)),q,Math.min(1,q*5)*(1-ss((q-6)/2.5)))},
 // a kép vöröses derengése a robbanás után; „kevesebb mozgás” mellett halványabb
 hud(V){const B=W.DMG&&DMG.B;if(!B||B.kind!=='nuke')return;const t=B.t-K.NK_PRE_S,x=V.x,low=W.NAT&&NAT.reduced();x.save();
  if(t<=0){const u=B.t/K.NK_PRE_S;x.globalAlpha=(t>-K.NK_GAP_S?.6:.38*u);x.fillStyle='#050201';x.fillRect(0,0,V.w,V.h);x.restore();return}
  const h=BLAST.heat(t);x.globalCompositeOperation='lighter';x.globalAlpha=h*(low?.1:.26);x.fillStyle='#ff6a1c';x.fillRect(0,0,V.w,V.h);x.restore()}/* a villanás: render/doomfx.js */,
 text(V,a){const x=V.x,o=NUK.O;x.fillStyle=`rgba(255,196,120,${a})`;x.fillText('Hatóerő: '+NUK.num(o.w)+' kt · magnitúdó: '+NUK.num(o.mb),V.w/2,V.h*.2+86)}
};
W.NUKFX=FX;
if(W.on)on('world.front',V=>{try{FX.draw(V)}catch(e){if(W.DBG)DBG.err='nukefx: '+(e.message||e)}});
})(typeof window!=='undefined'?window:globalThis);
