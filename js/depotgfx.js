/* Drill Up – depó-rajz (4. fázis kinézet-bővítés, prémium újrarajzolás): szintfüggő épületek, portáldaru, burkolt/dupla szállítószalag,
   gőz-/dízel-/villany-/modern mozdony és háromféle vagon (kerekek a megtett úttal forognak). Csak rajzol, állapotot nem változtat.
   Szintek: s Raktártelep → silók száma/anyaga, b Szalag → szalag és csarnok típusa, v Vagonok → hossz és vagontípus, m Mozdony → mozdonytípus.
   Teljesítmény: az ég/hegyek/talaj/sín és az álló építmények két kész rétegbe (offscreen vászon) kerülnek, és csak akkor rajzolódnak újra,
   ha a méret, a szint, vagy (kvantálva) a napszak/napállás változik. Képkockánként csak a mozgó részek: daru, szalag, vonat, füst, fények.
   A fények előre elkészített sugárirányú „glow” sprite-ok (nincs képkockánkénti createRadialGradient, shadowBlur vagy filter). */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('depotgfx');
const L=k=>Math.min(6,Math.max(0,(S.bd&&S.bd[k])|0)),RL=k=>Math.max(0,(S.bd&&S.bd[k])|0),TAU=6.2832;
const mx=(a,b,u)=>a.map((v,i)=>v+(b[i]-v)*u);
const rgb=(a,al)=>(al==null?'rgb(':'rgba(')+Math.round(a[0])+','+Math.round(a[1])+','+Math.round(a[2])+(al==null?')':','+al+')');
const mixc=(a,b,u)=>rgb(mx(a,b,u));
const rrect=(x,a,b,c,d,r)=>{x.beginPath();if(x.roundRect)x.roundRect(a,b,c,d,r);else x.rect(a,b,c,d)};
const grad=(x,y0,y1,c0,c1,c2)=>{const g=x.createLinearGradient(0,y0,0,y1);g.addColorStop(0,c0);if(c2)g.addColorStop(.5,c2);g.addColorStop(1,c1);return g};
const hg=(x,x0,x1,st)=>{const g=x.createLinearGradient(x0,0,x1,0),n=st.length-1;for(let i=0;i<=n;i++)g.addColorStop(i/n,st[i]);return g};
const rnd=i=>{const s=Math.sin(i*127.1+311.7)*43758.5453;return s-Math.floor(s)};
const mkc=(w,h)=>{try{if(!W.document||!document.createElement)return null;const c=document.createElement('canvas');if(!c||!c.getContext)return null;c.width=Math.max(1,w|0);c.height=Math.max(1,h|0);return c}catch(e){return null}};
// ---------- előre elkészített fény-sprite-ok ----------
const SPR={};
function spr(col){if(col in SPR)return SPR[col];const c=mkc(64,64);if(c){const g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba('+col+',1)');r.addColorStop(.22,'rgba('+col+',.5)');r.addColorStop(.55,'rgba('+col+',.14)');r.addColorStop(1,'rgba('+col+',0)');g.fillStyle=r;g.fillRect(0,0,64,64)}SPR[col]=c;return c}
function glow(x,cx,cy,r,a,col){if(!(a>.01))return;const c=spr(col||'255,212,140');if(!c)return;x.globalAlpha=Math.min(1,a);x.drawImage(c,cx-r,cy-r,r*2,r*2);x.globalAlpha=1}
const WARM='255,212,140',COOL='170,210,255',RED='255,70,50';
function rivets(x,x0,x1,y,st,c){x.fillStyle=c||'rgba(255,255,255,.35)';for(let q=x0;q<=x1;q+=st)x.fillRect(q-.4,y-.4,.8,.8)}
function wheel(x,cx,cy,r,ang,sp,rim){sp=sp||6;
 x.fillStyle='#0d0e11';x.beginPath();x.arc(cx,cy,r,0,TAU);x.fill();
 x.fillStyle=rim||'#5b616a';x.beginPath();x.arc(cx,cy,r*.84,0,TAU);x.fill();
 x.fillStyle='#22252b';x.beginPath();x.arc(cx,cy,r*.68,0,TAU);x.fill();
 x.strokeStyle=rim?'#c79a48':'#8d939c';x.lineWidth=Math.max(.45,r*.12);x.beginPath();for(let i=0;i<sp;i++){const a=ang+i*TAU/sp;x.moveTo(cx+Math.cos(a)*r*.2,cy+Math.sin(a)*r*.2);x.lineTo(cx+Math.cos(a)*r*.66,cy+Math.sin(a)*r*.66)}x.stroke();
 x.fillStyle='#c9ced5';x.beginPath();x.arc(cx,cy,r*.22,0,TAU);x.fill();
 x.strokeStyle='rgba(255,255,255,.22)';x.lineWidth=Math.max(.4,r*.1);x.beginPath();x.arc(cx,cy,r*.92,3.7,5.7);x.stroke()}
function bogie(x,c,span,r,a){ // kéttengelyes forgóváz (talppont y=0)
 x.fillStyle='#17191d';rrect(x,c-span/2-r*.9,-r*2.05,span+r*1.8,r*.95,r*.3);x.fill();
 x.fillStyle='#2c3036';x.fillRect(c-1.2,-r*2.3,2.4,r*.7);
 wheel(x,c-span/2,-r,r,a,5);wheel(x,c+span/2,-r,r,a,5);
 x.fillStyle='#3a3e45';rrect(x,c-span/2+r*.4,-r*1.55,span-r*.8,r*.55,r*.2);x.fill();
 x.strokeStyle='#7d838c';x.lineWidth=.5;x.beginPath();x.moveTo(c-span/2+r*.5,-r*1.3);x.lineTo(c+span/2-r*.5,-r*1.3);x.stroke()}
// ---------- mozdonyok (az eleje x=0, jobbra néz, a sín felső éle y=0) ----------
// a vonat léptéke a gép léptékéhez (rajzegység/m × ennyi); a mozdony rajzmagassága egységben; a siló átmérője gép-méterben
const TRAIN_K=.11,TRAIN_H=50,SILO_K=5;
// v5.95: a csarnok portáldarujának részletei a gép léptékéhez igazodnak (kM px/m ÷ HALL_CK_PXM, legfeljebb HALL_CK_MAX-szoros)
const HALL_CK_PXM=10,HALL_CK_MAX=2.6;
const LOCO=[{n:'gőz',len:66},{n:'dízel',len:62},{n:'dízel',len:62},{n:'villany',len:54},{n:'villany',len:54},{n:'modern',len:64},{n:'modern',len:64}];
function beam(x,y0,y1){x.save();x.globalCompositeOperation='lighter';const g=x.createLinearGradient(0,0,76,0);g.addColorStop(0,'rgba(255,240,170,.5)');g.addColorStop(1,'rgba(255,240,170,0)');x.fillStyle=g;x.beginPath();x.moveTo(1,y0);x.lineTo(76,y0-10);x.lineTo(76,3);x.lineTo(1,y1);x.closePath();x.fill();x.restore()}
function panto(x,px,ry,single){ // áramszedő a tetőn (y=ry), felső éle −47.5
 x.strokeStyle='#cfd3d8';x.lineWidth=1.1;x.beginPath();
 if(single){x.moveTo(px-6,ry);x.lineTo(px+5,ry-11);x.lineTo(px-3,-47.5)}else{x.moveTo(px-7,ry);x.lineTo(px,ry-11);x.lineTo(px-7,-47);x.moveTo(px+7,ry);x.lineTo(px,ry-11);x.lineTo(px+7,-47)}
 x.stroke();x.fillStyle='#2a2d33';x.fillRect(px-5,ry-1,10,1.6);x.lineWidth=1.8;x.strokeStyle='#e1e4e8';x.beginPath();x.moveTo(px-8,-47.5);x.lineTo(px+5,-47.5);x.stroke()}
function loco(x,t,k,ph,mv,dk,rev){const ty=Math.min(6,k),night=dk>.25;
 if(ty===0){ // gőzmozdony + széntender (fekete-sárgaréz, steampunk)
  const a=ph*.16*(rev?-1:1);
  // tender
  x.fillStyle='#17181c';x.fillRect(-66,-10,21,3);
  x.fillStyle=grad(x,-21,-9,'#3a3d45','#121317');rrect(x,-66,-21,20,12,1.2);x.fill();
  x.fillStyle='#b88a3c';x.fillRect(-66,-21.6,20,1.2);x.fillRect(-66,-12.6,20,.7);rivets(x,-64.5,-47.5,-15.6,3,'rgba(230,190,110,.55)');
  x.fillStyle='#0f1012';x.beginPath();x.moveTo(-65,-21.6);x.quadraticCurveTo(-62,-26.5,-58,-24.6);x.quadraticCurveTo(-55,-28,-51,-24.8);x.quadraticCurveTo(-48.5,-25.5,-47,-21.6);x.fill();
  x.fillStyle='rgba(150,155,170,.5)';for(let i=0;i<7;i++)x.fillRect(-63.5+rnd(i)*15,-24.8+rnd(i+9)*2.4,.8,.8);
  wheel(x,-61,-3.6,3.6,a*1.6,6);wheel(x,-51,-3.6,3.6,a*1.6,6);
  // fülke
  x.fillStyle=grad(x,-31,-9,'#33363d','#16171b');x.fillRect(-46,-31,13,22);
  x.fillStyle='#2a2c31';x.beginPath();x.moveTo(-48.5,-31);x.quadraticCurveTo(-40,-35,-31.5,-31);x.lineTo(-31.5,-30);x.lineTo(-48.5,-30);x.fill();
  x.fillStyle='#b88a3c';x.fillRect(-48.5,-30.4,17,.8);
  x.fillStyle=night?'#ffd66b':'#9fc4e0';rrect(x,-43,-27.5,6.5,6.5,1.6);x.fill();x.strokeStyle='#c79a48';x.lineWidth=.8;x.stroke();
  x.fillStyle='rgba(255,255,255,.35)';x.fillRect(-42.4,-26.9,1.4,5);
  // kazán
  x.fillStyle=grad(x,-27,-10,'#5a5f69','#121317','#2c2f36');rrect(x,-33,-27,29,17,7);x.fill();
  x.fillStyle='rgba(255,255,255,.2)';x.fillRect(-31,-25.4,25,1);
  x.fillStyle='#c79a48';[-27,-19,-11].forEach(b=>{x.fillRect(b,-27,1.7,17);x.fillStyle='#f0cf86';x.fillRect(b,-26.4,.6,15.8);x.fillStyle='#c79a48'});
  // füstszekrény + ajtó
  x.fillStyle='#141518';x.fillRect(-6,-27,6,17);x.fillStyle=grad(x,-27,-10,'#3a3d45','#17181b');x.beginPath();x.arc(0,-18.5,8.4,-1.57,1.57);x.fill();
  x.strokeStyle='#5a5e66';x.lineWidth=.6;x.beginPath();x.arc(0,-18.5,6.2,-1.4,1.4);x.stroke();x.fillStyle='#c79a48';x.beginPath();x.arc(2.4,-18.5,1,0,TAU);x.fill();
  // kémény (kiszélesedő peremmel), dóm, biztonsági szelep
  x.fillStyle=hg(x,-16,-9,['#2a2c31','#4a4d55','#141518']);x.beginPath();x.moveTo(-15,-27);x.lineTo(-16,-36);x.lineTo(-9,-36);x.lineTo(-10,-27);x.fill();
  x.fillStyle='#c79a48';rrect(x,-18,-39,11,3,1);x.fill();x.fillStyle='#f0cf86';x.fillRect(-17,-38.6,9,.6);
  x.fillStyle=hg(x,-28,-20,['#9a6e2a','#f0cf86','#b88a3c','#7a5520']);x.beginPath();x.arc(-24,-27,4.2,Math.PI,0);x.fill();
  x.fillStyle='#c79a48';x.fillRect(-31.2,-30,2.2,3);x.fillStyle='#f0cf86';x.fillRect(-31.6,-30.6,3,.9);
  // fényszóró
  x.fillStyle='#22252a';x.fillRect(-4.4,-31,4,4);x.fillStyle=night?'#fff3b8':'#e8c46a';x.beginPath();x.arc(-1.6,-29,1.5,0,TAU);x.fill();
  // futóbak, vörös keret, henger, kotró
  x.fillStyle='#24262b';x.fillRect(-44,-10.5,44,3);x.fillStyle='#8c2a20';x.fillRect(-44,-8.2,44,1.4);x.fillStyle='rgba(255,255,255,.18)';x.fillRect(-44,-10.5,44,.5);
  x.fillStyle=grad(x,-13,-6,'#4a4d55','#1b1d21');rrect(x,-11,-13,9,6,1.4);x.fill();x.fillStyle='#c79a48';x.fillRect(-2.4,-13,1.2,6);
  x.fillStyle='#8c2a20';x.fillRect(-1,-10,2.2,3);
  x.fillStyle='#2a2d33';x.beginPath();x.moveTo(0,-7.5);x.lineTo(7,-.4);x.lineTo(0,-.4);x.fill();x.strokeStyle='#6b7079';x.lineWidth=.5;x.beginPath();for(let i=1;i<4;i++){x.moveTo(0,-7.5+i*1.8);x.lineTo(1.8*i,-.4)}x.stroke();
  for(const cx of[-38,-26,-14])wheel(x,cx,-6.4,6.4,a,10,'#7a2a20');
  const px=Math.cos(a)*2.6,py=Math.sin(a)*2.6;x.strokeStyle='#b5bac2';x.lineWidth=1.6;x.beginPath();x.moveTo(-38+px,-6.4+py);x.lineTo(-14+px,-6.4+py);x.stroke();
  x.strokeStyle='#d8dce2';x.lineWidth=.5;x.beginPath();x.moveTo(-38+px,-6.9+py);x.lineTo(-14+px,-6.9+py);x.stroke();
  x.strokeStyle='#9aa0a8';x.lineWidth=2;x.beginPath();x.moveTo(-14+px,-6.4+py);x.lineTo(-4,-10);x.stroke();
  if(night)beam(x,-31,-27)}
 else if(ty<3){if(W.DX&&DX.diesel&&DX.diesel(x,t,ph,mv,dk,rev,ty))return;
  x.fillStyle=grad(x,-29,-9,'#468a58','#1f4a2c');x.fillRect(-60,-24,60,15);const a=ph*.2*(rev?-1:1);for(const c of[-14.5,-45.5])bogie(x,c,11,3.5,a)}
 else if(ty<5){ // villanymozdony (3: kék, 4: bordó-ezüst)
  const B=ty===3?['#5a9ad8','#2a5d98','#173561']:['#b8463c','#7c2620','#4a1612'],a=ph*.2*(rev?-1:1);
  x.fillStyle='#1d1f24';x.fillRect(-54,-9.4,54,3);
  bogie(x,-12.5,8.6,4.2,a);bogie(x,-41.5,8.6,4.2,a);
  x.fillStyle=grad(x,-28,-8,B[0],B[2],B[1]);x.beginPath();x.moveTo(-54,-26.5);x.lineTo(-7,-26.5);x.quadraticCurveTo(0,-26,.4,-18);x.lineTo(.4,-9);x.lineTo(-54,-9);x.closePath();x.fill();
  x.fillStyle='rgba(255,255,255,.22)';x.fillRect(-54,-26.5,48,.9);x.fillStyle='rgba(0,0,0,.25)';x.fillRect(-54,-10.6,54.4,1.6);
  x.fillStyle=ty===3?'#f0f2f5':'#d9dde2';x.fillRect(-54,-17,54.4,2.2);x.fillStyle=ty===3?'#e6b92e':'#2a2d33';x.fillRect(-54,-14.4,54.4,.6);
  x.strokeStyle='rgba(0,0,0,.35)';x.lineWidth=.45;x.beginPath();for(const sx of[-44,-14]){x.moveTo(sx,-25);x.lineTo(sx,-11)}x.stroke();
  for(let i=0;i<5;i++){const gx=-39+i*4.6;x.fillStyle='rgba(0,0,0,.35)';rrect(x,gx,-24,3.6,6.5,.6);x.fill();x.fillStyle='rgba(255,255,255,.14)';for(let j=0;j<5;j++)x.fillRect(gx+.4,-23.4+j*1.25,2.8,.4)}
  const gl=night?'rgba(255,226,150,.85)':'rgba(176,214,244,.75)';
  x.fillStyle='#141a22';rrect(x,-52.5,-24.4,7.6,6.6,.8);x.fill();rrect(x,-12,-24.4,6.6,6.6,.8);x.fill();
  x.fillStyle=gl;rrect(x,-51.9,-23.8,6.4,5.4,.6);x.fill();rrect(x,-11.4,-23.8,5.4,5.4,.6);x.fill();
  x.fillStyle='#141a22';x.beginPath();x.moveTo(-5,-25.6);x.lineTo(-1.6,-25.2);x.quadraticCurveTo(.2,-23,0,-18.6);x.lineTo(-5,-18.6);x.fill();
  x.fillStyle=gl;x.beginPath();x.moveTo(-4.4,-25);x.lineTo(-1.9,-24.6);x.quadraticCurveTo(-.5,-22.6,-.6,-19.2);x.lineTo(-4.4,-19.2);x.fill();
  x.fillStyle='rgba(255,255,255,.4)';x.fillRect(-51.2,-23.4,1.2,4.4);
  // tető: szigetelők, ellenállás-szekrény, áramszedő
  x.fillStyle='#8a9098';x.fillRect(-52,-28,46,1.6);x.fillStyle='#5a6068';rrect(x,-30,-30.4,10,2.6,.6);x.fill();x.fillStyle='rgba(255,255,255,.25)';x.fillRect(-30,-30.4,10,.5);
  x.fillStyle='#e8e2d4';for(const ix of[-46,-36,-14])x.fillRect(ix-.7,-30,1.4,2);
  panto(x,-20,-28.4,false);
  x.fillStyle='#e9eaed';rrect(x,-30,-13.5,7,2.4,.4);x.fill();x.fillStyle=B[2];x.font='bold 2px sans-serif';x.fillText(ty===3?'V43':'V63',-29.4,-11.6);
  x.fillStyle=night?'#fff4b8':'#e8dca0';x.beginPath();x.arc(-.6,-12.6,1.5,0,TAU);x.fill();x.fillStyle=night?'#ffb0a0':'#7b2a22';x.beginPath();x.arc(-1.4,-22.4,.7,0,TAU);x.fill();
  x.fillStyle='#d3d6db';x.fillRect(.4,-11,1.4,2);x.fillRect(-55.4,-11,1.4,2);
  if(night)beam(x,-14.5,-11)}
 else { // modern, áramvonalas (5: piros, 6: sötétkék-sárgaréz)
  const st=ty===5?'#c4352b':'#1f3f66',st2=ty===5?'#8e2219':'#c79a48',a=ph*.22*(rev?-1:1);
  for(const bx of[-10,-18,-48,-56])wheel(x,bx,-3.8,3.8,a,6);
  x.fillStyle=grad(x,-27,-6,'#ffffff','#a9b3c2','#e2e7ee');x.beginPath();x.moveTo(-64,-25);x.lineTo(-24,-26);x.quadraticCurveTo(-4,-25,2,-13);x.quadraticCurveTo(1,-8,-6,-7);x.lineTo(-64,-7);x.closePath();x.fill();
  x.fillStyle='rgba(255,255,255,.7)';x.beginPath();x.moveTo(-64,-24.4);x.lineTo(-24,-25.4);x.quadraticCurveTo(-12,-25,-6,-21.6);x.lineTo(-8,-21.6);x.quadraticCurveTo(-14,-24.4,-24,-24.6);x.lineTo(-64,-23.8);x.fill();
  x.fillStyle=st;x.beginPath();x.moveTo(-64,-12.4);x.lineTo(-2.5,-12.4);x.lineTo(-5.4,-7.4);x.lineTo(-64,-7.4);x.fill();x.fillStyle=st2;x.fillRect(-64,-13.4,61,.7);
  // ablaksáv
  const gl=night?'rgba(255,224,150,.8)':'rgba(120,170,215,.55)';
  x.fillStyle='#0f151d';rrect(x,-61,-22.4,40,5.6,1.4);x.fill();for(let i=0;i<7;i++){x.fillStyle=gl;x.fillRect(-60+i*5.6,-21.8,4.4,4.4)}
  x.fillStyle='rgba(255,255,255,.18)';for(let i=0;i<7;i++)x.fillRect(-60+i*5.6,-21.8,1.2,4.4);
  x.fillStyle='#0f151d';x.beginPath();x.moveTo(-18,-23.5);x.quadraticCurveTo(-5,-23,-1.5,-15);x.lineTo(-18,-15);x.fill();
  x.fillStyle=night?'rgba(255,224,150,.45)':'rgba(150,210,255,.4)';x.beginPath();x.moveTo(-16.5,-22.6);x.quadraticCurveTo(-7,-22,-4.2,-16.4);x.lineTo(-16.5,-16.4);x.fill();
  x.strokeStyle='rgba(0,0,0,.25)';x.lineWidth=.45;x.beginPath();x.moveTo(-34,-24.6);x.lineTo(-34,-8);x.moveTo(-26,-24.8);x.lineTo(-26,-8);x.stroke();
  // szoknya a forgóvázak előtt
  x.fillStyle='#2a2e35';rrect(x,-60,-6.6,15,3,1.2);x.fill();rrect(x,-22,-6.6,15,3,1.2);x.fill();x.fillStyle='#1b1d21';x.fillRect(-64,-7,64,1.2);
  panto(x,-40,-25.6,true);
  x.fillStyle=night?'#ffffff':'#e6ecf5';x.beginPath();x.ellipse(-.4,-12,1.9,1.1,-.4,0,TAU);x.fill();
  if(mv){x.fillStyle='rgba(120,200,255,.35)';x.fillRect(-64,-6.5,64,1)}
  if(night)beam(x,-14,-10)}}
// ---------- vagonok ----------
function wagon(x,wl,ty,ph,loaded,rev,seed){const a=ph*.2*(rev?-1:1),bh=ty===0?15:ty===1?13:16,top=-9-bh,r=3.1,sp=Math.max(6.8,wl*.2);
 // ütközők, kapcsoló, alváz
 x.fillStyle='#2a2d33';x.fillRect(-wl-1.2,-10.6,1.6,2);x.fillRect(-.6,-10.6,1.6,2);x.fillStyle='#c9ced5';x.fillRect(-wl-1.6,-10.4,.6,1.6);x.fillRect(.8,-10.4,.6,1.6);
 x.strokeStyle='#14151a';x.lineWidth=.9;x.beginPath();x.moveTo(0,-9.6);x.lineTo(2,-9.6);x.stroke();
 bogie(x,-wl*.2,sp,r,a);bogie(x,-wl*.8,sp,r,a);
 x.fillStyle='#22252a';x.fillRect(-wl,-10.2,wl,2.6);x.fillStyle='rgba(255,255,255,.14)';x.fillRect(-wl,-10.2,wl,.5);
 if(ty===0){ // nyitott garatkocsi (acél)
  x.fillStyle=grad(x,top,-9,'#7b818b','#363940','#5d626b');x.beginPath();x.moveTo(-wl+.6,top);x.lineTo(-.6,top);x.lineTo(-3.2,-9.6);x.lineTo(-wl+3.2,-9.6);x.closePath();x.fill();
  x.fillStyle='#2b2e34';const hw=wl*.16;for(const c of[-wl*.38,-wl*.62]){x.beginPath();x.moveTo(c-hw,-9.6);x.lineTo(c+hw,-9.6);x.lineTo(c+hw*.4,-7.2);x.lineTo(c-hw*.4,-7.2);x.fill()}
  for(let i=1;i<5;i++){const q=-wl+i*wl/5;x.fillStyle='rgba(0,0,0,.35)';x.fillRect(q-.4,top+1,1,bh-1.6);x.fillStyle='rgba(255,255,255,.18)';x.fillRect(q+.6,top+1,.45,bh-1.6)}
  x.fillStyle='#9aa0a8';x.fillRect(-wl,top-1.6,wl,2);x.fillStyle='#d4d8de';x.fillRect(-wl,top-1.6,wl,.5);rivets(x,-wl+2,-2,top+2.4,2.4,'rgba(255,255,255,.3)')}
 else if(ty===1){ // nyitott kocsi (gondola, rozsdabarna acél)
  x.fillStyle=grad(x,top,-9,'#8e6440','#4a2f1b','#704c2e');x.fillRect(-wl+.6,top,wl-1.2,bh-.6);
  x.fillStyle='rgba(0,0,0,.22)';for(let j=1;j<3;j++)x.fillRect(-wl+.6,top+j*bh/3,wl-1.2,.6);
  for(let i=0;i<=6;i++){const q=-wl+1+i*(wl-2)/6;x.fillStyle='#3a2616';x.fillRect(q-.6,top,1.3,bh-.6);x.fillStyle='rgba(255,220,170,.18)';x.fillRect(q-.6,top,.4,bh-.6)}
  x.fillStyle='rgba(30,18,10,.25)';for(let i=0;i<4;i++)x.fillRect(-wl+3+rnd(seed+i)*(wl-8),top+bh*.4,1.6,bh*.5);
  x.fillStyle='#a0a6ae';x.fillRect(-wl,top-1.4,wl,1.8);x.fillStyle='#dfe2e6';x.fillRect(-wl,top-1.4,wl,.45)}
 else { // fedett garatkocsi
  x.fillStyle=grad(x,top,-9,'#e4e8ee','#868d98','#c2c8d0');rrect(x,-wl+.6,top,wl-1.2,bh,3.4);x.fill();
  x.fillStyle='rgba(255,255,255,.5)';x.fillRect(-wl+3,top+1,wl-6,.7);
  for(let i=1;i<6;i++){const q=-wl+i*wl/6;x.fillStyle='rgba(60,66,76,.35)';x.fillRect(q-.3,top+2,.8,bh-4)}
  x.fillStyle='#4a5260';for(const hx of[.25,.55,.85]){rrect(x,-wl*hx-3,top-1.2,6,2.2,1);x.fill()}
  x.fillStyle='#c4352b';x.fillRect(-wl+.6,-13.4,wl-1.2,2);x.fillStyle='#e6b92e';x.fillRect(-wl+.6,-11.4,wl-1.2,.5);
  x.fillStyle='#2b2e34';for(const c of[-wl*.38,-wl*.62]){x.beginPath();x.moveTo(c-3,-9.2);x.lineTo(c+3,-9.2);x.lineTo(c+1.4,-7.2);x.lineTo(c-1.4,-7.2);x.fill()}}
 if(loaded&&ty<2){x.fillStyle='#5e4528';x.beginPath();x.moveTo(-wl+2,top);x.quadraticCurveTo(-wl*.75,top-6,-wl/2,top-5.6);x.quadraticCurveTo(-wl*.25,top-6.4,-2,top);x.fill();
  x.fillStyle='#7d5e36';x.beginPath();x.moveTo(-wl*.8,top-2);x.quadraticCurveTo(-wl*.55,top-6.4,-wl*.3,top-3);x.fill();
  for(let i=0;i<7;i++){const gx=-wl+3+rnd(seed*7+i)*(wl-6),gy2=top-1-rnd(seed+i*3)*3.6;x.fillStyle=i%3===0?'#f2d27a':i%3===1?'#3a2c1c':'#a3896a';x.fillRect(gx,gy2,i%3===0?.8:1.2,i%3===0?.8:1)}}}
// ---------- statikus rétegek (offscreen) ----------
function ridge(x,w,gy,f,c0,c1,y0){x.fillStyle=grad(x,y0,gy,c0,c1);x.beginPath();x.moveTo(0,gy+1);for(let i=0;i<=w+6;i+=5)x.lineTo(i,f(i));x.lineTo(w+6,gy+1);x.closePath();x.fill()}
function skyLayer(x,G){const{w,h,gy,ry,dk,twil,topA,botA,isDay,scx,scy,N}=G;
 x.fillStyle=grad(x,0,gy,rgb(topA),rgb(botA));x.fillRect(0,0,w,gy+4);
 if(twil>.04){const g=x.createLinearGradient(0,gy-h*.42,0,gy);g.addColorStop(0,'rgba(255,140,80,0)');g.addColorStop(1,'rgba(255,150,80,'+(twil*.5).toFixed(3)+')');x.fillStyle=g;x.fillRect(0,gy-h*.42,w,h*.42)}
 if(dk>.18){for(let i=0;i<80;i++){const s=rnd(i+7),a=(dk-.18)*(.3+.65*s);x.fillStyle='rgba(255,255,255,'+a.toFixed(3)+')';const z=s>.9?1.6:s>.6?1.1:.7;x.fillRect(rnd(i)*w,rnd(i+99)*gy*.78,z,z)}}
 // nap / hold
 if(isDay){const g=x.createRadialGradient(scx,scy,0,scx,scy,54);g.addColorStop(0,'rgba(255,240,190,.75)');g.addColorStop(.25,'rgba(255,226,150,.28)');g.addColorStop(1,'rgba(255,220,150,0)');x.fillStyle=g;x.fillRect(scx-54,scy-54,108,108);
  x.fillStyle='#fff6d0';x.beginPath();x.arc(scx,scy,8.5,0,TAU);x.fill();x.fillStyle='#ffe38a';x.beginPath();x.arc(scx,scy,7,0,TAU);x.fill()}
 else{const g=x.createRadialGradient(scx,scy,0,scx,scy,40);g.addColorStop(0,'rgba(210,225,255,.35)');g.addColorStop(1,'rgba(210,225,255,0)');x.fillStyle=g;x.fillRect(scx-40,scy-40,80,80);
  x.save();x.beginPath();x.arc(scx,scy,7.5,0,TAU);x.clip();x.fillStyle='#eef2fa';x.fillRect(scx-8,scy-8,16,16);x.fillStyle='rgba(150,160,185,.45)';for(const[a,b,r]of[[-2.5,-1.5,1.8],[2,2,1.3],[1.5,-3,1],[-1,3.4,.9]]){x.beginPath();x.arc(scx+a,scy+b,r,0,TAU);x.fill()}
  x.fillStyle='rgba(12,18,44,.72)';x.beginPath();x.arc(scx+4.2,scy-2,7.2,0,TAU);x.fill();x.restore()}
 // távoli hegyek (légköri perspektíva), középső dombok fenyőkkel, közeli dombok
 const fA=mx(mx([110,134,160],[28,34,58],N),botA,.35),fB=mx(fA,botA,.55);
 const f1=i=>gy-h*.24-h*.07*Math.sin(i*.012+1.3)-h*.04*Math.sin(i*.031+2)-h*.025*Math.abs(Math.sin(i*.075+.4));
 ridge(x,w,gy,f1,rgb(fA),rgb(fB),gy-h*.36);
 // hó/kőzet élfény a távoli gerinceken
 x.strokeStyle=rgb(mx(fA,[255,255,255],.18*(1-N)),.6);x.lineWidth=.8;x.beginPath();for(let i=0;i<=w;i+=5){const y=f1(i);i?x.lineTo(i,y+.4):x.moveTo(i,y+.4)}x.stroke();
 // távoli aknatorony sziluett
 const hx=w*.9,hy=f1(hx)+2;x.strokeStyle=rgb(mx(fA,[20,24,34],.45));x.lineWidth=1;x.beginPath();x.moveTo(hx-5,hy);x.lineTo(hx,hy-17);x.lineTo(hx+5,hy);x.moveTo(hx-3.2,hy-6);x.lineTo(hx+3.2,hy-6);x.moveTo(hx-1.8,hy-11);x.lineTo(hx+1.8,hy-11);x.stroke();x.beginPath();x.arc(hx,hy-17,2.2,0,TAU);x.stroke();
 G.tower={x:hx,y:hy-19.5};
 indLayer(x,G,fA);
 const mA=mx(mx([70,110,84],[18,30,34],N),botA,.18),mB=mx(mA,botA,.3);
 const f2=i=>gy-h*.12-h*.04*Math.sin(i*.019+.5)-h*.025*Math.sin(i*.047+1.1);
 ridge(x,w,gy,f2,rgb(mA),rgb(mB),gy-h*.18);
 x.fillStyle=rgb(mx(mA,[10,20,18],.35));for(let i=0;i<w;i+=4+rnd(i)*7){const y=f2(i)+1.5,th=4+rnd(i+3)*6;x.beginPath();x.moveTo(i-th*.32,y+1);x.lineTo(i,y-th);x.lineTo(i+th*.32,y+1);x.fill()}
 if(N>.45){for(let i=0;i<26;i++){const lx=rnd(i+40)*w,ly=f2(lx)+2+rnd(i+60)*h*.05;x.fillStyle='rgba(255,214,130,'+((N-.45)*1.4*(.4+.6*rnd(i))).toFixed(3)+')';x.fillRect(lx,ly,1.1,1.1)}}
 const nA=mx([78,118,60],[16,30,22],N),nB=mx([60,96,48],[12,24,18],N);
 ridge(x,w,gy,i=>gy-h*.045-h*.02*Math.sin(i*.024+2.2)-h*.012*Math.sin(i*.07),rgb(nA),rgb(nB),gy-h*.08);
 // talaj: fű, kavicsos udvar, ágyazat, talpfák, sín
 x.fillStyle=grad(x,gy,h,rgb(mx([86,124,64],[18,32,24],N)),rgb(mx([52,84,42],[10,20,16],N)));x.fillRect(0,gy,w,h-gy);
 const yA=mx([150,140,120],[40,38,40],N),yB=mx([118,110,94],[30,29,31],N);x.fillStyle=grad(x,gy+1,ry-4,rgb(yA),rgb(yB));x.fillRect(0,gy+1.5,w,ry-4-gy-1.5);
 for(let i=0;i<300;i++){const px=rnd(i+300)*w,py=gy+2+rnd(i+700)*(ry-gy-7);x.fillStyle=i%2?'rgba(0,0,0,.16)':'rgba(255,255,255,.13)';x.fillRect(px,py,1+rnd(i)*.8,.8)}
 x.fillStyle='rgba(0,0,0,.08)';for(let i=0;i<3;i++)x.fillRect(0,gy+(ry-gy)*(.3+i*.17),w,.8);
 x.fillStyle=rgb(mx([96,138,70],[20,36,26],N));x.fillRect(0,gy,w,2);x.fillStyle='rgba(0,0,0,.18)';x.fillRect(0,gy+2,w,1);
 x.strokeStyle=rgb(mx([110,150,78],[24,40,28],N));x.lineWidth=.7;x.beginPath();for(let i=0;i<w;i+=3+rnd(i)*5){x.moveTo(i,gy+1);x.lineTo(i+.6,gy-1.5-rnd(i+1)*1.6)}x.stroke();
 const bA=mx([128,120,110],[36,34,36],N);x.fillStyle=grad(x,ry-5,ry+10,rgb(mx(bA,[255,255,255],.08)),rgb(mx(bA,[0,0,0],.35)));x.beginPath();x.moveTo(0,ry-4);x.lineTo(w,ry-4);x.lineTo(w,ry+10);x.lineTo(0,ry+10);x.fill();
 for(let i=0;i<420;i++){const px=rnd(i+900)*w,py=ry-4+rnd(i+1500)*13;x.fillStyle=i%3===0?'rgba(255,255,255,.2)':i%3===1?'rgba(0,0,0,.28)':'rgba(120,100,80,.35)';x.fillRect(px,py,1.3,1)}
 const sl=mx([92,68,46],[28,23,21],N);for(let q=-3;q<w;q+=11){x.fillStyle=rgb(sl);x.fillRect(q,ry+.6,7.4,3.6);x.fillStyle='rgba(255,255,255,.13)';x.fillRect(q,ry+.6,7.4,.7);x.fillStyle='rgba(0,0,0,.3)';x.fillRect(q,ry+4.2,7.4,.9);x.fillStyle='#24262b';x.fillRect(q+2.6,ry+1.6,2.2,1.2)}
 x.fillStyle=rgb(mx([70,74,82],[30,32,38],N));x.fillRect(0,ry-3.6,w,1.1);x.fillStyle='rgba(255,255,255,.2)';x.fillRect(0,ry-3.6,w,.35);
 x.fillStyle='#34373d';x.fillRect(0,ry,w,2.4);x.fillStyle=rgb(mx([206,210,218],[96,104,120],N));x.fillRect(0,ry-1,w,1.3);x.fillStyle='rgba(255,255,255,.35)';x.fillRect(0,ry-1,w,.4);x.fillStyle='rgba(0,0,0,.4)';x.fillRect(0,ry+2.4,w,.8);
 // sín előtti sáv (a kikötő balra rajzolja a sajátját)
 x.fillStyle=grad(x,ry+10,h,rgb(mx([80,116,60],[16,30,22],N)),rgb(mx([58,88,44],[10,20,16],N)));x.fillRect(0,ry+10,w,h-ry-10);
 x.strokeStyle=rgb(mx([104,146,74],[22,38,28],N));x.lineWidth=.7;x.beginPath();for(let i=w*.68;i<w;i+=2.5+rnd(i)*4){const y=ry+12+rnd(i+5)*(h-ry-14);x.moveTo(i,y);x.lineTo(i+.8,y-2-rnd(i+2)*2)}x.stroke()}
// ipari telep a háttérben (légköri perspektívával): fűrészfogas csarnokok, hűtőtorony, tartályok, csőhíd, kémények, reflektortornyok.
// Statikus (a gyorsítótárazott égbolt-rétegbe kerül); a füst és az éjszakai fények a paint()-ben élnek (G.chim, G.flood).
function indLayer(x,G,fA){const{w,h,gy,N}=G,base=gy-h*.1,sil=mx(mx(fA,[24,28,36],.55),[10,12,18],N*.6),sil2=mx(sil,[0,0,0],.18),hi=mx(sil,[255,240,210],.12*(1-N));
 const S0=Math.max(.8,Math.min(1.6,h/236));G.chim=[];G.flood=[];G.win=[];
 const col=(c)=>{x.fillStyle=rgb(c)};
 // csarnokok fűrészfogas tetővel
 for(const[cx0,ww,hh,n]of[[.34,.13,.2,5],[.47,.09,.15,3],[.71,.12,.18,4]]){const X=w*cx0,W2=w*ww,H2=h*hh*S0*.85,Y=base-H2;col(sil);x.fillRect(X,Y,W2,H2+h*.12);
  const tw=W2/n;for(let i=0;i<n;i++){x.beginPath();x.moveTo(X+i*tw,Y);x.lineTo(X+i*tw,Y-h*.035*S0);x.lineTo(X+(i+1)*tw,Y);x.closePath();x.fill();x.fillStyle=rgb(hi,.5);x.fillRect(X+i*tw,Y-h*.035*S0,1,h*.035*S0);col(sil)}
  for(let i=0;i<n*2;i++){const wx=X+4+i*(W2-8)/(n*2),wy=Y+H2*.35;G.win.push([wx,wy,Math.max(2,(W2-8)/(n*2)-3),H2*.18])}}
 // hűtőtorony (hiperboloid)
 {const X=w*.6,R=w*.032*S0,H2=h*.3*S0,Y=base-H2;col(sil2);x.beginPath();x.moveTo(X-R*1.15,base+2);x.quadraticCurveTo(X-R*.55,Y+H2*.45,X-R*.78,Y);x.lineTo(X+R*.78,Y);x.quadraticCurveTo(X+R*.55,Y+H2*.45,X+R*1.15,base+2);x.closePath();x.fill();
  x.fillStyle=rgb(hi,.35);x.beginPath();x.moveTo(X-R*1.15,base+2);x.quadraticCurveTo(X-R*.55,Y+H2*.45,X-R*.78,Y);x.lineTo(X-R*.6,Y);x.quadraticCurveTo(X-R*.35,Y+H2*.45,X-R*.85,base+2);x.closePath();x.fill();G.chim.push([X,Y,R*1.3,1])}
 // kémények piros-fehér sávval
 for(const[cx0,hh]of[[.43,.36],[.455,.3],[.78,.33]]){const X=w*cx0,H2=h*hh*S0,Y=base-H2,cw=Math.max(3,w*.006*S0);col(sil2);x.beginPath();x.moveTo(X-cw,base);x.lineTo(X-cw*.7,Y);x.lineTo(X+cw*.7,Y);x.lineTo(X+cw,base);x.closePath();x.fill();
  for(let k=0;k<2;k++){x.fillStyle=rgb(mx([170,60,50],sil,.55+N*.3));x.fillRect(X-cw*.72,Y+k*H2*.09+1,cw*1.44,H2*.045)}G.chim.push([X,Y,cw*1.2,0]);G.flood.push([X,Y-1,1])}
 // tartályok (gömb + hengeres)
 for(const[cx0,r0]of[[.86,.022],[.9,.018]]){const X=w*cx0,R=w*r0*S0,Y=base-R*1.5;col(sil);x.fillRect(X-R*.55,Y,1.4,R*1.5);x.fillRect(X+R*.45,Y,1.4,R*1.5);x.beginPath();x.arc(X,Y,R,0,TAU);x.fill();x.fillStyle=rgb(hi,.45);x.beginPath();x.arc(X-R*.3,Y-R*.3,R*.45,0,TAU);x.fill()}
 {const X=w*.24,W2=w*.05,H2=h*.1*S0;col(sil);rrect(x,X,base-H2,W2,H2+4,3);x.fill();x.fillStyle=rgb(hi,.4);x.fillRect(X,base-H2+H2*.3,W2,1);x.fillRect(X,base-H2+H2*.65,W2,1)}
 // csőhíd a csarnokok között
 {const y=base-h*.12*S0;x.strokeStyle=rgb(sil2);x.lineWidth=Math.max(1.4,2*S0);x.beginPath();x.moveTo(w*.24,y);x.lineTo(w*.92,y);x.moveTo(w*.24,y+3*S0);x.lineTo(w*.92,y+3*S0);x.stroke();x.lineWidth=1;x.beginPath();for(let i=w*.25;i<w*.92;i+=w*.03){x.moveTo(i,y);x.lineTo(i,base)}x.stroke()}
 // reflektortornyok (rácsos)
 for(const cx0 of[.3,.66,.95]){const X=w*cx0,H2=h*.26*S0,Y=base-H2;x.strokeStyle=rgb(sil2);x.lineWidth=1;x.beginPath();x.moveTo(X-3,base);x.lineTo(X,Y);x.lineTo(X+3,base);for(let k=1;k<6;k++){const yy=base-H2*k/6,ww=3*(1-k/6);x.moveTo(X-ww,yy);x.lineTo(X+ww,yy-H2/12)}x.stroke();col(sil2);x.fillRect(X-4,Y-2,8,3);G.flood.push([X,Y-.5,0])}
 // éjjel: kivilágított ablaksorok
 if(N>.35){x.fillStyle='rgba(255,206,120,'+((N-.35)*.9).toFixed(3)+')';for(const[wx,wy,ww,wh]of G.win)if(rnd(wx)>.3)x.fillRect(wx,wy,ww,wh)}}
function hallLayer(x,G){const{w,h,gy,dk,N,u,bx,bw,bh,by,lb,rb}=G;
 const t=lb>=4?2:lb>=2?1:0,clad=[[124,112,98],[118,128,140],[54,96,104]][t],cA=mx(clad,[26,28,36],N*.9);
 // talaj-árnyék
 x.fillStyle=grad(x,gy-2,gy+7,'rgba(0,0,0,.35)','rgba(0,0,0,0)');x.fillRect(bx-9,gy-1,bw+18,8);
 // belső hátfal (hullámlemez) + világítóablak-sáv
 x.fillStyle=grad(x,by,gy,rgb(mx(cA,[0,0,0],.25)),rgb(mx(cA,[0,0,0],.6)));x.fillRect(bx,by,bw,bh);
 for(let q=bx+2;q<bx+bw;q+=3.2){x.fillStyle='rgba(255,255,255,.07)';x.fillRect(q,by+4,.9,bh-4);x.fillStyle='rgba(0,0,0,.16)';x.fillRect(q+1.3,by+4,.9,bh-4)}
 const wy=by+7,wh=Math.max(4,bh*.09);x.fillStyle='#1a1d22';x.fillRect(bx+2,wy-1,bw-4,wh+2);
 const glass=N>.35?rgb(mx([255,214,140],[255,190,110],N-.35)):'rgb(150,190,220)';
 for(let q=bx+4;q<bx+bw-6;q+=9){x.fillStyle=glass;x.fillRect(q,wy,7.4,wh);x.fillStyle='rgba(255,255,255,'+(N>.35?.2:.35)+')';x.fillRect(q,wy,2,wh)}
 G.hwin={y:wy+wh/2,x0:bx+4,x1:bx+bw-6};
 // vízszintes kötőgerenda, szerelvények
 x.fillStyle='rgba(0,0,0,.35)';x.fillRect(bx,by+bh*.42,bw,2);x.fillStyle='rgba(255,255,255,.08)';x.fillRect(bx,by+bh*.42,bw,.6);
 if(t===1){x.fillStyle=rgb(mx([120,58,42],[34,20,18],N));x.fillRect(bx,gy-bh*.22,bw,bh*.22-1);x.fillStyle='rgba(0,0,0,.22)';for(let r=0;r<bh*.22;r+=3){const off=(r/3|0)%2?3:0;x.fillRect(bx,gy-bh*.22+r,bw,.5);for(let q=bx+off;q<bx+bw;q+=6)x.fillRect(q,gy-bh*.22+r,.5,3)}}
 // padló
 x.fillStyle=grad(x,gy-3,gy+3,rgb(mx([172,172,168],[54,56,62],N)),rgb(mx([120,120,118],[36,38,44],N)));x.fillRect(bx-6,gy-2.5,bw+12,4.5);x.fillStyle='rgba(255,255,255,.25)';x.fillRect(bx-6,gy-2.5,bw+12,.6);
 x.fillStyle='rgba(230,185,46,.55)';for(let q=bx;q<bx+bw;q+=8)x.fillRect(q,gy-1.4,4,1);
 // oszlopok (I-gerenda, szegecsekkel)
 for(const cx of[bx-3,bx+bw-1]){x.fillStyle=hg(x,cx,cx+5,['#1c1e23','#4a4e57','#2a2d33']);x.fillRect(cx,by+5,5,bh-7);x.fillStyle='#16181c';x.fillRect(cx-1,gy-4,7,2);rivets(x,cx+1.2,cx+1.2,by+10,1,'#8a8f98');for(let q=by+10;q<gy-6;q+=7){x.fillStyle='rgba(255,255,255,.35)';x.fillRect(cx+1,q,.8,.8);x.fillRect(cx+3.2,q,.8,.8)}}
 // tető: nyeregtető, oromzati rácsos tartó, csatorna
 const pk=by-12*u,ov=7,roof=mx([74,78,88],[20,22,28],N);
 x.fillStyle='#14161a';x.beginPath();x.moveTo(bx-3,by+4);x.lineTo(bx+bw/2,pk+3);x.lineTo(bx+bw+3,by+4);x.fill();
 x.strokeStyle=rgb(mx([110,116,126],[44,48,56],N));x.lineWidth=.7;x.beginPath();const n2=8;for(let i=0;i<=n2;i++){const q=bx+bw*i/n2,yt=pk+3+(by+4-pk-3)*Math.abs(q-bx-bw/2)/(bw/2);x.moveTo(q,by+4);x.lineTo(q,yt);if(i<n2){const q2=bx+bw*(i+1)/n2,yt2=pk+3+(by+4-pk-3)*Math.abs(q2-bx-bw/2)/(bw/2);x.moveTo(q,by+4);x.lineTo(q2,yt2)}}x.stroke();
 x.fillStyle=grad(x,pk,by+4,rgb(mx(roof,[255,255,255],.12)),rgb(mx(roof,[0,0,0],.3)));x.beginPath();x.moveTo(bx-ov,by+4);x.lineTo(bx+bw/2,pk-1);x.lineTo(bx+bw+ov,by+4);x.lineTo(bx+bw+ov,by+7);x.lineTo(bx+bw/2,pk+3);x.lineTo(bx-ov,by+7);x.closePath();x.fill();
 x.strokeStyle='rgba(255,255,255,.3)';x.lineWidth=.8;x.beginPath();x.moveTo(bx-ov,by+4);x.lineTo(bx+bw/2,pk-1);x.lineTo(bx+bw+ov,by+4);x.stroke();
 x.fillStyle=rgb(mx([60,64,72],[18,20,26],N));x.fillRect(bx-ov,by+6.6,bw+ov*2,2.6);x.fillStyle='#c79a48';x.fillRect(bx-ov,by+6.6,bw+ov*2,.6);
 // tetőszellőző + zászló magas szinten
 x.fillStyle=rgb(mx([90,94,104],[28,30,36],N));x.fillRect(bx+bw/2-5,pk-5,10,4.5);x.fillStyle='#2a2d33';x.fillRect(bx+bw/2-6,pk-6,12,1.4);
 if(rb>=10){x.strokeStyle='#8a8f98';x.lineWidth=.8;x.beginPath();x.moveTo(bx+bw*.82,by+2);x.lineTo(bx+bw*.82,pk-8);x.stroke();x.fillStyle='#c79a48';x.beginPath();x.moveTo(bx+bw*.82,pk-8);x.lineTo(bx+bw*.82+9,pk-6);x.lineTo(bx+bw*.82,pk-4);x.fill()}
 // lámpatestek
 G.hl=[];for(let i=0;i<4;i++){const lx=bx+bw*(.14+i*.24);x.fillStyle='#22252a';x.fillRect(lx-.5,by+9,1,4);x.fillStyle='#2e3238';x.beginPath();x.moveTo(lx-3.2,by+15);x.lineTo(lx+3.2,by+15);x.lineTo(lx+1.6,by+12.4);x.lineTo(lx-1.6,by+12.4);x.fill();G.hl.push(lx)}}
function siloLayer(x,G){const{w,h,gy,dk,N,u,sx,sw,nS,sH,sy,silW,ls,rs}=G;
 const wood=ls===0,conc=ls>=4,bodyH=sH*.88,amb=1-N*.7;
 // árnyék a talajon
 x.fillStyle='rgba(0,0,0,.3)';x.beginPath();x.ellipse(sx+silW/2,gy+1.5,silW/2+10,3.4,0,0,TAU);x.fill();
 // alap: beton lábazat (beton silóknál alagúttal) vagy acél lábazat X-merevítéssel
 const pb=sy+bodyH;
 if(conc){x.fillStyle=grad(x,pb,gy,rgb(mx([170,172,176],[48,50,56],N)),rgb(mx([120,122,128],[32,34,40],N)));x.fillRect(sx-5,pb,silW+10,gy-pb);x.fillStyle='rgba(0,0,0,.55)';for(let i=0;i<nS;i++){const px=sx+i*(sw+4);rrect(x,px+sw*.2,pb+3,sw*.6,gy-pb-3,[3,3,0,0]);x.fill()}x.fillStyle='rgba(255,255,255,.2)';x.fillRect(sx-5,pb,silW+10,.8)}
 else{x.fillStyle=rgb(mx([110,114,122],[34,36,42],N));x.fillRect(sx-4,gy-3,silW+8,3);x.strokeStyle=rgb(mx([84,88,96],[28,30,36],N));x.lineWidth=1.6;for(let i=0;i<nS;i++){const px=sx+i*(sw+4);x.beginPath();x.moveTo(px+1.5,pb);x.lineTo(px+1.5,gy-2);x.moveTo(px+sw-1.5,pb);x.lineTo(px+sw-1.5,gy-2);x.stroke();x.lineWidth=.6;x.beginPath();x.moveTo(px+1.5,pb+2);x.lineTo(px+sw-1.5,gy-3);x.moveTo(px+sw-1.5,pb+2);x.lineTo(px+1.5,gy-3);x.stroke();x.lineWidth=1.6}}
 G.sg=[];
 for(let i=0;i<nS;i++){const px=sx+i*(sw+4);
  // garat
  x.fillStyle=grad(x,pb,pb+8*u,rgb(mx([96,100,108],[30,32,38],N)),rgb(mx([60,64,70],[20,22,26],N)));x.beginPath();x.moveTo(px,pb);x.lineTo(px+sw,pb);x.lineTo(px+sw*.6,pb+8*u);x.lineTo(px+sw*.4,pb+8*u);x.fill();x.fillStyle='#2a2d33';x.fillRect(px+sw*.4,pb+8*u,sw*.2,2);
  // test: hengeres árnyalás
  const st=wood?[[86,60,36],[160,122,78],[124,92,58],[70,48,28]]:conc?[[136,138,142],[214,216,218],[176,178,182],[104,106,112]]:[[98,104,114],[206,212,220],[150,156,166],[72,76,86]],sc=st.map(c=>rgb(mx(c,[18,22,38],N*.62)));
  x.fillStyle=hg(x,px,px+sw,[sc[0],sc[2],sc[1],sc[2],sc[3]]);x.fillRect(px,sy,sw,bodyH);
  if(wood){x.fillStyle='rgba(0,0,0,.22)';for(let q=px+2.4;q<px+sw;q+=2.6)x.fillRect(q,sy,.5,bodyH);for(let k=1;k<6;k++){const y=sy+k*bodyH/6;x.fillStyle='#2a2420';x.fillRect(px-.6,y,sw+1.2,1.6);x.fillStyle='rgba(255,220,170,.25)';x.fillRect(px+sw*.3,y,sw*.25,.5)}}
  else if(conc){x.fillStyle='rgba(0,0,0,.1)';for(let k=1;k<9;k++)x.fillRect(px,sy+k*bodyH/9,sw,.6);x.fillStyle='rgba(60,50,40,.14)';for(let k=0;k<4;k++){const q=px+rnd(i*9+k)*sw*.9;x.fillRect(q,sy+bodyH*(.08+rnd(k+i)*.3),1.4,bodyH*(.3+rnd(k*3+i)*.4))}}
  else{for(let k=1;k<6;k++){const y=sy+k*bodyH/6;x.fillStyle='rgba(0,0,0,.28)';x.fillRect(px,y,sw,1);x.fillStyle='rgba(255,255,255,.3)';x.fillRect(px,y+1,sw,.5);for(let q=px+2;q<px+sw-1;q+=2.6){x.fillStyle='rgba(255,255,255,.45)';x.fillRect(q,y-1,.7,.7)}}
   x.fillStyle='rgba(0,0,0,.07)';for(let q=px+1;q<px+sw;q+=1.8)x.fillRect(q,sy,.5,bodyH)}
  x.fillStyle='rgba(255,255,255,.08)';x.fillRect(px,sy,sw,1);
  // tető: kúp + szellőző
  const rc=wood?[64,58,52]:conc?[96,100,108]:[84,90,100];x.fillStyle=hg(x,px-2,px+sw+2,[rgb(mx(rc,[16,18,26],N)),rgb(mx(mx(rc,[255,255,255],.35),[16,18,26],N)),rgb(mx(mx(rc,[0,0,0],.4),[8,10,14],N))]);x.beginPath();x.moveTo(px-2,sy+.5);x.lineTo(px+sw/2,sy-10*u);x.lineTo(px+sw+2,sy+.5);x.fill();
  x.fillStyle='rgba(0,0,0,.35)';x.fillRect(px-2,sy,sw+4,1);x.fillStyle=rgb(mx([60,64,70],[18,20,24],N));x.fillRect(px+sw/2-2,sy-10*u-2.4,4,2.6);x.fillRect(px+sw/2-3,sy-10*u-3.2,6,1);
  // szintjelző ablak (a töltés képkockánként)
  const gw=Math.max(2.4,sw*.12),gx=px+sw*.42-gw/2,gy0=sy+bodyH*.22,gh=bodyH*.5;x.fillStyle=rgb(mx([199,154,72],[90,70,36],N*.6));rrect(x,gx-.9,gy0-.9,gw+1.8,gh+1.8,1.2);x.fill();x.fillStyle='#2a2e35';x.fillRect(gx,gy0,gw,gh);x.fillStyle='rgba(255,255,255,.14)';x.fillRect(gx+gw*.6,gy0,gw*.25,gh);G.sg.push([gx,gy0,gw,gh]);
  x.fillStyle='rgba(199,154,72,.8)';for(let k=1;k<4;k++)x.fillRect(gx-1.6,gy0+gh*k/4,1.6,.6);
  // létra kosárral
  if(ls>=2){const lx=px+sw-3.4;x.strokeStyle=rgb(mx([210,214,220],[70,74,82],N));x.lineWidth=.6;x.beginPath();x.moveTo(lx-1.4,sy+2);x.lineTo(lx-1.4,pb);x.moveTo(lx+1.4,sy+2);x.lineTo(lx+1.4,pb);for(let q=sy+4;q<pb;q+=3){x.moveTo(lx-1.4,q);x.lineTo(lx+1.4,q)}x.stroke();x.strokeStyle='rgba(200,205,212,.4)';x.beginPath();for(let q=sy+8;q<pb-14;q+=6){x.moveTo(lx-2.4,q);x.quadraticCurveTo(lx,q-2,lx+2.4,q)}x.stroke()}
  if(rs>=10){x.fillStyle='#c79a48';x.fillRect(px,sy+bodyH*.06,sw,1.4);x.fillRect(px,pb-2.4,sw,1.4);x.fillStyle='#f0cf86';x.fillRect(px+sw*.3,sy+bodyH*.06,sw*.2,.5)}}
 // felső galéria (rácsos híd + korlát)
 G.gl=[];
 if(ls>=3){const gy1=sy-3;x.fillStyle=rgb(mx([74,78,88],[24,26,32],N));x.fillRect(sx-3,gy1,silW+6,3);x.strokeStyle=rgb(mx([110,116,126],[40,44,52],N));x.lineWidth=.6;x.beginPath();for(let q=sx-3;q<sx+silW+3;q+=4){x.moveTo(q,gy1+3);x.lineTo(q+2,gy1)}x.stroke();
  x.strokeStyle=rgb(mx([214,218,224],[80,86,96],N));x.lineWidth=.8;x.beginPath();x.moveTo(sx-3,gy1-5);x.lineTo(sx+silW+3,gy1-5);for(let q=sx-3;q<=sx+silW+3;q+=8){x.moveTo(q,gy1);x.lineTo(q,gy1-5)}x.stroke();
  for(let i=0;i<nS;i++){const lx=sx+i*(sw+4)+sw*.5;x.fillStyle='#22252a';x.fillRect(lx-.5,gy1-9,1,4);x.fillStyle=N>.3?'#ffe9a0':'#8a9098';x.fillRect(lx-1.6,gy1-10.4,3.2,1.6);G.gl.push([lx,gy1-9.6])}}
 if(rs>=15){const py=sy+sH*.88*.45,pw=Math.min(silW-6,64),px=sx+silW/2-pw/2;x.fillStyle='#14161a';rrect(x,px,py,pw,9,2);x.fill();x.strokeStyle='#c79a48';x.lineWidth=1;x.stroke();x.fillStyle=N>.3?'#ffd98a':'#e8c46a';x.font='bold 6px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('DRILL UP',px+pw/2,py+4.8);x.textAlign='start';x.textBaseline='alphabetic';G.sign=[px+pw/2,py+4.5,pw]}}
function beltLayer(x,G){const{gy,N,u,xi,x0,y0,x1,y1,n,ux,uy,lb}=G;
 const steel=rgb(mx([104,110,120],[34,38,46],N)),dark=rgb(mx([66,70,78],[22,24,30],N));
 // tartóbakok (rácsos A-keret, betonsaruval)
 for(let q=Math.max(26,n/7);q<n-6;q+=Math.max(26,n/7)){const px=x0+ux*q,py=y0+uy*q+5;x.fillStyle='rgba(0,0,0,.25)';x.fillRect(px-7,gy,14,1.6);x.fillStyle=rgb(mx([150,150,146],[44,46,50],N));x.fillRect(px-7,gy-2,4,2.4);x.fillRect(px+3,gy-2,4,2.4);
  x.strokeStyle=steel;x.lineWidth=1.3;x.beginPath();x.moveTo(px-5,gy-2);x.lineTo(px,py);x.lineTo(px+5,gy-2);x.stroke();x.strokeStyle=dark;x.lineWidth=.6;x.beginPath();const hh=gy-2-py;for(let k=1;k<4;k++){const yy=py+hh*k/4,dx=5*k/4;x.moveTo(px-dx,yy);x.lineTo(px+dx,yy);if(k<3){const y2=py+hh*(k+1)/4;x.moveTo(px-dx,yy);x.lineTo(px+5*(k+1)/4,y2)}}x.stroke()}
 // fogadógarat a daru alatt
 x.fillStyle=steel;x.fillRect(xi-4,gy-14*u,1.6,14*u);x.fillRect(xi+12,gy-14*u,1.6,14*u);
 x.fillStyle=grad(x,gy-26*u,gy-14*u,rgb(mx([120,124,132],[40,42,50],N)),rgb(mx([58,62,68],[18,20,24],N)));x.beginPath();x.moveTo(xi-6,gy-26*u);x.lineTo(xi+16,gy-26*u);x.lineTo(xi+10,gy-14*u);x.lineTo(xi,gy-14*u);x.closePath();x.fill();
 x.fillStyle='rgba(255,255,255,.18)';x.beginPath();x.moveTo(xi-6,gy-26*u);x.lineTo(xi-2,gy-26*u);x.lineTo(xi+2.6,gy-14*u);x.lineTo(xi,gy-14*u);x.fill();
 x.fillStyle='#2a2d33';x.fillRect(xi-8,gy-28*u,26,3);x.fillStyle='#c79a48';x.fillRect(xi-8,gy-28*u,26,.7);
 x.fillStyle='#e6b92e';for(let q=0;q<26;q+=4)x.fillRect(xi-8+q,gy-25.6*u,2,.9);
 // lámpaoszlopok
 G.bl=[];if(lb>=3){for(let i=0;i<4;i++){const q=n*(i+.5)/4,px=x0+ux*q,py=y0+uy*q-12*u;x.fillStyle='#303338';x.fillRect(px-.6,py,1.2,10*u);x.fillStyle=N>.3?'#ffd66b':'#9aa4b0';x.beginPath();x.arc(px,py,2.2,0,TAU);x.fill();x.fillStyle='#22252a';x.fillRect(px-2.4,py-2.6,4.8,1.2);G.bl.push([px,py])}}}
function wireLayer(x,G){const{w,ry,N,u,bx,bw,lm}=G;if(lm<3)return;
 const wx=bx+bw+w*.06,c=rgb(mx([88,94,104],[40,44,52],N)),top=ry-56*u,cw=ry-47.5*u,ms=ry-53*u;
 for(let q=wx;q<w+20;q+=110){x.fillStyle=hg(x,q-1.2,q+1.2,['#3a3e45','#7a8089','#2a2d33']);x.fillRect(q-1.2,top,2.4,ry-4-top);x.fillStyle='#2a2d33';x.fillRect(q-2.4,ry-5,4.8,2);
  x.strokeStyle=c;x.lineWidth=1;x.beginPath();x.moveTo(q,top+2);x.lineTo(q+12,top+3);x.moveTo(q,cw+3);x.lineTo(q+12,cw);x.moveTo(q,top+8);x.lineTo(q+10,ms+1);x.stroke();x.fillStyle='#c9c2b0';x.fillRect(q+9,top+2,1.6,2.4);x.fillRect(q+9,cw-1,1.6,2.4)}
 x.strokeStyle=rgb(mx([170,176,186],[70,76,90],N),.85);x.lineWidth=.8;x.beginPath();x.moveTo(wx,cw);x.lineTo(w,cw);x.stroke();
 x.lineWidth=.5;x.beginPath();for(let q=wx;q<w;q+=110){x.moveTo(q+10,ms+1);x.quadraticCurveTo(q+65,ms+7,q+120,ms+1);for(let k=1;k<6;k++){const z=q+10+k*18,sag=ms+1+6*(1-Math.pow((z-q-65)/55,2))*.7;x.moveTo(z,sag);x.lineTo(z,cw)}}x.stroke()}
// ---------- felhő-sprite ----------
function cloud(c,d,col,hi,sh){const x=c.getContext('2d');x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,90,34);
 x.fillStyle=sh;for(const[a,b,r,e]of[[18,22,14,7],[38,20,18,9],[60,22,15,7],[74,24,10,5]]){x.beginPath();x.ellipse(a,b+2,r,e,0,0,TAU);x.fill()}
 x.fillStyle=col;for(const[a,b,r,e]of[[20,19,12,6.5],[38,16,16,9],[58,18,13,7],[72,21,9,4.5],[30,12,9,6]]){x.beginPath();x.ellipse(a,b,r,e,0,0,TAU);x.fill()}
 x.fillStyle=hi;for(const[a,b,r,e]of[[34,11,9,4],[52,14,7,3.4],[22,15,6,3]]){x.beginPath();x.ellipse(a,b,r,e,0,0,TAU);x.fill()}}
// ---------- a jelenet ----------
const DG={t:0,ph:0,pp:0,sp:0,bph:0,cph:0,fs:0,L1:null,L2:null,k1:'',k2:'',CL:null,
 paint(dt){const cv=$('#dpc');if(!cv||!cv.getContext)return;const w=cv.clientWidth|0,h=cv.clientHeight|0;if(w<20||h<20)return;
  let d=W.Gov&&Gov.dpr?Gov.dpr(W.devicePixelRatio||1):1;try{const rr=cv.getBoundingClientRect();if(rr.width>w+1)d*=Math.min(2,rr.width/w)}catch(e){}/* CSS zoom (nagy kijelző): éles kép */if(cv.width!==(w*d|0)){cv.width=w*d|0;cv.height=h*d|0}
  const x=cv.getContext('2d');x.setTransform(d,0,0,d,0,0);dt=Math.min(dt||.016,.1);const t=DG.t+=dt,job=!!DEP.job,lowq=W.Gov&&Gov.q===0,u=Math.max(.75,Math.min(1.3,w/390));
  // a játék órája = a valós helyi idő (ugyanaz, mint a fúrónézetben): nappal/éjjel, napkelte/napnyugta
  const now=new Date(),hr=now.getHours()+now.getMinutes()/60+now.getSeconds()/3600,el=Math.sin((hr-6)/12*Math.PI),dk=1-Math.max(0,Math.min(1,el*3+.35)),twil=Math.max(0,1-Math.abs(el)*2.6);
  DG.sp+=((job?1:0)-DG.sp)*Math.min(1,dt*3.2);DG.bph+=DG.sp*dt;DG.cph=(DG.cph+dt*.07*DG.sp)%1;
  const topA=mx(mx([38,92,150],[8,14,34],dk),[196,98,58],twil*.35),botA=mx(mx([150,196,222],[44,50,84],dk),[255,160,84],twil*.75),N=dk;
  const dayU=(hr-6)/12,nightU=((hr+6)%24)/12,isDay=hr>=5.5&&hr<=18.5,uu=isDay?Math.min(1,Math.max(0,dayU)):Math.min(1,Math.max(0,nightU)),scx=w*(.08+.84*uu),scy=h*.62-Math.sin(uu*Math.PI)*h*.5;
  const gy=h*.72,ry=gy+(h-gy)*.36,lb=L('b'),ls=L('s'),lm=L('m'),lv=L('v'),rs=RL('s'),rb=RL('b');
  // ---- szintek ----
  const bx=w*.012,bw=w*.3,bh=h*.34,by=gy-bh,cr=by-22*u,xi=bx+bw+w*.045,kM=(bw-8)/14.8,noseX=bx+bw-4,myG=gy-2.0*kM+1,pickY=myG-1.75*kM,pickX=noseX-7.4*kM;
  // v5.94: a vonat és a siló a fúrógéppel azonos léptékű (a gép ~ mozdony méretű); a jelenet magasságába még beleférjen
  const tu=Math.max(u,Math.min(kM*TRAIN_K,(ry-h*.07)/TRAIN_H));
  const ND=3+lv,Lm=LOCO[lm].len,wl=Math.max(20,Math.min(36,(w*.8/tu-Lm)/ND-2)),trainL=Lm+ND*(wl+2),homeX=Math.min(w*.97,Math.max(trainL*tu+8,w*.74)),T=DEP.trainPhase(),pos=homeX+T.f*(trainL*tu+w*.12+Math.max(0,w-homeX)),mv=T.f>0&&T.f<1,rev=T.p>=.6;
  const sx=w*.56,sw=Math.min(w*.13,Math.max(34*u,kM*SILO_K)),nS=[1,1,2,2,3,3,4][ls],sH=Math.min(gy-h*.12,Math.max(h*(.4+ls*.014),sw*2.2)),sy=gy-sH,silW=nS*sw+(nS-1)*4,x0=xi+4,y0=gy-16*u,x1=sx+sw*.5,y1=sy-6*u;
  const n=Math.hypot(x1-x0,y1-y0),ux=(x1-x0)/n,uy=(y1-y0)/n,ang2=Math.atan2(y1-y0,x1-x0);
  const G={w,h,d,gy,ry,dk,N,twil,topA,botA,isDay,scx,scy,u,bx,bw,bh,by,xi,sx,sw,nS,sH,sy,silW,ls,lb,lm,lv,rs,rb,x0,y0,x1,y1,n,ux,uy};
  // ---- 1. réteg: ég, hegyek, talaj, sín (kvantált napszak + napállás szerint gyorsítótárazva) ----
  const k1=[w,h,d,Math.round(dk*40),Math.round(twil*24),Math.round(scx/3),Math.round(scy/3),isDay?1:0].join(','),k2=[w,h,d,ls,lb,lm,lv,Math.min(rs,15)>=10?(rs>=15?2:1):0,rb>=10?1:0,Math.round(dk*40)].join(',');
  if(DG.k1!==k1||!DG.L1){if(!DG.L1||DG.L1.width!==(w*d|0)||DG.L1.height!==(h*d|0))DG.L1=mkc(w*d,h*d);if(DG.L1){const g=DG.L1.getContext('2d');g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,h);skyLayer(g,G);DG.G1={tower:G.tower,chim:G.chim,flood:G.flood};
    if(!DG.CL||DG.CLd!==d){DG.CL=[mkc(90*d,34*d)];DG.CLd=d}const cc=mx(mx([255,255,255],[70,78,104],dk),[255,190,160],twil*.5),cs=mx(cc,[60,70,96],.35),ch=mx(cc,[255,255,255],.6);if(DG.CL[0])cloud(DG.CL[0],d,rgb(cc,.92),rgb(ch,.85),rgb(cs,.55))}DG.k1=k1}
  if(DG.L1)x.drawImage(DG.L1,0,0,w,h);else{skyLayer(x,G);DG.G1={tower:G.tower}}
  // távoli aknatorony jelzőfénye
  if(DG.G1&&DG.G1.tower&&Math.sin(t*2.4)>.2){x.fillStyle='#ff4a3a';x.fillRect(DG.G1.tower.x-.8,DG.G1.tower.y-.8,1.6,1.6);if(dk>.3){x.globalCompositeOperation='lighter';glow(x,DG.G1.tower.x,DG.G1.tower.y,5,dk*.8,RED);x.globalCompositeOperation='source-over'}}
  // felhők (sprite, lassan sodródnak)
  for(let i=0;i<4;i++){const sc=.6+rnd(i+3)*.5,cw=90*sc,px=((t*(3+i*1.6)+i*w*.31+rnd(i)*80)%(w+cw+40))-cw-20,py=h*.04+i*h*.045;if(DG.CL&&DG.CL[0]){x.globalAlpha=.55+.45*(1-dk*.5);x.drawImage(DG.CL[0],px,py,cw,34*sc);x.globalAlpha=1}else{x.fillStyle='rgba(255,255,255,.5)';x.beginPath();x.ellipse(px+cw/2,py+10,cw*.4,6,0,0,TAU);x.fill()}}
  // ipari háttér élőben: kéményfüst a szél irányába, villogó légiakadály-fények, éjjel reflektorfény
  if(!DG.G1.chim&&G.chim)DG.G1.chim=G.chim;if(!DG.G1.flood&&G.flood)DG.G1.flood=G.flood;
  if(DG.G1&&DG.G1.chim&&!lowq){for(const[cx,cy,r,big]of DG.G1.chim){for(let j=0;j<(big?5:4);j++){const q=((t*.09*(big?.7:1)+j/(big?5:4)+rnd(cx)*.3)%1),px=cx+q*q*r*14+Math.sin(t*.6+j+cx)*r*.4,py=cy-q*r*(big?7:9),rr=r*(.7+q*(big?3.2:2.4));x.fillStyle=rgb(mx(mx([235,235,232],[80,84,96],dk),[255,190,150],twil*.4),((1-q)*(big?.42:.32)).toFixed(3));x.beginPath();x.arc(px,py,rr,0,TAU);x.fill()}}}
  if(DG.G1&&DG.G1.flood){for(const[fx,fy,red]of DG.G1.flood){if(red){if(Math.sin(t*2.1+fx)>.3){x.fillStyle='#ff4a3a';x.fillRect(fx-.9,fy-.9,1.8,1.8);if(dk>.3){x.globalCompositeOperation='lighter';glow(x,fx,fy,4,dk*.7,RED);x.globalCompositeOperation='source-over'}}}
   else if(dk>.35){x.globalCompositeOperation='lighter';glow(x,fx,fy,9,(dk-.35)*1.2,WARM);const g=x.createLinearGradient(fx,fy,fx,gy);g.addColorStop(0,'rgba(255,220,150,'+((dk-.35)*.22).toFixed(3)+')');g.addColorStop(1,'rgba(255,220,150,0)');x.fillStyle=g;x.beginPath();x.moveTo(fx-2,fy);x.lineTo(fx+2,fy);x.lineTo(fx+h*.18,gy);x.lineTo(fx-h*.18,gy);x.closePath();x.fill();x.globalCompositeOperation='source-over'}}}
  // ---- 2. réteg: csarnok, tartóbakok, silók, felsővezeték, kikötő (szint + napszak szerint) ----
  const st2=g=>{hallLayer(g,G);beltLayer(g,G);siloLayer(g,G);wireLayer(g,G);if(W.DX&&DX.portBg)try{DX.portBg(g,{w,h,ry,tu,dk,ls,lv,lb,N})}catch(e){DX.err='portBg: '+e.message}};
  if(DG.k2!==k2||!DG.L2){if(!DG.L2||DG.L2.width!==(w*d|0)||DG.L2.height!==(h*d|0))DG.L2=mkc(w*d,h*d);if(DG.L2){const g=DG.L2.getContext('2d');g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,h);st2(g)}DG.G2={hl:G.hl,hwin:G.hwin,sg:G.sg,gl:G.gl,bl:G.bl,sign:G.sign};DG.k2=k2}
  if(DG.L2)x.drawImage(DG.L2,0,0,w,h);else{st2(x);DG.G2={hl:G.hl,hwin:G.hwin,sg:G.sg,gl:G.gl,bl:G.bl,sign:G.sign}}
  const G2=DG.G2||{};
  // ---- csarnok belseje: a TÉNYLEGES fúrógép (a játék saját mach() rajza) ----
  x.save();x.translate(noseX,myG);x.scale(kM,kM);try{mach(x,{ts:t*1000,ph:0,sp:0,sk:0,dr:false,act:job,lit2:dk>.3,lw:()=>[0,0],GL:[],lamp:()=>{},dep:0,heat:0,ht:S.u.f,stroke:0,trk:0,grip:1,hyd:job?.55:0,alarm:false})}catch(e){DG.err='mach: '+e.message}x.restore();
  // ---- portáldaru: a futómacska folyamatosan, simított mozgással hordja a vödröt a gépről a garatba ----
  const ease=q=>q*q*(3-2*q),seg=(c,a,b)=>Math.min(1,Math.max(0,(c-a)/(b-a))),cph=DG.cph;
  let tpn,lowN,tgt,fillB;
  if(cph<.18){tpn=0;lowN=ease(seg(cph,0,.18));tgt=pickY;fillB=0}else if(cph<.26){tpn=0;lowN=1;tgt=pickY;fillB=ease(seg(cph,.18,.26))}else if(cph<.44){tpn=0;lowN=1-ease(seg(cph,.26,.44));tgt=pickY;fillB=1}
  else if(cph<.68){tpn=ease(seg(cph,.44,.68));lowN=0;tgt=pickY;fillB=1}else if(cph<.76){tpn=1;lowN=ease(seg(cph,.68,.76));tgt=gy-34*u;fillB=1}else if(cph<.82){tpn=1;lowN=1;tgt=gy-34*u;fillB=1-ease(seg(cph,.76,.82))}
  else if(cph<.9){tpn=1;lowN=1-ease(seg(cph,.82,.9));tgt=gy-34*u;fillB=0}else{tpn=1-ease(seg(cph,.9,1));lowN=0;tgt=pickY;fillB=0}
  const idleTp=.5+.12*Math.sin(t*.35),spd=DG.sp,tpF=idleTp+(tpn-idleTp)*spd,lowF=lowN*spd,txA=pickX,txB=xi+8,tx=txA+(txB-txA)*tpF,ck=Math.max(1,Math.min(HALL_CK_MAX,kM/HALL_CK_PXM)),hy=cr+7*ck+lowF*(tgt-cr-13*ck),sway=Math.sin(t*1.7+tpF*3)*(.6+(1-lowF)*1.4)*(.3+.7*spd);
  const Y0=rgb(mx([232,168,52],[110,80,30],N*.7)),Y1=rgb(mx([255,214,120],[140,108,50],N*.7)),Y2=rgb(mx([168,112,26],[70,50,18],N*.7)),gL=bx+1,gR=xi+12;
  for(let j=0;j<2;j++){const lx=j?gR-4*ck+4:gL;x.fillStyle=Y2;x.fillRect(lx,cr+2,4*ck,gy-cr-2);x.fillStyle=Y0;x.fillRect(lx,cr+2,2.6*ck,gy-cr-2);x.fillStyle=Y1;x.fillRect(lx,cr+2,.8*ck,gy-cr-2);
   x.fillStyle='#16181c';x.fillRect(lx-1.6*ck,gy-4*ck,7.2*ck,4*ck);for(let k=0;k<3;k++){x.fillStyle=k%2?'#16181c':'#e6b92e';x.fillRect(lx,gy-(12-k*2.6)*ck,4*ck,2.6*ck)}}
  x.strokeStyle=Y2;x.lineWidth=1.2*ck;x.beginPath();x.moveTo(gL+4*ck,cr+14*ck);x.lineTo(gL+14*ck,cr+4*ck);x.moveTo(gR+4-4*ck,cr+14*ck);x.lineTo(gR+4-14*ck,cr+4*ck);x.stroke();
  x.fillStyle=Y0;x.fillRect(bx-2,cr-3.4*ck,xi+22-bx,3.4*ck);x.fillStyle=Y1;x.fillRect(bx-2,cr-3.4*ck,xi+22-bx,.8*ck);x.fillStyle=Y2;x.fillRect(bx-2,cr+5*ck,xi+22-bx,1.8*ck);
  x.strokeStyle=Y0;x.lineWidth=.9*ck;x.beginPath();for(let q=bx;q<xi+18;q+=6*ck){x.moveTo(q,cr);x.lineTo(q+3*ck,cr+5*ck);x.lineTo(q+6*ck,cr)}x.stroke();
  x.fillStyle='rgba(0,0,0,.25)';x.fillRect(bx-2,cr-.2,xi+22-bx,.8*ck);
  if(job||dk>.3){const on=Math.sin(t*(job?6:2.4))>0;x.fillStyle=on?'#ff8a2a':'#5a2a14';x.fillRect(xi+18,cr-(3.4+2.6)*ck,2.4*ck,2.6*ck)}
  // futómacska + kötél + markoló
  x.save();x.translate(tx,cr);x.scale(ck,ck);x.fillStyle='#2a2d33';rrect(x,-7,-5-3.4,14,6,1.2);x.fill();x.fillStyle='#454a52';x.fillRect(-7,-5-3.4,14,1);x.fillStyle='#c79a48';x.beginPath();x.arc(0,-2-3.4,1.8,0,TAU);x.fill();
  x.fillStyle='#9aa0a8';x.beginPath();x.arc(-4.5,-1.8,1.5,0,TAU);x.arc(4.5,-1.8,1.5,0,TAU);x.fill();x.restore();
  x.strokeStyle='#cfd3d8';x.lineWidth=.7*Math.sqrt(ck);x.beginPath();x.moveTo(tx-ck,cr+2*ck);x.lineTo(tx-ck+sway,hy);x.moveTo(tx+ck,cr+2*ck);x.lineTo(tx+ck+sway,hy);x.stroke();x.fillStyle='#e6b92e';x.fillRect(tx+sway-3.4*ck,hy-.4*ck,6.8*ck,3.2*ck);x.fillStyle='#16181c';x.fillRect(tx+sway-3.4*ck,hy+1.2*ck,6.8*ck,.6*ck);
  x.save();x.globalAlpha=Math.max(.35,spd);x.translate(tx+sway,hy+3*ck);x.scale(ck,ck);
  x.fillStyle=grad(x,0,12,'#6a6e76','#2e3137');x.beginPath();x.moveTo(-9,0);x.lineTo(9,0);x.lineTo(6,12);x.lineTo(-6,12);x.fill();x.strokeStyle='#1d1f24';x.lineWidth=.9;x.stroke();
  x.fillStyle='rgba(255,255,255,.2)';x.fillRect(-8.4,.4,16.8,.8);x.fillStyle='#1d1f24';for(let i=-4;i<=4;i+=2.6)x.fillRect(i-.5,11.6,1,1.6);
  x.fillStyle='#6e5232';x.beginPath();x.moveTo(-8,1);x.quadraticCurveTo(0,1-9*fillB,8,1);x.lineTo(7,3);x.fill();if(fillB>.2){x.fillStyle='#f2d27a';x.fillRect(-2,1-5*fillB,.9,.9);x.fillStyle='#a3896a';x.fillRect(2.5,1-3.5*fillB,1.1,1)}
  if(fillB>0&&fillB<1&&cph>.76){x.fillStyle='#6e5232';for(let i=0;i<5;i++){const f=(t*3+i*.2)%1;x.beginPath();x.arc((i-2)*2.2,12+f*(Math.max(0,gy-34*u-hy)/ck+8),1.5,0,TAU);x.fill()}}x.restore();
  // ---- szállítószalag (szinttől függően) ----
  const bw2=[9,10,12,12,14,14,16][lb],dbl=lb>=4,bspd=26+lb*6;
  const belt=(off)=>{x.save();x.translate(x0,y0+off);x.rotate(ang2);
   // rácsos alsó tartó
   x.strokeStyle=rgb(mx([96,102,112],[34,38,46],N));x.lineWidth=.7;x.beginPath();x.moveTo(0,bw2*.5+4);x.lineTo(n,bw2*.5+4);for(let q=0;q<n;q+=8){x.moveTo(q,bw2*.5);x.lineTo(q+4,bw2*.5+4);x.lineTo(q+8,bw2*.5)}x.stroke();
   // oldalgerenda (árnyalt)
   x.fillStyle=grad(x,-bw2*.5,bw2*.5,rgb(mx([120,126,136],[40,44,52],N)),rgb(mx([44,48,54],[16,18,22],N)));rrect(x,-6,-bw2*.5,n+12,bw2,2);x.fill();
   x.fillStyle='rgba(255,255,255,.2)';x.fillRect(-4,-bw2*.5+bw2*.32,n+8,.6);rivets(x,0,n,bw2*.12,6,'rgba(255,255,255,.3)');
   // szalag felső (mozgó bordákkal) és visszatérő ága
   x.fillStyle='#16171a';x.fillRect(-4,-bw2*.5-2.2,n+8,2.6);x.strokeStyle='#3a3d43';x.lineWidth=2;x.setLineDash([1.2,4]);x.lineDashOffset=-DG.bph*bspd;x.beginPath();x.moveTo(-4,-bw2*.5-.9);x.lineTo(n+4,-bw2*.5-.9);x.stroke();x.setLineDash([]);
   x.fillStyle='#1d1f23';x.fillRect(0,bw2*.5-1.6,n,1.4);
   // görgők (forognak)
   const ra=-DG.bph*bspd/2.2;x.lineWidth=.6;for(let q=6;q<n-2;q+=Math.max(12,n/12)){x.fillStyle='#8c9199';x.beginPath();x.arc(q,-bw2*.5+1.6,1.7,0,TAU);x.fill();x.strokeStyle='#2a2d33';x.beginPath();x.moveTo(q+Math.cos(ra)*1.5,-bw2*.5+1.6+Math.sin(ra)*1.5);x.lineTo(q-Math.cos(ra)*1.5,-bw2*.5+1.6-Math.sin(ra)*1.5);x.stroke()}
   // járda + korlát
   if(lb>=1){x.strokeStyle=rgb(mx([200,170,90],[80,66,40],N));x.lineWidth=.6;x.beginPath();x.moveTo(0,-bw2*.5-8.6);x.lineTo(n,-bw2*.5-8.6);for(let q=0;q<=n;q+=10){x.moveTo(q,-bw2*.5-2.4);x.lineTo(q,-bw2*.5-8.6)}x.stroke()}
   // anyag a szalagon
   if(DG.sp>.03){x.globalAlpha=Math.min(1,DG.sp*1.5);for(let i=0;i<12;i++){const s=((i/12)+DG.bph*(.16+lb*.02))%1,r=1.4+(i%3)*.7,yy=-bw2*.5-2.2-r*.7-Math.abs(Math.sin(s*30+i))*.6;x.fillStyle=i%5===0?'#a3896a':i%5===2?'#4a3826':'#6e5232';x.beginPath();x.arc(s*n,yy,r,0,TAU);x.fill();if(i%4===0){x.fillStyle='#f2d27a';x.fillRect(s*n-.4,yy-r*.6,.8,.8)}}x.globalAlpha=1}
   // burkolat (2. szinttől)
   if(lb>=2){x.fillStyle=lb>=5?'rgba(150,170,190,.5)':'rgba(120,128,140,.55)';x.beginPath();x.moveTo(6,-bw2*.5-2);x.quadraticCurveTo(6,-bw2*.5-7.5,12,-bw2*.5-7.5);x.lineTo(n-12,-bw2*.5-7.5);x.quadraticCurveTo(n-6,-bw2*.5-7.5,n-6,-bw2*.5-2);x.closePath();x.fill();
    x.fillStyle='rgba(255,255,255,.22)';x.fillRect(12,-bw2*.5-7.2,n-24,.8);x.strokeStyle='rgba(0,0,0,.3)';x.lineWidth=.6;x.beginPath();for(let q=14;q<n-10;q+=10){x.moveTo(q,-bw2*.5-7.5);x.lineTo(q,-bw2*.5-2)}x.stroke()}
   x.restore()};
  belt(0);if(dbl)belt(7*u);
  // farok- és fejdob (forog)
  for(const[px,py,r]of[[x0-4,y0,bw2*.7],[x1,y1,bw2*.6]]){x.fillStyle='#2a2d33';x.beginPath();x.arc(px,py,r,0,TAU);x.fill();x.fillStyle='#5a5e66';x.beginPath();x.arc(px,py,r*.72,0,TAU);x.fill();x.save();x.translate(px,py);x.rotate(DG.bph*3);x.strokeStyle='#c9ced5';x.lineWidth=1;x.beginPath();x.moveTo(-r*.6,0);x.lineTo(r*.6,0);x.moveTo(0,-r*.6);x.lineTo(0,r*.6);x.stroke();x.restore();x.fillStyle='#c79a48';x.beginPath();x.arc(px,py,r*.2,0,TAU);x.fill()}
  // fejház a siló tetején (ide ér a szalag)
  {const hw=Math.max(12,sw*.7),hh=9*u,hx=x1-hw/2,hy2=sy-12*u;x.fillStyle=grad(x,hy2-hh,hy2,rgb(mx([132,138,148],[42,46,54],N)),rgb(mx([80,84,92],[26,28,34],N)));x.fillRect(hx,hy2-hh+3,hw,hh);x.fillStyle=rgb(mx([70,74,82],[22,24,30],N));x.beginPath();x.moveTo(hx-1.5,hy2-hh+3.4);x.lineTo(hx+hw/2,hy2-hh-1);x.lineTo(hx+hw+1.5,hy2-hh+3.4);x.fill();
   x.fillStyle=dk>.3?'#ffd98a':'#9fc4e0';x.fillRect(hx+hw*.55,hy2-hh+5,hw*.3,hh*.38);x.fillStyle='rgba(0,0,0,.3)';x.fillRect(hx,hy2+2.6,hw,.8);G2.hh=[hx+hw*.7,hy2-hh+6.5]}
  if(DG.sp>.1&&!lowq){for(let i=0;i<6;i++){const s=(t*.8+i/6)%1;x.fillStyle='rgba(150,120,80,'+(.3*DG.sp*(1-s)).toFixed(3)+')';x.beginPath();x.arc(x1+Math.sin(i*3+t*3)*6,y1-4+s*10,2+s*5,0,TAU);x.fill()}}
  // ---- silók: töltöttség, jelzőfény ----
  DG.fs+=(Math.min(1,DEP.stock()/Math.max(1,DEP.val('s')))-DG.fs)*Math.min(1,dt*2.5);const fill=DG.fs;
  if(G2.sg)for(const[gx,gy0,gw,gh]of G2.sg){const fh=gh*fill;if(fh>.3){x.fillStyle='#6e5232';x.fillRect(gx,gy0+gh-fh,gw,fh);x.fillStyle='#a3896a';x.fillRect(gx,gy0+gh-fh,gw,.8);x.fillStyle='rgba(255,255,255,.12)';x.fillRect(gx,gy0+gh-fh,gw*.35,fh)}}
  const bcx=sx+silW-sw/2,bcy=nS===1?sy-23*u:sy-10*u-5,bon=job?Math.abs(Math.sin(t*6)):Math.abs(Math.sin(t*2));x.fillStyle='#2a2d33';x.fillRect(bcx-.6,bcy,1.2,4*u);x.fillStyle=job?'#ff4a3a':'#c8332a';x.beginPath();x.arc(bcx,bcy,1.8+bon*.8,0,TAU);x.fill();
  // ---- sín, vonat ----
  const tph=pos/tu;
  if(T.f<1){const sL=pos-trainL*tu;x.fillStyle='rgba(0,0,0,.32)';x.fillRect(sL,ry+1.2,trainL*tu+4,2.4*tu);x.fillStyle='rgba(0,0,0,.16)';x.fillRect(sL-3,ry+3.4*tu,trainL*tu+10,2.6*tu)}
  x.save();x.translate(pos,ry);x.scale(tu,tu);
  loco(x,t,lm,tph,mv,dk,rev);let ox=-Lm-2;for(let i=0;i<ND;i++){x.save();x.translate(ox,0);wagon(x,wl,lv<2?0:lv<4?1:2,tph,!!T.loaded,rev,i+1);x.restore();ox-=wl+2}x.restore();
  // gőz / füst (kétszínű pamacsok)
  if(!lowq&&lm<3){const st=lm===0,n2=st?8:6;for(let i=0;i<n2;i++){const s=((t*(mv?1.1:.45)+i/n2)%1),sxp=pos-(st?12.5:30.4)*tu+(mv?(rev?1:-1)*40*s*tu:8*s*tu)+Math.sin(i*2.3+t)*2*s*tu,spy=ry-(st?39:32)*tu-s*h*.2,r=(2.6+s*7)*tu,a=(st?.55:.42)*(1-s)*(1-s*.3);
    x.fillStyle=st?'rgba(205,208,216,'+a.toFixed(3)+')':'rgba(58,58,64,'+a.toFixed(3)+')';x.beginPath();x.arc(sxp,spy,r,0,TAU);x.fill();x.fillStyle=st?'rgba(255,255,255,'+(a*.9).toFixed(3)+')':'rgba(110,110,118,'+(a*.6).toFixed(3)+')';x.beginPath();x.arc(sxp-r*.25,spy-r*.3,r*.62,0,TAU);x.fill()}
   if(st&&(mv||job)){for(let i=0;i<4;i++){const s=(t*1.6+i/4)%1,a=.35*(1-s);x.fillStyle='rgba(240,242,246,'+a.toFixed(3)+')';x.beginPath();x.arc(pos-7*tu+(rev?-1:1)*s*10*tu,ry-6*tu-s*6*tu,(1.5+s*4)*tu,0,TAU);x.fill()}}}
  if(lm>=3&&mv&&!lowq&&Math.sin(t*37)>.6){const px=pos-(lm>=5?43:20)*tu,py=ry-47.5*tu;x.fillStyle='rgba(200,230,255,.95)';x.beginPath();x.arc(px,py,1.4,0,TAU);x.fill();x.globalCompositeOperation='lighter';glow(x,px,py,8,.8,COOL);x.globalCompositeOperation='source-over'}
  const E={w,h,u,tu,gy,ry,dk,t,lowq,T,mv,rev,pos,homeX,job,bx,bw,by,bh,sx,sy,silW,sH,Lm,ND,wl,lm,ls,lb,lv,trainL};
  try{if(W.DX){if(DX.under)DX.under(x,E);else if(DX.post)DX.post(x,E)}}catch(e){DG.err='dx: '+e.message}
  // ---- éjszakai sötétítés, majd a fények („lighter”, előre elkészített sprite-ok) ----
  if(dk>.05){x.fillStyle='rgba(6,10,30,'+(dk*.2).toFixed(3)+')';x.fillRect(0,0,w,h)}
  if(dk>.25){const a=Math.min(1,(dk-.25)*1.6);x.globalCompositeOperation='lighter';
   if(G2.hl){const g=lowq?null:x.createLinearGradient(0,by+15,0,gy);if(g){g.addColorStop(0,'rgba(255,220,150,'+(.26*a).toFixed(3)+')');g.addColorStop(1,'rgba(255,220,150,0)')}
    for(const lx of G2.hl){if(g){x.fillStyle=g;x.beginPath();x.moveTo(lx-3,by+15);x.lineTo(lx+3,by+15);x.lineTo(lx+bw*.13,gy-2);x.lineTo(lx-bw*.13,gy-2);x.fill()}x.fillStyle='#fff2c0';x.fillRect(lx-2,by+14.4,4,1.2);glow(x,lx,by+15,9,.7*a,WARM)}}
   if(G2.hwin)for(let q=G2.hwin.x0+4;q<G2.hwin.x1;q+=18)glow(x,q,G2.hwin.y,9,.35*a,WARM);
   if(G2.gl)for(const[lx,ly]of G2.gl)glow(x,lx,ly,11,.6*a,WARM);
   if(G2.bl)for(const[lx,ly]of G2.bl)glow(x,lx,ly,13,.55*a,WARM);
   if(G2.hh)glow(x,G2.hh[0],G2.hh[1],8,.5*a,WARM);
   if(G2.sign)glow(x,G2.sign[0],G2.sign[1],G2.sign[2]*.6,.35*a,WARM);
   glow(x,bcx,bcy,7+bon*4,.7*a,RED);
   if(T.f<1){const cxp=pos-(lm===0?40:lm<3?8:lm<5?8:10)*u;glow(x,cxp,ry-24*u,8*u,.45*a,WARM)}
   x.globalCompositeOperation='source-over'}
  try{if(W.DX&&DX.over)DX.over(x,E)}catch(e){DG.err='dx: '+e.message}
 }};
W.DG=DG;
// a depó nézete ezt a rajzot használja (hiba esetén az eredeti marad)
(function hook(){if(!W.DEP||!DEP.paint)return;const old=DEP.paint;DEP.paint=function(dt){try{DG.paint(dt)}catch(e){DG.err=e.message;try{old.call(DEP,dt)}catch(e2){}}}})();
})(typeof window!=='undefined'?window:globalThis);
