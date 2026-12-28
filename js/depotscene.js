// Drill Up – depó: a kattintható jelenet találati listája (DX.hits, DX.hit) és a korlátlan szintű fejlesztések felülete
// (látható csempesor + előugró ablak). A jelenetet az izometrikus dioráma rajzolja (js/hd2ddepot.js).
// Önálló modul: hiányában a depó nézete fejlesztő csempék nélkül is működik.
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('depotscene');
const L=(hu,en)=>{try{return W.I18N&&I18N.lang!=='hu'?en:hu}catch(e){return hu}};
const NAMES={s:'Depó kapacitás',b:'Szállítószalag',v:'Vagonok',m:'Mozdony'},ICON={s:'{i:crane}',b:'{i:gear}',v:'{i:wagon}',m:'{i:loco}'};
const money=v=>{try{return ft(v)}catch(e){return String(Math.round(v))+' Ft'}};
const SHORT_FT=1e7;   // a csempén e fölött rövid alak („210 Mrd Ft”), hogy kiférjen
const moneyS=v=>{try{return v>=SHORT_FT&&W.GL&&GL.fm?GL.fm(v):money(v)}catch(e){return money(v)}};
const vt=(k,v)=>{try{return k==='s'?fk(v):k==='v'?fk(v)+'/út':k==='b'?nf(v)+' kg/s':nf(v)+' mp/kör'}catch(e){return String(v)}};
const MAXLV=19;
// v6.05 D2: Dioráma módban a dioráma mini-modellje az ikon (depó: konténerek, szalag: törő, kocsi, mozdony); különben az emoji
const pic=k=>{try{return(W.HDEP&&HDEP.ico&&HDEP.ico(k==='m'?'l':k,DEP.lvl('m')))||ICON[k]}catch(e){return ICON[k]}};const DX={hits:[],err:null,openK:null,t:0};
function price(k){const l=DEP.lvl(k);return DEP.pAt(k,l+1)}
DX.hit=function(px,py){let best=null;for(const r of DX.hits){if(px>=r.x&&px<=r.x+r.w&&py>=r.y&&py<=r.y+r.h&&(!best||r.z>best.z))best=r}return best&&best.k};
// koppintás a vászonra
document.addEventListener('click',e=>{const c=e.target;if(!c||c.id!=='dpc'&&c.id!=='dp2')return;const r=c.getBoundingClientRect(),zx=(c.clientWidth||r.width)/(r.width||1),zy=(c.clientHeight||r.height)/(r.height||1),k=DX.hit((e.clientX-r.left)*zx,(e.clientY-r.top)*zy);/* CSS zoom (nagy kijelző) mellett is a rajz koordinátája */if(k)DX.open(k)},false);

// ---------- fejlesztő felület: látható csempesor + előugró ablak ----------
DX.can=k=>DEP.gain(k)&&S.cash>=price(k)&&!(W.FREEZE&&FREEZE.DEPOT);
// egy mérőgomb: maga a gomb telik alulról (pct 0..1), középen a rajz, rajta a felirat; zöld, ha fejleszthető. Az ár és a részletek a koppintásra nyíló ablakban.
DX.btn=(k,act,fid,pct,ic,name,sid,sub)=>`<button class="du-tile${k&&DX.can(k)?' ntf':''} upT${k&&DX.can(k)?' ok':''}"${k?` id="up_${k}"`:''} onclick="${act}"><s class="fl"${fid?` id="${fid}"`:''} style="height:${(Math.max(0,Math.min(1,pct||0))*100).toFixed(1)}%"></s><span class="ic">${ic}</span><b>${name}</b><span class="vv"${sid?` id="${sid}"`:''}>${sub}</span></button>`;
DX.lvT=k=>{const l=DEP.lvl(k);return l>=MAXLV?'MAX':'Lv '+(l+1)};
function tile(k){const m=k==='m'&&W.DUI;return DX.btn(k,`DX.open('${k}')`,'',(DEP.lvl(k)+1)/(MAXLV+1),pic(k),NAMES[k].replace(/ószalag$/,L('ó\u00ADszalag','ószalag')),m?'dtTt':'',m?DUI.train():DX.lvT(k))}
// a Depó kapacitása a jelenet fölötti gomb (js/depotui.js); itt a szalag, a vagonok és a mozdony
DX.strip=function(){try{return`<div class="upS" id="upS">${['b','v','m'].map(tile).join('')}</div>`}catch(e){return''}};
function modal(k){
 const l=DEP.lvl(k),B=DEP.BLD[k],can=DEP.gain(k),p=price(k),ok=can&&S.cash>=p,atBase=typeof base==='function'?base():true;
 let st='',pre='';for(let i=1;i<=3;i++){const n=l+i;if(n>MAXLV)break;pre+=`<div class="upR"><span>Lv ${n+1}</span><b>${vt(k,DEP.vAt(k,n))}</b><span>${money(DEP.pAt(k,n))}</span></div>`}
 return`<div class="upBox"><button class="du-btn du-btn--secondary du-btn--icon du-btn--compact upX" onclick="DX.close()">{i:close}</button><div class="upH">${pic(k)} <b>${NAMES[k]}</b> <u>Lv ${l+1}</u></div><div class="mu">${B.d}</div>
 <div class="upV"><div><small>Most</small><b>${vt(k,DEP.vAt(k,l))}</b></div>${W.FREEZE&&FREEZE.DEPOT?'':`<div class="arr">{i:arr}</div><div class="nx"><small>Lv ${l+2}</small><b>${can?vt(k,DEP.vAt(k,l+1)):'–'}</b></div>`}</div>
 ${W.FREEZE&&FREEZE.DEPOT?'':`<div class="mu">Ár: <b>${can?money(p):'–'}</b> · pénzed: ${money(S.cash)}</div>`}
 ${W.FREEZE&&FREEZE.DEPOT?'<div class="mu"><b>'+FREEZE.TXT.LOCK+'</b></div>':`<div class="row"><button class="du-btn du-btn--primary b${ok&&atBase?' ntf':''}" ${ok&&atBase?'':'disabled'} onclick="DEP.upgrade('${k}')">{i:arrU} +1 szint</button><button class="du-btn du-btn--secondary b g" ${ok&&atBase?'':'disabled'} onclick="DEP.upgradeMax('${k}',100)">{i:arrU}{i:arrU} Amennyire telik</button></div>`}
 ${W.FREEZE&&FREEZE.DEPOT?'':!atBase?'<div class="mu bad">Fejleszteni csak a bázison lehet ({i:home}).</div>':!can?'<div class="mu"><b>MAX</b> – elérted a legmagasabb szintet (Lv 20).</div>':ok?'':'<div class="mu bad">Nincs elég pénzed a következő szinthez.</div>'}
 ${pre&&!(W.FREEZE&&FREEZE.DEPOT)?`<div class="upP"><small>Következő szintek</small>${pre}</div>`:''}${k==='s'&&(st=DEP.stockHtml())?`<div class="upP">${st}</div>`:''}</div>`}
const byId=id=>{try{return document.getElementById?document.getElementById(id):document.querySelector('#'+id)}catch(e){return null}};
DX.open=function(k){if(!DEP.BLD[k])return;DX.openK=k;try{let m=byId('upM');if(!m&&document.createElement){m=document.createElement('div');m.id='upM';m.className='upM';if(m.addEventListener)m.addEventListener('click',e=>{if(e.target===m)DX.close()});document.body.appendChild(m)}if(m){m.innerHTML=modal(k);m.style.display='flex'}}catch(e){DX.err='open: '+e.message}};
DX.close=function(){DX.openK=null;try{const m=byId('upM');if(m)m.style.display='none'}catch(e){}};
DX.refresh=function(){try{if(DX.openK){const m=byId('upM');if(m&&m.style.display!=='none')m.innerHTML=modal(DX.openK)}const s=byId('upS');if(s)s.outerHTML=DX.strip()}catch(e){}};
W.DX=DX;
})(typeof window!=='undefined'?window:globalThis);
