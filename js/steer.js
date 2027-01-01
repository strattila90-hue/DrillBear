/* js/steer.js – v7.95: a gép útjának előrajzolása és az előre tervezett sávváltás (STEER).
   • Kézi kanyar közben a hátralévő út szaggatott vonallal látszik (a rajzolt gép sima pályája, js/lkview.js).
   • SÁV gomb (föld alatt, menet közben): a menetiránnyal párhuzamos sávok halványan megjelennek a gép két oldalán; egy sávra koppintva a gép
     a kijelölt pontig S-kanyarral átáll, és megállás nélkül megy tovább az eredeti irányban. Az S sugara a legenyhébb, amelyik elfér.
   Számok: data/drive.js, képletek: core/game/drive.js. Rajz közben nincs foglalás. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('steer');
const D=W.DRIVEDATA,C=W.DRVC,L=(hu,en)=>{try{return W.I18N&&I18N.lang!=='hu'?en:hu}catch(e){return hu}};
const DASH=[7,6],NOD=[],TOP=4.5;
const STEER={mode:0,el:null,
 // elérhető-e most a sávváltás
 can(){try{return !!(W.GRN&&W.ARC&&W.GRID)&&GRN.on()&&S.depth>TOP&&!GRN.act&&!(W.OREG&&OREG.act)&&(!ARC.pl||STEER.mode>0)&&S.st!=='H'&&!!GRN.cur()&&!(W.NET&&NET.falling)&&!(W.WIN&&WIN.on())&&!(W.SFP&&SFP.on())&&!(W.CIN&&CIN.on)&&!(W.CH&&CH.at(S.x,S.depth))}catch(e){return false}},
 set(m){STEER.mode=m?1:0;if(m)try{toast(L('{i:target} Koppints egy sávra a gép előtt: eddig a pontig áll át, és megy tovább.','{i:target} Tap a lane ahead of the machine: it changes over by that point and keeps going.'))}catch(e){}STEER.ui()},
 /* a terv a koppintott pontból (világ-m). Visszaad: 0 elindult, 1 most nem lehet, 2 nem sávra koppintott, 3 nem fér el */
 pick(mx,md){if(!STEER.can()||ARC.pl||!Number.isFinite(mx+md))return 1;const cur=GRN.cur(),hz=GRID.VX[cur]!==0,sg=GRID.VX[cur]||GRID.VY[cur],u=hz?S.x:S.depth,own=hz?S.depth:S.x,k=C.laneOf((hz?md:mx)-own),a=((hz?mx:md)-u)*sg;if(!k||!(a>0))return 2;
  const p=k*D.LANE_M,ax=own+p,q=Math.abs(p),P=GRN.P;if(hz&&ax<TOP)return 3;
  for(let i=D.TURN_R.indexOf(C.laneR(q,a));i<C.NT;i++){const R=D.TURN_R[i],F=C.sLen(q,R),s1=Math.max(0,a-F),e=u+(s1+F)*sg;if(cur==='U'&&e<TOP)continue;
   P.type=GRID.T_LANE;P.d1=cur;P.d2=hz?(p>0?'D':'U'):(p>0?'R':'L');P.R=R;P.th=C.sTh(q,R);P.mid=Math.max(0,q-2*R);P.s1=s1;P.s2=0;P.stop=0;P.x0=+S.x;P.y0=+S.depth;P.ex=hz?e:ax;P.ed=hz?ax:e;P.n=C.legs(R,P.th);
   const ok=ARC.lane(P);P.n=0;if(!ok)continue;
   const n=GRN.LN,e2=e+D.PREV_AHEAD_M*sg;n[0]=hz?Math.min(e,e2):ax;n[1]=hz?ax:Math.min(e,e2);n[2]=hz?Math.max(e,e2):ax;n[3]=hz?ax:Math.max(e,e2);GRN.thru=1;GRN.begin(cur);return GRN.act?0:1}
  P.type=GRID.T_NONE;return 3},
 tap(mx,md){const r=STEER.pick(mx,md);if(!r){STEER.set(0);try{if(typeof beep==='function')beep(660,.04,.03,'sine')}catch(e){}return 0}
  try{toast(r===3?L('{i:target} Itt nem fér el a sávváltás – válassz másik pontot.','{i:target} The lane change does not fit here – pick another point.'):L('{i:target} Koppints egy sávra a gép előtt: eddig a pontig áll át, és megy tovább.','{i:target} Tap a lane ahead of the machine: it changes over by that point and keeps going.'))}catch(e){}return 5},
 // egyszeri útmutató az első indulásnál, illetve az első föld alatti kanyarnál (mentésben: S.sth bitjei)
 hint(){try{const s=S.depth<=.5,p=W.ARC&&ARC.pl,b=s&&W.JOY&&JOY.g>0?1:!s&&p&&p.sg>=0?2:0;if(!b||(S.sth|0)&b)return;S.sth=(S.sth|0)|b;
  toast(b===1?L('{i:arc} Három sebesség: ugyanaz a nyíl újra gyorsít, az ellenkező lassít, az ÁLL megállít.','{i:arc} Three speeds: the same arrow again speeds up, the opposite one slows down, STOP halts.'):L('{i:arc} Enyhe kanyar – nyomd meg újra ugyanazt a nyilat, ha szűkebben fordulnál.','{i:arc} Gentle turn – press the same arrow again to turn tighter.'))}catch(e){}},
 // ---- rajz (js/gridnav.js draw hívja) ----
 draw(x,V){const K=V.K,cx=V.cx,cy=V.cy,rx=V.rx,ry=V.ry,g=W.GRIDDATA;if(!(K>0)||!(S.depth>0))return;const ga=x.globalAlpha,lw=x.lineWidth;
  // a kézi kanyar hátralévő útja
  const p=W.ARC&&ARC.pl,v=W.LKV;if(p&&!GRN.act&&v&&v.on&&v.s>=0&&v.b[1]>v.s){const e=v.b[1]+4;let X=v.x,Y=v.y,n=0,ux=0,uy=0;x.globalAlpha=g.PREV_A;x.strokeStyle='rgb('+g.COL+')';x.lineWidth=Math.max(2,K*.26);x.lineCap='round';x.lineJoin='round';x.setLineDash(DASH);x.beginPath();x.moveTo(cx+(X-rx)*K,cy+(Y-ry)*K);
   for(let i=0;i<v.n;i++){if(v.L[i]<=v.s+.5)continue;let a=v.P[i*2],b=v.P[i*2+1];const l=Math.hypot(a-X,b-Y)||1;ux=(a-X)/l;uy=(b-Y)/l;const f=v.L[i]>e;if(f){const c=Math.max(0,l-(v.L[i]-e));a=X+ux*c;b=Y+uy*c}x.lineTo(cx+(a-rx)*K,cy+(b-ry)*K);X=a;Y=b;n++;if(f)break}
   x.stroke();x.setLineDash(NOD);if(n){const s=Math.max(6,1.5*K),A=cx+(X-rx)*K,B=cy+(Y-ry)*K;x.beginPath();x.moveTo(A-ux*s-uy*s*.7,B-uy*s+ux*s*.7);x.lineTo(A,B);x.lineTo(A-ux*s+uy*s*.7,B-uy*s-ux*s*.7);x.stroke()}}
  if(STEER.mode&&!p)STEER.lanes(x,V);x.globalAlpha=ga;x.lineWidth=lw},
 // a választható sávok: a legrövidebb S-kanyar vége után a sáv vonala, halvány járatszélességgel a gép mellől
 lanes(x,V){const cur=GRN.cur();if(!cur)return;const K=V.K,cx=V.cx,cy=V.cy,rx=V.rx,ry=V.ry,g=W.GRIDDATA,fx=GRID.VX[cur],fy=GRID.VY[cur],hz=fx!==0,hw=W.NET.hw,E=D.PREV_AHEAD_M;x.strokeStyle=x.fillStyle='rgb('+g.COL+')';x.lineCap='round';
  for(let k=-D.LANES;k<=D.LANES;k++){if(!k)continue;const q=k*D.LANE_M,sx=hz?0:q,sy=hz?q:0,a=Math.abs(q);if(hz&&S.depth+q<TOP)continue;const R=D.TURN_R[C.NT-1],F=C.sLen(a,R),X0=cx+(S.x+sx+fx*F-rx)*K,Y0=cy+(S.depth+sy+fy*F-ry)*K,X1=X0+fx*(E-F)*K,Y1=Y0+fy*(E-F)*K,w=hw*K;
   const XA=X0-fx*F*K,YA=Y0-fy*F*K;x.globalAlpha=g.PREV_A*.24;x.fillRect(Math.min(XA,X1)-(hz?0:w),Math.min(YA,Y1)-(hz?w:0),hz?Math.abs(X1-XA):2*w,hz?2*w:Math.abs(Y1-YA));
   x.globalAlpha=g.PREV_A;x.lineWidth=Math.max(1.5,K*.18);x.setLineDash(DASH);x.beginPath();x.moveTo(X0,Y0);x.lineTo(X1,Y1);x.stroke();x.setLineDash(NOD);
   if(a>D.LANE_M*D.LANE_CURVES+.1)continue;/* az S-kanyar a géptől a sávig: csak a közeli sávokhoz, hogy a kép áttekinthető maradjon */
   x.globalAlpha=g.PREV_A*.75;x.beginPath();x.moveTo(cx+(S.x-rx)*K,cy+(S.depth-ry)*K);const th=C.sTh(a,R),c=Math.cos(th),md=Math.max(0,a-2*R),sn=q>0?1:-1;for(let h=0;h<2;h++)for(let i=h?0:1;i<=8;i++){const f=i/8*th,A=h?R*(2*Math.sin(th)-Math.sin(th-f)):R*Math.sin(f),B=(h?R*(1-c)+md+R*(Math.cos(th-f)-c):R*(1-Math.cos(f)))*sn;x.lineTo(cx+(S.x+fx*A+(hz?0:B)-rx)*K,cy+(S.depth+fy*A+(hz?B:0)-ry)*K)}x.stroke();
   if(a<=D.LANE_M*1.01){const s=Math.max(5,1.2*K);x.beginPath();x.moveTo(X1-fx*s-fy*s*.7,Y1-fy*s+fx*s*.7);x.lineTo(X1,Y1);x.lineTo(X1-fx*s+fy*s*.7,Y1-fy*s-fx*s*.7);x.stroke()}}},
 // ---- a SÁV gomb ----
 ui(){if(typeof document==='undefined'||!document.getElementById)return;let b=document.getElementById('lnB');const on=STEER.can()&&!document.getElementById('mm')&&(typeof tab==='undefined'||tab===0);if(!on&&STEER.mode)STEER.mode=0;
  if(!b){const st=on&&document.getElementById('stage');if(!st||!st.appendChild)return;b=document.createElement('button');b.id='lnB';b.type='button';b.className='du-btn du-btn--secondary';b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 21v-5c0-4 10-4 10-8V3M14 6l3-3 3 3"/><path d="M7 9V3M17 21v-6" stroke-dasharray="2 3"/></svg><b>'+L('SÁV','LANE')+'</b>';b.setAttribute('aria-label',L('Sávváltás tervezése','Plan a lane change'));
   b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();STEER.set(STEER.mode?0:1)});st.appendChild(b)}
  const k=on?1+STEER.mode:0;if(b._k===k)return;b._k=k;b.style.display=on?'':'none';b.classList.toggle('on',!!STEER.mode);b.setAttribute('aria-pressed',STEER.mode?'true':'false')},
 t:0,frame(dt){STEER.t-=dt||0;if(STEER.t>0)return;STEER.t=.15;STEER.ui()}
};
W.STEER=STEER;
if(W.on)on('frame',dt=>{try{STEER.frame(dt)}catch(e){if(W.DBG)DBG.err='steer: '+(e.message||e)}});
})(typeof window!=='undefined'?window:globalThis);
