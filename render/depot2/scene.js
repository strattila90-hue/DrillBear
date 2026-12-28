/* render/depot2/scene.js – Depó 2.0: a jelenet összerakása (D2S): kamera, sütött rétegek, rajzolási sorrend, műszerek, kifizetés felirata, koppintható helyek.
   A #dp2 vászonra rajzol, csak nyitott Depó fülnél (DEP.sync hívja). Képkockánként nincs foglalás; a rétegek csak méret-, minőség- vagy napszakváltáskor sülnek. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('depot2');
const D=W.DEPOT2,K=W.D2K;if(!D||!K||!W.D2F||!W.D2Y||!W.D2G||!W.D2L||!W.D2T)return;
const C=D.CAM,V=D.SCENE,DL=D.LIFT,{cl,sm}=K,BAR=1e5,DEG=180/Math.PI,OUT=8/* a sütött réteg túlnyúlása, képpont */;
const DIAL=[{x:33,n:'',i:-1},{x:99,n:'',i:-1}],HIT=['s','b','v','m'].map(k=>({x:0,y:0,w:0,h:0,k,z:2}));
let gk=1/* a feliratok, műszerek nagyítása: a kijelzővel együtt nő */,w=0,h=0,d=0,day=-1,L0=null,L1=null,face=null,op=0,ga=0/* a műszerek láthatósága */,hold=0/* ujjal elhúzva: ennyi mp-ig nem követ */,gx=-1,gc=0,moved=false,pr=0,lt=0,pay='',seen=0,dn=0,dt0=-1e9;
const put=(q,a,b,c,e)=>{const s=D2.s;q.x=(a-D2.cx-D2.cam)*s;q.y=(b+D2.cy)*s;q.w=c*s;q.h=e*s};
const D2={s:1,
 // a kép léptéke (képpont/m), bal széle, alja és a kamera útja w x h képpontos vászonnál; o: újrahasznosított eredmény
 fit(w,h,o,bar){w=Math.max(1,+w||1);h=Math.max(1,+h||1);const s=Math.max(Math.min(w/C.W,h/C.H),w/C.W_MAX),vw=w/s,vh=h/s,all=C.RIGHT-C.X;o.s=s;o.cx=vw>=all?(C.X+C.RIGHT-vw)/2:C.X;o.cy=vh-Math.max(C.BOT-Math.max(0,C.H-vh)*C.LOW,C.FREE+(bar>0&&bar<h/3?bar:0)/s);o.pan=Math.max(0,C.RIGHT-(o.cx+vw));o.load=cl(C.LOAD-vw/2-o.cx,0,o.pan);o.tilt=cl(C.TILT-vw-o.cx,0,o.pan);o.gk=cl(Math.min(w/C.REF[0],h/C.REF[1]),C.GK[0],C.GK[1]);return o},
 // hová nézzen a kamera: ürítéskor a gépre, vagontöltéskor a silóra, induló és érkező vonatnál a mozdonyra
 aim(){const F=W.DLF;if(F.L.ph!==0||F.hold)return F.L.ph>1&&F.L.ph<4?D2.tilt:0;if(DEP.trainAway())return Number.isFinite(F.off())?D2.pan:0;return F.full?D2.pan:F.load||F.act().k==='load'?D2.load:0},
 load:0,tilt:0,cx:0,cy:0,pan:0,cam:0,n:0,err:'',fail:0,ms:0,
 tr(t){return W.I18N&&I18N.tr?I18N.tr(t):t},
 // a kezelőgombok magassága a kép aljától (képpont)
 bar(cv){try{const g=document.getElementById('d2go'),r=g&&g.getBoundingClientRect(),c=cv.getBoundingClientRect();return r&&r.height>0?Math.max(0,c.bottom-r.top):0}catch(e){return 0}},
 size(cv){const nw=cv.clientWidth|0,nh=cv.clientHeight|0;if(nw<40||nh<40)return false;let nd=W.Gov&&Gov.dpr?Gov.dpr(W.devicePixelRatio||1):Math.min(W.devicePixelRatio||1,1.5);nd=Math.min(C.DPR,nd);
  const q=D2.dusk(),bw=Math.round(nw*nd),bh=Math.round(nh*nd);if(cv.width!==bw||cv.height!==bh){cv.width=bw;cv.height=bh}
  if(nw===w&&nh===h&&nd===d&&q===day&&L0)return true;w=nw;h=nh;d=nd;day=q;
  D2.fit(w,h,D2,D2.bar(cv));gk=D2.gk;D2.cam=Math.min(D2.cam,D2.pan);
  L0=D2.layer(()=>{W.D2Y.back(day);W.D2Y.night(day,.62,1)},L0);L1=D2.layer(()=>{W.D2Y.front();W.D2Y.night(day,.45,0)},L1);D2.n++;face=D2.faces(face);return true},
 // a napszak fokozata; csak percenként egyszer számolva
 dusk(){const n=Date.now();if(n-dt0>6e4||n<dt0){dt0=n;const t=new Date();dn=Math.round(W.D2Y.day(t.getHours()+t.getMinutes()/60)*8)/8}return dn},
 // a vászonnál szélesebb réteg: a kamera a mozdony felé is elmozdulhat
 layer(f,c){c=c||K.mk(1,1);c.width=Math.ceil((w+D2.pan*D2.s)*d)+OUT;c.height=Math.round(h*d);const x=c.getContext('2d'),o=K.x,k=D2.s*d;K.x=x;try{x.imageSmoothingQuality='high';x.setTransform(k,0,0,k,-D2.cx*k,D2.cy*k);f()}finally{K.x=o}return c},
 world(){const k=D2.s*d;K.x.setTransform(k,0,0,k,-(D2.cx+D2.cam)*k,D2.cy*k)},
 blit(c){K.x.setTransform(1,0,0,1,0,0);K.x.drawImage(c,-Math.round(D2.cam*D2.s*d),0)},
 free(){for(const c of[L0,L1])if(c)c.width=c.height=1;L0=L1=null;w=0},
 // ---- rajz ----
 paint(dt){const cv=typeof $==='function'?$('#dp2'):null;if(!cv||!cv.getContext)return;seen=Date.now();if(!K.load()||!K.ready)return;
  try{K.x=cv.getContext('2d');if(!K.x||!D2.size(cv))return;K.calm=!!(W.NAT&&NAT.reduced&&NAT.reduced());dt=cl(+dt||0,0,.05);K.T+=dt;D2.frame(dt);D2.fail=0}catch(e){D2.err=e.message||String(e);if(++D2.fail===1&&W.DBG)DBG.err='depot2: '+D2.err}},
 frame(dt){const x=K.x,F=W.DLF,b=base(),Y=W.D2Y,L=W.D2L;
  // kamera: a munkát követi; ujjal elhúzva egy ideig ott marad
  if(gx>=0)hold=C.HOLD_S;else if(hold>0)hold-=dt;else{const to=D2.aim();D2.cam+=(to-D2.cam)*Math.min(1,dt*C.EASE);if(Math.abs(to-D2.cam)<.01)D2.cam=to}
  x.globalAlpha=1;x.globalCompositeOperation='source-over';D2.blit(L0);D2.world();if(Math.random()<dt*3)K.emit(24.6,-7.7,.18,-.95,3.6,.7,0);
  W.D2F.draw(dt);Y.stand(-1.9,10,1.6,K.T*2,0);W.D2T.draw(dt);L.grain(dt);D2.blit(L1);D2.world();L.belt();
  const go=b&&F.seen?1-sm(F.arr):1,dx=V.ARR[0]*go,br=b&&F.seen?W.D2G.draw(dt,dx,L.door(F.L)):0;L.hopBack();L.box(br);L.hopFront();
  // a két kezelő kiszáll és nézi; ha nincs mit üríteni, visszaszáll
  {const on=b&&F.arr>=1&&(F.has()||F.L.ph>0),p=op;op=b?cl(op+(on?dt:-dt)/V.OPS_T,0,1):0;if(op>0)for(let i=0;i<4;i+=2){const a=V.OPS_X+op*V.OPS[i];if(op<1)Y.walk(a,V.OPS[i+1],op>=p?1:-1,K.T*8+i*1.5,1);else Y.stand(a,V.OPS[i+1],1.7,K.T*2+i,1)}}
  K.parts(dt,0);Y.yard(dt);K.parts(dt,1);D2.hits();x.setTransform(d,0,0,d,0,0);D2.gauges(dt);D2.money();
  if(W.D2SND){const p=F.L.ph;D2SND.run(dt,(p>0&&p<4&&(F.hold||F.run)||p===4)?F.L.v:0,p===4,F.q,pr/(DL.P_MAX/BAR))}},
 // ---- koppintható helyek (DX.hits, js/depotscene.js) ----
 hits(){const H=W.DX&&DX.hits;if(!H)return;if(H.length!==4||H[0]!==HIT[0]){H.length=0;for(let i=0;i<4;i++)H.push(HIT[i])}
  const t=W.DLF.off(),on=Number.isFinite(t);put(HIT[0],V.SILO_X-2.2,-6.9,4.4,14);put(HIT[1],6,-7,8,7.6);put(HIT[2],on?V.SILO_X-19+t:-999,8.2,20.5,3);put(HIT[3],on?V.SILO_X+2.4+t:-999,7.4,9,3.9)},
 // ---- műszerek: az előre sütött számlapra csak a mutató és a szám kerül ----
 faces(c){const r=25,s=66;c=c||K.mk(1,1);const q=d*gk;c.width=s*2*q;c.height=s*q;const x=c.getContext('2d');x.setTransform(q,0,0,q,0,0);for(let i=0;i<2;i++){const cx=33+i*s,cy=33,g=x.createRadialGradient(cx-r*.4,cy-r*.5,1,cx,cy,r+6);g.addColorStop(0,'#f0b878');g.addColorStop(1,'#5a2c12');const ci=(y,q,f)=>{x.fillStyle=f;x.beginPath();x.arc(cx,y,q,0,K.TAU);x.fill()};ci(cy+2,r+7,'rgba(0,0,0,.6)');ci(cy,r+5,g);ci(cy,r,'#f0e5c8');x.lineWidth=3;x.strokeStyle='#c0341c';x.beginPath();x.arc(cx,cy,r-3.5,-.35,.62);x.stroke();x.strokeStyle='#2a1c10';x.lineWidth=1;x.beginPath();for(let k=0;k<=10;k++){const a=2.5+k*.44;x.moveTo(cx+Math.cos(a)*(r-1),cy+Math.sin(a)*(r-1));x.lineTo(cx+Math.cos(a)*(r-6),cy+Math.sin(a)*(r-6))}x.stroke();
   x.fillStyle='#2a1c10';x.textAlign='center';const t=D2.tr(i?'Dőlés':'Nyomás');let f=9;do x.font='600 '+f+'px "IBM Plex Sans",system-ui,sans-serif';while(x.measureText(t).width>27&&--f>5);x.fillText(t,cx,cy+r*.62)}return c},
 gauges(dt){const F=W.DLF,s=F.L,m=F.kg,wk=s.ph>0||F.hold,on=s.ph>0&&s.sl>=1,k=s.ph===4?.45:F.hold||F.run?1:.93,A=W.DLFC,p=on?(s.ti>0?Math.max(A.press(m)*.6,A.tiltPress(m,s.ti)):A.press(m))*k/BAR:0;pr+=(p-pr)*Math.min(1,dt*6);
  // csak munka közben látszanak
  ga=cl(ga+(wk?dt:-dt)*C.FADE,0,1);if(ga<=0)return;const x=K.x;x.globalAlpha=ga;x.setTransform(d*gk,0,0,d*gk,3*d*gk,C.TOP*d*gk);x.drawImage(face,0,5,132,66);D2.needle(DIAL[0],pr/(DL.P_MAX/BAR),Math.round(pr),' bar');D2.needle(DIAL[1],s.ti/1.2,Math.round(s.ti*DEG),'°');x.globalAlpha=1;x.setTransform(d,0,0,d,0,0)},
 needle(q,v,i,u){const x=K.x,cy=38,r=25;if(q.i!==i){q.i=i;q.n=i+u}const a=2.5+cl(v,0,1)*4.4,c=Math.cos(a),e=Math.sin(a),cx=q.x;x.lineWidth=2;x.strokeStyle='#8a1c10';x.beginPath();x.moveTo(cx-c*5,cy-e*5);x.lineTo(cx+c*(r-6),cy+e*(r-6));x.stroke();x.fillStyle='#b5713a';x.beginPath();x.arc(cx,cy,3,0,K.TAU);x.fill();x.textAlign='center';x.fillStyle='#ffe6b0';x.font='600 12px "IBM Plex Sans",system-ui,sans-serif';x.lineWidth=3;x.strokeStyle='#1a0f07';x.strokeText(q.n,cx,cy+r+19);x.fillText(q.n,cx,cy+r+19)},
 money(){const F=W.DLF;if(!(F.paidT>0)){pay='';return}if(!pay)pay='+'+D2.tr(ft(F.paid));const x=K.x,y=h/gk*.42-(1.8-F.paidT)*36,a=w/gk/2;x.setTransform(d*gk,0,0,d*gk,0,0);x.globalAlpha=cl(F.paidT,0,1);x.fillStyle='#ffe08a';x.strokeStyle='#2a1608';x.lineWidth=5;x.font='700 24px "Zilla Slab",serif';x.textAlign='center';x.strokeText(pay,a,y);x.fillText(pay,a,y);x.globalAlpha=1},
 // ---- a kép elhúzása ujjal, egérrel (oldalra); húzás után a koppintás nem nyit ablakot ----
 grab(x){gx=x;gc=D2.cam;moved=false},
 drag(x){if(gx<0)return;const q=x-gx;if(!moved&&Math.abs(q)<C.DRAG_PX)return;moved=true;D2.cam=cl(gc-q/D2.s,0,D2.pan)},
 drop(){if(gx<0)return;gx=-1;if(!moved)hold=0},
 dragged(){return moved},
 // nyugodt pillanatban, a bázison (js/depotrig.js tick, HAZA): a képek betöltése és a gép képe előre, hogy a fül akadás nélkül nyíljon
 warm(){try{if(!base())return;if(K.load()&&K.ready)W.D2G.sync(true)}catch(e){D2.err=e.message||String(e)}},
 // a fül elhagyása után a nagy rétegek felszabadulnak
 tick(){const n=Date.now();if(n-lt<1000&&n>=lt)return;lt=n;if(L0&&n-seen>D.IMG.FREE_MS)D2.free()}
};
W.D2S=D2;
if(W.on)on('frame',()=>D2.tick());
if(typeof document!=='undefined'&&document.addEventListener){const on2=(n,f,c)=>document.addEventListener(n,f,c||false),me=e=>e.target&&e.target.id==='dp2',z=e=>{const r=e.target.getBoundingClientRect();return e.clientX*((e.target.clientWidth||r.width)/(r.width||1))};
 on2('pointerdown',e=>{if(me(e)&&!(e.button>0)&&e.isPrimary!==false){D2.grab(z(e));try{e.target.setPointerCapture(e.pointerId)}catch(_){}}});on2('pointermove',e=>{if(me(e))D2.drag(z(e))});for(const n of['pointerup','pointercancel'])on2(n,()=>D2.drop());
 on2('click',e=>{if(me(e)&&D2.dragged()){moved=false;e.stopPropagation()}},true)}
})(typeof window!=='undefined'?window:globalThis);
