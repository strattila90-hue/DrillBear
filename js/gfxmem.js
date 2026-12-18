/* js/gfxmem.js – v7.13 A: a motorválasztás emléke és kézi felülbírálása (GMEM).
   Gyökérok: a lassú Pixi-képre minden indításkor újra lefutott a mérés (Pixi indul -> lassú -> összevető Canvas2D-mérés -> tartalék),
   így a játék eleje mindig motorváltással és képváltással járt. Most:
   • az automatikus döntést ('c2d', mert a Pixi lassú) a telefon megjegyzi (localStorage du_gfxdec) – a következő indítás egyből Canvas2D;
   • a rossz döntés nem záródik be: az emlék lejár (TTL_MS), verzióváltáskor és megváltozott körülményeknél (képernyőméret, pixelsűrűség,
     grafikai mód) érvénytelen, és a Beállításokban egy gombbal újramérhető;
   • kézi felülbírálás: Auto / PixiJS / Canvas2D (du_gfxman). Kézi PixiJS mellett nincs lassúság miatti váltás (hiba esetén van).
   Csak motor-adat kerül a tárba (nincs személyes adat). Az URL ?gfx= paramétere továbbra is elsőbbséget kap (mérés, hibakeresés). */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('gfxmem');
const KD='du_gfxdec',KM='du_gfxman',TTL_MS=3*864e5,MODES=['a','pixi','c2d'];
const L=(hu,en)=>{try{return W.I18N&&I18N.lang==='en'?en:hu}catch(e){return hu}};
const ls={get(k){try{return W.localStorage?localStorage.getItem(k):null}catch(e){return null}},set(k,v){try{if(W.localStorage)localStorage.setItem(k,v)}catch(e){}},del(k){try{if(W.localStorage)localStorage.removeItem(k)}catch(e){}}};
const GMEM={src:'',// mi döntött az indításkor: url | man | mem | auto
 ver(){try{return String(VER)}catch(e){return'?'}},
 // a „körülmények” lenyomata: képernyő (CSS px), pixelsűrűség, grafikai mód – nem azonosít személyt
 ctx(){let w=0,h=0,r=1,q='a';try{const s=W.screen||{};w=Math.max(s.width|0,s.height|0);h=Math.min(s.width|0,s.height|0);r=Math.round((W.devicePixelRatio||1)*100)/100}catch(e){}
  try{q=String(S.set.q==null?'a':S.set.q)}catch(e){}return w+'x'+h+'@'+r+'/'+q},
 man(){const v=ls.get(KM);return MODES.indexOf(v)>=0?v:'a'},
 setMan(v){v=MODES.indexOf(v)>=0?v:'a';if(v==='a')ls.del(KM);else ls.set(KM,v);GMEM.apply(true);if(W.DLOG)DLOG.add(DLOG.C.EMEM,0,0,'kézi/manual: '+v)},
 // az elmentett döntés (vagy null, ha nincs / lejárt / más verzió vagy körülmény)
 read(now){let o=null;try{o=JSON.parse(ls.get(KD)||'null')}catch(e){o=null}if(!o||typeof o!=='object')return null;const t=+o.t;
  if(o.eng!=='c2d'||!(t>0)||!((now||Date.now())-t<TTL_MS)||o.v!==GMEM.ver()||o.ctx!==GMEM.ctx())return null;return o},
 save(why){ls.set(KD,JSON.stringify({eng:'c2d',t:Date.now(),v:GMEM.ver(),ctx:GMEM.ctx(),why:String(why||'').slice(0,120)}));if(W.DLOG)DLOG.add(DLOG.C.EMEM,0,0,'mentve/saved: c2d')},
 forget(){ls.del(KD)},
 // újramérés: az emlék törlése, vissza a Pixire, az automata választó elölről
 remeasure(){GMEM.forget();if(GMEM.man()!=='a')ls.del(KM);const G=W.GFX,A=W.GA;if(A){A.ph=0;A.tries=0;A.res='';A.hold=0;A.reset&&A.reset();A.cool=0}
  if(G){G.user=false;G.want='pixi';G.reason='';if(G.state==='fail')G.state='off';try{G.start()}catch(e){}}GMEM.src='auto';if(W.DLOG)DLOG.add(DLOG.C.EMEM,0,0,'újramérés/re-measure');GMEM.ui()},
 urlMode(){try{const q=W.location&&W.location.search||'',m=/[?&]gfx=(c2d|pixi)\b/.exec(q);return m?m[1]:''}catch(e){return''}},
 // indításkor és kézi váltáskor: a kért motor beállítása
 apply(live){const G=W.GFX,A=W.GA;if(!G)return;const u=GMEM.urlMode();if(u){GMEM.src='url';return}
  const m=GMEM.man();
  if(m==='c2d'){GMEM.src='man';G.want='c2d';G.reason=L('kézi','manual');if(live&&G.state!=='off'&&G.state!=='fail')G.stop();G.reason=L('kézi','manual');GMEM.ui();return}
  if(m==='pixi'){GMEM.src='man';if(A)A.ph=2;/* kézi Pixi: nincs lassúság miatti váltás */G.want='pixi';if(G.state==='fail')G.state='off';if(live)try{G.start()}catch(e){}GMEM.ui();return}
  const r=GMEM.read();if(r){GMEM.src='mem';G.want='c2d';G.reason=L('megjegyzett döntés: ','remembered decision: ')+(r.why||'slow');if(live&&G.state!=='off'&&G.state!=='fail')G.stop();G.reason=L('megjegyzett döntés: ','remembered decision: ')+(r.why||'slow');if(W.DLOG)DLOG.add(DLOG.C.EMEM,0,0,'emlékből/from memory: c2d');GMEM.ui();return}
  GMEM.src='auto';if(A&&A.ph===2&&!A.res)A.ph=0;if(live&&G.want!=='pixi'){G.want='pixi';if(G.state==='fail')G.state='off';try{G.start()}catch(e){}}GMEM.ui()},
 // a lassúság miatti automatikus tartalékot megjegyezzük (képkockánként csak egy hivatkozás-összehasonlítás)
 lr:'',
 watch(){const G=W.GFX;if(!G||G.reason===GMEM.lr)return;GMEM.lr=G.reason;if(G.state==='fail'&&GMEM.src==='auto'&&/^slow/.test(G.reason))GMEM.save(G.reason)},
 status(){const G=W.GFX;if(!G)return'';const s=GMEM.src;return(G.active==='pixi'?'PixiJS':'Canvas2D')+' – '+(s==='url'?L('URL-paraméter','URL parameter'):s==='man'?L('kézi beállítás','manual setting'):s==='mem'?L('a telefon megjegyezte (lejár: 3 nap, verzió- vagy kijelzőváltás)','remembered by the phone (expires: 3 days, version or display change)'):L('automatikus','automatic'))},
 setHTML(){const m=GMEM.man(),o=(v,t)=>'<option value="'+v+'"'+(m===v?' selected':'')+'>'+t+'</option>';
  return '<div data-gmem>'+L('Grafikus motor (kézi felülbírálás)','Graphics engine (manual override)')+'<select onchange="GMEM.setMan(this.value)">'+o('a','Auto')+o('pixi','PixiJS (WebGL)')+o('c2d','Canvas2D')+'</select>'
   +'<div data-gmst style="font-size:12px;opacity:.8;margin-top:4px">'+GMEM.status()+'</div>'
   +'<button class="du-btn du-btn--secondary b g" style="width:100%;margin-top:6px" onclick="GMEM.remeasure()">{i:refresh} '+L('Motor újramérése (az emlék törlése)','Re-measure engine (forget the decision)')+'</button></div>'},
 ui(){try{const d=W.document,e=d&&d.querySelector&&d.querySelector('[data-gmst]');if(e)e.textContent=GMEM.status()}catch(e){}}
};
W.GMEM=GMEM;
// az első képkockán, MINDEN más képkocka-figyelő előtt (a GFX.frame ekkor indítaná a Pixit): ekkor már él a VER és a mentés (S)
let first=true;const fr=()=>{if(first){first=false;try{GMEM.apply(false)}catch(e){}}try{GMEM.watch()}catch(e){}};
if(W.HK&&W.on){(W.HK.frame=W.HK.frame||[]).unshift(fr)}else if(W.on)W.on('frame',fr);
})(typeof window!=='undefined'?window:globalThis);
