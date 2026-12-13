// Drill Up – depó teherkikötője (v5.95): méretarányos konténerek, gumikerekes kapudaruk, homlokvillás targonca, terminál-vontató.
// Minden méret valós, méterben (alább); a rajz léptéke a vonatéval azonos (px/m = tu * TRAIN_UPM), csak ha a kikötő sávja
// alacsony, akkor kisebb – hogy a daru a sín fölé ne nőjön. A DX.port / DX.portBg a depotscene.js régi rajzát váltja.
// Fő ciklus: nincs allokáció (lapos színek, előre összerakott színtábla, transzformációs mátrixszal méterben rajzolunk).
(function(W){
'use strict';
const DX=W.DX;if(!DX)return;W.MODS=W.MODS||[];W.MODS.push('depotport');
// ---- valós méretek (m) ----
const TRAIN_UPM=3.3;            // a vonat rajzegysége méterenként (dízelmozdony: 62 egység ≈ 19 m)
const CH=2.59,C20=6.06,C40=12.19,CGAP=.45; // ISO konténer: magasság, 20'/40' hossz, rés a sorok közt
const CRANE_TOP_M=CH+.6+1.2+1.3+.35; // a halom fölötti rész: üres sor + hézag + főtartó + futómacska + szóró
const CRANE_MIN_M=9.2;          // a legkisebb (1 sor magas) kapudaru teljes magassága a futómacskával – a kikötő sávjába férjen
const RTG_SPAN_MAX=24;           // kis gumikerekes kapudaru fesztávja legfeljebb (m)
const LEG_W=.7,GIRDER_H=1.2,TROL_W=3.4,TROL_H=1.3,SPR_H=.35,BOGIE_W=2.2,BOGIE_H=.7,TYRE_R=.55,CAB_W=1.8,CAB_H=1.9;
const FL={len:2.45,cw:.8,h:2.15,wf:.33,wr:.3,mast:2.3,fork:1.15,lift:1.3}; // homlokvillás targonca (2,5 t)
const TT={len:4.6,cab:2.1,cabH:3.1,w:.5,trl:12.6,fw:3.3,ov:.8}; // fw: nyeregszerkezet helye az orrtól, ov: pótkocsi-túlnyúlás előre                          // terminál-vontató + 40'-os alváz
const HO=[-1.2,-.4,.4,1.2],TTW=[-1.1,-TT.fw-.15,-TT.fw+TT.ov-TT.trl+1.4,-TT.fw+TT.ov-TT.trl+2.7];
const TT_SPEED=1.6,FL_W=.22;    // m/s (a vontató), rad/s (a targonca ingajárata)
// ---- színek: 8 konténerszín × 3 árnyalat × 2 napszak (előre összerakva, a fő ciklusban nincs string-építés) ----
const CCOL=[[184,67,47],[47,106,168],[214,162,31],[63,138,84],[138,90,154],[207,106,42],[77,142,160],[154,160,168]];
const sh=(c,k,n)=>{const f=v=>Math.round(Math.max(0,Math.min(255,(v*k)*(1-n)+14*n)));return'rgb('+f(c[0])+','+f(c[1])+','+f(c[2])+')'};
const PAL=[0,1].map(d=>CCOL.map(c=>[sh(c,1,d*.45),sh(c,1.25,d*.45),sh(c,.62,d*.45)]));
const Y=[['#e8a834','#ffd678','#a8701a','#2a2d33'],['#8a6420','#a88040','#5a3e10','#16181c']];
const hsh=i=>{const s=Math.sin(i*127.1+311.7)*43758.5453;return s-Math.floor(s)};
const rrm=(x,a,b,c,d,r)=>{x.beginPath();if(x.roundRect)x.roundRect(a,b,c,d,r);else x.rect(a,b,c,d)};

// konténer oldalnézetben; (0,0) = bal alsó sarok, méterben; L = hossz
function cont(x,L,c,dn,pm){
 const P=PAL[dn][c%CCOL.length],px=1/pm;
 x.fillStyle=P[0];x.fillRect(0,-CH,L,CH);
 const rib=Math.max(.3,2.2*px);x.fillStyle=P[2];for(let q=.2;q<L-.2;q+=rib)x.fillRect(q,-CH+.18,rib*.32,CH-.36);
 if(pm>=4){x.fillStyle=P[1];for(let q=.2+rib*.32;q<L-.2;q+=rib)x.fillRect(q,-CH+.18,Math.max(px*.6,rib*.12),CH-.36)}
 x.fillStyle=P[1];x.fillRect(0,-CH,L,.16);x.fillStyle=P[2];x.fillRect(0,-.2,L,.2);
 x.fillStyle=dn?'#141519':'#25282e';x.fillRect(0,-CH,.17,CH);x.fillRect(L-.17,-CH,.17,CH);
 x.fillStyle=dn?'#6a6e76':'#b8bcc4';const cc=Math.max(.18,1.4*px);x.fillRect(0,-CH,cc,cc);x.fillRect(L-cc,-CH,cc,cc);x.fillRect(0,-cc,cc,cc);x.fillRect(L-cc,-cc,cc,cc);
 if(pm>=5){x.fillStyle='rgba(255,255,255,.55)';x.fillRect(.5,-CH+.45,1.1,.12);x.fillRect(.5,-CH+.7,.7,.1);if(L>7){x.fillRect(L*.5-1,-CH*.55,2,.32)}}}

// konténerhalom-sor a statikus rétegbe: 20'/40' vegyesen, 1…tiers magas, árnyékkal
function yard(x,x0,x1,gy,pm,tiers,n,seed,dn){
 x.save();x.translate(x0,gy);x.scale(pm,pm);const W=(x1-x0)/pm;let px=0,i=0;
 while(px<W){const big=hsh(seed+i*3.1)>.55,L=big?C40:C20;if(px+L>W)break;
  if(i%4!==3){const hgt=Math.min(n,tiers,1+Math.floor(hsh(seed+i*7.7)*tiers));
   x.fillStyle='rgba(0,0,0,.28)';x.fillRect(px+.2,-.1,L+.5,.3);x.fillStyle='rgba(0,0,0,.14)';x.fillRect(px+L,-CH*hgt+.3,.5,CH*hgt-.3);
   for(let k=0;k<hgt;k++){x.save();x.translate(px+(k%2)*.05,-CH*k);cont(x,L,(seed+i*3+k*5)|0,dn,pm);x.restore()}}
  px+=L+CGAP+(i%4===3?3.5:0);i++}
 x.restore()}

// gumikerekes kapudaru (RTG) a fesztávja mentén nézve; (gx,gy) a középpont a talajon, span és H méterben
function rtg(x,gx,gy,pm,span,H,tiers,tt,job,dk,lvl){
 const dn=dk>.5?1:0,C=Y[dn],L=-span/2,R=span/2,top=-H+TROL_H,gb=top+GIRDER_H;
 x.save();x.translate(gx,gy);x.scale(pm,pm);const lw=Math.max(.06,.9/pm);
 // talpgerenda + kerékpár, árnyék
 for(let k=0;k<2;k++){const s=k?R:L;x.fillStyle='rgba(0,0,0,.28)';x.fillRect(s-BOGIE_W*.6,-.12,BOGIE_W*1.2,.3);
  x.fillStyle=C[3];rrm(x,s-BOGIE_W/2,-BOGIE_H-TYRE_R*.9,BOGIE_W,BOGIE_H,.15);x.fill();
  x.fillStyle='#14151a';x.beginPath();x.arc(s,-TYRE_R,TYRE_R,0,7);x.fill();x.fillStyle='#6b7079';x.beginPath();x.arc(s,-TYRE_R,TYRE_R*.45,0,7);x.fill();
  x.fillStyle='#e6b92e';x.fillRect(s-BOGIE_W/2,-BOGIE_H-TYRE_R*.9,BOGIE_W,.14);
  // láb: árnyalt doboztartó
  x.fillStyle=C[2];x.fillRect(s-LEG_W/2,gb,LEG_W,-BOGIE_H-TYRE_R*.9-gb);x.fillStyle=C[0];x.fillRect(s-LEG_W/2,gb,LEG_W*.62,-BOGIE_H-TYRE_R*.9-gb);x.fillStyle=C[1];x.fillRect(s-LEG_W/2,gb,LEG_W*.16,-BOGIE_H-TYRE_R*.9-gb)}
 // térdmerevítők
 x.strokeStyle=C[2];x.lineWidth=Math.max(lw,.28);x.beginPath();x.moveTo(L,gb+2.4);x.lineTo(L+2.2,gb);x.moveTo(R,gb+2.4);x.lineTo(R-2.2,gb);x.stroke();
 // főtartó + járda korláttal
 x.fillStyle=C[0];x.fillRect(L-1,top,span+2,GIRDER_H);x.fillStyle=C[1];x.fillRect(L-1,top,span+2,.18);x.fillStyle=C[2];x.fillRect(L-1,gb-.22,span+2,.22);
 if(pm>=4){x.strokeStyle=C[2];x.lineWidth=lw;x.beginPath();x.moveTo(L-1,top-.9);x.lineTo(R+1,top-.9);for(let q=L-1;q<=R+1;q+=1.6){x.moveTo(q,top);x.lineTo(q,top-.9)}x.stroke()}
 // kezelőfülke a bal láb mellett
 x.fillStyle=C[3];rrm(x,L+LEG_W/2+.15,gb+.1,CAB_W,CAB_H,.2);x.fill();x.fillStyle=dk>.25?'#ffe2a0':'#9fc6e4';x.fillRect(L+LEG_W/2+.35,gb+.4,CAB_W-.4,CAB_H*.45);
 // futómacska
 const ph=(Math.sin(tt)+1)/2,tx=L+TROL_W/2+.6+ph*(span-TROL_W-1.2);
 x.fillStyle=C[3];rrm(x,tx-TROL_W/2,top-TROL_H,TROL_W,TROL_H,.25);x.fill();x.fillStyle='#454a52';x.fillRect(tx-TROL_W/2,top-TROL_H,TROL_W,.2);
 x.fillStyle='#9aa0a8';x.beginPath();x.arc(tx-TROL_W*.3,top-.15,.22,0,7);x.arc(tx+TROL_W*.3,top-.15,.22,0,7);x.fill();
 // emelés: üresen magasan, munkában le a halomig
 const lo=job?(Math.sin(tt*.5)+1)/2:.15,yTop=gb+.6,yBot=-CH*(tiers-1)-CH-SPR_H,sy=yTop+lo*(yBot-yTop);
 x.strokeStyle='#cfd3d8';x.lineWidth=lw*.8;x.beginPath();for(let k=0;k<4;k++){const o=HO[k];x.moveTo(tx+o*.6,top);x.lineTo(tx+o*2.2,sy)}x.stroke();
 x.fillStyle=C[0];x.fillRect(tx-C20/2,sy,C20,SPR_H);x.fillStyle=C[3];x.fillRect(tx-C20/2,sy+SPR_H*.6,C20,SPR_H*.4);x.fillRect(tx-.5,sy-.35,1,.35);
 if(job&&lo>.45){x.save();x.translate(tx-C20/2,sy+SPR_H+CH);cont(x,C20,(gx|0)+lvl,dn,pm);x.restore()}
 // villogó légiakadály-fény
 x.fillStyle=Math.sin(tt*3)>0?'#ff4a3a':'#5a1a14';x.beginPath();x.arc(L-.6,top-.25,Math.max(.25,1/pm),0,7);x.fill();
 x.restore()}

// homlokvillás targonca; (fx,gy) az első tengely alatti talajpont, dir=±1 menetirány, lift 0…1, load: van-e rakomány
function forklift(x,fx,gy,pm,dir,lift,load,dk,t){
 const dn=dk>.5?1:0,lw=Math.max(.04,.8/pm),body=dn?'#8a6a1c':'#f2b632',dark=dn?'#4a3a10':'#b07e16',ly=.12+lift*FL.lift;
 x.save();x.translate(fx,gy);x.scale(pm*dir,pm);
 x.fillStyle='rgba(0,0,0,.3)';x.fillRect(-FL.len-.2,-.08,FL.len+FL.fork+.8,.22);
 // ellensúly + test
 x.fillStyle=dark;rrm(x,-FL.len-.05,-1.28,FL.cw,1.02,.28);x.fill();
 x.fillStyle=body;rrm(x,-FL.len+.35,-1.12,FL.len,.78,.12);x.fill();x.fillStyle=dark;x.fillRect(-FL.len+.35,-.5,FL.len,.16);
 x.fillStyle='rgba(255,255,255,.3)';x.fillRect(-FL.len+.45,-1.1,FL.len-.2,.08);
 // ülés, kezelő, kormány
 x.fillStyle='#22252a';x.fillRect(-1.45,-1.6,.18,.5);x.fillRect(-1.45,-1.18,.5,.1);
 x.fillStyle='#2d5a8a';x.fillRect(-1.25,-1.62,.34,.5);x.fillStyle='#f0c8a0';x.beginPath();x.arc(-1.07,-1.78,.13,0,7);x.fill();x.fillStyle='#ffb020';x.fillRect(-1.22,-1.93,.32,.08);
 x.strokeStyle='#22252a';x.lineWidth=lw*1.4;x.beginPath();x.moveTo(-.55,-1.12);x.lineTo(-.75,-1.5);x.moveTo(-.88,-1.55);x.lineTo(-.62,-1.45);x.stroke();
 // védőtető
 x.strokeStyle='#2a2d33';x.lineWidth=Math.max(lw,.08);x.beginPath();x.moveTo(-1.6,-1.12);x.lineTo(-1.6,-FL.h);x.moveTo(-.2,-1.12);x.lineTo(-.05,-FL.h);x.stroke();
 x.fillStyle='#2a2d33';x.fillRect(-1.7,-FL.h-.08,1.75,.1);
 // kerekek
 for(let k=0;k<2;k++){const wx=k?-FL.len+.6:0,r=k?FL.wr:FL.wf;x.fillStyle='#14151a';x.beginPath();x.arc(wx,-r,r,0,7);x.fill();x.fillStyle='#8a8f98';x.beginPath();x.arc(wx,-r,r*.42,0,7);x.fill()}
 // oszlop (külső + kitolt belső), lánc, villaszán, villa
 x.fillStyle='#3a3d44';x.fillRect(.4,-FL.mast,.14,FL.mast-.1);x.fillStyle='#4a4e56';x.fillRect(.46,-FL.mast-lift*FL.lift*.8,.1,FL.mast-.2);
 x.strokeStyle='#8a8f98';x.lineWidth=lw*.7;x.beginPath();x.moveTo(.6,-FL.mast);x.lineTo(.6,-ly-.6);x.stroke();
 x.fillStyle='#2a2d33';x.fillRect(.56,-ly-1,.12,1);x.fillRect(.56,-ly-.06,FL.fork+.1,.07);
 if(load){x.fillStyle='#8a6a42';x.fillRect(.7,-ly-.2,1.1,.14);x.fillStyle=dn?'#5a5040':'#d9cfb4';rrm(x,.72,-ly-1.12,1.06,.92,.12);x.fill();x.fillStyle='rgba(0,0,0,.15)';x.fillRect(.72,-ly-.7,1.06,.06);x.fillStyle='#6e5232';x.fillRect(.74,-ly-1.18,1.02,.1)}
 // fényszóró, sárga villogó
 x.fillStyle=dk>.25?'#ffe9a0':'#c8ccd2';x.fillRect(.08,-1.02,.16,.12);
 if(Math.sin(t*4)>0){x.fillStyle='#ff9a2a';x.fillRect(-1.05,-FL.h-.24,.22,.16)}
 x.restore()}

// terminál-vontató 40'-os konténerrel (balról jobbra halad); (vx,gy) a vontató orra a talajon
function tractor(x,vx,gy,pm,c,dk){
 const dn=dk>.5?1:0,lw=Math.max(.04,.8/pm);x.save();x.translate(vx,gy);x.scale(pm,pm);
 const t0=-TT.fw+TT.ov-TT.trl; // a pótkocsi hátsó vége
 x.fillStyle='rgba(0,0,0,.3)';x.fillRect(t0,-.1,-t0,.25);
 // vontató-alváz, nyeregszerkezet, pótkocsi-alváz + konténer
 x.fillStyle='#2a2d33';x.fillRect(-TT.len,-1.1,TT.len-.2,.35);x.fillStyle='#454a52';x.fillRect(-TT.fw-.5,-1.3,1,.2);
 x.fillStyle='#2a2d33';x.fillRect(t0,-1.6,TT.trl,.3);x.fillRect(-TT.fw-.1,-1.3,.2,.1);
 x.save();x.translate(t0+(TT.trl-C40)/2,-1.6);cont(x,C40,c,dn,pm);x.restore();
 // fülke
 x.fillStyle=dn?'#3a5a7a':'#2f7ab8';rrm(x,-TT.cab-.1,-TT.cabH,TT.cab,TT.cabH-.9,.25);x.fill();x.fillStyle=dk>.25?'#ffe2a0':'#bfe0f6';x.fillRect(-TT.cab+.15,-TT.cabH+.3,TT.cab-.5,.9);
 x.fillStyle='rgba(255,255,255,.25)';x.fillRect(-TT.cab-.05,-TT.cabH+.05,TT.cab-.1,.1);x.fillStyle='#22252a';x.fillRect(-TT.cab-.35,-TT.cabH-.2,.12,1.5);
 x.fillStyle=dk>.25?'#ffe9a0':'#d8dce2';x.fillRect(-.22,-1.4,.14,.22);
 // kerekek
 for(let k=0;k<4;k++){const wx=TTW[k];x.fillStyle='#14151a';x.beginPath();x.arc(wx,-TT.w,TT.w,0,7);x.fill();x.fillStyle='#7a7f88';x.beginPath();x.arc(wx,-TT.w,TT.w*.4,0,7);x.fill()}
 x.strokeStyle='#22252a';x.lineWidth=lw;x.strokeRect(-TT.cab-.1,-TT.cabH,TT.cab,TT.cabH-.9);x.restore()}

const portN=E=>{const{ls,lv,lb}=E;return{n:Math.min(6,1+Math.floor(ls/2)+Math.floor(lv/2)),lvl:ls+lv+lb}};
// lépték (px/m) és a halom magassága: a vonattal azonos lépték, de a daru legfeljebb a sín vonaláig érhet
const SC={pm:1,tiers:1,h:-1,ry:-1,tu:-1};
function scaleOf(E){if(SC.h===E.h&&SC.ry===E.ry&&SC.tu===E.tu)return SC;const pad=E.h-E.ry-10,pm=Math.max(1,Math.min((E.tu||1)*TRAIN_UPM,pad/CRANE_MIN_M)),padM=pad/pm;
 SC.h=E.h;SC.ry=E.ry;SC.tu=E.tu;SC.pm=pm;SC.tiers=Math.max(1,Math.min(3,Math.floor((padM-CRANE_TOP_M)/CH)));return SC}
DX.portScale=scaleOf;
DX.portBg=function(x,E){
 const{w,h,ry,dk}=E,base=ry+10,pad=h-base;if(pad<14)return;const{n,lvl}=portN(E),{pm,tiers}=scaleOf(E);
 x.fillStyle=dk>.5?'#2a2c32':'#7e8188';x.fillRect(w*.02,base,w*.66,pad);
 x.fillStyle='rgba(0,0,0,.25)';x.fillRect(w*.02,base,w*.66,1.5);x.fillStyle='rgba(255,255,255,.14)';x.fillRect(w*.02,base+1.5,w*.66,.6);
 x.fillStyle='rgba(0,0,0,.12)';const slab=Math.max(12,6*pm);for(let q=w*.02+slab;q<w*.68;q+=slab)x.fillRect(q,base+2,.6,pad-2);
 for(let i=0;i<120;i++){x.fillStyle=i%2?'rgba(0,0,0,.12)':'rgba(255,255,255,.08)';x.fillRect(w*.02+hsh(i)*w*.66,base+2+hsh(i+500)*(pad-3),1,.7)}
 x.fillStyle='rgba(255,214,90,.6)';const dash=Math.max(9,3*pm);for(let q=w*.03;q<w*.67;q+=dash*2)x.fillRect(q,h-Math.max(4,.6*pm)-2,dash,Math.max(1.2,.15*pm));
 yard(x,w*.035,w*.57,h-1-Math.max(3,.9*pm),pm,tiers,n,3+lvl,dk>.5?1:0);
 // lámpaoszlop
 const ph=Math.min(pad+6,9*pm);x.fillStyle='#2a2d33';x.fillRect(w*.04,h-ph,Math.max(1.4,.25*pm),ph);x.fillStyle='#1d1f24';x.fillRect(w*.04-1.2,h-ph-1.6,Math.max(4,1*pm),1.6)};
DX.port=function(x,E){
 const{w,h,ry,dk,t,job,lowq}=E,base=ry+10,pad=h-base;if(pad<14)return;const lvl=E.ls+E.lv+E.lb,{pm,tiers}=scaleOf(E),busy=job||(E.T&&E.T.away);
 const gy=h-1-Math.max(3,.9*pm),H=(tiers+1)*CH+.6+GIRDER_H+TROL_H+SPR_H;
 // terminál-vontató (3. kikötő-szinttől): a halmok előtt halad át
 if(lvl>2&&!lowq){const L=(TT.len+TT.trl)*pm,run=w*.6+L,vx=w*.03+((t*TT_SPEED*pm)%run);x.save();x.beginPath();x.rect(w*.02,base,w*.66,pad);x.clip();tractor(x,vx,h-1,pm,(lvl*3)|0,dk);x.restore()}
 const cranes=Math.min(3,1+(lvl>5)+(lvl>10)),spans=[w*.17,w*.12,w*.14],xs=[w*.16,w*.34,w*.52];
 for(let i=0;i<cranes;i++)rtg(x,xs[i],gy,pm,Math.max(C20+3,Math.min(RTG_SPAN_MAX,spans[i]/pm)),H,tiers,t*(.35+i*.11)+i*2,busy,dk,lvl+i);
 // targonca: ingajárat a kikötő jobb végén; a végeken emel/lerak
 const ph=t*FL_W,s=(Math.sin(ph)+1)/2,cv=Math.cos(ph),xa=w*.585,xb=w*.655,dir=cv>=0?1:-1,end=Math.pow(1-Math.abs(cv),6);
 forklift(x,xa+s*(xb-xa),h-1,pm,dir,.1+end*.9,dir>0,dk,t);
 const ph2=Math.min(pad+6,9*pm);x.fillStyle=dk>.2?'#ffe9a0':'#8a9098';x.fillRect(w*.04-.6,h-ph2-.2,Math.max(2.8,1*pm),1.4);
 if(dk>.3&&!lowq){x.fillStyle='rgba(255,226,150,.12)';x.beginPath();x.moveTo(w*.04-1,h-ph2+1);x.lineTo(w*.04+3,h-ph2+1);x.lineTo(w*.04+30,h-1);x.lineTo(w*.04-26,h-1);x.fill()}
};
DX.PORT={TRAIN_UPM,CH,C20,C40,CRANE_MIN_M,RTG_SPAN_MAX,FL,TT,draw:{cont,rtg,forklift,tractor}};
})(typeof window!=='undefined'?window:globalThis);
