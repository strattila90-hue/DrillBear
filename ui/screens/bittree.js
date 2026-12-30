/* DrillBear™ – v8.25: a Műhely Fúrófej füle (BTR): a tíz fej növekvő sorban egy sínen, húzással, csúszkával vagy koppintással; alatta a kiválasztott fej adatai és egyetlen gomb.
   A vásárlás, javítás, csere a js/bits.js (BIT) és a js/blueprint.js (BP) dolga. Lapozáskor csak a sín csúszik és az adatok cserélődnek, a lap nem épül újra.
   Rajzok: assets/ws/f1…f10.webp, számok: data/wsparts.js TREE, stílus: ui/screens/bittree.css. Terv: docs/TERV_muhely3.md. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('bittree');
const D=W.WSPART.TREE,L=(hu,en)=>{try{return W.I18N&&I18N.lang!=='hu'?en:hu}catch(e){return hu}},ic=n=>W.ICN?ICN(n):'',cl=(v,a,b)=>v<a?a:v>b?b:v;
const nm=t=>HD[t][0].replace(/ \([^)]*\)$/,''),mpa=t=>nf(HD[t][1])+' MPa',WORD={on:['Felszerelve','Installed'],own:['Megvan','Owned'],can:['Vehető','Available'],next:['Következő','Next'],late:['Később','Later']};
let dr=null,moved=false;
const BTR={i:null,// a kiválasztott fej; null: a felszerelt
 cur(){return BTR.i==null?S.hf:cl(BTR.i|0,0,HD.length-1)},
 // a legkevésbé kopott tartalék a t. szintből (a raktár sorszáma), vagy -1
 spare(t){let b=-1;for(let k=0;k<S.hs.length;k++)if(S.hs[k][0]===t&&(b<0||S.hs[k][1]<S.hs[b][1]))b=k;return b},
 count(t){let n=0;for(const e of S.hs)if(e[0]===t)n++;return n},
 st(t){return t===S.hf?'on':BTR.spare(t)>=0?'own':t<=S.u.f?'can':t===S.u.f+1?'next':'late'},
 // az első olyan réteg teteje, amelyet a fej már nem bont (m); ha mindet bontja, a Föld közepe
 reach(t){for(let k=0;k<LY.length;k++)if(HR[k]>HD[t][1])return LY[k][1];return LY[LY.length-1][2]},
 sub(t){const s=BTR.st(t);return{on:L('Ez van a gépen.','This one is on the machine.'),own:L('Raktáron van, felszerelhető.','In storage, ready to fit.'),can:L('Ezt már ismered, vehetsz belőle tartalékot.','You know this one; you can buy a spare.'),
  next:L('Ez a következő fejlesztés.','This is the next upgrade.'),late:L('Előbb '+(t===5?'az':'a')+' {0}. szint kell hozzá.','Level {0} has to come first.').replace('{0}',t)}[s]},
 rows(t){const k=BTR.spare(t),w=t===S.hf?S.hw:k>=0?S.hs[k][1]:null,left=BIT.life(t)*(1-(w||0)/100);
  return[[L('Legkeményebb kőzet','Hardest rock'),mpa(t)],[L('Eddig a mélységig jó','Good down to'),DPT.fmt(BTR.reach(t))],
   [w==null?L('Élettartam','Service life'):L('Hátralévő élettartam','Life left'),(w==null?'':Math.round(100-w)+'%, ')+DPT.fmt(left)],[L('Tartalék','Spares'),BTR.count(t)+' '+L('db','pcs')]]},
 // egyetlen fő gomb, a helyzethez igazodva
 act(t,b){const s=BTR.st(t),c=S.cash;if(s==='next'){const q=BP.info('f',b);return WSP.needs(q)+WSP.btn(q.can,'BTR.up()',L('Fejlesztés','Upgrade'),q.price)+q.why}
  if(s==='late')return'';let h='';
  if(s==='on'&&S.hw>.5){const p=BIT.rc();h=WSP.btn(b&&c>=p,'BIT.repair(-1)',L('Javítás','Repair'),p)}
  else if(s==='own')h=WSP.btn(b,`BTR.fit(${BTR.spare(t)})`,L('Felszerel','Fit'));
  else h=BTR.spareBtn(t,b);
  return h+(b?'':`<p class="mwM">${L('Csere, javítás és vásárlás csak a bázison.','Swapping, repair and buying only at base.')}</p>`)},
 spareBtn(t,b){const p=BIT.price(t),full=S.hs.length>=BIT.MAX;return WSP.btn(b&&!full&&S.cash>=p,`BIT.buy(${t})`,full?L('A raktár tele','Storage is full'):L('Tartalék fej','Spare bit'),full?null:p,1)},
 // a felszerelt fejnél: a két változat (v8.00 döntés), és mi a következő
 variant(b){if(!W.BCH||BCH.open()<1)return'';const e=BUILDD.LIST[0],c=BCH.st().c[0];
  return`<div class="btO" role="group" aria-label="${L('Változat','Variant')}">${e.OPT.map((o,j)=>`<button class="du-ctl ${c===j+1?'sel':b&&!c?'ntf':''}" aria-pressed="${c===j+1}" ${b?'':'disabled'} onclick="BCH.pick(0,${j+1})"><b>${o.n}</b>${o.FX.map(f=>`<small>${f[0]}</small>`).join('')}</button>`).join('')}</div>`},
 next(b){const n=S.u.f+1;if(n>=HD.length||BTR.st(n)!=='next')return'';const q=BP.info('f',b);
  return`<button class="du-ctl btN${q.can?' ntf':''}" onclick="BTR.go(${n})"><img src="${WSP.src('f',n)}" alt=""><span><small>${L('Következő','Next')}</small><b>${nm(n)}</b></span><span class="btP">${WSP.price(q.price)}</span></button>`},
 info(t,b){const on=t===S.hf;return WSP.rows(BTR.rows(t))+(on?BTR.variant(b)+BTR.next(b):'')+BTR.act(t,b)},
 head(t){return WSP.head(nm(t),BTR.sub(t),WSP.link(L('Részletek','Details'),"BP.more('f')"))},
 html(b){const t=BTR.cur(),q=BP.info('f',b);
  return`<section class="btT" style="--p:${t}"><div class="btH">${BTR.head(t)}</div><div class="btR" onpointerdown="BTR.grab(event)"><div class="btB"><i style="--n:${S.u.f}"></i></div>${HD.map((h,n)=>{const s=BTR.st(n);
   return`<button class="du-ctl btI ${s}${n===t?' cur':''}${s==='next'&&q.can?' ntf2':''}" style="--n:${n}" onclick="BTR.tap(${n})" aria-label="${n+1}. ${nm(n)}, ${L(...WORD[s])}"><span class="wpa">${WSP.img('f',n,'wpcur')}${n===S.hf?WSP.fx('f',n):''}</span><s>${n+1}</s><em>${L(...WORD[s])}</em></button>`}).join('')}</div>
  <input class="btS" type="range" min="1" max="${HD.length}" step="1" value="${t+1}" aria-label="${L('Fúrófejek','Drill bits')}" oninput="BTR.go(this.value-1)"></section><section class="btF mwR">${BTR.info(t,b)}</section>`},
 go(n){n=cl(n|0,0,HD.length-1);BTR.i=n;const r=document.querySelector&&document.querySelector('.btT');if(!r||!r.querySelector)return view();
  const b=base();r.style.setProperty('--p',n);r.classList.remove('dr');r.querySelector('.btH').innerHTML=BTR.head(n);document.querySelector('.btF').innerHTML=BTR.info(n,b);const sl=r.querySelector('.btS');if(+sl.value!==n+1)sl.value=n+1;
  r.querySelectorAll('.btI').forEach((e,k)=>e.classList.toggle('cur',k===n))},
 tap(n){if(moved){moved=false;return}BTR.go(n)},
 up(){BTR.i=null;BP.sel='f';BP.buy()},
 fit(k){BTR.i=null;BIT.install(k)},
 // húzás: a sín követi az ujjat, elengedve a legközelebbi fejre áll (kis lendülettel)
 grab(e){if(e.button>0||dr)return;const r=e.currentTarget.parentNode,it=r.querySelector('.btI');moved=false;dr={r,w:Math.max(1,it.getBoundingClientRect().width),x:e.clientX,p:BTR.cur(),q:BTR.cur(),t:e.timeStamp,v:0};
  window.addEventListener('pointermove',BTR.drag);window.addEventListener('pointerup',BTR.drop);window.addEventListener('pointercancel',BTR.drop)},
 drag(e){if(!dr)return;const dx=e.clientX-dr.x;if(!moved&&Math.abs(dx)<D.TAP_PX)return;moved=true;const q=cl(dr.p-dx/dr.w,-.4,HD.length-.6),dt=Math.max(1,e.timeStamp-dr.t)/1e3;dr.v=(q-dr.q)/dt;dr.q=q;dr.t=e.timeStamp;dr.r.classList.add('dr');dr.r.style.setProperty('--p',q.toFixed(3))},
 drop(){window.removeEventListener('pointermove',BTR.drag);window.removeEventListener('pointerup',BTR.drop);window.removeEventListener('pointercancel',BTR.drop);const q=dr;dr=null;if(!q||!moved)return;setTimeout(()=>{moved=false},0);BTR.go(Math.round(q.q+cl(q.v*D.FLING,-1,1)))},
 // Részletek: a két változat, a bontható rétegek, a raktár és az új tartalék
 more(b){const t=BTR.cur(),dis=b?'':'disabled',B=(on,fn,l)=>`<button class="du-btn du-btn--secondary du-btn--compact" ${on?'':'disabled'} onclick="${fn}">${l}</button>`;
  return`<h3>${nm(t)}</h3><p>${L('Ezeket a rétegeket bontja:','It cuts these layers:')}</p><ul class="btL">${LY.map((l,k)=>`<li class="${HR[k]<=HD[t][1]?'hv':'mi'}"><i style="background:${l[4]}"></i><span>${l[0].split(' (')[0]}</span><b>${nf(HR[k])} MPa</b></li>`).join('')}</ul>`+
   (t<=S.u.f?BTR.spareBtn(t,b):'')+`<h3>${L('Fúrófej-raktár','Bit storage')} <small>${S.hs.length}/${BIT.MAX}</small></h3>`+(S.hs.length?`<ul class="btW">${S.hs.map((e,k)=>{const c=BIT.rp(e[0],e[1]);
    return`<li><img src="${WSP.src('f',e[0])}" alt=""><span><b>${nm(e[0])}</b><small>${L('Kopás','Wear')} ${nf(e[1],0)}%</small></span><div>${B(b,`BTR.fit(${k})`,L('Felszerel','Fit'))}${e[1]>0?B(b&&S.cash>=c,`BIT.repair(${k})`,`<span>${L('Javít','Repair')}</span> <b>${WSP.price(c)}</b>`):''}${B(b,`BIT.sell(${k})`,L('Elad','Sell'))}</div></li>`}).join('')}</ul>`:`<p>${L('A raktár üres.','Storage is empty.')}</p>`)+
   (W.BCH?BCH.html(0,1):'')}
};
W.BTR=BTR;
})(typeof window!=='undefined'?window:globalThis);
