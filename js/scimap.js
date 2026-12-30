/* DrillBear – szkenner és térképe (v8.27-tól a hiányzó ércet is mutatja: js/orefind.js, ui/screens/orefind.js). Megvehető a Műhelyben a hiányzó érc soránál, a pult Tudomány oldalán és a Tudományos központban. Kicsiben a pult Tudomány oldalán (js/scipage.js), koppintásra nagyban
   (húzás, csippentés, görgő, gombok; koppintás egy jelen: mi az és merre van). Csak a felderített területet mutatja (core/terrain/survey.js):
   a gép és a járatok közelét, meg a szondák körét. A meg nem erősített olaj- és gázmező szaggatott jelet kap; a Pokol bejárata csak felfedezés után látszik.
   Állapot a mentésben: S.geo.mp = {own, on, f:{üreg-azonosító:1}}. Rajzolni csak változáskor rajzol (elmozdult a gép, új jel, más nézet), legfeljebb DRAW_S-enként; álló gépnél és kikapcsolva egyáltalán nem. */
(function(W){
'use strict';
const D=W.MAPDATA;if(!D)return;
W.MODS=W.MODS||[];W.MODS.push('scimap');
const L=(hu,en)=>W.I18N&&I18N.lang!=='hu'?en:hu,TR=s=>W.I18N&&I18N.tr?I18N.tr(s):s,$i=id=>typeof document!=='undefined'&&document.getElementById?document.getElementById(id):null,cl=(v,a,b)=>v<a?a:v>b?b:v;
const NK=18,T=new Float64Array(NK),cnt=o=>{let n=0;for(const k in o)n++;return n};
let ts=0,tb=0,tv=0;
const SMAP={v:{x:0,d:0,span:D.SPAN_BIG,fol:true},open_:false,OB:[],sel:null,P:{},
 st(){return GEO.ens().mp},
 own(){try{return SMAP.st().own===1}catch(e){return false}},on(){try{return SMAP.st().on===1}catch(e){return false}},
 rs(){let l=0;try{l=GEO.ens().lab.lv|0}catch(e){}return D.R_SONDE[cl(l,0,3)]},
 buy(){const m=SMAP.st();if(m.own)return;if(!base())return toast('Csak a bázison.');if(!GEO.pay(D.COST))return toast('Nincs elég pénz.');
  m.own=m.on=1;SMAP.scan();msg('{i:map} '+L('Szkenner beszerelve: megmutatja a hiányzó ércet.','Scanner installed: it shows the ore you are missing.'));try{ding()}catch(e){}view()},
 toggle(){const m=SMAP.st();if(!m.own)return;m.on=m.on?0:1;try{beep(m.on?1500:900,.018,.07,'square');if(W.FEEL)FEEL.hap(m.on?22:14)}catch(e){}if(!m.on)SMAP.close();else SMAP.scan();SMAP.sync();try{save()}catch(e){}},
 cov(x,d,m){return SURV.covered(x,d,S.x,S.depth,S.tn,D.R_MACH,GEO.ens().sz.sens,SMAP.rs(),m)},
 hid(c){return c.t==='hell'&&!CAV.found().hell},
 // keresés: a gép és a szondák körében lévő üregek megjegyzése (a járatok rövidülésekor is megmaradnak)
 scan(){if(!W.CAV||!SMAP.on())return 0;const m=SMAP.st(),sens=GEO.ens().sz.sens,rs=SMAP.rs();let n=0,k=Object.keys(m.f).length;const at=(x,d,r)=>{for(const c of CAV.near(x-r,x+r,Math.max(0,d-r),d+r)){if(m.f[c.id]||SMAP.hid(c)||k>=D.F_MAX||!SURV.near(c.x,c.d,x,d,r+c.rx))continue;m.f[c.id]=1;n++;k++}};
  if(S.depth>0)at(S.x,S.depth,D.R_MACH);for(const s of sens)at(s[0],s[1],rs);return n},
 // a látható tárgyak egy ablakban: üregek és mezők
 list(x0,x1,d0,d1){const O=SMAP.OB;O.length=0;const m=SMAP.st(),F=W.CAV?CAV.found():{},q=W.OREF&&OREF.mark();if(q)O.push({k:'o',t:'ore',o:q.o,m:OREFC.left(q),x:OREFC.cx(q),d:q.d,a:q.s/2,b:q.w,ok:true});if(W.CAV)for(const c of CAV.near(x0,x1,Math.max(0,d0),Math.max(1,d1))){if(SMAP.hid(c)||!(m.f[c.id]||F[c.id]||SMAP.cov(c.x,c.d,c.rx)))continue;O.push({k:'c',t:c.t,x:c.x,d:c.d,a:c.rx,b:c.ry,ok:!!F[c.id]})}
  if(W.HY){const h=GEO.ens().hy;for(const f of HY.near((x0+x1)/2,(x1-x0)/2+800)){const ok=!!h.found[f.id],cv=ok||SMAP.cov(f.x,f.d,f.wd/2);if(!ok&&!cv&&!h.sus[f.id])continue;if(f.d+f.th<d0||f.d-f.th>d1)continue;O.push({k:'h',t:f.gas?'gas':'oil',x:f.x,d:ok||cv?f.d:Math.round(f.d*(.9+f.q*.2)/100)*100,a:cv?f.wd/2:0,b:cv?f.th/2:0,ok})}}return O},
 // ---- rajz (render/scimapart.js): x vászon-környezet (CSS px), w×h, középpont (cx, cd), szélesség méterben ----
 o:{tn:null,sens:null,rs:0,mx:0,md:0,ly:null,O:null,fog:true,a:0,t:0,ore:null,rt:null,band:null,st:500,lb:m=>m<1e6?nf(m):nf(m/1000,2),nm:n=>TR(n).replace(/\s*[(（].*$/,'')},
 fill(){const o=SMAP.o;o.tn=S.tn||[];o.sens=GEO.ens().sz.sens;o.rs=SMAP.rs();o.mx=S.x;o.md=S.depth;o.ly=LY;o.O=SMAP.OB;o.ore=W.OREF&&(S.og||W.OREG&&OREG.act)?OREF.mark():null;o.rt=W.OREG&&(o.ore||OREG.act||SMAP.open_&&OREG.see)?OREG.pts:null;o.band=null;o.t=W.NAT&&NAT.reduced&&NAT.reduced()?0:W.performance?performance.now()/1000:0;const a=typeof ang==='number'&&Number.isFinite(ang)?ang:Math.PI/2;o.a=typeof yaw==='number'&&Math.cos(yaw)<0?Math.PI-a:a;return o},
 paint(x,w,h,cx,cd,span,big){const o=SMAP.fill(),hs=h/w*span/2;if(big&&W.OREFU)o.band=OREFU.band();SMAP.list(cx-span/2,cx+span/2,cd-hs,cd+hs);MART.base(x,w,h,cx,cd,span,big,o)},
 over(x,w,h,cx,cd,span,big){const o=SMAP.fill();MART.live(x,w,h,cx,cd,span,big,o);if(big){o.st=SMAP.step(span/3);MART.ruler(x,w,h,cd,span,o);const e=SMAP.sel;if(e){const s=w/span,r=Math.max(20,e.a*s+9);x.strokeStyle='#fff';x.lineWidth=2;x.beginPath();x.arc(w/2+(e.x-cx)*s,h/2+(e.d-cd)*s,r,0,6.2832);x.stroke()}}else{const m=SMAP.step(span/3.4);MART.bar(x,h,w/span,m,m>=1000?nf(m/1000)+' km':nf(m)+' m')}},
 // változott-e valami, ami a képen látszik (T: új állapot, c._k: a vásznon lévő); foglalás nélkül
 key(c,cx,cd,span,big){const p=span/c._w,E=GEO.ens(),o=SMAP.fill(),e=SMAP.sel;T[0]=Math.round(cx/p);T[1]=Math.round(cd/p);T[2]=span;T[3]=Math.round(S.x/p);T[4]=Math.round(S.depth/p);T[5]=Math.round(o.a*12);T[6]=c.width;T[7]=c.height;T[8]=o.tn.length;T[9]=o.sens.length;T[10]=o.rs;T[11]=cnt(SMAP.st().f)+(W.CAV?cnt(CAV.found()):0);T[12]=cnt(E.hy.found)*1e4+cnt(E.hy.sus);T[13]=e?e.x:0;T[14]=e?e.d:0;T[15]=o.ore?o.ore.n:0;T[16]=o.ore?o.ore.x:0;T[17]=big&&W.OREFU?OREFU.bandKey():0;
  const K=c._k;if(!K){c._k=new Float64Array(T);return true}let d=false;for(let i=0;i<NK;i++)if(K[i]!==T[i]){K[i]=T[i];d=true}return d},
 // a pontfelhő egy háttérvászonra sül; fast (húzás, nagyítás): két sütés között a meglévő kép tolódik és nyúlik az ujj alatt
 show(c,cx,cd,span,big,fast){const k=big?1:0,B=SMAP.B,x=c._x,w=c._w,h=c._h;if(!SMAP.key(c,cx,cd,span,big)&&!SMAP.lag)return false;let b=B[k];if(!b)b=B[k]={c:document.createElement('canvas'),x:0,d:0,s:0,t:0};
  const now=Date.now(),same=b.s>0&&b.c.width===c.width&&b.c.height===c.height;SMAP.lag=!!(fast&&same&&now>=b.t&&now-b.t<D.DRAG_MS);
  if(!SMAP.lag){if(!same){b.c.width=c.width;b.c.height=c.height}const q=b.c.getContext('2d'),r=c.width/w;q.setTransform(r,0,0,r,0,0);SMAP.paint(q,w,h,cx,cd,span,big);b.x=cx;b.d=cd;b.s=span;b.t=Date.now()}
  SMAP.blit(c,b,cx,cd,span,big);SMAP.n++;return true},
 // a kész pontfelhő és rajta az élő jelek (gép, sugarak)
 blit(c,b,cx,cd,span,big){const x=c._x,w=c._w,h=c._h,z=b.s/span,s=w/span;x.globalAlpha=1;x.fillStyle=D.C.BG;x.fillRect(0,0,w,h);x.drawImage(b.c,w/2+(b.x-cx)*s-w*z/2,h/2+(b.d-cd)*s-h*z/2,w*z,h*z);SMAP.over(x,w,h,cx,cd,span,big)},B:[null,null],lag:false,n:0,
 step(v){const p=Math.pow(10,Math.floor(Math.log10(Math.max(1,v)))),k=v/p;return p*(k<2?1:k<5?2:5)},
 // ---- kis kijelző ----
 mini(){const c=SCI.cv('sciMc');if(c)SMAP.show(c,S.x,Math.max(S.depth,c._h/c._w*D.SPAN0*.3),D.SPAN0,false,false)},
 // billenőkapcsoló lámpával: ugyanaz a kis és a nagy térképen
 sw(id){const on=SMAP.on();return`<button type="button" class="du-ctl smSw${on?' on':''}"${id?` id="${id}"`:''} data-a="sw" role="switch" aria-checked="${on}" aria-label="${L('Térkép','Map')}"><i class="smLp"></i><span>${on?L('BE','ON'):L('KI','OFF')}</span><i class="smTr"></i></button>`},
 tile(){return`<div class="cGrp sciN${SMAP.on()?'':' off'}" id="sciN"><h6 class="cH">${L('SZKENNER','SCANNER')}</h6><i class="sciC" onclick="SMAP.tap()"><canvas id="sciMc" role="button" tabindex="0" aria-label="${L('Térkép nagyítása','Enlarge the map')}"></canvas>${W.OREFU?`<em class="smQ" id="smQ">${OREFU.badge()}</em>`:''}</i>${SMAP.sw('sciMo').replace('data-a="sw"','onclick="SMAP.toggle()"')}</div>`},
 // a képernyőre koppintva: kikapcsolva bekapcsol, bekapcsolva nagyít
 tap(){if(!SMAP.on())SMAP.toggle();else if(W.OREFU)OREFU.go();else SMAP.open()},
 sync(){const b=$i('sciMo'),n=$i('sciN'),on=SMAP.on();if(b&&b._on!==on){b._on=on;if(b.classList)b.classList.toggle('on',on);if(b.setAttribute)b.setAttribute('aria-checked',String(on));const t=b.querySelector&&b.querySelector('span');if(t)t.textContent=on?L('BE','ON'):L('KI','OFF')}if(n&&n.classList)n.classList.toggle('off',!on)},
 // ---- nagy térkép ----
 open(){if(!SMAP.on()||SMAP.open_||!W.document||!document.createElement||!document.body)return;const v=SMAP.v;v.x=S.x;v.d=Math.max(0,S.depth);v.span=D.SPAN_BIG;v.fol=true;SMAP.sel=null;SMAP.P={};
  const e=document.createElement('div');e.id='sciMap';e.setAttribute('role','dialog');e.setAttribute('aria-label',L('Nyersanyag-kereső','Ore finder'));
  const lg=(k,t)=>`<span><canvas width="72" height="72" data-g="${k}" aria-hidden="true"></canvas>${t}</span>`;
  const LG=`${lg('me',L('a géped','your machine'))}${lg('tun',L('járat','tunnel'))}${lg('fun',L('barlang','cave'))}${lg('lake',L('tó','lake'))}${lg('cry',L('kristály','crystal'))}${lg('oil',L('olaj','oil'))}${lg('gas',L('gáz','gas'))}${lg('sen',L('szonda','probe'))}${lg('sus',L('nem biztos','not confirmed'))}`;
  e.innerHTML=`<div class="smH"><b>${L('Nyersanyag-kereső','Ore finder')}</b><button type="button" class="du-btn du-btn--secondary du-btn--icon smQm" data-a="leg" aria-expanded="false" aria-label="${L('Jelmagyarázat','Legend')}">?</button><button type="button" class="du-btn du-btn--secondary du-btn--icon smX" data-a="x" aria-label="${L('Bezár','Close')}">{i:close}</button></div>`
  +`<div class="smC"><canvas id="sciBc"></canvas><div class="smB"><button type="button" class="du-btn du-btn--secondary du-btn--icon" data-a="in" aria-label="${L('Nagyítás','Zoom in')}">+</button><button type="button" class="du-btn du-btn--secondary du-btn--icon" data-a="out" aria-label="${L('Kicsinyítés','Zoom out')}">−</button><button type="button" class="du-btn du-btn--secondary du-btn--icon" data-a="me" aria-label="${L('Ugrás a géphez','Go to the machine')}">{i:target}</button></div><div class="smI" id="sciMi"></div><div class="smL" id="smLg" hidden>${LG}<button type="button" class="du-btn du-btn--secondary smAg" data-a="tips">${L('Útmutató újra','Show the tips again')}</button></div></div>`
  +'<div class="smF"><div class="smO" id="smO" hidden></div></div>';
  document.body.appendChild(e);const G=e.querySelectorAll?e.querySelectorAll('[data-g]'):[];for(let i=0;i<G.length;i++)MART.icon(G[i],G[i].dataset.g);SMAP.open_=true;SMAP.bind(e);SMAP.info();SMAP.big()},
 close(){const e=$i('sciMap');if(e)e.remove();const o=SMAP.open_;SMAP.open_=false;return o},
 zoom(k,px,py){const v=SMAP.v,c=$i('sciBc'),w=c&&c.clientWidth||300,h=c&&c.clientHeight||300,n=cl(v.span*k,D.SPAN[0],D.SPAN[1]);if(px!=null&&!v.fol){v.x+=(px-w/2)*(v.span-n)/w;v.d+=(py-h/2)*(v.span-n)/w}v.span=n;SMAP.lim();SMAP.big(true)},
 lim(){const v=SMAP.v;v.d=cl(v.d,0,PHYSDATA.EARTH_R_M);if(!Number.isFinite(v.x))v.x=S.x},
 big(fast){const c=SCI.cv('sciBc');if(!c)return;const v=SMAP.v;if(v.fol){v.x=S.x;v.d=Math.max(0,S.depth)}SMAP.show(c,v.x,v.d,v.span,true,fast===true)},
 name(o){return o.k==='o'?TR(o.o)+', '+fk(o.m):o.k==='c'?TR(CAV.T[o.t].n):o.ok?TR(o.t==='gas'?'Gázmező':'Olajmező'):TR(o.t==='gas'?L('Feltételezett gázmező','Suspected gas field'):L('Feltételezett olajmező','Suspected oil field'))},
 info(){const e=$i('sciMi');if(!e)return;const o=SMAP.sel;if(!o){e.textContent='';return}const dx=o.x-S.x,dd=o.d-S.depth;
  e.textContent=SMAP.name(o)+' · '+DPT.fmt(Math.round(o.d))+' · '+SMAP.way(dx,dd)},
 way(dx,dd){const a=Math.round(Math.abs(dx)),b=Math.round(Math.abs(dd)),t=[];if(a)t.push(DPT.fmt(a)+' '+TR(dx<0?L('balra','to the left'):L('jobbra','to the right')));if(b)t.push(DPT.fmt(b)+' '+TR(dd<0?L('feljebb','higher'):L('mélyebben','deeper')));return t.join(', ')},
 pick(px,py){const c=$i('sciBc');if(!c)return;const v=SMAP.v,w=c.clientWidth,h=c.clientHeight,s=w/v.span;let b=null,q=Infinity;for(const o of SMAP.OB){const dx=w/2+(o.x-v.x)*s-px,dy=h/2+(o.d-v.d)*s-py,e=Math.hypot(Math.max(0,Math.abs(dx)-o.a*s),Math.max(0,Math.abs(dy)-o.b*s));if(e<=D.TAP_PX&&e<q){q=e;b=o}}SMAP.sel=b;SMAP.info();SMAP.big()},
 bind(e){const c=e.querySelector('#sciBc'),P=SMAP.P,at=q=>{const r=c.getBoundingClientRect();return[q.clientX-r.left,q.clientY-r.top]};let mv=0,d0=0;
  e.addEventListener('click',q=>{const b=q.target.closest&&q.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;if(a==='x')SMAP.close();else if(W.ORECU&&ORECU.click(b));else if(a==='tips'){const l=$i('smLg');if(l)l.hidden=true;OREGU.again()}else if(a==='leg'){const l=$i('smLg');if(l){l.hidden=!l.hidden;b.setAttribute('aria-expanded',String(!l.hidden))}}else if(a==='in')SMAP.zoom(1/D.ZOOM);else if(a==='out')SMAP.zoom(D.ZOOM);else{SMAP.v.fol=true;SMAP.big()}});
  c.addEventListener('pointerdown',q=>{q.preventDefault();P[q.pointerId]=at(q);const k=Object.keys(P);mv=k.length>1?99:0;if(k.length===2)d0=Math.hypot(P[k[0]][0]-P[k[1]][0],P[k[0]][1]-P[k[1]][1]);try{c.setPointerCapture(q.pointerId)}catch(z){}});
  c.addEventListener('pointermove',q=>{const o=P[q.pointerId];if(!o)return;const n=at(q),k=Object.keys(P),v=SMAP.v;if(k.length===1){const dx=n[0]-o[0],dy=n[1]-o[1];mv+=Math.hypot(dx,dy);if(mv<6)return;const s=v.span/Math.max(1,c.clientWidth);v.fol=false;v.x-=dx*s;v.d-=dy*s;P[q.pointerId]=n;SMAP.lim();SMAP.big(true)}
   else if(k.length===2){P[q.pointerId]=n;const a=P[k[0]],b=P[k[1]],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(d0>8&&d>8)SMAP.zoom(d0/d,(a[0]+b[0])/2,(a[1]+b[1])/2);d0=d}});
  const up=q=>{if(!P[q.pointerId])return;const p=at(q);delete P[q.pointerId];if(q.type==='pointerup'&&mv<6)SMAP.pick(p[0],p[1])};c.addEventListener('pointerup',up);c.addEventListener('pointercancel',up);
  c.addEventListener('wheel',q=>{q.preventDefault();const p=at(q);SMAP.zoom(q.deltaY>0?1.15:1/1.15,p[0],p[1])},{passive:false})},
 frame(dt){if(!(dt>0))return;ts-=dt;if(ts<=0){ts=D.SCAN_S;SMAP.scan()}if(!SMAP.open_)return;if(typeof tab!=='undefined'&&tab!==0||!SMAP.on()){SMAP.close();return}tv-=dt;if(tv<=0&&SMAP.o.t&&SMAP.B[1]){tv=D.LIVE_S;const c=SCI.cv('sciBc'),v=SMAP.v;if(c&&!SMAP.lag&&SMAP.B[1].s>0)SMAP.blit(c,SMAP.B[1],v.x,v.d,v.span,true)}
  tb-=dt;if(SMAP.lag)tb=Math.min(tb,D.DRAG_MS/1000);if(tb<=0){tb=D.DRAW_S;SMAP.big();if(SMAP.sel)SMAP.info()}if(W.ORECU)ORECU.tick(dt)}
};
W.SMAP=SMAP;
if(W.on)on('frame',dt=>{try{SMAP.frame(dt)}catch(e){if(W.DBG)DBG.err='scimap: '+(e.message||e)}});
if(typeof document!=='undefined'&&document.addEventListener)document.addEventListener('keydown',e=>{if(e.key==='Escape'&&SMAP.open_){SMAP.close();e.stopPropagation()}},true);
})(typeof window!=='undefined'?window:globalThis);
