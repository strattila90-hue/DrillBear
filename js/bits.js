/* Drill Up – 3. fázis: fúrófej-kopás, javítás, csere, tartalék fúrófejek raktára. A felülete (v8.25): ui/screens/bittree.js.
   Állapot: S.hw = a felszerelt fej kopása (0–100%), S.hf = a felszerelt fej szintje (= S.u.f), S.hs = raktár [[szint, kopás], ...]. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('bits');
const MAXS=8,LIFE=[600,1200,2000,3000,8000,25000,80000,3e5,1e6,4e6]; // egy új fej élettartama méterben, kényelmes (r≈0,3) terhelésnél
const RESC_W=60; // végső tartalék: ennyi kopásra élezi vissza a műhely ingyen a teljesen elkopott fejet, ha a javítás semmiből sem fizethető
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
if(W.Save)Save.addMig(4,o=>{o.u=o.u&&typeof o.u==='object'?o.u:{};o.hf=Number.isInteger(o.u.f)?o.u.f:0;if(typeof o.hw!=='number')o.hw=0;if(!Array.isArray(o.hs))o.hs=[]});
const price=t=>Math.max(15000,Math.round((UPMAT.FIX[t]||0)*.5))/* v8.19: nem a fejlesztés árából, hanem saját táblából (data/upmat.js) */;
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
 // v7.59: elkopott fejjel nem lehet fúrni, tehát pénzt sem keresni – a bázison a műhely ingyen megélezi, ha a pénz, az eladatlan készlet és a tartalék fejek együtt sem fedezik a javítást
 rescue(){if(!(S.hw>=100)||S.st!=='idle'||!(S.depth<=.01)||!base())return false;const c=repairPrice(S.hf,S.hw);if(S.cash>=c)return false;
  if(S.hs.some(b=>b[1]<RESC_W))return false;for(const n in S.cg)if(S.cg[n]>1)return false;for(const n in S.fin)if(S.fin[n]>0)return false;if(W.DEP&&(DEP.job||S.dh||DEP.worth()+S.cash>=c))return false;
  S.hw=RESC_W;msg('{i:nut} A műhely ingyen megélezte az elkopott fúrófejet, hogy újra fúrni tudj.');return true},
 sell(i){if(!BIT.ok())return;const b=S.hs[i];if(!b)return;S.cash+=Math.round(price(b[0])*.4*(1-b[1]/100));S.hs.splice(i,1);view()},
 afterBuy(k){if(k!=='f')return;if(S.hs.length<MAXS)S.hs.push([S.hf,S.hw]);S.hf=S.u.f;S.hw=0}, // a régi fej a raktárba kerül
 reset(){S.hf=0;S.hw=0},
 price,rp:repairPrice,MAX:MAXS
};
W.BIT=BIT;
if(W.on)on('tick',()=>{try{BIT.rescue()}catch(e){if(W.DBG)DBG.err='bits: '+(e.message||e)}});
})(typeof window!=='undefined'?window:globalThis);
