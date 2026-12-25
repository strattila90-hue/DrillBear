/* js/rig.js – SG-3: a fúrótorony magától fúr és olajat keres (v7.66). A játékosnak csak fúrószárat kell vennie, találat után pedig
   logisztikát; onnantól óránként fix bevételt hoz. Számok data/sg3.js, képletek core/game/sg3.js, rajz render/sg3.js, stílus ui/screens/sg3.css.
   Valós idő szerint megy, kikapcsolt játéknál is. S.rg = {lv, d, p, inv, od, oil, lg, t, sum}: toronyszint (csak rajz), mélység, lenti szárak
   betűi (a, s, t: régi csőtípusok), raktár, az olaj mélysége, megvan-e, van-e logisztika, utolsó elszámolás (ms), összes bevétel.
   A régi mentések többi mezője érintetlen marad. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('rig');
const D=W.SG3DATA,C=W.SG3C,TYPES=['s','a','t'],L=(hu,en)=>W.I18N&&I18N.lang!=='hu'?en:hu,$=id=>document.getElementById(id);
const say=k=>{const t=L(D.TX[k][0],D.TX[k][1]);try{msg(t,1)}catch(e){}try{toast(t)}catch(e){}};
const snd=(f,s)=>{try{beep(f,s,.05,'triangle')}catch(e){}};
let was=false,ref=null,pt=0,ut=0,uk='';
const RIG={hit:null,isOpen:false,vis:false,
 st(){const g=S.rg=(S.rg&&typeof S.rg==='object'&&!Array.isArray(S.rg))?S.rg:{},n=(k,a,b,d)=>{g[k]=typeof g[k]==='number'&&isFinite(g[k])?Math.min(b,Math.max(a,g[k])):d};
  n('lv',1,D.NAMES.length,1);g.lv|=0;if(typeof g.p!=='string')g.p='';else if(g.p.length>D.PIPE_MAX||/[^ast]/.test(g.p))g.p=g.p.replace(/[^ast]/g,'').slice(0,D.PIPE_MAX);
  n('d',0,g.p.length*D.PIPE_M,0);if(!g.inv||typeof g.inv!=='object')g.inv={};for(let i=0;i<3;i++){const k=TYPES[i],v=+g.inv[k];g.inv[k]=v>0&&isFinite(v)?Math.min(1e5,Math.floor(v)):0}
  n('od',D.OIL_MIN,D.OIL_MAX,0);if(!g.od)g.od=C.oil(W.GEO?GEO.ens().seed:0);g.oil=g.oil?1:0;g.lg=g.oil&&g.lg?1:0;n('t',0,1e15,Date.now());n('sum',0,1e18,0);return g},
 // v7.67: a torony csak az indulási oldalon áll (js/farside.js); a túloldalról is tovább fúr és fizet. lvl(): a rajzolt szint, 0 = nincs itt
 here(){return !(W.FAR&&FAR.side())},
 lvl(){return RIG.here()?RIG.st().lv|0:0},
 name(){return D.NAMES[RIG.st().lv-1]},
 stock(g){return g.inv.s+g.inv.a+g.inv.t},
 // a legközelebbi olajig még hány szár kellhet (a legmélyebb lehetséges olajhoz mérve)
 need(g){return Math.max(0,Math.ceil(D.OIL_MAX/D.PIPE_M)-g.p.length-RIG.stock(g))},
 phase(g){return g.lg?'pay':g.oil?'oil':RIG.stock(g)||g.d<g.p.length*D.PIPE_M-1e-6?'drill':'stop'},
 // van-e teendő a toronynál (js/bldgo.js)
 todo(){if(!RIG.here())return false;const g=RIG.st(),p=RIG.phase(g);return p==='oil'&&S.cash>=D.LOG_FT||p==='stop'&&S.cash>=D.PIPE_FT*D.PACK[0]},
 buy(n){const g=RIG.st();n=Math.min(n|0,RIG.need(g));if(g.oil||!(n>0))return false;const c=n*D.PIPE_FT;if(S.cash<c){say('POOR');return false}
  RIG.step();S.cash-=c;g.inv.s+=n;snd(520,.05);RIG.save();return true},
 logistics(){const g=RIG.st();if(!g.oil||g.lg)return false;if(S.cash<D.LOG_FT){say('POOR');return false}S.cash-=D.LOG_FT;g.lg=1;g.t=Date.now();pt=0;snd(660,.15);say('LOG');RIG.save();return true},
 take(g,n){let q='';for(let i=0;i<3;i++){const k=TYPES[i],m=Math.min(n,g.inv[k]);g.inv[k]-=m;n-=m;q+=k.repeat(m)}g.p=q+g.p},
 // elszámolás az utolsó időbélyeg óta: fúrás vagy bevétel
 step(){const g=RIG.st(),now=Date.now();if(ref!==g){ref=g;was=false}/* másik mentés */
  if(g.lg){if(now>=g.t&&now-g.t<D.PAY_S*1e3)return;const p=C.pay(g.t,now);g.t=p.t;if(p.ft>0){S.cash+=p.ft;g.sum+=p.ft;if(W.CTR)CTR.add(p.ft)}return}
  if(g.oil){g.t=now;return}
  const r=C.drill(g.d,g.p.length,RIG.stock(g),g.od,(now-g.t)/1e3,W.CREW?CREW.core():1),run=r.d>g.d;g.t=now;if(r.used>0)RIG.take(g,r.used);g.d=r.d;
  if(r.oil){g.oil=1;was=false;snd(110,.6);say('FIND');RIG.save()}else if(r.out&&(run||was)){was=false;say('OUT')}else was=run&&!r.out},
 save(){try{save()}catch(e){}},
 // ---- kártya
 html(){const g=RIG.st(),p=RIG.phase(g),nm=v=>nf(v,0),bt=(cls,a,on,t,s)=>`<button type="button" class="du-btn du-btn--${cls}" data-a="${a}"${on?'':' disabled'}><span>${t}</span><b>${s}</b></button>`;
  const row=(a,b)=>`<div class="sgR"><span>${a}</span><b>${b}</b></div>`,st={drill:L('Fúr, olajat keres','Drilling, looking for oil'),stop:L('Áll: nincs fúrószár','Stopped: no drill pipe'),oil:L('Olajat talált!','It struck oil!'),pay:L('Olajat ad','Producing oil')}[p];
  let h=`<div class="shH"><b translate="no">SG-3</b><button type="button" class="du-btn du-btn--secondary du-btn--icon du-btn--compact shX" data-a="x" aria-label="${L('Bezár','Close')}">{i:close}</button></div><p class="sgS s-${p}">${st}</p>`;
  h+=p==='pay'?`<div class="sgN"><b>${ft(D.HOUR_FT)}</b><small>${L('óránként','every hour')}</small></div>`+row(L('Eddig hozott','Earned so far'),ft(g.sum))+row(L('Mélység','Depth'),nm(g.d)+' m')+`<p class="sgT">${L('Kikapcsolt játéknál is fizet, legfeljebb 24 óráig.','It also pays while the game is closed, for up to 24 hours.')}</p>`
   :`<div class="sgN"><b>${nm(g.d)} m</b><small>${L('mélyen','deep')}</small></div>`;
  if(p==='oil')h+=`<p class="sgT">${L('Szivattyú, tartály és teherautók települnek ide, és folyamatosan elviszik az olajat.','A pump, a tank and trucks settle here and keep hauling the oil away.')}</p>`+row(L('Bevétel óránként','Income per hour'),ft(D.HOUR_FT))+`<div class="sgB">${bt('primary','log',S.cash>=D.LOG_FT,L('Logisztika építése','Build logistics'),ft(D.LOG_FT))}</div>`;
  if(p==='drill'||p==='stop'){const n=RIG.need(g);h+=row(L('Fúrószár a raktárban','Drill pipe in stock'),nm(RIG.stock(g)))+`<div class="sgB">${n?D.PACK.filter((k,i)=>!i||k<=n).map((k,i)=>{const q=Math.min(k,n);return bt(i?'secondary':'primary','p'+q,S.cash>=q*D.PIPE_FT,'+'+q,ft(q*D.PIPE_FT))}).join(''):''}</div><p class="sgT">${n?L('Magától fúr, amíg van fúrószár, a játék bezárása után is.','It drills by itself while it has pipe, even after the game is closed.'):L('Van elég fúrószár a legmélyebb olajig is.','There is enough pipe for even the deepest oil.')}</p>`}
  return h},
 ui(){const e=$('rgP');if(!e)return;const h=RIG.html();if(h!==uk){uk=h;e.innerHTML=h}},
 open(){if(typeof document==='undefined'||!document.createElement||!RIG.here()||$('rgP'))return;try{if(W.SRF)SRF.close();if(W.STO)STO.close();if(W.SHD&&SHD.open)SHD.toggle(false)}catch(e){}
  const e=document.createElement('div');e.id='rgP';e.setAttribute('role','dialog');e.setAttribute('aria-label','SG-3');document.body.appendChild(e);RIG.isOpen=true;uk='';RIG.step();RIG.ui();
  e.addEventListener('click',q=>{q.stopPropagation();const b=q.target.closest&&q.target.closest('[data-a]');if(!b||b.disabled)return;const a=b.getAttribute('data-a');if(a==='x')return RIG.close();if(a==='log')RIG.logistics();else RIG.buy(+a.slice(1));RIG.ui()})},
 close(){RIG.isOpen=false;const e=$('rgP');if(e)e.remove()},
 frame(dt){if(typeof S==='undefined'||W.INTRO&&INTRO.on)return;pt+=dt;if(pt>=.1){pt=0;RIG.step()}
  if(!RIG.isOpen)return;if(typeof tab!=='undefined'&&tab!==0||$('mm')||!RIG.here())return RIG.close();ut+=dt;if(ut>=.5){ut=0;RIG.ui()}}
};
W.RIG=RIG;
if(W.on){const E=(n,e)=>{if(W.DBG)DBG.err=n+': '+(e.message||e)};
 on('frame',dt=>{try{RIG.frame(dt>0?dt:0)}catch(e){E('rig',e)}})}
// koppintás a toronyra
if(typeof document!=='undefined'&&document.addEventListener){let x0=0,y0=0,t0=0;
 document.addEventListener('pointerdown',e=>{t0=e.target&&e.target.id==='cv'?Date.now():0;x0=e.clientX;y0=e.clientY},true);
 document.addEventListener('pointerup',e=>{const H=RIG.hit;if(!t0||!H||!e.target||e.target.id!=='cv'||Date.now()-t0>600||Math.hypot(e.clientX-x0,e.clientY-y0)>9)return;if(W.ZM&&(ZM.t>1||ZM.z>1.02)||W.LOOK&&LOOK.busy())return;
  const r=e.target.getBoundingClientRect(),a=e.clientX-r.left,b=e.clientY-r.top,ax=W.DESK?DESK.pt(a):a,by=W.DESK?DESK.pt(b):b,q=W.LOOK?LOOK.map(ax,by):[ax,by];if(q[0]>=H.x&&q[0]<=H.x+H.w&&q[1]>=H.y&&q[1]<=H.y+H.h)RIG.open()},true)}
})(typeof window!=='undefined'?window:globalThis);
