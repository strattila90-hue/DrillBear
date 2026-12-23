/* Drill Up – felderítő térkép: a Tudományos központban vehető kijelző. Kicsiben a pult Tudomány oldalán (js/scipage.js), koppintásra nagyban
   (húzás, csippentés, görgő, gombok; koppintás egy jelen: mi az és merre van). Csak a felderített területet mutatja (core/terrain/survey.js):
   a gép és a járatok közelét, meg a szondák körét. A meg nem erősített olaj- és gázmező „?” jelet kap; a Pokol bejárata csak felfedezés után látszik.
   Állapot a mentésben: S.geo.mp = {own, on, f:{üreg-azonosító:1}}. Rajz DRAW_S-enként, nem képkockánként. */
(function(W){
'use strict';
const D=W.MAPDATA;if(!D)return;
W.MODS=W.MODS||[];W.MODS.push('scimap');
const L=(hu,en)=>W.I18N&&I18N.lang!=='hu'?en:hu,TR=s=>W.I18N&&I18N.tr?I18N.tr(s):s,$i=id=>typeof document!=='undefined'&&document.getElementById?document.getElementById(id):null,cl=(v,a,b)=>v<a?a:v>b?b:v;
let ts=0,tb=0,msk=null;
const SMAP={v:{x:0,d:0,span:D.SPAN_BIG,fol:true},open_:false,OB:[],sel:null,P:{},
 st(){return GEO.ens().mp},
 own(){try{return SMAP.st().own===1}catch(e){return false}},on(){try{return SMAP.st().on===1}catch(e){return false}},
 rs(){let l=0;try{l=GEO.ens().lab.lv|0}catch(e){}return D.R_SONDE[cl(l,0,3)]},
 buy(){const m=SMAP.st();if(m.own)return;if(GEO.ens().lab.lv<1)return toast(L('Előbb a labor kell.','You need the lab first.'));if(!base())return toast('Csak a bázison.');if(!GEO.pay(D.COST))return toast('Nincs elég pénz.');
  m.own=1;msg('{i:map} '+L('Térképkijelző beszerelve – a pult Tudomány oldalán kapcsold be.','Map display installed – switch it on on the Science page of the dashboard.'));view()},
 toggle(){const m=SMAP.st();if(!m.own)return;m.on=m.on?0:1;try{beep(m.on?880:520,.06,.05,'square')}catch(e){}if(!m.on)SMAP.close();else SMAP.scan();SMAP.sync();try{save()}catch(e){}},
 cov(x,d,m){return SURV.covered(x,d,S.x,S.depth,S.tn,D.R_MACH,GEO.ens().sz.sens,SMAP.rs(),m)},
 hid(c){return c.t==='hell'&&!CAV.found().hell},
 // keresés: a gép és a szondák körében lévő üregek megjegyzése (a járatok rövidülésekor is megmaradnak)
 scan(){if(!W.CAV||!SMAP.on())return 0;const m=SMAP.st(),sens=GEO.ens().sz.sens,rs=SMAP.rs();let n=0,k=Object.keys(m.f).length;const at=(x,d,r)=>{for(const c of CAV.near(x-r,x+r,Math.max(0,d-r),d+r)){if(m.f[c.id]||SMAP.hid(c)||k>=D.F_MAX||!SURV.near(c.x,c.d,x,d,r+c.rx))continue;m.f[c.id]=1;n++;k++}};
  if(S.depth>0)at(S.x,S.depth,D.R_MACH);for(const s of sens)at(s[0],s[1],rs);return n},
 // a látható tárgyak egy ablakban: üregek és mezők
 list(x0,x1,d0,d1){const O=SMAP.OB;O.length=0;const m=SMAP.st(),F=W.CAV?CAV.found():{};if(W.CAV)for(const c of CAV.near(x0,x1,Math.max(0,d0),Math.max(1,d1))){if(SMAP.hid(c)||!(m.f[c.id]||F[c.id]||SMAP.cov(c.x,c.d,c.rx)))continue;O.push({k:'c',t:c.t,x:c.x,d:c.d,a:c.rx,b:c.ry,ok:!!F[c.id]})}
  if(W.HY){const h=GEO.ens().hy;for(const f of HY.near((x0+x1)/2,(x1-x0)/2+800)){const ok=!!h.found[f.id],cv=ok||SMAP.cov(f.x,f.d,f.wd/2);if(!ok&&!cv&&!h.sus[f.id])continue;if(f.d+f.th<d0||f.d-f.th>d1)continue;O.push({k:'h',t:f.gas?'gas':'oil',x:f.x,d:ok||cv?f.d:Math.round(f.d*(.9+f.q*.2)/100)*100,a:cv?f.wd/2:0,b:cv?f.th/2:0,ok})}}return O},
 // ---- rajz: x vászon-környezet (CSS px), w×h, középpont (cx, cd), szélesség méterben ----
 paint(x,w,h,cx,cd,span,big){const C=D.C,s=w/span,X=m=>w/2+(m-cx)*s,Y=m=>h/2+(m-cd)*s,x0=cx-span/2,x1=cx+span/2,hs=h/s/2,d0=cd-hs,d1=cd+hs,tn=S.tn||[],n0=Math.max(0,tn.length-D.TN_MAX),sens=GEO.ens().sz.sens,rs=SMAP.rs();
  x.fillStyle=C.FOG;x.fillRect(0,0,w,h);x.strokeStyle=C.FOG2;x.lineWidth=2;x.beginPath();for(let i=-h;i<w;i+=10){x.moveTo(i,h);x.lineTo(i+h,0)}x.stroke();
  const path=()=>{x_.beginPath();for(let i=n0;i<tn.length;i++){const t=tn[i];if(Math.max(t[0],t[2])<x0-D.R_MACH||Math.min(t[0],t[2])>x1+D.R_MACH||Math.max(t[1],t[3])<d0-D.R_MACH||Math.min(t[1],t[3])>d1+D.R_MACH)continue;x_.moveTo(X(t[0]),Y(t[1]));x_.lineTo(X(t[2])+.01,Y(t[3]))}};
  // felderített kőzet: a maszkra (járatok és körök) rétegszínek kerülnek
  if(!msk&&W.document&&document.createElement)msk=document.createElement('canvas');let x_=msk&&msk.getContext&&msk.getContext('2d');
  if(x_){const dp=big?1:1.5,mw=Math.max(1,Math.ceil(w*dp)),mh=Math.max(1,Math.ceil(h*dp));if(msk.width!==mw||msk.height!==mh){msk.width=mw;msk.height=mh}x_.setTransform(dp,0,0,dp,0,0);x_.globalCompositeOperation='source-over';x_.clearRect(0,0,w,h);x_.strokeStyle=x_.fillStyle='#000';x_.lineCap=x_.lineJoin='round';x_.lineWidth=2*D.R_MACH*s;path();x_.stroke();
   x_.beginPath();if(S.depth>0){x_.moveTo(X(S.x)+D.R_MACH*s,Y(S.depth));x_.arc(X(S.x),Y(S.depth),D.R_MACH*s,0,6.2832)}for(const q of sens){x_.moveTo(X(q[0])+rs*s,Y(q[1]));x_.arc(X(q[0]),Y(q[1]),rs*s,0,6.2832)}x_.fill();
   x_.globalCompositeOperation='source-atop';let a=0;for(let i=0;i<LY.length;i++){const b=i===LY.length-1?1e9:LY[i][2];if(b>d0&&a<d1){x_.fillStyle=LY[i][4];x_.fillRect(0,Y(Math.max(a,d0)),w,(Math.min(b,d1)-Math.max(a,d0))*s+1)}a=b}x_.fillStyle='rgba(12,8,4,.42)';x_.fillRect(0,0,w,h);x.drawImage(msk,0,0,w,h)}
  // felszín
  const ys=Y(0);if(ys>0){x.fillStyle=C.SKY;x.fillRect(0,0,w,Math.min(h,ys));if(ys<h+3){x.fillStyle=C.GRASS;x.fillRect(0,ys-1.5,w,3);const bx=X(0);x.fillStyle=C.TUN;x.beginPath();x.moveTo(bx-7,ys-6);x.lineTo(bx,ys-13);x.lineTo(bx+7,ys-6);x.lineTo(bx+5,ys-6);x.lineTo(bx+5,ys-1);x.lineTo(bx-5,ys-1);x.lineTo(bx-5,ys-6);x.fill()}}
  if(big){const st=SMAP.step(span/4);x.strokeStyle=C.GRID;x.lineWidth=1;x.beginPath();for(let m=Math.max(0,Math.ceil(d0/st)*st);m<=d1;m+=st){x.moveTo(0,Y(m));x.lineTo(w,Y(m))}x.stroke()}
  // tárgyak
  const O=SMAP.list(x0,x1,d0,d1),mn=D.OBJ_PX[big?1:0];for(const o of O){const px=X(o.x),py=Y(o.d),a=Math.max(mn,o.a*s),b=Math.max(mn*.75,o.b*s);x.beginPath();
   if(o.k==='c'){x.ellipse(px,py,a,b,0,0,6.2832);x.fillStyle=D.CAVE[o.t]||'#fff';x.globalAlpha=o.ok?1:.72;x.fill();x.globalAlpha=1;x.lineWidth=o.ok?2:1;x.strokeStyle=o.ok?'#fff':'rgba(0,0,0,.6)';x.stroke()}
   else{const g=o.t==='gas';x.ellipse(px,py,Math.max(a,mn*1.6),b,0,0,6.2832);x.fillStyle=g?C.GAS:C.OIL;x.fill();x.lineWidth=big?2:1.4;x.strokeStyle=g?C.GAS2:C.OIL2;if(!o.ok&&x.setLineDash)x.setLineDash([4,3]);x.stroke();if(x.setLineDash)x.setLineDash([]);if(!o.ok){x.fillStyle=g?C.GAS2:C.OIL2;x.font='bold '+(big?15:10)+'px "IBM Plex Sans",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('?',px,py)}}
   if(big&&SMAP.sel&&SMAP.sel.x===o.x&&SMAP.sel.t===o.t){x.strokeStyle='#fff';x.lineWidth=2;x.beginPath();x.arc(px,py,Math.max(a,b)+7,0,6.2832);x.stroke()}}
  // járatok, szondák, gép
  x_=x;x.strokeStyle=C.TUN;x.lineWidth=Math.max(big?2:1.5,4.4*s);x.lineCap='round';path();x.stroke();
  for(let i=0;i<sens.length;i++){const px=X(sens[i][0]),py=Y(sens[i][1]);x.strokeStyle=C.SONDE;x.lineWidth=1;x.globalAlpha=.55;x.beginPath();x.arc(px,py,rs*s,0,6.2832);x.stroke();x.globalAlpha=1;x.fillStyle=C.SONDE;x.beginPath();x.arc(px,py,big?6:3,0,6.2832);x.fill();if(big){x.fillStyle='#06140c';x.font='bold 9px "IBM Plex Sans",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(String(i+1),px,py+.5)}}
  const mx=X(S.x),my=Y(Math.max(0,S.depth)),r=big?8:5,a=typeof ang==='number'?ang:Math.PI/2,sg=typeof yaw==='number'&&Math.cos(yaw)<0?-1:1,ca=Math.cos(a)*sg,sa=Math.sin(a);x.fillStyle=C.MACH2;x.strokeStyle=C.MACH;x.lineWidth=1.5;x.beginPath();x.moveTo(mx+ca*r*1.3,my+sa*r*1.3);x.lineTo(mx-ca*r-sa*r*.8,my-sa*r+ca*r*.8);x.lineTo(mx-ca*r*.5,my-sa*r*.5);x.lineTo(mx-ca*r+sa*r*.8,my-sa*r-ca*r*.8);x.closePath();x.fill();x.stroke();
  if(big){const st=SMAP.step(span/4);x.fillStyle=C.TXT;x.font='600 11px "JetBrains Mono",monospace';x.textAlign='left';x.textBaseline='bottom';for(let m=Math.max(0,Math.ceil(d0/st)*st);m<=d1;m+=st)x.fillText(nf(m)+' m',8,Y(m)-2);x.textBaseline='alphabetic'}},
 step(v){const p=Math.pow(10,Math.floor(Math.log10(Math.max(1,v)))),k=v/p;return p*(k<2?1:k<5?2:5)},
 // ---- kis kijelző ----
 mini(){const c=SCI.cv('sciMc');if(c)SMAP.paint(c._x,c._w,c._h,S.x,Math.max(S.depth,c._h/c._w*D.SPAN0*.3),D.SPAN0,false)},
 tile(){return`<div class="cGrp sciN" id="sciN"><h6 class="cH">${L('TÉRKÉP','MAP')}</h6><i class="sciC"><canvas id="sciMc" role="button" tabindex="0" aria-label="${L('Térkép nagyítása','Enlarge the map')}" onclick="SMAP.open()"></canvas><button type="button" class="du-btn du-btn--primary du-btn--compact sciMo" id="sciMo" onclick="SMAP.toggle()">{i:bolt} ${L('BEKAPCSOLÁS','SWITCH ON')}</button></i></div>`},
 sync(){const b=$i('sciMo'),n=$i('sciN'),on=SMAP.on();if(b)b.hidden=on;if(n&&n.classList)n.classList.toggle('off',!on)},
 // ---- nagy térkép ----
 open(){if(!SMAP.on()||SMAP.open_||!W.document||!document.createElement||!document.body)return;const v=SMAP.v;v.x=S.x;v.d=Math.max(0,S.depth);v.span=D.SPAN_BIG;v.fol=true;SMAP.sel=null;SMAP.P={};
  const e=document.createElement('div');e.id='sciMap';e.setAttribute('role','dialog');e.setAttribute('aria-label',L('Felderítő térkép','Survey map'));
  const lg=(c,t,q)=>`<span><i style="background:${c}"${q?' class="q"':''}></i>${t}</span>`;
  e.innerHTML=`<div class="smH"><b>{i:map} ${L('Felderítő térkép','Survey map')}</b><button type="button" class="du-btn du-btn--secondary du-btn--compact" data-a="off">{i:bolt} ${L('Kikapcsolás','Switch off')}</button><button type="button" class="du-btn du-btn--secondary du-btn--icon du-btn--compact" data-a="x" aria-label="${L('Bezár','Close')}">{i:close}</button></div>`
  +`<div class="smC"><canvas id="sciBc"></canvas><div class="smB"><button type="button" class="du-btn du-btn--secondary du-btn--icon" data-a="in" aria-label="${L('Nagyítás','Zoom in')}">+</button><button type="button" class="du-btn du-btn--secondary du-btn--icon" data-a="out" aria-label="${L('Kicsinyítés','Zoom out')}">−</button><button type="button" class="du-btn du-btn--secondary du-btn--icon" data-a="me" aria-label="${L('Ugrás a géphez','Go to the machine')}">{i:target}</button></div></div>`
  +`<div class="smF"><div class="smI" id="sciMi"></div><div class="smL">${lg(D.C.TUN,L('járat','tunnel'))}${lg(D.CAVE.fun,L('barlang','cave'))}${lg(D.CAVE.lake,L('tó','lake'))}${lg(D.CAVE.cry,L('kristály','crystal'))}${lg(D.C.OIL2,L('olaj','oil'))}${lg(D.C.GAS2,L('gáz','gas'))}${lg(D.C.SONDE,L('szonda','probe'))}</div></div>`;
  document.body.appendChild(e);SMAP.open_=true;SMAP.bind(e);SMAP.info();SMAP.big()},
 close(){const e=$i('sciMap');if(e)e.remove();const o=SMAP.open_;SMAP.open_=false;return o},
 zoom(k,px,py){const v=SMAP.v,c=$i('sciBc'),w=c&&c.clientWidth||300,h=c&&c.clientHeight||300,n=cl(v.span*k,D.SPAN[0],D.SPAN[1]);if(px!=null&&!v.fol){v.x+=(px-w/2)*(v.span-n)/w;v.d+=(py-h/2)*(v.span-n)/w}v.span=n;SMAP.lim();SMAP.big()},
 lim(){const v=SMAP.v;v.d=cl(v.d,0,PHYSDATA.EARTH_R_M);if(!Number.isFinite(v.x))v.x=S.x},
 big(){const c=SCI.cv('sciBc');if(!c)return;const v=SMAP.v;if(v.fol){v.x=S.x;v.d=Math.max(0,S.depth)}SMAP.paint(c._x,c._w,c._h,v.x,v.d,v.span,true)},
 name(o){return o.k==='c'?TR(CAV.T[o.t].n):o.ok?TR(o.t==='gas'?'Gázmező':'Olajmező'):TR(o.t==='gas'?L('Feltételezett gázmező','Suspected gas field'):L('Feltételezett olajmező','Suspected oil field'))},
 info(){const e=$i('sciMi');if(!e)return;const o=SMAP.sel;if(!o){e.textContent=L('Koppints egy jelre a részletekért.','Tap a mark for details.');return}const dx=o.x-S.x,dd=o.d-S.depth;
  e.textContent=SMAP.name(o)+' · '+nf(o.d)+' m · '+nf(Math.abs(dx))+' m '+TR(dx<0?L('balra','to the left'):L('jobbra','to the right'))+', '+nf(Math.abs(dd))+' m '+TR(dd<0?L('feljebb','higher'):L('mélyebben','deeper'))},
 pick(px,py){const c=$i('sciBc');if(!c)return;const v=SMAP.v,w=c.clientWidth,h=c.clientHeight,s=w/v.span;let b=null,q=Infinity;for(const o of SMAP.OB){const dx=w/2+(o.x-v.x)*s-px,dy=h/2+(o.d-v.d)*s-py,e=Math.hypot(Math.max(0,Math.abs(dx)-o.a*s),Math.max(0,Math.abs(dy)-o.b*s));if(e<=D.TAP_PX&&e<q){q=e;b=o}}SMAP.sel=b;SMAP.info();SMAP.big()},
 bind(e){const c=e.querySelector('canvas'),P=SMAP.P,at=q=>{const r=c.getBoundingClientRect();return[q.clientX-r.left,q.clientY-r.top]};let mv=0,d0=0;
  e.addEventListener('click',q=>{const b=q.target.closest&&q.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;if(a==='x')SMAP.close();else if(a==='off')SMAP.toggle();else if(a==='in')SMAP.zoom(1/D.ZOOM);else if(a==='out')SMAP.zoom(D.ZOOM);else{SMAP.v.fol=true;SMAP.big()}});
  c.addEventListener('pointerdown',q=>{q.preventDefault();P[q.pointerId]=at(q);const k=Object.keys(P);mv=k.length>1?99:0;if(k.length===2)d0=Math.hypot(P[k[0]][0]-P[k[1]][0],P[k[0]][1]-P[k[1]][1]);try{c.setPointerCapture(q.pointerId)}catch(z){}});
  c.addEventListener('pointermove',q=>{const o=P[q.pointerId];if(!o)return;const n=at(q),k=Object.keys(P),v=SMAP.v;if(k.length===1){const dx=n[0]-o[0],dy=n[1]-o[1];mv+=Math.hypot(dx,dy);if(mv<6)return;const s=v.span/Math.max(1,c.clientWidth);v.fol=false;v.x-=dx*s;v.d-=dy*s;P[q.pointerId]=n;SMAP.lim();SMAP.big()}
   else if(k.length===2){P[q.pointerId]=n;const a=P[k[0]],b=P[k[1]],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(d0>8&&d>8)SMAP.zoom(d0/d,(a[0]+b[0])/2,(a[1]+b[1])/2);d0=d}});
  const up=q=>{if(!P[q.pointerId])return;const p=at(q);delete P[q.pointerId];if(q.type==='pointerup'&&mv<6)SMAP.pick(p[0],p[1])};c.addEventListener('pointerup',up);c.addEventListener('pointercancel',up);
  c.addEventListener('wheel',q=>{q.preventDefault();const p=at(q);SMAP.zoom(q.deltaY>0?1.15:1/1.15,p[0],p[1])},{passive:false})},
 frame(dt){if(!(dt>0))return;ts-=dt;if(ts<=0){ts=D.SCAN_S;SMAP.scan()}if(!SMAP.open_)return;if(typeof tab!=='undefined'&&tab!==0||!SMAP.on()){SMAP.close();return}tb-=dt;if(tb<=0){tb=D.DRAW_S;SMAP.big();if(SMAP.sel)SMAP.info()}}
};
W.SMAP=SMAP;
if(W.on)on('frame',dt=>{try{SMAP.frame(dt)}catch(e){if(W.DBG)DBG.err='scimap: '+(e.message||e)}});
if(typeof document!=='undefined'&&document.addEventListener)document.addEventListener('keydown',e=>{if(e.key==='Escape'&&SMAP.open_){SMAP.close();e.stopPropagation()}},true);
})(typeof window!=='undefined'?window:globalThis);
