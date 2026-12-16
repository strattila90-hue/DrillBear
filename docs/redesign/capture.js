// Újradizájn F0/F4: képernyőképek minden képernyőről (394×853, 360×640 · HU, EN). Használat: python3 -m http.server 8774 a repó gyökerében, majd node docs/redesign/capture.js <mappa> [szűrő]
const {chromium}=require('playwright');const fs=require('fs');
const OUT=process.argv[2],ONLY=process.argv[3]||'';fs.mkdirSync(OUT,{recursive:true});
const SIZES=[[394,853],[360,640]],LANGS=['hu','en'];
const close=`try{MM2&&MM2.close&&MM2.close()}catch(e){};try{DX&&DX.close&&DX.close()}catch(e){};try{RIG&&RIG.isOpen&&RIG.close&&RIG.close()}catch(e){};try{KNC&&KNC.close&&KNC.close()}catch(e){};document.querySelectorAll('#natDlg').forEach(e=>e.remove())`;
const game=`hideMM();`;
// [név, előkészítés (oldalon futó kód), lapozható-e (#v vagy dialógus görgetése)]
const SC=[
 ['01_fomenu',`showMM()`],
 ['02_fomenu_garazs',`showMM();MM2.open('gar')`],
 ['03_fomenu_kuldetes',`showMM();MM2.open('mis')`],
 ['04_fomenu_uj',`showMM();MM2.open('new')`],
 ['05_fomenu_profil',`showMM();MM2.open('prof')`],
 ['06_beallitasok',`showMM('set')`,'set'],
 ['07_diagnosztika',`showMM('set');DIAG.show()`],
 ['10_hud_nyugalom',`${game}tab=0;view()`],
 ['11_hud_zuhanas',`${game}tab=0;view();S.tn=[[S.x,0,S.x,400]];S.tr=[['D',5]];S.depth=5;S.fuel=500;go('D')`,null,2500],
 ['12_fuuroallomas',`${game}tab=0;view();RIG.open()`],
 ['20_muhely_g',`${game}BP.sub='g';tab=1;view()`,'v'],
 ['21_muhely_f',`${game}BP.sub='f';tab=1;view()`,'v'],
 ['22_muhely_k',`${game}BP.sub='k';tab=1;view()`,'v'],
 ['23_muhely_l',`${game}BP.sub='l';tab=1;view()`,'v'],
 ['24_muhely_m_labor',`${game}BP.sub='m';tab=1;view()`,'v'],
 ['30_raktar',`${game}tab=2;view()`,'v'],
 ['40_depo',`${game}tab=3;view()`,null,4000],
 ['41_depo_modal',`${game}tab=3;view();setTimeout(()=>DX.open('b'),1500)`,null,4000],
 ['50_tudas_naplo',`${game}tab=4;view()`,'v'],
 ['51_tudas_kartya',`${game}tab=4;view();setTimeout(()=>{const b=document.querySelector('[data-k]');b&&b.click()},300)`],
 ['60_menu_ful',`${game}tab=5;view()`,'v'],
];
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const log=[];
for(const [w,h] of SIZES)for(const lang of LANGS){
 const c=await b.newContext({viewport:{width:w,height:h},isMobile:true,hasTouch:true});
 await c.addInitScript(l=>{localStorage.setItem('du_intro','1');localStorage.setItem('du_lang',l);localStorage.setItem('du_tut','1')},lang);
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('http://localhost:8774/index.html');await p.waitForTimeout(5000);
 await p.evaluate(()=>{try{INTRO&&INTRO.skip&&INTRO.skip()}catch(e){};try{TUT&&TUT.skip&&TUT.skip()}catch(e){};S.cash=250000});
 for(const [n,js,scroll,wait] of SC){if(ONLY&&!n.includes(ONLY))continue;
  await p.evaluate(close);await p.evaluate(js).catch(e=>log.push(n+' '+lang+' '+w+': '+e.message.slice(0,90)));await p.waitForTimeout(wait||1300);
  const base=`${OUT}/${n}_${lang}_${w}x${h}`;await p.screenshot({path:base+'.png'});
  if(scroll==='v'||scroll==='set'){
   if(scroll==='set'){const nt=await p.evaluate(()=>document.querySelectorAll('[role=tab]').length);
    for(let i=1;i<nt;i++){await p.evaluate(i=>document.querySelectorAll('[role=tab]')[i].click(),i);await p.waitForTimeout(400);await p.screenshot({path:`${base}_f${i}.png`})}}
   else{for(let k=1;k<=3;k++){const more=await p.evaluate(k=>{const v=document.getElementById('v');if(!v||v.scrollHeight-v.clientHeight<=v.scrollTop+4)return false;v.scrollTop=k*v.clientHeight*.85;return true},k);if(!more)break;await p.waitForTimeout(300);await p.screenshot({path:`${base}_p${k}.png`})}
    await p.evaluate(()=>{const v=document.getElementById('v');if(v)v.scrollTop=0})}}
 }
 log.push(`${lang} ${w}x${h} hibák: ${errs.length} ${errs.slice(0,3).join(' | ')}`);await c.close()}
console.log(log.join('\n'));await b.close()})();
