/* Drill Up – egységes szint- és mennyiség-jelvény (LVB, v5.99).
   Mindenhol ugyanúgy mutatja, hányadik szinten áll valami és mennyi van belőle:
   • szintpöttyök (legfeljebb PIP_MAX szintig; fölötte vékony sáv) + „n/N” felirat,
   • egy rövid mennyiség-címke (pl. „5 szonda”, „2 kút”, „kopás 12%”), színezve: ok / figyelem / rossz.
   Használja: a Műhely Modulok-fül sorai (BP.wrap), a Gépészet alkatrész-gombjai, a Fúrófej- és a Lánctalp-fül, a Depó csempéi.
   Csak HTML-t ad (nem a képkocka-ciklusban fut), a modulok adatait csak olvassa. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('lvbadge');
const L=(hu,en)=>{try{return W.I18N&&I18N.lang!=='hu'?en:hu}catch(e){return hu}};
const PIP_MAX=12;                      // ennyi szintig pöttyök, fölötte sáv
const cl=(v,a,b)=>v<a?a:v>b?b:v,int=v=>Math.max(0,Math.round(+v||0));
const LVB={
 // lv: elért szint (0 = nincs meg), max: legnagyobb szint; tag: mennyiség-címke; k: 'ok' | 'warn' | 'bad' | ''
 html(o){o=o||{};const has=o.max>0,lv=has?cl(int(o.lv),0,int(o.max)):0,mx=has?int(o.max):0;let h='<span class="lvb'+(o.cls?' '+o.cls:'')+'">';
  if(has){if(mx<=PIP_MAX){h+='<span class="lvp" aria-hidden="true">';for(let i=1;i<=mx;i++)h+='<s'+(i<=lv?' class="on"':'')+'></s>';h+='</span>'}
   else h+='<span class="lvs" aria-hidden="true"><i style="width:'+(lv/mx*100).toFixed(1)+'%"></i></span>';
   h+='<b'+(lv>=mx?' class="mx"':'')+' title="'+L('szint','level')+'">'+lv+'/'+mx+'</b>'}
  if(o.tag)h+='<em class="'+(o.k||'')+'">'+o.tag+'</em>';return h+'</span>'},
 // a Modulok-fül soraihoz: a modul HTML-függvényéből felismeri a modult, és visszaadja a jelvényt ('' ha nincs adat)
 PROV:[],
 forFn(f){const s=String(f);for(const p of LVB.PROV)if(p.re.test(s)){try{const o=p.f();return o?LVB.html(o):''}catch(e){return ''}}return ''},
 add(re,f){LVB.PROV.push({re,f})}};
const geo=()=>W.GEO&&GEO.ens?GEO.ens():null;
// Szeizmográf: szint 0–3, kihelyezett + készleten lévő szondák
LVB.add(/SZ\.html/,()=>{const g=geo();if(!g)return null;const z=g.sz,n=(z.sens?z.sens.length:0)+(z.stock|0);return{lv:z.lv,max:3,tag:z.lv?n+' '+L('szonda','probes'):L('nincs telepítve','not installed'),k:z.lv?(n?'ok':'warn'):''}});
// Labor: szint 0–3, elemzett minták száma
LVB.add(/LAB\.html/,()=>{const g=geo();if(!g)return null;const l=g.lab;return{lv:l.lv,max:3,tag:l.lv?(l.n|0)+' '+L('minta','samples'):L('nincs telepítve','not installed'),k:l.lv?'ok':''}});
// Olaj- és gázmezők: kutak és ismert mezők száma
LVB.add(/HY\.html/,()=>{const g=geo();if(!g)return null;const h=g.hy,w=Object.keys(h.w||{}).length,f=Object.keys(h.found||{}).length;return{tag:w+' '+L('kút','wells')+' · '+f+' '+L('mező','fields'),k:w?'ok':f?'warn':''}});
// Testreszabás: feloldott elemek száma
LVB.add(/PNT\.html/,()=>{if(!W.PNT||!PNT.cnt)return null;const c=PNT.cnt();return{lv:c[0],max:c[1],tag:L('feloldva','unlocked'),k:''}});
// Porszemcse-generátor: dolgozik-e
LVB.add(/SPG\.card/,()=>{if(!W.SPG)return null;const on=SPG.need&&SPG.need();return{tag:on?L('dolgozik','working'):L('készenlétben','standby'),k:on?'warn':'ok'}});
W.LVB=LVB;
if(typeof document!=='undefined'&&document.createElement){const st=document.createElement('style');st.textContent=`
.lvb{display:inline-flex;align-items:center;gap:6px;vertical-align:middle;font:700 11px var(--hd-font,system-ui);color:#e9c98a;white-space:nowrap}
.lvb .lvp{display:inline-flex;gap:2px}.lvb .lvp s{width:7px;height:7px;border-radius:50%;background:#3a3027;box-shadow:inset 0 0 0 1px rgba(233,201,138,.35)}.lvb .lvp s.on{background:#ffb02e;box-shadow:0 0 4px rgba(255,160,40,.55)}
.lvb .lvs{display:inline-block;width:46px;height:5px;border-radius:3px;background:#3a3027;overflow:hidden}.lvb .lvs i{display:block;height:100%;background:linear-gradient(90deg,#e8860f,#ffcd5a)}
.lvb b{font-weight:800;color:#ffd27a}.lvb b.mx{color:#7cc06a}
.lvb em{font-style:normal;font-weight:700;padding:1px 7px;border-radius:9px;background:#2a2118;border:1px solid #4a3a28;color:#d8c8a8}.lvb em.ok{color:#9be07f;border-color:#3f6a31}.lvb em.warn{color:#ffc65a;border-color:#7a5a1c}.lvb em.bad{color:#ff8a6a;border-color:#7a2a1c}
.wsx>summary.hasLvb{display:flex;align-items:center;flex-wrap:wrap;column-gap:5px;row-gap:4px}.wsx>summary .lvb{margin-left:auto}
.bpc .lvn{margin-left:auto;font:800 10px var(--hd-font,system-ui);color:#ffd27a;opacity:.9}.bpc.sel .lvn{color:#2a1604;background:#ffb347;border-radius:6px;padding:0 4px}
.upT .lvb{gap:4px;font-size:9.5px}.upT .lvb .lvs{width:34px;height:4px}
`;(document.head||document.documentElement).appendChild(typeof LAYER==='function'?LAYER(st):st)}
})(typeof window!=='undefined'?window:globalThis);
