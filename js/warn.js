/* DrillUp Core Quest – életmentő előrejelzés: MIELŐTT a gép elpusztulna, egy vízszintes figyelmeztető sáv mondja meg, mennyi időd van és mit tegyél.
   • [flame] Túlterhelés (hő / nyomás a páncél határa fölött): visszaszámlálás „a páncél kb. N mp múlva felmond”. Koppintás: [home] haza.
     (A páncél csak menet / fúrás közben fogy, a játék képlete szerint: (0,02 + 0,2·túllépés) % játék-mp-enként, a gyorsított idővel valós mp-re váltva –
     hazafelé ([home]) az idő valós, így ott a páncél lassabban fogy.)
   • [blast] Zuhanás: ha a zuhanófék teljesen KI van (v7.30: részben húzott karnál sincs) és a sebesség közelít ahhoz, amelynél a becsapódás a mostani páncélállapotnál halálos. Koppintás: fék BE.
   • [fuel] Üzemanyag (v7.77): fogytán rövid ideig kiírja, hány méterre elég; csak szól, a koppintás elrejti (js/range.js).
   A sáv a Fúrás nézetben, menü / kisfilm / robbanás nélkül látszik; legfeljebb 4×/mp frissül, és csak ha a szöveg változik. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('warn');
const EN=()=>!!(W.I18N&&I18N.lang!=='hu'),L=(hu,en)=>EN()?en:hu,dec=v=>EN()?v.toFixed(1):v.toFixed(1).replace('.',typeof I18N!=='undefined'?I18N.dc:',');
const WRN={cur:null,acc:0,last:'',
 // hő / nyomás: túllépés (0 = a határon belül) és a hátralévő idő (mp) a páncél felmondásáig
 heat(){if(typeof S==='undefined'||!(S.depth>0))return null;let c,h;try{c=calc();h=H[S.u.h]}catch(e){return null}if(!c||!h)return null;
  const r=Math.max(c.Tm/h[1],c.P/h[2])-1;if(!(r>0)||S.st==='idle')return null;/* állva a páncél nem fogy */const rate=VHT.rate(r,S.depth,VHT.vol(S.x,S.depth,lerp(TT,S.depth),h[1],c.P/h[2]))*(W.BCH?BCH.k('q'):1),ttl=Math.max(0,(+S.hp||0)/(rate*WRN.k()));return{r,rate,ttl,hot:c.Tm/h[1]>=c.P/h[2]}},
 fall(){const N=W.NET;if(!N||!N.falling||!N.lethalV||(W.BK&&BK.lv>0)/* v7.30: csak teljesen KI fékkel (részben húzott karnál sem) */)return null;const v=Math.abs(+N.vz||0),lv=N.lethalV();if(!(lv>0)||v<lv*.75||N.sure&&N.sure())return null;/* v7.45: ha az automata fék biztosan megállítja, nincs mitől félni */return{v,lv,dead:v>=lv}},
 fuel(){if(!W.FRNG||typeof S==='undefined'||!(S.depth>0)||S.sbx===1||S.st==='H'||(W.WIN&&WIN.on&&WIN.on()))return null;const s=FRNG.note(Date.now());return s?{s,m:s===3?0:FRNG.m()}:null},
 /* v8.34: forró talaj a vulkánnál – MIELŐTT lefúrnál: a felszínen, ha pár méterrel lejjebb a hő a páncél határa fölött van. Koppintásra elhallgat, amíg el nem hagyod */
 hush:false,
 soil(){if(typeof S==='undefined'||!W.VOL||S.sbx===1||S.st==='H'||!(S.depth<VHTDATA.WARN_TOP))return null;let lim,T;try{lim=H[S.u.h][1];T=VOL.tm(S.x,VHTDATA.WARN_M,lerp(TT,VHTDATA.WARN_M))}catch(e){return null}
  if(!(T>lim)){WRN.hush=false;return null}return WRN.hush&&!(S.depth>0)?null:{T:Math.round(T),lim}},
 // a játék gyorsított ideje (sim(): a fúrás PACE.scale()-szeres, a menet 3×, a hazaút és a zuhanás valós idejű) – a visszaszámlálás valós mp-ben
 k(){try{if((W.NET&&NET.falling)||S.st==='H')return 1;return S.mode==='travel'?Math.min(PACE.scale(),PACEDATA.T_TRAVEL):PACE.scale()}catch(e){return 1}},
 // a legsürgősebb figyelmeztetés (vagy null)
 /* v7.50: szerkezeti terhelés (js/crush.js): 80%-tól recsegés, 95%-tól horpad; a visszaszámlálás saját táblát kap */
 crush(){const C=W.CRH;if(!C||!(S.depth>0)||S.sbx||S.st==='U'||S.st==='H')return null;const l=C.lv();if(l!==1&&l!==2)return null;const p=Math.floor(SHD.sq*100);return{k:'crush',lv:l+1,t:l===2?L('{i:press} A HÉJ HORPAD – szerkezeti terhelés '+p+'%! Menj feljebb: koppints ide ({i:home})','{i:press} THE HULL IS BUCKLING – structural load '+p+'%! Go up: tap here ({i:home})')
  :L('{i:press} A szerkezet recseg – terhelés '+p+'%. Ne menj mélyebbre! Haza: koppints ide ({i:home})','{i:press} The structure is creaking – load '+p+'%. Do not go deeper! Head home: tap here ({i:home})')}},
 pick(){const f=WRN.fall();if(f)return{k:'fall',lv:3,t:f.dead?L('{i:blast} HALÁLOS ZUHANÁS – '+dec(f.v)+' m/s! Kapcsold BE a ZUHANÓFÉKET (koppints ide vagy B)','{i:blast} LETHAL FALL – '+dec(f.v)+' m/s! Switch the FALL BRAKE ON (tap here or B)')
   :L('{i:warn} Veszélyes zuhanás: '+dec(f.v)+' m/s – '+dec(f.lv)+' m/s fölött halálos. Fék BE: koppints ide','{i:warn} Dangerous fall: '+dec(f.v)+' m/s – lethal above '+dec(f.lv)+' m/s. Brake ON: tap here')};
  const z=WRN.crush();if(z)return z;
  const h=WRN.heat();if(h&&h.ttl<180){const s=Math.ceil(h.ttl);return{k:'heat',lv:s<30?3:2,t:L((h.hot?'{i:flame} TÚLHEVÜLÉS':'{i:press} TÚL NAGY NYOMÁS')+' – a páncél kb. '+s+' mp múlva felmond! Fordulj vissza: koppints ide ({i:home})',
   (h.hot?'{i:flame} OVERHEATING':'{i:press} PRESSURE TOO HIGH')+' – the armor fails in about '+s+' s! Turn back: tap here ({i:home})')}}
  {const v=WRN.soil();if(v)return{k:'soil',lv:3,t:L('{i:flame} FORRÓ TALAJ: '+v.T+' °C, a páncélod '+v.lim+' °C-ot bír. Itt ne fúrj lefelé!','{i:flame} HOT GROUND: '+v.T+' °C, your armor withstands '+v.lim+' °C. Do not drill down here!')}}
  if(W.LEV){const e=LEV.warn();if(e)return e}/* v7.99: réteghelyzet (js/layerev.js) */
  const u=WRN.fuel();if(u)return{k:'fuel',lv:2,t:u.s===3?L('{i:fuel} Kifogyott az üzemanyag. A HAZA gomb így is felhoz.','{i:fuel} Out of fuel. The HOME button still brings you up.')
   :L('{i:fuel} Fogytán az üzemanyag: még '+DPT.live(u.m),'{i:fuel} Fuel is running low: '+DPT.live(u.m)+' left')};
  return null},
 // koppintás a sávra: a figyelmeztetéshez illő mentő lépés
 act(){const w=WRN.cur;if(!w)return false;try{if(w.k==='fall'){if(W.BK){BK.set(true);try{toast(L('{i:brake} Zuhanófék BE','{i:brake} Fall brake ON'))}catch(e){}}return true}
  if(w.k==='lev'){LEV.tap();return true}
  if(w.k==='fuel'){FRNG.hush();return true}
  if(w.k==='soil'){WRN.hush=true;return true}
  if(typeof S!=='undefined'&&S.st!=='H'&&typeof go==='function'){go('H');return true}}catch(e){}return false},
 ok(){try{if(typeof tab!=='undefined'&&tab!==0)return false;if(document.querySelector&&document.querySelector('#mm'))return false;if(W.CIN&&CIN.on)return false;if(W.DMG&&DMG.B)return false;return true}catch(e){return false}},
 // v8.34: három rövid, mély-magas jelzés, amikor a hőveszély megjelenik
 alarm(){try{beep(760,.16,.09,'square');setTimeout(()=>beep(560,.16,.09,'square'),190);setTimeout(()=>beep(760,.22,.09,'square'),380)}catch(e){}try{if(W.NAT&&NAT.hap)NAT.hap([90,60,90])}catch(e){}},
 ui(){const w=WRN.ok()?WRN.pick():null,k0=WRN.cur?WRN.cur.k:'';WRN.cur=w;if(w&&w.k!==k0&&(w.k==='soil'||w.k==='heat'))WRN.alarm();if(typeof document==='undefined'||!document.getElementById||!document.createElement)return;let b=document.getElementById('wrnB');
  if(!w){if(b&&b.style.display!=='none')b.style.display='none';WRN.last='';return}
  if(!b){b=document.createElement('button');b.id='wrnB';b.className='du-btn du-btn--danger';b.type='button';b.setAttribute('aria-live','assertive');b.addEventListener('click',e=>{e.stopPropagation();WRN.act();WRN.ui()});document.body.appendChild(b);
   const st=document.createElement('style');st.textContent='#wrnB{position:fixed;left:0;right:0;top:calc(env(safe-area-inset-top) + 158px);z-index:8700;margin:0 auto;width:min(94vw,520px);padding:9px 12px;border-radius:12px;border:2px solid #ffb02e;background:rgba(70,14,6,.92);color:#fff3dc;font:bold 14px/1.3 var(--hd-font);text-align:center;box-shadow:0 4px 18px rgba(0,0,0,.6)}#wrnB.l3{border-color:#ff3b2f;background:rgba(110,8,4,.95);animation:wrnP .8s infinite}@keyframes wrnP{50%{box-shadow:0 0 22px 4px rgba(255,59,47,.75)}}@media (prefers-reduced-motion:reduce){#wrnB.l3{animation:none}}';(document.head||document.body).appendChild(typeof LAYER==='function'?LAYER(st):st)}
  /* ha a vízbetörés-sáv (#wBan) is látszik, alá kerül – ne takarják egymást */let top='';try{const wb=document.getElementById('wBan');if(wb&&wb.getBoundingClientRect){const r=wb.getBoundingClientRect();if(r.height>0&&wb.classList&&wb.classList.contains('on'))top=Math.round(r.bottom+6)+'px'}}catch(e){}if(b.style.top!==top)b.style.top=top;
  const pc=w.k==='lev'?Math.round(w.p*100)+'%':'';if(b._pc!==pc){b._pc=pc;if(b.style.setProperty)b.style.setProperty('--lev',pc||'0%')}
  const sig=w.lv+w.t+(w.g?'g':'');if(sig!==WRN.last){WRN.last=sig;b.textContent=w.t;b.className='du-btn du-btn--danger'+(w.lv>=3?' l3':'')+(w.k==='lev'?' lev'+(w.g?' ok':''):'')}if(b.style.display!=='block')b.style.display='block'}
};
W.WRN=WRN;
if(W.on)on('frame',dt=>{WRN.acc+=dt||0;if(WRN.acc<.25)return;WRN.acc=0;try{WRN.ui()}catch(e){if(W.DBG)DBG.err='warn: '+(e.message||e)}});
})(typeof window!=='undefined'?window:globalThis);
