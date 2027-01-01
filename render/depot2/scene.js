/* render/depot2/scene.js – Depó 2.0: a jelenet összerakása (D2S): kamera, sütött rétegek, rajzolási sorrend, műszerek, kifizetés felirata, koppintható helyek.
   A #dp2 vászonra rajzol, csak nyitott Depó fülnél (DEP.sync hívja). Képkockánként nincs foglalás; a rétegek csak méret-, minőség- vagy napszakváltáskor sülnek. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('depot2');
const D=W.DEPOT2,K=W.D2K,A3=W.SWPC,R3=W.DEPOT3;if(!D||!K||!A3||!R3||!W.D2F||!W.D2Y||!W.D2G||!W.D2L||!W.D2T||!W.DLV||!W.D2C||!W.D2N||!W.D2O||!W.D2Q||!W.D2M)return;
const C=D.CAM,V=D.SCENE,DL=D.LIFT,{cl,sm}=K,BAR=1e5,DEG=180/Math.PI,OUT=8/* a sütött réteg túlnyúlása, képpont */;
const DIAL=[{x:33,n:'',i:-1},{x:99,n:'',i:-1}],HIT=['s','b','v','m'].map(k=>({x:0,y:0,w:0,h:0,k,z:2}));
const phase=()=>{const s=W.DLF.L;return s.ph>0?1:s.rp>0&&s.rp<A3.RET?3:0};// a kamera szakasza: 1 csere, 3 buktatás
let gk=1/* a feliratok, műszerek nagyítása: a kijelzővel együtt nő */,w=0,h=0,d=0,day=-1,L0=null,L1=null,H0=null,H1=null,hv=[0,0,0]/* az éles nagyított rétegek helye: x, y, nagyítás (0: nincs) */,face=null,op=0,ga=0/* a műszerek láthatósága */,hold=0/* ujjal elhúzva: ennyi mp-ig nem követ */,gx=-1,gc=0,moved=false,old=false/* a sütött rétegek elavultak: új fokozat */,pr=0,lt=0,pay='',seen=0,dn=0,dt0=-1e9;
const TG={x:0,y:0,w:1,z:1},AU={z:1,x:0,y:0,vz:0,vx:0,vy:0};let st=0/* mióta ér a kő a silóig (s) */,lg=0/* a munka végén ennyi mp-ig marad még ott a kamera */,barH=0/* a kezelőgombok sávja a kép alján, képpont */;
let part=0/* v8.47: a két nagy réteg és a számlapok külön képkockában sülnek; v8.65: −1, −2…: a hátsó réteg következő részlete */,up=-1/* ehhez a kicsomagolt képsorhoz (K.ln) készült már teljes hátsó réteg: a képei a videokártyán vannak */;const PREP_MS=6;let wl=false/* ezen a bázison-léten már elő voltak készítve a képek */;
const put=(q,a,b,c,e)=>{const s=D2.s*D2.v.z;q.x=(a-D2.v.x)*s;q.y=(b-D2.v.y)*s;q.w=c*s;q.h=e*s};
const D2={s:1,night:false,
 // nagyítás és a látható rész bal felső sarka (m); v.z = 1: az alapnézet, amely a kamerát követi. b: az alapnézet határai (DZMC, render/depot2/zoom.js D2Z)
 v:{z:1,x:0,y:0},b:{l:0,t:0,w:1,h:1,r:1},
 // a kép léptéke (képpont/m), bal széle, alja és a kamera útja w x h képpontos vászonnál; o: újrahasznosított eredmény
 fit(w,h,o,bar){w=Math.max(1,+w||1);h=Math.max(1,+h||1);const s=Math.max(Math.min(w/C.W,h/C.H),w/C.W_MAX),vw=w/s,vh=h/s,all=C.RIGHT-C.X;o.s=s;o.cx=vw>=all?(C.X+C.RIGHT-vw)/2:C.X;o.cy=vh-Math.max(C.BOT-Math.max(0,C.H-vh)*C.LOW,C.FREE+(bar>0&&bar<h/3?bar:0)/s);o.pan=Math.max(0,C.RIGHT-(o.cx+vw));o.load=cl(C.LOAD-vw/2-o.cx,0,o.pan);o.tilt=cl(C.TILT-vw-o.cx,0,o.pan);o.gk=cl(Math.min(w/C.REF[0],h/C.REF[1]),C.GK[0],C.GK[1]);return o},
 // hová nézzen a kamera: cserekor a gépre, buktatáskor a garatra, vagontöltéskor a silóra, induló és érkező vonatnál a mozdonyra
 aim(){const F=W.DLF,p=phase();if(p)return p>1?D2.tilt:0;if(DEP.trainAway())return Number.isFinite(F.off())?D2.pan:0;return F.full?D2.pan:F.load||F.act().k==='load'?D2.load:0},
 /* v8.20: a kamera magától: munka közben közelít és végigköveti az anyagot (csere, buktatás, szalag, siló, vagon), utána visszaáll az alapnézetbe. A játékos keze az első (D2Z, elhúzás);
    „kevesebb mozgás” mellett csak a régi, oldalirányú követés jár. auto: éppen a magától mozgó kamera viszi a képet */
 auto:false,
 follow(dt){const v=D2.v,b=D2.b,F=W.DLF,T=C.SHOT;st=F.b0<1&&F.b1>=1?st+dt:0;const to=D2.aim();let sh=!K.calm&&!!W.DZMC&&DZMC.shot(TG,T,phase(),F.b0,F.b1,F.load,st);if(W.D2L.buying()&&!K.calm&&phase()!==1){const q=T.BUY[W.D2L.what()];TG.x=q[0];TG.y=q[1];TG.w=q[2];sh=true}if(sh)lg=T.STAY;else if(D2.auto&&lg>0&&!K.calm){lg-=dt;sh=true}
  if(!sh&&v.z<=1){D2.auto=false;D2.cam+=(to-D2.cam)*Math.min(1,dt*C.EASE);if(Math.abs(to-D2.cam)<.01)D2.cam=to;return}
  if(sh&&lg<T.STAY);/* a munka végén még ott marad */else if(sh){TG.z=cl(b.w/TG.w,1,b.w>=C.RIGHT-C.X?T.Z_ALL:T.Z);TG.y+=(barH-C.TOP)/2/D2.s/TG.z}else{TG.z=1;TG.x=D2.cx+to+b.w/2;TG.y=b.t+b.h/2}DZMC.hold(TG,b);
  if(!D2.auto){D2.auto=true;const z=Math.max(1,v.z);if(v.z<=1){v.x=D2.cx+D2.cam;v.y=b.t}AU.z=z;AU.x=v.x+b.w/z/2;AU.y=v.y+b.h/z/2;AU.vz=AU.vx=AU.vy=0}
  DZMC.follow(AU,TG,T.T,dt);v.z=Math.max(1,AU.z);v.x=AU.x-b.w/v.z/2;v.y=AU.y-b.h/v.z/2;DZMC.clamp(v,b);D2.cam=cl(v.x-D2.cx,0,D2.pan);
  if(!sh&&AU.z<1.004&&Math.abs(AU.x-TG.x)<.05&&Math.abs(AU.y-TG.y)<.05){v.z=1;D2.auto=false}},
 load:0,tilt:0,cx:0,cy:0,pan:0,cam:0,n:0,err:'',fail:0,ms:0,
 tr(t){return W.I18N&&I18N.tr?I18N.tr(t):t},
 // a kezelőgombok magassága a kép aljától (képpont)
 bar(cv){try{const g=document.getElementById('d2go'),r=g&&g.getBoundingClientRect(),c=cv.getBoundingClientRect();return r&&r.height>0?Math.max(0,c.bottom-r.top):0}catch(e){return 0}},
 size(cv){const nw=cv.clientWidth|0,nh=cv.clientHeight|0;if(nw<40||nh<40)return false;let nd=W.Gov&&Gov.dpr?Gov.dpr(W.devicePixelRatio||1):Math.min(W.devicePixelRatio||1,1.5);nd=Math.min(C.DPR,nd);
  const q=D2.dusk(),bw=Math.round(nw*nd),bh=Math.round(nh*nd);if(cv.width!==bw||cv.height!==bh){cv.width=bw;cv.height=bh}
  if(nw===w&&nh===h&&nd===d&&q===day&&L0&&!old&&!part)return true;
  if(part<0&&nw===w&&nh===h&&nd===d&&!old){D2.back(-part);return false}
  if(part===1&&nw===w&&nh===h&&nd===d&&!old){L1=D2.layer(()=>{W.D2Y.front();W.D2Y.night(day,.45,0)},L1);part=2;return false}if(part===2&&nw===w&&nh===h&&nd===d&&!old){face=D2.faces(face);part=0;D2.n++;return true}old=false;w=nw;h=nh;d=nd;day=q;
  barH=D2.bar(cv);D2.fit(w,h,D2,barH);gk=D2.gk;D2.cam=Math.min(D2.cam,D2.pan);D2.night=day>1;{const b=D2.b;b.l=D2.cx;b.t=-D2.cy;b.w=w/D2.s;b.h=h/D2.s;b.r=D2.cx+D2.pan+b.w;if(W.DZMC&&D2.v.z>1)DZMC.clamp(D2.v,b)}hv[2]=0;
  D2.back(up===K.ln?-1:0);return false},
 // a hátsó réteg: i<0 egyben (a képei már fent vannak), különben az i. részlet – képkockánként egy, mert az első feltöltésük egyben 80 ms volt a telefonon
 back(i){const Y=W.D2Y,n=Y.BACK_N-1;L0=D2.layer(()=>{if(i<0)Y.back(day);else Y.back(day,i);if(i<0||i>=n)Y.night(day,.62,1)},L0,i>0);if(i>=0&&i<n)part=-(i+1);else{part=1;up=K.ln}},
 // a napszak fokozata; csak percenként egyszer számolva
 dusk(){const n=Date.now();if(n-dt0>6e4||n<dt0){dt0=n;const t=new Date();dn=Math.round(W.D2Y.day(t.getHours()+t.getMinutes()/60)*8)/8}return dn},
 // a vászonnál szélesebb réteg: a kamera a mozdony felé is elmozdulhat
 layer(f,c,on/* folytatás: a vászon tartalma marad */){K.L=-99;K.R=199;c=c||K.mk(1,1);if(!on){c.width=Math.ceil((w+D2.pan*D2.s)*d)+OUT;c.height=Math.round(h*d)}const x=c.getContext('2d'),o=K.x,k=D2.s*d;K.x=x;try{x.imageSmoothingQuality='high';x.setTransform(k,0,0,k,-D2.cx*k,D2.cy*k);f()}finally{K.x=o}return c},
 world(){const v=D2.v,k=D2.s*d*v.z;K.x.setTransform(k,0,0,k,-v.x*k,-v.y*k)},
 blit(c){const x=K.x,v=D2.v,k=D2.s*d;x.setTransform(1,0,0,1,0,0);if(v.z<=1){x.drawImage(c,-Math.round(D2.cam*k),0);return}
  const q=c===L0?H0:H1;if(!(hv[2]===v.z&&hv[0]===v.x&&hv[1]===v.y))x.drawImage(c,-(v.x-D2.cx)*k*v.z,-(v.y+D2.cy)*k*v.z,c.width*v.z,c.height*v.z);if(hv[2]===v.z&&q)x.drawImage(q,Math.round((hv[0]-v.x)*k*v.z),Math.round((hv[1]-v.y)*k*v.z))},
 // nagyítva, megállás után: a látható rész a kijelző teljes élességével újrasül
 sharp(){const v=D2.v;if(v.z<=1||hv[2]===v.z&&hv[0]===v.x&&hv[1]===v.y)return false;const f=(p,c)=>{c=c||K.mk(1,1);c.width=Math.round(w*d);c.height=Math.round(h*d);const x=c.getContext('2d'),o=K.x;K.x=x;try{x.imageSmoothingQuality='high';D2.world();p()}finally{K.x=o}return c};K.L=-99;K.R=199;H0=f(()=>{W.D2Y.back(day);W.D2Y.night(day,.62,1)},H0);H1=f(()=>{W.D2Y.front();W.D2Y.night(day,.45,0)},H1);hv[0]=v.x;hv[1]=v.y;hv[2]=v.z;return true},
 free(){for(const c of[L0,L1,H0,H1])if(c)c.width=c.height=1;L0=L1=H0=H1=null;hv[2]=0;w=0;part=0},
 // ---- rajz ----
 paint(dt){const cv=typeof $==='function'?$('#dp2'):null;if(!cv||!cv.getContext)return;seen=Date.now();if(!K.load()&&K.left===0&&K.prep(PREP_MS))K.ready=true;if(!K.ready)return;K.lend();if(!K.hot())return;
  try{K.x=cv.getContext('2d');if(!K.x)return;K.calm=!!(W.NAT&&NAT.reduced&&NAT.reduced());dt=cl(+dt||0,0,.05);if(W.D2L.tiers(dt))old=true;if(!D2.size(cv))return;K.T+=dt;W.DLV.step(dt);D2.frame(dt);D2.fail=0}catch(e){D2.err=e.message||String(e);if(++D2.fail===1&&W.DBG)DBG.err='depot2: '+D2.err}},
 frame(dt){const x=K.x,F=W.DLF,b=base(),Y=W.D2Y,L=W.D2L;
  // kamera: a munkát követi; ujjal elhúzva egy ideig ott marad
  {const z=W.D2Z;if(z)z.step(dt);if(gx>=0||z&&z.touch()){hold=C.HOLD_S;D2.auto=false}else if(z&&(z.man||z.going()))D2.auto=false;else if(hold>0){hold-=dt;D2.auto=false}else D2.follow(dt)}
  {const v=D2.v;if(v.z<=1){v.z=1;v.x=D2.cx+D2.cam;v.y=-D2.cy}K.L=v.x;K.R=v.x+D2.b.w/v.z}
  x.globalAlpha=1;x.globalCompositeOperation='source-over';D2.blit(L0);D2.world();if(Math.random()<dt*3)K.emit(24.6,-7.7,.18,-.95,3.6,.7,0);
  W.D2F.draw(dt);W.D2T.draw(dt);W.D2Q.draw();L.grain(dt);D2.blit(L1);D2.world();L.belt();W.D2M.birds();
  const go=b&&F.seen?1-sm(F.arr):1,dx=V.ARR[0]*go,br=b&&F.seen?W.D2G.draw(dt,dx,L.door(dt)):0;W.D2C.draw(dt);W.D2N.hoist(dt);L.box(br);L.hopBack();L.ring();L.hopFront(dt);
  // a két kezelő kiszáll és nézi; ha nincs mit üríteni, visszaszáll
  {const on=b&&F.arr>=1&&(F.has()||F.L.ph>0),p=op;op=b?cl(op+(on?dt:-dt)/V.OPS_T,0,1):0;if(op>0)for(let i=0;i<4;i+=2){const a=V.OPS_X+op*V.OPS[i];if(op<1)W.D2P.walk(a,V.OPS[i+1],op>=p?1:-1,1,a*4.5+i);else W.D2P.idle(a,V.OPS[i+1],1,1)}}
  K.parts(dt,0);Y.yard(dt);K.parts(dt,1);D2.hits();if(W.PHO){PHO.edge(x,x.canvas.width,x.canvas.height);PHO.grain(x,x.canvas.width,x.canvas.height,d,K.T*1000,'depot')}x.setTransform(d,0,0,d,0,0);D2.gauges(dt);D2.money();D2.good();
  if(W.D2SND){const s=F.L,p=s.ph,r=s.rp,k=p>0?s.v:r===A3.TURN||r===A3.RET?.8*s.w/R3.RING.W:r===A3.UP||r===A3.DOWN?.45:0;D2SND.run(dt,k,p===0,F.q,p>0?pr/(DL.P_MAX/BAR):.35)}},
 // ---- koppintható helyek (DX.hits, js/depotscene.js) ----
 hits(){const H=W.DX&&DX.hits;if(!H)return;if(H.length!==4||H[0]!==HIT[0]){H.length=0;for(let i=0;i<4;i++)H.push(HIT[i])}
  const t=W.DLF.off(),on=Number.isFinite(t);put(HIT[0],V.SILO_X-2.2,-6.9,4.4,14);put(HIT[1],6,-7,8,7.6);put(HIT[2],on?V.SILO_X-19+t:-999,8.2,20.5,3);put(HIT[3],on?V.SILO_X+2.4+t:-999,7.4,9,3.9)},
 // ---- műszerek: az előre sütött számlapra csak a mutató és a szám kerül ----
 faces(c){const r=25,s=66;c=c||K.mk(1,1);const q=d*gk;c.width=s*2*q;c.height=s*q;const x=c.getContext('2d');x.setTransform(q,0,0,q,0,0);for(let i=0;i<2;i++){const cx=33+i*s,cy=33,g=x.createRadialGradient(cx-r*.4,cy-r*.5,1,cx,cy,r+6);g.addColorStop(0,'#f0b878');g.addColorStop(1,'#5a2c12');const ci=(y,q,f)=>{x.fillStyle=f;x.beginPath();x.arc(cx,y,q,0,K.TAU);x.fill()};ci(cy+2,r+7,'rgba(0,0,0,.6)');ci(cy,r+5,g);ci(cy,r,'#f0e5c8');x.lineWidth=3;x.strokeStyle='#c0341c';x.beginPath();x.arc(cx,cy,r-3.5,-.35,.62);x.stroke();x.strokeStyle='#2a1c10';x.lineWidth=1;x.beginPath();for(let k=0;k<=10;k++){const a=2.5+k*.44;x.moveTo(cx+Math.cos(a)*(r-1),cy+Math.sin(a)*(r-1));x.lineTo(cx+Math.cos(a)*(r-6),cy+Math.sin(a)*(r-6))}x.stroke();
   x.fillStyle='#2a1c10';x.textAlign='center';const t=D2.tr(i?'Dőlés':'Nyomás');let f=9;do x.font='600 '+f+'px "IBM Plex Sans",system-ui,sans-serif';while(x.measureText(t).width>27&&--f>5);x.fillText(t,cx,cy+r*.62)}return c},
 gauges(dt){const s=W.DLF.L,on=s.ph>0,wk=on||s.rp>0&&s.rp<=A3.RET,p=on&&s.sl>0?W.DLFC.press(s.m)*(.3+.7*s.v)/BAR:0;pr+=(p-pr)*Math.min(1,dt*6);
  // csak munka közben látszanak
  ga=cl(ga+(wk?dt:-dt)*C.FADE,0,1);if(ga<=0)return;const x=K.x;x.globalAlpha=ga;x.setTransform(d*gk,0,0,d*gk,3*d*gk,C.TOP*d*gk);x.drawImage(face,0,5,132,66);D2.needle(DIAL[0],pr/(DL.P_MAX/BAR),Math.round(pr),' bar');D2.needle(DIAL[1],s.a/3.1,Math.round(s.a*DEG),'°');x.globalAlpha=1;x.setTransform(d,0,0,d,0,0)},
 needle(q,v,i,u){const x=K.x,cy=38,r=25;if(q.i!==i){q.i=i;q.n=i+u}const a=2.5+cl(v,0,1)*4.4,c=Math.cos(a),e=Math.sin(a),cx=q.x;x.lineWidth=2;x.strokeStyle='#8a1c10';x.beginPath();x.moveTo(cx-c*5,cy-e*5);x.lineTo(cx+c*(r-6),cy+e*(r-6));x.stroke();x.fillStyle='#b5713a';x.beginPath();x.arc(cx,cy,3,0,K.TAU);x.fill();x.textAlign='center';x.fillStyle='#ffe6b0';x.font='600 12px "IBM Plex Sans",system-ui,sans-serif';x.lineWidth=3;x.strokeStyle='#1a0f07';x.strokeText(q.n,cx,cy+r+19);x.fillText(q.n,cx,cy+r+19)},
 // a játékos által pontosan megtöltött kocsi
 good(){const F=W.DLF;if(!(F.okT>0)||F.paidT>0)return;const x=K.x,y=h/gk*.42-(1.1-F.okT)*26,a=w/gk/2,t=D2.tr(F.ok>1?'Szép munka!':'Pontos!');x.setTransform(d*gk,0,0,d*gk,0,0);x.globalAlpha=cl(F.okT*2,0,1);x.fillStyle='#d8ffc0';x.strokeStyle='#14240c';x.lineWidth=5;x.font='700 24px "Zilla Slab",serif';x.textAlign='center';x.strokeText(t,a,y);x.fillText(t,a,y);x.globalAlpha=1},
 money(){const F=W.DLF;if(!(F.paidT>0)){pay='';return}if(!pay)pay='+'+D2.tr(ft(F.paid));const x=K.x,y=h/gk*.42-(1.8-F.paidT)*36,a=w/gk/2;x.setTransform(d*gk,0,0,d*gk,0,0);x.globalAlpha=cl(F.paidT,0,1);x.fillStyle='#ffe08a';x.strokeStyle='#2a1608';x.lineWidth=5;x.font='700 24px "Zilla Slab",serif';x.textAlign='center';x.strokeText(pay,a,y);x.fillText(pay,a,y);x.globalAlpha=1},
 // ---- az alapnézet elhúzása ujjal, egérrel (oldalra); húzás után a koppintás nem nyit ablakot. Nagyítás, nagyított kép: render/depot2/zoom.js ----
 grab(x){gx=x;gc=D2.cam;moved=false},
 drag(x){if(gx<0||D2.v.z>1)return;const q=x-gx;if(!moved&&Math.abs(q)<C.DRAG_PX)return;moved=true;D2.cam=cl(gc-q/D2.s,0,D2.pan)},
 drop(){if(gx<0)return;gx=-1;if(!moved)hold=0},
 dragged(){return moved},
 untap(){moved=false},
 // a nagyításból visszatérve a kamera onnan folytatja
 settle(x,keep){D2.cam=cl(x-D2.cx,0,D2.pan);hold=keep?C.HOLD_S:0},
 // nyugodt pillanatban, a bázison (js/depotrig.js tick, HAZA): a képek betöltése és a gép képe előre, hogy a fül akadás nélkül nyíljon
 warm(){try{if(!base())return;W.D2L.pre();if(K.load()&&K.ready){if(!wl){wl=true;K.lend()}W.D2G.warm()}}catch(e){D2.err=e.message||String(e)}},
 // a fül elhagyása után a nagy rétegek felszabadulnak
 tick(){const n=Date.now();if(n-lt<1000&&n>=lt)return;lt=n;if(L0&&n-seen>D.IMG.FREE_MS)D2.free();if(wl&&!base())wl=false;if(K.on1&&n-Math.max(seen,K.lt)>D.IMG.FREE_MS)K.back()}
};
W.D2S=D2;
if(W.on)on('frame',()=>D2.tick());
})(typeof window!=='undefined'?window:globalThis);
