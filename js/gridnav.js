/* Drill Up – v7.12: rácsos irányítás (a core/terrain/grid.js rácshálójára és ívtervezőjére épül).
   • Koppintásos célpont-kijelölés (föld alatt): a játékos egy környező blokkra bök; a cél a legközelebbi csomópontra kerül,
     a gép és a cél között halvány vonalsugár és az előre megrajzolt ív (szűk ív / fél-U) látszik, és a gép automatikusan odamegy:
     egyenes – (megállás) – ív – egyenes. Az ívet a js/arc.js rács-ága fúrja (GRN.R kényszeríti a sugarat).
   • Hagyományos nyilak: bármelyik kézi irányparancs (go() nem a GRN-től) azonnal átveszi a vezetést – a célzás leáll (GRN.cancel).
   • Irányjelző nyíl: mozgás közben halvány nyíl mutat a következő célblokk felé (ív közben az ív érintője szerint).
   • Felszíni helybenfordulás (skid-steer): irányváltáskor a test PIVOT_S alatt, simán gyorsulva–lassulva fordul meg (GRN.yaw),
     a két lánctalp szemei ellentétesen futnak (GRN.tp – js/turn3d.js), a talpak alól por és kő verődik fel (GRN.dust).
   • Látható rácsháló (Beállítások, alapból ki): halvány cellavonalak a gép körül.
   • Átállás (v7.40): a menetiránnyal párhuzamos, meglévő járatra koppintva a gép S-kanyarral átfúr oda, és a koppintott pontnál megáll.
   Képkockánként nincs foglalás: a terv, az útvonal-puffer (Float32Array) és a nézet-számok újrahasznosítottak; a rajz egy-egy útvonal.
   Kapcsoló: S.set.grid (alapból BE; 0 = ki – a régi irányítás). */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('gridnav');
const L=(hu,en)=>{try{return W.I18N&&I18N.lang!=='hu'?en:hu}catch(e){return hu}};
const GD=()=>W.GRIDDATA;
const DASH=[6,5],NODASH=[];let RGB='';const rgb=()=>RGB||(RGB='rgb('+GD().COL+')');
const ST_NONE=0,ST_S1=1,ST_TURN=2,ST_S2=3;
const GRN={own:0,act:0,stage:0,rem:0,issued:0,R:0,idleT:0,
 P:{type:0,d1:'',d2:'',s1:0,R:0,s2:0,stop:0,ex:0,ed:0,x0:0,y0:0,th:0,mid:0},
 B:new Float32Array(((W.GRIDDATA&&W.GRIDDATA.PATH_MAX)||72)*2),nB:0,
 v:new Float64Array(6),// cx, cy, rx, ry, K, zo – az utolsó képkocka nézete (koppintás -> világ)
 piv:0,pu:0,pf:0,pt:0,tp:0,
 on(){try{return !!W.GRID&&!!GD()&&S.set.grid!==0}catch(e){return false}},
 gv(){try{return S.set.gridv===1}catch(e){return false}},
 // a js/arc.js rács-ága kérdezi: a következő ív kényszerített sugara (0: a helyzet szerinti)
 takeR(){const r=GRN.R;GRN.R=0;return r},
 cancel(){GRN.act=0;GRN.stage=ST_NONE;GRN.nB=0;GRN.R=0;GRN.issued=0;GRN.ln=0;GRN.thru=0},
 // v7.95: az előre tervezett sávváltás (js/steer.js) az S után nem áll meg, hanem az eredeti irányban továbbmegy
 thru:0,
 // saját irányparancs (a go() ilyenkor nem bontja a célzást)
 cmd(s){GRN.own=1;try{if(typeof go==='function')go(s)}catch(e){if(W.DBG)DBG.err='gridnav: '+(e.message||e)}GRN.own=0},
 mv(){try{return typeof S.st==='string'&&S.st.length===1&&'LRUD'.indexOf(S.st)>=0}catch(e){return false}},
 cur(){return GRN.mv()?S.st:(typeof S.ahd==='string'&&S.ahd.length===1&&'LRUD'.indexOf(S.ahd)>=0?S.ahd:'')},
 /* v7.40: átállás a párhuzamos járatba S-kanyarral. ln: átállás folyik (az aknában sem zuhan le, js/tunnels.js arcHeld), LN: a kijelölt járat
    (x0, d0, x1, d1) a rajzhoz, lr: a legutóbbi eredmény. Visszaad: 0 elindult, 1 a gép mögé koppintott vagy a járat túl rövid, 2 más üreg van az útban, -1 nem ilyen koppintás */
 ln:0,lr:-1,LN:new Float64Array(4),
 lane(mx,md){if(!W.NET||!W.ARC||!W.GRID||ARC.pl||!(S.depth>2.5))return -1;const cur=GRN.cur();if(!GRID.isDir(cur))return -1;
  const hz=GRID.VX[cur]!==0,own=hz?S.depth:S.x,C=GRID.C();let ax=NaN,bd=Infinity;/* a koppintott, a menetiránnyal párhuzamos járat tengelye (az ívek rövid lépcsői nem számítanak) */
  NET.each(mx,md,g=>{if((hz?g[1]!==g[3]:g[0]!==g[2])||Math.abs(hz?g[2]-g[0]:g[3]-g[1])<C||!NET.hit(g,mx,md,GD().LANE_PAD_M))return false;const a=hz?g[1]:g[0],q=Math.abs((hz?md:mx)-a);if(q<bd){bd=q;ax=a}return false});
  if(!(Math.abs(ax-own)>=2*NET.hw-GRID.eps())||(hz&&ax<=2.5))return -1;
  const x=hz?mx:ax,d=hz?ax:md,vx=hz?1:0,vy=hz?0:1,t=hz?mx:md,lo=t-NET.reach(x,d,-vx,-vy),hi=t+NET.reach(x,d,vx,vy),P=GRN.P;
  if(GRID.lane(P,S.x,S.depth,cur,ax,lo,hi,t))return 1;if(!ARC.lane(P)){P.type=GRID.T_NONE;return 2}
  const n=GRN.LN;n[0]=hz?lo:ax;n[1]=hz?ax:lo;n[2]=hz?hi:ax;n[3]=hz?ax:hi;return GRN.begin(cur)},
 // az S-terv (GRN.P, ARC.pl) elindítása a menetirányban
 begin(cur){GRN.nB=GRID.path(GRN.B,GRN.P);GRN.act=1;GRN.ln=1;GRN.stage=ST_TURN;GRN.issued=1;GRN.rem=0;GRN.idleT=0;if(cur==='U'){if(!GRN.mv())S.st=ARC.pl.legs[0][0]}/* felfelé a go() a csörlőt hívná */else GRN.cmd(cur);if(S.st==='idle'){ARC.pl=null;GRN.cancel()}return 0},
 // célpont: világ-koordináta (m); a terv a mostani irányból és mozgásból készül
 target(mx,md){if(!GRN.on()||!W.GRID)return false;if(W.ARC&&ARC.pl)return false;
  GRN.lr=GRN.lane(mx,md);if(GRN.lr>=0)return GRN.lr===0;/* v7.40: párhuzamos járatra koppintva átállás */
  const mv=GRN.mv(),cur=GRN.cur();
  const P=GRID.plan(GRN.P,S.x,S.depth,cur,mv,mx,md);if(P.type===GRID.T_NONE)return false;
  GRN.nB=GRID.path(GRN.B,P);GRN.act=1;GRN.stage=ST_S1;GRN.rem=P.s1;GRN.issued=0;GRN.idleT=0;
  if(P.type===GRID.T_BACK&&mv)GRN.cmd('idle');return true},
 // a lépéshossz korlátja egyenes szakaszon (a js/arc.js cap()-je hívja, ha nincs ív): a gép pontosan a fordulópontban áll meg
 /* az ív vége a szimuláción belül: a második egyenes számolása azonnal indul (különben a képkocka-eseményig túlfutna) */
 sync(){if(GRN.act&&GRN.stage===ST_TURN&&GRN.issued&&!(W.ARC&&ARC.pl)){if(GRN.thru){GRN.cancel();return}GRN.stage=ST_S2;GRN.rem=GRN.P.s2}},
 d2(){return GRN.ln?GRN.P.d1:GRN.P.d2},// a második egyenes iránya: átállás után az eredeti menetirány

 cap(d){GRN.sync();if(!GRN.act||(GRN.stage!==ST_S1&&GRN.stage!==ST_S2))return d;const P=GRN.P,dir=GRN.stage===ST_S1?P.d1:GRN.d2();if(S.st!==dir)return d;return Math.min(d,Math.max(0,GRN.rem))},
 after(d){GRN.sync();if(!GRN.act||!(d>0)||(GRN.stage!==ST_S1&&GRN.stage!==ST_S2))return;const P=GRN.P,dir=GRN.stage===ST_S1?P.d1:GRN.d2();if(S.st===dir)GRN.rem-=d},
 // állapotgép – a képkocka-eseményből (a szimuláción kívül, mert irányparancsot ad)
 frame(dt){if(!GRN.act)return;if(!GRN.on()||(W.NET&&NET.falling)||!(S.depth>0)){GRN.cancel();return}
  const P=GRN.P,e=GRID.eps(),T=GRID;
  if(GRN.stage===ST_S1){
   if(GRN.rem<=e){if(P.type===T.T_STRAIGHT||P.type===T.T_BACK){GRN.done();return}GRN.stage=ST_TURN;GRN.issued=0}
   else if(S.st!==P.d1&&!(W.ARC&&ARC.pl)){if(S.st!=='idle'&&P.type===T.T_BACK){GRN.cmd('idle');return}GRN.cmd(P.d1);if(S.st!==P.d1)GRN.stuck(dt)}}
  if(GRN.stage===ST_TURN){
   if(!GRN.issued){if(P.stop&&S.st!=='idle'){GRN.cmd('idle');return}GRN.R=P.R;GRN.cmd(P.d2);GRN.issued=1;if(!(W.ARC&&ARC.pl)&&S.st!==P.d2){GRN.R=0;GRN.cancel()}return}
   if(!(W.ARC&&ARC.pl)){if(GRN.thru){GRN.cancel();return}GRN.stage=ST_S2;GRN.rem=P.s2}else if(S.st==='idle')GRN.stuck(dt)}/* az ív közben más állította meg (tele raktér, üzemanyag): 2 mp után a célzás leáll */
  if(GRN.stage===ST_S2){if(GRN.rem<=e){GRN.done();return}const d2=GRN.d2();if(S.st!==d2&&!(W.ARC&&ARC.pl)){if(!GRN.ln)GRN.cmd(d2);if(S.st!==d2)GRN.stuck(dt)}}},
 stuck(dt){GRN.idleT+=dt||0;if(GRN.idleT>2)GRN.cancel()},
 done(){GRN.cmd('idle');GRN.cancel();try{if(W.MX&&MX.mech)MX.mech(false)}catch(e){}},
 /* felszíni helybenfordulás: a kívánt tájolás (yawT) felé simított (smootherstep) elfordulás PIVOT_S alatt; visszaad: az új yaw */
 yaw(yaw,yawT,dt){const g=GD();if(!(dt>=0))dt=0;
  if(Math.abs(yawT-GRN.pt)>1e-6||!GRN.piv){if(Math.abs(yawT-yaw)<.02){GRN.piv=0;GRN.pt=yawT;return yawT}GRN.piv=1;GRN.pf=yaw;GRN.pt=yawT;GRN.pu=0;GRN.dc='';GRN.arm=GRN.lever(yaw,yawT)}
  GRN.pu=Math.min(1,GRN.pu+dt/Math.max(.05,g.PIVOT_S));const u=GRN.pu,s=u*u*u*(u*(u*6-15)+10),sp=30*u*u*(u-1)*(u-1);/* sebesség-profil: 0 -> 1,875 -> 0 */
  GRN.tp+=dt*g.TRK_V*sp*(GRN.pt>GRN.pf?1:-1);const y1=u>=1?GRN.pt:GRN.pf+(GRN.pt-GRN.pf)*s;GRN.dx+=GRN.arm*(Math.cos(y1)-Math.cos(yaw));if(u>=1)GRN.piv=0;return y1},
 // v7.32: a gép a saját közepe körül fordul – az S.x az orr helye, ezért fordulás közben dx-szel lép; hazaúton legfeljebb a hátralévő úttal
 wait(m){if((m!=='L'&&m!=='R')||(W.CIN&&CIN.on))return false;try{return (Math.cos(yaw)>=0?'R':'L')!==m||!!GRN.piv}catch(e){return false}},
 dx:0,arm:0,lever(y0,y1){const c=GD().CEN_M,n=Math.abs(Math.cos(y1)-Math.cos(y0));if(typeof S==='undefined'||!(n>1e-6))return 0;let a=c;const tp=S.tr&&S.tr.at(-1),dir=Math.cos(y1)>Math.cos(y0)?1:-1;
  if(S.st==='H'&&tp)a=Math.min(a,Math.max(0,+tp[1]||0)/n);const E=W.VOL&&VOL.EDGE;if(E)a=Math.min(a,Math.max(0,E-dir*S.x)/n);if(W.VOL&&VOL.room)a=Math.min(a,VOL.room(+S.x,dir)/n);return a},
 // por és kő a lánctalpak alól fordulás közben (a hívó: index.html, a meglévő fordulási por helyén); a két talp ellentétes irányba szór
 dc:'',
 dust(pr,lw,rx,ry,cx,cy,K,dt){if(!W.PP||!GRN.piv)return;if(!GRN.dc){try{GRN.dc=hexRgb(mix(layer(Math.max(ry,0))[4],'#d8c8b0',.5))}catch(e){GRN.dc='176,152,120'}}const col=GRN.dc;const g=GD(),hz=g.DUST_HZ;if(Math.random()>=dt*hz)return;
  const fr=Math.random()<.5,q=lw(fr?-4.2-Math.random()*1.6:-10.2-Math.random()*1.6,2.0),vx=(fr?1:-1)*(GRN.pt>GRN.pf?1:-1)*(1.2+Math.random()*1.6);
  PP.du(pr,rx+(q[0]-cx)/K,ry+(q[1]-cy)/K,vx,-.4-Math.random()*.9,1.2,2.2+Math.random()*2.6,col);
  if(Math.random()<.35)PP.du(pr,rx+(q[0]-cx)/K,ry+(q[1]-cy)/K,vx*1.6,-1.6-Math.random()*1.4,.55,.5+Math.random()*.6,'70,58,44')},
 // a rajz (index.html drawF, a fények után): irányjelző nyíl, a célzás vonalsugara és íve, a látható rácsháló
 draw(x,V){const v=GRN.v;v[0]=V.cx;v[1]=V.cy;v[2]=V.rx;v[3]=V.ry;v[4]=V.K;v[5]=V.zo;if(!GRN.on())return;
  const g=GD(),K=V.K,cx=V.cx,cy=V.cy,rx=V.rx,ry=V.ry,C=GRID.C(),ga=x.globalAlpha,lw0=x.lineWidth;
  if(!(K>0)||!Number.isFinite(K))return;
  // látható rácsháló (a gép körül)
  if(GRN.gv()&&S.depth>0){const n=g.GRIDV_CELLS,x0=GRID.snap(S.x)-n*C,d0=Math.max(0,GRID.snap(S.depth)-n*C),x1=x0+2*n*C,d1=d0+2*n*C;
   x.globalAlpha=.16;x.strokeStyle=rgb();x.lineWidth=1;x.beginPath();
   for(let k=0;k<=2*n;k++){const X=cx+(x0+k*C-C/2-rx)*K;x.moveTo(X,cy+(d0-C/2-ry)*K);x.lineTo(X,cy+(d1-C/2-ry)*K)}
   for(let k=0;k<=2*n;k++){const Y=cy+(d0+k*C-C/2-ry)*K;x.moveTo(cx+(x0-C/2-rx)*K,Y);x.lineTo(cx+(x1-C/2-rx)*K,Y)}x.stroke()}
  // irányjelző nyíl a következő célblokk felé
  const mv=GRN.mv(),P=W.ARC&&ARC.pl;if((mv||P)&&S.depth>0){let hx=0,hy=0;if(P&&ARC.hv){hx=ARC.hv[0];hy=ARC.hv[1]}else{hx=GRID.VX[S.st]||0;hy=GRID.VY[S.st]||0}
   const l=Math.hypot(hx,hy);if(l>1e-6){hx/=l;hy/=l;const ax=cx+(S.x+hx*C*1.3-rx)*K,ay=cy+(S.depth+hy*C*1.3-ry)*K,s=Math.max(6,C*.38*K),px=-hy,py=hx;
    x.globalAlpha=g.ARROW_A;x.strokeStyle=rgb();x.lineWidth=Math.max(2,K*.28);x.lineCap='round';x.lineJoin='round';x.beginPath();
    x.moveTo(ax-hx*s+px*s*.8,ay-hy*s+py*s*.8);x.lineTo(ax,ay);x.lineTo(ax-hx*s-px*s*.8,ay-hy*s-py*s*.8);x.stroke()}}
  if(W.STEER)STEER.draw(x,V);
  // célzás: vonalsugár a géptől a célig + az előre megrajzolt ív + a célblokk kerete
  if(GRN.act&&GRN.nB>1){const B=GRN.B,Pn=GRN.P,ex=cx+(Pn.ex-rx)*K,ey=cy+(Pn.ed-ry)*K;
   if(GRN.ln){const n=GRN.LN,h=W.NET.hw,m=g.TAP_MAX_CELLS*C,a0=Math.max(n[0]-h,S.x-m),b0=Math.max(n[1]-h,S.depth-m),a1=Math.min(n[2]+h,S.x+m),b1=Math.min(n[3]+h,S.depth+m);/* v7.40: a kijelölt járat halvány kiemelése */
    if(a1>a0&&b1>b0){x.globalAlpha=g.PREV_A*.28;x.fillStyle=rgb();x.fillRect(cx+(a0-rx)*K,cy+(b0-ry)*K,(a1-a0)*K,(b1-b0)*K)}}
   x.globalAlpha=g.PREV_A*.6;x.strokeStyle=rgb();x.lineWidth=Math.max(1,K*.12);x.setLineDash(DASH);x.beginPath();x.moveTo(cx+(S.x-rx)*K,cy+(S.depth-ry)*K);x.lineTo(ex,ey);x.stroke();x.setLineDash(NODASH);
   x.globalAlpha=g.PREV_A;x.lineWidth=Math.max(2,K*.3);x.beginPath();x.moveTo(cx+(B[0]-rx)*K,cy+(B[1]-ry)*K);for(let i=1;i<GRN.nB;i++)x.lineTo(cx+(B[i*2]-rx)*K,cy+(B[i*2+1]-ry)*K);x.stroke();
   const hs=C*.5*K;x.lineWidth=Math.max(1.5,K*.18);x.strokeRect(ex-hs,ey-hs,hs*2,hs*2)}
  x.globalAlpha=ga;x.lineWidth=lw0},
 // koppintás (CSS px a vászon bal felső sarkától) -> világ (m); 0 = siker
 tap(px,py){if(!GRN.on())return 1;try{if(!(S.depth>2.5)||(W.NET&&NET.falling)||(W.CIN&&CIN.on)||(W.WIN&&WIN.on())||(W.SFP&&SFP.on()))return 2}catch(e){return 2}
  const v=GRN.v,zo=v[5]>0?v[5]:1,K=v[4];if(!(K>0))return 3;const mx=v[2]+(px/zo-v[0])/K,md=v[3]+(py/zo-v[1])/K,C=GRID.C(),g=GD();
  if(!Number.isFinite(mx)||!Number.isFinite(md))return 3;
  if(W.STEER&&STEER.mode)return STEER.tap(mx,md);/* v7.95: sávváltás kijelölése */
  if(Math.abs(mx-S.x)>g.TAP_MAX_CELLS*C||Math.abs(md-S.depth)>g.TAP_MAX_CELLS*C){try{toast(L('{i:target} Túl messze – koppints a gép közelében egy blokkra.','{i:target} Too far – tap a block near the machine.'))}catch(e){}return 4}
  GRN.lr=-1;if(!GRN.target(mx,md)){if(GRN.lr>0)try{toast(GRN.lr===1?L('{i:target} Itt nem tud átállni – koppints a járatra a gép előtt, ahol elég hosszú.','{i:target} Cannot change over here – tap the tunnel ahead of the machine, where it is long enough.'):L('{i:target} Másik üreg van az útban – itt nem tud átállni a gép.','{i:target} Another cavity lies in the way – the machine cannot change over here.'))}catch(e){}return 5}try{if(typeof beep==='function')beep(660,.04,.03,'sine')}catch(e){}return 0}
};
W.GRN=GRN;
if(W.on)on('frame',dt=>{try{GRN.frame(dt)}catch(e){if(W.DBG)DBG.err='gridnav: '+(e.message||e);GRN.cancel()}});
// koppintás a világon (a nagyítás, a nézelődés és a panelek elsőbbséget kapnak)
if(typeof document!=='undefined'&&document.addEventListener){let dn=null;
 document.addEventListener('pointerdown',e=>{dn=e.target&&e.target.id==='cv'?{x:e.clientX,y:e.clientY,t:Date.now()}:null},true);
 document.addEventListener('pointerup',e=>{if(!dn||!e.target||e.target.id!=='cv')return;const d=dn,g=GD();dn=null;if(!g||!GRN.on())return;
  if(Math.hypot(e.clientX-d.x,e.clientY-d.y)>g.TAP_MOVE_PX||Date.now()-d.t>g.TAP_MS)return;if(W.LOOK&&LOOK.busy&&LOOK.busy())return;if(W.CAM&&CAM.z<.99)return;
  const r=e.target.getBoundingClientRect(),px=(W.DESK?DESK.pt(e.clientX-r.left):e.clientX-r.left),py=(W.DESK?DESK.pt(e.clientY-r.top):e.clientY-r.top);
  if(W.PN&&PN.at&&PN.at(px,py))return;if(W.ZM&&(ZM.t>1||(ZM.on&&ZM.on(px,py))))return;GRN.tap(px,py)},true)}
})(typeof window!=='undefined'?window:globalThis);
