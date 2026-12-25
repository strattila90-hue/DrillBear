/* Drill Up – 3. fázis: fúrófej-kopás, javítás, csere, tartalék fúrófejek raktára.
   Állapot: S.hw = a felszerelt fej kopása (0–100%), S.hf = a felszerelt fej szintje (= S.u.f), S.hs = raktár [[szint, kopás], ...]. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('bits');
const MAXS=8,LIFE=[600,1200,2000,3000,8000,25000,80000,3e5,1e6,4e6]; // egy új fej élettartama méterben, kényelmes (r≈0,3) terhelésnél
const RESC_W=60; // végső tartalék: ennyi kopásra élezi vissza a műhely ingyen a teljesen elkopott fejet, ha a javítás semmiből sem fizethető
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
if(W.Save)Save.addMig(4,o=>{o.u=o.u&&typeof o.u==='object'?o.u:{};o.hf=Number.isInteger(o.u.f)?o.u.f:0;if(typeof o.hw!=='number')o.hw=0;if(!Array.isArray(o.hs))o.hs=[]});
const price=t=>Math.max(15000,Math.round((HD[t][2]||0)*.5));
const repairPrice=(t,w)=>Math.round(price(t)*.6*w/100);
const BIT={
 cap(){return HD[S.u.f][1]*(1-.35*Math.pow(S.hw/100,1.5))},
 spd(){return W.GM?GM.wearSpd(S.hw):1-.45*Math.pow(S.hw/100,1.5)}, // 50%-ig nincs lassulás, 50–80% enyhe, 80% fölött erős (geomech.js)
 broken(){return S.hw>=100},
 life(t){return LIFE[t]},
 // kopás: kemény kőzetben (r közel 1) ~9x gyorsabb, mint r=0,3-nál (ott az élettartam = LIFE); puha kőzetben ~0,45x
 wear(dist,L){const r=Math.min(1.2,HR[LY.indexOf(L)]/HD[S.u.f][1]),before=S.hw;S.hw=Math.min(100,S.hw+dist*100/LIFE[S.u.f]*(.12+1.6*r*r)/.264);
  if(before<75&&S.hw>=75){msg('{i:nut} A fúrófej 75%-ban kopott – cseréld vagy javítsd a bázison.');if(W.beep)beep(900,.15,.1)}
  if(before<90&&S.hw>=90){msg('{i:warn} A fúrófej 90%-ban kopott! Hamarosan eltörik.');if(W.alarm3)alarm3()}
  if(S.hw>=100&&before<100)msg('{i:nut} A fúrófej elkopott – a fúrás leáll. Menj haza cserélni ({i:home}).')},
 stop(){S.st='idle';S.mode='';if(W.scr)scr(.4,900,200,.5);if(!S.log[0]||!/elkopott/.test(S.log[0]))msg('{i:nut} Elkopott fúrófej: fúrni nem lehet. Haladni a kész járatokban és a {i:home} hazatérés még működik.')},
 line(){const w=S.hw;return`<div class="mu">Kopás: <b class="${w>=90?'bad':''}">${nf(w,1)}%</b> · hatás: határ ${Math.round(BIT.cap())} MPa, sebesség ${Math.round(BIT.spd()*100)}%</div><div class="lad">${lad(1-w/100,0)}</div>`},
 // ---------- műhely ----------
 ok(){if(!base()){toast('{i:nut} A fúrófejet csak a bázison lehet cserélni.');return false}return true},
 buy(t){if(!BIT.ok())return;if(S.hs.length>=MAXS)return toast('A fúrófej-raktár tele van ('+MAXS+').');const p=price(t);if(S.cash<p)return toast('Nincs elég pénzed.');S.cash-=p;S.hs.push([t,0]);view()},
 install(i){if(!BIT.ok())return;const b=S.hs[i];if(!b)return;S.hs[i]=[S.hf,S.hw];S.u.f=b[0];S.hf=b[0];S.hw=b[1];msg('{i:nut} Fúrófej cserélve: '+HD[S.u.f][0]+' ('+nf(S.hw,0)+'% kopás).');if(W.clank)clank(.6);view()},
 rc(){return repairPrice(S.hf,S.hw)},   // a felszerelt fej javításának ára (gyorsszerviz)
 repair(i){if(!BIT.ok())return;const b=i<0?[S.hf,S.hw]:S.hs[i];if(!b||b[1]<=0)return;const c=repairPrice(b[0],b[1]);if(S.cash<c)return toast('Nincs elég pénzed.');S.cash-=c;if(i<0)S.hw=0;else b[1]=0;if(W.hiss)hiss(.2);view()},
 // a felszerelt teljesen elkopott fej ára (a kötbér ennyi pénzt meghagy, js/contract.js)
 full(){return repairPrice(S.hf,100)},
 // v7.59: elkopott fejjel nem lehet fúrni, tehát pénzt sem keresni – a bázison a műhely ingyen megélezi, ha a pénz, az eladatlan készlet és a tartalék fejek együtt sem fedezik a javítást
 rescue(){if(!(S.hw>=100)||S.st!=='idle'||!(S.depth<=.01)||!base())return false;const c=repairPrice(S.hf,S.hw);if(S.cash>=c)return false;
  if(S.hs.some(b=>b[1]<RESC_W))return false;for(const n in S.cg)if(S.cg[n]>1)return false;for(const n in S.fin)if(S.fin[n]>0)return false;if(W.DEP&&(DEP.job||DEP.worth()+S.cash>=c))return false;
  S.hw=RESC_W;msg('{i:nut} A műhely ingyen megélezte az elkopott fúrófejet, hogy újra fúrni tudj.');return true},
 sell(i){if(!BIT.ok())return;const b=S.hs[i];if(!b)return;S.cash+=Math.round(price(b[0])*.4*(1-b[1]/100));S.hs.splice(i,1);view()},
 afterBuy(k){if(k!=='f')return;if(S.hs.length<MAXS)S.hs.push([S.hf,S.hw]);S.hf=S.u.f;S.hw=0}, // a régi fej a raktárba kerül
 reset(){S.hf=0;S.hw=0},
 html(){const b=base(),dis=b?'':'disabled',t=S.hf,w=S.hw;
  let h=`<div class="card">{i:nut} <b>Fúrófej-raktár</b> ${W.LVB?LVB.html({lv:S.hs.length,max:MAXS,tag:(W.I18N&&I18N.lang!=='hu'?'spare bits':'tartalék fej'),k:S.hs.length?'ok':'warn'}):`<span class="mu">(${S.hs.length}/${MAXS})</span>`}${b?'':'<div class="mu bad">Csere, javítás és vásárlás csak a bázison.</div>'}
  <div style="margin-top:8px"><b>Felszerelve:</b> ${HD[t][0]}<div class="mu">Kopás ${nf(w,1)}% · határ ${Math.round(BIT.cap())} MPa</div><div class="lad">${lad(1-w/100,0)}</div>
  <button class="du-btn du-btn--secondary b g" style="width:100%" ${b&&w>0&&S.cash>=repairPrice(t,w)?'':'disabled'} onclick="BIT.repair(-1)">Javítás – ${ft(repairPrice(t,w))}</button></div>`;
  S.hs.forEach((e,i)=>{h+=`<div style="margin-top:8px;padding-top:8px;border-top:1px solid #3a2c20"><b>${HD[e[0]][0]}</b><div class="mu">Kopás ${nf(e[1],0)}% · ${e[1]<=0?'új':'használt'}</div><div class="row"><button class="du-btn du-btn--primary b" ${dis} onclick="BIT.install(${i})">Felszerel</button><button class="du-btn du-btn--secondary b g" ${b&&e[1]>0&&S.cash>=repairPrice(e[0],e[1])?'':'disabled'} onclick="BIT.repair(${i})">Javít ${ft(repairPrice(e[0],e[1]))}</button><button class="du-btn du-btn--secondary b g" ${dis} onclick="BIT.sell(${i})">Elad</button></div></div>`});
  h+=`<div style="margin-top:10px"><b>Új tartalék fúrófej vásárlása</b><div class="mu">Csak már birtokolt szintű fejek vehetők.</div>`;
  for(let k=0;k<=S.u.f;k++)h+=`<button class="du-btn du-btn--secondary b g" style="width:100%" ${b&&S.hs.length<MAXS&&S.cash>=price(k)?'':'disabled'} onclick="BIT.buy(${k})">${HD[k][0]} – ${ft(price(k))}</button>`;
  return h+'</div></div>'}};
// ---------- fúrófej-katalógus: grafikus kártyák (rajz, keménységi határ, fúrható rétegek) ----------
// paletta: d/m/l = sötét/közép/fény fém-tónus, edge = kártya- és élszín, ins = betét, acc = kiemelés, k = vágóelem
const PAL=[{d:'#353c45',m:'#8a95a2',l:'#eef3f8',edge:'#dfe6ee',ins:'#c3ccd6',acc:'#6b7683',k:'#c9d2dc'},
 {d:'#1c2026',m:'#4d5560',l:'#a7b2bf',edge:'#9aa5b1',ins:'#1b1f26',acc:'#aeb9c6',k:'#e6ebf1'},
 {d:'#24272d',m:'#5a5f68',l:'#c4c8cf',edge:'#e8c25a',ins:'#f6e9b8',acc:'#e8c25a',k:'#101318'},
 {d:'#2e2213',m:'#7a6340',l:'#cdb27a',edge:'#d9c08a',ins:'#fff6d8',acc:'#ffe9a8',k:'#1a130b'},
 {d:'#6f8199',m:'#c9d3e0',l:'#ffffff',edge:'#8fd3ff',ins:'#8fd3ff',acc:'#bfe9ff',k:'#16304c'},
 {d:'#0b0614',m:'#2a1848',l:'#6e52a0',edge:'#c78bff',ins:'#c78bff',acc:'#ff8be6',k:'#c78bff'}];
const f1=v=>(Math.round(v*10)/10)+'';
// ---------- fúrófej-rajz (műhely-katalógus) – v7.25.2 (tulajdonos 7. döntés): a gép JELENLEGI fejformája, ahogy a játékban forog ----------
// A játék saját képei (data/gfxmach.js: head_cone.png maszk + head_flutes.png horony-csempe, data/workshop.js HEAD arányai), a szint anyagszínével
// (data/lvcol.js MAT: mul = szorzó, add + a = hozzáadott fény) – ugyanaz a kúp minden szinten, csak az anyag változik.
// Oldalnézet: a fej csúcsa jobbra néz, balra a gépre szerelő karima. Kopás: rozsda- és koszréteg; a használt fejen szikra a csúcsnál.
const HIMG=(W.WSDATA&&WSDATA.IMG&&WSDATA.IMG.cone)||'assets/gfx/head_cone.png',HFL='assets/gfx/head_flutes.png',
 HX=30,HY=3,HH=58,HW=Math.round(HH*((W.WSDATA&&WSDATA.HEAD)?WSDATA.HEAD[2]/WSDATA.HEAD[3]:2.45/4)*10)/10,
 // a horony-csempe a fejen FLUTE_TILE_M magas (a 4 m-es fejen 2 m), 128×64 képpont = 4 horony-periódus
 FT=Math.round(HH*((W.GMDATA&&GMDATA.FLUTE_TILE_M)||2)/4*10)/10,FTW=FT*2;
 
function headDraw(t,wear,live){wear=Math.round(clamp(+wear||0,0,100)/5)*5;const L=clamp(t|0,0,HD.length-1),w=wear/100,id='bh'+L+'w'+wear+(live?'L':''),
  M=W.LVCOL&&LVCOL.MAT?LVCOL.MAT[clamp(L,0,LVCOL.MAT.length-1)]:null,mul=M?M.mul:0xd0d4d8,add=M?M.add:0,aa=M?M.a:0,fx=M?M.fx:0,
  ch=v=>((v>>>0)&255)/255,ad=(n,s)=>(ch(add>>>s)*aa).toFixed(3),k=1-w*.35,
  cm=`${(ch(mul>>>16)*k).toFixed(3)} 0 0 0 ${ad(add,16)}  0 ${(ch(mul>>>8)*k).toFixed(3)} 0 0 ${ad(add,8)}  0 0 ${(ch(mul)*k).toFixed(3)} 0 ${ad(add,0)}  0 0 0 1 0`,
  x1=HX+HW,cy=HY+HH/2,tip=[x1-.5,cy],clip=`M${HX} ${f1(HY+HH*.04)}L${f1(x1)} ${f1(cy-1.2)}L${f1(x1)} ${f1(cy+1.2)}L${HX} ${f1(HY+HH*.96)}Z`;
 let o=`<svg viewBox="0 0 84 64" class="bgs bgh${fx===2?' molten':fx===1?' glow':''}"><defs>`+
  `<clipPath id="${id}"><path d="${clip}"/></clipPath>`+
  `<mask id="${id}m" maskUnits="userSpaceOnUse" x="0" y="0" width="84" height="64"><image href="${HIMG}" x="${HX}" y="${HY}" width="${HW}" height="${HH}" preserveAspectRatio="none"/></mask>`+
  `<pattern id="${id}f" patternUnits="userSpaceOnUse" x="${HX}" y="${HY}" width="${FTW}" height="${FT}"><image href="${HFL}" width="${FTW}" height="${FT}" preserveAspectRatio="none"/></pattern>`+
  `<filter id="${id}t" color-interpolation-filters="sRGB"><feColorMatrix values="${cm}"/></filter>`+
  `<linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".55"/><stop offset=".3" stop-color="#fff" stop-opacity=".12"/><stop offset=".45" stop-color="#fff" stop-opacity=".22"/><stop offset=".7" stop-color="#000" stop-opacity=".1"/><stop offset="1" stop-color="#000" stop-opacity=".6"/></linearGradient>`+
  `<linearGradient id="${id}c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1e2228"/><stop offset=".35" stop-color="#6a727c"/><stop offset=".5" stop-color="#9aa2ac"/><stop offset="1" stop-color="#1a1d22"/></linearGradient>`+
  `<filter id="${id}r" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="3" seed="${L+3}"/><feColorMatrix values="0 0 0 0 .58  0 0 0 0 .27  0 0 0 0 .09  9 0 0 0 ${(-9*(.8-w*.4)).toFixed(2)}"/></filter>`+
  `<filter id="${id}g" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".18 .3" numOctaves="2" seed="${L+11}"/><feColorMatrix values="0 0 0 0 .1  0 0 0 0 .07  0 0 0 0 .04  7 0 0 0 ${(-7*(.76-w*.34)).toFixed(2)}"/></filter>`+
  (fx===2?`<filter id="${id}gl" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.4"/></filter>`:'')+`</defs>`+
  `<ellipse cx="${f1(HX+HW*.45)}" cy="61.5" rx="${f1(HW*.75)}" ry="2.2" fill="#000" opacity=".4"/>`+
  // a gépre szerelő karima (a fej alapja)
  `<rect x="${HX-9}" y="${HY+6}" width="9.5" height="${HH-12}" rx="1.6" fill="url(#${id}c)" stroke="#0c0e11" stroke-width=".6"/><path d="M${HX-8} ${HY+8}V${HY+HH-8}" stroke="#fff" stroke-opacity=".25" stroke-width=".8"/>`+
  // a fej: horony-csempe (forog) a kúp maszkján, a szint anyagszínével; fölötte a hengeres árnyalás
  `<g mask="url(#${id}m)"><g filter="url(#${id}t)"><g class="bgfl${live?'':' slow'}"><rect x="${f1(HX-FTW)}" y="${HY}" width="${f1(HW+FTW*2)}" height="${HH}" fill="url(#${id}f)"/></g></g>`+
  `<rect x="${HX}" y="${HY}" width="${f1(HW)}" height="${HH}" fill="url(#${id}s)"/></g>`;
 // kopás (rozsda, kosz), olvadt szint: izzó csúcs
 o+=`<g clip-path="url(#${id})">`+(w>.02?`<rect x="${HX}" y="${HY}" width="${f1(HW)}" height="${HH}" filter="url(#${id}g)" opacity="${(.35+w*.5).toFixed(2)}"/><rect x="${HX}" y="${HY}" width="${f1(HW)}" height="${HH}" filter="url(#${id}r)" opacity="${(.2+w*.75).toFixed(2)}"/>`:'')+`</g>`;
 if(fx===2)o+=`<g class="bgmolt"><ellipse cx="${f1(tip[0]-4)}" cy="${f1(cy)}" rx="7" ry="5" fill="#ff7a1a" opacity="${(.55-w*.3).toFixed(2)}" filter="url(#${id}gl)"/></g>`;
 if(live)o+=`<g class="bgsparks">${[0,1,2,3,4].map(i=>`<circle class="sp sp${i}" cx="${f1(tip[0])}" cy="${f1(tip[1])}" r="${(1+i%2*.5).toFixed(1)}"/>`).join('')}</g>`;
 return o+'</svg>'}
// gyorsítótár: típus + kopás-fokozat (5%-os lépcső) + aktív-e szerint; az ID-k így egyediek és az SVG nem épül újra minden nézetfrissítésnél
const SVGC=new Map();
function bitSVG(t,wear,live){wear=Math.round(clamp(+wear||0,0,100)/5)*5;t=clamp(t|0,0,HD.length-1);const k=t+'|'+wear+'|'+(live?1:0);let v=SVGC.get(k);if(v===undefined){v=headDraw(t,wear,live);SVGC.set(k,v)}return v}
BIT.gallery=function(){const mxL=Math.log(HD[HD.length-1][1]);
 const cards=HD.map((h,t)=>{const can=LY.map((l,i)=>HR[i]<=h[1]),n=can.filter(Boolean).length,inst=S.hf===t,sp=S.hs.filter(e=>e[0]===t).length,lock=t>S.u.f,c=(PAL[typeof ERA==='function'?ERA('f',t):t]||PAL[0]).edge;
  const strip=LY.map((l,i)=>`<s title="${l[0].split(' (')[0]}: ${HR[i]} MPa${can[i]?' {i:check}':' {i:close}'}" style="background:${l[4]};opacity:${can[i]?1:.18}"></s>`).join('');
  const spw=S.hs.filter(e=>e[0]===t),wr=inst?S.hw:spw.length?spw.reduce((q,e)=>q+e[1],0)/spw.length:0,badge=lock?'':`<div class="bgk${sp?'':' z'}">${sp?'× '+sp+' db':'0 db'}</div>`;
  const state=inst?'<b style="color:var(--ok)">Felszerelve</b> · kopás '+Math.round(S.hw)+'%'+(sp?' · tartalék: '+sp+' db':''):lock?(t===S.u.f+1?'Következő szint':'Zárolt'):'Birtokolt · '+(sp?'<b>készleten: '+sp+' db</b>'+(wr>0?' · átl. kopás '+Math.round(wr)+'%':' · új'):'nincs készleten');
    return `<div class="bgc${inst?' cur':''}${lock?' lock':''}" style="--c:${c}">${badge}${inst?'<div class="bgu"><i></i>HASZNÁLATBAN</div>':''}${bitSVG(t,wr,inst)}<div class="bgn">${h[0].replace(' fúrófej','')}</div><div class="mu">${state}</div>
  <div class="mu">Határ: <b>${h[1]} MPa</b></div><div class="bgb"><i style="width:${Math.max(4,Math.log(h[1])/mxL*100)}%"></i></div>
  <div class="mu">Fúrható rétegek: <b>${n}/${LY.length}</b></div><div class="bgl">${strip}</div></div>`}).join('');
 return `<div class="card">{i:nut} <b>Fúrófej-katalógus</b><div class="mu">Erősség (keménységi határ) és képesség (melyik rétegeket bontja) szerint. A sáv színei a rétegek, a halvány négyzet: még nem fúrható.</div><div class="bg">${cards}</div></div>`};
const sty=(typeof document.getElementById==='function'&&document.getElementById('bitsCss'))||document.createElement('style');sty.id='bitsCss';sty.textContent=`.bg{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin-top:8px}.bgc{background:#0e1620;border:1px solid color-mix(in srgb,var(--c) 40%,#222c38);border-radius:10px;padding:6px;text-align:center}
.bgc{overflow:hidden;background:radial-gradient(ellipse at 50% 32%,color-mix(in srgb,var(--c) 14%,#162231),#0b121b 75%)}.bgc.cur{border-color:#59d65a;box-shadow:0 0 0 2px #59d65a inset,0 0 14px #59d65a88;animation:bgcg 2s ease-in-out infinite}@keyframes bgcg{50%{box-shadow:0 0 0 2px #8dff8d inset,0 0 22px #59d65acc}}.bgu{position:absolute;top:0;left:0;z-index:2;display:flex;align-items:center;gap:4px;background:linear-gradient(90deg,#1f8a2c,#46c556);color:#eaffea;font:800 9px var(--hd-font);letter-spacing:.6px;padding:3px 9px 3px 6px;border-radius:9px 0 9px 0;box-shadow:0 1px 4px #000a,0 0 8px #59d65a88;text-shadow:0 1px 1px #0008}.bgu i{width:6px;height:6px;border-radius:50%;background:#b8ffb8;box-shadow:0 0 6px 2px #7dff7d;animation:bgld 1s ease-in-out infinite}@keyframes bgld{50%{opacity:.3;transform:scale(.7)}}.bgc.lock{opacity:.55}.bgs{width:100%;display:block;margin:0 auto;height:auto;max-height:clamp(96px,11vw,150px)}.bgs.glow{filter:drop-shadow(0 0 4px #c78bff)}.bgs.molten{filter:drop-shadow(0 0 5px #ff8a2a)}.bgmolt{animation:bgmo 1.6s ease-in-out infinite}@keyframes bgmo{50%{opacity:.55}}.bgn{font:700 11px var(--hd-font);color:var(--c);margin:2px 0}
.bgc{position:relative}.bgk{position:absolute;top:5px;right:6px;background:var(--c);color:#10141a;font:800 11px var(--hd-font);padding:1px 7px;border-radius:9px;box-shadow:0 1px 3px #0008}.bgk.z{background:#2a3442;color:#8a97a8}\n@keyframes bgspin{to{transform:translateX(-14px)}}.bgspin{animation:bgspin .35s linear infinite}.bgspin.slow{animation-duration:2.4s}@keyframes bgfl{to{transform:translateX(-14.5px)}}.bgfl{animation:bgfl .3s linear infinite}.bgfl.slow{animation-duration:2.4s}@media (prefers-reduced-motion:reduce){.bgfl,.bgspin{animation:none}}\n@keyframes bgsp{0%{transform:translate(0,0);opacity:1}100%{transform:translate(var(--dx),var(--dy));opacity:0}}.bgsparks .sp{fill:#ffd067;animation:bgsp .55s ease-out infinite}.sp0{--dx:-10px;--dy:3px}.sp1{--dx:11px;--dy:2px;animation-delay:.12s}.sp2{--dx:-6px;--dy:-4px;animation-delay:.25s}.sp3{--dx:7px;--dy:-5px;animation-delay:.34s}.sp4{--dx:-14px;--dy:-1px;animation-delay:.44s}\n@media(prefers-reduced-motion:reduce){.bgspin,.bgsparks .sp,.bgc.cur,.bgu i{animation:none}}\n.bgb{height:6px;border-radius:3px;background:#1d2a38;margin:3px 0;overflow:hidden}.bgb i{display:block;height:100%;background:var(--c)}.bgl{display:flex;gap:1px;margin-top:3px}.bgl s{flex:1;height:8px;border-radius:1px}`;
(document.head||document.body).appendChild(typeof LAYER==='function'?LAYER(sty):sty);
BIT.pal=PAL;BIT._svg=bitSVG;W.BIT=BIT;
if(W.on)on('tick',()=>{try{BIT.rescue()}catch(e){if(W.DBG)DBG.err='bits: '+(e.message||e)}});
/* a tennivaló (javítás, csere, vásárlás) elöl; a katalógus összecsukva alatta */
if(W.BP)BP.extras.push(()=>BIT.html()+(BP.wrap?BP.wrap(BIT.gallery(),'bcat'):BIT.gallery()));
})(typeof window!=='undefined'?window:globalThis);
