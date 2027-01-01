/* Drill Up – a felszíni bázis: utcalámpák, trafóállomás, vizsgálati központ (mobil geológiai labor), fejleszthető épületek.
   Érintés az épületen vagy a névtábláján: megnyílik a fejlesztő kártya; lámpán: éjszakai világítás ki-be.
   S.bl = {tr,ws,fu: 1..3 szint, on:{ws,fu,tr,lab,lp0,lp1,lp2: 0/1}}; a labor szintje a meglévő GEO.ens().lab.lv (1–3), 0 = építés alatt.
   Hatások: műhely -> javítás olcsóbb; tartály -> üzemanyag olcsóbb; trafó -> a generátor kevesebbet fogyaszt + erősebb bázisfény.
   A nevek az épületek tábláin vannak (render/bldsign.js); a Tudományos központ boltja: js/scishop.js. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('surface');
const cl=(v,a,b)=>Math.min(b,Math.max(a,v));
const UP={tr:[0,4e5,6e6,1e8],ws:[0,6e5,9e6,1.5e8],fu:[0,3e5,5e6,8e7]};
const INFO={
 ws:{n:'Műhely',e:'{i:wrench}',eff:l=>`javítás −${(l-1)*15}%`,ds:'Itt javítod a páncélt és cseréled a fúrófejet. Magasabb szinten olcsóbb a javítás.'},
 fu:{n:'Üzemanyag-tároló',e:'{i:fuel}',eff:l=>`üzemanyagár −${(l-1)*10}%`,ds:'Nagyobb tartály, tömeges beszerzés: olcsóbb tankolás.'},
 tr:{n:'Trafóállomás',e:'{i:bolt}',eff:l=>`generátor-fogyasztás −${(l-1)*15}%, erősebb bázisfény`,ds:'Kisebb hálózati veszteség: a generátor kevesebb üzemanyagot fogyaszt, a bázis fénye erősebb.'},
 lab:{n:'Tudományos központ',e:'{i:micro}',eff:l=>l?['','kőzet, hőmérséklet, nyomás, szilárdság','+ ásványösszetétel és sűrűség','+ teljes elemzés, távérzékelés'][l]:'még nincs felépítve',ds:'Labor, szeizmográf, szonda és térképkijelző egy helyen. Amit itt megveszel, a pult Tudomány oldalán használod.'}};
if(W.LIFT)INFO.lift={n:'LIFT',e:'{i:hoist}'};
const SRF={INFO,H:[],card:null,seen:0,
 st(){const b=S.bl=(S.bl&&typeof S.bl==='object')?S.bl:{};for(const k of['tr','ws','fu'])b[k]=cl(b[k]|0||1,1,3);b.on=(b.on&&typeof b.on==='object')?b.on:{};return b},
 lv(id){if(id==='lift')return LIFT.lamps();if(id==='lab'){try{return GEO.ens().lab.lv|0}catch(e){return 0}}return SRF.st()[id]},
 on(id){return !!SRF.st().on[id]},
 disc(id){return id==='ws'?1-.15*(SRF.lv('ws')-1):id==='fu'?1-.1*(SRF.lv('fu')-1):id==='tr'?1-SIGNDATA.GEN_K*(SRF.lv('tr')-1):1},
 cost(id){if(window.FREEZE&&FREEZE.SURF)return 0;if(id==='lift')return LIFT.cost();if(id==='lab'){try{return window.LAB&&SRF.lv('lab')<3?[0,8e5,1.2e7,2e8][SRF.lv('lab')+1]:0}catch(e){return 0}}const l=SRF.lv(id);return l<3?UP[id][l]:0},
 toggle(id){const o=SRF.st().on;o[id]=o[id]?0:1;try{beep(o[id]?880:520,.06,.05,'square')}catch(e){}toast((o[id]?'{i:bulb} Világítás be: ':'{i:moon} Világítás ki: ')+(INFO[id]?INFO[id].n:'utcai lámpa'));try{save()}catch(e){}},
 up(id){if(window.FREEZE&&FREEZE.SURF)return toast(FREEZE.TXT.LOCK);if(typeof base==='function'&&!base())return toast('Fejleszteni csak a bázison lehet.');
  if(id==='lab'){if(window.LAB)LAB.buy();SRF.card=null;SRF.showCard(id);return}
  const l=SRF.lv(id),c=SRF.cost(id);if(!c)return;if(S.cash<c)return toast('Nincs elég pénz ('+nf(c,0)+' Ft).');S.cash-=c;SRF.st()[id]=l+1;msg((INFO[id].e)+' '+INFO[id].n+' fejlesztve: '+(l+1)+'. szint – '+INFO[id].eff(l+1));try{beep(660,.12,.06,'triangle');setTimeout(()=>beep(990,.18,.06,'triangle'),110)}catch(e){}try{save()}catch(e){}SRF.showCard(id)},
 showCard(id){if(typeof sheetT!=='undefined'&&sheetT)return;if(typeof document==='undefined'||!document.getElementById||!document.body||!document.createElement)return;let c=document.getElementById('srfCard');if(!c){c=document.createElement('div');c.id='srfCard';document.body.appendChild(c)}
  if(id==='lift'){c.innerHTML=LIFT.html();if(c.classList)c.classList.toggle('shop',false);c.style.display='block';SRF.card=id;clearTimeout(SRF._ct);SRF._ct=setTimeout(SRF.close,14000);return}
  const I=INFO[id],l=SRF.lv(id),cs=SRF.cost(id),on=SRF.on(id),stars='{i:starF}'.repeat(l)+'{i:star}'.repeat(3-l);
  const fz=!!(window.FREEZE&&FREEZE.SURF),nx=fz?'<div class="mu">'+FREEZE.TXT.LOCK+'</div>':l<3?`<div class="mu">Következő szint: ${I.eff(l+1)}</div>`:'<div class="mu ok">Maximális szint</div>';
  c.innerHTML=`<div class="srh"><b>${I.e} ${I.n}</b><span class="srs">${stars}</span><button class="du-btn du-btn--secondary du-btn--icon du-btn--compact srx" aria-label="Bezár" onclick="SRF.close()">{i:close}</button></div><div class="mu">${I.ds}</div>${l>1?`<div class="srv">Most: <b>${I.eff(l)}</b></div>`:''}${nx}
   <div class="row" style="margin-top:8px">${!fz&&(l<3||id==='lab'&&cs)?`<button class="du-btn du-btn--secondary b g${cs<=S.cash&&cs?' ntf':''}" ${S.cash>=cs&&cs?'':'disabled'} onclick="SRF.up('${id}')">{i:arrU} Fejlesztés${cs?' · '+nf(cs,0)+' Ft':''}</button>`:''}</div>`;
  const sh=id==='lab'&&!!W.SHOP;if(sh)c.innerHTML=SHOP.html(stars);if(c.classList)c.classList.toggle('shop',sh);c.style.display='block';SRF.card=id;clearTimeout(SRF._ct);SRF._ct=setTimeout(SRF.close,sh?SHOPDATA.OPEN_MS:14000)},
 close(){if(typeof document==='undefined'||!document.getElementById)return;const c=document.getElementById('srfCard');if(c)c.style.display='none';SRF.card=null},
 q:1,/* v8.60: a hátsó sík méretaránya rajz közben */hit(id,x,y,w,h,k){const f=SRF.q;SRF.H.push({id,x:x*f,y:y*f,w:w*f,h:h*f,k})},
 tap(px,py){if(window.PN&&PN.at(px,py))return false;if(window.CAM&&CAM.z<.99)return false;if(window.ZM&&(ZM.t>1||ZM.z>1.02||ZM.on(px,py)))return false;const k=window.LOOK?LOOK.z:1,[ux,uy]=window.LOOK?LOOK.map(px,py):[px,py];for(let i=SRF.H.length-1;i>=0;i--){const r=SRF.H[i];const hit=ux>=r.x&&ux<=r.x+r.w&&uy>=r.y&&uy<=r.y+r.h;if(hit){if(r.k==='sign'||window.SFL&&SFL.on&&INFO[r.id])SRF.showCard(r.id);else if(!(window.SFL&&SFL.on))SRF.toggle(r.id);return true}}return false},
 // ---- rajz
 // van-e most teendő az épülettel: a bázison vagy, és van pénz a következő szintre (a központnál a térképkijelzőre is)
 todo(id){if(typeof base==='function'&&!base())return false;const c=SRF.cost(id);if(c>0&&S.cash>=c)return true;return id==='lab'&&!!W.SHOP&&SHOP.todo()},
 // a mostani teendő ára (a központnál a legolcsóbb megvehető)
 price(id){const c=SRF.cost(id);return c>0&&S.cash>=c?c:id==='lab'&&W.SHOP?SHOP.cost():0},
 post(x,V,id){if(W.SIGN)SIGN.posts(x,V,id,SRF.lv(id))},
 sign(x,V,id){if(!W.SIGN)return;const go=SRF.todo(id),r=SIGN.draw(x,V,id,INFO[id].n,SRF.lv(id),go,go?SRF.price(id):0);if(r){const z=Math.max(1e-6,W.LOOK&&LOOK.zo||1),m=Math.max(4,(SIGNDATA.TAP/z-r.h)/2);SRF.hit(id,r.x-4,r.y-m,r.w+8,r.h+2*m,'sign')}},
 lampPost(x,V,id,wx,night){const sx=V.SX(wx),Y0=V.Ys;if(sx<-60||sx>V.w+60)return;const lit=night&&SRF.on(id),k=1+.12*(SRF.lv('tr')-1);
  x.fillStyle='#2e3033';x.fillRect(sx-1.5,Y0-78,3,78);x.fillRect(sx-4,Y0,8,3);x.fillRect(sx-1.5,Y0-79,18,3);x.fillStyle=lit?'#fff3b0':'#8a8f93';x.fillRect(sx+10,Y0-76,10,4);
  if(lit){V.lamp(sx+15,Y0-72,190*k,.95);V.GL.push({x:sx+15,y:Y0-72,r:130*k,c:'255,225,150',i:.3});const g=x.createLinearGradient(0,Y0-72,0,Y0);g.addColorStop(0,'rgba(255,235,170,.22)');g.addColorStop(1,'rgba(255,235,170,0)');x.fillStyle=g;x.beginPath();x.moveTo(sx+12,Y0-72);x.lineTo(sx+18,Y0-72);x.lineTo(sx+60,Y0);x.lineTo(sx-30,Y0);x.fill()}
  else if(night&&Math.floor(V.ts/700)%2===0){x.fillStyle='rgba(255,230,140,.7)';x.beginPath();x.arc(sx+15,Y0-84,2.2,0,7);x.fill()}
  SRF.hit(id,sx-14,Y0-84,48,84)},
 trafo(x,V,night){const wx=14,sx=V.SX(wx),Y0=V.Ys;if(sx<-120||sx>V.w+60)return;const L=SRF.lv('tr'),lit=night&&SRF.on('tr'),k=1+.12*(L-1),PX=!!(W.GSURF&&GSURF.gOn);/* v7.0 7. lépés: Pixi-módban a kerítés, a transzformátorok és az oszlop a js/gfxbase.js sütött képe; itt csak a szikrák, a tábla, a fények */
  // kerítéses terület + beton alap
  if(!PX){  x.fillStyle='#6b6e70';x.fillRect(sx-4,Y0-3,92,3);x.strokeStyle='#9aa0a4';x.lineWidth=1;x.beginPath();for(let i=0;i<=9;i++){x.moveTo(sx-2+i*10,Y0-3);x.lineTo(sx-2+i*10,Y0-26)}x.moveTo(sx-2,Y0-26);x.lineTo(sx+88,Y0-26);x.moveTo(sx-2,Y0-14);x.lineTo(sx+88,Y0-14);x.stroke();}
  // transzformátor(ok)
  const tf=(ox,sc)=>{x.save();x.translate(ox,Y0-3);x.scale(sc,sc);x.fillStyle='#4f6a5a';x.fillRect(0,-26,30,24);x.fillStyle='#3e5547';for(let i=0;i<7;i++)x.fillRect(31+i*2.4,-24,1.4,20);x.fillStyle='#5f7d6b';x.fillRect(0,-26,30,3);
   x.fillStyle='#46596b';x.beginPath();x.ellipse(15,-33,13,5,0,0,7);x.fill();x.fillRect(2,-33,26,5);
   for(let i=0;i<3;i++){const px=5+i*10;x.fillStyle='#8a4a2a';x.fillRect(px-1.5,-46,3,14);x.fillStyle='#b9622f';for(let j=0;j<3;j++)x.fillRect(px-3,-45+j*4,6,2);x.fillStyle='#222';x.fillRect(px-2,-48,4,3);if(lit&&Math.sin(V.ts/60+i*2)>.7){x.fillStyle='rgba(160,200,255,.8)';x.fillRect(px-.5,-52,1,4)}}
   x.restore()};
  if(!PX&&W.HSLAB){HSLAB.bld(x,V,wx+.4,wx+3.4,2.9,2.4,5);if(L>=2)HSLAB.bld(x,V,wx+5.2,wx+7.75,2.5,2,5)}/* v6.08: mélység */
  if(!PX){tf(sx+4,1);if(L>=2)tf(sx+52,.85)}else if(lit){const T=W.GSDATA.TRAFO,pw=W.GSDATA.PARTS.trafo[4],K=V.K;x.fillStyle='rgba(160,200,255,.8)';for(let i=0;i<3;i++)if(Math.sin(V.ts/60+i*2)>.7)x.fillRect(V.SX(T.X0+T.T1+pw*T.SPARK[i])-.5,Y0-(T.SPARK_Z+.5)*K,1,4)}/* Pixi: a szikra a sütött transzformátor szigetelőin */
  // figyelmeztető tábla
  x.fillStyle='#f0c020';x.beginPath();x.moveTo(sx+40,Y0-34);x.lineTo(sx+48,Y0-20);x.lineTo(sx+32,Y0-20);x.closePath();x.fill();x.fillStyle='#111';x.font='bold 9px "Zilla Slab",Georgia,serif';x.textAlign='center';x.fillText('{i:bolt}',sx+40,Y0-22);x.textAlign='left';
  // rácsos tartóoszlop + kereszttartó + szigetelők
  const tx=sx+96;if(!PX){x.strokeStyle='#5b6166';x.lineWidth=2;x.beginPath();x.moveTo(tx-5,Y0);x.lineTo(tx-1.5,Y0-92);x.moveTo(tx+5,Y0);x.lineTo(tx+1.5,Y0-92);x.stroke();x.lineWidth=1;x.beginPath();for(let i=0;i<9;i++){const y=Y0-i*10;x.moveTo(tx-5+i*.35,y);x.lineTo(tx+5-i*.35,y-10);x.moveTo(tx+5-i*.35,y);x.lineTo(tx-5+i*.35,y-10)}x.stroke();}
  if(!PX){x.fillStyle='#4b5055';x.fillRect(tx-14,Y0-94,28,3);x.fillStyle='#d7dde0';for(const o of[-12,0,12])x.fillRect(tx+o-1.5,Y0-91,3,6);}
  if(L>=3){x.fillStyle='#c33';x.beginPath();x.arc(tx,Y0-98,2.4*(.6+.4*(window.BLK?BLK(V.ts,600):Math.floor(V.ts/600)%2)),0,7);x.fill()}
  // fényszóró a terület fölött
  x.fillStyle='#2e3033';x.fillRect(sx+18,Y0-62,2,36);x.fillRect(sx+13,Y0-64,12,3);x.fillStyle=lit?'#fff7c8':'#7d8286';x.fillRect(sx+14,Y0-62,10,3);
  if(lit){V.lamp(sx+19,Y0-58,150*k,.9);V.GL.push({x:sx+19,y:Y0-58,r:110*k,c:'255,240,190',i:.28})}
  SRF.hit('tr',sx-6,Y0-100,112,100);SRF.post(x,V,'tr');
  SRF._pole={x:tx,y:Y0-93}},
 // Tudományos központ: a szerkezetet a Pixi sütött képe adja (render/scicenter.js); itt a fények, a jelzőfény és a tábla
 lab(x,V,night){const D=W.SCCDATA,wx=26,sx=V.SX(wx),Y0=V.Ys,K=V.K||10;if(sx<-220||sx>V.w+40)return;const l=SRF.lv('lab'),lit=night&&SRF.on('lab'),k=1+.12*(SRF.lv('tr')-1);
  if(!(W.GSITE&&GSITE.drew('lab'))){if(l>=1&&W.HSLAB)HSLAB.bld(x,V,wx+D.HALL.X,wx+D.HALL.X+D.HALL.W,D.HALL.Z1,3,4,.4);SCC.c2d(x,sx,Y0,K,l,lit)}
  if(l>=1){const p=D.TOWER.PORT;if(lit){for(let i=0;i<D.ARCH.X.length;i++)V.lamp(sx+D.ARCH.X[i]*K,Y0-2.7*K,60*k,.7);V.lamp(sx+p[0]*K,Y0-p[1]*K,80*k,.8)}
   if(l>=3||W.LAB&&LAB.busy>0){const m=l>=3?D.MAST:null,bx=sx+(m?m.X:D.DOME.X)*K,by=Y0-(m?m.Z+m.H+.2:D.DOME.Z+D.DOME.R+1)*K,on=(W.SFL&&SFL.cur)||Math.floor(V.ts/600)%2;x.fillStyle=W.LAB&&LAB.busy>0?'#6bff8a':on?D.MAST.BEACON:'#6a2a20';x.beginPath();x.arc(bx,by,2.4,0,7);x.fill()}}
  SRF.hit('lab',sx-6,Y0-(l>=1?110:50),196,l>=1?110:50);SRF.post(x,V,'lab')},
 // a szintek látványa az épület részeként (a gép mögött): műhely 2. napelemek, 3. antenna; tartály 2–3. álló üzemanyag-tartályok
 lvls(x,V){const D=SIGNDATA,Y0=V.Ys,K=V.K||10,ws=SRF.lv('ws'),fu=SRF.lv('fu'),q=D.WS_SOLAR;
  if(ws>=2)for(let i=0;i<2;i++){const a=V.SX(q[0]+i*q[5]),b=Y0-q[1]*K,w=q[2]*K,h=q[3]*K,s=q[4]*K;x.fillStyle='#1f4377';x.beginPath();x.moveTo(a,b);x.lineTo(a+w,b);x.lineTo(a+w+s,b-h);x.lineTo(a+s,b-h);x.closePath();x.fill();x.strokeStyle='#5f95d8';x.lineWidth=.6;x.beginPath();x.moveTo(a+w/2,b);x.lineTo(a+w/2+s,b-h);x.moveTo(a+s/2,b-h/2);x.lineTo(a+w+s/2,b-h/2);x.stroke()}
  if(ws>=3){const a=V.SX(-33.2);x.strokeStyle='#4a4f54';x.lineWidth=1.5;x.beginPath();x.moveTo(a,Y0-8.6*K);x.lineTo(a,Y0-12.4*K);x.moveTo(a-6,Y0-11.6*K);x.lineTo(a+6,Y0-11.6*K);x.moveTo(a-4,Y0-10.8*K);x.lineTo(a+4,Y0-10.8*K);x.stroke();x.fillStyle='#d44';x.beginPath();x.arc(a,Y0-12.5*K,2,0,7);x.fill()}
  for(let i=0;i<fu-1&&i<2;i++){const t=D.FU_TANK[i],a=V.SX(t[0]),w=t[1]*K,h=t[2]*K,b=Y0-.3*K;x.fillStyle='#5d6268';x.fillRect(a-1,b,w+2,3);x.fillStyle='#8c5532';x.fillRect(a,b-h,w,h);x.fillStyle='#b8743f';x.fillRect(a+w*.12,b-h,w*.5,h);x.fillStyle='#e3a873';x.fillRect(a+w*.22,b-h,w*.12,h);x.fillStyle='#8c5532';x.beginPath();x.ellipse(a+w/2,b-h,w/2,w*.16,0,Math.PI,0);x.fill();x.fillStyle='#5c3a1c';x.fillRect(a,b-h*.33,w,1.5);x.fillRect(a,b-h*.72,w,1.5)}},
 frame(V){if(typeof S==='undefined')return;SRF.H=[];try{SRF.btn(V)}catch(e){}
  // naplemente: egyszeri útmutató
  if(V.day<.55&&V.lit!==false&&!SRF.seen&&V.Ys>-100){SRF.seen=1;toast('{i:moon} Beesteledett – érintsd meg az épületet vagy a lámpát a világításhoz.')}
  const x=V.x,Y0=V.Ys;if(!(Y0>-190&&Y0<V.h+190))return;const night=V.day<.55&&V.lit!==false,V0=V;if(W.YBK){V=YBK.in(V0);SRF.q=YBK.f}try{
  SRF.lampPost(x,V,'lp1',9,night);SRF.lampPost(x,V,'lp2',47,night);
  SRF.trafo(x,V,night);SRF.lab(x,V,night);
  SRF.lvls(x,V);
  SRF.post(x,V,'ws');SRF.post(x,V,'fu');
  // légvezeték: trafó -> lámpák, labor
  if(SRF._pole){const p=SRF._pole,lb=SRF.lv('lab')>=1,pts=[V.SX(9)+16,lb?V.SX(26+SCCDATA.HALL.X):V.SX(47)+16];x.strokeStyle='rgba(20,20,22,.8)';x.lineWidth=1;for(const q of pts){const ex=q,ey=lb&&q===pts[1]?Y0-SCCDATA.HALL.Z1*10-4:Y0-76;x.beginPath();x.moveTo(p.x,p.y+2);x.quadraticCurveTo((p.x+ex)/2,Math.max(p.y,ey)+10,ex,ey);x.stroke()}}SRF._pole=null}finally{SRF.q=1;if(W.YBK)YBK.out(V0)}if(W.LIFT)SRF.post(x,V0,'lift')}
};
SRF.front=function(V){if(!(V.Ys>-190&&V.Ys<V.h+190))return;if(W.YBK){V=YBK.view(V);SRF.q=YBK.f}const Y0=V.Ys;
  // a meglévő épületek találati területei (rajzuk az index.html-ben van)
  const wsx=V.SX(-46),tx=V.SX(-21),lp=V.SX(-13);
  if(wsx<V.w+40&&wsx+240>-40){SRF.hit('lp0',lp-8,Y0-82,34,82);SRF.hit('fu',tx,Y0-36,60,36);SRF.hit('ws',wsx,Y0-112,226,112);
 }SRF.q=1;
};
/* v8.20: a névtáblák minden más elé kerülnek: a 'world.sign' esemény a világ elülső rétege után jön (index.html) */
const SG=['ws','fu','tr','lab','lift'],SV={x:null,w:0,h:0,Ys:0,K:10,SX:null,cx:0,rx:0,ts:0,dt:0,z:1,mx:0},todo=id=>SRF.todo(id);
SRF.signs=function(V){const Y0=V.Ys;if(!W.SIGN||!(Y0>-190&&Y0<V.h+190))return;const n=W.LIFT?5:4;SV.x=V.x;SV.w=V.w;SV.h=V.h;SV.Ys=Y0;SV.K=V.K||10;SV.SX=V.SX;SV.cx=V.cx;SV.rx=V.rx;SV.ts=V.ts;SV.dt=V.dt;SV.z=W.LOOK&&LOOK.zo||1;SV.mx=typeof S==='undefined'?0:S.x;
 if(SIGN.lay)SIGN.lay(SV,SG,n,todo);for(let i=0;i<n;i++)SRF.sign(V.x,SV,SG[i])};
SRF.ids=['ws','fu','tr','lab','lp0','lp1','lp2'];
SRF.all=()=>{const o=SRF.st().on,any=SRF.ids.some(k=>o[k]),v=any?0:1;for(const k of SRF.ids)o[k]=v;try{beep(v?880:520,.06,.05,'square')}catch(e){}toast(v?'{i:bulb} Minden világítás be':'{i:moon} Minden világítás ki');try{save()}catch(e){}};
SRF.btn=V=>{if(typeof document==='undefined'||!document.getElementById)return;const st=document.getElementById('stage');if(!st)return;let b=document.getElementById('lgBtn');const show=V.day<.55&&V.Ys>-100&&V.Ys<V.h+100&&!(W.CIN&&CIN.on);
 if(!b&&show){b=document.createElement('button');b.id='lgBtn';b.className='du-btn du-btn--secondary du-btn--round';b.setAttribute('aria-label','Minden világítás');b.textContent='{i:bulb}';b.onpointerdown=e=>{e.preventDefault();e.stopPropagation();SRF.all()};st.appendChild(b)}if(b)b.style.display=show?'block':'none'};
W.SRF=SRF;
if(W.on){
 on('world.back',V=>{try{SRF.frame(V)}catch(e){DBG.err='surface: '+(e.message||e)}});
 on('world.front',V=>{try{SRF.front(V)}catch(e){DBG.err='surface2: '+(e.message||e)}});
 on('world.sign',V=>{try{SRF.signs(V)}catch(e){DBG.err='surface3: '+(e.message||e)}});
}
// érintés a vásznon: világítás kapcsolás / szint-kártya
if(typeof document!=='undefined'){let dn=null;document.addEventListener('pointerdown',e=>{dn=e.target&&e.target.id==='cv'?{x:e.clientX,y:e.clientY,t:Date.now()}:null},true);
 document.addEventListener('pointerup',e=>{if(!dn||!e.target||e.target.id!=='cv')return;const d=dn;dn=null;if(Math.hypot(e.clientX-d.x,e.clientY-d.y)>9||Date.now()-d.t>600)return;if(window.LOOK&&LOOK.busy())return;const r=e.target.getBoundingClientRect();SRF.tap((window.DESK?DESK.pt(e.clientX-r.left):e.clientX-r.left),(window.DESK?DESK.pt(e.clientY-r.top):e.clientY-r.top))},true);
 document.addEventListener('pointerdown',e=>{const c=document.getElementById('srfCard');if(c&&c.style.display==='block'&&!c.contains(e.target)&&!(e.target&&e.target.id==='cv'))SRF.close()},true)}
})(typeof window!=='undefined'?window:globalThis);
